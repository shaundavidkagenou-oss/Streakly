"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_SETTINGS,
  emptyState,
  type AppSettings,
  type AppState,
  type Habit,
  type HabitLog,
  type SyncResponse,
} from "./types";
import {
  buildLogIndex,
  dateKey,
  logIdFor,
  todayDate,
  type LogIndex,
} from "./logic";
import { starterHabits, habitStreak, habitsForDay } from "./logic";
import { getDictionary } from "./sinhala";
import {
  maybeFireHabitReminder,
  maybeFireGlobalReminder,
  maybeFireQuoteNotification,
  maybeFireStreakMilestone,
  maybeFireAllDoneNotification,
} from "./notifications";

const STATE_KEY = "streakly.state.v2";
const DEVICE_KEY = "streakly.device.v2";
const NOTIFIED_KEY = "streakly.notified.v2";

export type ToastKind = "success" | "info" | "error";

export interface ToastMessage {
  id: number;
  text: string;
  kind: ToastKind;
}

export interface HabitDraftInput {
  name: string;
  description: string;
  icon: string;
  color: string;
  category: Habit["category"];
  scheduleType: Habit["scheduleType"];
  weekdays: number[];
  targetPerWeek: number;
  reminderTime: string | null;
  trackingMethod: Habit["trackingMethod"];
  targetValue: number;
  unit: string;
  restDays: number[];
  graceDaysPerWeek: number;
}

interface StoreValue {
  ready: boolean;
  syncing: boolean;
  offline: boolean;
  lastSyncedAt: number | null;
  settings: AppSettings;
  habits: Habit[];
  logs: HabitLog[];
  logIndex: LogIndex;
  today: Date;
  toasts: ToastMessage[];
  t: ReturnType<typeof getDictionary>;
  notify: (text: string, kind?: ToastKind) => void;
  dismissToast: (id: number) => void;
  toggleCompletion: (habitId: string, day?: Date, value?: number) => void;
  saveHabit: (draft: HabitDraftInput, id?: string) => boolean;
  deleteHabit: (id: string) => void;
  setHabitStatus: (id: string, status: Habit["status"]) => void;
  sendTestNotification: () => boolean;
  updateSettings: (patch: Partial<AppSettings>) => void;
  completeOnboarding: (name?: string) => void;
  addStarterHabits: () => void;
  resetAll: () => void;
  exportData: () => string;
  importData: (json: string) => boolean;
}

const StoreContext = createContext<StoreValue | null>(null);

function readDeviceKey(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(DEVICE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `dev-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    window.localStorage.setItem(DEVICE_KEY, generated);
    return generated;
  } catch {
    return "anonymous-device";
  }
}

function loadLocalState(): AppState {
  if (typeof window === "undefined") return emptyState();
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    return {
      settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };
  } catch {
    return emptyState();
  }
}

function persistState(state: AppState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    /* storage full or unavailable — the in-memory state still works */
  }
}

export function StreaklyProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<AppState>(() => emptyState());
  const [today, setToday] = useState<Date>(() => todayDate());
  const [syncing, setSyncing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const stateRef = useRef(state);
  const revisionRef = useRef(0);
  const dirtyRef = useRef(false);
  const deletedRef = useRef<Set<string>>(new Set());
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastIdRef = useRef(0);
  const deviceKeyRef = useRef<string>("server");
  const inFlightRef = useRef(false);
  const retryRef = useRef(false);

  useEffect(() => {
    deviceKeyRef.current = readDeviceKey();
    const loaded = loadLocalState();
    stateRef.current = loaded;
    setState(loaded);
    setReady(true);
  }, []);

  /* ---------------- day rollover ---------------- */
  useEffect(() => {
    const interval = setInterval(() => {
      const next = todayDate();
      setToday((current) => (dateKey(current) === dateKey(next) ? current : next));
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  /* ---------------- persistence ---------------- */
  useEffect(() => {
    if (!ready) return;
    persistState(state);
    stateRef.current = state;
  }, [state, ready]);

  /* ---------------- theme ---------------- */
  useEffect(() => {
    if (!ready) return;
    const root = document.documentElement;
    root.classList.toggle("dark", state.settings.theme === "dark");
    root.style.colorScheme = state.settings.theme;
    root.setAttribute("lang", state.settings.language);

    const accent = state.settings.accentColor || "mint";
    const colors: Record<string, string> = {
      mint: "34, 211, 166",
      ocean: "59, 130, 246",
      violet: "139, 92, 246",
      rose: "244, 63, 94",
      amber: "245, 158, 11",
      coral: "255, 126, 51",
      lavender: "167, 139, 250",
      stone: "120, 113, 108",
    };
    root.style.setProperty("--brand-rgb", colors[accent] || colors.mint);
  }, [state.settings.theme, state.settings.accentColor, state.settings.language, ready]);

  /* ---------------- sync engine ---------------- */
  const runSync = useCallback(async () => {
    if (typeof window === "undefined") return;
    // The Android APK is a static export with no server — stay purely local.
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") return;
    if (inFlightRef.current) {
      // A sync is already in flight — remember it and retry right after.
      retryRef.current = true;
      return;
    }
    inFlightRef.current = true;
    setSyncing(true);
    const revisionAtStart = revisionRef.current;
    const snapshot = stateRef.current;
    try {
      const response = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceKey: deviceKeyRef.current,
          settings: snapshot.settings,
          habits: snapshot.habits,
          logs: snapshot.logs,
          deletedHabitIds: [...deletedRef.current],
        }),
      });
      if (!response.ok) throw new Error("sync failed");
      const data = (await response.json()) as SyncResponse;
      deletedRef.current.clear();
      dirtyRef.current = false;
      setOffline(false);
      setLastSyncedAt(data.serverTime ?? Date.now());
      // Only adopt the canonical state if nothing changed locally meanwhile.
      if (revisionAtStart === revisionRef.current) {
        setState({
          settings: { ...DEFAULT_SETTINGS, ...data.settings },
          habits: data.habits,
          logs: data.logs,
        });
        stateRef.current = {
          settings: { ...DEFAULT_SETTINGS, ...data.settings },
          habits: data.habits,
          logs: data.logs,
        };
        persistState(stateRef.current);
      }
    } catch {
      setOffline(true);
    } finally {
      inFlightRef.current = false;
      setSyncing(false);
      if (retryRef.current) {
        retryRef.current = false;
        setTimeout(() => {
          void runSync();
        }, 400);
      }
    }
  }, []);

  const scheduleSync = useCallback(
    (delay = 900) => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
      syncTimerRef.current = setTimeout(() => {
        void runSync();
      }, delay);
    },
    [runSync],
  );

  useEffect(() => {
    if (!ready) return;
    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "1") return;
    void runSync();
    const interval = setInterval(() => {
      if (dirtyRef.current || navigator.onLine === false) void runSync();
    }, 45_000);
    const onOnline = () => {
      if (dirtyRef.current) void runSync();
    };
    window.addEventListener("online", onOnline);
    return () => {
      clearInterval(interval);
      window.removeEventListener("online", onOnline);
    };
  }, [ready, runSync]);

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, []);

  /* ---------------- toasts ---------------- */
  const notify = useCallback((text: string, kind: ToastKind = "success") => {
    toastIdRef.current += 1;
    const id = toastIdRef.current;
    setToasts((current) => [...current, { id, text, kind }]);
    setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2600);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  /* ---------------- notification engine ---------------- */
  const notifiedRef = useRef<Set<string>>(new Set());

  /** Persist the deduplication set so stamps survive page refreshes. */
  const persistNotified = useCallback((n: Set<string>) => {
    try {
      // Keep the set bounded — trim entries older than 7 days
      const today = new Date();
      const cutoff = new Date(today);
      cutoff.setDate(cutoff.getDate() - 7);
      const yyyy = cutoff.getFullYear();
      const mm = String(cutoff.getMonth() + 1).padStart(2, "0");
      const dd = String(cutoff.getDate()).padStart(2, "0");
      const cutoffStr = `${yyyy}-${mm}-${dd}`;
      const pruned = new Set<string>();
      for (const stamp of n) {
        // stamps start with YYYY-MM-DD or contain it after colon; keep if recent or not date-prefixed
        const dateMatch = stamp.match(/^(\d{4}-\d{2}-\d{2})/);
        if (!dateMatch || dateMatch[1] >= cutoffStr) pruned.add(stamp);
      }
      notifiedRef.current = pruned;
      window.localStorage.setItem(NOTIFIED_KEY, JSON.stringify([...pruned]));
    } catch {
      /* storage unavailable — non-fatal */
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    // Load saved stamps
    try {
      const raw = window.localStorage.getItem(NOTIFIED_KEY);
      if (raw) notifiedRef.current = new Set(JSON.parse(raw) as string[]);
    } catch {
      notifiedRef.current = new Set();
    }

    const tick = () => {
      const snapshot = stateRef.current;
      const { settings, habits, logs } = snapshot;

      // Respect the global reminders toggle
      if (!settings.remindersEnabled) return;

      const lang = settings.language;
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

      // --- 1. Per-habit reminders ---
      for (const habit of habits) {
        if (habit.status !== "active" || !habit.reminderTime) continue;
        maybeFireHabitReminder(
          habit.id,
          habit.name,
          habit.reminderTime,
          hhmm,
          lang,
          notifiedRef.current,
          persistNotified,
        );
      }

      // --- 2. Global daily reminder ---
      const idx = buildLogIndex(logs);
      const todayHabits = habitsForDay(habits, now);
      const todayDone = todayHabits.filter(h => idx.get(h.id)?.has(dateKey(now))).length;
      const pending = todayHabits.length - todayDone;
      maybeFireGlobalReminder(
        pending,
        settings.reminderTime,
        hhmm,
        lang,
        notifiedRef.current,
        persistNotified,
      );

      // --- 3. All-done celebration ---
      if (todayHabits.length > 0 && pending === 0) {
        maybeFireAllDoneNotification(lang, notifiedRef.current, persistNotified);
      }

      // --- 4. Streak milestones ---
      for (const habit of habits) {
        if (habit.status !== "active") continue;
        const streak = habitStreak(habit, idx, now);
        if (streak > 0) {
          maybeFireStreakMilestone(
            habit.id,
            habit.name,
            streak,
            lang,
            notifiedRef.current,
            persistNotified,
          );
        }
      }

      // --- 5. Motivational quote (every 3 hours) ---
      maybeFireQuoteNotification(lang, notifiedRef.current, persistNotified);
    };

    // Run immediately once, then every 60 seconds (fine-grained minute matching)
    tick();
    const interval = setInterval(tick, 60_000);
    return () => clearInterval(interval);
  }, [ready, persistNotified]);

  /* ---------------- mutations ---------------- */
  const commit = useCallback(
    (updater: (current: AppState) => AppState) => {
      setState(updater);
      revisionRef.current += 1;
      dirtyRef.current = true;
      scheduleSync();
    },
    [scheduleSync],
  );

  /** Short, subtle confirmation tone (Web Audio — no asset download). */
  const playChime = useCallback(() => {
    try {
      const AudioContextCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextCtor) return;
      const context = new AudioContextCtor();
      const now = context.currentTime;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      gain.connect(context.destination);
      [660, 990].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now + index * 0.09);
        oscillator.connect(gain);
        oscillator.start(now + index * 0.09);
        oscillator.stop(now + 0.45);
      });
      setTimeout(() => void context.close(), 700);
    } catch {
      /* audio unavailable — silent fallback */
    }
  }, []);

  const toggleCompletion = useCallback(
    (habitId: string, day?: Date, value?: number) => {
      const target = day ?? todayDate();
      const key = dateKey(target);
      const logId = logIdFor(habitId, key);
      let becameDone = false;
      let soundOn = false;
      commit((current) => {
        const exists = current.logs.some((log) => log.id === logId);
        becameDone = !exists;
        soundOn = current.settings.soundEnabled;
        if (exists) return { ...current, logs: current.logs.filter((log) => log.id !== logId) };
        return { ...current, logs: [...current.logs, { id: logId, habitId, day: key, updatedAt: Date.now(), value } satisfies HabitLog] };
      });
      if (becameDone && soundOn) playChime();
      const msg = becameDone ? (stateRef.current.settings.language==="si" ? "සම්පූර්ණයි!" : "Done!") : (stateRef.current.settings.language==="si" ? "ආපසු හැරෙව්වා." : "Undone.");
      notify(msg, becameDone ? "success" : "info");
    },
    [commit, notify, playChime],
  );

  const saveHabit = useCallback(
    (draft: HabitDraftInput, id?: string) => {
      const snapshot = stateRef.current;
      const now = Date.now();
      if (id) {
        const existing = snapshot.habits.find((habit) => habit.id === id);
        if (!existing) return false;
        commit((current) => ({
          ...current,
          habits: current.habits.map((habit) =>
            habit.id === id ? { ...habit, ...draft, updatedAt: now } : habit,
          ),
        }));
        notify("පුරුද්ද යාවත්කාලීන කළා.");
        return true;
      }
      const habit: Habit = {
        id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `habit-${now}-${Math.random().toString(36).slice(2)}`,
        ...draft,
        status: "active",
        trackingMethod: draft.trackingMethod ?? "simple",
        targetValue: draft.targetValue ?? 1,
        unit: draft.unit ?? "",
        restDays: draft.restDays ?? [],
        graceDaysPerWeek: draft.graceDaysPerWeek ?? 0,
        createdAt: now,
        updatedAt: now,
      };
      commit((current) => ({ ...current, habits: [...current.habits, habit] }));
      notify("පුරුද්ද එක් කළා.");
      return true;
    },
    [commit, notify],
  );

  const deleteHabit = useCallback(
    (id: string) => {
      deletedRef.current.add(id);
      commit((current) => ({
        ...current,
        habits: current.habits.filter((habit) => habit.id !== id),
        logs: current.logs.filter((log) => log.habitId !== id),
      }));
      notify("පුරුද්ද මකා දැම්මා.", "info");
    },
    [commit, notify],
  );

  const setHabitStatus = useCallback(
    (id: string, status: Habit["status"]) => {
      commit((current) => ({
        ...current,
        habits: current.habits.map((habit) =>
          habit.id === id ? { ...habit, status, updatedAt: Date.now() } : habit,
        ),
      }));
      notify(status === "paused" ? "පුරුද්ද විරාම කළා." : "පුරුද්ද නැවත අරඹන්න ලදී.");
    },
    [commit, notify],
  );

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      commit((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
    },
    [commit],
  );

  const completeOnboarding = useCallback(
    (name?: string) => {
      commit((current) => ({
        ...current,
        settings: {
          ...current.settings,
          onboardingCompleted: true,
          displayName: name?.trim() ? name.trim() : current.settings.displayName,
        },
      }));
    },
    [commit],
  );

  const addStarterHabits = useCallback(() => {
    const created = starterHabits();
    commit((current) => ({
      ...current,
      habits: [...current.habits, ...created.filter((habit) => habit.name.length > 0)],
    }));
    notify("ආදර්ශ පුරුදු එකතු කළා.");
  }, [commit, notify]);

  const resetAll = useCallback(() => {
    const fresh = emptyState();
    fresh.settings.onboardingCompleted = true;
    commit(() => fresh);
    notify("සියලු දත්ත මකා දැම්මා.", "info");
  }, [commit, notify]);

  const exportData = useCallback(() => {
    const snapshot = stateRef.current;
    return JSON.stringify(
      {
        app: "STREAKLY",
        studio: "SHAUN DAVID STUDIOS",
        exportedAt: new Date().toISOString(),
        settings: snapshot.settings,
        habits: snapshot.habits,
        logs: snapshot.logs,
      },
      null,
      2,
    );
  }, []);

  const importData = useCallback(
    (json: string) => {
      try {
        const parsed = JSON.parse(json);
        if (parsed.app !== "STREAKLY") return false;
        commit(() => ({
          settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
          habits: Array.isArray(parsed.habits) ? parsed.habits : [],
          logs: Array.isArray(parsed.logs) ? parsed.logs : [],
        }));
        notify("දත්ත සාර්ථකව යථා තත්ත්වයට පත් කරන ලදී.", "success");
        return true;
      } catch {
        notify("දත්ත යථා තත්ත්වයට පත් කිරීම අසාර්ථක විය.", "error");
        return false;
      }
    },
    [commit, notify],
  );

  const logIndex = useMemo(() => buildLogIndex(state.logs), [state.logs]);
  const t = useMemo(() => getDictionary(state.settings.language), [state.settings.language]);

  // Expose a one-tap test: fires an immediate notification with a motivational quote
  const sendTestNotification = useCallback((): boolean => {
    if (typeof window === "undefined") return false;
    // Import inline to keep this callable without hooks
    const { sendTestNotification: fire } = require("./notifications") as typeof import("./notifications");
    return fire(stateRef.current.settings.language);
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      syncing,
      offline,
      lastSyncedAt,
      settings: state.settings,
      habits: state.habits,
      logs: state.logs,
      logIndex,
      today,
      toasts,
      t,
      notify,
      dismissToast,
      toggleCompletion,
      saveHabit,
      deleteHabit,
      setHabitStatus,
      updateSettings,
      completeOnboarding,
      addStarterHabits,
      resetAll,
      exportData,
      importData,
      sendTestNotification,
    }),
    [
      ready,
      syncing,
      offline,
      lastSyncedAt,
      state,
      logIndex,
      today,
      toasts,
      t,
      notify,
      dismissToast,
      toggleCompletion,
      saveHabit,
      deleteHabit,
      setHabitStatus,
      updateSettings,
      completeOnboarding,
      addStarterHabits,
      resetAll,
      exportData,
      importData,
      sendTestNotification,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStreakly(): StoreValue {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStreakly must be used inside StreaklyProvider");
  return context;
}
