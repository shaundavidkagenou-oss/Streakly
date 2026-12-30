import {
  bigint,
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

export const profiles = pgTable("profiles", {
  id: uuid("id").primaryKey().defaultRandom(),
  deviceKey: text("device_key").notNull().unique(),
  displayName: text("display_name").notNull().default(""),
  onboardingCompleted: boolean("onboarding_completed").notNull().default(false),
  theme: text("theme").notNull().default("dark"),
  language: text("language").notNull().default("si"),
  accentColor: text("accent_color").notNull().default("mint"),
  remindersEnabled: boolean("reminders_enabled").notNull().default(true),
  reminderTime: text("reminder_time").notNull().default("20:00"),
  soundEnabled: boolean("sound_enabled").notNull().default(true),
  weekStartsOn: integer("week_starts_on").notNull().default(1),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const habits = pgTable("habits", {
  id: uuid("id").primaryKey(),
  profileId: uuid("profile_id")
    .notNull()
    .references(() => profiles.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  icon: text("icon").notNull().default("flame"),
  color: text("color").notNull().default("mint"),
  category: text("category").notNull().default("other"),
  scheduleType: text("schedule_type").notNull().default("daily"),
  weekdays: jsonb("weekdays").$type<number[]>().notNull().default([]),
  targetPerWeek: integer("target_per_week").notNull().default(7),
  reminderTime: text("reminder_time"),
  status: text("status").notNull().default("active"),
  trackingMethod: text("tracking_method").notNull().default("simple"),
  targetValue: integer("target_value").notNull().default(1),
  unit: text("unit").notNull().default(""),
  restDays: jsonb("rest_days").$type<number[]>().notNull().default([]),
  graceDaysPerWeek: integer("grace_days_per_week").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
});

export const habitLogs = pgTable(
  "habit_logs",
  {
    id: text("id").primaryKey(),
    habitId: uuid("habit_id")
      .notNull()
      .references(() => habits.id, { onDelete: "cascade" }),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    day: text("day").notNull(),
    value: integer("value"),
    updatedAt: bigint("updated_at", { mode: "number" }).notNull(),
  },
  (table) => [uniqueIndex("habit_logs_habit_day_key").on(table.habitId, table.day)],
);

export type ProfileRow = typeof profiles.$inferSelect;
export type HabitRow = typeof habits.$inferSelect;
export type HabitLogRow = typeof habitLogs.$inferSelect;
