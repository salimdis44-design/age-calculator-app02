import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronRight,
  Copy,
  Download,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { CalcMode, FamousPerson, Lang, SavedBirthday } from '../types';
import {
  CURATED_FAMOUS_PEOPLE,
  fetchFamousBirthdaysByDate,
} from '../data/famousPeople';
import {
  calculateAge,
  getTodayDate,
  isLeapYear,
  parseLocalDate,
  toDateInputValue,
} from '../utils/ageCalc';
import {
  getBirthstone,
  getChineseZodiac,
  getGeneration,
} from '../utils/funExtras';
import {
  formatCompactBirthday,
  formatNumber,
  getWeekdayName,
  t,
  toLocalDigits,
} from '../utils/i18n';
import {
  buildAgeShareText,
  copyToClipboard,
  downloadAgeCardPng,
} from '../utils/shareCard';
import { JobEligibilityView } from './JobEligibilityView';
import { AgeDifferenceView } from './AgeDifferenceView';
import { DateMathView } from './DateMathView';
import { PWAInstallButton } from './PWAInstallButton';
import { recordActionAndMaybeShowInterstitial } from '../services/admob';

interface AgeCalculatorViewProps {
  lang: Lang;
  dob: string;
  setDob: (val: string) => void;
  asOf: string;
  setAsOf: (val: string) => void;
  personName: string;
  setPersonName: (val: string) => void;
  onQuickSave: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onOpenFamousForDate: (month: number, day: number) => void;
  onNotify: (msg: string) => void;
}

export function AgeCalculatorView({
  lang,
  dob,
  setDob,
  asOf,
  setAsOf,
  personName,
  setPersonName,
  onQuickSave,
  onOpenFamousForDate,
  onNotify,
}: AgeCalculatorViewProps) {
  const [mode, setMode] = useState<CalcMode>('age');
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [saveNameDraft, setSaveNameDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [nowTime, setNowTime] = useState(() => new Date());
  const [famousPreview, setFamousPreview] = useState<FamousPerson[]>([]);
  const [expandedFamousId, setExpandedFamousId] = useState<string | null>(null);

  const dobInputRef = useRef<HTMLInputElement>(null);
  const asOfInputRef = useRef<HTMLInputElement>(null);

  const todayStr = toDateInputValue(getTodayDate());
  const isAsOfToday = asOf === todayStr;

  useEffect(() => {
    if (!isAsOfToday || mode !== 'age') return;
    const timer = window.setInterval(() => setNowTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [isAsOfToday, mode]);

  const result = useMemo(() => calculateAge(dob, asOf), [dob, asOf]);
  const dobParsed = useMemo(() => parseLocalDate(dob), [dob]);
  const asOfParsed = useMemo(() => parseLocalDate(asOf), [asOf]);

  useEffect(() => {
    if (!dobParsed) return;
    const m = dobParsed.getMonth() + 1;
    const d = dobParsed.getDate();

    const instant = CURATED_FAMOUS_PEOPLE.filter((p) => p.month === m && p.day === d);
    setFamousPreview(instant.slice(0, 3));

    let active = true;
    fetchFamousBirthdaysByDate(m, d).then((list) => {
      if (active) setFamousPreview(list.slice(0, 3));
    });
    return () => {
      active = false;
    };
  }, [dobParsed?.getMonth(), dobParsed?.getDate()]);

  const openPicker = (ref: React.RefObject<HTMLInputElement | null>) => {
    const el = ref.current;
    if (!el) return;
    if (typeof el.showPicker === 'function') {
      try {
        el.showPicker();
        return;
      } catch {
        // Fallback to focus
      }
    }
    el.focus();
  };

  const handleOpenSavePrompt = () => {
    if (!result?.isValid) return;
    setSaveNameDraft(personName.trim());
    setShowSavePrompt(true);
  };

  const handleConfirmSave = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = saveNameDraft.trim();
    if (!clean) {
      onNotify(t(lang, 'একটি নাম লিখুন', 'Please enter a name'));
      return;
    }
    setPersonName(clean);
    onQuickSave({
      name: clean,
      dob,
      relation: 'family',
    });
    setShowSavePrompt(false);
  };

  const handleCopy = async () => {
    if (!result?.isValid) return;
    const text = buildAgeShareText(result, lang, personName);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      onNotify(t(lang, 'ফলাফল কপি হয়েছে', 'Age summary copied'));
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!result?.isValid) return;
    downloadAgeCardPng(result, lang, personName);
    onNotify(t(lang, 'কার্ড ডাউনলোড হচ্ছে', 'Downloading PNG card'));
    void recordActionAndMaybeShowInterstitial();
  };

  const handleShare = async () => {
    if (!result?.isValid) return;
    const text = buildAgeShareText(result, lang, personName);
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator'),
          text,
        });
        return;
      } catch {
        // User cancelled or share unsupported; fall back to clipboard
      }
    }
    const ok = await copyToClipboard(text);
    if (ok) {
      onNotify(t(lang, 'শেয়ার করার জন্য কপি হয়েছে', 'Copied to share'));
    }
  };

  const liveSecondsOfDay =
    nowTime.getHours() * 3600 + nowTime.getMinutes() * 60 + nowTime.getSeconds();

  const renderDateBar = (
    id: string,
    label: string,
    dateObj: Date | null,
    value: string,
    onChange: (v: string) => void,
    inputRef: React.RefObject<HTMLInputElement | null>,
    extraAction?: React.ReactNode
  ) => (
    <div>
      <div className="flex items-center justify-between text-white text-sm font-medium mb-1.5 px-1">
        <label htmlFor={id} className="cursor-pointer">
          {label}
        </label>
        <div className="flex items-center gap-3">
          {extraAction}
          <span className="text-sky-100 text-xs sm:text-sm font-normal">
            {dateObj ? getWeekdayName(dateObj.getDay(), lang) : ''}
          </span>
        </div>
      </div>

      <div
        onClick={() => openPicker(inputRef)}
        className="relative bg-white rounded-full h-12 sm:h-[52px] px-4 sm:px-6 flex items-center justify-between shadow-sm cursor-pointer hover:bg-sky-50/60 transition-colors"
      >
        <div className="flex-1 flex items-center justify-center gap-3 sm:gap-5 text-slate-900 font-semibold text-base sm:text-lg tabular-nums select-none">
          <span>
            {dateObj ? toLocalDigits(dateObj.getDate(), lang) : '--'}
          </span>
          <span className="text-slate-300 font-normal">-</span>
          <span>
            {dateObj ? toLocalDigits(dateObj.getMonth() + 1, lang) : '--'}
          </span>
          <span className="text-slate-300 font-normal">-</span>
          <span>
            {dateObj ? toLocalDigits(dateObj.getFullYear(), lang) : '----'}
          </span>
        </div>

        <Calendar className="w-5 h-5 text-navy-800 shrink-0" />

        <input
          ref={inputRef}
          id={id}
          type="date"
          min="1900-01-01"
          max="2100-12-31"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>
    </div>
  );

  return (
    <div className="animate-panel">
      {/* Signature Curved Deep Navy Input Header */}
      <div className="bg-navy-800 navy-curve-bottom pt-4 pb-8 sm:pt-5 sm:pb-10 -mx-4 px-4 sm:mx-0 sm:px-8 sm:rounded-b-3xl shadow-md">
        <div className="max-w-2xl mx-auto">
          {/* Compact mode switcher keeping Job Eligibility, Age Diff & Date Math accessible */}
          <div className="flex items-center justify-center gap-1 p-1 mb-5 rounded-full bg-navy-900/60 max-w-md mx-auto">
            {(
              [
                { id: 'age', bn: 'বয়স', en: 'Age' },
                { id: 'job', bn: 'চাকরি', en: 'Job Age' },
                { id: 'diff', bn: 'পার্থক্য', en: 'Compare' },
                { id: 'dateMath', bn: 'তারিখ ±', en: 'Date ±' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setMode(item.id)}
                className={`flex-1 min-h-[34px] px-2.5 sm:px-3 py-1 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  mode === item.id
                    ? 'bg-white text-navy-900 shadow-sm'
                    : 'text-sky-100 hover:text-white'
                }`}
              >
                {lang === 'bn' ? item.bn : item.en}
              </button>
            ))}
          </div>

          {mode === 'age' && (
            <div className="space-y-4">
              {renderDateBar(
                'calc-start-date',
                t(lang, 'শুরু (জন্ম তারিখ)', 'Start'),
                dobParsed,
                dob,
                setDob,
                dobInputRef
              )}

              {renderDateBar(
                'calc-end-date',
                t(lang, 'শেষ (হিসাবের তারিখ)', 'End'),
                asOfParsed,
                asOf,
                setAsOf,
                asOfInputRef,
                !isAsOfToday ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAsOf(todayStr);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-sky-200 hover:text-white whitespace-nowrap cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    {t(lang, 'আজ', 'Today')}
                  </button>
                ) : undefined
              )}
            </div>
          )}

          {mode === 'job' && (
            <p className="text-center text-sm text-sky-100 py-1">
              {t(
                lang,
                'সরকারি, বিসিএস, ব্যাংক বা যেকোনো আবেদনের কাট-অফ তারিখ অনুযায়ী বয়স যাচাই করুন',
                'Verify your eligibility against any job or exam cutoff date'
              )}
            </p>
          )}

          {mode === 'diff' && (
            <p className="text-center text-sm text-sky-100 py-1">
              {t(
                lang,
                'যেকোনো দুটি জন্ম তারিখের মধ্যকার নিখুঁত ব্যবধান জানুন',
                'Compare two birth dates side by side'
              )}
            </p>
          )}

          {mode === 'dateMath' && (
            <p className="text-center text-sm text-sky-100 py-1">
              {t(
                lang,
                'যেকোনো তারিখের সাথে বছর, মাস, সপ্তাহ বা দিন যোগ ও বিয়োগ করুন',
                'Add or subtract years, months, weeks, or days from any date'
              )}
            </p>
          )}
        </div>
      </div>

      {/* Sub-modes (Job Eligibility / Age Diff / Date Math) */}
      {mode === 'job' && (
        <div className="mt-6 max-w-5xl mx-auto">
          <JobEligibilityView lang={lang} defaultDob={dob} />
        </div>
      )}

      {mode === 'diff' && (
        <div className="mt-6 max-w-5xl mx-auto">
          <AgeDifferenceView lang={lang} defaultFirstDob={dob} />
        </div>
      )}

      {mode === 'dateMath' && (
        <div className="mt-6 max-w-5xl mx-auto">
          <DateMathView lang={lang} defaultDate={asOf} />
        </div>
      )}

      {/* Primary Calculator View matching Screenshots 2, 3, 4 */}
      {mode === 'age' && (
        <div className="max-w-5xl mx-auto mt-5">
          {/* Primary Action Bar matching SAVE TO MY DATES button */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-6">
            <button
              type="button"
              disabled={!result?.isValid}
              onClick={handleOpenSavePrompt}
              className="min-h-[44px] px-6 py-2.5 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs sm:text-sm font-semibold tracking-wide shadow-sm disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            >
              {t(lang, 'আমার তারিখে সেভ করুন', 'SAVE TO MY DATES')}
            </button>

            <button
              type="button"
              disabled={!result?.isValid}
              onClick={handleCopy}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              {copied ? (
                <Check className="w-4 h-4 text-emerald-700" />
              ) : (
                <Copy className="w-4 h-4 text-navy-800" />
              )}
              {copied ? t(lang, 'কপি হয়েছে', 'Copied') : t(lang, 'কপি', 'Copy')}
            </button>

            <button
              type="button"
              disabled={!result?.isValid}
              onClick={handleDownload}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              <Download className="w-4 h-4 text-navy-800" />
              {t(lang, 'কার্ড', 'Card')}
            </button>

            <button
              type="button"
              disabled={!result?.isValid}
              onClick={handleShare}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              <Share2 className="w-4 h-4 text-navy-800" />
              {t(lang, 'শেয়ার', 'Share')}
            </button>

            <PWAInstallButton lang={lang} variant="inline" />
          </div>

          {!result ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-slate-100">
              <p className="text-slate-600">
                {t(
                  lang,
                  'বয়স হিসাব দেখতে সঠিক তারিখ নির্বাচন করুন।',
                  'Please select valid Start and End dates.'
                )}
              </p>
            </div>
          ) : !result.isValid && result.error === 'future_dob' ? (
            <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-amber-200 max-w-xl mx-auto">
              <h3 className="text-lg font-semibold text-amber-900">
                {t(
                  lang,
                  'শুরুর তারিখ শেষের তারিখের পরে হতে পারে না',
                  'Start date cannot be after the End date'
                )}
              </h3>
              <p className="text-sm text-amber-800 mt-1.5">
                {t(
                  lang,
                  'অনুগ্রহ করে আগের একটি জন্ম তারিখ নির্বাচন করুন।',
                  'Please pick an earlier Start date.'
                )}
              </p>
            </div>
          ) : (
            <>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* LEFT COLUMN: Age Card (exact layout match to Screenshot 2 & 4) */}
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                  <h2 className="text-base font-semibold text-navy-900">
                    {t(lang, 'বয়স', 'Age')}
                  </h2>
                  {personName.trim() && (
                    <span className="text-xs font-medium text-slate-500 truncate max-w-[180px]">
                      {personName.trim()}
                    </span>
                  )}
                </div>

                {/* Big centered YEARS | MONTHS | DAYS */}
                <div className="grid grid-cols-3 gap-2 py-6 text-center">
                  <div>
                    <div className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
                      {t(lang, 'বছর', 'Years')}
                    </div>
                    <div className="text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums mt-1.5 leading-none">
                      {toLocalDigits(result.ymd.years, lang)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
                      {t(lang, 'মাস', 'Months')}
                    </div>
                    <div className="text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums mt-1.5 leading-none">
                      {toLocalDigits(result.ymd.months, lang)}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
                      {t(lang, 'দিন', 'Days')}
                    </div>
                    <div className="text-4xl sm:text-5xl font-bold text-slate-900 tabular-nums mt-1.5 leading-none">
                      {toLocalDigits(result.ymd.days, lang)}
                    </div>
                  </div>
                </div>

                {/* Exact Two-Column Divider Table matching Screenshot */}
                <div className="pt-2 pb-4 border-t border-slate-100">
                  <dl className="divide-y divide-slate-50">
                    {[
                      {
                        label: t(lang, 'মোট বছর', 'Total Years'),
                        val: formatNumber(result.totalYears, lang),
                      },
                      {
                        label: t(lang, 'মোট মাস', 'Total Months'),
                        val: formatNumber(result.totalMonths, lang),
                      },
                      {
                        label: t(lang, 'মোট সপ্তাহ', 'Total Weeks'),
                        val: formatNumber(result.totalWeeks, lang),
                      },
                      {
                        label: t(lang, 'মোট দিন', 'Total Days'),
                        val: formatNumber(result.totalDays, lang),
                      },
                      {
                        label: t(lang, 'মোট ঘণ্টা', 'Total Hours'),
                        val: formatNumber(
                          isAsOfToday
                            ? result.totalHours + nowTime.getHours()
                            : result.totalHours,
                          lang
                        ),
                      },
                      {
                        label: t(lang, 'মোট মিনিট', 'Total Minutes'),
                        val: formatNumber(
                          isAsOfToday
                            ? result.totalMinutes +
                                nowTime.getHours() * 60 +
                                nowTime.getMinutes()
                            : result.totalMinutes,
                          lang
                        ),
                      },
                      {
                        label: t(lang, 'মোট সেকেন্ড', 'Total Seconds'),
                        val: formatNumber(
                          isAsOfToday
                            ? result.totalSeconds + liveSecondsOfDay
                            : result.totalSeconds,
                          lang
                        ),
                        accent: true,
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="grid grid-cols-2 items-center text-sm sm:text-[15px]"
                      >
                        <dt className="py-2 pr-4 text-slate-600 border-r border-slate-200/80">
                          {row.label}
                        </dt>
                        <dd
                          className={`py-2 pl-4 font-semibold tabular-nums ${
                            row.accent ? 'text-navy-800' : 'text-slate-900'
                          }`}
                        >
                          {row.val}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Quiet metadata footer: Bangla date & Zodiac */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500">
                  <span>
                    {t(lang, 'বাংলা তারিখ:', 'Bangla:')}{' '}
                    <strong className="font-medium text-slate-700 tabular-nums">
                      {lang === 'bn'
                        ? `${toLocalDigits(result.banglaDob.day, 'bn')} ${result.banglaDob.monthNameBn} ${toLocalDigits(result.banglaDob.year, 'bn')}`
                        : `${result.banglaDob.day} ${result.banglaDob.monthNameEn} ${result.banglaDob.year}`}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span>
                    {t(lang, 'রাশি:', 'Zodiac:')}{' '}
                    <strong className="font-medium text-slate-700">
                      {lang === 'bn' ? result.zodiac.nameBn : result.zodiac.nameEn}
                    </strong>
                  </span>
                </div>
              </div>

              {/* RIGHT COLUMN: Next Birthday + 10-Year Table + Famous Birthdays Preview */}
              <div className="space-y-5">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
                  <div className="pb-3 border-b border-slate-200/80 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-navy-900">
                      {t(lang, 'পরবর্তী জন্মদিন', 'Next Birthday')}
                    </h2>
                    <span className="text-xs text-slate-500 tabular-nums">
                      {t(
                        lang,
                        `${toLocalDigits(result.nextBirthday.turningAge, 'bn')}-এ পা দেবেন`,
                        `Turning ${result.nextBirthday.turningAge}`
                      )}
                    </span>
                  </div>

                  {result.nextBirthday.isToday ? (
                    <div className="py-5 text-center">
                      <div className="text-2xl font-bold text-navy-800">
                        {t(lang, 'আজই শুভ জন্মদিন!', 'Happy Birthday today!')}
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-4 max-w-xs mx-auto py-5 text-center">
                      <div>
                        <div className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
                          {t(lang, 'মাস', 'Months')}
                        </div>
                        <div className="text-4xl font-bold text-slate-900 tabular-nums mt-1 leading-none">
                          {toLocalDigits(result.nextBirthday.monthsRemaining, lang)}
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
                          {t(lang, 'দিন', 'Days')}
                        </div>
                        <div className="text-4xl font-bold text-slate-900 tabular-nums mt-1 leading-none">
                          {toLocalDigits(result.nextBirthday.daysAfterMonths, lang)}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 10 Upcoming Birthdays List (exact layout match to Screenshot 3 & 4) */}
                  <div className="pt-2 border-t border-slate-100">
                    <ul className="divide-y divide-slate-50">
                      {result.upcoming10Years.map((item) => (
                        <li
                          key={item.year}
                          className="grid grid-cols-2 items-center text-sm"
                        >
                          <span className="py-1.5 pr-4 text-slate-700 font-medium tabular-nums border-r border-slate-200/80">
                            {formatCompactBirthday(item.date, lang)}
                          </span>
                          <span className="py-1.5 pl-4 text-slate-600 flex items-center justify-between gap-2">
                            <span>{getWeekdayName(item.dayOfWeek, lang)}</span>
                            <span className="text-xs text-slate-400 tabular-nums">
                              {toLocalDigits(item.turningAge, lang)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Famous Birthdays Preview Card (exact layout match to Screenshot 3!) */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                    <h2 className="text-base font-semibold text-navy-900">
                      {t(lang, 'বিখ্যাত জন্মদিন', 'Famous birthdays')}
                    </h2>
                    {dobParsed && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenFamousForDate(
                            dobParsed.getMonth() + 1,
                            dobParsed.getDate()
                          )
                        }
                        aria-label={t(lang, 'সব দেখুন', 'See all famous birthdays')}
                        className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-navy-800 hover:bg-sky-50 transition-colors cursor-pointer"
                      >
                        <ArrowRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-500 mt-3 mb-3">
                    {t(
                      lang,
                      'আপনার জন্মদিনেই জন্ম নেওয়া কয়েকজন বিখ্যাত ব্যক্তি:',
                      'On your day, these notable people were born:'
                    )}
                  </p>

                  {famousPreview.length === 0 ? (
                    <div className="text-sm text-slate-500 py-2">
                      {t(
                        lang,
                        'তালিকা দেখতে ডানপাশের তীর চিহ্নে ক্লিক করুন।',
                        'Tap the arrow to explore births on this date.'
                      )}
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {famousPreview.map((person) => {
                        const isOpen = expandedFamousId === person.id;
                        const displayName =
                          lang === 'bn' && person.nameBn
                            ? person.nameBn
                            : person.name;
                        const displayDesc =
                          lang === 'bn' && person.descriptionBn
                            ? person.descriptionBn
                            : person.description;
                        return (
                          <li key={person.id} className="text-sm">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedFamousId(isOpen ? null : person.id)
                              }
                              className="w-full text-left flex items-start gap-2 group cursor-pointer"
                            >
                              <ChevronRight
                                className={`w-4 h-4 text-slate-400 shrink-0 mt-0.5 transition-transform ${
                                  isOpen ? 'rotate-90 text-navy-800' : ''
                                }`}
                              />
                              <span className="text-slate-700">
                                <span className="tabular-nums font-medium text-slate-900">
                                  {toLocalDigits(person.birthYear, lang)}
                                </span>{' '}
                                -{' '}
                                <span className="underline decoration-slate-300 underline-offset-2 group-hover:text-navy-800 font-medium">
                                  {displayName}
                                </span>
                                , {displayDesc}
                              </span>
                            </button>
                            {isOpen && (
                              <div className="pl-6 mt-2 flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onQuickSave({
                                      name: displayName,
                                      dob: `${person.birthYear}-${String(
                                        person.month
                                      ).padStart(2, '0')}-${String(
                                        person.day
                                      ).padStart(2, '0')}`,
                                      relation: 'famous',
                                      description: displayDesc,
                                    })
                                  }
                                  className="min-h-[34px] px-3 py-1 rounded border border-slate-300 text-xs font-semibold text-navy-900 hover:bg-slate-50 cursor-pointer"
                                >
                                  {t(lang, 'সেভ', 'SAVE')}
                                </button>
                                <a
                                  href={person.wikiUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="min-h-[34px] inline-flex items-center gap-1 px-3 py-1 rounded border border-slate-300 text-xs font-semibold text-navy-900 hover:bg-slate-50"
                                >
                                  WIKIPEDIA <ArrowRight className="w-3 h-3" />
                                </a>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </div>
            </div>

            {/* Birth Profile & Life Milestones full-width card */}
            {dobParsed && (
              <div className="mt-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                  <h2 className="text-base font-semibold text-navy-900">
                    {t(lang, 'জন্ম পরিচিতি ও মাইলফলক', 'Birth Profile & Milestones')}
                  </h2>
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    {t(
                      lang,
                      `চলতি বছর পূর্ণ: ${toLocalDigits(result.nextBirthday.progressPercent, 'bn')}%`,
                      `Year progress: ${result.nextBirthday.progressPercent}%`
                    )}
                  </span>
                </div>

                {/* Year progress bar */}
                <div className="mt-4 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-navy-800 rounded-full transition-all duration-300"
                    style={{ width: `${result.nextBirthday.progressPercent}%` }}
                  />
                </div>

                {/* Unboxed metadata row: Generation · Chinese Zodiac · Birthstone · Leap Year */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-slate-600">
                  <span>
                    {t(lang, 'প্রজন্ম:', 'Generation:')}{' '}
                    <strong className="font-semibold text-slate-900">
                      {getGeneration(dobParsed.getFullYear(), lang)}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {t(lang, 'চীনা রাশি:', 'Chinese Zodiac:')}{' '}
                    <strong className="font-semibold text-slate-900">
                      {getChineseZodiac(dobParsed.getFullYear(), lang)}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    {t(lang, 'জন্মরত্ন:', 'Birthstone:')}{' '}
                    <strong className="font-semibold text-slate-900">
                      {getBirthstone(dobParsed.getMonth(), lang)}
                    </strong>
                  </span>
                  {isLeapYear(dobParsed.getFullYear()) && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-medium text-navy-800">
                        {t(lang, 'লিপ ইয়ারে জন্ম', 'Born in a leap year')}
                      </span>
                    </>
                  )}
                </div>

                {/* Milestones grid */}
                <ul className="mt-4 pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {result.milestones.map((m) => (
                    <li
                      key={m.key}
                      className="rounded-xl bg-slate-50 p-3.5 border border-slate-100"
                    >
                      <div className="text-xs font-semibold text-navy-900">
                        {lang === 'bn' ? m.labelBn : m.labelEn}
                      </div>
                      <div className="text-sm font-medium text-slate-800 tabular-nums mt-1">
                        {formatCompactBirthday(m.date, lang)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {getWeekdayName(m.dayOfWeek, lang)} ·{' '}
                        {m.isPast
                          ? t(lang, 'অতিক্রান্ত', 'Passed')
                          : m.daysFromAsOf === 0
                          ? t(lang, 'আজই!', 'Today!')
                          : t(
                              lang,
                              `${formatNumber(m.daysFromAsOf, 'bn')} দিন বাকি`,
                              `In ${formatNumber(m.daysFromAsOf, 'en')}d`
                            )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
        </div>
      )}

      {/* Clean inline modal for Save to My Dates */}
      {showSavePrompt && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-navy-900">
              {t(lang, 'আমার তারিখে সংরক্ষণ করুন', 'Save to My Dates')}
            </h3>
            <p className="text-sm text-slate-500 mt-1 tabular-nums">
              {dobParsed
                ? formatCompactBirthday(dobParsed, lang)
                : dob}
            </p>
            <form onSubmit={handleConfirmSave} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="quick-save-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {t(lang, 'কার জন্মদিন? নাম লিখুন', 'Name')}
                </label>
                <input
                  id="quick-save-name"
                  type="text"
                  autoFocus
                  required
                  maxLength={40}
                  value={saveNameDraft}
                  onChange={(e) => setSaveNameDraft(e.target.value)}
                  placeholder={t(lang, 'যেমন: রাফি বা আম্মু', 'e.g. Rafi or Mom')}
                  className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowSavePrompt(false)}
                  className="min-h-[42px] px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  {t(lang, 'বাতিল', 'Cancel')}
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-lg bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 cursor-pointer"
                >
                  {t(lang, 'সেভ করুন', 'Save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
