"use client";

import { useMemo, useState } from "react";
import { ListChecks, Pause, Search } from "lucide-react";
import { HABIT_CATEGORIES, categoryLabel } from "@/lib/sinhala";
import { dateKey, habitStreak, isDone } from "@/lib/logic";
import { useStreakly } from "@/lib/store";
import HabitCard from "@/components/habit-card";
import { EmptyState } from "@/components/ui";

interface Props { onOpenHabit: (habitId: string) => void; onNewHabit: () => void; }
type Filter = "all" | "active" | "paused" | "done" | "pending";

export default function HabitsScreen({ onOpenHabit, onNewHabit }: Props) {
  const { habits, logIndex, today, toggleCompletion, t, settings } = useStreakly();
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState<string>("all");
  const [query, setQuery] = useState("");
  const todayKey = dateKey(today);

  const filters = [
    { id: "all", label: (t as any).habitsScreen.filters.all },
    { id: "pending", label: (t as any).habitsScreen.filters.pending },
    { id: "done", label: (t as any).habitsScreen.filters.done },
    { id: "active", label: (t as any).habitsScreen.filters.active },
    { id: "paused", label: (t as any).habitsScreen.filters.paused },
  ] as const;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return habits.filter((h) => {
      if (category !== "all" && h.category !== category) return false;
      if (q && !h.name.toLowerCase().includes(q)) return false;
      if (filter === "active") return h.status === "active";
      if (filter === "paused") return h.status === "paused";
      if (filter === "done") return isDone(logIndex, h.id, todayKey);
      if (filter === "pending") return h.status === "active" && !isDone(logIndex, h.id, todayKey);
      return true;
    }).sort((a, b) => {
      const aDone = isDone(logIndex, a.id, todayKey) ? 1 : 0;
      const bDone = isDone(logIndex, b.id, todayKey) ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      return b.updatedAt - a.updatedAt;
    });
  }, [habits, logIndex, filter, category, query, todayKey]);

  const usedCategories = useMemo(() => {
    const s = new Set(habits.map((h) => h.category));
    return HABIT_CATEGORIES.filter((item) => s.has(item.id));
  }, [habits]);

  const counts = useMemo(() => ({
    total: habits.length,
    active: habits.filter((h) => h.status === "active").length,
    paused: habits.filter((h) => h.status === "paused").length,
  }), [habits]);

  // No duplicate FAB here — header owns New Habit via onNewHabit prop but we removed FAB duplication by app.tsx logic.
  // This screen keeps its own header button? We actually keep header count but NO extra New Habit button to avoid duplication with header? 
  // For premium hierarchy, Habits screen header button is the primary — FAB is hidden on this tab.

  return (
    <div className="px-4 pb-4 pt-2">
      <header className="animate-fade-up">
        <h1 className="text-[20px] font-semibold text-ink">{(t as any).habitsScreen.title}</h1>
        <p className="mt-0.5 text-[12px] text-muted">{(t as any).habitsScreen.subtitle(counts.total, counts.active, counts.paused)}</p>
      </header>

      {habits.length > 0 ? (
        <>
          <div className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-surface-2 px-3.5 py-2.5">
            <Search size={16} className="text-muted" strokeWidth={2} aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={(t as any).common.searchPlaceholder} className="w-full bg-transparent text-[13px] text-ink outline-none placeholder:text-muted" />
          </div>

          <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
            {filters.map((item) => (
              <button key={item.id} type="button" onClick={() => setFilter(item.id as Filter)} aria-pressed={filter === item.id} className={`tap shrink-0 rounded-full border px-3.5 py-2 text-[12px] font-medium transition ${filter === item.id ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-2 text-muted"}`}>{item.label}</button>
            ))}
          </div>

          {usedCategories.length > 1 && (
            <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4">
              <button type="button" onClick={() => setCategory("all")} className={`tap shrink-0 rounded-full border px-3 py-1.5 text-[11px] ${category === "all" ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-2 text-muted"}`}>{(t as any).habitsScreen.allCategories}</button>
              {usedCategories.map((item) => (
                <button key={item.id} type="button" onClick={() => setCategory(item.id)} className={`tap shrink-0 rounded-full border px-3 py-1.5 text-[11px] ${category === item.id ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-2 text-muted"}`}>{categoryLabel(item.id, settings.language)}</button>
              ))}
            </div>
          )}

          <div className="mt-4 space-y-2.5">
            {visible.length === 0 ? (
              <EmptyState icon={<ListChecks size={22} />} title={(t as any).common.noResults} body={(t as any).common.noResultsBody} action={<button type="button" onClick={() => { setFilter("all"); setCategory("all"); setQuery(""); }} className="tap rounded-2xl border border-line bg-surface-2 px-4 py-2.5 text-[13px] font-medium text-ink">{(t as any).common.clearFilter}</button>} />
            ) : (
              visible.map((habit, index) => (
                <HabitCard key={habit.id} habit={habit} index={index} done={isDone(logIndex, habit.id, todayKey)} streak={habitStreak(habit, logIndex, today)} onToggle={() => toggleCompletion(habit.id)} onOpen={() => onOpenHabit(habit.id)} />
              ))
            )}
          </div>

          {visible.some((h) => h.status === "paused") && (
            <p className="mt-4 flex items-center gap-1.5 px-1 text-[11px] text-muted"><Pause size={11} />{(t as any).habitsScreen.pausedNote}</p>
          )}
        </>
      ) : (
        <div className="mt-6">
          <EmptyState
            icon={<ListChecks size={22} />}
            title={(t as any).habitsScreen.emptyTitle}
            body={(t as any).habitsScreen.emptyBody}
            action={
              <button type="button" onClick={onNewHabit} className="tap w-full rounded-2xl bg-brand px-4 py-3 text-[13px] font-semibold text-white">{(t as any).home.newHabit}</button>
            }
          />
          <p className="mt-4 text-center text-[11px] text-muted">{(t as any).habitsScreen.categoriesLabel} {HABIT_CATEGORIES.map((c) => categoryLabel(c.id, settings.language)).join(" · ")}</p>
        </div>
      )}
    </div>
  );
}
