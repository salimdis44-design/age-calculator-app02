import { useMemo, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { Lang } from '../types';
import {
  addDays,
  addMonthsClamped,
  addYearsClamped,
  diffInCalendarDays,
  getTodayDate,
  isLeapYear,
  parseLocalDate,
  toBanglaDate,
  toDateInputValue,
} from '../utils/ageCalc';
import {
  getDayOfYear,
  getDaysInYear,
  getDaysLeftInYear,
  getISOWeekNumber,
  getQuarter,
} from '../utils/funExtras';
import {
  formatDisplayDate,
  formatNumber,
  getWeekdayName,
  t,
  toLocalDigits,
} from '../utils/i18n';
import { DateSelectorBar } from './DateSelectorBar';
import { NativeAdSlot } from './NativeAdSlot';

interface DateMathViewProps {
  lang: Lang;
  defaultDate: string;
}

export function DateMathView({ lang, defaultDate }: DateMathViewProps) {
  const todayStr = toDateInputValue(getTodayDate());
  const [baseDate, setBaseDate] = useState(defaultDate || todayStr);
  const [op, setOp] = useState<'add' | 'sub'>('add');
  const [years, setYears] = useState(0);
  const [months, setMonths] = useState(0);
  const [weeks, setWeeks] = useState(0);
  const [days, setDays] = useState(100);

  const computed = useMemo(() => {
    const start = parseLocalDate(baseDate);
    if (!start) return null;

    const sign = op === 'add' ? 1 : -1;
    let target = new Date(start.getTime());
    if (years > 0) target = addYearsClamped(target, sign * years);
    if (months > 0) target = addMonthsClamped(target, sign * months);
    const totalExtraDays = weeks * 7 + days;
    if (totalExtraDays > 0) target = addDays(target, sign * totalExtraDays);

    return {
      start,
      target,
      totalDaysDelta: Math.abs(diffInCalendarDays(start, target)),
      bangla: toBanglaDate(target),
    };
  }, [baseDate, op, years, months, weeks, days]);

  const handleReset = () => {
    setBaseDate(todayStr);
    setYears(0);
    setMonths(0);
    setWeeks(0);
    setDays(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start animate-panel">
      {/* Inputs */}
      <section className="lg:col-span-6 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h2 className="text-base font-semibold text-navy-900">
            {t(lang, 'তারিখ যোগ বা বিয়োগ করুন', 'Add or subtract from a date')}
          </h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs font-medium text-navy-800 hover:text-navy-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t(lang, 'রিসেট', 'Reset')}
          </button>
        </div>

        <div className="mt-5 space-y-5">
          <DateSelectorBar
            idPrefix="dm-base"
            lang={lang}
            label={t(lang, 'মূল তারিখ', 'Starting date')}
            value={baseDate}
            onChange={setBaseDate}
            minYear={1800}
            maxYear={2100}
            variant="field"
            showWeekday
            extraAction={
              <button
                type="button"
                onClick={() => setBaseDate(todayStr)}
                className="text-xs font-medium text-navy-800 hover:underline cursor-pointer"
              >
                {t(lang, 'আজকের তারিখ', 'Use today')}
              </button>
            }
          />

          {/* Operation toggle */}
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setOp('add')}
              className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                op === 'add'
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Plus className="w-4 h-4" />
              {t(lang, 'যোগ করুন', 'Add')}
            </button>
            <button
              type="button"
              onClick={() => setOp('sub')}
              className={`min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                op === 'sub'
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Minus className="w-4 h-4" />
              {t(lang, 'বিয়োগ করুন', 'Subtract')}
            </button>
          </div>

          {/* Duration inputs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { id: 'dm-y', label: t(lang, 'বছর', 'Years'), val: years, set: setYears, max: 200 },
              { id: 'dm-m', label: t(lang, 'মাস', 'Months'), val: months, set: setMonths, max: 1200 },
              { id: 'dm-w', label: t(lang, 'সপ্তাহ', 'Weeks'), val: weeks, set: setWeeks, max: 5200 },
              { id: 'dm-d', label: t(lang, 'দিন', 'Days'), val: days, set: setDays, max: 36500 },
            ].map((field) => (
              <div key={field.id}>
                <label
                  htmlFor={field.id}
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  {field.label}
                </label>
                <input
                  id={field.id}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={field.val === 0 ? '' : String(field.val)}
                  placeholder="0"
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '');
                    field.set(digits === '' ? 0 : Math.min(field.max, Number(digits)));
                  }}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold tabular-nums text-center focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
                />
              </div>
            ))}
          </div>

          {/* Quick presets */}
          <div>
            <div className="text-xs text-slate-500 mb-2">
              {t(lang, 'দ্রুত হিসাব', 'Quick presets')}
            </div>
            <div className="flex flex-wrap gap-2">
              {[
                { label: t(lang, '+ ৩০ দিন', '+30 days'), y: 0, m: 0, w: 0, d: 30 },
                { label: t(lang, '+ ৯০ দিন', '+90 days'), y: 0, m: 0, w: 0, d: 90 },
                { label: t(lang, '+ ১৮০ দিন', '+180 days'), y: 0, m: 0, w: 0, d: 180 },
                { label: t(lang, '+ ৫ বছর', '+5 years'), y: 5, m: 0, w: 0, d: 0 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setOp('add');
                    setYears(p.y);
                    setMonths(p.m);
                    setWeeks(p.w);
                    setDays(p.d);
                  }}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-medium text-slate-700 cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Result Card */}
      <section className="lg:col-span-6">
        {computed ? (
          <div className="bg-navy-800 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
            <div className="text-sm font-medium text-sky-200">
              {op === 'add'
                ? t(lang, 'যোগ করার পর ফলাফল তারিখ', 'Resulting date after adding')
                : t(lang, 'বিয়োগ করার পর ফলাফল তারিখ', 'Resulting date after subtracting')}
            </div>

            <div className="text-3xl sm:text-4xl font-bold tracking-tight mt-3 tabular-nums">
              {formatDisplayDate(computed.target, lang)}
            </div>

            <div className="text-lg text-sky-100 mt-1.5 font-medium">
              {getWeekdayName(computed.target.getDay(), lang)}
            </div>

            <div className="mt-6 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-sky-100/90 tabular-nums">
              <span>
                {t(lang, 'বাংলা তারিখ:', 'Bangla date:')}{' '}
                <strong className="font-semibold text-white">
                  {lang === 'bn'
                    ? `${toLocalDigits(computed.bangla.day, 'bn')} ${computed.bangla.monthNameBn} ${toLocalDigits(computed.bangla.year, 'bn')}`
                    : `${computed.bangla.day} ${computed.bangla.monthNameEn} ${computed.bangla.year}`}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-300/40">
                ·
              </span>
              <span>
                {t(lang, 'মোট ব্যবধান:', 'Total days:')}{' '}
                <strong className="font-semibold text-white">
                  {formatNumber(computed.totalDaysDelta, lang)} {t(lang, 'দিন', 'days')}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-300/40">
                ·
              </span>
              <span>
                {t(lang, 'শুরু:', 'From:')} {formatDisplayDate(computed.start, lang)}
              </span>
            </div>

            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-100/85 tabular-nums">
              <span>
                {t(lang, 'প্রান্তিক:', 'Quarter:')}{' '}
                <strong className="font-semibold text-white">
                  Q{toLocalDigits(getQuarter(computed.target), lang)}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-300/40">·</span>
              <span>
                {t(lang, 'সপ্তাহ (ISO):', 'ISO week:')}{' '}
                <strong className="font-semibold text-white">
                  W{toLocalDigits(getISOWeekNumber(computed.target), lang)}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-300/40">·</span>
              <span>
                {t(lang, 'বছরের দিন:', 'Day of year:')}{' '}
                <strong className="font-semibold text-white">
                  {toLocalDigits(getDayOfYear(computed.target), lang)}/
                  {toLocalDigits(getDaysInYear(computed.target.getFullYear()), lang)}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-300/40">·</span>
              <span>
                {t(lang, 'বছর শেষ হতে বাকি:', 'Days left in year:')}{' '}
                <strong className="font-semibold text-white">
                  {formatNumber(getDaysLeftInYear(computed.target), lang)} {t(lang, 'দিন', 'days')}
                </strong>
              </span>
              <span aria-hidden="true" className="text-sky-300/40">·</span>
              <span className="font-medium text-white">
                {isLeapYear(computed.target.getFullYear())
                  ? t(lang, 'লিপ ইয়ার (৩৬৬ দিন)', 'Leap year (366 days)')
                  : t(lang, 'সাধারণ বছর (৩৬৫ দিন)', 'Common year (365 days)')}
              </span>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-slate-200/70">
            <p className="text-slate-600">
              {t(lang, 'সঠিক তারিখ নির্বাচন করুন।', 'Select a valid starting date.')}
            </p>
          </div>
        )}
        <div className="mt-5">
          <NativeAdSlot placementId="date_math_bottom" height={110} />
        </div>
      </section>
    </div>
  );
}
