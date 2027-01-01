import { useMemo, useState } from 'react';
import { Briefcase, CalendarCheck } from 'lucide-react';
import { Lang } from '../types';
import {
  calcRetirement,
  getTodayDate,
  toDateInputValue,
} from '../utils/ageCalc';
import {
  GLOBAL_HOLIDAY_COUNTRIES,
  calcWorkingDaysWithHolidays,
} from '../utils/globalTools';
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

interface WorkAndRetirementViewProps {
  lang: Lang;
  defaultDob: string;
}

const WEEKEND_OPTIONS = [
  { id: 'intl', labelBn: 'শনি–রবি (বিশ্বব্যাপী)', labelEn: 'Sat–Sun (Global)', labelHi: 'शनि–रवि (वैश्विक)', labelEs: 'Sáb–Dom (Global)', days: [6, 0] },
  { id: 'friSat', labelBn: 'শুক্র–শনি (মধ্যপ্রাচ্য / বিডি)', labelEn: 'Fri–Sat (MENA / BD)', labelHi: 'शुक्र–शनि (MENA / BD)', labelEs: 'Vie–Sáb (MENA / BD)', days: [5, 6] },
  { id: 'fri', labelBn: 'শুধু শুক্রবার', labelEn: 'Friday only', labelHi: 'केवल शुक्रवार', labelEs: 'Solo viernes', days: [5] },
  { id: 'sun', labelBn: 'শুধু রবিবার', labelEn: 'Sunday only', labelHi: 'केवल रविवार', labelEs: 'Solo domingo', days: [0] },
];

export function WorkAndRetirementView({
  lang,
  defaultDob,
}: WorkAndRetirementViewProps) {
  const todayStr = toDateInputValue(getTodayDate());

  // Retirement state
  const [retDob, setRetDob] = useState(defaultDob || '1990-01-01');
  const [retAge, setRetAge] = useState<number>(65);

  // Working days state
  const [workStart, setWorkStart] = useState(todayStr);
  const [workEnd, setWorkEnd] = useState(() => {
    const d = getTodayDate();
    d.setDate(d.getDate() + 30);
    return toDateInputValue(d);
  });
  const [weekendPreset, setWeekendPreset] = useState<string>(
    lang === 'bn' ? 'friSat' : 'intl'
  );
  const [countryCode, setCountryCode] = useState<string>(lang === 'bn' ? 'BD' : 'US');

  const weekendIndices =
    WEEKEND_OPTIONS.find((w) => w.id === weekendPreset)?.days || [6, 0];

  const retResult = useMemo(
    () => calcRetirement(retDob, retAge, todayStr, weekendIndices),
    [retDob, retAge, todayStr, weekendIndices]
  );

  const workResult = useMemo(
    () => calcWorkingDaysWithHolidays(workStart, workEnd, weekendIndices, countryCode),
    [workStart, workEnd, weekendIndices, countryCode]
  );

  const selectedCountry = GLOBAL_HOLIDAY_COUNTRIES.find((c) => c.code === countryCode);

  return (
    <div className="space-y-6 animate-panel">
      {/* Section 1: Retirement / PRL Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <Briefcase className="w-5 h-5 text-navy-800" />
            <h2 className="text-base sm:text-lg font-semibold text-navy-900">
              {t(lang, 'অবসর ও অবসর-পূর্ব সময় হিসাব', 'Retirement Planner')}
            </h2>
          </div>

          <div className="mt-5 space-y-5">
            <DateSelectorBar
              idPrefix="ret-dob"
              lang={lang}
              label={t(lang, 'জন্ম তারিখ', 'Date of birth')}
              value={retDob}
              onChange={setRetDob}
              minYear={1940}
              maxYear={2100}
              variant="field"
              showWeekday
            />

            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">
                {t(lang, 'অবসরের বয়সসীমা', 'Retirement age')}
              </div>
              <div className="flex flex-wrap gap-2 mb-3">
                {[
                  { age: 59, bn: '৫৯ (সরকারি/SA)', en: '59 (SA / Govt)', hi: '59 (सरकारी/SA)', es: '59 (Gobierno/SA)' },
                  { age: 60, bn: '৬০ (সাধারণ)', en: '60 (Common)', hi: '60 (सामान्य)', es: '60 (Común)' },
                  { age: 62, bn: '৬২ (আগাম)', en: '62 (Early)', hi: '62 (जल्दी)', es: '62 (Anticipada)' },
                  { age: 65, bn: '৬৫ (বৈশ্বিক)', en: '65 (Global)', hi: '65 (वैश्विक)', es: '65 (Global)' },
                  { age: 67, bn: '৬৭ (পূর্ণ/EU·US)', en: '67 (Full EU/US)', hi: '67 (पूर्ण EU/US)', es: '67 (Completa EU/US)' },
                ].map((preset) => (
                  <button
                    key={preset.age}
                    type="button"
                    onClick={() => setRetAge(preset.age)}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      retAge === preset.age
                        ? 'bg-navy-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t4(lang, preset.bn, preset.en, preset.hi, preset.es)}
                  </button>
                ))}
              </div>
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label={t(lang, 'কাস্টম অবসরের বয়স', 'Custom retirement age')}
                value={retAge === 0 ? '' : String(retAge)}
                placeholder="59"
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '');
                  setRetAge(digits === '' ? 0 : Math.min(99, Number(digits)));
                }}
                className="w-28 min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
              />
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {retResult ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70 space-y-5">
              <div className="bg-navy-800 text-white rounded-2xl p-5 sm:p-6">
                <div className="text-xs sm:text-sm text-sky-200">
                  {retResult.isRetired
                    ? t(lang, 'অবসর সম্পন্ন হয়েছে', 'Retirement date passed')
                    : retResult.isInPRL
                    ? t(lang, 'অবসরের শেষ ১ বছর চলছে (PRL / প্রস্তুতি)', 'Final year before retirement')
                    : t(lang, 'পূর্ণ অবসরের তারিখ', 'Target retirement date')}
                </div>
                <div className="text-2xl sm:text-3xl font-bold mt-1.5 tabular-nums">
                  {formatDisplayDate(retResult.retirementDate, lang)}
                </div>
                <div className="text-sm text-sky-100 mt-1">
                  {getWeekdayName(retResult.retirementDate.getDay(), lang)}
                </div>

                <div className="mt-4 h-2 w-full rounded-full bg-white/15 overflow-hidden">
                  <div
                    className="h-full bg-sky-300 rounded-full transition-all duration-300"
                    style={{ width: `${retResult.progressPercent}%` }}
                  />
                </div>
                <div className="mt-1.5 text-xs text-sky-100/85 tabular-nums">
                  {t(
                    lang,
                    `অবসরের পথ অতিক্রান্ত: ${toLocalDigits(retResult.progressPercent, 'bn')}%`,
                    `Progress toward retirement: ${retResult.progressPercent}%`,
                    `सेवानिवृत्ति की प्रगति: ${retResult.progressPercent}%`,
                    `Progreso hacia la jubilación: ${retResult.progressPercent}%`
                  )}
                </div>
              </div>

              <dl className="divide-y divide-slate-100 text-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3">
                  <dt className="text-slate-600">
                    {retResult.isRetired
                      ? t(lang, 'অবসরের পর অতিক্রান্ত সময়', 'Time since retirement')
                      : t(lang, 'অবসর পর্যন্ত বাকি সময়', 'Time remaining to retire')}
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {formatYMD(
                      retResult.remainingYMD.years,
                      retResult.remainingYMD.months,
                      retResult.remainingYMD.days,
                      lang
                    )}
                  </dd>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3">
                  <dt className="text-slate-600">
                    {t(lang, 'অবসর-পূর্ব সময় / PRL (১ বছর আগে)', 'Pre-retirement window (1 yr before)')}
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {formatDisplayDate(retResult.prlStartDate, lang)}
                  </dd>
                </div>

                {!retResult.isRetired && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3">
                    <dt className="text-slate-600">
                      {t(
                        lang,
                        'আনুমানিক বাকি কর্মদিবস (সাপ্তাহিক ছুটি বাদে)',
                        'Est. working days left (excl. weekends)'
                      )}
                    </dt>
                    <dd className="font-semibold text-navy-800 tabular-nums">
                      {formatNumber(retResult.remainingWorkingDays, lang)}{' '}
                      {t(lang, 'দিন', 'days')}
                    </dd>
                  </div>
                )}
              </dl>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200/70 text-slate-600">
              {t(lang, 'সঠিক জন্ম তারিখ ও অবসরের বয়স দিন।', 'Enter a valid birth date and retirement age.')}
            </div>
          )}
        </div>
      </section>

      {/* Section 2: Working Days Calculator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <CalendarCheck className="w-5 h-5 text-navy-800" />
            <h2 className="text-base sm:text-lg font-semibold text-navy-900">
              {t(lang, 'কর্মদিবস (Working Days) হিসাব', 'Working Days Calculator')}
            </h2>
          </div>

          <div className="mt-5 space-y-5">
            <DateSelectorBar
              idPrefix="work-start"
              lang={lang}
              label={t(lang, 'শুরুর তারিখ', 'Start date')}
              value={workStart}
              onChange={setWorkStart}
              minYear={1950}
              maxYear={2100}
              variant="field"
              showWeekday
            />

            <DateSelectorBar
              idPrefix="work-end"
              lang={lang}
              label={t(lang, 'শেষের তারিখ', 'End date')}
              value={workEnd}
              onChange={setWorkEnd}
              minYear={1950}
              maxYear={2100}
              variant="field"
              showWeekday
            />

            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">
                {t(lang, 'সাপ্তাহিক ছুটি', 'Weekend days')}
              </div>
              <div className="flex flex-wrap gap-2">
                {WEEKEND_OPTIONS.map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWeekendPreset(w.id)}
                    className={`min-h-[36px] px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      weekendPreset === w.id
                        ? 'bg-navy-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t4(lang, w.labelBn, w.labelEn, w.labelHi, w.labelEs)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="work-country"
                className="block text-xs font-medium text-slate-500 mb-1.5"
              >
                {t(lang, 'সরকারি ছুটি বাদ দিন (দেশ অনুযায়ী)', 'Subtract Public Holidays (by Country)')}
              </label>
              <select
                id="work-country"
                value={countryCode}
                onChange={(e) => {
                  const nextCode = e.target.value;
                  setCountryCode(nextCode);
                  const found = GLOBAL_HOLIDAY_COUNTRIES.find((c) => c.code === nextCode);
                  if (found) setWeekendPreset(found.defaultWeekend);
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
              >
                {GLOBAL_HOLIDAY_COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {lang === 'bn' ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {workResult ? (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="text-xs font-medium text-slate-500">
                    {t(lang, 'কর্মদিবস', 'Working')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-navy-800 tabular-nums mt-1">
                    {formatNumber(workResult.workingDays, lang)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="text-xs font-medium text-slate-500">
                    {t(lang, 'সাপ্তাহিক ছুটি', 'Weekends')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
                    {formatNumber(workResult.weekendDays, lang)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="text-xs font-medium text-slate-500">
                    {t(lang, 'সরকারি ছুটি', 'Holidays')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
                    {formatNumber(workResult.holidayDaysOnWorkdays, lang)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                  <div className="text-xs font-medium text-slate-500">
                    {t(lang, 'মোট দিন', 'Total Days')}
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums mt-1">
                    {formatNumber(workResult.totalDaysInclusive, lang)}
                  </div>
                </div>
              </div>

              {workResult.matchedHolidays.length > 0 && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-3.5 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700">
                    {t(lang, 'এই সময়ে পড়া সরকারি ছুটিসমূহ:', 'Public holidays in this range:')}
                  </div>
                  <ul className="divide-y divide-slate-200/60 max-h-36 overflow-y-auto text-xs">
                    {workResult.matchedHolidays.map((h) => (
                      <li key={h.dateStr} className="py-1.5 flex items-center justify-between gap-2">
                        <span className="text-slate-800 truncate">{h.name}</span>
                        <span className="text-slate-500 tabular-nums shrink-0">{h.dateStr}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="text-xs text-slate-500 leading-relaxed">
                {selectedCountry?.hasLunarNote
                  ? t(
                      lang,
                      'নোট: শুরু ও শেষের তারিখসহ হিসাব করা হয়েছে। নির্ধারিত ও নিয়মভিত্তিক সরকারি ছুটি বাদ দেওয়া হয়েছে; চাঁদনির্ভর (ঈদ/চন্দ্রবর্ষ) ছুটি স্থানীয় ঘোষণার ওপর ভিত্তি করে আলাদাভাবে যোগ হতে পারে।',
                      'Note: Fixed and rule-based public holidays are deducted automatically. Lunar-based holidays (e.g. Eid, Lunar New Year) vary locally and are not auto-subtracted.'
                    )
                  : t(
                      lang,
                      'নোট: শুরু ও শেষের তারিখসহ সাপ্তাহিক ও নির্ধারিত সরকারি ছুটি বাদ দিয়ে হিসাব করা হয়েছে।',
                      'Note: Both start and end dates are included, with weekends and national fixed/rule-based holidays deducted.'
                    )}
              </p>
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
