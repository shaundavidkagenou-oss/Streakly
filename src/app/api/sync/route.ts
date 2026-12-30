import { and, eq, inArray, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { habitLogs, habits as habitsTable, profiles } from "@/db/schema";
import type { AppSettings, Habit, HabitLog, AppLanguage } from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/types";

export const dynamic = "force-dynamic";

const THEMES = new Set(["dark", "light"]);
const SCHEDULE_TYPES = new Set(["daily", "weekdays", "weekly"]);
const STATUSES = new Set(["active", "paused"]);
const TRACKING = new Set(["simple", "quantity", "duration"]);
const CATEGORIES = new Set(["health","education","exercise","personal","work","mind","other"]);

const excluded = (column: string) => sql.raw(`excluded."${column}"`);
function toDate(value: number): Date { const d=new Date(value); return Number.isNaN(d.getTime()) ? new Date() : d; }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
function chunk<T>(items:T[], size:number): T[][] { const o:T[][]=[]; for(let i=0;i<items.length;i+=size) o.push(items.slice(i,i+size)); return o; }
function str(v:unknown,max:number,fb=""):string{ return typeof v==="string" ? v.slice(0,max) : fb; }
function num(v:unknown,fb:number):number{ return typeof v==="number" && Number.isFinite(v) ? v : fb; }

function sanitizeSettings(raw: unknown): AppSettings {
  const input = (raw ?? {}) as Record<string, unknown>;
  return {
    displayName: str(input.displayName, 40),
    onboardingCompleted: input.onboardingCompleted === true,
    theme: THEMES.has(String(input.theme)) ? (String(input.theme) as AppSettings["theme"]) : "dark",
    language: (input.language === "en" ? "en" : "si") as AppLanguage,
    remindersEnabled: input.remindersEnabled !== false,
    reminderTime: TIME_RE.test(String(input.reminderTime)) ? String(input.reminderTime) : DEFAULT_SETTINGS.reminderTime,
    soundEnabled: input.soundEnabled !== false,
    accentColor: str(input.accentColor, 20, "mint"),
    weekStartsOn: input.weekStartsOn === 0 ? 0 : 1,
  };
}

function sanitizeHabit(raw: unknown): Habit | null {
  if (typeof raw !== "object" || raw === null) return null;
  const input = raw as Record<string, unknown>;
  const id = String(input.id ?? "");
  if (!UUID_RE.test(id)) return null;
  const weekdays = Array.isArray(input.weekdays) ? input.weekdays.map(v=>num(v,-1)).filter(v=>v>=0&&v<=6).slice(0,7) : [];
  const restDays = Array.isArray(input.restDays) ? (input.restDays as unknown[]).map(v=>num(v as number,-1)).filter(v=>v>=0&&v<=6).slice(0,7) : [];
  const reminderTime = input.reminderTime == null ? null : TIME_RE.test(String(input.reminderTime)) ? String(input.reminderTime) : null;
  const scheduleType = SCHEDULE_TYPES.has(String(input.scheduleType)) ? (String(input.scheduleType) as Habit["scheduleType"]) : "daily";
  const category = CATEGORIES.has(String(input.category)) ? (String(input.category) as Habit["category"]) : "other";
  return {
    id,
    name: str(input.name,120,"පුරුද්ද").trim() || "පුරුද්ද",
    description: str(input.description,400),
    icon: str(input.icon,32,"flame"),
    color: str(input.color,24,"mint"),
    category,
    scheduleType,
    weekdays: [...new Set(weekdays)],
    targetPerWeek: Math.min(7,Math.max(1,Math.round(num(input.targetPerWeek,7)))),
    reminderTime,
    status: STATUSES.has(String(input.status)) ? (String(input.status)as Habit["status"]) : "active",
    trackingMethod: TRACKING.has(String(input.trackingMethod)) ? (String(input.trackingMethod) as Habit["trackingMethod"]) : "simple",
    targetValue: Math.max(1, Math.round(num(input.targetValue,1))),
    unit: str(input.unit,20,""),
    restDays: [...new Set(restDays)],
    graceDaysPerWeek: Math.min(2,Math.max(0,Math.round(num(input.graceDaysPerWeek,0)))),
    createdAt: Math.max(0, Math.round(num(input.createdAt, Date.now()))),
    updatedAt: Math.max(0, Math.round(num(input.updatedAt, Date.now()))),
  };
}

function sanitizeLog(raw: unknown): HabitLog | null {
  if (typeof raw !== "object" || raw === null) return null;
  const input = raw as Record<string, unknown>;
  const habitId = String(input.habitId ?? "");
  const day = String(input.day ?? "");
  if (!UUID_RE.test(habitId) || !DAY_RE.test(day)) return null;
  return { id: `${habitId}__${day}`, habitId, day, updatedAt: Math.max(0,Math.round(num(input.updatedAt,Date.now()))), value: input.value!=null ? Math.round(num(input.value as number,1)) : undefined };
}

interface SyncBody { deviceKey?:unknown; settings?:unknown; habits?:unknown; logs?:unknown; deletedHabitIds?:unknown; }

export async function POST(request: Request) {
  let body: SyncBody;
  try { body = (await request.json()) as SyncBody; } catch { return Response.json({ error: "invalid_json" }, { status: 400 }); }
  const deviceKey = str(body.deviceKey,80).trim();
  if (!deviceKey) return Response.json({ error: "device_key_required" }, { status: 400 });
  const settings = sanitizeSettings(body.settings);
  const incomingHabits = Array.isArray(body.habits) ? body.habits.map(sanitizeHabit).filter((h):h is Habit=>h!==null) : [];
  const deletedHabitIds = (Array.isArray(body.deletedHabitIds)?body.deletedHabitIds:[]).map(v=>String(v)).filter(v=>UUID_RE.test(v)).slice(0,500);
  const validIds = new Set(incomingHabits.map(h=>h.id));
  const incomingLogs = (Array.isArray(body.logs)?body.logs:[]).map(sanitizeLog).filter((l):l is HabitLog=>l!==null&&validIds.has(l.habitId)).slice(0,5000);
  const now=Date.now();
  const db = getDb();
  if (!db) return Response.json({ error: "sync_unavailable" }, { status: 503 });
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.deviceKey, deviceKey)).limit(1);
    let profileId:string;
    if (existing.length>0) {
      profileId=existing[0].id;
      await db.update(profiles).set({ displayName: settings.displayName, onboardingCompleted: settings.onboardingCompleted, theme: settings.theme, language: settings.language, accentColor: settings.accentColor??"mint", remindersEnabled: settings.remindersEnabled, reminderTime: settings.reminderTime, soundEnabled: settings.soundEnabled, weekStartsOn: settings.weekStartsOn, updatedAt: now }).where(eq(profiles.id, profileId));
    } else {
      const ins= await db.insert(profiles).values({ deviceKey, displayName: settings.displayName, onboardingCompleted: settings.onboardingCompleted, theme: settings.theme, language: settings.language, accentColor: settings.accentColor??"mint", remindersEnabled: settings.remindersEnabled, reminderTime: settings.reminderTime, soundEnabled: settings.soundEnabled, weekStartsOn: settings.weekStartsOn, updatedAt: now }).onConflictDoNothing({target: profiles.deviceKey}).returning({id: profiles.id});
      if (ins.length>0) profileId=ins[0].id; else { const r=await db.select().from(profiles).where(eq(profiles.deviceKey,deviceKey)).limit(1); if(r.length===0) return Response.json({error:"profile_failed"},{status:500}); profileId=r[0].id; }
    }
    if (deletedHabitIds.length>0) await db.delete(habitsTable).where(and(eq(habitsTable.profileId, profileId), inArray(habitsTable.id, deletedHabitIds)));
    for (const batch of chunk(incomingHabits,100)) {
      await db.insert(habitsTable).values(batch.map(h=>({ id:h.id, profileId, name:h.name, description:h.description, icon:h.icon, color:h.color, category:h.category, scheduleType:h.scheduleType, weekdays:h.weekdays, targetPerWeek:h.targetPerWeek, reminderTime:h.reminderTime, status:h.status, trackingMethod:h.trackingMethod, targetValue:h.targetValue, unit:h.unit, restDays:h.restDays, graceDaysPerWeek:h.graceDaysPerWeek, createdAt: toDate(h.createdAt), updatedAt:h.updatedAt }))).onConflictDoUpdate({ target: habitsTable.id, set: { name: excluded("name"), description: excluded("description"), icon: excluded("icon"), color: excluded("color"), category: excluded("category"), scheduleType: excluded("schedule_type"), weekdays: excluded("weekdays"), targetPerWeek: excluded("target_per_week"), reminderTime: excluded("reminder_time"), status: excluded("status"), trackingMethod: excluded("tracking_method"), targetValue: excluded("target_value"), unit: excluded("unit"), restDays: excluded("rest_days"), graceDaysPerWeek: excluded("grace_days_per_week"), updatedAt: excluded("updated_at") }});
    }
    await db.delete(habitLogs).where(eq(habitLogs.profileId, profileId));
    for (const batch of chunk(incomingLogs,250)) await db.insert(habitLogs).values(batch.map(l=>({ id:l.id, habitId:l.habitId, profileId, day:l.day, value:l.value, updatedAt:l.updatedAt }))).onConflictDoNothing();
    const [profileRow]= await db.select().from(profiles).where(eq(profiles.id, profileId)).limit(1);
    const habitRows= await db.select().from(habitsTable).where(eq(habitsTable.profileId, profileId));
    const logRows= await db.select().from(habitLogs).where(eq(habitLogs.profileId, profileId));
    return Response.json({
      settings: { displayName: profileRow?.displayName??"", onboardingCompleted: profileRow?.onboardingCompleted??true, theme: (profileRow?.theme as AppSettings["theme"])??"dark", language: (profileRow?.language as AppLanguage)??"si", accentColor: profileRow?.accentColor??"mint", remindersEnabled: profileRow?.remindersEnabled??true, reminderTime: profileRow?.reminderTime??DEFAULT_SETTINGS.reminderTime, soundEnabled: profileRow?.soundEnabled??true, weekStartsOn: (profileRow?.weekStartsOn as AppSettings["weekStartsOn"])??1 },
      habits: habitRows.map(r=>({ id:r.id, name:r.name, description:r.description, icon:r.icon, color:r.color, category:r.category, scheduleType:r.scheduleType as Habit["scheduleType"], weekdays:r.weekdays??[], targetPerWeek:r.targetPerWeek, reminderTime:r.reminderTime, status:r.status as Habit["status"], trackingMethod:r.trackingMethod as Habit["trackingMethod"], targetValue:r.targetValue, unit:r.unit, restDays:r.restDays??[], graceDaysPerWeek:r.graceDaysPerWeek, createdAt:new Date(r.createdAt).getTime(), updatedAt:r.updatedAt })),
      logs: logRows.map(r=>({ id:r.id, habitId:r.habitId, day:r.day, updatedAt:r.updatedAt, value: r.value ?? undefined })),
      serverTime: Date.now(),
    });
  } catch(e){ console.error("sync failed",e); return Response.json({error:"sync_failed"},{status:500}); }
}
