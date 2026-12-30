"use client";

import {
  Activity,
  Apple,
  BookOpen,
  Brain,
  Briefcase,
  Coffee,
  Dumbbell,
  Droplets,
  Flame,
  Flower,
  Footprints,
  GraduationCap,
  HeartPulse,
  Leaf,
  MoreHorizontal,
  Music,
  Pause,
  PenLine,
  PersonStanding,
  Pill,
  Smartphone,
  Sparkles,
  Sun,
  Sunrise,
  Timer,
  Users,
  Utensils,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  useEffect,
  useId,
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
} from "react";
import { habitColor } from "@/lib/sinhala";
import { useStreakly } from "@/lib/store";

/* ------------------------------------------------------------------ */
/* Habit icon resolver                                                 */
/* ------------------------------------------------------------------ */

const ICON_MAP: Record<string, LucideIcon> = {
  flame: Flame,
  water: Droplets,
  walk: Footprints,
  run: Activity,
  dumbbell: Dumbbell,
  yoga: PersonStanding,
  book: BookOpen,
  study: GraduationCap,
  pen: PenLine,
  brain: Brain,
  meditate: Flower,
  sleep: Sunrise,
  sunrise: Sunrise,
  sun: Sun,
  pill: Pill,
  food: Utensils,
  fruit: Apple,
  coffee: Coffee,
  music: Music,
  leaf: Leaf,
  money: Wallet,
  work: Briefcase,
  phone: Smartphone,
  heart: HeartPulse,
  people: Users,
  timer: Timer,
  sparkles: Sparkles,
  dots: MoreHorizontal,
};

export const ICON_KEYS = Object.keys(ICON_MAP);

export function HabitIcon({
  icon,
  size = 20,
  className,
  strokeWidth = 1.9,
}: {
  icon: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Component = ICON_MAP[icon] ?? Flame;
  return <Component size={size} className={className} strokeWidth={strokeWidth} aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Progress ring                                                       */
/* ------------------------------------------------------------------ */

export function ProgressRing({
  value,
  size = 108,
  stroke = 10,
  color,
  children,
}: PropsWithChildren<{
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
}>) {
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value));
  const offset = circumference * (1 - clamped);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={`ring-${gradientId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color ?? "var(--brand)"} />
            <stop offset="100%" stopColor={color ?? "rgb(var(--brand-rgb))"} stopOpacity="0.6" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--surface-3)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color ?? `url(#ring-${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.65s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Sheets & dialogs                                                    */
/* ------------------------------------------------------------------ */

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: PropsWithChildren<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  footer?: ReactNode;
}>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end overflow-hidden">
      <button
        type="button"
        aria-label="වසන්න"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-black/55 backdrop-blur-[2px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex max-h-[92%] animate-sheet-in flex-col overflow-hidden rounded-t-[28px] border-t border-line bg-app pb-[max(env(safe-area-inset-bottom),16px)] shadow-[0_-20px_60px_-30px_rgba(0,0,0,0.8)]"
      >
        <div className="flex shrink-0 items-start gap-3 border-b border-line px-5 pb-4 pt-4">
          <div className="mx-auto absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-surface-3" />
          <div className="mt-2 flex-1">
            <h2 className="text-[17px] font-semibold text-ink">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-[13px] text-muted">{subtitle}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="tap mt-1 rounded-full bg-surface-2 p-2 text-muted"
            aria-label="වසන්න"
          >
            <X size={18} strokeWidth={2.1} />
          </button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer ? <div className="shrink-0 border-t border-line px-5 pt-4">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-[60] flex items-center justify-center px-6">
      <button
        type="button"
        aria-label={cancelLabel}
        onClick={onCancel}
        className="absolute inset-0 animate-fade-in bg-black/60 backdrop-blur-[2px]"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        className="relative w-full animate-pop-in rounded-3xl border border-line bg-app p-5 shadow-2xl"
      >
        <h3 className="text-[17px] font-semibold text-ink">{title}</h3>
        <p className="mt-2 text-[14px] leading-[1.85] text-ink-soft">{body}</p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="tap flex-1 rounded-2xl border border-line bg-surface-2 py-3 text-[14px] font-medium text-ink"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`tap flex-1 rounded-2xl py-3 text-[14px] font-semibold text-white ${
              danger
                ? "bg-[#e5484d] shadow-[0_10px_24px_-12px_rgba(229,72,77,0.9)]"
                : "bg-brand shadow-[0_10px_24px_-12px_var(--brand)]"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts                                                              */
/* ------------------------------------------------------------------ */

export function ToastHost() {
  const { toasts, dismissToast, t } = useStreakly();
  if (toasts.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 z-[70] flex flex-col items-center gap-2 px-5" style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 92px)" }}>
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => dismissToast(toast.id)}
          className={`pointer-events-auto flex w-full max-w-[380px] animate-toast-in items-center gap-2.5 rounded-2xl border px-4 py-3 text-[13px] font-medium shadow-xl backdrop-blur-xl ${
            toast.kind === "error"
              ? "border-[#e5484d]/40 bg-[#2a1214]/95 text-[#ffb3b6]"
              : toast.kind === "info"
                ? "border-line bg-surface-2/95 text-ink"
                : "border-brand/40 bg-brand-soft/95 text-brand-ink"
          }`}
        >
          {toast.kind === "success" ? (
            <Sparkles size={16} strokeWidth={2.1} className="shrink-0" aria-hidden />
          ) : toast.kind === "error" ? (
            <X size={16} strokeWidth={2.2} className="shrink-0" aria-hidden />
          ) : null}
          <span className="text-left">{toast.text}</span>
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form primitives                                                     */
/* ------------------------------------------------------------------ */

export function Field({
  label,
  hint,
  error,
  children,
}: PropsWithChildren<{ label: string; hint?: string; error?: string }>) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-ink-soft">{label}</span>
      {children}
      {error ? (
        <span className="mt-1.5 block animate-fade-in text-[12px] text-[#f0797d]">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-[12px] text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export const inputClass =
  "mt-1.5 w-full rounded-2xl border border-line bg-surface-2 px-4 py-3 text-[15px] text-ink outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand-soft";

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className = "",
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div className={`mt-1.5 flex gap-1 rounded-2xl border border-line bg-surface-2 p-1 ${className}`}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`tap min-w-0 flex-1 basis-24 rounded-xl px-2 py-2.5 text-center text-[12.5px] font-medium leading-snug transition ${
              active ? "bg-brand text-[#04120f] shadow-[0_8px_18px_-12px_var(--brand)]" : "text-muted"
            }`}
            aria-pressed={active}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function WeekdayPicker({
  value,
  onChange,
}: {
  value: number[];
  onChange: (value: number[]) => void;
}) {
  const days = [1, 2, 3, 4, 5, 6, 0];
  const labels = ["සඳු", "අඟ", "බදා", "බ්‍රහ", "සිකු", "සෙන", "ඉරි"];
  return (
    <div className="mt-1.5 grid grid-cols-7 gap-1.5">
      {days.map((day, index) => {
        const active = value.includes(day);
        return (
          <button
            key={day}
            type="button"
            onClick={() =>
              onChange(active ? value.filter((item) => item !== day) : [...value, day])
            }
            className={`tap min-w-0 rounded-xl border px-0.5 py-2.5 text-[11.5px] font-medium leading-none transition ${
              active
                ? "border-brand bg-brand-soft text-brand-ink"
                : "border-line bg-surface-2 text-muted"
            }`}
            aria-pressed={active}
          >
            {labels[index]}
          </button>
        );
      })}
    </div>
  );
}

export function ColorSwatches({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-2.5">
      {["mint", "ocean", "violet", "rose", "amber", "coral", "lavender", "stone"].map((id) => {
        const palette = habitColor(id);
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onChange(id)}
            aria-label={palette.label}
            aria-pressed={active}
            className="tap relative h-10 w-10 rounded-2xl border transition"
            style={{
              backgroundColor: palette.base,
              borderColor: active ? "var(--ink)" : "transparent",
              boxShadow: active ? `0 0 0 3px ${palette.ring}` : "none",
              transform: active ? "scale(1.06)" : "none",
            }}
          />
        );
      })}
    </div>
  );
}

export function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mt-1.5 grid grid-cols-5 gap-2 min-[380px]:grid-cols-6">
      {ICON_KEYS.map((key) => {
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            aria-pressed={active}
            className={`tap flex h-12 items-center justify-center rounded-2xl border transition ${
              active
                ? "border-brand bg-brand-soft text-brand-ink"
                : "border-line bg-surface-2 text-muted"
            }`}
          >
            <HabitIcon icon={key} size={20} />
          </button>
        );
      })}
    </div>
  );
}

export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled,
  style,
  className = "",
}: PropsWithChildren<{
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  style?: CSSProperties;
  className?: string;
}>) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={style}
      className={`tap w-full rounded-2xl bg-brand px-4 py-3.5 text-[15px] font-semibold text-[#04120f] shadow-[0_14px_30px_-16px_var(--brand)] transition disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  onClick,
  className = "",
}: PropsWithChildren<{ onClick?: () => void; className?: string }>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap w-full rounded-2xl border border-line bg-surface-2 px-4 py-3.5 text-[15px] font-medium text-ink ${className}`}
    >
      {children}
    </button>
  );
}

export function StatTile({
  label,
  value,
  hint,
  icon,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  accent?: string;
}) {
  return (
    <div className="card-surface rounded-3xl p-4">
      <div className="flex items-center gap-2">
        {icon ? (
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: accent ? `${accent}22` : "var(--brand-soft)", color: accent ?? "var(--brand)" }}
          >
            {icon}
          </span>
        ) : null}
        <p className="min-w-0 break-words text-[12px] font-medium leading-snug text-muted">{label}</p>
      </div>
      <p className="mt-2 break-words text-[21px] font-semibold leading-tight text-ink [overflow-wrap:anywhere]">{value}</p>
      {hint ? <p className="mt-1 break-words text-[11.5px] leading-snug text-muted">{hint}</p> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: PropsWithChildren<{
  icon?: ReactNode;
  title: string;
  body: string;
  action?: ReactNode;
}>) {
  return (
    <div className="card-surface animate-fade-up rounded-3xl px-6 py-9 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
        {icon ?? <Sparkles size={24} />}
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-[280px] text-[13px] leading-[1.85] text-muted">{body}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function Badge({
  children,
  color,
  style,
}: PropsWithChildren<{ color?: string; style?: CSSProperties }>) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
      style={style ?? { backgroundColor: "var(--brand-soft)", color: "var(--brand-ink)" }}
      data-color={color}
    >
      {children}
    </span>
  );
}
