"use client";

import { useMemo, useState } from "react";
import { Award, CalendarDays, ChevronLeft, Flame, Pencil, Pause, Play, Trash2, TrendingUp, Info, Share2 } from "lucide-react";
import { categoryLabel, habitColor, dayCountLabel, formatSinhalaShortDate } from "@/lib/sinhala";
import { addDays, dateKey, formatTime, habitStats, isDone, scheduledOn, scheduleLabel, startOfWeek } from "@/lib/logic";
import { useStreakly } from "@/lib/store";
import { ConfirmDialog, EmptyState, GhostButton, HabitIcon, PrimaryButton, StatTile } from "@/components/ui";
import ShareCard from "@/components/share-card";

export default function HabitDetailScreen({ habitId, onBack, onEdit }: { habitId: string; onBack: () => void; onEdit: () => void; }) {
  const { habits, logIndex, today, toggleCompletion, deleteHabit, setHabitStatus, t, settings } = useStreakly();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmPause, setConfirmPause] = useState(false);
  const [showExplain, setShowExplain] = useState(false);
  const [dailyValue, setDailyValue] = useState<number>(1);
  const habit = habits.find((x) => x.id === habitId);
  const stats = useMemo(() => (habit ? habitStats(habit, logIndex, today) : null), [habit, logIndex, today]);
  const heat = useMemo(() => {
    if (!habit) return [];
    const start = startOfWeek(addDays(today, -84));
    const cells: { day: Date; done: boolean; scheduled: boolean }[] = [];
    for (let i = 0; i < 84; i++) { const day = addDays(start, i); cells.push({ day, done: isDone(logIndex, habit.id, dateKey(day)), scheduled: scheduledOn(habit, day) }); }
    return cells;
  }, [habit, logIndex, today]);

  if (!habit || !stats) return <div className="px-4 pt-2"><EmptyState title={(t as any).habitDetail?.noHabit ?? "Not found"} body=" " action={<GhostButton onClick={onBack}>{t.common.close}</GhostButton>} /></div>;
  const palette = habitColor(habit.color);
  const doneToday = isDone(logIndex, habit.id, dateKey(today));
  const d = t as any;

  const handleToggle = () => {
    if (habit.trackingMethod !== "simple") {
      // For quantity/duration, log with value
      toggleCompletion(habit.id, today, dailyValue);
    } else toggleCompletion(habit.id);
  };

  return (
    <div className="px-4 pb-4 pt-2">
      <header className="animate-fade-up flex items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back" className="tap flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface-2 text-ink"><ChevronLeft size={18} /></button>
        <p className="flex-1 text-[12px] text-muted">{d.habitDetail.detailLabel}</p>
        <button type="button" onClick={onEdit} aria-label={t.common.edit} className="tap flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface-2 text-brand"><Pencil size={16} /></button>
      </header>

      <section className="card-surface animate-fade-up mt-4 rounded-[24px] p-4" style={{ borderColor: palette.ring }}>
        <div className="flex items-center gap-3">
          <span className="flex h-14 w-14 items-center justify-center rounded-[20px]" style={{ backgroundColor: palette.soft, color: palette.base }}><HabitIcon icon={habit.icon} size={26} /></span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[18px] font-semibold text-ink">{habit.name}</h1>
            <p className="mt-0.5 text-[11px] text-muted">{categoryLabel(habit.category, settings.language)} · {scheduleLabel(habit)}</p>
            {habit.trackingMethod !== "simple" && <p className="mt-1 inline-flex rounded-full bg-brand-soft px-2 py-0.5 text-[10px] font-medium text-brand-ink">{habit.trackingMethod==="duration" ? `⏱ ${habit.targetValue} ${habit.unit}` : `# ${habit.targetValue} ${habit.unit}`}</p>}
          </div>
          <span className="inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold" style={habit.status==="active"? {backgroundColor:palette.soft,color:palette.base}:{backgroundColor:"var(--surface-2)",color:"var(--muted)"}}>{habit.status==="active"? t.common.active : t.common.paused}</span>
        </div>
        {habit.description && <p className="mt-3 rounded-2xl bg-surface-2 px-3.5 py-3 text-[13px] leading-relaxed text-ink-soft">{habit.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1"><CalendarDays size={11}/>{d.habitDetail.started} {formatSinhalaShortDate(new Date(habit.createdAt), settings.language)}</span>
          <span className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-1"><Flame size={11}/>{d.habitDetail.reminder} {formatTime(habit.reminderTime)}</span>
        </div>
        <div className="mt-4">
          {habit.trackingMethod !== "simple" && !doneToday && (
            <div className="mb-3 flex items-center gap-2">
              <span className="text-[12px] text-muted">{settings.language==="si" ? "අද අගය" : "Today's value"}:</span>
              <input type="number" min={1} value={dailyValue} onChange={e=>setDailyValue(Math.max(1, parseInt(e.target.value)||1))} className="w-20 rounded-xl border border-line bg-surface-2 px-3 py-2 text-[13px] text-ink" />
              <span className="text-[12px] text-muted">{habit.unit}</span>
            </div>
          )}
          <div className="flex gap-2">
            <div className="flex-1">
              {doneToday ? <GhostButton onClick={handleToggle}>{d.habitDetail.undoToday}</GhostButton> : <PrimaryButton onClick={handleToggle}>{d.habitDetail.markDoneToday}</PrimaryButton>}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-2 gap-3">
        <StatTile label={d.habitDetail.currentStreak} value={dayCountLabel(stats.streak, settings.language)} hint={d.habitDetail.consecutiveDays} icon={<Flame size={14}/>} accent={palette.base} />
        <StatTile label={d.habitDetail.bestStreak} value={dayCountLabel(stats.best, settings.language)} hint={d.habitDetail.bestStreak} icon={<Award size={14}/>} accent={palette.base} />
        <StatTile label={d.habitDetail.totalTimes} value={`${stats.total} ${settings.language==="si" ? "වාර" : "times"}`} hint={d.habitDetail.lifetime} icon={<TrendingUp size={14}/>} accent={palette.base} />
        <StatTile label={d.habitDetail.rate30} value={`${Math.round(stats.rate30*100)}%`} hint="30d" icon={<TrendingUp size={14}/>} accent={palette.base} />
      </section>

      <button type="button" onClick={()=>setShowExplain(!showExplain)} className="mt-3 flex w-full items-center gap-1.5 rounded-2xl border border-line bg-surface-2 px-3.5 py-2.5 text-[11px] text-muted"><Info size={13}/>{d.habitDetail.streakExplainTrigger}</button>
      {showExplain && <p className="mt-2 rounded-2xl bg-brand-soft px-3.5 py-3 text-[11px] leading-relaxed text-brand-ink">{d.habitDetail.streakExplain}</p>}

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <h2 className="text-[13px] font-semibold text-ink">{d.habitDetail.weeklyProgress}</h2>
        <div className="mt-3 grid grid-cols-7 gap-1">
          {stats.weekly.map((item) => {
            const k=dateKey(item.day); const isT=k===dateKey(today); const future=item.day>today;
            return (
              <div key={k} className="flex flex-col items-center gap-1">
                <span className="flex aspect-square w-full max-w-9 items-center justify-center rounded-xl text-[12px] font-semibold" style={item.done ? {backgroundColor:palette.base,color:"#fff"} : item.scheduled && !future ? {backgroundColor:palette.soft,color:palette.base,border:`1px dashed ${palette.ring}`} : {backgroundColor:"var(--surface-2)",color:"var(--muted)"}}>{item.day.getDate()}</span>
                <span className={`text-[10px] ${isT?"font-semibold text-brand":"text-muted"}`}>{["ඉරි","සඳු","අඟ","බදා","බ්‍රහ","සිකු","සෙන"][item.day.getDay()===0?6:item.day.getDay()-1]}</span>
              </div>
            );
          })}
        </div>
        {habit.scheduleType==="weekly" && <p className="mt-3 text-center text-[11px] text-muted">{settings.language==="si" ? `මෙම සතිය ${stats.weekCount}/${habit.targetPerWeek}` : `This week ${stats.weekCount}/${habit.targetPerWeek}`}</p>}
        {habit.restDays.length>0 && <p className="mt-2 text-center text-[10px] text-muted">{settings.language==="si" ? `විවේක: ${habit.restDays.map(d=>["ඉරි","සඳු","අඟ","බදා","බ්‍රහ","සිකු","සෙන"][d===0?6:d-1]).join(", ")}` : `Rest: ${habit.restDays.join(", ")}`}{habit.graceDaysPerWeek>0 ? ` · ${settings.language==="si" ? `සහන ${habit.graceDaysPerWeek}` : `Grace ${habit.graceDaysPerWeek}/wk`}` : ""}</p>}
      </section>

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <h2 className="text-[13px] font-semibold text-ink">{d.habitDetail.twelveWeeks}</h2>
        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {heat.map((cell) => (
            <span key={dateKey(cell.day)} title={`${dateKey(cell.day)} — ${cell.done ? "done" : "missed"}`} className="aspect-square rounded-[7px]" style={cell.done ? {backgroundColor:palette.base} : cell.scheduled ? {backgroundColor:palette.soft} : {backgroundColor:"var(--surface-2)"}} />
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-[11px] text-muted">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm" style={{backgroundColor:palette.base}} />{d.habitDetail.legendDone}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm" style={{backgroundColor:palette.soft}} />{d.habitDetail.legendScheduled}</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-surface-2" />{d.habitDetail.legendNone}</span>
        </div>
      </section>

      <div className="mt-4">
        <ShareCard streak={stats.streak} title={habit.name} subtitle={settings.language==="si" ? `${dayCountLabel(stats.best, "si")} හොඳම` : `Best ${dayCountLabel(stats.best,"en")}`} />
      </div>

      <section className="mt-4 space-y-2">
        <GhostButton onClick={() => { if(habit.status==="active") setConfirmPause(true); else setHabitStatus(habit.id,"active"); }}><span className="flex items-center justify-center gap-2">{habit.status==="active" ? <><Pause size={14}/>{t.common.pause}</> : <><Play size={14}/>{t.common.resume}</>}</span></GhostButton>
        <button type="button" onClick={()=>setConfirmDelete(true)} className="tap flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-[13px] font-medium text-rose-500"><Trash2 size={14}/>{t.common.delete}</button>
      </section>

      <ConfirmDialog open={confirmDelete} title={t.confirm.deleteTitle} body={t.confirm.deleteBody} confirmLabel={t.common.delete} cancelLabel={t.common.cancel} danger onCancel={()=>setConfirmDelete(false)} onConfirm={()=>{ setConfirmDelete(false); deleteHabit(habit.id); onBack(); }} />
      <ConfirmDialog open={confirmPause} title={t.confirm.pauseTitle} body={t.confirm.pauseBody} confirmLabel={t.common.pause} cancelLabel={t.common.cancel} onCancel={()=>setConfirmPause(false)} onConfirm={()=>{ setConfirmPause(false); setHabitStatus(habit.id,"paused"); }} />
    </div>
  );
}
