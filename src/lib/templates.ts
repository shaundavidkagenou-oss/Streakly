import type { CategoryId } from "./types";

export interface HabitTemplate {
  id: string;
  category: CategoryId;
  templateCategory: "education" | "health" | "personal" | "creativity" | "daily" | "mind";
  nameSi: string;
  nameEn: string;
  descSi: string;
  descEn: string;
  icon: string;
  color: string;
  scheduleType: "daily" | "weekdays" | "weekly";
  weekdays?: number[];
  targetPerWeek?: number;
  trackingMethod?: "simple" | "quantity" | "duration";
  targetValue?: number;
  unitSi?: string;
  unitEn?: string;
  reminderTime?: string | null;
}

export const TEMPLATES: HabitTemplate[] = [
  // Education
  { id: "t1", category: "education", templateCategory: "education", nameSi: "පොත් කියවීම", nameEn: "Reading books", descSi: "දිනකට පිටු කිහිපයක් කියවන්න", descEn: "Read a few pages daily", icon: "book", color: "ocean", scheduleType: "daily", trackingMethod: "quantity", targetValue: 10, unitSi: "පිටු", unitEn: "pages", reminderTime: "20:00" },
  { id: "t2", category: "education", templateCategory: "education", nameSi: "පාඩම් කිරීම", nameEn: "Studying", descSi: "අධ්‍යයන කටයුතු සඳහා වෙලාව", descEn: "Time for studies", icon: "study", color: "violet", scheduleType: "weekdays", weekdays: [1,2,3,4,5], trackingMethod: "duration", targetValue: 30, unitSi: "මිනිත්තු", unitEn: "minutes", reminderTime: "18:00" },
  { id: "t3", category: "education", templateCategory: "education", nameSi: "නව වචන ඉගෙනීම", nameEn: "Learn new words", descSi: "දිනකට වචන 5ක් ඉගෙන ගන්න", descEn: "Learn 5 new words a day", icon: "pen", color: "amber", scheduleType: "daily", trackingMethod: "quantity", targetValue: 5, unitSi: "වචන", unitEn: "words" },
  // Health
  { id: "t4", category: "health", templateCategory: "health", nameSi: "වතුර පානය කිරීම", nameEn: "Drink water", descSi: "දිනකට වතුර වීදුරු 8ක්", descEn: "8 glasses of water a day", icon: "water", color: "ocean", scheduleType: "daily", trackingMethod: "quantity", targetValue: 8, unitSi: "වීදුරු", unitEn: "glasses", reminderTime: "09:00" },
  { id: "t5", category: "exercise", templateCategory: "health", nameSi: "උදේ ව්‍යායාම", nameEn: "Morning exercise", descSi: "මිනිත්තු 20ක් ව්‍යායාම", descEn: "20 minutes exercise", icon: "dumbbell", color: "mint", scheduleType: "weekdays", weekdays: [1,3,5], trackingMethod: "duration", targetValue: 20, unitSi: "මිනි", unitEn: "min" },
  { id: "t6", category: "health", templateCategory: "health", nameSi: "ඇවිදීම", nameEn: "Walking", descSi: "එළිමහනේ ඇවිදීම", descEn: "Walk outdoors", icon: "walk", color: "mint", scheduleType: "daily", trackingMethod: "quantity", targetValue: 5000, unitSi: "පියවර", unitEn: "steps" },
  // Personal
  { id: "t7", category: "personal", templateCategory: "personal", nameSi: "දිනපතා ලිවීම", nameEn: "Daily journaling", descSi: "දවස ගැන කෙටි සටහනක්", descEn: "Write a short note about the day", icon: "pen", color: "violet", scheduleType: "daily", trackingMethod: "simple" },
  { id: "t8", category: "personal", templateCategory: "personal", nameSi: "නව කුසලතාවක්", nameEn: "New skill", descSi: "නව දෙයක් පුහුණු වීම", descEn: "Practice a new skill", icon: "sparkles", color: "amber", scheduleType: "weekdays", weekdays: [2,4,6], trackingMethod: "duration", targetValue: 25, unitSi: "මිනි", unitEn: "min" },
  // Creativity
  { id: "t9", category: "personal", templateCategory: "creativity", nameSi: "සංගීතය", nameEn: "Music practice", descSi: "සංගීත භාණ්ඩයක් වාදනය", descEn: "Play an instrument", icon: "music", color: "rose", scheduleType: "weekdays", weekdays: [1,3,5,0], trackingMethod: "duration", targetValue: 15, unitSi: "මිනි", unitEn: "min" },
  { id: "t10", category: "personal", templateCategory: "creativity", nameSi: "චිත්‍ර ඇඳීම", nameEn: "Drawing", descSi: "නිර්මාණශීලී චිත්‍රයක්", descEn: "Create something", icon: "pen", color: "coral", scheduleType: "weekly", targetPerWeek: 2, trackingMethod: "simple" },
  // Daily
  { id: "t11", category: "personal", templateCategory: "daily", nameSi: "උදේ අවදි වීම", nameEn: "Early wake up", descSi: "උදේ 5.30ට අවදි වීම", descEn: "Wake up at 5:30 AM", icon: "sunrise", color: "amber", scheduleType: "daily", reminderTime: "05:30" },
  { id: "t12", category: "health", templateCategory: "daily", nameSi: "ඖෂධ ගැනීම", nameEn: "Take medicine", descSi: "වේලාවට ඖෂධ", descEn: "Take meds on time", icon: "pill", color: "rose", scheduleType: "daily", reminderTime: "08:00" },
  // Mind
  { id: "t13", category: "mind", templateCategory: "mind", nameSi: "භාවනා කිරීම", nameEn: "Meditation", descSi: "මිනිත්තු 10ක් භාවනාව", descEn: "10 minutes meditation", icon: "meditate", color: "lavender", scheduleType: "daily", trackingMethod: "duration", targetValue: 10, unitSi: "මිනි", unitEn: "min", reminderTime: "06:00" },
  { id: "t14", category: "mind", templateCategory: "mind", nameSi: "කෘතඥතාව", nameEn: "Gratitude", descSi: "දවසේ හොඳ දේවල් 3ක් ලියන්න", descEn: "Write 3 good things", icon: "heart", color: "rose", scheduleType: "daily", trackingMethod: "quantity", targetValue: 3, unitSi: "දේවල්", unitEn: "items", reminderTime: "21:00" },
];
