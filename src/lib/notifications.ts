/**
 * STREAKLY — Notification Engine
 * Shaun David Studios
 *
 * Handles:
 *  1. Per-habit reminder notifications (at the user-set time)
 *  2. Global daily reminder (global time, lists pending habits)
 *  3. Motivational quote notifications (every few hours, language-aware)
 *  4. Streak milestone celebrations (3, 7, 14, 30, 100 days)
 *  5. Deduplication via localStorage stamps
 *
 * All notifications are fired client-side while the app is open.
 * No background service-worker or push server is required — works in PWA foreground.
 */

import type { AppLanguage } from "./types";

export type NotificationKind =
  | "habit-reminder"
  | "global-reminder"
  | "motivation"
  | "streak-milestone"
  | "all-done";

export interface NotifPayload {
  title: string;
  body: string;
  tag: string;
  icon?: string;
  badge?: string;
}

// ------------------------------------------------------------------ //
// Content: motivational quotes (Sinhala + English)                    //
// ------------------------------------------------------------------ //

const SI_QUOTES: string[] = [
  "කුඩා පියවරක් වුණත්, ඉදිරියට යාමක්. 🔥",
  "අද දුෂ්කරයි නම්, හෙට ලේසි වෙනවා. ඉදිරියට!",
  "ජය ගන්නේ නැවතෙන නැති මිනිස්සු.",
  "ඔබේ ස්ට්‍රීක් එක රැකගන්න — අදත් ගිනිදැලේ! 🌟",
  "ලොකු ජය ගන්නේ සෑම දිනකම කරන පොඩි දේවලින්.",
  "ඔබේ ගමන ඔබේ. වෙනකෙකු සමඟ සසඳන්නේ නැහැ.",
  "තුනේ-හතරේ-පහේ... ස්ට්‍රීක් දිගු කරගන්නා!",
  "අඛණ්ඩ යාම — ඒකයි සාර්ථකත්වය.",
  "ශරීරයද, මනසද, ලස්සනට ගොඩනගා ගනිමු!",
  "STREAKLY ඔබ ළඟ ඉන්නවා. ඇරෙන්නා! 💚",
  "ඔබ දිනාගෙන ඇත — දිගටම!",
  "තොරතුරු නොවෙයි, ක්‍රියාව වැදගත්.",
  "හෙට ලොකු නෙවෙයි, අද කොට ලොකු.",
  "කිසිම සිරිලු ගමනක් ආපසු නොනවතින.",
  "ඔබ ජය ගන්නා ගමනේ ළඟ ළඟ.",
  "සෑම දිනකම ඔබ ටිකක් ජය ගනී.",
];

const EN_QUOTES: string[] = [
  "One small step is still forward. 🔥",
  "Hard days build strong habits. Keep going!",
  "Champions never stop — keep your streak alive! 🌟",
  "Big wins come from small daily actions.",
  "Your journey, your pace — no comparisons.",
  "Consistency beats perfection every time.",
  "STREAKLY is with you. Let's go! 💚",
  "You're closer than you think.",
  "Action beats information. Do it now.",
  "Today is small. Tomorrow is big.",
  "Every day you show up, you win.",
  "Your future self thanks you.",
  "Progress, not perfection.",
  "The streak grows one day at a time.",
  "You've already started — that's the hardest part.",
  "Small habits, lasting change.",
];

// ------------------------------------------------------------------ //
// Habit reminder messages                                             //
// ------------------------------------------------------------------ //

function habitReminderBody(habitName: string, lang: AppLanguage): string {
  if (lang === "si") {
    return `සිහිකැඳවීම: "${habitName}" — අද සම්පූර්ණ කරන්නද? ✅`;
  }
  return `Reminder: "${habitName}" — ready to complete it today? ✅`;
}

function globalReminderBody(pending: number, lang: AppLanguage): string {
  if (lang === "si") {
    if (pending === 0) return "ලස්සන! අද සියලු පුරුදු සම්පූර්ණයි 🎉";
    if (pending === 1) return "ඉතිරි පුරුද්ද 1ක් — ටිකක් ගිහින් සම්පූර්ණ කරන්න! 💪";
    return `ඉතිරි පුරුදු ${pending}ක් — අද දවස සාර්ථක කරගමු! 🔥`;
  }
  if (pending === 0) return "Amazing — all habits done for today! 🎉";
  if (pending === 1) return "1 habit remaining — almost there! 💪";
  return `${pending} habits left — let's finish strong today! 🔥`;
}

function streakMilestoneBody(streak: number, habitName: string, lang: AppLanguage): string {
  if (lang === "si") {
    return `🏆 "${habitName}" — දින ${streak}ක ස්ට්‍රීක් ජය ගත්තා! ඇදිලා ගිහිල්ලා!`;
  }
  return `🏆 "${habitName}" — ${streak}-day streak achieved! Incredible!`;
}

function allDoneBody(lang: AppLanguage): string {
  if (lang === "si") return "✨ සුපිරිම! අද සියල්ල සම්පූර්ణ කළා. හෙටටත් ලෑස්ති!";
  return "✨ Perfect day! All habits complete. See you tomorrow!";
}

// ------------------------------------------------------------------ //
// Deduplication stamp helpers                                        //
// ------------------------------------------------------------------ //

function todayStamp(key: string): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}:${key}`;
}

function hourStamp(key: string): string {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}:${d.getHours()}:${key}`;
}

// ------------------------------------------------------------------ //
// Core fire function                                                  //
// ------------------------------------------------------------------ //

export function fireNotification(
  payload: NotifPayload,
  options?: { silent?: boolean; requireInteraction?: boolean },
): boolean {
  if (typeof Notification === "undefined") return false;
  if (Notification.permission !== "granted") return false;
  try {
    const n = new Notification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      icon: payload.icon ?? "/images/streakly-icon.png",
      badge: payload.badge ?? "/images/streakly-icon.png",
      silent: options?.silent ?? false,
      requireInteraction: options?.requireInteraction ?? false,
    });
    // Auto-close after 7s (not all browsers do this)
    setTimeout(() => { try { n.close(); } catch {} }, 7000);
    return true;
  } catch {
    return false;
  }
}

// ------------------------------------------------------------------ //
// Permission helpers                                                  //
// ------------------------------------------------------------------ //

export function hasPermission(): boolean {
  return typeof Notification !== "undefined" && Notification.permission === "granted";
}

export function permissionStatus(): NotificationPermission | "unsupported" {
  if (typeof Notification === "undefined") return "unsupported";
  return Notification.permission;
}

export async function requestPermission(): Promise<NotificationPermission | "unsupported"> {
  if (typeof Notification === "undefined") return "unsupported";
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return "denied";
  }
}

// ------------------------------------------------------------------ //
// Test notification — sends one immediately to verify setup works     //
// ------------------------------------------------------------------ //

export function sendTestNotification(lang: AppLanguage): boolean {
  if (!hasPermission()) return false;
  const si = lang === "si";
  return fireNotification({
    title: "STREAKLY 🧪",
    body: si
      ? "ලස්සන! දැනුම්දීම් ක්‍රියාකාරී — STREAKLY ඔබ ළඟ ඉන්නවා ✅"
      : "Great! Notifications are working — STREAKLY is live ✅",
    tag: `test-${Date.now()}`,
  });
}

// ------------------------------------------------------------------ //
// Quote notification — picks a random quote, fires max once per 3h   //
// ------------------------------------------------------------------ //

export function maybeFireQuoteNotification(
  lang: AppLanguage,
  notified: Set<string>,
  persistNotified: (n: Set<string>) => void,
): boolean {
  if (!hasPermission()) return false;
  const d = new Date();
  // Bucket hours in 3-hour windows: 0,3,6,9,12,15,18,21
  const bucket = Math.floor(d.getHours() / 3) * 3;
  const stamp = `quote:${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}:${bucket}`;
  if (notified.has(stamp)) return false;

  const pool = lang === "si" ? SI_QUOTES : EN_QUOTES;
  // Use date+hour to get variety across days and time slots
  const idx = (d.getHours() * 60 + d.getMinutes() + d.getDate() + d.getMonth() * 7) % pool.length;
  const body = pool[idx];

  const fired = fireNotification({
    title: lang === "si" ? "STREAKLY 🌟" : "STREAKLY 🌟",
    body,
    tag: stamp,
  });
  if (fired) {
    notified.add(stamp);
    persistNotified(notified);
  }
  return fired;
}

// ------------------------------------------------------------------ //
// Streak milestone check — fires once per streak number, per habit   //
// ------------------------------------------------------------------ //

const MILESTONE_STREAKS = [3, 7, 14, 30, 100];

export function maybeFireStreakMilestone(
  habitId: string,
  habitName: string,
  streak: number,
  lang: AppLanguage,
  notified: Set<string>,
  persistNotified: (n: Set<string>) => void,
): boolean {
  if (!hasPermission()) return false;
  if (!MILESTONE_STREAKS.includes(streak)) return false;
  const stamp = `streak-milestone:${habitId}:${streak}`;
  if (notified.has(stamp)) return false;

  const fired = fireNotification(
    {
      title: lang === "si" ? `🏆 ජය ගත්තා — දින ${streak}!` : `🏆 Milestone — ${streak} days!`,
      body: streakMilestoneBody(streak, habitName, lang),
      tag: stamp,
    },
    { requireInteraction: true },
  );
  if (fired) {
    notified.add(stamp);
    persistNotified(notified);
  }
  return fired;
}

// ------------------------------------------------------------------ //
// All-done celebration                                               //
// ------------------------------------------------------------------ //

export function maybeFireAllDoneNotification(
  lang: AppLanguage,
  notified: Set<string>,
  persistNotified: (n: Set<string>) => void,
): boolean {
  if (!hasPermission()) return false;
  const stamp = todayStamp("all-done");
  if (notified.has(stamp)) return false;

  const fired = fireNotification({
    title: "STREAKLY 🎉",
    body: allDoneBody(lang),
    tag: stamp,
  });
  if (fired) {
    notified.add(stamp);
    persistNotified(notified);
  }
  return fired;
}

// ------------------------------------------------------------------ //
// Per-habit reminder                                                 //
// ------------------------------------------------------------------ //

export function maybeFireHabitReminder(
  habitId: string,
  habitName: string,
  reminderTime: string,
  currentHHMM: string,
  lang: AppLanguage,
  notified: Set<string>,
  persistNotified: (n: Set<string>) => void,
): boolean {
  if (!hasPermission()) return false;
  if (reminderTime !== currentHHMM) return false;
  const stamp = todayStamp(`habit-reminder:${habitId}:${reminderTime}`);
  if (notified.has(stamp)) return false;

  const fired = fireNotification({
    title: "STREAKLY ⏰",
    body: habitReminderBody(habitName, lang),
    tag: stamp,
  });
  if (fired) {
    notified.add(stamp);
    persistNotified(notified);
  }
  return fired;
}

// ------------------------------------------------------------------ //
// Global daily reminder                                              //
// ------------------------------------------------------------------ //

export function maybeFireGlobalReminder(
  pendingCount: number,
  globalTime: string,
  currentHHMM: string,
  lang: AppLanguage,
  notified: Set<string>,
  persistNotified: (n: Set<string>) => void,
): boolean {
  if (!hasPermission()) return false;
  if (globalTime !== currentHHMM) return false;
  const stamp = todayStamp(`global-reminder:${globalTime}`);
  if (notified.has(stamp)) return false;

  const fired = fireNotification({
    title: "STREAKLY ⏰",
    body: globalReminderBody(pendingCount, lang),
    tag: stamp,
  });
  if (fired) {
    notified.add(stamp);
    persistNotified(notified);
  }
  return fired;
}

export {
  habitReminderBody,
  globalReminderBody,
  streakMilestoneBody,
  allDoneBody,
  SI_QUOTES,
  EN_QUOTES,
  MILESTONE_STREAKS,
};
