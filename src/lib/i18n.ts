import { AppLanguage, CategoryId, HabitColor, HabitIconDef, AchievementDef, OnboardingSlide } from "./types";

/**
 * Natural Sinhala and English content for STREAKLY.
 */

export const LANGUAGES = [
  { id: "si", label: "සිංහල" },
  { id: "en", label: "English" },
];

export const SINHALA_WEEKDAYS_FULL = [
  "ඉරිදා", "සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා",
];

export const ENGLISH_WEEKDAYS_FULL = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

export const SINHALA_WEEKDAYS_SHORT = ["ඉරි", "සඳු", "අඟ", "බදා", "බ්‍රහ", "සිකු", "සෙන"];
export const ENGLISH_WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const SINHALA_MONTHS = [
  "ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි",
  "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්",
];

export const ENGLISH_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const SINHALA_COUNTS = ["බින්දුවක්", "එකක්", "දෙකක්", "තුනක්", "හතරක්", "පහක්", "හයක්", "හතක්", "අටක්", "නවයක්", "දහයක්"];

export function dayCountLabel(count: number, lang: AppLanguage = "si"): string {
  if (lang === "en") return count === 1 ? "1 Day" : `${count} Days`;
  if (count <= 0) return "දින 0ක්";
  if (count === 1) return "දිනක්";
  if (count === 2) return "දින දෙකක්";
  if (count <= 10) return `දින ${SINHALA_COUNTS[count]}`;
  return `දින ${count}ක්`;
}

export function itemCountLabel(count: number, unit = "ක්", lang: AppLanguage = "si"): string {
  if (lang === "en") return `${count}`;
  if (count === 0) return `0 ${unit}`.trim();
  if (count === 1) return `එකක්`;
  if (count === 2) return `දෙකක්`;
  if (count <= 10) return SINHALA_COUNTS[count];
  return `${count}${unit}`;
}

export const DICTIONARY = {
  si: {
    appName: "STREAKLY",
    tagline: "පුරුදු ගොඩනැගීමේ සහතිකය",
    studio: "SHAUN DAVID STUDIOS",
    studioLine: "Shaun David Studios මගින් නිර්මාණය කරන ලදී",
    nav: {
      home: "මුල් පිටුව",
      habits: "පුරුදු",
      calendar: "දින දර්ශනය",
      stats: "දත්ත",
      settings: "සැකසුම්",
    },
    common: {
      save: "සුරකින්න",
      cancel: "අවලංගු කරන්න",
      delete: "මකන්න",
      edit: "සංස්කරණය",
      done: "සම්පූර්ණයි",
      undo: "ආපසු",
      close: "වහන්න",
      today: "අද",
      yesterday: "ඊයේ",
      tomorrow: "හෙට",
      skip: "මඟහරින්න",
      next: "ඉදිරියට",
      start: "අරඹන්න",
      pause: "නතර කරන්න",
      resume: "නැවත අරඹන්න",
      paused: "නතර කර ඇත",
      active: "ක්‍රියාකාරී",
      yes: "ඔව්",
      no: "නැහැ",
    },
    habit: {
      new: "අලුත් පුරුද්දක්",
      editTitle: "සංස්කරණය",
      name: "නම",
      namePlaceholder: "උදා: වතුර බොන්න",
      description: "විස්තරය (විකල්ප)",
      descriptionPlaceholder: "මේ ගැන පොඩි විස්තරයක් ලියන්න",
      category: "වර්ගය",
      icon: "අයිකොනය",
      color: "වර්ණය",
      schedule: "කාලසටහන",
      scheduleDaily: "දිනපතා",
      scheduleWeekdays: "සතියේ දින",
      scheduleWeekly: "සතිපතා",
      weeklyTarget: "සතියකට වාර ගණන",
      reminder: "මතක් කරන වේලාව",
      reminderOff: "මතක් කිරීම් එපා",
      daysPerWeek: "දින",
    },
    stats: {
      title: "ඔබේ දත්ත",
      subtitle: "ප්‍රගතිය සරලව තේරුම් ගන්න.",
      dailyRate: "දෛනික අනුපාතය",
      weeklyRate: "සතිපතා අනුපාතය",
      overall: "සමස්තය",
      streak: "දැනට ස්ට්‍රීක් එක",
      bestStreak: "හොඳම ස්ට්‍රීක් එක",
      totalDone: "සම්පූර්ණ වාර",
      activeHabits: "ක්‍රියාකාරී පුරුදු",
      missedDays: "මඟ හැරුණු දින",
      consistency: "ස්ථාවරත්වය",
    },
    achievements: {
      title: "ජයග්‍රහණ",
      unlocked: "ලැබූ ජයග්‍රහණ",
    },
    confirm: {
      deleteTitle: "මකන්නද?",
      deleteBody: "මෙම පුරුද්ද සහ එහි දත්ත සදහටම මැකී යනු ඇත.",
      resetTitle: "දත්ත මකන්නද?",
      resetBody: "ඔබේ සියලුම පුරුදු සහ දත්ත මැකී යනු ඇත. මෙය ආපසු කළ නොහැක.",
      pauseTitle: "නතර කරන්නද?",
      pauseBody: "මෙම පුරුද්ද තාවකාලිකව නතර වේ.",
    },
    onboarding: [
      {
        title: "STREAKLY වෙත සාදරයෙන් පිළිගනිමු",
        body: "හොඳ පුරුදු ලස්සනට ගොඩනගන්න අපි ඔබට උදව් කරනවා.",
        icon: "flame",
      },
      {
        title: "සෑම පියවරක්ම වටිනවා",
        body: "පුංචි පියවරකින් ලොකු වෙනසක් කරන්න පුළුවන්.",
        icon: "sparkles",
      },
      {
        title: "ප්‍රගතිය බලන්න",
        body: "ඔබේ දියුණුව අපි ලස්සන දත්ත මගින් පෙන්වනවා.",
        icon: "chart",
      },
    ],
    messages: {
      noHabits: "පළමු පුරුද්ද අදම අරඹන්න.",
      pending: "තව පොඩ්ඩයි, අද දවස සම්පූර්ණ කරන්න.",
      done: "නියමයි! අද දවස සාර්ථකයි.",
      quote1: "කුඩා පියවරක් වුණත්, එය ඉදිරියට යාමක්.",
      quote2: "අද දවසේ උත්සාහය හෙට වෙනසක් ඇති කරයි.",
      quote3: "අඛණ්ඩතාවය තමයි සැබෑ ජයග්‍රහණය.",
      quote4: "ඔබේ ගමන ඔබේම වේගයෙන් ඉදිරියට ගෙන යන්න.",
    }
  },
  en: {
    appName: "STREAKLY",
    tagline: "Build better habits, beautifully.",
    studio: "SHAUN DAVID STUDIOS",
    studioLine: "Developed by Shaun David Studios",
    nav: {
      home: "Home",
      habits: "Habits",
      calendar: "Calendar",
      stats: "Stats",
      settings: "Settings",
    },
    common: {
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      done: "Done",
      undo: "Undo",
      close: "Close",
      today: "Today",
      yesterday: "Yesterday",
      tomorrow: "Tomorrow",
      skip: "Skip",
      next: "Next",
      start: "Start",
      pause: "Pause",
      resume: "Resume",
      paused: "Paused",
      active: "Active",
      yes: "Yes",
      no: "No",
    },
    habit: {
      new: "New Habit",
      editTitle: "Edit Habit",
      name: "Name",
      namePlaceholder: "e.g. Drink Water",
      description: "Description (Optional)",
      descriptionPlaceholder: "What is this habit about?",
      category: "Category",
      icon: "Icon",
      color: "Color",
      schedule: "Schedule",
      scheduleDaily: "Daily",
      scheduleWeekdays: "Weekdays",
      scheduleWeekly: "Weekly",
      weeklyTarget: "Times per Week",
      reminder: "Reminder Time",
      reminderOff: "No Reminder",
      daysPerWeek: "Days",
    },
    stats: {
      title: "Statistics",
      subtitle: "Understand your progress.",
      dailyRate: "Daily Rate",
      weeklyRate: "Weekly Rate",
      overall: "Overall",
      streak: "Current Streak",
      bestStreak: "Best Streak",
      totalDone: "Total Done",
      activeHabits: "Active Habits",
      missedDays: "Missed Days",
      consistency: "Consistency",
    },
    achievements: {
      title: "Achievements",
      unlocked: "Unlocked",
    },
    confirm: {
      deleteTitle: "Delete Habit?",
      deleteBody: "This habit and all its data will be permanently removed.",
      resetTitle: "Reset Data?",
      resetBody: "All your habits and progress will be lost. This cannot be undone.",
      pauseTitle: "Pause Habit?",
      pauseBody: "This habit will be temporarily paused.",
    },
    onboarding: [
      {
        title: "Welcome to STREAKLY",
        body: "We help you build great habits, beautifully.",
        icon: "flame",
      },
      {
        title: "Every step counts",
        body: "Small steps lead to big changes.",
        icon: "sparkles",
      },
      {
        title: "Track progress",
        body: "Watch your growth through beautiful analytics.",
        icon: "chart",
      },
    ],
    messages: {
      noHabits: "Start your first habit today.",
      pending: "Almost there! Complete your day.",
      done: "Well done! Today was a success.",
      quote1: "Even a small step is progress.",
      quote2: "Today's effort makes tomorrow's change.",
      quote3: "Consistency is the real victory.",
      quote4: "Keep going at your own pace.",
    }
  }
};

export const HABIT_CATEGORIES: { id: CategoryId; label: Record<AppLanguage, string>; icon: string; color: string }[] = [
  { id: "health", label: { si: "සෞඛ්‍යය", en: "Health" }, icon: "heart", color: "rose" },
  { id: "education", label: { si: "අධ්‍යාපනය", en: "Education" }, icon: "book", color: "ocean" },
  { id: "exercise", label: { si: "ව්‍යායාම", en: "Exercise" }, icon: "dumbbell", color: "mint" },
  { id: "personal", label: { si: "පුද්ගලික", en: "Personal" }, icon: "sparkles", color: "violet" },
  { id: "work", label: { si: "වැඩකටයුතු", en: "Work" }, icon: "briefcase", color: "amber" },
  { id: "mind", label: { si: "මනස", en: "Mind" }, icon: "brain", color: "lavender" },
  { id: "other", label: { si: "වෙනත්", en: "Other" }, icon: "dots", color: "stone" },
];

export const COLOR_LIBRARY = [
  { id: "mint", color: "#22D3EE" },
  { id: "ocean", color: "#3B82F6" },
  { id: "violet", color: "#8B5CF6" },
  { id: "rose", color: "#F43F5E" },
  { id: "amber", color: "#F59E0B" },
  { id: "coral", color: "#FF7E33" },
  { id: "lavender", color: "#A78BFA" },
  { id: "stone", color: "#78716C" },
];

export function getCategoryLabel(id: CategoryId, lang: AppLanguage): string {
  return HABIT_CATEGORIES.find(c => c.id === id)?.label[lang] ?? (lang === "si" ? "වෙනත්" : "Other");
}
