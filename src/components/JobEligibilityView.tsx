import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { Lang } from '../types';
import { checkJobEligibility, getTodayDate, toDateInputValue } from '../utils/ageCalc';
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

interface JobEligibilityViewProps {
  lang: Lang;
  defaultDob: string;
}

interface Preset {
  id: string;
  labelBn: string;
  labelEn: string;
  labelHi: string;
  labelEs: string;
  min: number;
  max: number | null;
}

const PRESETS: Preset[] = [
  { id: 'adult18', labelBn: 'প্রাপ্তবয়স্ক / ভোট (১৮+)', labelEn: 'Adult / Vote (18+)', labelHi: 'वयस्क / मतदान (18+)', labelEs: 'Adulto / Voto (18+)', min: 18, max: null },
  { id: 'grad21', labelBn: 'স্নাতক / চাকরি (২১+)', labelEn: 'Graduate / Role (21+)', labelHi: 'स्नातक / नौकरी (21+)', labelEs: 'Graduado / Empleo (21+)', min: 21, max: null },
  { id: 'std30', labelBn: 'সাধারণ (১৮–৩০)', labelEn: 'Standard (18–30)', labelHi: 'सामान्य (18–30)', labelEs: 'Estándar (18–30)', min: 18, max: 30 },
  { id: 'civil32', labelBn: 'সিভিল সার্ভিস / বিসিএস (২১–৩২)', labelEn: 'Civil Service (21–32)', labelHi: 'सिविल सेवा (21–32)', labelEs: 'Servicio Civil (21–32)', min: 21, max: 32 },
  { id: 'ext35', labelBn: 'সম্প্রসারিত (১৮–৩৫)', labelEn: 'Extended (18–35)', labelHi: 'विस्तारित (18–35)', labelEs: 'Extendido (18–35)', min: 18, max: 35 },
];

export function JobEligibilityView({ lang, defaultDob }: JobEligibilityViewProps) {
  const [dob, setDob] = useState(defaultDob || '2000-01-01');
  const [cutoff, setCutoff] = useState(toDateInputValue(getTodayDate()));
  const [minYears, setMinYears] = useState(18);
  const [maxYears, setMaxYears] = useState<number | null>(30);
  const [activePreset, setActivePreset] = useState<string>('std30');

  const isRangeInvalid = maxYears !== null && minYears > maxYears;

  const result = useMemo(
    () => (isRangeInvalid ? null : checkJobEligibility(dob, cutoff, minYears, maxYears)),
    [dob, cutoff, minYears, maxYears, isRangeInvalid]
  );

  const applyPreset = (p: Preset) => {
    setActivePreset(p.id);
    setMinYears(p.min);
    setMaxYears(p.max);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start animate-panel">
      {/* Input Panel */}
      <section className="lg:col-span-5 bg-white border border-slate-200/90 rounded-2xl p-6 sm:p-7">
        <h2 className="text-lg font-semibold text-slate-900">
          {t(lang, 'চাকরি ও পরীক্ষার বয়স যাচাই', 'Job & exam age check')}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {t(
            lang,
            'আবেদনের শেষ তারিখে আপনার বয়স সীমার মধ্যে আছে কি না তা যাচাই করুন।',
            'Verify whether your age meets minimum and maximum cutoff rules.'
          )}
        </p>

        {/* Presets */}
        <div className="mt-5">
          <div className="text-xs font-medium text-slate-500 mb-2">
            {t(lang, 'জনপ্রিয় বয়সসীমা', 'Common presets')}
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activePreset === p.id
                    ? 'bg-navy-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t4(lang, p.labelBn, p.labelEn, p.labelHi, p.labelEs)}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-5">
          <DateSelectorBar
            idPrefix="job-dob"
            lang={lang}
            label={t(lang, 'প্রার্থীর জন্ম তারিখ', 'Applicant date of birth')}
            value={dob}
            onChange={setDob}
            minYear={1900}
            maxYear={2100}
            variant="field"
            showWeekday
          />

          <DateSelectorBar
            idPrefix="job-cutoff"
            lang={lang}
            label={t(lang, 'বয়স গণনার শেষ তারিখ (কাট-অফ)', 'Cutoff / closing date')}
            value={cutoff}
            onChange={setCutoff}
            minYear={1900}
            maxYear={2100}
            variant="field"
            showWeekday
          />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="job-min" className="block text-sm font-medium text-slate-700 mb-2">
                {t(lang, 'সর্বনিম্ন বয়স (বছর)', 'Min age (years)')}
              </label>
              <input
                id="job-min"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                value={minYears === 0 ? '' : String(minYears)}
                placeholder="0"
                onChange={(e) => {
                  setActivePreset('custom');
                  const digits = e.target.value.replace(/\D/g, '');
                  setMinYears(digits === '' ? 0 : Math.min(100, Number(digits)));
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
              />
            </div>

            <div>
              <label htmlFor="job-max" className="block text-sm font-medium text-slate-700 mb-2">
                {t(lang, 'সর্বোচ্চ বয়স (বছর)', 'Max age (years)')}
              </label>
              <input
                id="job-max"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                disabled={maxYears === null}
                value={maxYears === null ? '' : maxYears === 0 ? '' : String(maxYears)}
                placeholder={maxYears === null ? t(lang, 'সীমা নেই', 'No limit') : '0'}
                onChange={(e) => {
                  setActivePreset('custom');
                  const digits = e.target.value.replace(/\D/g, '');
                  setMaxYears(digits === '' ? null : Math.min(120, Number(digits)));
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-base tabular-nums disabled:bg-slate-50 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={maxYears === null}
              onChange={(e) => {
                setActivePreset('custom');
                setMaxYears(e.target.checked ? null : Math.max(minYears, 30));
              }}
              className="w-4 h-4 accent-navy-800 rounded"
            />
            {t(lang, 'সর্বোচ্চ বয়সের কোনো সীমা নেই', 'No maximum age limit')}
          </label>
        </div>
      </section>

      {/* Verdict Panel */}
      <section className="lg:col-span-7 space-y-6">
        {isRangeInvalid ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-8 text-center">
            <p className="text-base font-medium text-amber-900">
              {t(
                lang,
                'সর্বনিম্ন বয়স সর্বোচ্চ বয়সের চেয়ে বেশি হতে পারে না।',
                'Minimum age cannot be greater than maximum age.'
              )}
            </p>
          </div>
        ) : !result ? (
          <div className="bg-white border border-slate-200/90 rounded-2xl p-8 text-center">
            <p className="text-base text-slate-600">
              {t(
                lang,
                'সঠিক জন্ম তারিখ এবং কাট-অফ তারিখ নির্বাচন করুন।',
                'Select a valid date of birth and cutoff date.'
              )}
            </p>
          </div>
        ) : (
          <>
            <div
              className={`rounded-2xl p-6 sm:p-8 border ${
                result.status === 'eligible'
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                  : result.status === 'too_young'
                  ? 'bg-amber-50/80 border-amber-200 text-amber-950'
                  : 'bg-rose-50/80 border-rose-200 text-rose-950'
              }`}
            >
              <div className="flex items-start gap-4">
                {result.status === 'eligible' ? (
                  <CheckCircle2 className="w-8 h-8 text-emerald-700 shrink-0 mt-0.5" />
                ) : result.status === 'too_young' ? (
                  <Clock className="w-8 h-8 text-amber-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-8 h-8 text-rose-700 shrink-0 mt-0.5" />
                )}

                <div>
                  <div className="text-xs font-medium opacity-75">
                    {t(lang, 'যাচাইয়ের ফলাফল', 'Eligibility result')}
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-bold mt-1">
                    {result.status === 'eligible'
                      ? t(lang, 'আবেদনের জন্য যোগ্য', 'Eligible to apply')
                      : result.status === 'too_young'
                      ? t(lang, 'সর্বনিম্ন বয়সের চেয়ে কম', 'Below minimum age')
                      : t(lang, 'বয়সসীমা অতিক্রম করেছে', 'Over maximum age limit')}
                  </h3>
                  <p className="text-sm sm:text-base mt-2 opacity-90 tabular-nums">
                    {t(lang, 'কাট-অফ তারিখে বয়স: ', 'Age on cutoff date: ')}
                    <strong className="font-semibold">
                      {formatYMD(
                        result.ageAtCutoff.years,
                        result.ageAtCutoff.months,
                        result.ageAtCutoff.days,
                        lang
                      )}
                    </strong>
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200/90 rounded-2xl p-6">
              <h3 className="text-base font-semibold text-slate-900 pb-3 border-b border-slate-100">
                {t(lang, 'গুরুত্বপূর্ণ তারিখ ও হিসাব', 'Key dates & margins')}
              </h3>
              <dl className="divide-y divide-slate-100 text-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3.5">
                  <dt className="text-slate-600">
                    {t(
                      lang,
                      `ন্যূনতম বয়স (${toLocalDigits(minYears, 'bn')} বছর) পূর্ণ হবে`,
                      `Reaches minimum age (${minYears} yrs)`,
                      `न्यूनतम आयु (${minYears} वर्ष) पूरी होगी`,
                      `Alcanza edad mínima (${minYears} años)`
                    )}
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {formatDisplayDate(result.minEligibleDate, lang)} ·{' '}
                    <span className="font-normal text-slate-500">
                      {getWeekdayName(result.minEligibleDate.getDay(), lang)}
                    </span>
                  </dd>
                </div>

                {maxYears !== null && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3.5">
                    <dt className="text-slate-600">
                      {t(
                        lang,
                        `সর্বোচ্চ বয়স (${toLocalDigits(maxYears, 'bn')} বছর) শেষ হবে`,
                        `Reaches maximum age (${maxYears} yrs)`,
                        `अधिकतम आयु (${maxYears} वर्ष) पूरी होगी`,
                        `Alcanza edad máxima (${maxYears} años)`
                      )}
                    </dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">
                      {formatDisplayDate(result.maxEligibleDate, lang)} ·{' '}
                      <span className="font-normal text-slate-500">
                        {getWeekdayName(result.maxEligibleDate.getDay(), lang)}
                      </span>
                    </dd>
                  </div>
                )}

                {result.status === 'eligible' && result.diffFromMax && result.daysToMax !== undefined && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3.5">
                    <dt className="text-slate-600">
                      {t(lang, 'সর্বোচ্চ সীমা পর্যন্ত সময় বাকি', 'Time remaining before max limit')}
                    </dt>
                    <dd className="font-semibold text-emerald-700 tabular-nums">
                      {formatYMD(
                        result.diffFromMax.years,
                        result.diffFromMax.months,
                        result.diffFromMax.days,
                        lang
                      )}{' '}
                      <span className="font-normal text-slate-500">
                        ({formatNumber(result.daysToMax, lang)} {t(lang, 'দিন', 'days')})
                      </span>
                    </dd>
                  </div>
                )}

                {result.status === 'too_young' && result.diffFromMin && result.daysToMin !== undefined && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3.5">
                    <dt className="text-slate-600">
                      {t(lang, 'যোগ্য হতে আরও সময় লাগবে', 'Time until eligible')}
                    </dt>
                    <dd className="font-semibold text-amber-800 tabular-nums">
                      {formatYMD(
                        result.diffFromMin.years,
                        result.diffFromMin.months,
                        result.diffFromMin.days,
                        lang
                      )}{' '}
                      <span className="font-normal text-slate-500">
                        ({formatNumber(result.daysToMin, lang)} {t(lang, 'দিন', 'days')})
                      </span>
                    </dd>
                  </div>
                )}

                {result.status === 'over_limit' && result.diffFromMax && result.daysToMax !== undefined && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3.5">
                    <dt className="text-slate-600">
                      {t(lang, 'সীমার চেয়ে বয়স বেশি হয়েছে', 'Exceeded maximum limit by')}
                    </dt>
                    <dd className="font-semibold text-rose-700 tabular-nums">
                      {formatYMD(
                        result.diffFromMax.years,
                        result.diffFromMax.months,
                        result.diffFromMax.days,
                        lang
                      )}{' '}
                      <span className="font-normal text-slate-500">
                        ({formatNumber(Math.abs(result.daysToMax), lang)} {t(lang, 'দিন', 'days')})
                      </span>
                    </dd>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 py-3.5">
                  <dt className="text-slate-600">
                    {t(lang, 'কাট-অফ তারিখে মোট দিন', 'Total days on cutoff date')}
                  </dt>
                  <dd className="font-semibold text-slate-900 tabular-nums">
                    {formatNumber(result.totalDaysAtCutoff, lang)} {t(lang, 'দিন', 'days')}
                  </dd>
                </div>
              </dl>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
