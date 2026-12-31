import { Lang, RelationType } from '../types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toLocalDigits(value: string | number, lang: Lang): string {
  const str = String(value);
  if (lang === 'en') return str;
  return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

export function formatNumber(n: number, lang: Lang): string {
  const formatted = new Intl.NumberFormat('en-US').format(Math.floor(Math.max(0, n)));
  return toLocalDigits(formatted, lang);
}

export const WEEKDAYS = {
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
};

export const MONTHS = {
  bn: [
    'জানুয়ারি',
    'ফেব্রুয়ারি',
    'মার্চ',
    'এপ্রিল',
    'মে',
    'জুন',
    'জুলাই',
    'আগস্ট',
    'সেপ্টেম্বর',
    'অক্টোবর',
    'নভেম্বর',
    'ডিসেম্বর',
  ],
  en: [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ],
};

export const SHORT_MONTHS = {
  bn: ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export function formatDisplayDate(date: Date, lang: Lang): string {
  const d = toLocalDigits(date.getDate(), lang);
  const m = MONTHS[lang][date.getMonth()];
  const y = toLocalDigits(date.getFullYear(), lang);
  return `${d} ${m}, ${y}`;
}

export function formatCompactBirthday(date: Date, lang: Lang): string {
  const d = toLocalDigits(String(date.getDate()).padStart(2, '0'), lang);
  const m = SHORT_MONTHS[lang][date.getMonth()];
  const y = toLocalDigits(date.getFullYear(), lang);
  return `${d} ${m} ${y}`;
}

export function formatShortDate(date: Date, lang: Lang): string {
  const d = toLocalDigits(date.getDate(), lang);
  const m = MONTHS[lang][date.getMonth()];
  const y = toLocalDigits(date.getFullYear(), lang);
  return `${d} ${m} ${y}`;
}

export function formatDMYHyphen(dobStr: string, lang: Lang): string {
  const parts = dobStr.split('-');
  if (parts.length !== 3) return dobStr;
  const [y, m, d] = parts.map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m) || !Number.isFinite(d)) {
    return dobStr;
  }
  return `${toLocalDigits(d, lang)}-${toLocalDigits(m, lang)}-${toLocalDigits(y, lang)}`;
}

export function getOrdinalSuffix(n: number): string {
  const abs = Math.abs(Math.floor(n));
  const mod100 = abs % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${abs}th`;
  switch (abs % 10) {
    case 1:
      return `${abs}st`;
    case 2:
      return `${abs}nd`;
    case 3:
      return `${abs}rd`;
    default:
      return `${abs}th`;
  }
}

export function getWeekdayName(dayIndex: number, lang: Lang): string {
  return WEEKDAYS[lang][dayIndex] || '';
}

export const RELATION_LABELS: Record<RelationType, { bn: string; en: string }> = {
  family: { bn: 'পরিবার', en: 'Family' },
  friend: { bn: 'বন্ধু', en: 'Friend' },
  colleague: { bn: 'সহকর্মী', en: 'Colleague' },
  famous: { bn: 'বিখ্যাত ব্যক্তি', en: 'Famous' },
  other: { bn: 'অন্যান্য', en: 'Other' },
};

export function t(lang: Lang, bn: string, en: string): string {
  return lang === 'bn' ? bn : en;
}

export function formatYMD(
  years: number,
  months: number,
  days: number,
  lang: Lang
): string {
  if (lang === 'bn') {
    return `${toLocalDigits(years, 'bn')} বছর, ${toLocalDigits(months, 'bn')} মাস, ${toLocalDigits(days, 'bn')} দিন`;
  }
  const yLabel = years === 1 ? 'year' : 'years';
  const mLabel = months === 1 ? 'month' : 'months';
  const dLabel = days === 1 ? 'day' : 'days';
  return `${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
}
