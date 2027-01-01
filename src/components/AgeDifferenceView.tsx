import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { Lang } from '../types';
import {
  calculateAge,
  calculateAgeDifference,
  getTodayDate,
  parseLocalDate,
  toDateInputValue,
} from '../utils/ageCalc';
import { calcDoubleAgeDate, getGeneration } from '../utils/funExtras';
import {
  formatDisplayDate,
  formatNumber,
  formatYMD,
  getWeekdayName,
  t,
  t4,
  toLocalDigits,
} from '../utils/i18n';
import { DateSelectorBar } from './DateSelectorBar';
import { NativeAdSlot } from './NativeAdSlot';

interface AgeDifferenceViewProps {
  lang: Lang;
  defaultFirstDob: string;
}

export function AgeDifferenceView({ lang, defaultFirstDob }: AgeDifferenceViewProps) {
  const [name1, setName1] = useState('');
  const [dob1, setDob1] = useState(defaultFirstDob || '1995-03-10');
  const [name2, setName2] = useState('');
  const [dob2, setDob2] = useState('2000-01-01');

  const todayStr = toDateInputValue(getTodayDate());

  const diff = useMemo(() => calculateAgeDifference(dob1, dob2), [dob1, dob2]);
  const age1 = useMemo(() => calculateAge(dob1, todayStr), [dob1, todayStr]);
  const age2 = useMemo(() => calculateAge(dob2, todayStr), [dob2, todayStr]);

  const doubleAge = useMemo(() => {
    const d1 = parseLocalDate(dob1);
    const d2 = parseLocalDate(dob2);
    if (!d1 || !d2) return null;
    return calcDoubleAgeDate(d1, d2, getTodayDate());
  }, [dob1, dob2]);

  const combined = useMemo(() => {
    if (!age1?.isValid || !age2?.isValid) return null;
    const totalDays = age1.totalDays + age2.totalDays;
    const totalWeeks = Math.floor(totalDays / 7);
    const approxYears = Math.floor(totalDays / 365.2425);
    const remDays = Math.max(0, Math.round(totalDays - approxYears * 365.2425));
    return { totalDays, totalWeeks, approxYears, remDays };
  }, [age1, age2]);

  const label1 = name1.trim() || t(lang, 'প্রথম ব্যক্তি', 'First person');
  const label2 = name2.trim() || t(lang, 'দ্বিতীয় ব্যক্তি', 'Second person');

  const handleSwap = () => {
    setName1(name2);
    setName2(name1);
    setDob1(dob2);
    setDob2(dob1);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start animate-panel">
      {/* Inputs */}
      <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {t(lang, 'দুইজনের বয়সের পার্থক্য', 'Compare two ages')}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {t(
                lang,
                'দুইজনের জন্ম তারিখ দিলে নিখুঁত ব্যবধান দেখাবে।',
                'Find the exact age gap between two birth dates.'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSwap}
            title={t(lang, 'বদল করুন', 'Swap dates')}
            aria-label={t(lang, 'তারিখ বদল করুন', 'Swap dates')}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          <div className="space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              {t(lang, '১. প্রথম ব্যক্তি', '1. First person')}
            </div>
            <input
              type="text"
              maxLength={40}
              value={name1}
              onChange={(e) => setName1(e.target.value)}
              placeholder={t(lang, 'নাম (ঐচ্ছিক)', 'Name (optional)')}
              className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
            />
            <DateSelectorBar
              idPrefix="diff-dob-1"
              lang={lang}
              value={dob1}
              onChange={setDob1}
              minYear={1800}
              maxYear={2100}
              variant="field"
              showWeekday
            />
          </div>

          <div className="pt-5 border-t border-slate-100 space-y-3">
            <div className="text-xs font-semibold text-slate-500">
              {t(lang, '২. দ্বিতীয় ব্যক্তি', '2. Second person')}
            </div>
            <input
              type="text"
              maxLength={40}
              value={name2}
              onChange={(e) => setName2(e.target.value)}
              placeholder={t(lang, 'নাম (ঐচ্ছিক)', 'Name (optional)')}
              className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
            />
            <DateSelectorBar
              idPrefix="diff-dob-2"
              lang={lang}
              value={dob2}
              onChange={setDob2}
              minYear={1800}
              maxYear={2100}
              variant="field"
              showWeekday
            />
          </div>
        </div>
      </section>

      {/* Results */}
      <section className="lg:col-span-7 space-y-6">
        {!diff ? (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center">
            <p className="text-base text-slate-600">
              {t(
                lang,
                'পার্থক্য দেখতে দুটি সঠিক জন্ম তারিখ দিন।',
                'Enter two valid birth dates to compare.'
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="bg-navy-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
              <div className="text-sm font-medium text-sky-200">
                {diff.older === 'same'
                  ? t(lang, 'দুজনের জন্ম একই দিনে!', 'Both share the exact same birthday!')
                  : diff.older === 'first'
                  ? t4(
                      lang,
                      `${label1} বড় (${label2} থেকে)`,
                      `${label1} is older than ${label2}`,
                      `${label1}, ${label2} से बड़े हैं`,
                      `${label1} es mayor que ${label2}`
                    )
                  : t4(
                      lang,
                      `${label2} বড় (${label1} থেকে)`,
                      `${label2} is older than ${label1}`,
                      `${label2}, ${label1} से बड़े हैं`,
                      `${label2} es mayor que ${label1}`
                    )}
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-6 py-7">
                <div>
                  <div className="text-4xl sm:text-6xl font-bold tracking-tight tabular-nums leading-none">
                    {toLocalDigits(diff.ymd.years, lang)}
                  </div>
                  <div className="text-sm sm:text-base text-slate-300 mt-2">
                    {t4(lang, 'বছর', diff.ymd.years === 1 ? 'Year' : 'Years', 'वर्ष', diff.ymd.years === 1 ? 'Año' : 'Años')}
                  </div>
                </div>
                <div>
                  <div className="text-4xl sm:text-6xl font-bold tracking-tight tabular-nums leading-none">
                    {toLocalDigits(diff.ymd.months, lang)}
                  </div>
                  <div className="text-sm sm:text-base text-slate-300 mt-2">
                    {t4(lang, 'মাস', diff.ymd.months === 1 ? 'Month' : 'Months', 'महीने', diff.ymd.months === 1 ? 'Mes' : 'Meses')}
                  </div>
                </div>
                <div>
                  <div className="text-4xl sm:text-6xl font-bold tracking-tight tabular-nums leading-none">
                    {toLocalDigits(diff.ymd.days, lang)}
                  </div>
                  <div className="text-sm sm:text-base text-slate-300 mt-2">
                    {t4(lang, 'দিন', diff.ymd.days === 1 ? 'Day' : 'Days', 'दिन', diff.ymd.days === 1 ? 'Día' : 'Días')}
                  </div>
                </div>
              </div>

              <div className="pt-5 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-300 tabular-nums">
                <span>
                  {t(lang, 'মোট ব্যবধান:', 'Total gap:')}{' '}
                  <strong className="font-semibold text-white">
                    {formatNumber(diff.totalDays, lang)} {t(lang, 'দিন', 'days')}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>
                  {formatNumber(diff.totalWeeks, lang)} {t(lang, 'সপ্তাহ', 'weeks')}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>
                  {formatNumber(diff.totalMonths, lang)} {t(lang, 'মাস', 'months')}
                </span>
              </div>
            </div>

            {/* Individual snapshot */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
                {t(lang, 'আজকের হিসাবে দুজনের বয়স', 'Current age comparison')}
              </h3>

              <div className="divide-y divide-slate-100">
                {[
                  { label: label1, age: age1 },
                  { label: label2, age: age2 },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{item.label}</div>
                      {item.age && (
                        <>
                          <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {formatDisplayDate(item.age.dob, lang)} ·{' '}
                            {getWeekdayName(item.age.birthDayOfWeek, lang)}
                          </div>
                          <div className="text-xs text-slate-600 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <span>
                              {t(lang, 'রাশি:', 'Zodiac:')}{' '}
                              <strong className="font-medium text-slate-800">
                                {t(lang, item.age.zodiac.nameBn, item.age.zodiac.nameEn)}
                              </strong>
                            </span>
                            <span aria-hidden="true" className="text-slate-300">·</span>
                            <span>
                              {t(lang, 'প্রজন্ম:', 'Gen:')}{' '}
                              <strong className="font-medium text-slate-800">
                                {getGeneration(item.age.dob.getFullYear(), lang)}
                              </strong>
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="text-sm font-medium text-slate-900 tabular-nums shrink-0">
                      {item.age?.isValid
                        ? formatYMD(
                            item.age.ymd.years,
                            item.age.ymd.months,
                            item.age.ymd.days,
                            lang
                          )
                        : t(lang, 'ভবিষ্যতের তারিখ', 'Future date')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Double-Age Date & Combined Age highlights */}
            {(doubleAge || combined) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {doubleAge && (
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-5">
                    <div className="text-xs font-semibold text-navy-800 uppercase tracking-wide">
                      {t(lang, 'দ্বিগুণ বয়সের তারিখ', 'Double-age date')}
                    </div>
                    <div className="text-xl font-bold text-slate-900 mt-2 tabular-nums">
                      {formatDisplayDate(doubleAge.date, lang)}
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed tabular-nums">
                      {t4(
                        lang,
                        `এই দিনে বড়জনের বয়স (${toLocalDigits(doubleAge.olderAgeYears, 'bn')} বছর) ছোটজনের (${toLocalDigits(doubleAge.youngerAgeYears, 'bn')} বছর) ঠিক দ্বিগুণ${doubleAge.isPast ? ' ছিল' : ' হবে'}।`,
                        `On this date the older person (${doubleAge.olderAgeYears} yrs) ${doubleAge.isPast ? 'was' : 'will be'} exactly 2× the younger person's age (${doubleAge.youngerAgeYears} yrs).`,
                        `इस दिन बड़े व्यक्ति की आयु (${doubleAge.olderAgeYears} वर्ष) छोटे की (${doubleAge.youngerAgeYears} वर्ष) ठीक दोगुनी ${doubleAge.isPast ? 'थी' : 'होगी'}।`,
                        `En esta fecha la persona mayor (${doubleAge.olderAgeYears} años) ${doubleAge.isPast ? 'tenía' : 'tendrá'} exactamente el doble que la menor (${doubleAge.youngerAgeYears} años).`
                      )}
                    </p>
                    <div className="text-xs font-medium text-slate-500 mt-2 tabular-nums">
                      {doubleAge.daysFromToday === 0
                        ? t(lang, 'আজই সেই বিশেষ দিন!', 'That special day is today!')
                        : doubleAge.isPast
                        ? t4(
                            lang,
                            `${formatNumber(Math.abs(doubleAge.daysFromToday), 'bn')} দিন আগে পার হয়েছে`,
                            `${formatNumber(Math.abs(doubleAge.daysFromToday), 'en')} days ago`,
                            `${formatNumber(Math.abs(doubleAge.daysFromToday), 'hi')} दिन पहले बीत चुका`,
                            `Hace ${formatNumber(Math.abs(doubleAge.daysFromToday), 'es')} días`
                          )
                        : t4(
                            lang,
                            `${formatNumber(doubleAge.daysFromToday, 'bn')} দিন বাকি`,
                            `In ${formatNumber(doubleAge.daysFromToday, 'en')} days`,
                            `${formatNumber(doubleAge.daysFromToday, 'hi')} दिन शेष`,
                            `En ${formatNumber(doubleAge.daysFromToday, 'es')} días`
                          )}
                    </div>
                  </div>
                )}

                {combined && (
                  <div className="bg-white border border-slate-200/90 rounded-2xl p-5">
                    <div className="text-xs font-semibold text-navy-800 uppercase tracking-wide">
                      {t(lang, 'দুজনের সম্মিলিত বয়স', 'Combined age')}
                    </div>
                    <div className="text-xl font-bold text-slate-900 mt-2 tabular-nums">
                      {t4(
                        lang,
                        `${formatNumber(combined.approxYears, 'bn')} বছর ${formatNumber(combined.remDays, 'bn')} দিন`,
                        `${formatNumber(combined.approxYears, 'en')} yrs ${formatNumber(combined.remDays, 'en')} days`,
                        `${formatNumber(combined.approxYears, 'hi')} वर्ष ${formatNumber(combined.remDays, 'hi')} दिन`,
                        `${formatNumber(combined.approxYears, 'es')} años ${formatNumber(combined.remDays, 'es')} días`
                      )}
                    </div>
                    <div className="text-xs text-slate-600 mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                      <span>
                        {t(lang, 'মোট দিন:', 'Total days:')}{' '}
                        <strong className="font-semibold text-slate-900">
                          {formatNumber(combined.totalDays, lang)}
                        </strong>
                      </span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>
                        {t(lang, 'মোট সপ্তাহ:', 'Weeks:')}{' '}
                        <strong className="font-semibold text-slate-900">
                          {formatNumber(combined.totalWeeks, lang)}
                        </strong>
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}
            <NativeAdSlot placementId="age_diff_bottom" height={110} />
          </>
        )}
      </section>
    </div>
  );
}
