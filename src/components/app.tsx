"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Bell,
  CalendarDays,
  ChartNoAxesColumn,
  House,
  ListChecks,
  Moon,
  Plus,
  Settings as SettingsIcon,
  Sun,
} from "lucide-react";
import { StreaklyProvider, useStreakly } from "@/lib/store";
import { Onboarding, Splash } from "./intro";
import HabitForm from "./habit-form";
import { ToastHost } from "./ui";
import HomeScreen from "@/screens/home";
import HabitsScreen from "@/screens/habits";
import HabitDetailScreen from "@/screens/habit-detail";
import CalendarScreen from "@/screens/calendar";
import StatsScreen from "@/screens/stats";
import SettingsScreen from "@/screens/settings";

type Tab = "home" | "habits" | "calendar" | "stats" | "settings";

export default function StreaklyApp() {
  return (
    <StreaklyProvider>
      <AppFrame />
    </StreaklyProvider>
  );
}

function AppFrame() {
  const { ready, settings, habits, updateSettings, t } = useStreakly();
  const [splashDone, setSplashDone] = useState(false);
  const [tab, setTab] = useState<Tab>("home");
  const [detailId, setDetailId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: "auto" });
  }, [tab, detailId]);

  const openNewHabit = () => { setEditingId(null); setFormOpen(true); };
  const openEditHabit = (habitId: string) => { setDetailId(null); setEditingId(habitId); setFormOpen(true); };

  // FAB only on home to avoid duplication — habits screen has header button
  const showFab = !detailId && tab === "home";

  const navItems: { id: Tab; label: string; icon: typeof House }[] = [
    { id: "home", label: t.nav.home, icon: House },
    { id: "habits", label: t.nav.habits, icon: ListChecks },
    { id: "calendar", label: t.nav.calendar, icon: CalendarDays },
    { id: "stats", label: t.nav.stats, icon: ChartNoAxesColumn },
    { id: "settings", label: t.nav.settings, icon: SettingsIcon },
  ];

  return (
    <div className="flex min-h-dvh min-h-[100svh] w-full max-w-full items-center justify-center overflow-hidden bg-app">
      <div className="device-shell app-gradient flex min-w-0 flex-col">
        {!ready || !splashDone ? (
          <Splash onFinished={() => setSplashDone(true)} />
        ) : !settings.onboardingCompleted ? (
          <Onboarding />
        ) : (
          <>
            <header className="z-20 shrink-0 border-b border-line bg-app/80 px-3 pb-2.5 pt-[max(env(safe-area-inset-top),12px)] backdrop-blur-xl">
              <div className="flex items-center gap-2.5">
                {/* SDS round logo — tinted to accent colour */}
                <div
                  className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border border-line bg-surface-2 shadow-sm"
                  style={{ boxShadow: `0 0 0 1.5px rgb(var(--brand-rgb))` }}
                >
                  <Image
                    src={settings.theme === "dark" ? "/images/sds-logo-dark.png" : "/images/sds-logo.png"}
                    alt="Shaun David Studios"
                    width={32}
                    height={32}
                    className="h-full w-full object-contain p-0.5"
                  />
                </div>
                <Image
                  src="/images/streakly-icon.png"
                  alt="STREAKLY"
                  width={28}
                  height={28}
                  className="hidden rounded-lg sm:block"
                  priority
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold tracking-[0.16em] text-ink leading-none">STREAKLY</p>
                  <p className="text-[10px] text-muted truncate">{detailId ? (t as any).habitDetail?.detailLabel ?? t.nav.habits : navItems.find(n=>n.id===tab)?.label}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => updateSettings({ language: settings.language === "si" ? "en" : "si" })}
                    aria-label={settings.language === "si" ? "Switch to English" : "සිංහලට මාරු වන්න"}
                    className="tap flex items-center gap-1 rounded-full border border-line bg-surface-2 px-2.5 py-1.5 text-[10px] font-bold text-ink"
                  >
                    {settings.language === "si" ? "EN" : "සිං"}
                  </button>
                  <button
                    onClick={() => updateSettings({ theme: settings.theme === "dark" ? "light" : "dark" })}
                    aria-label={settings.theme === "dark" ? "Light theme" : "Dark theme"}
                    className="tap flex h-8 w-8 items-center justify-center rounded-full border border-line bg-surface-2 text-muted"
                  >
                    {settings.theme === "dark" ? <Sun size={14} /> : <Moon size={14} />}
                  </button>
                  <button
                    onClick={() => updateSettings({ remindersEnabled: !settings.remindersEnabled })}
                    aria-label={settings.remindersEnabled ? "Disable reminders" : "Enable reminders"}
                    className={`tap flex h-8 w-8 items-center justify-center rounded-full border ${settings.remindersEnabled ? "bg-brand text-white border-brand" : "bg-surface-2 text-muted border-line"}`}
                  >
                    <Bell size={14} />
                  </button>
                </div>
              </div>
            </header>

            <main ref={scrollRef} className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain pb-6">
              {detailId ? (
                <div key={detailId} className="animate-fade-in">
                  <HabitDetailScreen habitId={detailId} onBack={() => setDetailId(null)} onEdit={() => openEditHabit(detailId)} />
                </div>
              ) : (
                <div key={tab} className="animate-fade-in">
                  {tab === "home" ? <HomeScreen onOpenHabit={(id)=>setDetailId(id)} onNewHabit={openNewHabit} /> : null}
                  {tab === "habits" ? <HabitsScreen onOpenHabit={(id)=>setDetailId(id)} onNewHabit={openNewHabit} /> : null}
                  {tab === "calendar" ? <CalendarScreen /> : null}
                  {tab === "stats" ? <StatsScreen /> : null}
                  {tab === "settings" ? <SettingsScreen /> : null}
                </div>
              )}
            </main>

            {showFab && (
              <button
                type="button"
                onClick={openNewHabit}
                aria-label={t.habit.new}
                className="tap absolute right-4 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white shadow-[0_18px_34px_-14px_var(--brand)]"
                style={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 84px)" }}
              >
                <Plus size={22} strokeWidth={2.6} />
              </button>
            )}

            <nav className="z-20 w-full shrink-0 border-t border-line bg-app/90 px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur-xl">
              <ul className="grid w-full grid-cols-5 items-stretch">
                {navItems.map((item) => {
                  const active = tab === item.id;
                  const Icon = item.icon;
                  return (
                    <li key={item.id} className="flex min-w-0 justify-center">
                      <button type="button" onClick={() => { setDetailId(null); setTab(item.id); }} aria-current={active ? "page" : undefined} className="tap flex w-full min-w-0 flex-col items-center gap-0.5 rounded-2xl px-0.5 py-1">
                        <span className={`flex h-7 w-10 max-w-full items-center justify-center rounded-xl transition-all ${active ? "bg-brand-soft text-brand" : "text-muted"}`}>
                          <Icon size={18} strokeWidth={active ? 2.4 : 2} />
                        </span>
                        <span className={`w-full truncate text-center text-[10px] leading-none ${active ? "font-semibold text-brand" : "text-muted"}`}>{item.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </>
        )}

        <HabitForm open={formOpen} editing={editingId ? habits.find((h)=>h.id===editingId) ?? null : null} onClose={() => { setFormOpen(false); setEditingId(null); }} />
        <ToastHost />
      </div>
    </div>
  );
}
