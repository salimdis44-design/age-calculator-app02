import { Lang, RelationType } from '../types';
import { HI_DICT } from '../i18n/hi';
import { ES_DICT } from '../i18n/es';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export const LANG_OPTIONS: Array<{ id: Lang; short: string; native: string }> = [
  { id: 'bn', short: 'বাং', native: 'বাংলা' },
  { id: 'en', short: 'EN', native: 'English' },
  { id: 'hi', short: 'हि', native: 'हिन्दी' },
  { id: 'es', short: 'ES', native: 'Español' },
];

export function toLocalDigits(value: string | number, lang: Lang): string {
  const str = String(value);
  if (lang === 'bn') {
    return str.replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
  }
  return str;
}

export function formatNumber(n: number, lang: Lang): string {
  const formatted = new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-US').format(
    Math.floor(Math.max(0, n))
  );
  return toLocalDigits(formatted, lang);
}

export const WEEKDAYS: Record<Lang, string[]> = {
  bn: ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'],
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  es: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
};

export const MONTHS: Record<Lang, string[]> = {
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
  hi: [
    'जनवरी',
    'फ़रवरी',
    'मार्च',
    'अप्रैल',
    'मई',
    'जून',
    'जुलाई',
    'अगस्त',
    'सितंबर',
    'अक्टूबर',
    'नवंबर',
    'दिसंबर',
  ],
  es: [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
  ],
};

export const SHORT_MONTHS: Record<Lang, string[]> = {
  bn: ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नव', 'दिस'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
};

export function formatDisplayDate(date: Date, lang: Lang): string {
  const d = toLocalDigits(date.getDate(), lang);
  const m = MONTHS[lang][date.getMonth()];
  const y = toLocalDigits(date.getFullYear(), lang);
  if (lang === 'es') return `${d} de ${m.toLowerCase()}, ${y}`;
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

export function getOrdinalSuffix(n: number, lang: Lang = 'en'): string {
  const abs = Math.abs(Math.floor(n));
  if (lang === 'es') return `${abs}.º`;
  if (lang === 'hi') return `${abs}वां`;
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

export const RELATION_LABELS: Record<RelationType, Record<Lang, string>> = {
  family: { bn: 'পরিবার', en: 'Family', hi: 'परिवार', es: 'Familia' },
  friend: { bn: 'বন্ধু', en: 'Friend', hi: 'दोस्त', es: 'Amigo' },
  colleague: { bn: 'সহকর্মী', en: 'Colleague', hi: 'सहकर्मी', es: 'Colega' },
  famous: { bn: 'বিখ্যাত ব্যক্তি', en: 'Famous', hi: 'प्रसिद्ध', es: 'Famoso' },
  other: { bn: 'অন্যান্য', en: 'Other', hi: 'अन्य', es: 'Otro' },
};

export function t(lang: Lang, bn: string, en: string, hi?: string, es?: string): string {
  if (lang === 'bn') return bn;
  if (lang === 'hi') return hi ?? HI_DICT[en] ?? en;
  if (lang === 'es') return es ?? ES_DICT[en] ?? en;
  return en;
}

export function t4<T>(lang: Lang, bn: T, en: T, hi: T, es: T): T {
  if (lang === 'bn') return bn;
  if (lang === 'hi') return hi;
  if (lang === 'es') return es;
  return en;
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
  if (lang === 'hi') {
    return `${years} वर्ष, ${months} महीने, ${days} दिन`;
  }
  if (lang === 'es') {
    const yLabel = years === 1 ? 'año' : 'años';
    const mLabel = months === 1 ? 'mes' : 'meses';
    const dLabel = days === 1 ? 'día' : 'días';
    return `${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
  }
  const yLabel = years === 1 ? 'year' : 'years';
  const mLabel = months === 1 ? 'month' : 'months';
  const dLabel = days === 1 ? 'day' : 'days';
  return `${years} ${yLabel}, ${months} ${mLabel}, ${days} ${dLabel}`;
}
