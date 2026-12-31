import {
  addDays,
  diffInCalendarDays,
  getTodayDate,
  isLeapYear,
  parseLocalDate,
} from './ageCalc';

export const BANGLA_MONTH_OPTIONS = [
  { index: 0, bn: 'বৈশাখ', en: 'Boishakh' },
  { index: 1, bn: 'জ্যৈষ্ঠ', en: 'Joishtho' },
  { index: 2, bn: 'আষাঢ়', en: 'Ashar' },
  { index: 3, bn: 'শ্রাবণ', en: 'Srabon' },
  { index: 4, bn: 'ভাদ্র', en: 'Bhadro' },
  { index: 5, bn: 'আশ্বিন', en: 'Ashwin' },
  { index: 6, bn: 'কার্তিক', en: 'Kartik' },
  { index: 7, bn: 'অগ্রহায়ণ', en: 'Agrahayan' },
  { index: 8, bn: 'পৌষ', en: 'Poush' },
  { index: 9, bn: 'মাঘ', en: 'Magh' },
  { index: 10, bn: 'ফাল্গুন', en: 'Falgun' },
  { index: 11, bn: 'চৈত্র', en: 'Chaitra' },
];

export const HIJRI_MONTHS = [
  { bn: 'মুহররম', en: 'Muharram' },
  { bn: 'সফর', en: 'Safar' },
  { bn: 'রবিউল আউয়াল', en: 'Rabi al-Awwal' },
  { bn: 'রবিউস সানি', en: 'Rabi al-Thani' },
  { bn: 'জমাদিউল আউয়াল', en: 'Jumada al-Awwal' },
  { bn: 'জমাদিউস সানি', en: 'Jumada al-Thani' },
  { bn: 'রজব', en: 'Rajab' },
  { bn: 'শাবান', en: 'Shaban' },
  { bn: 'রমজান', en: 'Ramadan' },
  { bn: 'শাওয়াল', en: 'Shawwal' },
  { bn: 'জিলকদ', en: 'Dhu al-Qadah' },
  { bn: 'জিলহজ', en: 'Dhu al-Hijjah' },
];

export function getBanglaMonthLength(bYear: number, monthIndex: number): number {
  const startGregYear = bYear + 593;
  if (monthIndex >= 0 && monthIndex <= 5) return 31;
  if (monthIndex === 10) return isLeapYear(startGregYear + 1) ? 30 : 29;
  return 30;
}

/**
 * Exact inverse of revised Bangladesh Bangla Calendar (Bangla Academy 2019).
 */
export function banglaToGregorian(
  bYear: number,
  monthIndex: number,
  day: number
): Date | null {
  if (
    !Number.isFinite(bYear) ||
    bYear < 1207 ||
    bYear > 1550 ||
    monthIndex < 0 ||
    monthIndex > 11
  ) {
    return null;
  }
  const maxDay = getBanglaMonthLength(bYear, monthIndex);
  const safeDay = Math.min(Math.max(1, Math.floor(day)), maxDay);

  const startGregYear = bYear + 593;
  let offset = safeDay - 1;
  for (let i = 0; i < monthIndex; i++) {
    offset += getBanglaMonthLength(bYear, i);
  }
  return addDays(new Date(startGregYear, 3, 14), offset);
}

export interface HijriDate {
  day: number;
  monthIndex: number; // 0-11
  year: number;
  monthNameBn: string;
  monthNameEn: string;
}

/**
 * Approximate Hijri date using Intl Umm al-Qura calendar (with tabular fallback).
 * Moon sighting in Bangladesh may differ by ±1 day.
 */
export function gregorianToHijriApprox(date: Date): HijriDate {
  // Prefer islamic-umalqura, fall back to islamic-civil, then arithmetic Kuweit fallback
  const calendars = ['islamic-umalqura', 'islamic-civil', 'islamic'];
  for (const cal of calendars) {
    try {
      const fmt = new Intl.DateTimeFormat(`en-u-ca-${cal}`, {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      });
      const parts = fmt.formatToParts(date);
      const dayVal = Number(parts.find((p) => p.type === 'day')?.value);
      const monthVal = Number(parts.find((p) => p.type === 'month')?.value);
      const yearVal = Number(parts.find((p) => p.type === 'year')?.value);
      if (
        Number.isFinite(dayVal) &&
        Number.isFinite(monthVal) &&
        Number.isFinite(yearVal) &&
        monthVal >= 1 &&
        monthVal <= 12
      ) {
        const idx = monthVal - 1;
        return {
          day: dayVal,
          monthIndex: idx,
          year: yearVal,
          monthNameBn: HIJRI_MONTHS[idx].bn,
          monthNameEn: HIJRI_MONTHS[idx].en,
        };
      }
    } catch {
      // Try next calendar identifier
    }
  }

  // Pure tabular Islamic calendar fallback (Julian Day algorithm)
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const jd =
    Math.floor((1461 * (y + 4800 + Math.floor((m - 14) / 12))) / 4) +
    Math.floor((367 * (m - 2 - 12 * Math.floor((m - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((y + 4900 + Math.floor((m - 14) / 12)) / 100)) / 4) +
    d -
    32075;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hm = Math.floor((24 * l) / 709);
  const hd = l - Math.floor((709 * hm) / 24);
  const hy = 30 * n + j - 30;
  const idx = Math.min(11, Math.max(0, hm - 1));
  return {
    day: hd,
    monthIndex: idx,
    year: hy,
    monthNameBn: HIJRI_MONTHS[idx].bn,
    monthNameEn: HIJRI_MONTHS[idx].en,
  };
}

export interface PregnancyEDDResult {
  edd: Date;
  gestationalDays: number;
  weeks: number;
  days: number;
  remainingDays: number;
  trimester: 1 | 2 | 3;
  progressPercent: number;
  isPastDue: boolean;
  isBeforeLMP: boolean;
  milestones: Array<{
    week: number;
    labelBn: string;
    labelEn: string;
    date: Date;
    reached: boolean;
  }>;
}

/**
 * Estimates delivery date via Naegele's Rule adjusted by average cycle length (21–35 days).
 */
export function calcPregnancyEDD(
  lmpStr: string,
  cycleDays: number,
  todayStr?: string
): PregnancyEDDResult | null {
  const lmp = parseLocalDate(lmpStr);
  const today = todayStr ? parseLocalDate(todayStr) : getTodayDate();
  if (!lmp || !today) return null;

  const safeCycle = Math.min(35, Math.max(21, Math.round(cycleDays || 28)));
  const totalGestation = 280 + (safeCycle - 28);
  const edd = addDays(lmp, totalGestation);
  const elapsed = diffInCalendarDays(lmp, today);
  const isBeforeLMP = elapsed < 0;
  const clampedElapsed = Math.max(0, elapsed);
  const remainingRaw = diffInCalendarDays(today, edd);
  const weeks = Math.floor(clampedElapsed / 7);
  const days = clampedElapsed % 7;

  const trimester: 1 | 2 | 3 = weeks < 13 ? 1 : weeks < 27 ? 2 : 3;
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round((clampedElapsed / totalGestation) * 100))
  );

  const milestoneDefs = [
    { week: 12, labelBn: '১২ সপ্তাহ (প্রথম ট্রাইমেস্টার শেষ)', labelEn: '12 Weeks (End of 1st Trimester)' },
    { week: 20, labelBn: '২০ সপ্তাহ (মাঝামাঝি ধাপ)', labelEn: '20 Weeks (Halfway Milestone)' },
    { week: 28, labelBn: '২৮ সপ্তাহ (তৃতীয় ট্রাইমেস্টার শুরু)', labelEn: '28 Weeks (3rd Trimester Starts)' },
    { week: 37, labelBn: '৩৭ সপ্তাহ (পূর্ণ মেয়াদ শুরু)', labelEn: '37 Weeks (Early Term)' },
  ];

  return {
    edd,
    gestationalDays: clampedElapsed,
    weeks,
    days,
    remainingDays: Math.abs(remainingRaw),
    trimester,
    progressPercent,
    isPastDue: remainingRaw < 0,
    isBeforeLMP,
    milestones: milestoneDefs.map((m) => ({
      ...m,
      date: addDays(lmp, m.week * 7 + (safeCycle - 28)),
      reached: clampedElapsed >= m.week * 7 + (safeCycle - 28),
    })),
  };
}

export interface WorldClockCity {
  id: string;
  timeZone: string;
  nameBn: string;
  nameEn: string;
  isHome?: boolean;
}

export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export const WORLD_TIME_CITIES: WorldClockCity[] = [
  { id: 'lon', timeZone: 'Europe/London', nameBn: 'লন্ডন, যুক্তরাজ্য', nameEn: 'London, UK' },
  { id: 'par', timeZone: 'Europe/Paris', nameBn: 'প্যারিস, ফ্রান্স', nameEn: 'Paris, France' },
  { id: 'nyc', timeZone: 'America/New_York', nameBn: 'নিউ ইয়র্ক, যুক্তরাষ্ট্র', nameEn: 'New York, USA' },
  { id: 'tor', timeZone: 'America/Toronto', nameBn: 'টরন্টো, কানাডা', nameEn: 'Toronto, Canada' },
  { id: 'lax', timeZone: 'America/Los_Angeles', nameBn: 'লস অ্যাঞ্জেলেস, যুক্তরাষ্ট্র', nameEn: 'Los Angeles, USA' },
  { id: 'dxb', timeZone: 'Asia/Dubai', nameBn: 'দুবাই, আমিরাত', nameEn: 'Dubai, UAE' },
  { id: 'ruh', timeZone: 'Asia/Riyadh', nameBn: 'রিয়াদ, সৌদি আরব', nameEn: 'Riyadh, Saudi Arabia' },
  { id: 'del', timeZone: 'Asia/Kolkata', nameBn: 'নয়াদিল্লি, ভারত', nameEn: 'New Delhi, India' },
  { id: 'dac', timeZone: 'Asia/Dhaka', nameBn: 'ঢাকা, বাংলাদেশ', nameEn: 'Dhaka, Bangladesh' },
  { id: 'kul', timeZone: 'Asia/Kuala_Lumpur', nameBn: 'কুয়ালালামপুর, মালয়েশিয়া', nameEn: 'Kuala Lumpur, Malaysia' },
  { id: 'sgp', timeZone: 'Asia/Singapore', nameBn: 'সিঙ্গাপুর', nameEn: 'Singapore' },
  { id: 'tyo', timeZone: 'Asia/Tokyo', nameBn: 'টোকিও, জাপান', nameEn: 'Tokyo, Japan' },
  { id: 'syd', timeZone: 'Australia/Sydney', nameBn: 'সিডনি, অস্ট্রেলিয়া', nameEn: 'Sydney, Australia' },
];

export function getTimeZoneOffsetMinutes(date: Date, timeZone: string): number {
  const tzDate = new Date(date.toLocaleString('en-US', { timeZone }));
  const utcDate = new Date(date.toLocaleString('en-US', { timeZone: 'UTC' }));
  return Math.round((tzDate.getTime() - utcDate.getTime()) / 60000);
}
