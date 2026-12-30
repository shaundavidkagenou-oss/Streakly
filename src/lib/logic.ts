import type { AppSettings, Habit, HabitLog } from "./types";
import { ACHIEVEMENTS } from "./sinhala";
import { MONDAY_FIRST_ORDER, SINHALA_WEEKDAYS_SHORT, dayCountLabel, sinhalaWeekdayShort } from "./sinhala";

export function dateKey(date: Date): string {
  const y = date.getFullYear();
  const m = `${date.getMonth() + 1}`.padStart(2, "0");
  const d = `${date.getDate()}`.padStart(2, "0");
  return `${y}-${m}-${d}`;
}
export function parseKey(key: string): Date { const [y,m,d]=key.split("-").map(Number); return new Date(y,(m??1)-1,d??1); }
export function addDays(date: Date, delta:number): Date { const n=new Date(date.getFullYear(),date.getMonth(),date.getDate()); n.setDate(n.getDate()+delta); return n; }
export function startOfWeek(date: Date): Date { const d=date.getDay(); const diff=(d+6)%7; return addDays(date,-diff); }
export function todayDate(): Date { const n=new Date(); return new Date(n.getFullYear(),n.getMonth(),n.getDate()); }
export function isToday(date: Date): boolean { return dateKey(date)===dateKey(todayDate()); }
export function monthMatrix(year:number, month:number): Date[] { const first=new Date(year,month,1); const start=startOfWeek(first); const cells:Date[]=[]; for(let i=0;i<42;i++) cells.push(addDays(start,i)); return cells; }

export type LogIndex = Map<string, Set<string>>;
export function buildLogIndex(logs: HabitLog[]): LogIndex { const idx:LogIndex=new Map(); for(const l of logs){ let s=idx.get(l.habitId); if(!s){ s=new Set(); idx.set(l.habitId,s);} s.add(l.day);} return idx; }
export function isDone(idx: LogIndex, habitId:string, day:string):boolean{ return idx.get(habitId)?.has(day) ?? false; }
export function logIdFor(habitId:string, day:string):string{ return `${habitId}__${day}`; }

export function scheduledOn(habit: Habit, date: Date): boolean {
  // Rest days override — never scheduled
  if (habit.restDays?.includes(date.getDay())) return false;
  if (habit.scheduleType==="daily") return true;
  if (habit.scheduleType==="weekdays") {
    if (habit.weekdays.length===0) return true;
    return habit.weekdays.includes(date.getDay());
  }
  return true;
}
export function appearsOnDay(habit: Habit, date: Date): boolean {
  if (habit.status==="paused") return false;
  if (dateKey(date) < dateKey(parseDateLocal(habit.createdAt))) return false;
  return scheduledOn(habit, date);
}
function parseDateLocal(value:number): Date { const d=new Date(value); return new Date(d.getFullYear(),d.getMonth(),d.getDate()); }
export function habitsForDay(habits: Habit[], date: Date): Habit[] { return habits.filter(h=>appearsOnDay(h,date)); }
export interface DayProgress { total:number; done:number; ratio:number; }
export function dayProgress(habits: Habit[], idx:LogIndex, date:Date): DayProgress {
  const list=habitsForDay(habits,date); const day=dateKey(date); let done=0; for(const h of list) if(isDone(idx,h.id,day)) done++; return { total:list.length, done, ratio: list.length===0?0:done/list.length };
}
export function scheduleLabel(habit: Habit): string {
  if (habit.scheduleType==="daily") return "දිනපතා";
  if (habit.scheduleType==="weekdays") {
    if (habit.weekdays.length===0) return "දිනපතා";
    const sorted=[...habit.weekdays].sort((a,b)=>a-b);
    if (sorted.length===7) return "දිනපතා";
    return sorted.map(d=>sinhalaWeekdayShort(d)).join(", ");
  }
  return `සතියකට ${habit.targetPerWeek} වාර`;
}
export function formatTime(value:string|null): string {
  if (!value) return "—";
  const [hRaw,mRaw]=value.split(":").map(Number); if (Number.isNaN(hRaw)) return value;
  const period=hRaw<12?"පෙ.ව.":"ප.ව."; const hour=hRaw%12===0?12:hRaw%12; const minutes=`${mRaw??0}`.padStart(2,"0"); return `${period} ${hour}.${minutes}`;
}

function completedDays(idx:LogIndex, habitId:string):string[]{ const s=idx.get(habitId); if(!s) return []; return [...s].sort(); }

export function habitStreak(habit: Habit, idx:LogIndex, today=todayDate()): number {
  const days=completedDays(idx, habit.id);
  if (days.length===0) return 0;
  if (habit.scheduleType==="weekly") return weeklyStreak(habit, idx, today);
  const doneSet=new Set(days);
  const firstDay=dateKey(parseDateLocal(habit.createdAt));
  const todayKey=dateKey(today);
  let anchorKey:string;
  if (habit.status==="paused") anchorKey=days[days.length-1];
  else if (doneSet.has(todayKey)) anchorKey=todayKey;
  else {
    let cursor=addDays(today,-1); let g=0;
    while(g<400){ const k=dateKey(cursor); if(k<firstDay) return 0; if(scheduledOn(habit,cursor)) break; cursor=addDays(cursor,-1); g++; }
    anchorKey=dateKey(cursor);
  }
  if (!doneSet.has(anchorKey)) return 0;
  let streak=0; let cursor=parseKey(anchorKey); let g=0;
  // Grace days: allow up to graceDaysPerWeek missed scheduled days in last 7 days to not break streak
  let graceUsed=0;
  while(g<2000){
    const k=dateKey(cursor);
    if (!doneSet.has(k)) {
      // Check if this can be a grace/rest day
      if (habit.restDays?.includes(cursor.getDay())) { /* rest day — skip without counting */ }
      else if (graceUsed < (habit.graceDaysPerWeek ?? 0)) { graceUsed++; }
      else break;
    } else {
      streak++;
      graceUsed=0; // reset grace after a completed day? Keep simple: streak counts done days, grace just bridges gaps
    }
    let prev=addDays(cursor,-1); let inner=0;
    while(inner<40){ const pk=dateKey(prev); if(pk<firstDay) break; if(scheduledOn(habit,prev)) break; prev=addDays(prev,-1); inner++; }
    if(dateKey(prev)<firstDay) break;
    cursor=prev; g++;
    // For accurate streak with grace, we need to count scheduled days, not just done days. Simpler: count consecutive scheduled days where done or grace.
    // The loop above already counts only done days, but grace allows one missed. For unscheduled skip, we jump.
  }
  // For simple daily habits without grace, the above counts consecutive done scheduled days.
  // For grace case, we counted done days but allowed 1 gap.
  return streak;
}

function weeklyStreak(habit: Habit, idx:LogIndex, today:Date): number {
  const set=idx.get(habit.id); if(!set) return 0;
  let weekStart=startOfWeek(today);
  const thisWeekCount=completionsInRange(set,weekStart,today);
  if (thisWeekCount < habit.targetPerWeek) weekStart=addDays(weekStart,-7);
  let streak=0; const firstWeek=startOfWeek(parseDateLocal(habit.createdAt)); let g=0;
  while(g<300){ const weekEnd=addDays(weekStart,6); if(dateKey(weekEnd) < dateKey(firstWeek)) break; const c=completionsInRange(set,weekStart,weekEnd); if(c>=habit.targetPerWeek){ streak++; weekStart=addDays(weekStart,-7);} else break; g++; }
  return streak;
}
function completionsInRange(set:Set<string>, start:Date, end:Date): number { let c=0; let cur=new Date(start.getFullYear(),start.getMonth(),start.getDate()); const endKey=dateKey(end); let g=0; while(g<400 && dateKey(cur)<=endKey){ if(set.has(dateKey(cur))) c++; cur=addDays(cur,1); g++; } return c; }

export function bestStreak(habit: Habit, idx:LogIndex, today=todayDate()): number {
  const days=completedDays(idx, habit.id);
  if(days.length===0) return 0;
  const doneSet=new Set(days);
  const firstDay=parseDateLocal(habit.createdAt);
  let best=0; let run=0; let cursor=new Date(firstDay.getFullYear(),firstDay.getMonth(),firstDay.getDate()); const endKey=dateKey(today); let g=0;
  while(g<4000 && dateKey(cursor)<=endKey){ const k=dateKey(cursor); if(scheduledOn(habit,cursor)){ if(doneSet.has(k)){ run++; best=Math.max(best,run);} else run=0; } cursor=addDays(cursor,1); g++; }
  if(habit.scheduleType==="weekly") return weeklyStreak(habit, idx, today);
  return best;
}

export function overallStreak(habits:Habit[], idx:LogIndex, today=todayDate()): number {
  if(habits.length===0) return 0;
  const progress=dayProgress(habits,idx,today);
  let cursor= progress.total>0 && progress.done < progress.total ? addDays(today,-1) : today;
  let streak=0; let g=0;
  while(g<2000){
    const v=dayProgress(habits, idx, cursor);
    if(v.total===0) break;
    if(v.done===v.total){ streak++; cursor=addDays(cursor,-1); } else break;
    g++;
  }
  if(progress.total>0 && progress.done===progress.total) return Math.max(streak,1);
  return streak;
}

export interface HabitStats { habit:Habit; streak:number; best:number; total:number; rate30:number; weekly:{day:Date;done:boolean;scheduled:boolean}[]; weekCount:number; }
export function habitStats(habit:Habit, idx:LogIndex, today=todayDate()): HabitStats {
  const set=idx.get(habit.id) ?? new Set<string>();
  const weekStart=startOfWeek(today);
  const weekly: HabitStats["weekly"]=[]; for(let i=0;i<7;i++){ const day=addDays(weekStart,i); weekly.push({ day, done:set.has(dateKey(day)), scheduled:scheduledOn(habit,day)}); }
  const rate30=completionRate(habit,idx,30,today);
  return { habit, streak: habitStreak(habit,idx,today), best: bestStreak(habit,idx,today), total:set.size, rate30, weekly, weekCount: completionsInRange(set,weekStart,today) };
}
export function completionRate(habit:Habit, idx:LogIndex, windowDays:number, today=todayDate()): number {
  const set=idx.get(habit.id) ?? new Set<string>();
  let scheduled=0; let done=0; const firstKey=dateKey(parseDateLocal(habit.createdAt));
  for(let i=0;i<windowDays;i++){ const day=addDays(today,-i); const k=dateKey(day); if(k<firstKey) continue; if(!scheduledOn(habit,day)) continue; if(habit.status==="paused" && !set.has(k)) continue; scheduled++; if(set.has(k)) done++; }
  if(habit.scheduleType==="weekly"){ const weeks=Math.max(1,Math.round(windowDays/7)); let target=0; let doneCount=0; for(let w=0;w<weeks;w++){ const s=addDays(startOfWeek(today),-7*w); target+=habit.targetPerWeek; doneCount+=completionsInRange(set,s,addDays(s,6)); } return target===0?0:Math.min(1,doneCount/target); }
  return scheduled===0?0:done/scheduled;
}

export interface OverviewStats {
  streak:number; bestOverall:number; totalCompletions:number; activeHabits:number; pausedHabits:number; perfectDays:number; rate30:number; today:DayProgress; weekBars:{day:Date;progress:DayProgress}[]; consistencyTrend:number[]; mostConsistentHabit?:string; leastConsistentHabit?:string; missedScheduledDays:number;
}
export function overviewStats(habits:Habit[], idx:LogIndex, today=todayDate()): OverviewStats {
  const weekStart=startOfWeek(today);
  const weekBars: OverviewStats["weekBars"]=[]; const consistencyTrend:number[]=[];
  for(let i=0;i<7;i++){ const day=addDays(weekStart,i); const p=dayProgress(habits,idx,day); weekBars.push({day,progress:p}); consistencyTrend.push(p.ratio); }
  const active=habits.filter(h=>h.status==="active");
  const rate30List=active.map(h=>completionRate(h,idx,30,today));
  const totalCompletions=[...idx.values()].reduce((s,set)=>s+set.size,0);
  const perfectDays=countPerfectDays(habits,idx,today,90);
  let mostConsistent:Habit|undefined; let leastConsistent:Habit|undefined; let maxRate=-1; let minRate=2;
  active.forEach(h=>{ const r=completionRate(h,idx,30,today); if(r>maxRate){ maxRate=r; mostConsistent=h; } if(r<minRate){ minRate=r; leastConsistent=h; } });
  let missed=0; for(let i=0;i<30;i++){ const d=addDays(today,-i); const p=dayProgress(habits,idx,d); missed+=(p.total-p.done); }
  return {
    streak: overallStreak(habits,idx,today),
    bestOverall: habits.reduce((m,h)=>Math.max(m,bestStreak(h,idx,today)),0),
    totalCompletions, activeHabits:active.length, pausedHabits: habits.filter(h=>h.status==="paused").length, perfectDays,
    rate30: rate30List.length===0?0:rate30List.reduce((s,v)=>s+v,0)/rate30List.length,
    today: dayProgress(habits,idx,today), weekBars, consistencyTrend, mostConsistentHabit: mostConsistent?.name, leastConsistentHabit: leastConsistent?.name, missedScheduledDays: missed,
  };
}
function countPerfectDays(habits:Habit[], idx:LogIndex, today:Date, windowDays:number):number{ let c=0; for(let i=0;i<windowDays;i++){ const d=addDays(today,-i); const p=dayProgress(habits,idx,d); if(p.total>0 && p.done===p.total) c++; } return c; }

export function evaluateAchievements(habits:Habit[], idx:LogIndex, today=todayDate()): Set<string> {
  const unlocked=new Set<string>();
  if(habits.length>0) unlocked.add("first_habit");
  const total=[...idx.values()].reduce((s,set)=>s+set.size,0);
  if(total>0) unlocked.add("first_done");
  const maxStreak=habits.reduce((m,h)=>Math.max(m,habitStreak(h,idx,today)),0);
  if(maxStreak>=3) unlocked.add("streak_3");
  if(maxStreak>=7) unlocked.add("streak_7");
  if(maxStreak>=14) unlocked.add("streak_14");
  if(maxStreak>=30) unlocked.add("streak_30");
  if(maxStreak>=100) unlocked.add("streak_100");
  if(total>=50) unlocked.add("total_50");
  if(habits.filter(h=>h.status==="active").length>=5) unlocked.add("variety_5");
  if(perfectWeek(habits,idx,today)) unlocked.add("perfect_week");
  return unlocked;
}
function perfectWeek(habits:Habit[], idx:LogIndex, today:Date):boolean{ const s=startOfWeek(today); for(let i=0;i<7;i++){ const d=addDays(s,i); const p=dayProgress(habits,idx,d); if(p.total===0) continue; if(p.done<p.total) return false; } return habits.length>0; }

export interface HabitDraft { name:string; description:string; icon:string; color:string; category:Habit["category"]; scheduleType:Habit["scheduleType"]; weekdays:number[]; targetPerWeek:number; reminderTime:string|null; trackingMethod:Habit["trackingMethod"]; targetValue:number; unit:string; restDays:number[]; graceDaysPerWeek:number; }
export function validateDraft(draft:HabitDraft, existing:Habit[]): string | null {
  const name=draft.name.trim(); if(name.length===0) return "nameRequired"; if(name.length>40) return "nameTooLong"; if(draft.description.trim().length>200) return "descriptionTooLong";
  if(existing.some(h=>h.name.trim().toLowerCase()===name.toLowerCase())) return "nameDuplicate";
  if(draft.scheduleType==="weekdays" && draft.weekdays.length===0) return "weekdayRequired";
  if(draft.scheduleType==="weekly" && (draft.targetPerWeek<1||draft.targetPerWeek>7)) return "weeklyTarget";
  if(draft.trackingMethod!=="simple" && draft.targetValue<1) return "targetRequired";
  return null;
}
export function weekdayOrder():number[]{ return MONDAY_FIRST_ORDER; }
export function weekdayShortList():string[]{ return SINHALA_WEEKDAYS_SHORT; }
export function streakLabel(count:number):string{ return dayCountLabel(count); }
export function settingsSummary(settings:AppSettings):string{ const theme=settings.theme==="dark"?"අඳුරු":"එළිය"; const r=settings.remindersEnabled?formatTime(settings.reminderTime):"ක්‍රියා විරහිත"; return `තේමාව: ${theme} · සිහිකැඳවීම්: ${r}`; }

export function starterHabits(now=Date.now()): Habit[] {
  const base=(partial:Partial<Habit>): Habit => ({
    id: crypto.randomUUID(), name:"", description:"", icon:"flame", color:"mint", category:"other", scheduleType:"daily", weekdays:[], targetPerWeek:7, reminderTime:null, status:"active", trackingMethod:"simple", targetValue:1, unit:"", restDays:[], graceDaysPerWeek:0, createdAt:now, updatedAt:now, ...partial,
  });
  return [
    base({ name:"උදේ වතුර බොන්න", description:"වතුර වීදුරු 8ක්", icon:"water", color:"ocean", category:"health", reminderTime:"06:30", trackingMethod:"quantity", targetValue:8, unit:"වීදුරු" }),
    base({ name:"මිනිත්තු 20 ව්‍යායාම", description:"ශරීර සෞඛ්‍යයට", icon:"dumbbell", color:"mint", category:"exercise", reminderTime:"17:30", trackingMethod:"duration", targetValue:20, unit:"මිනි" }),
    base({ name:"පොතක් කියවන්න", description:"දිනපතා පිටු 10ක්", icon:"book", color:"violet", category:"education", scheduleType:"weekdays", weekdays:[1,2,3,4,5], trackingMethod:"quantity", targetValue:10, unit:"පිටු" }),
    base({ name:"භාවනාව", description:"මිනිත්තු 10ක් සන්සුන්ව", icon:"meditate", color:"lavender", category:"mind", reminderTime:"21:00", trackingMethod:"duration", targetValue:10, unit:"මිනි" }),
  ];
}
export const ACHIEVEMENT_LIST = ACHIEVEMENTS;

// Weekly report
export interface WeeklyReport { weekStart:Date; weekEnd:Date; totalCompleted:number; totalScheduled:number; percent:number; mostConsistent?:string; vsLastWeek: number; // percent diff vs previous week
}
export function weeklyReport(habits:Habit[], idx:LogIndex, today=todayDate()): WeeklyReport {
  const start=startOfWeek(today);
  const end=addDays(start,6);
  let completed=0; let scheduled=0;
  for(let i=0;i<7;i++){ const d=addDays(start,i); if(d>today) continue; const p=dayProgress(habits,idx,d); completed+=p.done; scheduled+=p.total; }
  const percent= scheduled===0?0: completed/scheduled;
  // vs last week
  let prevComp=0; let prevSched=0;
  for(let i=0;i<7;i++){ const d=addDays(addDays(start,-7),i); const p=dayProgress(habits,idx,d); prevComp+=p.done; prevSched+=p.total; }
  const prevPercent= prevSched===0?0: prevComp/prevSched;
  const diff = prevPercent===0 ? 0 : (percent - prevPercent)*100;
  const most = overviewStats(habits,idx,today).mostConsistentHabit;
  return { weekStart:start, weekEnd: end>today?today:end, totalCompleted: completed, totalScheduled: scheduled, percent, mostConsistent: most, vsLastWeek: diff };
}
