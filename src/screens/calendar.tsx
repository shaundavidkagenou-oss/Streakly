"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Sparkles, Check, X, Minus } from "lucide-react";
import {
  SINHALA_MONTHS, ENGLISH_MONTHS, formatSinhalaFullDate, sinhalaWeekday, dayCountLabel,
} from "@/lib/sinhala";
import { addDays, dateKey, dayProgress, habitsForDay, isDone, monthMatrix, scheduledOn, startOfWeek } from "@/lib/logic";
import { useStreakly } from "@/lib/store";
import { EmptyState, HabitIcon } from "@/components/ui";

export default function CalendarScreen() {
  const { habits, logIndex, today, toggleCompletion, t, settings } = useStreakly();
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState<Date>(() => today);
  const todayKey = dateKey(today);
  const months = settings.language === "si" ? SINHALA_MONTHS : ENGLISH_MONTHS;
  const weekdayLabels = settings.language === "si" ? ["සඳු","අඟ","බදා","බ්‍රහ","සිකු","සෙන","ඉරි"] : ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const cells = useMemo(()=> monthMatrix(cursor.getFullYear(), cursor.getMonth()), [cursor]);
  const monthStats = useMemo(() => {
    const dim = new Date(cursor.getFullYear(), cursor.getMonth()+1, 0).getDate();
    let complete=0, totalDone=0;
    for(let d=1; d<=dim; d++){ const date=new Date(cursor.getFullYear(), cursor.getMonth(), d); if(date>today) continue; const p=dayProgress(habits, logIndex, date); if(p.total>0 && p.done===p.total) complete++; totalDone+=p.done; }
    return { complete, totalDone, dim };
  }, [cursor, habits, logIndex, today]);
  const selectedList = useMemo(()=> habitsForDay(habits, selected), [habits, selected]);
  const selectedKey = dateKey(selected);
  const selectedProgress = dayProgress(habits, logIndex, selected);
  const d = t as any;

  const dayState = (date: Date): "completed" | "missed" | "unscheduled" | "future" => {
    if (date > today) return "future";
    const p = dayProgress(habits, logIndex, date);
    if (p.total === 0) return "unscheduled";
    if (p.done === p.total) return "completed";
    // check if date was scheduled but missed
    return "missed";
  };

  return (
    <div className="px-4 pb-4 pt-2">
      <header className="animate-fade-up">
        <h1 className="text-[20px] font-semibold text-ink">{d.calendar.title}</h1>
        <p className="mt-0.5 text-[12px] text-muted">{d.calendar.subtitle}</p>
      </header>

      <section className="card-surface animate-fade-up mt-4 rounded-[24px] p-4">
        <div className="flex items-center justify-between">
          <button type="button" aria-label={d.calendar.prevMonth} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth()-1,1))} className="tap flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink"><ChevronLeft size={16}/></button>
          <div className="min-w-0 flex-1 px-2 text-center">
            <h2 className="truncate text-[14px] font-semibold text-ink">{months[cursor.getMonth()]} {cursor.getFullYear()}</h2>
            <p className="mt-0.5 text-[11px] leading-snug text-muted">{d.calendar.completeDays(monthStats.complete)} · {settings.language==="si"? `${monthStats.totalDone} වාර` : `${monthStats.totalDone} done`}</p>
          </div>
          <button type="button" aria-label={d.calendar.nextMonth} disabled={new Date(cursor.getFullYear(), cursor.getMonth()+1,1) > new Date(today.getFullYear(), today.getMonth(),1)} onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth()+1,1))} className="tap flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface-2 text-ink disabled:opacity-30"><ChevronRight size={16}/></button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center">
          {weekdayLabels.map((l:string)=><span key={l} className="text-[10px] font-medium text-muted">{l}</span>)}
          {cells.map((cell)=>{
            const k=dateKey(cell); const inMonth=cell.getMonth()===cursor.getMonth(); const future=cell>today;
            const p=dayProgress(habits, logIndex, cell); const selectedIs=k===selectedKey; const isToday=k===todayKey;
            const state=dayState(cell);
            return (
              <button key={k} type="button" onClick={()=>setSelected(cell)} className="tap flex aspect-square flex-col items-center justify-center rounded-xl border text-[12px] font-medium transition" style={{
                borderColor: selectedIs? "var(--brand)" : isToday? "var(--brand)" : "transparent",
                borderWidth: selectedIs||isToday ? 1.5 : 1,
                backgroundColor: selectedIs? "var(--brand-soft)" : state==="completed"? "rgba(34,211,166,0.18)" : state==="missed"? "rgba(244,63,94,0.12)" : state==="future"? "transparent" : "var(--surface-2)",
                opacity: inMonth? (future?0.45:1) : 0.22,
              }}>
                <span className={`${selectedIs ? "text-brand-ink" : state==="missed" ? "text-rose-500" : "text-ink"}`}>{cell.getDate()}</span>
                <span className="mt-0.5 flex gap-0.5">
                  {state==="completed" ? <Check size={8} className="text-emerald-500"/> : state==="missed" ? <X size={8} className="text-rose-400"/> : state==="unscheduled" ? <Minus size={8} className="text-muted/50"/> : null}
                </span>
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-muted">
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500/30 border border-emerald-500"/> {d.calendar.legend.completed}</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-rose-500/20 border border-rose-400"/> {d.calendar.legend.missed}</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-surface-2 border border-line"/> {d.calendar.legend.unscheduled}</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full border border-dashed border-muted"/> {d.calendar.legend.future}</span>
        </div>
      </section>

      <section className="card-surface mt-4 rounded-[22px] p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-muted">{sinhalaWeekday(selected.getDay(), settings.language)}</p>
            <h2 className="text-[14px] font-semibold text-ink">{formatSinhalaFullDate(selected, settings.language)}</h2>
            <p className="text-[11px] text-muted mt-0.5">
              {selectedProgress.total===0 ? d.calendar.emptyBody : selectedProgress.done===selectedProgress.total ? (settings.language==="si" ? "සියල්ල සම්පූර්ණයි" : "All done") : `${selectedProgress.done}/${selectedProgress.total} ${d.calendar.pendingLabel}`}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[12px] font-semibold ${selectedProgress.done===selectedProgress.total && selectedProgress.total>0 ? "bg-emerald-500 text-white" : selectedProgress.total===0 ? "bg-surface-2 text-muted" : "bg-amber-500/15 text-amber-600"}`}>{selectedProgress.done}/{selectedProgress.total}</span>
        </div>
        <div className="mt-4 space-y-2">
          {selectedList.length===0 ? (
            <EmptyState icon={<CalendarDays size={20}/>} title={d.calendar.emptyTitle} body={d.calendar.emptyBody} />
          ) : (
            selectedList.map((habit)=>{
              const done=isDone(logIndex, habit.id, selectedKey);
              const isScheduled=scheduledOn(habit, selected);
              return (
                <button key={habit.id} type="button" disabled={selected>today} onClick={()=>toggleCompletion(habit.id, selected)} className="tap flex w-full items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3 text-left disabled:opacity-50">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={done? {backgroundColor:"var(--brand)",color:"#fff"}: isScheduled? {backgroundColor:"var(--surface-3)",color:"var(--muted)"}:{backgroundColor:"var(--surface-2)",color:"var(--muted)"}}><HabitIcon icon={habit.icon} size={16}/></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-ink">{habit.name}</span>
                    <span className="text-[11px] text-muted">{!isScheduled ? (settings.language==="si" ? "නියමිත නැත" : "Not scheduled") : done ? d.calendar.legend.completed : d.calendar.legend.missed}</span>
                  </span>
                  <span className={`text-[11px] font-semibold px-2 py-1 rounded-full ${done? "bg-emerald-500 text-white" : "bg-surface-3 text-muted"}`}>{done? d.calendar.legend.completed : d.calendar.pendingLabel}</span>
                </button>
              );
            })
          )}
        </div>
        {selectedList.length>0 && selected<=today && <p className="mt-3 text-[11px] text-muted text-center">{d.calendar.tapHint}</p>}
      </section>

      {habits.length>0 && (()=>{ const s=startOfWeek(today); let perfect=0; for(let i=0;i<7;i++){ const day=addDays(s,i); const p=dayProgress(habits,logIndex,day); if(p.total>0 && p.done===p.total) perfect++; } return (
        <section className="mt-4 flex items-center gap-2 rounded-2xl border border-line bg-brand-soft/50 p-3">
          <Sparkles size={14} className="text-brand shrink-0"/><p className="text-[12px] text-ink-soft">{d.calendar.weekSummary}: {dayCountLabel(perfect, settings.language)} · {t.common.today} {dayProgress(habits,logIndex,today).done}/{dayProgress(habits,logIndex,today).total}</p>
        </section>
      ); })()}
    </div>
  );
}
