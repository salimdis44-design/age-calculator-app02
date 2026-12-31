import { useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { Lang } from '../types';
import { daysInMonth, getTodayDate, parseLocalDate, toDateInputValue } from '../utils/ageCalc';
import { SHORT_MONTHS, getWeekdayName, t, toLocalDigits } from '../utils/i18n';

interface DateSelectorBarProps {
  idPrefix: string;
  lang: Lang;
  value: string;
  onChange: (nextDateStr: string) => void;
  label?: string;
  minYear?: number;
  maxYear?: number;
  variant?: 'header' | 'field';
  showWeekday?: boolean;
  extraAction?: React.ReactNode;
}

/**
 * Reliable Day / Month / Year selector built with native <select> controls.
 * Avoids the buggy invisible `<input type="date">` overlay on Android WebView /
 * Capacitor APKs, automatically clamps invalid dates (e.g. Feb 30/31), and
 * renders crisp Bengali or English digits & month names consistently.
 */
export function DateSelectorBar({
  idPrefix,
  lang,
  value,
  onChange,
  label,
  minYear = 1800,
  maxYear = 2100,
  variant = 'field',
  showWeekday = false,
  extraAction,
}: DateSelectorBarProps) {
  const today = useMemo(() => getTodayDate(), []);
  const parsed = useMemo(() => parseLocalDate(value), [value]);

  const effectiveYear = parsed ? parsed.getFullYear() : today.getFullYear();
  const effectiveMonth = parsed ? parsed.getMonth() : today.getMonth(); // 0-indexed
  const effectiveDay = parsed ? parsed.getDate() : today.getDate();

  const effectiveMinYear = Math.min(minYear, effectiveYear);
  const effectiveMaxYear = Math.max(maxYear, effectiveYear);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = effectiveMaxYear; y >= effectiveMinYear; y -= 1) {
      list.push(y);
    }
    return list;
  }, [effectiveMinYear, effectiveMaxYear]);

  const maxDays = daysInMonth(effectiveYear, effectiveMonth);
  const days = useMemo(
    () => Array.from({ length: maxDays }, (_, idx) => idx + 1),
    [maxDays]
  );

  const commit = (nextY: number, nextM: number, nextD: number) => {
    const clampedDay = Math.min(nextD, daysInMonth(nextY, nextM));
    onChange(toDateInputValue(new Date(nextY, nextM, clampedDay)));
  };

  const isHeader = variant === 'header';

  const selectWrapperClass = isHeader
    ? 'relative flex-1 min-w-0 h-full flex items-center'
    : 'relative flex-1 min-w-0 h-full flex items-center';

  const selectClass = isHeader
    ? 'w-full h-full appearance-none bg-transparent pl-2 pr-6 text-center text-slate-900 font-semibold text-sm sm:text-base tabular-nums focus:outline-none cursor-pointer'
    : 'w-full h-full appearance-none bg-transparent pl-2 pr-6 text-center text-slate-900 font-semibold text-sm sm:text-[15px] tabular-nums focus:outline-none cursor-pointer';

  const containerClass = isHeader
    ? 'bg-white rounded-full h-12 sm:h-[52px] px-2 sm:px-3 flex items-center shadow-sm border border-transparent focus-within:ring-2 focus-within:ring-sky-300'
    : 'bg-white rounded-xl h-[48px] px-1.5 sm:px-2 flex items-center border border-slate-300 focus-within:ring-2 focus-within:ring-navy-600/30 focus-within:border-navy-800';

  return (
    <div>
      {(label || extraAction || showWeekday) && (
        <div
          className={`flex items-center justify-between gap-2 mb-1.5 ${
            isHeader ? 'text-white text-sm font-medium px-1' : 'text-slate-700 text-sm font-medium'
          }`}
        >
          {label ? (
            <label htmlFor={`${idPrefix}-day`} className="cursor-pointer">
              {label}
            </label>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-3 shrink-0">
            {extraAction}
            {showWeekday && parsed && (
              <span
                className={
                  isHeader
                    ? 'text-sky-100 text-xs sm:text-sm font-normal'
                    : 'text-slate-500 text-xs font-normal'
                }
              >
                {getWeekdayName(parsed.getDay(), lang)}
              </span>
            )}
          </div>
        </div>
      )}

      <div className={containerClass} role="group" aria-label={label || t(lang, 'তারিখ নির্বাচন', 'Select date')}>
        {/* Day */}
        <div className={selectWrapperClass}>
          <select
            id={`${idPrefix}-day`}
            aria-label={t(lang, 'দিন', 'Day')}
            value={Math.min(effectiveDay, maxDays)}
            onChange={(e) => commit(effectiveYear, effectiveMonth, Number(e.target.value))}
            className={selectClass}
          >
            {days.map((d) => (
              <option key={d} value={d}>
                {toLocalDigits(String(d).padStart(2, '0'), lang)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>

        <span className="h-5 w-px bg-slate-200 shrink-0" aria-hidden="true" />

        {/* Month */}
        <div className="relative flex-[1.25] min-w-0 h-full flex items-center">
          <select
            id={`${idPrefix}-month`}
            aria-label={t(lang, 'মাস', 'Month')}
            value={effectiveMonth}
            onChange={(e) => commit(effectiveYear, Number(e.target.value), effectiveDay)}
            className={selectClass}
          >
            {SHORT_MONTHS[lang].map((mName, idx) => (
              <option key={idx} value={idx}>
                {mName}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>

        <span className="h-5 w-px bg-slate-200 shrink-0" aria-hidden="true" />

        {/* Year */}
        <div className="relative flex-[1.15] min-w-0 h-full flex items-center">
          <select
            id={`${idPrefix}-year`}
            aria-label={t(lang, 'বছর', 'Year')}
            value={effectiveYear}
            onChange={(e) => commit(Number(e.target.value), effectiveMonth, effectiveDay)}
            className={selectClass}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {toLocalDigits(y, lang)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}
