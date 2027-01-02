import { Lang, SavedBirthday, VisaTrip, YMD } from '../types';
import {
  calculateAge,
  daysInMonth,
  getTodayDate,
  parseLocalDate,
  toDateInputValue,
} from './ageCalc';
import { toLocalDigits } from './i18n';

/* -------------------------------------------------------------------------- */
/* 1. Life Milestones Timeline                                                */
/* -------------------------------------------------------------------------- */
export interface ExtendedMilestone {
  id: string;
  category: 'days' | 'hours' | 'seconds' | 'years';
  titleBn: string;
  titleEn: string;
  date: Date;
  dateStr: string;
  daysFromToday: number;
  isReached: boolean;
  progressPercent: number;
}

function addDays(base: Date, days: number): Date {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
}

function diffDays(a: Date, b: Date): number {
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86_400_000);
}

export function buildLifeMilestones(dobStr: string, todayStr: string): ExtendedMilestone[] {
  const dob = parseLocalDate(dobStr);
  const today = parseLocalDate(todayStr) || getTodayDate();
  if (!dob || dob > today) return [];

  const elapsed = Math.max(0, diffDays(dob, today));

  const specs: Array<{
    id: string;
    category: ExtendedMilestone['category'];
    titleBn: string;
    titleEn: string;
    targetDate: Date;
  }> = [
    { id: 'd-1000', category: 'days', titleBn: '১,০০০ দিন পূর্ণ', titleEn: '1,000 Days Alive', targetDate: addDays(dob, 1000) },
    { id: 'd-5000', category: 'days', titleBn: '৫,০০০ দিন পূর্ণ', titleEn: '5,000 Days Alive', targetDate: addDays(dob, 5000) },
    { id: 'h-100k', category: 'hours', titleBn: '১,০০,০০০ ঘণ্টা', titleEn: '100,000 Hours', targetDate: addDays(dob, Math.round(100_000 / 24)) },
    { id: 'y-18', category: 'years', titleBn: '১৮ বছর (প্রাপ্তবয়স্ক)', titleEn: '18th Birthday (Adulthood)', targetDate: new Date(dob.getFullYear() + 18, dob.getMonth(), Math.min(dob.getDate(), daysInMonth(dob.getFullYear() + 18, dob.getMonth()))) },
    { id: 's-500m', category: 'seconds', titleBn: '৫০ কোটি সেকেন্ড', titleEn: '500 Million Seconds', targetDate: addDays(dob, Math.round(500_000_000 / 86400)) },
    { id: 'y-25', category: 'years', titleBn: '২৫ বছর (রজত জয়ন্তী)', titleEn: 'Silver Jubilee (25 Years)', targetDate: new Date(dob.getFullYear() + 25, dob.getMonth(), Math.min(dob.getDate(), daysInMonth(dob.getFullYear() + 25, dob.getMonth()))) },
    { id: 'd-10000', category: 'days', titleBn: '১০,০০০ দিন পূর্ণ', titleEn: '10,000 Days Alive', targetDate: addDays(dob, 10000) },
    { id: 'h-250k', category: 'hours', titleBn: '২,৫০,০০০ ঘণ্টা', titleEn: '250,000 Hours', targetDate: addDays(dob, Math.round(250_000 / 24)) },
    { id: 's-1b', category: 'seconds', titleBn: '১ বিলিয়ন সেকেন্ড', titleEn: '1 Billion Seconds', targetDate: addDays(dob, Math.round(1_000_000_000 / 86400)) },
    { id: 'd-15000', category: 'days', titleBn: '১৫,০০০ দিন পূর্ণ', titleEn: '15,000 Days Alive', targetDate: addDays(dob, 15000) },
    { id: 'y-50', category: 'years', titleBn: '৫০ বছর (সুবর্ণ জয়ন্তী)', titleEn: 'Golden Jubilee (50 Years)', targetDate: new Date(dob.getFullYear() + 50, dob.getMonth(), Math.min(dob.getDate(), daysInMonth(dob.getFullYear() + 50, dob.getMonth()))) },
    { id: 'd-20000', category: 'days', titleBn: '২০,০০০ দিন পূর্ণ', titleEn: '20,000 Days Alive', targetDate: addDays(dob, 20000) },
    { id: 'h-500k', category: 'hours', titleBn: '৫,০০,০০০ ঘণ্টা', titleEn: '500,000 Hours', targetDate: addDays(dob, Math.round(500_000 / 24)) },
    { id: 'y-60', category: 'years', titleBn: '৬০ বছর (হীরক জয়ন্তী)', titleEn: 'Diamond Jubilee (60 Years)', targetDate: new Date(dob.getFullYear() + 60, dob.getMonth(), Math.min(dob.getDate(), daysInMonth(dob.getFullYear() + 60, dob.getMonth()))) },
    { id: 's-2b', category: 'seconds', titleBn: '২ বিলিয়ন সেকেন্ড', titleEn: '2 Billion Seconds', targetDate: addDays(dob, Math.round(2_000_000_000 / 86400)) },
    { id: 'd-25000', category: 'days', titleBn: '২৫,০০০ দিন পূর্ণ', titleEn: '25,000 Days Alive', targetDate: addDays(dob, 25000) },
    { id: 'd-30000', category: 'days', titleBn: '৩০,০০০ দিন পূর্ণ', titleEn: '30,000 Days Alive', targetDate: addDays(dob, 30000) },
  ];

  return specs
    .map((s) => {
      const totalSpan = Math.max(1, diffDays(dob, s.targetDate));
      const remaining = diffDays(today, s.targetDate);
      const pct = Math.min(100, Math.max(0, Math.round((elapsed / totalSpan) * 1000) / 10));
      return {
        id: s.id,
        category: s.category,
        titleBn: s.titleBn,
        titleEn: s.titleEn,
        date: s.targetDate,
        dateStr: toDateInputValue(s.targetDate),
        daysFromToday: remaining,
        isReached: remaining <= 0,
        progressPercent: pct,
      };
    })
    .sort((a, b) => a.date.getTime() - b.date.getTime());
}

/* -------------------------------------------------------------------------- */
/* 2. Family Age Tree / Comparison                                            */
/* -------------------------------------------------------------------------- */
export interface FamilyMemberStat {
  id: string;
  name: string;
  dob: string;
  ymd: YMD;
  totalDays: number;
  nextBirthdayDays: number;
  relativePercent: number;
  gapToNextYounger?: YMD;
}

export interface FamilySummary {
  members: FamilyMemberStat[];
  totalYears: number;
  averageYears: number;
  oldest: FamilyMemberStat | null;
  youngest: FamilyMemberStat | null;
  nextCelebration: FamilyMemberStat | null;
}

function diffYMDBetween(olderStr: string, youngerStr: string): YMD {
  const res = calculateAge(olderStr, youngerStr);
  return res?.isValid ? res.ymd : { years: 0, months: 0, days: 0 };
}

export function calcFamilyAgeStats(
  entries: Array<{ id: string; name: string; dob: string }>,
  todayStr: string
): FamilySummary {
  const valid: FamilyMemberStat[] = [];
  for (const e of entries) {
    const age = calculateAge(e.dob, todayStr);
    if (!age?.isValid) continue;
    valid.push({
      id: e.id,
      name: e.name,
      dob: e.dob,
      ymd: age.ymd,
      totalDays: age.totalDays,
      nextBirthdayDays: age.nextBirthday.daysRemaining,
      relativePercent: 100,
    });
  }

  valid.sort((a, b) => b.totalDays - a.totalDays);
  const maxDays = Math.max(1, valid[0]?.totalDays ?? 1);

  for (let i = 0; i < valid.length; i++) {
    valid[i].relativePercent = Math.max(8, Math.round((valid[i].totalDays / maxDays) * 100));
    if (i < valid.length - 1) {
      valid[i].gapToNextYounger = diffYMDBetween(valid[i].dob, valid[i + 1].dob);
    }
  }

  const totalDaysSum = valid.reduce((acc, m) => acc + m.totalDays, 0);
  const totalYears = Math.round((totalDaysSum / 365.2425) * 10) / 10;
  const averageYears = valid.length
    ? Math.round((totalDaysSum / valid.length / 365.2425) * 10) / 10
    : 0;

  const nextCelebration = valid.length
    ? [...valid].sort((a, b) => a.nextBirthdayDays - b.nextBirthdayDays)[0]
    : null;

  return {
    members: valid,
    totalYears,
    averageYears,
    oldest: valid[0] ?? null,
    youngest: valid[valid.length - 1] ?? null,
    nextCelebration,
  };
}

export function buildFamilyEntriesFromSaved(
  birthdays: SavedBirthday[],
  userProfile: { name: string; dob: string } | null,
  includeProfile: boolean
): Array<{ id: string; name: string; dob: string }> {
  const list: Array<{ id: string; name: string; dob: string }> = [];
  if (includeProfile && userProfile?.dob) {
    list.push({ id: '__profile__', name: userProfile.name, dob: userProfile.dob });
  }
  for (const b of birthdays) {
    if ((b.eventType || 'birthday') === 'birthday' || b.eventType === 'baby') {
      list.push({ id: b.id, name: b.name, dob: b.dob });
    }
  }
  return list;
}

/* -------------------------------------------------------------------------- */
/* 3. Baby Age & WHO Developmental Milestone / Immunization Reference         */
/* -------------------------------------------------------------------------- */
export interface BabyChecklistItem {
  id: string;
  stageBn: string;
  stageEn: string;
  dueWeeks: number;
  labelBn: string;
  labelEn: string;
  kind: 'milestone' | 'vaccine';
}

export const BABY_CHECKLIST_ITEMS: BabyChecklistItem[] = [
  { id: 'ms-2m-smile', stageBn: '২ মাস', stageEn: '2 Months', dueWeeks: 8, kind: 'milestone', labelBn: 'মানুষের মুখ দেখে হাসে (Social Smile)', labelEn: 'Smiles back at people' },
  { id: 'ms-2m-head', stageBn: '২ মাস', stageEn: '2 Months', dueWeeks: 8, kind: 'milestone', labelBn: 'উপুড় হলে মাথা তুলতে চেষ্টা করে', labelEn: 'Holds head up during tummy time' },
  { id: 'ms-4m-babble', stageBn: '৪ মাস', stageEn: '4 Months', dueWeeks: 17, kind: 'milestone', labelBn: 'কথা বললে আওয়াজ করে সাড়া দেয়', labelEn: 'Coos and turns toward sounds' },
  { id: 'ms-6m-roll', stageBn: '৬ মাস', stageEn: '6 Months', dueWeeks: 26, kind: 'milestone', labelBn: 'উপুড় থেকে চিৎ ও চিৎ থেকে উপুড় হতে পারে', labelEn: 'Rolls over in both directions' },
  { id: 'ms-9m-sit', stageBn: '৯ মাস', stageEn: '9 Months', dueWeeks: 39, kind: 'milestone', labelBn: 'সাহায্য ছাড়া নিজে নিজে বসতে পারে', labelEn: 'Sits without support' },
  { id: 'ms-12m-stand', stageBn: '১২ মাস', stageEn: '12 Months', dueWeeks: 52, kind: 'milestone', labelBn: 'ধরে দাঁড়াতে বা প্রথম পদক্ষেপ নিতে পারে', labelEn: 'Pulls up to stand / first words' },
  { id: 'ms-18m-walk', stageBn: '১৮ মাস', stageEn: '18 Months', dueWeeks: 78, kind: 'milestone', labelBn: 'স্বাধীনভাবে হাঁটে ও সহজ শব্দ বলে', labelEn: 'Walks independently & says several words' },
  { id: 'ms-24m-run', stageBn: '২৪ মাস', stageEn: '24 Months', dueWeeks: 104, kind: 'milestone', labelBn: 'দৌড়াতে পারে ও ২ শব্দের বাক্য বলে', labelEn: 'Runs and joins 2-word phrases' },

  { id: 'vx-birth', stageBn: 'জন্মের পর', stageEn: 'At Birth', dueWeeks: 0, kind: 'vaccine', labelBn: 'BCG, OPV-0 / জন্মকালীন হেপাটাইটিস-বি (স্থানীয় সূচি অনুযায়ী)', labelEn: 'BCG, OPV-0 / Birth HepB (per local schedule)' },
  { id: 'vx-6w', stageBn: '৬ সপ্তাহ', stageEn: '6 Weeks', dueWeeks: 6, kind: 'vaccine', labelBn: 'পেন্টাভ্যালেন্ট-১, পিসিভি-১, ওপিভি-১, রোটা-১', labelEn: 'DTP/Pentavalent 1, PCV 1, OPV 1, Rotavirus 1' },
  { id: 'vx-10w', stageBn: '১০ সপ্তাহ', stageEn: '10 Weeks', dueWeeks: 10, kind: 'vaccine', labelBn: 'পেন্টাভ্যালেন্ট-২, পিসিভি-২, ওপিভি-২, রোটা-২', labelEn: 'DTP/Pentavalent 2, PCV 2, OPV 2, Rotavirus 2' },
  { id: 'vx-14w', stageBn: '১৪ সপ্তাহ', stageEn: '14 Weeks', dueWeeks: 14, kind: 'vaccine', labelBn: 'পেন্টাভ্যালেন্ট-৩, পিসিভি-৩, আইপিভি/ওপিভি-৩', labelEn: 'DTP/Pentavalent 3, PCV 3, IPV/OPV 3' },
  { id: 'vx-9m', stageBn: '৯ মাস', stageEn: '9 Months', dueWeeks: 39, kind: 'vaccine', labelBn: 'হাম ও রুবেলা (MR-1 / Measles)', labelEn: 'Measles / MR 1st dose' },
  { id: 'vx-15m', stageBn: '১৫ মাস', stageEn: '15 Months', dueWeeks: 65, kind: 'vaccine', labelBn: 'এমএমআর / এমআর-২ বুস্টার', labelEn: 'MMR / MR 2nd dose' },
];

export interface BabyAgeSummary {
  totalDays: number;
  weeks: number;
  daysAfterWeeks: number;
  months: number;
  daysAfterMonths: number;
  nextMonthlyLabel: Date;
}

export function calcBabyAge(dobStr: string, todayStr: string): BabyAgeSummary | null {
  const res = calculateAge(dobStr, todayStr);
  if (!res?.isValid) return null;
  const dob = parseLocalDate(dobStr)!;
  const nextM = res.totalMonths + 1;
  const nextMonthDate = new Date(
    dob.getFullYear(),
    dob.getMonth() + nextM,
    Math.min(dob.getDate(), daysInMonth(dob.getFullYear(), dob.getMonth() + nextM))
  );
  return {
    totalDays: res.totalDays,
    weeks: res.totalWeeks,
    daysAfterWeeks: res.remainingDaysAfterWeeks,
    months: res.totalMonths,
    daysAfterMonths: res.ymd.days,
    nextMonthlyLabel: nextMonthDate,
  };
}

/* -------------------------------------------------------------------------- */
/* 4. Pet Age Converter (AAHA Dog Size-Aware & Feline Formula)                */
/* -------------------------------------------------------------------------- */
export type PetSpecies = 'dog' | 'cat';
export type DogSize = 'small' | 'medium' | 'large' | 'giant';

export interface PetAgeResult {
  petYears: number;
  humanYears: number;
  stageBn: string;
  stageEn: string;
  tipBn: string;
  tipEn: string;
  nextBirthdayDays: number;
}

export function calcPetAge(
  species: PetSpecies,
  dobStr: string,
  dogSize: DogSize,
  todayStr: string
): PetAgeResult | null {
  const age = calculateAge(dobStr, todayStr);
  if (!age?.isValid) return null;
  const years = Math.max(0.05, age.totalDays / 365.2425);

  let human = 0;
  if (species === 'cat') {
    if (years <= 1) human = years * 15;
    else if (years <= 2) human = 15 + (years - 1) * 9;
    else human = 24 + (years - 2) * 4;
  } else {
    // Size-adjusted veterinary curve after year 2
    const yearlyRate: Record<DogSize, number> = {
      small: 4,
      medium: 5,
      large: 6,
      giant: 7.5,
    };
    if (years <= 1) human = years * 15;
    else if (years <= 2) human = 15 + (years - 1) * 9;
    else human = 24 + (years - 2) * yearlyRate[dogSize];
  }

  const roundedHuman = Math.round(human * 10) / 10;

  let stageBn = '';
  let stageEn = '';
  let tipBn = '';
  let tipEn = '';

  if (years < 1) {
    stageBn = species === 'dog' ? 'কুকুরছানা (Puppy)' : 'বিড়ালছানা (Kitten)';
    stageEn = species === 'dog' ? 'Puppy' : 'Kitten';
    tipBn = 'প্রাথমিক টিকা, পুষ্টিকর খাবার ও নিয়মিত খেলাধুলা খুব জরুরি।';
    tipEn = 'Focus on core vaccines, growth nutrition, and gentle socialization.';
  } else if (years < 3) {
    stageBn = 'তরুণ (Junior)';
    stageEn = 'Junior / Young Adult';
    tipBn = 'শক্তি ও চঞ্চলতা সবচেয়ে বেশি থাকে; প্রতিদিন ব্যায়াম ও মানসিক উদ্দীপনা দিন।';
    tipEn = 'Peak energy years; maintain daily exercise and dental care habits.';
  } else if (years < 7) {
    stageBn = 'পূর্ণবয়স্ক (Prime Adult)';
    stageEn = 'Prime Adult';
    tipBn = 'ওজন নিয়ন্ত্রণে রাখুন এবং বছরে অন্তত একবার ভেটেরিনারি চেকআপ করান।';
    tipEn = 'Keep a steady healthy weight with annual wellness checkups.';
  } else if (years < 11) {
    stageBn = 'পরিণত (Mature / Senior)';
    stageEn = 'Mature / Senior';
    tipBn = 'জয়েন্টের যত্ন, সহজপাচ্য খাবার ও বছরে দুবার স্বাস্থ্য পরীক্ষা ভালো।';
    tipEn = 'Consider joint support, easier-to-digest food, and semi-annual vet visits.';
  } else {
    stageBn = 'বয়োজ্যেষ্ঠ (Geriatric)';
    stageEn = 'Senior / Geriatric';
    tipBn = 'আরামদায়ক বিশ্রামের জায়গা, পর্যাপ্ত পানি ও বিশেষ ভালোবাসা নিশ্চিত করুন।';
    tipEn = 'Provide soft bedding, fresh water access, and extra gentle comfort.';
  }

  return {
    petYears: Math.round(years * 10) / 10,
    humanYears: roundedHuman,
    stageBn,
    stageEn,
    tipBn,
    tipEn,
    nextBirthdayDays: age.nextBirthday.daysRemaining,
  };
}

/* -------------------------------------------------------------------------- */
/* 5. Schengen / Visa Rolling-Window Day Counter                              */
/* -------------------------------------------------------------------------- */
export interface SchengenResult {
  daysUsed: number;
  daysRemaining: number;
  isOverstay: boolean;
  windowStartStr: string;
  windowEndStr: string;
  nextFreedDate: Date | null;
  fullAllowanceDate: Date | null;
}

function collectTripDaySet(trips: VisaTrip[]): Set<string> {
  const set = new Set<string>();
  for (const trip of trips) {
    const start = parseLocalDate(trip.entryDate);
    const end = parseLocalDate(trip.exitDate);
    if (!start || !end || end < start) continue;
    const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    let guard = 0;
    while (cursor <= end && guard < 1500) {
      set.add(toDateInputValue(cursor));
      cursor.setDate(cursor.getDate() + 1);
      guard += 1;
    }
  }
  return set;
}

function countUsedInWindow(daySet: Set<string>, asOf: Date, windowDays: number): number {
  let used = 0;
  for (let i = 0; i < windowDays; i++) {
    const d = new Date(asOf.getFullYear(), asOf.getMonth(), asOf.getDate() - i);
    if (daySet.has(toDateInputValue(d))) used += 1;
  }
  return used;
}

export function calcSchengenStay(
  trips: VisaTrip[],
  asOfStr: string,
  maxDays = 90,
  windowDays = 180
): SchengenResult | null {
  const asOf = parseLocalDate(asOfStr);
  if (!asOf) return null;

  const daySet = collectTripDaySet(trips);
  const windowStart = new Date(
    asOf.getFullYear(),
    asOf.getMonth(),
    asOf.getDate() - (windowDays - 1)
  );
  const daysUsed = countUsedInWindow(daySet, asOf, windowDays);
  const daysRemaining = maxDays - daysUsed;

  let nextFreedDate: Date | null = null;
  let fullAllowanceDate: Date | null = null;

  if (daysUsed > 0) {
    for (let offset = 1; offset <= windowDays + 30; offset++) {
      const candidate = new Date(asOf.getFullYear(), asOf.getMonth(), asOf.getDate() + offset);
      const usedThen = countUsedInWindow(daySet, candidate, windowDays);
      if (!nextFreedDate && usedThen < daysUsed) {
        nextFreedDate = candidate;
      }
      if (!fullAllowanceDate && usedThen === 0) {
        fullAllowanceDate = candidate;
        break;
      }
    }
  }

  return {
    daysUsed,
    daysRemaining,
    isOverstay: daysUsed > maxDays,
    windowStartStr: toDateInputValue(windowStart),
    windowEndStr: toDateInputValue(asOf),
    nextFreedDate,
    fullAllowanceDate,
  };
}

/* -------------------------------------------------------------------------- */
/* 6. Global Public Holidays & Working Days Subtraction                       */
/* -------------------------------------------------------------------------- */
export interface HolidayCountry {
  code: string;
  nameBn: string;
  nameEn: string;
  defaultWeekend: string;
  hasLunarNote?: boolean;
}

export const GLOBAL_HOLIDAY_COUNTRIES: HolidayCountry[] = [
  { code: 'NONE', nameBn: 'ছুটি বাদ নয় (শুধু সাপ্তাহিক)', nameEn: 'No Public Holidays (Weekends Only)', defaultWeekend: 'intl' },
  { code: 'BD', nameBn: 'বাংলাদেশ', nameEn: 'Bangladesh', defaultWeekend: 'friSat', hasLunarNote: true },
  { code: 'IN', nameBn: 'ভারত', nameEn: 'India', defaultWeekend: 'intl', hasLunarNote: true },
  { code: 'PK', nameBn: 'পাকিস্তান', nameEn: 'Pakistan', defaultWeekend: 'intl', hasLunarNote: true },
  { code: 'US', nameBn: 'যুক্তরাষ্ট্র (USA)', nameEn: 'United States', defaultWeekend: 'intl' },
  { code: 'GB', nameBn: 'যুক্তরাজ্য (UK)', nameEn: 'United Kingdom', defaultWeekend: 'intl' },
  { code: 'CA', nameBn: 'কানাডা', nameEn: 'Canada', defaultWeekend: 'intl' },
  { code: 'AU', nameBn: 'অস্ট্রেলিয়া', nameEn: 'Australia', defaultWeekend: 'intl' },
  { code: 'DE', nameBn: 'জার্মানি', nameEn: 'Germany', defaultWeekend: 'intl' },
  { code: 'FR', nameBn: 'ফ্রান্স', nameEn: 'France', defaultWeekend: 'intl' },
  { code: 'JP', nameBn: 'জাপান', nameEn: 'Japan', defaultWeekend: 'intl' },
  { code: 'SG', nameBn: 'সিঙ্গাপুর', nameEn: 'Singapore', defaultWeekend: 'intl', hasLunarNote: true },
  { code: 'MY', nameBn: 'মালয়েশিয়া', nameEn: 'Malaysia', defaultWeekend: 'intl', hasLunarNote: true },
  { code: 'AE', nameBn: 'সংযুক্ত আরব আমিরাত (UAE)', nameEn: 'United Arab Emirates', defaultWeekend: 'intl', hasLunarNote: true },
  { code: 'SA', nameBn: 'সৌদি আরব', nameEn: 'Saudi Arabia', defaultWeekend: 'friSat', hasLunarNote: true },
  { code: 'BR', nameBn: 'ব্রাজিল', nameEn: 'Brazil', defaultWeekend: 'intl' },
];

export interface HolidayItem {
  dateStr: string;
  name: string;
}

function nthWeekdayOfMonth(year: number, monthIndex: number, weekday: number, n: number): Date {
  const first = new Date(year, monthIndex, 1);
  const shift = (weekday - first.getDay() + 7) % 7;
  return new Date(year, monthIndex, 1 + shift + (n - 1) * 7);
}

function lastWeekdayOfMonth(year: number, monthIndex: number, weekday: number): Date {
  const last = new Date(year, monthIndex + 1, 0);
  const back = (last.getDay() - weekday + 7) % 7;
  return new Date(year, monthIndex, last.getDate() - back);
}

function getEasterSunday(year: number): Date {
  const f = Math.floor;
  const G = year % 19;
  const C = f(year / 100);
  const H = (C - f(C / 4) - f((8 * C + 13) / 25) + 19 * G + 15) % 30;
  const I = H - f(H / 28) * (1 - f(29 / (H + 1)) * f((21 - G) / 11));
  const J = (year + f(year / 4) + I + 2 - C + f(C / 4)) % 7;
  const L = I - J;
  const month = 3 + f((L + 40) / 44);
  const day = L + 28 - 31 * f(month / 4);
  return new Date(year, month - 1, day);
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function makeFixed(year: number, m: number, d: number, name: string): HolidayItem {
  return { dateStr: `${year}-${pad2(m)}-${pad2(d)}`, name };
}

function getFixedAndRuleHolidays(countryCode: string, year: number): HolidayItem[] {
  const list: HolidayItem[] = [];
  const easter = getEasterSunday(year);
  const addFromDate = (d: Date, name: string) =>
    list.push({ dateStr: toDateInputValue(d), name });

  switch (countryCode) {
    case 'BD':
      list.push(
        makeFixed(year, 2, 21, 'International Mother Language Day'),
        makeFixed(year, 3, 26, 'Independence Day'),
        makeFixed(year, 4, 14, 'Pohela Boishakh'),
        makeFixed(year, 5, 1, 'May Day'),
        makeFixed(year, 12, 16, 'Victory Day'),
        makeFixed(year, 12, 25, 'Christmas Day')
      );
      break;
    case 'IN':
      list.push(
        makeFixed(year, 1, 26, 'Republic Day'),
        makeFixed(year, 8, 15, 'Independence Day'),
        makeFixed(year, 10, 2, 'Gandhi Jayanti'),
        makeFixed(year, 12, 25, 'Christmas Day'),
        makeFixed(year, 5, 1, 'Labour Day')
      );
      break;
    case 'PK':
      list.push(
        makeFixed(year, 2, 5, 'Kashmir Solidarity Day'),
        makeFixed(year, 3, 23, 'Pakistan Day'),
        makeFixed(year, 5, 1, 'Labour Day'),
        makeFixed(year, 8, 14, 'Independence Day'),
        makeFixed(year, 11, 9, 'Iqbal Day'),
        makeFixed(year, 12, 25, 'Quaid-e-Azam Day')
      );
      break;
    case 'US':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 6, 19, 'Juneteenth'),
        makeFixed(year, 7, 4, 'Independence Day'),
        makeFixed(year, 11, 11, 'Veterans Day'),
        makeFixed(year, 12, 25, 'Christmas Day')
      );
      addFromDate(nthWeekdayOfMonth(year, 0, 1, 3), 'MLK Jr. Day');
      addFromDate(nthWeekdayOfMonth(year, 1, 1, 3), "Presidents' Day");
      addFromDate(lastWeekdayOfMonth(year, 4, 1), 'Memorial Day');
      addFromDate(nthWeekdayOfMonth(year, 8, 1, 1), 'Labor Day');
      addFromDate(nthWeekdayOfMonth(year, 9, 1, 2), 'Columbus Day');
      addFromDate(nthWeekdayOfMonth(year, 10, 4, 4), 'Thanksgiving Day');
      break;
    case 'GB':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 12, 25, 'Christmas Day'),
        makeFixed(year, 12, 26, 'Boxing Day')
      );
      addFromDate(addDays(easter, -2), 'Good Friday');
      addFromDate(addDays(easter, 1), 'Easter Monday');
      addFromDate(nthWeekdayOfMonth(year, 4, 1, 1), 'Early May Bank Holiday');
      addFromDate(lastWeekdayOfMonth(year, 4, 1), 'Spring Bank Holiday');
      addFromDate(lastWeekdayOfMonth(year, 7, 1), 'Summer Bank Holiday');
      break;
    case 'CA':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 7, 1, 'Canada Day'),
        makeFixed(year, 9, 30, 'Truth & Reconciliation Day'),
        makeFixed(year, 11, 11, 'Remembrance Day'),
        makeFixed(year, 12, 25, 'Christmas Day'),
        makeFixed(year, 12, 26, 'Boxing Day')
      );
      addFromDate(addDays(easter, -2), 'Good Friday');
      addFromDate(nthWeekdayOfMonth(year, 8, 1, 1), 'Labour Day');
      addFromDate(nthWeekdayOfMonth(year, 9, 1, 2), 'Thanksgiving');
      break;
    case 'AU':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 1, 26, 'Australia Day'),
        makeFixed(year, 4, 25, 'Anzac Day'),
        makeFixed(year, 12, 25, 'Christmas Day'),
        makeFixed(year, 12, 26, 'Boxing Day')
      );
      addFromDate(addDays(easter, -2), 'Good Friday');
      addFromDate(addDays(easter, 1), 'Easter Monday');
      break;
    case 'DE':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 5, 1, 'Labour Day'),
        makeFixed(year, 10, 3, 'German Unity Day'),
        makeFixed(year, 12, 25, 'Christmas Day'),
        makeFixed(year, 12, 26, 'Second Christmas Day')
      );
      addFromDate(addDays(easter, -2), 'Good Friday');
      addFromDate(addDays(easter, 1), 'Easter Monday');
      addFromDate(addDays(easter, 39), 'Ascension Day');
      addFromDate(addDays(easter, 50), 'Whit Monday');
      break;
    case 'FR':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 5, 1, 'Labour Day'),
        makeFixed(year, 5, 8, 'Victory in Europe Day'),
        makeFixed(year, 7, 14, 'Bastille Day'),
        makeFixed(year, 8, 15, 'Assumption Day'),
        makeFixed(year, 11, 1, "All Saints' Day"),
        makeFixed(year, 11, 11, 'Armistice Day'),
        makeFixed(year, 12, 25, 'Christmas Day')
      );
      addFromDate(addDays(easter, 1), 'Easter Monday');
      addFromDate(addDays(easter, 39), 'Ascension Day');
      addFromDate(addDays(easter, 50), 'Whit Monday');
      break;
    case 'JP':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 2, 11, 'National Foundation Day'),
        makeFixed(year, 2, 23, "Emperor's Birthday"),
        makeFixed(year, 4, 29, 'Showa Day'),
        makeFixed(year, 5, 3, 'Constitution Day'),
        makeFixed(year, 5, 4, 'Greenery Day'),
        makeFixed(year, 5, 5, "Children's Day"),
        makeFixed(year, 8, 11, 'Mountain Day'),
        makeFixed(year, 11, 3, 'Culture Day'),
        makeFixed(year, 11, 23, 'Labour Thanksgiving')
      );
      addFromDate(nthWeekdayOfMonth(year, 0, 1, 2), 'Coming of Age Day');
      addFromDate(nthWeekdayOfMonth(year, 6, 1, 3), 'Marine Day');
      addFromDate(nthWeekdayOfMonth(year, 8, 1, 3), 'Respect for the Aged');
      break;
    case 'SG':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 5, 1, 'Labour Day'),
        makeFixed(year, 8, 9, 'National Day'),
        makeFixed(year, 12, 25, 'Christmas Day')
      );
      addFromDate(addDays(easter, -2), 'Good Friday');
      break;
    case 'MY':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 5, 1, 'Labour Day'),
        makeFixed(year, 8, 31, 'Merdeka Day'),
        makeFixed(year, 9, 16, 'Malaysia Day'),
        makeFixed(year, 12, 25, 'Christmas Day')
      );
      break;
    case 'AE':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 12, 2, 'UAE National Day'),
        makeFixed(year, 12, 3, 'UAE National Day Holiday')
      );
      break;
    case 'SA':
      list.push(
        makeFixed(year, 2, 22, 'Founding Day'),
        makeFixed(year, 9, 23, 'Saudi National Day')
      );
      break;
    case 'BR':
      list.push(
        makeFixed(year, 1, 1, "New Year's Day"),
        makeFixed(year, 4, 21, 'Tiradentes Day'),
        makeFixed(year, 5, 1, 'Labour Day'),
        makeFixed(year, 9, 7, 'Independence Day'),
        makeFixed(year, 10, 12, 'Our Lady of Aparecida'),
        makeFixed(year, 11, 2, "All Souls' Day"),
        makeFixed(year, 11, 15, 'Republic Day'),
        makeFixed(year, 12, 25, 'Christmas Day')
      );
      addFromDate(addDays(easter, -2), 'Good Friday');
      break;
    default:
      break;
  }
  return list;
}

export interface WorkingDaysWithHolidaysResult {
  totalDaysInclusive: number;
  weekendDays: number;
  holidayDaysOnWorkdays: number;
  workingDays: number;
  matchedHolidays: HolidayItem[];
}

export function calcWorkingDaysWithHolidays(
  startStr: string,
  endStr: string,
  weekendDaysList: number[],
  countryCode: string
): WorkingDaysWithHolidaysResult | null {
  const start = parseLocalDate(startStr);
  const end = parseLocalDate(endStr);
  if (!start || !end) return null;

  const from = start <= end ? start : end;
  const to = start <= end ? end : start;

  const holidayMap = new Map<string, string>();
  if (countryCode && countryCode !== 'NONE') {
    for (let y = from.getFullYear(); y <= to.getFullYear(); y++) {
      for (const h of getFixedAndRuleHolidays(countryCode, y)) {
        holidayMap.set(h.dateStr, h.name);
      }
    }
  }

  const weekendSet = new Set(weekendDaysList);
  let totalDaysInclusive = 0;
  let weekendDays = 0;
  let holidayDaysOnWorkdays = 0;
  const matchedHolidays: HolidayItem[] = [];

  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let guard = 0;
  while (cursor <= to && guard < 40000) {
    totalDaysInclusive += 1;
    const ds = toDateInputValue(cursor);
    const isWeekend = weekendSet.has(cursor.getDay());
    const holName = holidayMap.get(ds);
    if (isWeekend) {
      weekendDays += 1;
    } else if (holName) {
      holidayDaysOnWorkdays += 1;
      matchedHolidays.push({ dateStr: ds, name: holName });
    }
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }

  const workingDays = Math.max(
    0,
    totalDaysInclusive - weekendDays - holidayDaysOnWorkdays
  );

  return {
    totalDaysInclusive,
    weekendDays,
    holidayDaysOnWorkdays,
    workingDays,
    matchedHolidays,
  };
}

export function formatShortGap(ymd: YMD, lang: Lang): string {
  const parts: string[] = [];
  if (ymd.years > 0) {
    parts.push(
      lang === 'bn'
        ? `${toLocalDigits(ymd.years, 'bn')} বছর`
        : lang === 'hi'
        ? `${ymd.years} वर्ष`
        : lang === 'es'
        ? `${ymd.years}a`
        : `${ymd.years}y`
    );
  }
  if (ymd.months > 0) {
    parts.push(
      lang === 'bn'
        ? `${toLocalDigits(ymd.months, 'bn')} মাস`
        : lang === 'hi'
        ? `${ymd.months} माह`
        : `${ymd.months}m`
    );
  }
  if (ymd.days > 0 || parts.length === 0) {
    parts.push(
      lang === 'bn'
        ? `${toLocalDigits(ymd.days, 'bn')} দিন`
        : lang === 'hi'
        ? `${ymd.days} दिन`
        : `${ymd.days}d`
    );
  }
  return parts.join(' ');
}
