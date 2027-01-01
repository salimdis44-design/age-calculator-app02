import { Lang } from '../types';
import { addDays, diffInCalendarDays, isLeapYear } from './ageCalc';

/* -------------------------------------------------------------------------- */
/* 1. Biorhythm Calculations                                                  */
/* -------------------------------------------------------------------------- */
export interface BiorhythmPoint {
  dayOffset: number; // -15..+15 relative to target/today
  date: Date;
  physical: number; // -100..100
  emotional: number; // -100..100
  intellectual: number; // -100..100
  average: number;
}

function bioValue(daysAlive: number, period: number): number {
  return Math.round(Math.sin((2 * Math.PI * daysAlive) / period) * 100);
}

export function calcBiorhythmAtDate(dob: Date, targetDate: Date): BiorhythmPoint {
  const days = Math.max(0, diffInCalendarDays(dob, targetDate));
  const physical = bioValue(days, 23);
  const emotional = bioValue(days, 28);
  const intellectual = bioValue(days, 33);
  return {
    dayOffset: 0,
    date: targetDate,
    physical,
    emotional,
    intellectual,
    average: Math.round((physical + emotional + intellectual) / 3),
  };
}

export function buildBiorhythmSeries(
  dob: Date,
  centerDate: Date,
  halfWindow = 14
): BiorhythmPoint[] {
  const points: BiorhythmPoint[] = [];
  for (let offset = -halfWindow; offset <= halfWindow; offset++) {
    const d = addDays(centerDate, offset);
    const pt = calcBiorhythmAtDate(dob, d);
    points.push({ ...pt, dayOffset: offset });
  }
  return points;
}

export function findNextBioPeak(dob: Date, fromDate: Date, period: number): { date: Date; daysAway: number } {
  const baseDays = Math.max(0, diffInCalendarDays(dob, fromDate));
  let bestOffset = 1;
  let bestVal = -999;
  for (let i = 1; i <= period; i++) {
    const val = Math.sin((2 * Math.PI * (baseDays + i)) / period);
    if (val > bestVal) {
      bestVal = val;
      bestOffset = i;
    }
  }
  return { date: addDays(fromDate, bestOffset), daysAway: bestOffset };
}

export function getBioStatusLabel(val: number, lang: Lang): string {
  if (val >= 65) return lang === 'bn' ? 'শীর্ষ শক্তি' : lang === 'hi' ? 'शीर्ष ऊर्जा' : lang === 'es' ? 'Pico' : 'Peak';
  if (val >= 15) return lang === 'bn' ? 'উচ্চ / সক্রিয়' : lang === 'hi' ? 'उच्च / सक्रिय' : lang === 'es' ? 'Alto' : 'High';
  if (val > -15) return lang === 'bn' ? 'সন্ধিক্ষণ (সতর্ক)' : lang === 'hi' ? 'महत्वपूर्ण' : lang === 'es' ? 'Crítico' : 'Critical';
  if (val > -65) return lang === 'bn' ? 'নিম্ন / বিশ্রাম' : lang === 'hi' ? 'कम / विश्राम' : lang === 'es' ? 'Bajo' : 'Low';
  return lang === 'bn' ? 'পুনরুদ্ধার সময়' : lang === 'hi' ? 'पुनर्प्राप्ति' : lang === 'es' ? 'Recarga' : 'Recharge';
}

/* -------------------------------------------------------------------------- */
/* 2. Global Life Expectancy Reference (WHO approximate baseline)             */
/* -------------------------------------------------------------------------- */
export interface CountryExpectancy {
  code: string;
  nameBn: string;
  nameEn: string;
  overall: number;
  male: number;
  female: number;
}

export const LIFE_EXPECTANCY_COUNTRIES: CountryExpectancy[] = [
  { code: 'WORLD', nameBn: 'বিশ্ব গড় (Global Average)', nameEn: 'Global Average', overall: 73.3, male: 70.8, female: 75.9 },
  { code: 'BD', nameBn: 'বাংলাদেশ (Bangladesh)', nameEn: 'Bangladesh', overall: 73.7, male: 72.1, female: 75.4 },
  { code: 'IN', nameBn: 'ভারত (India)', nameEn: 'India', overall: 72.0, male: 70.5, female: 73.6 },
  { code: 'PK', nameBn: 'পাকিস্তান (Pakistan)', nameEn: 'Pakistan', overall: 67.6, male: 65.8, female: 69.5 },
  { code: 'NP', nameBn: 'নেপাল (Nepal)', nameEn: 'Nepal', overall: 70.9, male: 69.0, female: 72.9 },
  { code: 'LK', nameBn: 'শ্রীলঙ্কা (Sri Lanka)', nameEn: 'Sri Lanka', overall: 77.6, male: 74.3, female: 80.7 },
  { code: 'JP', nameBn: 'জাপান (Japan)', nameEn: 'Japan', overall: 84.7, male: 81.7, female: 87.7 },
  { code: 'SG', nameBn: 'সিঙ্গাপুর (Singapore)', nameEn: 'Singapore', overall: 83.7, male: 81.5, female: 86.0 },
  { code: 'KR', nameBn: 'দক্ষিণ কোরিয়া (South Korea)', nameEn: 'South Korea', overall: 83.8, male: 80.7, female: 86.7 },
  { code: 'CH', nameBn: 'সুইজারল্যান্ড (Switzerland)', nameEn: 'Switzerland', overall: 84.0, male: 82.0, female: 85.9 },
  { code: 'AU', nameBn: 'অস্ট্রেলিয়া (Australia)', nameEn: 'Australia', overall: 83.9, male: 81.9, female: 85.8 },
  { code: 'IT', nameBn: 'ইতালি (Italy)', nameEn: 'Italy', overall: 83.7, male: 81.5, female: 85.8 },
  { code: 'ES', nameBn: 'স্পেন (Spain)', nameEn: 'Spain', overall: 83.6, male: 80.9, female: 86.2 },
  { code: 'FR', nameBn: 'ফ্রান্স (France)', nameEn: 'France', overall: 83.3, male: 80.4, female: 86.0 },
  { code: 'SE', nameBn: 'সুইডেন (Sweden)', nameEn: 'Sweden', overall: 83.3, male: 81.6, female: 85.0 },
  { code: 'CA', nameBn: 'কানাডা (Canada)', nameEn: 'Canada', overall: 82.6, male: 80.4, female: 84.9 },
  { code: 'NZ', nameBn: 'নিউজিল্যান্ড (New Zealand)', nameEn: 'New Zealand', overall: 82.1, male: 80.3, female: 83.9 },
  { code: 'DE', nameBn: 'জার্মানি (Germany)', nameEn: 'Germany', overall: 81.4, male: 79.0, female: 83.8 },
  { code: 'GB', nameBn: 'যুক্তরাজ্য (United Kingdom)', nameEn: 'United Kingdom', overall: 81.3, male: 79.2, female: 83.3 },
  { code: 'AE', nameBn: 'সংযুক্ত আরব আমিরাত (UAE)', nameEn: 'United Arab Emirates', overall: 80.7, male: 79.5, female: 82.5 },
  { code: 'US', nameBn: 'যুক্তরাষ্ট্র (United States)', nameEn: 'United States', overall: 79.3, male: 76.8, female: 81.9 },
  { code: 'SA', nameBn: 'সৌদি আরব (Saudi Arabia)', nameEn: 'Saudi Arabia', overall: 78.7, male: 77.2, female: 80.7 },
  { code: 'CN', nameBn: 'চীন (China)', nameEn: 'China', overall: 78.0, male: 75.3, female: 80.9 },
  { code: 'TR', nameBn: 'তুরস্ক (Turkey)', nameEn: 'Turkey', overall: 77.2, male: 74.2, female: 80.1 },
  { code: 'MY', nameBn: 'মালয়েশিয়া (Malaysia)', nameEn: 'Malaysia', overall: 76.7, male: 74.3, female: 79.4 },
  { code: 'TH', nameBn: 'থাইল্যান্ড (Thailand)', nameEn: 'Thailand', overall: 76.4, male: 72.2, female: 80.7 },
  { code: 'BR', nameBn: 'ব্রাজিল (Brazil)', nameEn: 'Brazil', overall: 75.8, male: 72.7, female: 79.0 },
  { code: 'VN', nameBn: 'ভিয়েতনাম (Vietnam)', nameEn: 'Vietnam', overall: 74.6, male: 70.0, female: 79.3 },
  { code: 'MX', nameBn: 'মেক্সিকো (Mexico)', nameEn: 'Mexico', overall: 75.1, male: 72.2, female: 77.8 },
  { code: 'EG', nameBn: 'মিশর (Egypt)', nameEn: 'Egypt', overall: 71.6, male: 69.2, female: 74.1 },
  { code: 'ID', nameBn: 'ইন্দোনেশিয়া (Indonesia)', nameEn: 'Indonesia', overall: 71.1, male: 69.0, female: 73.3 },
  { code: 'ZA', nameBn: 'দক্ষিণ আফ্রিকা (South Africa)', nameEn: 'South Africa', overall: 66.1, male: 62.6, female: 69.6 },
];

/* -------------------------------------------------------------------------- */
/* 3. Anniversary Gifts & Milestones                                          */
/* -------------------------------------------------------------------------- */
export interface AnniversaryGift {
  year: number;
  nameBn: string;
  nameEn: string;
  modernBn: string;
  modernEn: string;
}

const ANNIVERSARY_GIFTS: Record<number, { bn: string; en: string; mBn: string; mEn: string }> = {
  1: { bn: 'কাগজ (Paper)', en: 'Paper', mBn: 'ঘড়ি (Clock)', mEn: 'Clock' },
  2: { bn: 'তুলা (Cotton)', en: 'Cotton', mBn: 'চিনামাটি (China)', mEn: 'China' },
  3: { bn: 'চামড়া (Leather)', en: 'Leather', mBn: 'ক্রিস্টাল/কাঁচ', mEn: 'Crystal / Glass' },
  4: { bn: 'ফল ও ফুল', en: 'Fruit & Flowers', mBn: 'যন্ত্রপাতি', mEn: 'Appliances' },
  5: { bn: 'কাঠ (Wood)', en: 'Wood', mBn: 'রুপার জিনিস', mEn: 'Silverware' },
  6: { bn: 'লোহা/মিষ্টি', en: 'Iron / Candy', mBn: 'কাঠের আসবাব', mEn: 'Wood' },
  7: { bn: 'পশম/তামা', en: 'Wool / Copper', mBn: 'ডেস্ক সেট', mEn: 'Desk Set' },
  8: { bn: 'ব্রোঞ্জ/মাটির পাত্র', en: 'Bronze / Pottery', mBn: 'লিনেন/লেস', mEn: 'Linen & Lace' },
  9: { bn: 'উইলো/মাটির পাত্র', en: 'Willow / Pottery', mBn: 'চামড়া', mEn: 'Leather' },
  10: { bn: 'টিন/অ্যালুমিনিয়াম', en: 'Tin / Aluminum', mBn: 'হীরার গয়না', mEn: 'Diamond Jewelry' },
  12: { bn: 'রেশম (Silk)', en: 'Silk', mBn: 'মুক্তা (Pearl)', mEn: 'Pearl' },
  15: { bn: 'ক্রিস্টাল (Crystal)', en: 'Crystal', mBn: 'ঘড়ি (Watch)', mEn: 'Watch' },
  20: { bn: 'চিনামাটি (China)', en: 'China', mBn: 'প্লাটিনাম', mEn: 'Platinum' },
  25: { bn: 'রজত জয়ন্তী (Silver)', en: 'Silver Jubilee', mBn: 'রুপা (Silver)', mEn: 'Silver' },
  30: { bn: 'মুক্তা (Pearl)', en: 'Pearl', mBn: 'হীরা (Diamond)', mEn: 'Diamond' },
  35: { bn: 'প্রবাল (Coral)', en: 'Coral', mBn: 'জেড পাথর (Jade)', mEn: 'Jade' },
  40: { bn: 'রুবি জয়ন্তী (Ruby)', en: 'Ruby', mBn: 'রুবি (Ruby)', mEn: 'Ruby' },
  45: { bn: 'নীলা (Sapphire)', en: 'Sapphire', mBn: 'নীলা (Sapphire)', mEn: 'Sapphire' },
  50: { bn: 'সুবর্ণ জয়ন্তী (Gold)', en: 'Golden Jubilee', mBn: 'সোনা (Gold)', mEn: 'Gold' },
  55: { bn: 'পান্না (Emerald)', en: 'Emerald', mBn: 'পান্না (Emerald)', mEn: 'Emerald' },
  60: { bn: 'হীরক জয়ন্তী (Diamond)', en: 'Diamond Jubilee', mBn: 'হীরা (Diamond)', mEn: 'Diamond' },
  65: { bn: 'নীলকান্তমণি', en: 'Blue Sapphire', mBn: 'নীলকান্তমণি', mEn: 'Blue Sapphire' },
  70: { bn: 'প্লাটিনাম জয়ন্তী', en: 'Platinum Jubilee', mBn: 'প্লাটিনাম', mEn: 'Platinum' },
  75: { bn: 'হীরক ও স্বর্ণ', en: 'Diamond & Gold', mBn: 'হীরা', mEn: 'Diamond' },
};

export function getAnniversaryGift(year: number): AnniversaryGift {
  const exact = ANNIVERSARY_GIFTS[year];
  if (exact) {
    return {
      year,
      nameBn: exact.bn,
      nameEn: exact.en,
      modernBn: exact.mBn,
      modernEn: exact.mEn,
    };
  }
  return {
    year,
    nameBn: 'বিশেষ স্মারক উপহার',
    nameEn: 'Personal Keepsake',
    modernBn: 'ভ্রমণ / স্মৃতিচিহ্ন',
    modernEn: 'Experience / Memory',
  };
}

export function getMilestoneDayDates(startDate: Date, today: Date) {
  const milestones = [100, 500, 1000, 2000, 3000, 5000, 7500, 10000, 15000, 20000];
  return milestones.map((days) => {
    const date = addDays(startDate, days);
    const diff = diffInCalendarDays(today, date);
    return { days, date, isPast: diff < 0, daysFromToday: diff };
  });
}

/* -------------------------------------------------------------------------- */
/* 4. Lucky Days, Golden Birthday & Exact Weekday Repeats                     */
/* -------------------------------------------------------------------------- */
export interface BirthdayOccurrence {
  year: number;
  age: number;
  date: Date;
  weekday: number;
  isSameWeekday: boolean;
  isGolden: boolean;
  isFriday13: boolean;
}

export interface LuckyRepeatsSummary {
  birthWeekday: number;
  goldenDate: Date;
  goldenAge: number;
  goldenIsPast: boolean;
  halfBirthday: Date;
  sameWeekdayUpcoming: BirthdayOccurrence[];
  friday13Upcoming: BirthdayOccurrence[];
  allUpcoming: BirthdayOccurrence[];
}

function getSafeBirthdayInYear(dob: Date, year: number): Date {
  const m = dob.getMonth();
  let d = dob.getDate();
  if (m === 1 && d === 29 && !isLeapYear(year)) {
    d = 28;
  }
  return new Date(year, m, d);
}

export function calcLuckyBirthdayRepeats(dob: Date, today: Date): LuckyRepeatsSummary {
  const birthWeekday = dob.getDay();
  const birthDay = dob.getDate();
  const goldenYear = dob.getFullYear() + birthDay;
  const goldenDate = getSafeBirthdayInYear(dob, goldenYear);
  const goldenIsPast = diffInCalendarDays(today, goldenDate) < 0;

  // Next half-birthday (+6 months from last/upcoming birthday)
  const thisYearBday = getSafeBirthdayInYear(dob, today.getFullYear());
  const halfCandidate1 = new Date(thisYearBday.getFullYear(), thisYearBday.getMonth() + 6, thisYearBday.getDate());
  const halfCandidate2 = new Date(thisYearBday.getFullYear(), thisYearBday.getMonth() - 6, thisYearBday.getDate());
  const candidates = [
    halfCandidate2,
    halfCandidate1,
    new Date(thisYearBday.getFullYear() + 1, thisYearBday.getMonth() + 6, thisYearBday.getDate()),
  ].filter((c) => diffInCalendarDays(today, c) >= 0);
  candidates.sort((a, b) => a.getTime() - b.getTime());
  const halfBirthday = candidates[0] || halfCandidate1;

  const allUpcoming: BirthdayOccurrence[] = [];
  const startYear = today.getFullYear();
  for (let y = startYear; y <= startYear + 35; y++) {
    const date = getSafeBirthdayInYear(dob, y);
    if (diffInCalendarDays(today, date) < 0) continue;
    const age = y - dob.getFullYear();
    const weekday = date.getDay();
    allUpcoming.push({
      year: y,
      age,
      date,
      weekday,
      isSameWeekday: weekday === birthWeekday,
      isGolden: age === birthDay,
      isFriday13: dob.getDate() === 13 && weekday === 5,
    });
  }

  return {
    birthWeekday,
    goldenDate,
    goldenAge: birthDay,
    goldenIsPast,
    halfBirthday,
    sameWeekdayUpcoming: allUpcoming.filter((x) => x.isSameWeekday).slice(0, 6),
    friday13Upcoming: allUpcoming.filter((x) => x.isFriday13).slice(0, 4),
    allUpcoming: allUpcoming.slice(0, 10),
  };
}
