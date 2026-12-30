"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Bell, BellOff, Check, Cloud, Download, Info, Palette, RotateCcw,
  User, Volume2, ShieldCheck, Calendar, Globe, SendHorizonal,
  Sparkles, FlaskConical, CheckCircle2, XCircle, MessageSquareText,
} from "lucide-react";
import { useStreakly } from "@/lib/store";
import { permissionStatus, requestPermission, sendTestNotification, SI_QUOTES, EN_QUOTES } from "@/lib/notifications";
import { ConfirmDialog, Field, Segmented, inputClass } from "@/components/ui";

const APP_VERSION = "1.0.0";

function Switch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`tap relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-brand" : "bg-surface-3"}`}
    >
      <span className="absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all" style={{ left: checked ? 26 : 4 }} />
    </button>
  );
}

export default function SettingsScreen() {
  const { settings, updateSettings, resetAll, exportData, importData, notify, t, sendTestNotification: storeTest } = useStreakly();
  const [nameDraft, setNameDraft] = useState(settings.displayName);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmImport, setConfirmImport] = useState<string | null>(null);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");
  const [testResult, setTestResult] = useState<"idle" | "success" | "fail">("idle");
  const [quotePreview, setQuotePreview] = useState<string | null>(null);
  const d = t as any;

  useEffect(() => setNameDraft(settings.displayName), [settings.displayName]);
  useEffect(() => { setPermission(permissionStatus()); }, []);

  const handleRequestPermission = async () => {
    const result = await requestPermission();
    setPermission(result === "unsupported" ? "unsupported" : result);
    if (result === "granted") {
      notify(d.toast.permissionGranted, "success");
    } else if (result === "denied") {
      notify(d.toast.permissionDenied, "error");
    }
  };

  const handleTestNotification = () => {
    // Try via store first (which uses the same logic), fallback to direct call
    const fired = storeTest();
    if (fired) {
      setTestResult("success");
      notify(settings.language === "si" ? "දැනුම්දීමක් යැව්වා! ✅" : "Test notification sent! ✅", "success");
    } else {
      setTestResult("fail");
      const reason = permission !== "granted"
        ? (settings.language === "si" ? "අවසරය ලබාදෙන්න" : "Permission not granted")
        : (settings.language === "si" ? "දැනුම්දීම් සහාය නැත" : "Notifications not supported");
      notify(reason, "error");
    }
    setTimeout(() => setTestResult("idle"), 4000);
  };

  const showQuotePreview = () => {
    const pool = settings.language === "si" ? SI_QUOTES : EN_QUOTES;
    const idx = Math.floor(Math.random() * pool.length);
    setQuotePreview(pool[idx]);
    setTimeout(() => setQuotePreview(null), 5000);
  };

  const download = () => {
    try {
      const blob = new Blob([exportData()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `streakly-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      notify(d.toast.exported);
    } catch {
      notify("Error", "error");
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = (ev) => { const content = ev.target?.result as string; setConfirmImport(content); };
    r.readAsText(f);
    e.target.value = "";
  };

  const si = settings.language === "si";

  return (
    <div className="px-4 pb-4 pt-2">
      <header className="animate-fade-up">
        <h1 className="text-[20px] font-semibold text-ink">{d.settings.title}</h1>
        <p className="mt-0.5 text-[12px] text-muted">{d.settings.subtitle}</p>
      </header>

      {/* Profile */}
      <section className="card-surface mt-4 overflow-hidden rounded-[22px]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <User size={14} className="text-brand" />
          <h2 className="text-[12px] font-semibold tracking-wide text-ink uppercase">{d.settings.profile}</h2>
        </div>
        <div className="p-4">
          <Field label={d.settings.nameLabel} hint={d.settings.nameHint}>
            <input value={nameDraft} maxLength={40} onChange={(e) => setNameDraft(e.target.value)} onBlur={() => updateSettings({ displayName: nameDraft.trim() })} placeholder={d.settings.namePlaceholder} className={inputClass} />
          </Field>
          <button type="button" onClick={() => { updateSettings({ displayName: nameDraft.trim() }); notify(si ? "නම සුරැකුවා" : "Name saved", "success"); }} className="tap mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface-2 py-3 text-[13px] font-medium text-ink">
            <Check size={14} />{d.settings.saveName}
          </button>
        </div>
      </section>

      {/* Appearance */}
      <section className="card-surface mt-4 overflow-hidden rounded-[22px]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Palette size={14} className="text-brand" />
          <h2 className="text-[12px] font-semibold tracking-wide text-ink uppercase">{d.settings.appearance}</h2>
        </div>
        <div className="p-4 space-y-4">
          <div>
            <p className="mb-1.5 text-[11px] font-medium text-muted">{d.settings.languageLabel}</p>
            <Segmented value={settings.language} onChange={(v) => updateSettings({ language: v as any })} options={[{ value: "si", label: "සිංහල" }, { value: "en", label: "English" }]} />
          </div>
          <div>
            <p className="mb-1.5 text-[11px] font-medium text-muted">{d.settings.themeLabel}</p>
            <Segmented value={settings.theme} onChange={(v) => updateSettings({ theme: v })} options={[{ value: "dark", label: d.settings.themeDark }, { value: "light", label: d.settings.themeLight }]} />
          </div>
          <div>
            <p className="mb-1.5 text-[11px] font-medium text-muted">{d.settings.accentLabel}</p>
            <div className="flex flex-wrap gap-2.5">
              {["mint", "ocean", "violet", "rose", "amber", "coral", "lavender", "stone"].map(c => (
                <button key={c} onClick={() => updateSettings({ accentColor: c })} className={`h-9 w-9 rounded-full border-[2.5px] transition-all ${settings.accentColor === c ? "border-ink scale-110 shadow-lg" : "border-transparent opacity-80"}`} style={{ backgroundColor: c === "mint" ? "#22D3A6" : c === "ocean" ? "#3B82F6" : c === "violet" ? "#8B5CF6" : c === "rose" ? "#F43F5E" : c === "amber" ? "#F59E0B" : c === "coral" ? "#FF7E33" : c === "lavender" ? "#A78BFA" : "#78716C" }} aria-label={c} />
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-surface-2 px-4 py-3">
            <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink"><Volume2 size={14} className="shrink-0 text-brand" />{d.settings.soundLabel}</span>
            <Switch checked={settings.soundEnabled} onChange={(v) => updateSettings({ soundEnabled: v })} />
          </div>
          <div className="rounded-2xl bg-surface-2 px-4 py-3">
            <span className="flex items-center gap-2 text-[13px] text-ink"><Calendar size={14} className="shrink-0 text-brand" />{si ? "සතිය ආරම්භය" : "Week starts on"}</span>
            <Segmented value={String(settings.weekStartsOn) as any} onChange={(v) => updateSettings({ weekStartsOn: parseInt(v) as any })} options={[{ value: "1", label: si ? "සඳුදා" : "Mon" }, { value: "0", label: si ? "ඉරිදා" : "Sun" }]} />
          </div>
        </div>
      </section>

      {/* Notifications — comprehensive panel */}
      <section className="card-surface mt-4 overflow-hidden rounded-[22px]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Bell size={14} className="text-brand" />
          <h2 className="text-[12px] font-semibold tracking-wide text-ink uppercase">{d.settings.notifications}</h2>
        </div>
        <div className="divide-y divide-line">
          {/* Master toggle */}
          <div className="flex items-center gap-3 px-4 py-3.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-2 text-brand">
              {settings.remindersEnabled ? <Bell size={15} /> : <BellOff size={15} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] font-medium text-ink">{d.settings.remindersEnabled}</span>
              <span className="block text-[11px] text-muted">{d.settings.remindersHint}</span>
            </span>
            <Switch checked={settings.remindersEnabled} onChange={(v) => updateSettings({ remindersEnabled: v })} />
          </div>

          {/* Daily reminder time */}
          {settings.remindersEnabled && (
            <div className="p-4">
              <Field label={d.settings.dailyTime}>
                <input type="time" value={settings.reminderTime} onChange={(e) => updateSettings({ reminderTime: e.target.value })} className={inputClass} />
              </Field>
              <p className="mt-1.5 text-[11px] text-muted">
                {si ? "ෆලකනය විවෘතව ඇතිවිට නිශ්චිත වේලාවට දැනුම්දීමක් ලැබේ." : "A reminder fires at this time while the app is open."}
              </p>
            </div>
          )}

          {/* Notification types info */}
          <div className="p-4">
            <p className="mb-2 text-[12px] font-semibold text-ink">{si ? "දැනුම්දීම් වර්ග" : "Notification types"}</p>
            <div className="space-y-2">
              {[
                { icon: "⏰", label: si ? "පුරුද්ද සිහිකැඳවීම" : "Habit reminders", detail: si ? "නිශ්චිත වේලාවට" : "At your set time" },
                { icon: "📋", label: si ? "දෛනික සිහිකැඳවීම" : "Daily reminder", detail: si ? "ඉතිරි පුරුදු ගැන" : "About pending habits" },
                { icon: "✅", label: si ? "සම්පූර්ණ සැමරීම" : "All-done celebration", detail: si ? "සියල්ල සම්පූර්ණ කළ විට" : "When all habits are done" },
                { icon: "🏆", label: si ? "ස්ට්‍රීක් ජය" : "Streak milestones", detail: si ? "3, 7, 14, 30, 100 දිනේදී" : "At 3, 7, 14, 30, 100 days" },
                { icon: "🌟", label: si ? "ප්‍රේරක පණිවිඩ" : "Motivational quotes", detail: si ? "සෑම 3 පැයකට" : "Every 3 hours" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 rounded-xl bg-surface-2 px-3 py-2">
                  <span className="shrink-0 text-[16px]">{item.icon}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[12px] font-medium text-ink">{item.label}</span>
                    <span className="block text-[11px] text-muted">{item.detail}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* System permission */}
          <div className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[13px] font-medium text-ink">{d.settings.permission}</p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  {permission === "granted"
                    ? <><CheckCircle2 size={12} className="text-emerald-500" /><span className="text-[11px] text-emerald-600 dark:text-emerald-400">{d.settings.permissionGranted}</span></>
                    : permission === "denied"
                      ? <><XCircle size={12} className="text-rose-500" /><span className="text-[11px] text-rose-500">{d.settings.permissionDenied}</span></>
                      : permission === "unsupported"
                        ? <><XCircle size={12} className="text-muted" /><span className="text-[11px] text-muted">{si ? "මෙම browser සහාය නැත" : "Not supported in this browser"}</span></>
                        : <span className="text-[11px] text-muted">{d.settings.permissionNeeded}</span>}
                </div>
              </div>
              {permission !== "granted" && permission !== "unsupported" && (
                <button type="button" onClick={() => void handleRequestPermission()} className="tap shrink-0 rounded-xl bg-brand px-4 py-2 text-[12px] font-semibold text-white">
                  {d.settings.requestPermission}
                </button>
              )}
            </div>
          </div>

          {/* Test panel */}
          <div className="p-4">
            <p className="mb-3 text-[12px] font-semibold text-ink flex items-center gap-1.5">
              <FlaskConical size={13} className="text-brand" />
              {si ? "දැනුම්දීම් පරීක්ෂා කරන්න" : "Test notifications"}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleTestNotification}
                disabled={permission !== "granted"}
                className={`tap flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-3 text-center text-[12px] font-medium leading-snug transition ${
                  testResult === "success" ? "border-emerald-500 bg-emerald-500/10 text-emerald-600" :
                  testResult === "fail" ? "border-rose-500 bg-rose-500/10 text-rose-500" :
                  permission === "granted" ? "border-brand bg-brand-soft text-brand-ink" : "border-line bg-surface-2 text-muted opacity-50"
                }`}
              >
                {testResult === "success" ? <CheckCircle2 size={18} /> : testResult === "fail" ? <XCircle size={18} /> : <SendHorizonal size={18} />}
                {testResult === "success" ? (si ? "සාර්ථකයි!" : "Sent!") :
                 testResult === "fail" ? (si ? "අසාර්ථකයි" : "Failed") :
                 (si ? "ටෙස්ට් යවන්න" : "Send test")}
              </button>
              <button
                type="button"
                onClick={showQuotePreview}
                className="tap flex min-h-16 flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-surface-2 px-2 py-3 text-center text-[12px] font-medium leading-snug text-muted"
              >
                <MessageSquareText size={18} className="text-brand" />
                {si ? "ද්‍යාද පණිවිඩ" : "Preview quote"}
              </button>
            </div>

            {/* Quote preview */}
            {quotePreview && (
              <div className="mt-3 animate-fade-up rounded-2xl border border-brand/30 bg-brand-soft/50 p-3">
                <div className="flex items-start gap-2">
                  <Sparkles size={14} className="text-brand mt-0.5 shrink-0" />
                  <p className="text-[12px] leading-relaxed text-ink-soft">{quotePreview}</p>
                </div>
                <p className="mt-1.5 text-[10px] text-muted">
                  {si ? "🌟 STREAKLY — සෑම 3 පැයකට ලැබෙන ප්‍රේරක පණිවිඩ" : "🌟 STREAKLY — Motivational quote (every 3 hours)"}
                </p>
              </div>
            )}

            {/* Status note */}
            <div className="mt-3 rounded-xl bg-surface-2 p-3">
              <p className="text-[11px] leading-relaxed text-muted">
                {si
                  ? "⚠️ යෙදුම විවෘතව ඇති අතරේ පමණක් දැනුම්දීම් ලැබේ. Android APK එකේ Background notifications Capacitor LocalNotifications plugin මගින් ලබාගත හැක."
                  : "⚠️ Notifications fire while the app is open. For background notifications in the Android APK, add Capacitor LocalNotifications plugin."}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Data */}
      <section className="card-surface mt-4 overflow-hidden rounded-[22px]">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <ShieldCheck size={14} className="text-brand" />
          <h2 className="text-[12px] font-semibold tracking-wide text-ink uppercase">{d.settings.dataSync}</h2>
        </div>
        <div className="p-4">
          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-3 flex gap-2">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-emerald-700 dark:text-emerald-300">{d.settings.dataStoredLocally}</p>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={download} className="tap flex flex-col items-center gap-1 rounded-2xl border border-line bg-surface-2 py-3">
              <Download size={16} className="text-brand" /><span className="text-[11px] font-medium text-ink">{d.settings.export}</span>
            </button>
            <label className="tap flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-line bg-surface-2 py-3">
              <Cloud size={16} className="text-brand" /><span className="text-[11px] font-medium text-ink">{d.settings.import}</span>
              <input type="file" accept=".json" onChange={handleFile} className="hidden" />
            </label>
          </div>
          <button type="button" onClick={() => setConfirmReset(true)} className="tap mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-500/30 bg-rose-500/10 py-3 text-[13px] font-medium text-rose-500">
            <RotateCcw size={14} />{d.settings.clearAll}
          </button>
        </div>
      </section>

      {/* About */}
      <section className="card-surface mt-4 rounded-[22px] p-4">
        <div className="flex items-center gap-2"><Info size={14} className="text-brand" /><h2 className="text-[12px] font-semibold tracking-wide text-ink uppercase">{d.settings.about}</h2></div>
        <div className="mt-4 flex items-center gap-3">
          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-line bg-surface-2">
            <Image src="/images/streakly-icon.png" alt="STREAKLY" width={56} height={56} className="h-full w-full object-contain" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[14px] font-bold tracking-[0.14em] text-ink">STREAKLY</p>
            <p className="text-[11px] text-muted">{d.settings.version(APP_VERSION)} · {si ? "සිංහල පළමුව" : "Sinhala-first"}</p>
            <p className="mt-1 flex items-center gap-1 text-[11px] text-muted"><Globe size={11} />{d.common.offlinePositive}</p>
          </div>
        </div>

        {/* SDS logo — now round */}
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
          <div className="relative h-11 w-11 shrink-0">
            <div className="h-11 w-11 overflow-hidden rounded-full border-2 shadow-md" style={{ borderColor: "var(--brand)" }}>
              <Image
                src={settings.theme === "dark" ? "/images/sds-logo-dark.png" : "/images/sds-logo.png"}
                alt="Shaun David Studios"
                width={44}
                height={44}
                className="h-full w-full object-contain p-1"
              />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold tracking-[0.16em] text-ink">{d.settings.studioTitle}</p>
            <p className="text-[11px] leading-snug text-muted">{d.settings.studioDesc}</p>
          </div>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          {si ? "සියලු දත්ත උපාංගයේ ආරක්ෂිතව ඇත. යෙදුම වසා දැමුවත් දත්ත නැති නොවේ." : "All data is stored locally and persists after app restarts."}
        </p>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title={d.confirm.resetTitle}
        body={d.confirm.resetBody}
        confirmLabel={t.common.delete}
        cancelLabel={t.common.cancel}
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => { setConfirmReset(false); resetAll(); }}
      />
      <ConfirmDialog
        open={!!confirmImport}
        title={d.confirm.importTitle}
        body={d.confirm.importBody}
        confirmLabel={d.settings.import}
        cancelLabel={t.common.cancel}
        onCancel={() => setConfirmImport(null)}
        onConfirm={() => { if (confirmImport) { importData(confirmImport); setConfirmImport(null); } }}
      />
    </div>
  );
}
