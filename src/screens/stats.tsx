"use client";

import { useMemo, useState } from "react";
import { Award, ChartNoAxesColumn, Flame, Lock, Sparkles, Trophy, TrendingUp, BarChart3 } from "lucide-react";
import { ACHIEVEMENTS, dayCountLabel, sinhalaWeekdayShort, categoryLabel, habitColor } from "@/lib/sinhala";
import { dateKey, habitStats, overallStreak, overviewStats, weeklyReport } from "@/lib/logic";
import { useStreakly } from "@/lib/store";
import { EmptyState, HabitIcon, ProgressRing, StatTile } from "@/components/ui";
import ShareCard from "@/components/share-card";

export default function StatsScreen() {
  const { habits, logIndex, today, t, settings } = useStreakly();
  const [timeframe, setTimeframe] = useState<"week" | "month">("week");
  const overview = useMemo(() => overviewStats(habits, logIndex, today), [habits, logIndex, today]);
  const report = useMemo(() => weeklyReport(habits, logIndex, today), [habits, logIndex, today]);
  const streak = useMemo(() => overallStreak(habits, logIndex, today), [habits, logIndex, today]);
  const perHabit = useMemo(() => habits.map((h) => habitStats(h, logIndex, today)).sort((a, b) => b.rate30 - a.rate30), [habits, logIndex, today]);
  const unlocked = useMemo(() => {
    const s = new Set<string>();
    if (habits.length > 0) s.add("first_habit");
    const total = [...logIndex.values()].reduce((a, b) => a + b.size, 0);
    if (total > 0) s.add("first_done");
    if (total >= 50) s.add("total_50");
    const max = perHabit.reduce((m, x) => Math.max(m, x.streak), 0);
    if (max >= 3) s.add("streak_3");
    if (max >= 7) s.add("streak_7");
    if (max >= 14) s.add("streak_14");
    if (max >= 30) s.add("streak_30");
    if (max >= 100) s.add("streak_100");
    if (habits.filter((h) => h.status === "active").length >= 5) s.add("variety_5");
    const weekFull = overview.weekBars.every((b) => b.progress.total === 0 || b.progress.done === b.progress.total);
    if (weekFull && habits.length > 0) s.add("perfect_week");
    return s;
  }, [habits, logIndex, perHabit, overview.weekBars]);

  if (habits.length === 0) {
    return (
      <div className="px-4 pb-4 pt-2">
        <header className="animate-fade-up">
          <h1 className="text-[20px] font-semibold text-ink">{(t as any).stats.title}</h1>
          <p className="mt-0.5 text-[12px] text-muted">{(t as any).stats.subtitle}</p>
        </header>
        <div className="mt-8">
          <div className="card-surface rounded-[22px] p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand"><BarChart3 size={24} /></div>
            <h3 className="mt-4 text-[14px] font-semibold text-ink">{(t as any).stats.emptyTitle}</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-muted">{(t as any).stats.emptyBody}</p>
            <div className="mt-4 h-2 w-full rounded-full bg-surface-2 overflow-hidden"><div className="h-full w-1/3 bg-brand/30 rounded-full" /></div>
            <p className="mt-2 text-[10px] text-muted">{settings.language==="si" ? "පුරුදු සම්පූර්ණ කළ විට මෙහි ප්‍රස්තාර පෙන්වයි" : "Charts appear as you complete habits"}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pb-4 pt-2">
      <header className="animate-fade-up">
        <h1 className="text-[20px] font-semibold text-ink">{(t as any).stats.title}</h1>
        <p className="mt-0.5 text-[12px] text-muted">{(t as any).stats.subtitle}</p>
      </header>

      <div className="mt-4 flex gap-2">
        {(["week","month"] as const).map(k=>(
          <button key={k} onClick={()=>setTimeframe(k)} className={`tap flex-1 rounded-xl border py-2 text-[12px] font-medium ${timeframe===k ? "bg-brand text-white border-brand" : "bg-surface-2 text-muted border-line"}`}>{k==="week" ? (settings.language==="si" ? "සතිය" : "Week") : (settings.language==="si" ? "මාසය" : "Month")}</button>
        ))}
      </div>

      <section className="card-surface animate-fade-up mt-4 flex items-center gap-4 rounded-[24px] p-4" style={{ animationDelay: "50ms" }}>
        <ProgressRing value={timeframe==="week" ? report.percent : overview.rate30} size={92} stroke={9}>
          <span className="text-[18px] font-bold leading-none text-ink">{Math.round((timeframe==="week"? report.percent : overview.rate30)*100)}%</span>
          <span className="mt-1 text-[10px] text-muted">{timeframe==="week" ? (settings.language==="si" ? "සතිය" : "Week") : (settings.language==="si" ? "දින 30" : "30d")}</span>
        </ProgressRing>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] tracking-wide text-muted uppercase">{(t as any).stats.overallRate}</p>
          <p className="mt-1 text-[14px] font-semibold text-ink">{overview.today.done}/{overview.today.total} {t.common.today}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-[11px] font-semibold text-amber-600"><Flame size={11}/>{dayCountLabel(streak, settings.language)}</span>
            <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-brand-ink">{settings.language==="si" ? `පරිපූර්ණ ${overview.perfectDays}` : `Perfect ${overview.perfectDays}`}</span>
          </div>
        </div>
      </section>

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <h2 className="text-[12px] font-semibold tracking-wide text-muted uppercase">{(t as any).weeklyReport.title}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <div className="min-w-0 rounded-2xl bg-surface-2 p-2.5 text-center"><p className="text-[18px] font-bold leading-none text-ink">{report.totalCompleted}</p><p className="mt-1 break-words text-[10px] leading-tight text-muted">{(t as any).weeklyReport.totalCompleted}</p></div>
          <div className="min-w-0 rounded-2xl bg-surface-2 p-2.5 text-center"><p className="text-[18px] font-bold leading-none text-ink">{report.totalScheduled}</p><p className="mt-1 break-words text-[10px] leading-tight text-muted">{(t as any).weeklyReport.totalScheduled}</p></div>
          <div className="min-w-0 rounded-2xl bg-brand-soft p-2.5 text-center"><p className="text-[18px] font-bold leading-none text-brand-ink">{Math.round(report.percent*100)}%</p><p className="mt-1 break-words text-[10px] leading-tight text-muted">{(t as any).weeklyReport.percent}</p></div>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px]">
          <span className="text-muted">{(t as any).weeklyReport.mostConsistent}: <span className="font-semibold text-ink">{report.mostConsistent ?? "—"}</span></span>
          <span className={`font-medium ${report.vsLastWeek>0 ? "text-emerald-500" : report.vsLastWeek<0 ? "text-rose-500" : "text-muted"}`}>{report.vsLastWeek>0 ? "↗" : report.vsLastWeek<0 ? "↘" : "→"} {Math.abs(Math.round(report.vsLastWeek))}% {(t as any).weeklyReport.vsLastWeek}</span>
        </div>
        {report.totalScheduled===0 && <p className="mt-2 text-[11px] text-muted text-center">{(t as any).weeklyReport.noData}</p>}
      </section>

      <section className="mt-3 grid grid-cols-2 gap-3">
        <StatTile label={(t as any).stats.total} value={`${overview.totalCompletions}`} hint={(t as any).stats.consistency} icon={<TrendingUp size={14} />} />
        <StatTile label={(t as any).stats.best} value={dayCountLabel(overview.bestOverall, settings.language)} hint="Lifetime" icon={<Award size={14} />} />
        <StatTile label={(t as any).stats.mostConsistent} value={overview.mostConsistentHabit ?? "—"} hint={(t as any).stats.consistency} icon={<Sparkles size={14} />} />
        <StatTile label={(t as any).stats.missed} value={`${overview.missedScheduledDays}`} hint="30d" icon={<Flame size={14} />} />
      </section>

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <h2 className="text-[12px] font-semibold tracking-wide text-muted uppercase">{(t as any).stats.weeklyProgress}</h2>
        <div className="mt-4 grid h-32 grid-cols-7 items-end gap-1.5">
          {overview.weekBars.map((bar) => {
            const h = Math.max(6, Math.round(bar.progress.ratio * 100));
            const isToday = dateKey(bar.day) === dateKey(today);
            return (
              <div key={dateKey(bar.day)} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="relative flex h-24 w-full items-end justify-center"><div className="w-full rounded-xl transition-all" style={{ height: `${h}%`, background: bar.progress.ratio===1 ? "linear-gradient(180deg, rgb(var(--brand-rgb)) 0%, rgba(var(--brand-rgb),0.5) 100%)" : "rgba(var(--brand-rgb),0.18)", opacity: bar.day>today?0.35:1 }} /></div>
                <span className={`text-[10px] ${isToday ? "font-semibold text-brand" : "text-muted"}`}>{sinhalaWeekdayShort(bar.day.getDay(), settings.language)}</span>
                <span className="text-[10px] text-muted">{bar.progress.done}/{bar.progress.total}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <h2 className="text-[12px] font-semibold tracking-wide text-muted uppercase">{(t as any).stats.perHabit}</h2>
        <div className="mt-3 space-y-3">
          {perHabit.map((item) => {
            const pal = habitColor(item.habit.color);
            return (
              <div key={item.habit.id}>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ backgroundColor: pal.soft, color: pal.base }}><HabitIcon icon={item.habit.icon} size={15} /></span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-ink">{item.habit.name}</span>
                  <span className="text-[11px] text-muted">{Math.round(item.rate30 * 100)}%</span>
                </div>
                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full" style={{ width: `${Math.max(3, item.rate30 * 100)}%`, backgroundColor: pal.base }} /></div>
                <p className="mt-1 text-[11px] text-muted">{categoryLabel(item.habit.category, settings.language)} · {(t as any).stats.streak} {dayCountLabel(item.streak, settings.language)} · {(t as any).stats.best} {dayCountLabel(item.best, settings.language)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <div className="flex items-center justify-between"><h2 className="text-[12px] font-semibold tracking-wide text-muted uppercase">{(t as any).stats.achievements}</h2><span className="text-[11px] text-muted">{unlocked.size}/{ACHIEVEMENTS.length}</span></div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const done = unlocked.has(a.id);
            const pal = habitColor(a.color);
            const info = (t as any).achievements[a.id] ?? { title: a.title, desc: a.description };
            return (
              <div key={a.id} className="flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center" style={{ borderColor: done ? pal.ring : "var(--line)", backgroundColor: done ? pal.soft : "var(--surface-2)", opacity: done ? 1 : 0.6 }}>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ backgroundColor: done ? pal.base : "var(--surface-3)", color: done ? "#fff" : "var(--muted)" }}>{done ? <Trophy size={15} /> : <Lock size={14} />}</span>
                <p className="text-[11px] font-semibold leading-tight text-ink">{info.title}</p>
                <p className="text-[10px] leading-tight text-muted">{info.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-4">
        <ShareCard streak={streak} title={settings.language==="si" ? `දින ${streak}ක ස්ට්‍රීක්!` : `${streak}-day streak!`} subtitle={settings.language==="si" ? "STREAKLY හි මගේ ප්‍රගතිය" : "My progress on STREAKLY"} />
      </div>
    </div>
  );
}
