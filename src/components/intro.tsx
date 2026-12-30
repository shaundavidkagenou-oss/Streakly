"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronRight, Sparkles } from "lucide-react";
import { ONBOARDING_SLIDES } from "@/lib/sinhala";
import { useStreakly } from "@/lib/store";
import { HabitIcon, PrimaryButton } from "./ui";

export function Splash({ onFinished }: { onFinished: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const a = setTimeout(() => setLeaving(true), 1200);
    const b = setTimeout(() => onFinished(), 1700);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [onFinished]);
  return (
    <div className={`app-gradient absolute inset-0 z-[90] flex flex-col items-center justify-center bg-app ${leaving ? "animate-splash-out" : "animate-fade-in"}`}>
      <div className="relative flex h-24 w-24 items-center justify-center">
        <span className="absolute inset-0 animate-breathe rounded-[28px] bg-brand/20 blur-xl" aria-hidden />
        <Image src="/images/streakly-icon.png" alt="STREAKLY" width={96} height={96} priority className="relative h-24 w-24 animate-pop-in rounded-[24px] object-contain shadow-2xl" />
      </div>
      <h1 className="mt-6 animate-fade-up text-[30px] font-bold tracking-[0.22em] text-ink">STREAKLY</h1>
      <p className="mt-1.5 animate-fade-up text-[13px] text-muted">Small Habits. Lasting Change.</p>
      <div className="absolute bottom-[max(env(safe-area-inset-bottom),24px)] flex animate-fade-in flex-col items-center gap-2">
        <div
          className="h-10 w-10 overflow-hidden rounded-full shadow-lg"
          style={{ boxShadow: "0 0 0 2px var(--brand), 0 4px 16px rgba(0,0,0,0.5)" }}
        >
          <Image src="/images/sds-logo.png" alt="Shaun David Studios" width={40} height={40} className="h-full w-full object-contain p-1" />
        </div>
        <p className="text-[10px] font-semibold tracking-[0.28em] text-muted">SHAUN DAVID STUDIOS</p>
      </div>
    </div>
  );
}

export function Onboarding() {
  const { completeOnboarding, t, updateSettings, settings } = useStreakly();
  const [index, setIndex] = useState(0);
  // Use localized slides from dictionary if available, else fallback
  const localized = (t as any).introSlides ?? ONBOARDING_SLIDES;
  const slides = settings.language === "si" ? ONBOARDING_SLIDES : (localized as any).map?.((s:any,i:number)=>({ ...s, title: ["Welcome to STREAKLY","Every step counts","Track your progress"][i] ?? s.title, body: ["Build great habits beautifully.","Small steps lead to big changes.","Watch growth through beautiful analytics."][i] ?? s.body })) ?? ONBOARDING_SLIDES;
  const slide = slides[index];
  const last = index === slides.length - 1;
  const next = () => { if (last) completeOnboarding(); else setIndex((c)=>Math.min(c+1, slides.length-1)); };
  return (
    <div className="app-gradient flex h-full min-h-0 flex-col bg-app px-6 pb-[max(env(safe-area-inset-bottom),20px)] pt-[max(env(safe-area-inset-top),22px)]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Image src="/images/streakly-icon.png" alt="STREAKLY" width={26} height={26} className="h-[26px] w-[26px] shrink-0 rounded-md object-contain" />
          <span className="text-[11px] font-semibold tracking-[0.22em] text-muted">STREAKLY</span>
          <button onClick={() => updateSettings({ language: settings.language === "si" ? "en" : "si" })} className="text-[10px] font-bold text-brand bg-surface-2 px-2.5 py-1 rounded-full border border-line">{settings.language === "si" ? "EN" : "සිං"}</button>
        </div>
        <button type="button" onClick={() => completeOnboarding()} className="tap rounded-full border border-line bg-surface-2 px-3.5 py-1.5 text-[12px] text-muted">{t.common.skip}</button>
      </div>
      <div key={slide.title} className="no-scrollbar flex min-h-0 flex-1 animate-fade-up flex-col items-center justify-center overflow-y-auto py-4 text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <span className="absolute inset-0 animate-breathe rounded-[36px] bg-brand/20 blur-2xl" aria-hidden />
          <span className="card-surface relative flex h-24 w-24 items-center justify-center rounded-[30px]"><HabitIcon icon={slide.icon} size={38} strokeWidth={1.6} className="text-brand" /></span>
        </div>
        <h2 className="mt-8 text-[22px] font-semibold text-balance-si text-ink leading-tight">{slide.title}</h2>
        <p className="mt-3 max-w-[300px] text-[14px] leading-[1.9] text-muted">{slide.body}</p>
      </div>
      <div className="mb-6 flex items-center justify-center gap-2">
        {slides.map((item: any, i: number) => (<span key={item.title} className={`h-1.5 rounded-full transition-all ${i===index ? "w-6 bg-brand" : "w-1.5 bg-surface-3"}`} aria-hidden />))}
      </div>
      <PrimaryButton onClick={next}><span className="flex items-center justify-center gap-1.5">{last ? <><Sparkles size={16}/>{t.common.start}</> : <>{t.common.next}<ChevronRight size={16}/></>}</span></PrimaryButton>
      <div className="mt-5 flex flex-col items-center gap-1.5 opacity-80">
        <div className="h-7 w-7 overflow-hidden rounded-full border border-brand/40">
          <Image src="/images/sds-logo.png" alt="SDS" width={28} height={28} className="h-full w-full object-contain p-0.5" />
        </div>
        <p className="text-[9px] tracking-[0.26em] text-muted">SHAUN DAVID STUDIOS</p>
      </div>
    </div>
  );
}
