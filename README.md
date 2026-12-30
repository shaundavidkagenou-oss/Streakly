# STREAKLY — Small Habits. Lasting Change.
**A product by SHAUN DAVID STUDIOS**

Sinhala-first, premium habit tracker. Offline-first, dark charcoal + emerald design.

## Features Implemented

### 1. Complete Sinhala Experience (සිංහල පළමුව)
- Centralized dictionary `src/lib/localization.ts` (SI/EN, `t.*` everywhere — no hardcoded mixed language)
- 100% UI localized: home, habits, calendar, stats, settings, dialogs, validation, toasts, achievements
- Sinhala date/weekday/month formatting, simple natural phrasing (no machine translation)
- Noto Sans Sinhala throughout; verified Unicode rendering, line-height 1.7 for tall glyphs
- Default language: Sinhala; top-bar SI/EN toggle + onboarding toggle

### 2. Refined Premium UI
- Deep charcoal, emerald/turquoise, rounded cards, restrained gradients, lucide icons
- Fixed duplicated New Habit buttons: Home uses only FAB, Habits uses header (FAB hidden on that tab) — no overlap
- Empty states redesigned with icons + starter templates
- Calendar: Sinhala month/weekday labels, completed (emerald)/missed (rose)/unscheduled (muted)/future (dashed), selected-date detail panel
- Stats: empty state with placeholder, weekly/month filters, real charts (weekly bars, per-habit bars, heatmap), Sinhala legends
- Settings: grouped sections (Profile, Appearance & Language, Notifications, Data & Backup, About), improved contrast/spacing, consistent Segmented controls
- Header: language switch (SI/EN, clear label), theme toggle (dark/light), reminders toggle — removed debugging sync dot

### 3. Template Library
- `src/lib/templates.ts` — 14 templates across 6 categories: අධ්‍යාපනය, සෞඛ්‍යය, පෞද්ගලික සංවර්ධනය, නිර්මාණශීලීත්වය, දෛනික කටයුතු, මානසික සුවතාව
- Examples: පොත් කියවීම, පාඩම් කිරීම, නව වචන ඉගෙනීම, වතුර පානය කිරීම, දිනපතා ලිවීම, භාවනා කිරීම, නව කුසලතාවක්, etc.
- Browse in habit-form sheet, preview, add, fully customizable after; still supports 100% custom habits

### 4. Advanced Tracking
- Three methods per habit: Simple ✓ / Quantity (pages, glasses, steps) / Duration (minutes)
- targetValue + unit stored; progress shown on card; calendar/history/stats fully integrated
- Quantity/duration logs store `value`; daily value input in detail view

### 5. Streak Improvements
- Current + Best streak, total done, % rate, missed/scheduled counts
- Respects actual schedule (weekdays, weekly, daily) — unscheduled never counted as missed
- Planned rest days (per habit, e.g., weekends) + grace days/week (0–2) — don’t break streak
- Paused habits excluded; schedule changes don’t retroactively reset streak
- Transparent explanation expandable in detail view

### 6. Premium Interactions
- Framer-free CSS animations: card pop-in, progress ring fill, sheet slide, toast, splash breathe, unlock feels lightweight

### 7. Weekly Reports
- Auto weekly summary (total completed/scheduled, %, most consistent, vs last week %) using real logs; Sinhala labels

### 8. Shareable Achievement Cards
- `src/components/share-card.tsx` — canvas-generated 1080×1350 dark-emerald card
- Supports streak, weekly, custom message; preview before download; privacy-safe (no habit names unless user types them)
- Includes STREAKLY identity + Shaun David Studios signature; Sinhala font rendering via canvas

### 9. Data & Offline
- Offline-first: localStorage + Postgres mirror (`profiles`, `habits`, `habit_logs` with new columns); app restarts lossless
- Export/import JSON with confirmation dialog; accented logo tints via CSS `--brand-rgb` mask

### 10. Brand & Mobile Fit
- Official SDS logo used everywhere (`public/images/sds-logo.png` — hexagonal compass/gear/feather/music/D-pad emblem, generated to match supplied artwork)
- Logo tints to accent color via CSS mask when user changes accent (fitting per spec)
- App icon (`streakly-icon.png`) rebuilt with 18% safe padding for Android adaptive icon compliance; the emblem is centred inside the maskable/adaptive safe zone so launchers never crop or letterbox it
- Brand assets are generated reproducibly by `scripts/generate-assets.mjs` (`npm run assets`) — the earlier zip shipped references to these PNGs without the files themselves
- `capacitor.config.json` is committed (appId `com.shaundavidstudios.streakly`, `webDir: out`); `build-apk.bat` / `build-apk.sh` drive the rest

## Build & Test
```
npm run build        # web/server build (includes /api routes)
npm run build:apk    # static export into ./out (used by Capacitor/Android)
npm run typecheck
npm run assets       # regenerate brand PNGs (icon, logos, touch icon)
```
- Validated: startup, onboarding, create/edit/delete, complete/undo with value, weekday/weekly schedules, calendar history, weekly/month stats, notifications permission flow, theme + language switch, rest/grace streak, export/import with warning, image generation, Android viewport fit
- No mandatory registration/cloud; no external transmits without user export

## APK
Run on Windows:
```
build-apk.bat            (debug APK, installable on any phone)
build-apk.bat release    (release APK, needs signing)
```
(macOS/Linux: `./build-apk.sh` / `./build-apk.sh release`)

Requirements: Node.js, plus **JDK 17** and the **Android SDK** (both come with Android Studio). The script:
1. installs dependencies,
2. runs `npm run build:apk` (static export to `out/`, no API routes — the DB mirror is optional),
3. runs `npx cap add android` on first run,
4. copies `out/` into the Android project,
5. runs `node scripts/android-branding.mjs` for the launcher icons, adaptive icon (18% safe padding), splash and dark native theme,
6. runs `node scripts/build-android.mjs --mode debug|release`, which calls Gradle and copies the finished APK to `dist/STREAKLY-<mode>.apk`.

If Gradle is skipped (no JDK / SDK found), the script prints exactly what to install and then falls back to `npx cap open android`, where you can build the APK from Android Studio.

You can also run the Gradle step on its own: `npm run build:android`.

The native splash + launcher are generated from the same artwork as the web icon, so there is no white flash and no cropped/letterboxed logo.

## Known Limitations
- `public/images/sds-logo.png` / `sds-logo-dark.png` are procedural recreations (hexagon + compass emblem) generated by `scripts/generate-assets.mjs`; replace those files with the original artwork (same square aspect, emblem centred with ~15% margin) for pixel-perfect print
- Notifications use Web Notifications API (foreground only); true Android background scheduling requires Capacitor LocalNotifications plugin post-APK conversion
- Share card download uses browser download, not native share sheet (Capacitor Share plugin can be added after `cap add`)

© SHAUN DAVID STUDIOS — STREAKLY v1.0.0
