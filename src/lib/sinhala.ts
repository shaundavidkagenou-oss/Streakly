import type { AppLanguage, CategoryId, HabitColor, HabitIconDef, AchievementDef, OnboardingSlide } from "./types";
import { dictionary } from "./localization";

export const MONDAY_FIRST_ORDER = [1, 2, 3, 4, 5, 6, 0];
export const LANGUAGES = [{ id: "si", label: "සිංහල" }, { id: "en", label: "English" }];

export const SINHALA_WEEKDAYS_FULL = ["ඉරිදා","සඳුදා","අඟහරුවාදා","බදාදා","බ්‍රහස්පතින්දා","සිකුරාදා","සෙනසුරාදා"];
export const ENGLISH_WEEKDAYS_FULL = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
export const SINHALA_WEEKDAYS_SHORT = ["ඉරි","සඳු","අඟ","බදා","බ්‍රහ","සිකු","සෙන"];
export const ENGLISH_WEEKDAYS_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
export const SINHALA_MONTHS = ["ජනවාරි","පෙබරවාරි","මාර්තු","අප්‍රේල්","මැයි","ජූනි","ජූලි","අගෝස්තු","සැප්තැම්බර්","ඔක්තෝබර්","නොවැම්බර්","දෙසැම්බර්"];
export const ENGLISH_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const SINHALA_COUNTS = ["බින්දුවක්","එකක්","දෙකක්","තුනක්","හතරක්","පහක්","හයක්","හතක්","අටක්","නවයක්","දහයක්"];
export function dayCountLabel(count:number, lang:AppLanguage="si"):string{ if(lang==="en") return count===1? "1 Day" : `${count} Days`; if(count<=0) return "දින 0ක්"; if(count===1) return "දිනක්"; if(count===2) return "දින දෙකක්"; if(count<=10) return `දින ${SINHALA_COUNTS[count]}`; return `දින ${count}ක්`; }
export function itemCountLabel(count:number, unit="ක්", lang:AppLanguage="si"):string{ if(lang==="en") return `${count}`; if(count===0) return `0 ${unit}`.trim(); if(count===1) return `එකක්`; if(count===2) return `දෙකක්`; if(count<=10) return SINHALA_COUNTS[count]; return `${count}${unit}`; }
export function sinhalaWeekday(dayIndex:number, lang:AppLanguage="si"):string{ const w=lang==="si"?SINHALA_WEEKDAYS_FULL:ENGLISH_WEEKDAYS_FULL; return w[((dayIndex%7)+7)%7]; }
export function sinhalaWeekdayShort(dayIndex:number, lang:AppLanguage="si"):string{ const w=lang==="si"?SINHALA_WEEKDAYS_SHORT:ENGLISH_WEEKDAYS_SHORT; return w[((dayIndex%7)+7)%7]; }
export function formatSinhalaFullDate(date:Date, lang:AppLanguage="si"):string{ const months=lang==="si"?SINHALA_MONTHS:ENGLISH_MONTHS; if(lang==="en") return `${ENGLISH_WEEKDAYS_FULL[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()}`; return `${SINHALA_MONTHS[date.getMonth()]} ${date.getDate()}, ${sinhalaWeekday(date.getDay(),"si")}`; }
export function formatSinhalaShortDate(date:Date, lang:AppLanguage="si"):string{ const months=lang==="si"?SINHALA_MONTHS:ENGLISH_MONTHS; return `${months[date.getMonth()]} ${date.getDate()}`; }
export function formatSinhalaWeekday(date:Date, lang:AppLanguage="si"):string{ return sinhalaWeekday(date.getDay(), lang); }
export function greetingFor(date:Date, lang:AppLanguage="si"):string{ const h=date.getHours(); if(lang==="en"){ if(h<12) return "Good morning"; if(h<17) return "Good afternoon"; return "Good evening"; } if(h<5) return "සුබ රාත්‍රියක්"; if(h<12) return "සුබ උදෑසනක්"; if(h<17) return "සුබ දහවලක්"; if(h<20) return "සුබ සැන්දෑවක්"; return "සුබ රාත්‍රියක්"; }
export const MOTIVATION_NO_HABITS=["පළමු පුරුද්ද එක් කරලා ඔබේ ගමන පටන් ගන්න."];
export const MOTIVATION_PENDING=["කුඩා පියවරක් වුණත්, එය ඉදිරියට යාමක්.","අද කරන දෙයක්, හෙට ඔබේ පුරුද්දක් වෙනවා.","ස්ථිර බව තමයි වැදගත්.","අද දවස සාර්ථක කරගමු.","අඛණ්ඩතාවය තමයි සැබෑ ජයග්‍රහණය.","ඔබේ ගමන ඔබේම වේගයෙන් ඉදිරියට ගෙන යන්න."];
export const MOTIVATION_DONE=["සුබ පැතුම්! අද දවස සම්පූර්ණයි.","නියමයි! හෙටත් මේ වගේම කරමු.","ඔබ අද දවස දිනුවා!","ස්ට්‍රීක් එක ලස්සනට තියාගමු."];
export function pickMessage(pool:string[], seed:string):string{ if(pool.length===0) return ""; let h=0; for(let i=0;i<seed.length;i++) h=(h*31+seed.charCodeAt(i))%100000; return pool[h%pool.length]; }

export const HABIT_CATEGORIES: { id: CategoryId; label: string; icon: string; color: string }[] = [
  { id:"health", label:"සෞඛ්‍යය", icon:"heart", color:"rose" },
  { id:"education", label:"අධ්‍යාපනය", icon:"book", color:"ocean" },
  { id:"exercise", label:"ව්‍යායාම", icon:"dumbbell", color:"mint" },
  { id:"personal", label:"පෞද්ගලික", icon:"sparkles", color:"violet" },
  { id:"work", label:"වැඩකටයුතු", icon:"briefcase", color:"amber" },
  { id:"mind", label:"මානසික සුවය", icon:"brain", color:"lavender" },
  { id:"other", label:"වෙනත්", icon:"dots", color:"stone" },
];
export function categoryLabel(id:string, lang:AppLanguage="si"):string{ const c=HABIT_CATEGORIES.find(x=>x.id===id); if(!c) return lang==="si"?"වෙනත්":"Other"; if(lang==="en") return id.charAt(0).toUpperCase()+id.slice(1); return c.label; }

export const COLOR_LIBRARY: HabitColor[] = [
  { id:"mint", label:"කොළ", base:"#22D3A6", soft:"rgba(34,211,166,0.16)", ring:"rgba(34,211,166,0.42)" },
  { id:"ocean", label:"නිල්", base:"#38BDF8", soft:"rgba(56,189,248,0.16)", ring:"rgba(56,189,248,0.42)" },
  { id:"violet", label:"දම්", base:"#8B7CF8", soft:"rgba(139,124,248,0.16)", ring:"rgba(139,124,248,0.42)" },
  { id:"rose", label:"රතු", base:"#FB7185", soft:"rgba(251,113,133,0.16)", ring:"rgba(251,113,133,0.42)" },
  { id:"amber", label:"රන්", base:"#F5B544", soft:"rgba(245,181,68,0.16)", ring:"rgba(245,181,68,0.42)" },
  { id:"coral", label:"දොඹ", base:"#FF8A5B", soft:"rgba(255,138,91,0.16)", ring:"rgba(255,138,91,0.42)" },
  { id:"lavender", label:"සුදු දම්", base:"#C4B5FD", soft:"rgba(196,181,253,0.16)", ring:"rgba(196,181,253,0.42)" },
  { id:"stone", label:"අළු", base:"#A8B3C1", soft:"rgba(168,179,193,0.16)", ring:"rgba(168,179,193,0.42)" },
];
export function habitColor(id:string): HabitColor{ return COLOR_LIBRARY.find(c=>c.id===id) ?? COLOR_LIBRARY[0]; }

export const ICON_LIBRARY: HabitIconDef[] = [
  {id:"flame",label:"ගිනිදැල්ල"},{id:"water",label:"ජලය"},{id:"walk",label:"ඇවිදීම"},{id:"run",label:"දිවීම"},{id:"dumbbell",label:"ව්‍යායාම"},{id:"yoga",label:"යෝග"},{id:"book",label:"පොත"},{id:"study",label:"පාඩම්"},{id:"pen",label:"ලිවීම"},{id:"brain",label:"මනස"},{id:"meditate",label:"භාවනා"},{id:"sleep",label:"නින්ද"},{id:"sunrise",label:"උදේ"},{id:"sun",label:"හිරු"},{id:"pill",label:"ඖෂධ"},{id:"food",label:"ආහාර"},{id:"fruit",label:"පලතුරු"},{id:"coffee",label:"කෝපි"},{id:"music",label:"සංගීතය"},{id:"leaf",label:"ශාක"},{id:"money",label:"මුදල්"},{id:"work",label:"රැකියාව"},{id:"phone",label:"දුරකථනය"},{id:"heart",label:"හදවත"},{id:"people",label:"පවුල"},{id:"timer",label:"කාලය"},{id:"sparkles",label:"සුන්දරත්වය"},{id:"dots",label:"වෙනත්"},
];
export function iconLabel(id:string, lang:AppLanguage="si"):string{ const ic=ICON_LIBRARY.find(i=>i.id===id); if(!ic) return lang==="si"?"වෙනත්":"Other"; if(lang==="en") return id; return ic.label; }

export const ACHIEVEMENTS: AchievementDef[] = [
  { id:"first_habit", title:"පළමු පියවර", description:"පළමු පුරුද්ද එක් කළා", icon:"sparkles", color:"violet" },
  { id:"first_done", title:"ආරම්භය", description:"පළමු පුරුද්ද සම්පූර්ණ කළා", icon:"flame", color:"mint" },
  { id:"streak_3", title:"දින 3", description:"දින 3ක් දිගටම කළා", icon:"flame", color:"amber" },
  { id:"streak_7", title:"සතියක්", description:"දින 7ක් දිගටම කළා", icon:"flame", color:"coral" },
  { id:"streak_14", title:"දින 14", description:"දින 14ක් දිගටම කළා", icon:"flame", color:"rose" },
  { id:"streak_30", title:"මාසයක්", description:"දින 30ක් දිගටම කළා", icon:"flame", color:"violet" },
  { id:"streak_100", title:"දින 100", description:"දින 100ක් දිගටම කළා", icon:"flame", color:"amber" },
  { id:"perfect_week", title:"පරිපූර්ණ සතිය", description:"මුළු සතියම සම්පූර්ණයි", icon:"sparkles", color:"ocean" },
  { id:"total_50", title:"50 වාර", description:"පුරුදු 50ක් සම්පූර්ණයි", icon:"heart", color:"rose" },
  { id:"variety_5", title:"පුරුදු 5", description:"පුරුදු 5ක් එකට", icon:"people", color:"lavender" },
];

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  { title:"STREAKLY වෙත සාදරයෙන් පිළිගනිමු", body:"හොඳ පුරුදු ලස්සනට ගොඩනගන්න අපි ඔබට උදව් කරනවා.", icon:"flame", color:"mint" },
  { title:"පුංචි පියවරක ලොකු වෙනස", body:"සෑම දිනකම පුංචි දෙයක් කිරීමෙන් ලොකු වෙනසක් කරන්න පුළුවන්.", icon:"sparkles", color:"violet" },
  { title:"ඔබේ දියුණුව බලන්න", body:"ප්‍රගතිය ලස්සන දත්ත මගින් පෙන්වනවා.", icon:"heart", color:"rose" },
];

export const getDictionary = (lang: AppLanguage) => dictionary[lang] as any;
export const UI = dictionary.si as any;
