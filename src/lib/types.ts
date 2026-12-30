/** Shared domain types used by both the client store and the sync API. */

export type ScheduleType = "daily" | "weekdays" | "weekly";
export type HabitStatus = "active" | "paused";
export type ThemeMode = "dark" | "light";
export type CategoryId =
  | "health"
  | "education"
  | "exercise"
  | "personal"
  | "work"
  | "mind"
  | "other";

export type AppLanguage = "si" | "en";
export type TrackingMethod = "simple" | "quantity" | "duration";

export interface Habit {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: CategoryId;
  scheduleType: ScheduleType;
  weekdays: number[];
  targetPerWeek: number;
  reminderTime: string | null;
  status: HabitStatus;
  createdAt: number;
  updatedAt: number;
  // Advanced tracking
  trackingMethod: TrackingMethod;
  targetValue: number; // e.g. 10 pages, 30 minutes
  unit: string; // Si/En unit label
  // Streak improvements
  restDays: number[]; // 0=Sun...6=Sat — planned rest, never counts as missed
  graceDaysPerWeek: number; // 0..2 grace days allowed per week
}

export interface HabitLog {
  id: string;
  habitId: string;
  day: string; // YYYY-MM-DD
  updatedAt: number;
  // For quantity/duration tracking
  value?: number; // e.g. completed 7/10 pages
}

export interface AppSettings {
  displayName: string;
  onboardingCompleted: boolean;
  theme: ThemeMode;
  language: AppLanguage;
  remindersEnabled: boolean;
  reminderTime: string;
  soundEnabled: boolean;
  accentColor?: string;
  weekStartsOn: 0 | 1; // 0=Sunday, 1=Monday
}

export interface AppState {
  settings: AppSettings;
  habits: Habit[];
  logs: HabitLog[];
}

export interface HabitColor {
  id: string;
  label: string;
  base: string;
  soft: string;
  ring: string;
}

export interface HabitIconDef {
  id: string;
  label: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface OnboardingSlide {
  title: string;
  body: string;
  icon: string;
  color: string;
}

export interface SyncPush {
  deviceKey: string;
  settings: AppSettings;
  habits: Habit[];
  logs: HabitLog[];
  deletedHabitIds: string[];
}

export interface SyncResponse {
  settings: AppSettings;
  habits: Habit[];
  logs: HabitLog[];
  serverTime: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  displayName: "",
  onboardingCompleted: false,
  theme: "dark",
  language: "si",
  remindersEnabled: true,
  reminderTime: "20:00",
  soundEnabled: true,
  accentColor: "mint",
  weekStartsOn: 1,
};

export const emptyState = (): AppState => ({
  settings: { ...DEFAULT_SETTINGS },
  habits: [],
  logs: [],
});
