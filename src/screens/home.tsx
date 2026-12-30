"use client";

import { useMemo } from "react";
import { CalendarDays, Flame, Sparkles, Sun } from "lucide-react";
import {
  formatSinhalaFullDate,
  greetingFor,
  dayCountLabel,
  pickMessage,
} from "@/lib/sinhala";
import {
  dayProgress,
  habitsForDay,
  habitStreak,
  isDone,
  overallStreak,
  dateKey,
  addDays,
  startOfWeek,
} from "@/lib/logic";
import { useStreakly } from "@/lib/store";
import HabitCard from "@/components/habit-card";
import { EmptyState, PrimaryButton, ProgressRing } from "@/components/ui";

interface Props { onOpenHabit: (habitId: string) => void; onNewHabit: () => void; }

export default function HomeScreen({ onOpenHabit, onNewHabit }: Props) {
  const { habits, logIndex, today, settings, toggleCompletion, addStarterHabits, t } = useStreakly();

  const todayList = useMemo(() => habitsForDay(habits, today), [habits, today]);
  const progress = useMemo(() => dayProgress(habits, logIndex, today), [habits, logIndex, today]);
  const streak = useMemo(() => overallStreak(habits, logIndex, today), [habits, logIndex, today]);
  const todayKey = dateKey(today);

  const weekStrip = useMemo(() => {
    const start = startOfWeek(today);
    return Array.from({ length: 7 }, (_, i) => {
      const day = addDays(start, i);
      const value = dayProgress(habits, logIndex, day);
      return { day, value, isToday: dateKey(day) === todayKey, future: day > today };
    });
  }, [habits, logIndex, today, todayKey]);

  const msgCfg = (t as any).home.motivation;
  const pool = habits.length === 0 ? [msgCfg.noHabits] : progress.total > 0 && progress.done === progress.total ? [msgCfg.done, ...msgCfg.quotes] : [msgCfg.pending, ...msgCfg.quotes];
  const message = pickMessage(pool, `${todayKey}-${progress.done}`);
  const displayName = settings.displayName.trim();

  const labels = (t as any).home.weekDaysShort as string[];

  return (
    <div className="px-4 pb-4 pt-2">
      <header className="animate-fade-up">
        <p className="text-[12px] font-medium text-brand">{greetingFor(new Date(), settings.language)}</p>
        <h1 className="mt-0.5 text-[21px] font-semibold leading-snug text-ink">
          {displayName ? (t as any).home.welcomePersonal(displayName) : (t as any).home.welcomeGeneric}
        </h1>
        <p className="mt-1 flex items-center gap-1.5 text-[12px] text-muted">
          <CalendarDays size={13} strokeWidth={2} aria-hidden />
          {formatSinhalaFullDate(today, settings.language)}
        </p>
      </header>

      <section className="card-surface animate-fade-up mt-4 overflow-hidden rounded-[26px] p-4" style={{ animationDelay: "60ms" }}>
        <div className="flex items-center gap-4">
          <ProgressRing value={progress.ratio} size={98} stroke={9}>
            <span className="text-[20px] font-semibold leading-none text-ink">{progress.done}<span className="text-[13px] text-muted">/{progress.total}</span></span>
            <span className="mt-1 text-[10px] text-muted">{t.common.today}</span>
          </ProgressRing>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium tracking-wide text-muted uppercase">{(t as any).home.progressTitle}</p>
            <p className="mt-1 text-[15px] font-semibold text-ink">
              {progress.total === 0 ? (t as any).home.progressEmpty : progress.done === progress.total ? (t as any).home.progressComplete : (t as any).home.remaining(progress.total - progress.done)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-2.5 py-1 text-[12px] font-semibold text-amber-600">
                <Flame size={12} strokeWidth={2.3} />{dayCountLabel(streak, settings.language)}
              </span>
              <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand-ink">{Math.round(progress.ratio * 100)}% {t.common.done}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
          {weekStrip.map((item, idx) => (
            <div key={dateKey(item.day)} className="flex flex-col items-center gap-1">
              <span className={`text-[10px] ${item.isToday ? "font-semibold text-brand" : "text-muted"}`}>{labels[idx]}</span>
              <span className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-medium ${item.future ? "bg-surface-2 text-muted opacity-50" : item.value.total === 0 ? "bg-surface-2 text-muted" : item.value.done === item.value.total ? "bg-brand text-white" : "bg-surface-3 text-ink-soft"}`}>
                {item.value.total > 0 && item.value.done === item.value.total ? <Sparkles size={11} /> : item.day.getDate()}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-5">
        <h2 className="px-1 text-[13px] font-semibold tracking-wide text-muted uppercase">{(t as any).home.todayHabits}</h2>
        <div className="mt-3 space-y-2.5">
          {todayList.length === 0 ? (
            habits.length === 0 ? (
              <EmptyState
                icon={<Sun size={24} />}
                title={(t as any).home.noHabitsTitle}
                body={(t as any).home.noHabitsBody}
                action={
                  <div className="space-y-2.5 w-full">
                    <PrimaryButton onClick={onNewHabit}>{(t as any).home.newHabit}</PrimaryButton>
                    <button type="button" onClick={addStarterHabits} className="tap w-full rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[13px] font-medium text-muted">{(t as any).home.starterAction}</button>
                  </div>
                }
              />
            ) : (
              <EmptyState icon={<Sun size={22} />} title={(t as any).home.noScheduleTitle} body={(t as any).home.noScheduleBody} />
            )
          ) : (
            todayList.map((habit, index) => (
              <HabitCard key={habit.id} habit={habit} index={index} done={isDone(logIndex, habit.id, todayKey)} streak={habitStreak(habit, logIndex, today)} onToggle={() => toggleCompletion(habit.id)} onOpen={() => onOpenHabit(habit.id)} />
            ))
          )}
        </div>
      </section>

      <section className="animate-fade-up mt-5 rounded-[22px] border border-line bg-gradient-to-br from-brand-soft to-transparent p-4" style={{ animationDelay: "160ms" }}>
        <p className="flex items-start gap-2 text-[13px] leading-[1.9] text-ink-soft"><Sparkles size={15} className="mt-0.5 shrink-0 text-brand" />{message}</p>
      </section>
    </div>
  );
}
