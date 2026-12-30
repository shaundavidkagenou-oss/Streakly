"use client";

import { useEffect, useState } from "react";
import { AlarmClock, Check, Library, Clock3, Hash, Timer } from "lucide-react";
import { HABIT_CATEGORIES, ICON_LIBRARY } from "@/lib/sinhala";
import { validateDraft } from "@/lib/logic";
import type { Habit } from "@/lib/types";
import { useStreakly, type HabitDraftInput } from "@/lib/store";
import { TEMPLATES } from "@/lib/templates";
import {
  Field,
  GhostButton,
  IconPicker,
  PrimaryButton,
  Segmented,
  Sheet,
  ColorSwatches,
  WeekdayPicker,
  inputClass,
  HabitIcon,
} from "./ui";

interface Props {
  open: boolean;
  editing: Habit | null;
  onClose: () => void;
}

const initialDraft = (): HabitDraftInput => ({
  name: "",
  description: "",
  icon: "flame",
  color: "mint",
  category: "other",
  scheduleType: "daily",
  weekdays: [1, 2, 3, 4, 5, 6, 0],
  targetPerWeek: 3,
  reminderTime: null,
  trackingMethod: "simple",
  targetValue: 1,
  unit: "",
  restDays: [],
  graceDaysPerWeek: 0,
});

export default function HabitForm({ open, editing, onClose }: Props) {
  const { saveHabit, habits, t } = useStreakly();
  const [draft, setDraft] = useState<HabitDraftInput>(initialDraft());
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderValue, setReminderValue] = useState("07:00");
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [showTemplates, setShowTemplates] = useState(!editing);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setDraft({
        name: editing.name,
        description: editing.description,
        icon: editing.icon,
        color: editing.color,
        category: editing.category,
        scheduleType: editing.scheduleType,
        weekdays: editing.weekdays.length > 0 ? editing.weekdays : [1, 2, 3, 4, 5, 6, 0],
        targetPerWeek: editing.targetPerWeek,
        reminderTime: editing.reminderTime,
        trackingMethod: editing.trackingMethod ?? "simple",
        targetValue: editing.targetValue ?? 1,
        unit: editing.unit ?? "",
        restDays: editing.restDays ?? [],
        graceDaysPerWeek: editing.graceDaysPerWeek ?? 0,
      });
      setReminderEnabled(Boolean(editing.reminderTime));
      setReminderValue(editing.reminderTime ?? "07:00");
      setShowTemplates(false);
    } else {
      setDraft(initialDraft());
      setReminderEnabled(false);
      setReminderValue("07:00");
      setShowTemplates(true);
    }
    setError(null);
    setTouched(false);
  }, [open, editing]);

  const draftForSave = (): HabitDraftInput => ({
    ...draft,
    name: draft.name.trim(),
    description: draft.description.trim(),
    weekdays: draft.scheduleType === "weekdays" ? [...new Set(draft.weekdays)].sort() : [],
    targetPerWeek: draft.scheduleType === "weekly" ? draft.targetPerWeek : 7,
    reminderTime: reminderEnabled ? reminderValue : null,
    unit: draft.unit.trim(),
  });

  const submit = () => {
    setTouched(true);
    const candidate = draftForSave();
    const others = editing ? habits.filter((habit) => habit.id !== editing.id) : habits;
    const code = validateDraft(candidate as any, others);
    if (code) {
      setError((t as any).validation[code] ?? (t as any).validation.nameRequired);
      return;
    }
    const ok = saveHabit(candidate, editing?.id);
    if (ok) onClose();
  };

  const applyTemplate = (id: string) => {
    const tmpl = TEMPLATES.find((x) => x.id === id);
    if (!tmpl) return;
    const lang = (t as any).nav?.home === "Home" ? "en" : "si";
    setDraft((c) => ({
      ...c,
      name: lang === "si" ? tmpl.nameSi : tmpl.nameEn,
      description: lang === "si" ? tmpl.descSi : tmpl.descEn,
      icon: tmpl.icon,
      color: tmpl.color,
      category: tmpl.category,
      scheduleType: tmpl.scheduleType,
      weekdays: tmpl.weekdays ?? c.weekdays,
      targetPerWeek: tmpl.targetPerWeek ?? c.targetPerWeek,
      trackingMethod: (tmpl.trackingMethod as any) ?? "simple",
      targetValue: tmpl.targetValue ?? 1,
      unit: lang === "si" ? (tmpl.unitSi ?? "") : (tmpl.unitEn ?? ""),
      reminderTime: tmpl.reminderTime ?? null,
    }));
    if (tmpl.reminderTime) { setReminderEnabled(true); setReminderValue(tmpl.reminderTime); }
    setShowTemplates(false);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? t.habit.editTitle : t.habit.new}
      subtitle={editing ? (t as any).habitForm.editSubtitle : (t as any).habitForm.newSubtitle}
      footer={
        <div className="flex gap-3 pb-1">
          <GhostButton onClick={onClose} className="flex-1">{t.common.cancel}</GhostButton>
          <PrimaryButton onClick={submit} className="flex-[1.4]">{t.common.save}</PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5 pb-2">
        {!editing && showTemplates && (
          <div className="rounded-2xl border border-brand/20 bg-brand-soft/40 p-3">
            <div className="flex items-start justify-between gap-2">
              <p className="min-w-0 flex-1 text-[13px] font-semibold leading-snug text-brand-ink"><Library size={14} className="mr-1.5 inline shrink-0"/><span>{(t as any).templates.title} — {(t as any).templates.subtitle}</span></p>
              <button type="button" onClick={()=>setShowTemplates(false)} className="shrink-0 text-[11px] text-muted underline">{t.common.skip}</button>
            </div>
            <div className="no-scrollbar mt-2 grid max-h-52 grid-cols-2 gap-2 overflow-y-auto overscroll-contain pr-1">
              {TEMPLATES.slice(0,10).map(tmpl=> {
                const lang=(t as any).nav?.home==="Home"?"en":"si";
                return (
                  <button key={tmpl.id} type="button" onClick={()=>applyTemplate(tmpl.id)} className="tap flex flex-col items-start gap-1 rounded-2xl border border-line bg-surface p-2.5 text-left">
                    <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-surface-2 text-brand"><HabitIcon icon={tmpl.icon} size={14}/></span>
                    <span className="text-[12px] font-semibold text-ink leading-tight">{lang==="si"?tmpl.nameSi:tmpl.nameEn}</span>
                    <span className="text-[10px] text-muted leading-tight line-clamp-2">{lang==="si"?tmpl.descSi:tmpl.descEn}</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={()=>setShowTemplates(false)} className="mt-2 w-full rounded-xl border border-line bg-surface-2 py-2 text-[11px] text-muted">{(t as any).templates.createCustom} →</button>
          </div>
        )}
        {!editing && !showTemplates && (
          <button type="button" onClick={()=>setShowTemplates(true)} className="flex w-full items-center justify-center gap-1.5 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/20 py-2.5 text-[12px] text-brand-ink"><Library size={13}/>{(t as any).templates.browse}</button>
        )}

        <Field label={t.habit.name} error={touched && error ? error : undefined} hint={`${draft.name.length}/40`}>
          <input value={draft.name} maxLength={60} onChange={(e) => setDraft((c) => ({ ...c, name: e.target.value }))} placeholder={t.habit.namePlaceholder} className={inputClass} autoComplete="off" />
        </Field>

        <Field label={t.habit.description} hint={(t as any).nav?.home==="Home" ? "Keep it short." : "කෙටියෙන් ලියන්න."}>
          <textarea value={draft.description} maxLength={220} rows={2} onChange={(e) => setDraft((c) => ({ ...c, description: e.target.value }))} placeholder={t.habit.descriptionPlaceholder} className={`${inputClass} resize-none`} />
        </Field>

        <div>
          <p className="text-[13px] font-medium text-ink-soft">{t.habit.category}</p>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {HABIT_CATEGORIES.map((category) => {
              const active = draft.category === category.id;
              const label = (t as any).nav?.home === "Home" ? category.id.charAt(0).toUpperCase() + category.id.slice(1) : category.label;
              return (
                <button key={category.id} type="button" onClick={() => setDraft((c) => ({ ...c, category: category.id, icon: c.icon === "flame" || ICON_LIBRARY.every((i) => i.id !== c.icon) ? category.icon : c.icon, color: c.color === "mint" ? category.color : c.color }))} className={`tap inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[12.5px] font-medium transition ${active ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-2 text-muted"}`} aria-pressed={active}>
                  <HabitIcon icon={category.icon} size={15} />{label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-[13px] font-medium text-ink-soft">{(t as any).habitForm.trackingMethod}</p>
          <div className="mt-1.5 grid grid-cols-3 gap-2">
            {[
              { id: "simple", label: (t as any).habitForm.trackingSimple, icon: Check },
              { id: "quantity", label: (t as any).habitForm.trackingQuantity, icon: Hash },
              { id: "duration", label: (t as any).habitForm.trackingDuration, icon: Timer },
            ].map(opt=> {
              const active=draft.trackingMethod===opt.id;
              const Icon=opt.icon;
              return (
                <button key={opt.id} type="button" onClick={()=>setDraft(c=>({...c, trackingMethod: opt.id as any}))} className={`tap flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-3 text-center text-[11px] font-medium leading-snug ${active ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-2 text-muted"}`}>
                  <Icon size={16} className="shrink-0"/><span className="break-words">{opt.label}</span>
                </button>
              );
            })}
          </div>
          {draft.trackingMethod!=="simple" && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Field label={(t as any).habitForm.targetValue}>
                <input type="number" min={1} value={draft.targetValue} onChange={e=>setDraft(c=>({...c, targetValue: Math.max(1, parseInt(e.target.value)||1)}))} className={inputClass} />
              </Field>
              <Field label={(t as any).habitForm.unit}>
                <input value={draft.unit} placeholder={(t as any).nav?.home==="Home" ? "pages/min" : "පිටු/මිනි"} onChange={e=>setDraft(c=>({...c, unit: e.target.value}))} className={inputClass} />
              </Field>
            </div>
          )}
        </div>

        <div>
          <p className="text-[13px] font-medium text-ink-soft">{t.habit.schedule}</p>
          <Segmented className="flex-wrap" value={draft.scheduleType} onChange={(value) => setDraft((c) => ({ ...c, scheduleType: value }))} options={[{ value: "daily", label: t.habit.scheduleDaily }, { value: "weekdays", label: t.habit.scheduleWeekdays }, { value: "weekly", label: t.habit.scheduleWeekly }]} />
          {draft.scheduleType === "weekdays" && (
            <div className="mt-3">
              <p className="text-[12px] text-muted">{t.habit.daysPerWeek}</p>
              <WeekdayPicker value={draft.weekdays} onChange={(value) => setDraft((c) => ({ ...c, weekdays: value }))} />
            </div>
          )}
          {draft.scheduleType === "weekly" && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3">
              <span className="min-w-0 flex-1 text-[13px] text-ink-soft">{t.habit.weeklyTarget}</span>
              <div className="flex shrink-0 items-center gap-3">
                <button type="button" onClick={() => setDraft((c) => ({ ...c, targetPerWeek: Math.max(1, c.targetPerWeek - 1) }))} className="tap flex h-8 w-8 items-center justify-center rounded-xl bg-surface-3 text-[16px] font-semibold text-ink">−</button>
                <span className="w-6 text-center text-[16px] font-semibold text-ink">{draft.targetPerWeek}</span>
                <button type="button" onClick={() => setDraft((c) => ({ ...c, targetPerWeek: Math.min(7, c.targetPerWeek + 1) }))} className="tap flex h-8 w-8 items-center justify-center rounded-xl bg-surface-3 text-[16px] font-semibold text-ink">+</button>
              </div>
            </div>
          )}
          <div className="mt-3 grid grid-cols-1 gap-3">
            <Field label={(t as any).habitForm.restDays}>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {[1,2,3,4,5,6,0].map(d=>{
                  const active=draft.restDays.includes(d);
                  const labels=["ඉරි","සඳු","අඟ","බදා","බ්‍රහ","සිකු","සෙන"];
                  const enLabels=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
                  const isSi=(t as any).nav?.home!=="Home";
                  const label=isSi? labels[[1,2,3,4,5,6,0].indexOf(d)] : enLabels[d===0?0:d];
                  // map: 0->Sun,1->Mon...
                  return <button key={d} type="button" onClick={()=>setDraft(c=>({ ...c, restDays: active? c.restDays.filter(x=>x!==d) : [...c.restDays,d]}))} className={`tap min-w-[2.5rem] whitespace-nowrap rounded-full border px-2.5 py-1.5 text-[11px] leading-none ${active?"border-amber-400 bg-amber-400/15 text-amber-600":"border-line bg-surface-2 text-muted"}`}>{label}</button>
                })}
              </div>
            </Field>
            <Field label={(t as any).habitForm.graceDays}>
              <select value={draft.graceDaysPerWeek} onChange={e=>setDraft(c=>({...c, graceDaysPerWeek: parseInt(e.target.value)}))} className={inputClass}>
                <option value={0}>0</option><option value={1}>1</option><option value={2}>2</option>
              </select>
            </Field>
          </div>
        </div>

        <div>
          <p className="text-[13px] font-medium text-ink-soft">{t.habit.icon}</p>
          <IconPicker value={draft.icon} onChange={(value) => setDraft((c) => ({ ...c, icon: value }))} />
        </div>

        <div>
          <p className="text-[13px] font-medium text-ink-soft">{t.habit.color}</p>
          <ColorSwatches value={draft.color} onChange={(value) => setDraft((c) => ({ ...c, color: value }))} />
        </div>

        <div>
          <p className="text-[13px] font-medium text-ink-soft">{t.habit.reminder}</p>
          <div className="mt-1.5 flex items-center gap-3 rounded-2xl border border-line bg-surface-2 px-4 py-3">
            <AlarmClock size={18} className="shrink-0 text-brand" aria-hidden />
            <span className="min-w-0 flex-1 text-[13px] leading-snug text-ink-soft">{reminderEnabled ? ((t as any).nav?.home === "Home" ? "Enabled" : "මතක් කිරීම් ඇතුළත්") : t.habit.reminderOff}</span>
            <button type="button" role="switch" aria-checked={reminderEnabled} onClick={() => setReminderEnabled((c) => !c)} className={`tap relative h-7 w-12 rounded-full transition ${reminderEnabled ? "bg-brand" : "bg-surface-3"}`}>
              <span className="absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all" style={{ left: reminderEnabled ? 26 : 4 }} />
            </button>
          </div>
          {reminderEnabled && <input type="time" value={reminderValue} onChange={(e) => setReminderValue(e.target.value)} className={`${inputClass} mt-2`} />}
        </div>

        {touched && error ? <p className="rounded-2xl border border-[#e5484d]/40 bg-[#e5484d]/10 px-4 py-3 text-[12.5px] text-[#ff9a9d]">{error}</p> : null}

        <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[12px] text-muted">
          <Check size={14} className="text-brand" aria-hidden />
          {(t as any).nav?.home === "Home" ? "Saved locally — works offline." : "උපාංගයේ ආරක්ෂිතව සුරැකේ — Offline හොඳින් ක්‍රියා කරයි."}
        </div>
      </div>
    </Sheet>
  );
}
