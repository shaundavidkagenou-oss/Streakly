"use client";

import { Check, ChevronRight, Flame, Pause, Timer, Hash } from "lucide-react";
import { habitColor, dayCountLabel } from "@/lib/sinhala";
import { formatTime, scheduleLabel } from "@/lib/logic";
import type { Habit } from "@/lib/types";
import { HabitIcon } from "./ui";
import { useStreakly } from "@/lib/store";

export default function HabitCard({ habit, done, streak, onToggle, onOpen, index = 0 }: { habit: Habit; done: boolean; streak?: number; onToggle: () => void; onOpen?: () => void; index?: number }) {
  const { t, settings } = useStreakly();
  const palette = habitColor(habit.color);
  const paused = habit.status === "paused";

  const trackingLabel = habit.trackingMethod === "quantity" ? `${habit.targetValue} ${habit.unit}` : habit.trackingMethod === "duration" ? `${habit.targetValue} ${habit.unit || "min"}` : null;

  return (
    <div className="animate-fade-up" style={{ animationDelay: `${Math.min(index * 40, 300)}ms` }}>
      <div className="card-surface relative overflow-hidden rounded-[22px] transition-all" style={{ borderColor: done ? palette.ring : "var(--line)", background: done ? `linear-gradient(120deg, ${palette.soft} 0%, var(--surface) 60%)` : "var(--surface)" }}>
        {done && <span className="absolute inset-y-0 left-0 w-[3px]" style={{ backgroundColor: palette.base }} aria-hidden />}
        <div className="flex items-center gap-3 p-3.5">
          <button type="button" onClick={onOpen} disabled={!onOpen} className="tap flex min-w-0 flex-1 items-center gap-3 text-left">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition" style={{ backgroundColor: done ? palette.base : palette.soft, color: done ? "#fff" : palette.base }}>
              <HabitIcon icon={habit.icon} size={20} strokeWidth={2} />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block truncate text-[14px] font-semibold leading-snug ${paused ? "opacity-60" : ""}`}>{habit.name}</span>
              <span className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-muted">
                {paused ? <><Pause size={10} />{t.common.paused}</> : <>{scheduleLabel(habit)} {habit.reminderTime ? `· ${formatTime(habit.reminderTime)}` : ""}</>}
                {trackingLabel && <span className="ml-1 inline-flex max-w-full items-center gap-0.5 truncate rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px]">{habit.trackingMethod === "duration" ? <Timer size={10}/> : <Hash size={10}/>}{trackingLabel}</span>}
              </span>
              {typeof streak === "number" && streak > 0 && (
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium" style={{ color: palette.base }}><Flame size={11} />{dayCountLabel(streak, settings.language)}</span>
              )}
              <span className={`mt-1 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium ${habit.status==="active" ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : habit.status==="paused" ? "bg-amber-500/10 text-amber-600" : "bg-brand-soft text-brand-ink"}`}>{habit.status==="active" ? t.common.active : habit.status==="paused" ? t.common.paused : t.common.done}</span>
            </span>
            {onOpen && <ChevronRight size={16} className="shrink-0 text-muted" />}
          </button>
          <button type="button" onClick={onToggle} disabled={paused} aria-pressed={done} className={`tap flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition ${paused ? "opacity-40 cursor-not-allowed" : ""}`} style={{ borderColor: done ? "transparent" : "var(--line)", backgroundColor: done ? palette.base : "var(--surface-2)", color: done ? "#fff" : "var(--muted)" }}>
            <Check size={18} strokeWidth={done ? 2.6 : 2.1} className={done ? "animate-pop-in" : ""} />
          </button>
        </div>
      </div>
    </div>
  );
}
