import {
  AgeDiffResult,
  AgeResult,
  BanglaDate,
  EligibilityResult,
  UpcomingBirthdayYear,
  YMD,
  ZodiacSign,
} from '../types';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, monthZeroIndexed: number): number {
  return new Date(year, monthZeroIndexed + 1, 0).getDate();
}

/** Parse YYYY-MM-DD strictly in local time to prevent UTC off-by-one shifts */
export function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(y, m - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) {
    return null;
  }
  dt.setHours(0, 0, 0, 0);
  return dt;
}

export function toDateInputValue(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayDate(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

/** UTC-noon day difference avoids DST hour-loss bugs */
export function diffInCalendarDays(start: Date, end: Date): number {
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / MS_PER_DAY);
}

/** Exact calendar years, months, days between start <= end */
export function calcYMD(start: Date, end: Date): YMD {
  let s = start;
  let e = end;
  if (diffInCalendarDays(s, e) < 0) {
    [s, e] = [e, s];
  }

  let years = e.getFullYear() - s.getFullYear();
  let months = e.getMonth() - s.getMonth();
  let days = e.getDate() - s.getDate();

  let prevYear = e.getFullYear();
  let prevMonth = e.getMonth();
  while (days < 0) {
    months -= 1;
    prevMonth -= 1;
    if (prevMonth < 0) {
      prevMonth = 11;
      prevYear -= 1;
    }
    days += daysInMonth(prevYear, prevMonth);
  }

  if (months < 0) {
    const borrowYears = Math.ceil(Math.abs(months) / 12);
    years -= borrowYears;
    months += borrowYears * 12;
  }

  return { years: Math.max(0, years), months, days };
}

export function addDays(base: Date, days: number): Date {
  const result = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function addYearsClamped(base: Date, years: number): Date {
  const targetYear = base.getFullYear() + years;
  const maxDay = daysInMonth(targetYear, base.getMonth());
  return new Date(targetYear, base.getMonth(), Math.min(base.getDate(), maxDay));
}

export function addMonthsClamped(base: Date, monthsToAdd: number): Date {
  const totalMonths = base.getFullYear() * 12 + base.getMonth() + monthsToAdd;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = ((totalMonths % 12) + 12) % 12;
  const maxDay = daysInMonth(targetYear, targetMonth);
  return new Date(targetYear, targetMonth, Math.min(base.getDate(), maxDay));
}

const BANGLA_MONTHS = [
  { bn: 'বৈশাখ', en: 'Boishakh' },
  { bn: 'জ্যৈষ্ঠ', en: 'Joishtho' },
  { bn: 'আষাঢ়', en: 'Asharh' },
  { bn: 'শ্রাবণ', en: 'Srabon' },
  { bn: 'ভাদ্র', en: 'Bhadro' },
  { bn: 'আশ্বিন', en: 'Ashwin' },
  { bn: 'কার্তিক', en: 'Kartik' },
  { bn: 'অগ্রহায়ণ', en: 'Ogrohayon' },
  { bn: 'পৌষ', en: 'Poush' },
  { bn: 'মাঘ', en: 'Magh' },
  { bn: 'ফাল্গুন', en: 'Falgun' },
  { bn: 'চৈত্র', en: 'Chaitra' },
];

/**
 * Revised Bangladesh Bangla Calendar (Bangla Academy 2019 revision)
 * Pohela Boishakh = April 14
 * Boishakh–Ashwin: 31 days; Kartik–Magh & Chaitra: 30 days;
 * Falgun: 30 days in Gregorian leap year, 29 days otherwise.
 */
export function toBanglaDate(date: Date): BanglaDate {
  const gYear = date.getFullYear();
  const pohelaBoishakh = new Date(gYear, 3, 14); // April 14
  const isBeforePohela = diffInCalendarDays(pohelaBoishakh, date) < 0;

  const startGregYear = isBeforePohela ? gYear - 1 : gYear;
  const banglaYear = startGregYear - 593;
  const startOfBanglaYear = new Date(startGregYear, 3, 14);
  let remainingDays = diffInCalendarDays(startOfBanglaYear, date);

  // Falgun occurs in Feb–Mar of (startGregYear + 1)
  const falgunDays = isLeapYear(startGregYear + 1) ? 30 : 29;
  const monthLengths = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, falgunDays, 30];

  let monthIndex = 0;
  for (let i = 0; i < 12; i++) {
    if (remainingDays < monthLengths[i]) {
      monthIndex = i;
      break;
    }
    remainingDays -= monthLengths[i];
  }

  return {
    day: remainingDays + 1,
    monthIndex,
    year: banglaYear,
    monthNameBn: BANGLA_MONTHS[monthIndex].bn,
    monthNameEn: BANGLA_MONTHS[monthIndex].en,
  };
}

export function getZodiacSign(date: Date): ZodiacSign {
  const m = date.getMonth() + 1;
  const d = date.getDate();

  if ((m === 3 && d >= 21) || (m === 4 && d <= 19))
    return { id: 'aries', nameBn: 'মেষ', nameEn: 'Aries', rangeEn: 'Mar 21 – Apr 19', rangeBn: '২১ মার্চ – ১৯ এপ্রিল' };
  if ((m === 4 && d >= 20) || (m === 5 && d <= 20))
    return { id: 'taurus', nameBn: 'বৃষ', nameEn: 'Taurus', rangeEn: 'Apr 20 – May 20', rangeBn: '২০ এপ্রিল – ২০ মে' };
  if ((m === 5 && d >= 21) || (m === 6 && d <= 20))
    return { id: 'gemini', nameBn: 'মিথুন', nameEn: 'Gemini', rangeEn: 'May 21 – Jun 20', rangeBn: '২১ মে – ২০ জুন' };
  if ((m === 6 && d >= 21) || (m === 7 && d <= 22))
    return { id: 'cancer', nameBn: 'কর্কট', nameEn: 'Cancer', rangeEn: 'Jun 21 – Jul 22', rangeBn: '২১ জুন – ২২ জুলাই' };
  if ((m === 7 && d >= 23) || (m === 8 && d <= 22))
    return { id: 'leo', nameBn: 'সিংহ', nameEn: 'Leo', rangeEn: 'Jul 23 – Aug 22', rangeBn: '২৩ জুলাই – ২২ আগস্ট' };
  if ((m === 8 && d >= 23) || (m === 9 && d <= 22))
    return { id: 'virgo', nameBn: 'কন্যা', nameEn: 'Virgo', rangeEn: 'Aug 23 – Sep 22', rangeBn: '২৩ আগস্ট – ২২ সেপ্টেম্বর' };
  if ((m === 9 && d >= 23) || (m === 10 && d <= 22))
    return { id: 'libra', nameBn: 'তুলা', nameEn: 'Libra', rangeEn: 'Sep 23 – Oct 22', rangeBn: '২৩ সেপ্টেম্বর – ২২ অক্টোবর' };
  if ((m === 10 && d >= 23) || (m === 11 && d <= 21))
    return { id: 'scorpio', nameBn: 'বৃশ্চিক', nameEn: 'Scorpio', rangeEn: 'Oct 23 – Nov 21', rangeBn: '২৩ অক্টোবর – ২১ নভেম্বর' };
  if ((m === 11 && d >= 22) || (m === 12 && d <= 21))
    return { id: 'sagittarius', nameBn: 'ধনু', nameEn: 'Sagittarius', rangeEn: 'Nov 22 – Dec 21', rangeBn: '২২ নভেম্বর – ২১ ডিসেম্বর' };
  if ((m === 12 && d >= 22) || (m === 1 && d <= 19))
    return { id: 'capricorn', nameBn: 'মকর', nameEn: 'Capricorn', rangeEn: 'Dec 22 – Jan 19', rangeBn: '২২ ডিসেম্বর – ১৯ জানুয়ারি' };
  if ((m === 1 && d >= 20) || (m === 2 && d <= 18))
    return { id: 'aquarius', nameBn: 'কুম্ভ', nameEn: 'Aquarius', rangeEn: 'Jan 20 – Feb 18', rangeBn: '২০ জানুয়ারি – ১৮ ফেব্রুয়ারি' };
  return { id: 'pisces', nameBn: 'মীন', nameEn: 'Pisces', rangeEn: 'Feb 19 – Mar 20', rangeBn: '১৯ ফেব্রুয়ারি – ২০ মার্চ' };
}

export function getNextBirthdayDate(dob: Date, asOf: Date): Date {
  const thisYearBday = new Date(
    asOf.getFullYear(),
    dob.getMonth(),
    Math.min(dob.getDate(), daysInMonth(asOf.getFullYear(), dob.getMonth()))
  );
  if (diffInCalendarDays(asOf, thisYearBday) >= 0) {
    return thisYearBday;
  }
  const nextYear = asOf.getFullYear() + 1;
  return new Date(
    nextYear,
    dob.getMonth(),
    Math.min(dob.getDate(), daysInMonth(nextYear, dob.getMonth()))
  );
}

export function calculateAge(dobStr: string, asOfStr: string): AgeResult | null {
  const dob = parseLocalDate(dobStr);
  const asOf = parseLocalDate(asOfStr);
  if (!dob || !asOf) return null;

  const totalDays = diffInCalendarDays(dob, asOf);
  if (totalDays < 0) {
    return {
      dob,
      asOf,
      ymd: { years: 0, months: 0, days: 0 },
      birthDayOfWeek: dob.getDay(),
      asOfDayOfWeek: asOf.getDay(),
      totalYears: 0,
      totalMonths: 0,
      totalWeeks: 0,
      remainingDaysAfterWeeks: 0,
      totalDays: 0,
      totalHours: 0,
      totalMinutes: 0,
      totalSeconds: 0,
      nextBirthday: {
        date: dob,
        dayOfWeek: dob.getDay(),
        daysRemaining: Math.abs(totalDays),
        monthsRemaining: 0,
        daysAfterMonths: 0,
        turningAge: 0,
        progressPercent: 0,
        isToday: false,
      },
      upcoming10Years: [],
      banglaDob: toBanglaDate(dob),
      zodiac: getZodiacSign(dob),
      milestones: [],
      isValid: false,
      error: 'future_dob',
    };
  }

  const ymd = calcYMD(dob, asOf);
  const totalMonths = ymd.years * 12 + ymd.months;
  const totalWeeks = Math.floor(totalDays / 7);
  const remainingDaysAfterWeeks = totalDays % 7;

  // Next birthday & progress through current age year
  const nextBdayDate = getNextBirthdayDate(dob, asOf);
  const daysRemaining = diffInCalendarDays(asOf, nextBdayDate);
  const isToday = daysRemaining === 0;
  const nextBdayYMD = calcYMD(asOf, nextBdayDate);
  const turningAge = isToday ? ymd.years : ymd.years + 1;

  const prevBdayDate = isToday
    ? asOf
    : addYearsClamped(dob, Math.max(0, ymd.years));
  const yearSpan = Math.max(1, diffInCalendarDays(prevBdayDate, nextBdayDate));
  const elapsedThisYear = isToday ? yearSpan : diffInCalendarDays(prevBdayDate, asOf);
  const progressPercent = isToday
    ? 100
    : Math.min(99, Math.max(0, Math.round((elapsedThisYear / yearSpan) * 100)));

  // Milestones (5k, 10k, 15k, 20k, 25k days + round birthday + half birthday)
  const fiveKDate = addDays(dob, 5000);
  const tenKDate = addDays(dob, 10000);
  const fifteenKDate = addDays(dob, 15000);
  const twentyKDate = addDays(dob, 20000);
  const twentyFiveKDate = addDays(dob, 25000);
  const nextRoundAge = Math.ceil((ymd.years + 1) / 5) * 5;
  const roundAgeDate = addYearsClamped(dob, nextRoundAge);
  const halfBdayCandidate = addMonthsClamped(nextBdayDate, -6);
  const halfBdayDate =
    diffInCalendarDays(asOf, halfBdayCandidate) >= 0
      ? halfBdayCandidate
      : addMonthsClamped(nextBdayDate, 6);

  const milestones: AgeResult['milestones'] = [
    {
      key: 'round_age',
      labelBn: `${nextRoundAge}তম জন্মদিন`,
      labelEn: `${nextRoundAge}th Birthday`,
      date: roundAgeDate,
      dayOfWeek: roundAgeDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, roundAgeDate),
      isPast: false,
    },
    {
      key: 'half_bday',
      labelBn: 'পরবর্তী হাফ-বার্থডে',
      labelEn: 'Next Half Birthday',
      date: halfBdayDate,
      dayOfWeek: halfBdayDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, halfBdayDate),
      isPast: false,
    },
    {
      key: 'five_k',
      labelBn: '৫,০০০তম দিন',
      labelEn: '5,000th Day',
      date: fiveKDate,
      dayOfWeek: fiveKDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, fiveKDate),
      isPast: diffInCalendarDays(asOf, fiveKDate) < 0,
    },
    {
      key: 'ten_k',
      labelBn: '১০,০০০তম দিন',
      labelEn: '10,000th Day',
      date: tenKDate,
      dayOfWeek: tenKDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, tenKDate),
      isPast: diffInCalendarDays(asOf, tenKDate) < 0,
    },
    {
      key: 'fifteen_k',
      labelBn: '১৫,০০০তম দিন',
      labelEn: '15,000th Day',
      date: fifteenKDate,
      dayOfWeek: fifteenKDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, fifteenKDate),
      isPast: diffInCalendarDays(asOf, fifteenKDate) < 0,
    },
    {
      key: 'twenty_k',
      labelBn: '২০,০০০তম দিন',
      labelEn: '20,000th Day',
      date: twentyKDate,
      dayOfWeek: twentyKDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, twentyKDate),
      isPast: diffInCalendarDays(asOf, twentyKDate) < 0,
    },
    {
      key: 'twenty_five_k',
      labelBn: '২৫,০০০তম দিন',
      labelEn: '25,000th Day',
      date: twentyFiveKDate,
      dayOfWeek: twentyFiveKDate.getDay(),
      daysFromAsOf: diffInCalendarDays(asOf, twentyFiveKDate),
      isPast: diffInCalendarDays(asOf, twentyFiveKDate) < 0,
    },
  ];

  // Next 10 upcoming birthdays (matching screenshot table)
  const firstUpcomingYear = isToday
    ? nextBdayDate.getFullYear() + 1
    : nextBdayDate.getFullYear();
  const upcoming10Years: UpcomingBirthdayYear[] = [];
  for (let i = 0; i < 10; i++) {
    const yr = firstUpcomingYear + i;
    const d = new Date(
      yr,
      dob.getMonth(),
      Math.min(dob.getDate(), daysInMonth(yr, dob.getMonth()))
    );
    upcoming10Years.push({
      date: d,
      year: yr,
      dayOfWeek: d.getDay(),
      turningAge: yr - dob.getFullYear(),
    });
  }

  return {
    dob,
    asOf,
    ymd,
    birthDayOfWeek: dob.getDay(),
    asOfDayOfWeek: asOf.getDay(),
    totalYears: ymd.years,
    totalMonths,
    totalWeeks,
    remainingDaysAfterWeeks,
    totalDays,
    totalHours: totalDays * 24,
    totalMinutes: totalDays * 24 * 60,
    totalSeconds: totalDays * 24 * 60 * 60,
    nextBirthday: {
      date: nextBdayDate,
      dayOfWeek: nextBdayDate.getDay(),
      daysRemaining,
      monthsRemaining: nextBdayYMD.months,
      daysAfterMonths: nextBdayYMD.days,
      turningAge,
      progressPercent,
      isToday,
    },
    upcoming10Years,
    banglaDob: toBanglaDate(dob),
    zodiac: getZodiacSign(dob),
    milestones,
    isValid: true,
  };
}

export function checkJobEligibility(
  dobStr: string,
  cutoffStr: string,
  minYears: number,
  maxYears: number | null
): EligibilityResult | null {
  const dob = parseLocalDate(dobStr);
  const cutoff = parseLocalDate(cutoffStr);
  if (!dob || !cutoff) return null;

  const totalDaysAtCutoff = diffInCalendarDays(dob, cutoff);
  if (totalDaysAtCutoff < 0) return null;

  const ageAtCutoff = calcYMD(dob, cutoff);
  const minEligibleDate = addYearsClamped(dob, minYears);
  const maxEligibleDate =
    maxYears !== null ? addYearsClamped(dob, maxYears) : addYearsClamped(dob, 150);

  const daysSinceMin = diffInCalendarDays(minEligibleDate, cutoff);
  const daysUntilMax = diffInCalendarDays(cutoff, maxEligibleDate);

  if (daysSinceMin < 0) {
    return {
      status: 'too_young',
      ageAtCutoff,
      totalDaysAtCutoff,
      minEligibleDate,
      maxEligibleDate,
      diffFromMin: calcYMD(cutoff, minEligibleDate),
      daysToMin: Math.abs(daysSinceMin),
      daysToMax: daysUntilMax,
    };
  }

  if (maxYears !== null && daysUntilMax < 0) {
    return {
      status: 'over_limit',
      ageAtCutoff,
      totalDaysAtCutoff,
      minEligibleDate,
      maxEligibleDate,
      diffFromMax: calcYMD(maxEligibleDate, cutoff),
      daysToMax: daysUntilMax,
    };
  }

  return {
    status: 'eligible',
    ageAtCutoff,
    totalDaysAtCutoff,
    minEligibleDate,
    maxEligibleDate,
    diffFromMax: maxYears !== null ? calcYMD(cutoff, maxEligibleDate) : undefined,
    daysToMax: maxYears !== null ? daysUntilMax : undefined,
  };
}

export function calculateAgeDifference(dob1Str: string, dob2Str: string): AgeDiffResult | null {
  const d1 = parseLocalDate(dob1Str);
  const d2 = parseLocalDate(dob2Str);
  if (!d1 || !d2) return null;

  const rawDiff = diffInCalendarDays(d1, d2);
  const older: AgeDiffResult['older'] =
    rawDiff === 0 ? 'same' : rawDiff > 0 ? 'first' : 'second';
  const start = rawDiff >= 0 ? d1 : d2;
  const end = rawDiff >= 0 ? d2 : d1;
  const totalDays = Math.abs(rawDiff);
  const ymd = calcYMD(start, end);

  return {
    older,
    ymd,
    totalMonths: ymd.years * 12 + ymd.months,
    totalWeeks: Math.floor(totalDays / 7),
    remainingDaysAfterWeeks: totalDays % 7,
    totalDays,
  };
}

export interface WorkingDaysResult {
  totalDaysInclusive: number;
  workingDays: number;
  weekendDays: number;
  weeks: number;
  remainingDays: number;
}

/**
 * Counts working days and weekend days between start and end (inclusive).
 * weekendDays: JS weekday indices (0=Sun, 5=Fri, 6=Sat).
 */
export function calcWorkingDays(
  startStr: string,
  endStr: string,
  weekendDayIndices: number[]
): WorkingDaysResult | null {
  const s0 = parseLocalDate(startStr);
  const e0 = parseLocalDate(endStr);
  if (!s0 || !e0) return null;

  const start = diffInCalendarDays(s0, e0) >= 0 ? s0 : e0;
  const end = diffInCalendarDays(s0, e0) >= 0 ? e0 : s0;
  const totalSpan = diffInCalendarDays(start, end);
  const totalDaysInclusive = totalSpan + 1;

  // Fast exact math using full weeks + remainder (handles 100-year spans instantly)
  const weekendSet = new Set(weekendDayIndices);
  const fullWeeks = Math.floor(totalDaysInclusive / 7);
  const remainder = totalDaysInclusive % 7;

  let weekendDays = fullWeeks * weekendSet.size;
  const startDow = start.getDay();
  for (let i = 0; i < remainder; i++) {
    if (weekendSet.has((startDow + i) % 7)) {
      weekendDays += 1;
    }
  }

  return {
    totalDaysInclusive,
    workingDays: Math.max(0, totalDaysInclusive - weekendDays),
    weekendDays,
    weeks: fullWeeks,
    remainingDays: remainder,
  };
}

export interface RetirementResult {
  retirementDate: Date;
  prlStartDate: Date;
  isRetired: boolean;
  isInPRL: boolean;
  remainingYMD: YMD;
  remainingDays: number;
  remainingWorkingDays: number;
  progressPercent: number;
}

export function calcRetirement(
  dobStr: string,
  retirementAge: number,
  asOfStr?: string,
  weekendDayIndices: number[] = [6, 0]
): RetirementResult | null {
  const dob = parseLocalDate(dobStr);
  const asOf = asOfStr ? parseLocalDate(asOfStr) : getTodayDate();
  if (!dob || !asOf || retirementAge < 1 || retirementAge > 100) return null;

  const retirementDate = addYearsClamped(dob, retirementAge);
  const prlStartDate = addYearsClamped(retirementDate, -1);

  const totalLifeSpan = Math.max(1, diffInCalendarDays(dob, retirementDate));
  const elapsed = diffInCalendarDays(dob, asOf);
  const remainingDaysRaw = diffInCalendarDays(asOf, retirementDate);
  const isRetired = remainingDaysRaw < 0;
  const isInPRL = !isRetired && diffInCalendarDays(prlStartDate, asOf) >= 0;

  const workingStats = !isRetired
    ? calcWorkingDays(
        toDateInputValue(asOf),
        toDateInputValue(retirementDate),
        weekendDayIndices
      )
    : null;

  return {
    retirementDate,
    prlStartDate,
    isRetired,
    isInPRL,
    remainingYMD: isRetired ? calcYMD(retirementDate, asOf) : calcYMD(asOf, retirementDate),
    remainingDays: Math.abs(remainingDaysRaw),
    remainingWorkingDays: workingStats ? workingStats.workingDays : 0,
    progressPercent: Math.min(100, Math.max(0, Math.round((elapsed / totalLifeSpan) * 100))),
  };
}

export interface EventCountdown {
  targetDate: Date;
  daysRemaining: number; // negative if one-time event already passed
  monthsRemaining: number;
  daysAfterMonths: number;
  isToday: boolean;
  isPast: boolean;
  yearsCompleted: number;
}

export function getEventCountdown(
  dateStr: string,
  recurring: 'yearly' | 'monthly' | 'once',
  todayStr?: string
): EventCountdown | null {
  const base = parseLocalDate(dateStr);
  const today = todayStr ? parseLocalDate(todayStr) : getTodayDate();
  if (!base || !today) return null;

  if (recurring === 'once') {
    const diff = diffInCalendarDays(today, base);
    const ymd = diff >= 0 ? calcYMD(today, base) : calcYMD(base, today);
    return {
      targetDate: base,
      daysRemaining: diff,
      monthsRemaining: ymd.years * 12 + ymd.months,
      daysAfterMonths: ymd.days,
      isToday: diff === 0,
      isPast: diff < 0,
      yearsCompleted: 0,
    };
  }

  if (recurring === 'monthly') {
    let target = new Date(
      today.getFullYear(),
      today.getMonth(),
      Math.min(base.getDate(), daysInMonth(today.getFullYear(), today.getMonth()))
    );
    if (diffInCalendarDays(today, target) < 0) {
      const nextM = today.getMonth() === 11 ? 0 : today.getMonth() + 1;
      const nextY = today.getMonth() === 11 ? today.getFullYear() + 1 : today.getFullYear();
      target = new Date(nextY, nextM, Math.min(base.getDate(), daysInMonth(nextY, nextM)));
    }
    const diff = diffInCalendarDays(today, target);
    const totalMonths = Math.max(
      0,
      (target.getFullYear() - base.getFullYear()) * 12 + (target.getMonth() - base.getMonth())
    );
    return {
      targetDate: target,
      daysRemaining: diff,
      monthsRemaining: 0,
      daysAfterMonths: diff,
      isToday: diff === 0,
      isPast: false,
      yearsCompleted: totalMonths,
    };
  }

  // Yearly recurring (birthday / anniversary)
  const target = getNextBirthdayDate(base, today);
  const diff = diffInCalendarDays(today, target);
  const ymd = calcYMD(today, target);
  const ageNow = diffInCalendarDays(base, today) >= 0 ? calcYMD(base, today).years : 0;
  return {
    targetDate: target,
    daysRemaining: diff,
    monthsRemaining: ymd.months,
    daysAfterMonths: ymd.days,
    isToday: diff === 0,
    isPast: false,
    yearsCompleted: ageNow,
  };
}

