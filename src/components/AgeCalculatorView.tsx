import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Baby,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Copy,
  Crown,
  Download,
  History,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CalcMode,
  FamousPerson,
  HistoryEntry,
  Lang,
  SavedBirthday,
} from '../types';
import {
  CURATED_FAMOUS_PEOPLE,
  fetchFamousBirthdaysByDate,
} from '../data/famousPeople';
import { EVENT_TYPE_LABELS } from '../data/wishes';
import {
  addMonthsClamped,
  calculateAge,
  getEventCountdown,
  getTodayDate,
  isLeapYear,
  parseLocalDate,
  toBanglaDate,
  toDateInputValue,
} from '../utils/ageCalc';
import { gregorianToHijriApprox } from '../utils/extraTools';
import {
  getBirthFlower,
  getBirthSeason,
  getBirthstone,
  getChineseZodiac,
  getDayOfYear,
  getGeneration,
  getISOWeekNumber,
} from '../utils/funExtras';
import {
  formatCompactBirthday,
  formatDMYHyphen,
  formatNumber,
  getWeekdayName,
  t,
  t4,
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
import { WorkAndRetirementView } from './WorkAndRetirementView';
import { DateSelectorBar } from './DateSelectorBar';
import {
  pauseNativeBanner,
  recordActionAndMaybeShowInterstitial,
} from '../services/admob';
import { NativeAdSlot } from './NativeAdSlot';
import { registerBackHandler } from '../utils/backNavigation';
import { PremiumGate } from './PremiumGate';

interface AgeCalculatorViewProps {
  lang: Lang;
  mode: CalcMode;
  setMode: (mode: CalcMode) => void;
  dob: string;
  setDob: (val: string) => void;
  asOf: string;
  setAsOf: (val: string) => void;
  personName: string;
  setPersonName: (val: string) => void;
  birthdays: SavedBirthday[];
  history: HistoryEntry[];
  onAddHistory: (dob: string, asOf: string, label?: string) => void;
  onClearHistory: () => void;
  onOpenMyDates: () => void;
  onOpenGreetingCard: (name?: string, dob?: string) => void;
  onQuickSave: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onOpenFamousForDate: (month: number, day: number) => void;
  onNotify: (msg: string) => void;
}

const IMMUNIZATION_GUIDE_NOTES = [
  {
    months: 0,
    bn: 'জন্মের পর: BCG / HepB (দেশভেদে ভিন্ন)',
    en: 'Birth: BCG / HepB (varies by country)',
  },
  {
    months: 1.5,
    bn: '৬–৮ সপ্তাহ: প্রাথমিক টিকার ১ম ডোজ (DTP/Polio/PCV)',
    en: '6–8 wk: 1st dose series (DTP/Polio/PCV)',
  },
  {
    months: 2.5,
    bn: '১০–১৬ সপ্তাহ: ২য় ডোজ সিরিজ',
    en: '10–16 wk: 2nd dose series',
  },
  {
    months: 3.5,
    bn: '১৪–২৪ সপ্তাহ: ৩য় ডোজ সিরিজ',
    en: '14–24 wk: 3rd dose series',
  },
  {
    months: 9,
    bn: '৯–১২ মাস: হাম-রুবেলা (MMR / MR-1)',
    en: '9–12 mo: Measles-Rubella (MMR / MR-1)',
  },
  {
    months: 15,
    bn: '১৫–১৮ মাস: বুস্টার ডোজ / ২য় MMR',
    en: '15–18 mo: Booster / 2nd MMR dose',
  },
];

export function AgeCalculatorView({
  lang,
  mode,
  setMode,
  dob,
  setDob,
  asOf,
  setAsOf,
  personName,
  setPersonName,
  birthdays,
  history,
  onAddHistory,
  onClearHistory,
  onOpenMyDates,
  onOpenGreetingCard,
  onQuickSave,
  onOpenFamousForDate,
  onNotify,
}: AgeCalculatorViewProps) {
  const [showSavePrompt, setShowSavePrompt] = useState(false);

  useEffect(() => {
    if (!showSavePrompt) return;
    const releaseBanner = pauseNativeBanner();
    const releaseBack = registerBackHandler(() => setShowSavePrompt(false));
    return () => {
      releaseBack();
      releaseBanner();
    };
  }, [showSavePrompt]);

  const [saveNameDraft, setSaveNameDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [nowTime, setNowTime] = useState(() => new Date());
  const [famousPreview, setFamousPreview] = useState<FamousPerson[]>([]);
  const [expandedFamousId, setExpandedFamousId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  const todayDate = useMemo(
    () => new Date(nowTime.getFullYear(), nowTime.getMonth(), nowTime.getDate()),
    [nowTime.getFullYear(), nowTime.getMonth(), nowTime.getDate()]
  );
  const todayStr = toDateInputValue(todayDate);
  const todayBangla = useMemo(() => toBanglaDate(todayDate), [todayDate]);
  const todayHijri = useMemo(() => gregorianToHijriApprox(todayDate), [todayDate]);
  const isAsOfToday = asOf === todayStr;

  useEffect(() => {
    if (mode !== 'age') return;
    setNowTime(new Date());
    if (!isAsOfToday) return;
    const timer = window.setInterval(() => setNowTime(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, [isAsOfToday, mode]);

  const result = useMemo(() => calculateAge(dob, asOf), [dob, asOf]);
  const dobParsed = useMemo(() => parseLocalDate(dob), [dob]);

  // Debounced history recording for valid calculations
  useEffect(() => {
    if (mode !== 'age' || !result?.isValid) return;
    const id = window.setTimeout(() => {
      onAddHistory(dob, asOf, personName.trim() || undefined);
    }, 1500);
    return () => window.clearTimeout(id);
  }, [dob, asOf, mode, result?.isValid, personName, onAddHistory]);

  // Upcoming 30-day events strip
  const upcomingStrip = useMemo(() => {
    return birthdays
      .map((entry) => {
        const recurring = EVENT_TYPE_LABELS[entry.eventType || 'birthday'].recurring;
        const countdown = getEventCountdown(entry.dob, recurring, todayStr);
        return { entry, countdown };
      })
      .filter(
        (item): item is { entry: SavedBirthday; countdown: NonNullable<ReturnType<typeof getEventCountdown>> } =>
          item.countdown !== null &&
          item.countdown.daysRemaining >= 0 &&
          item.countdown.daysRemaining <= 30
      )
      .sort((a, b) => a.countdown.daysRemaining - b.countdown.daysRemaining);
  }, [birthdays, todayStr]);

  // Chronological timeline milestones
  const sortedMilestones = useMemo(() => {
    if (!result?.isValid) return [];
    return [...result.milestones].sort(
      (a, b) => a.date.getTime() - b.date.getTime()
    );
  }, [result]);

  // Baby next monthly milestone date (for 0–24 months)
  const babyInfo = useMemo(() => {
    if (!result?.isValid || result.ymd.years >= 2 || !dobParsed) return null;
    const nextMonthIndex = result.totalMonths + 1;
    const nextMonthDate = addMonthsClamped(dobParsed, nextMonthIndex);
    const totalWeeks = Math.floor(result.totalDays / 7);
    const remDays = result.totalDays % 7;
    return {
      totalWeeks,
      remDays,
      nextMonthIndex,
      nextMonthDate,
    };
  }, [result, dobParsed]);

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
      eventType: result && result.ymd.years < 2 ? 'baby' : 'birthday',
    });
    setShowSavePrompt(false);
    void recordActionAndMaybeShowInterstitial();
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

  const handleDownload = async () => {
    if (!result?.isValid) return;
    const outcome = await downloadAgeCardPng(result, lang, personName);
    if (outcome === 'downloaded') {
      onNotify(t(lang, 'কার্ড ডাউনলোড হয়েছে', 'PNG card downloaded'));
    } else if (outcome === 'shared') {
      onNotify(t(lang, 'কার্ড শেয়ার করা হয়েছে', 'Age card shared'));
    } else {
      onNotify(
        t(
          lang,
          'কার্ড তৈরি হয়নি, আবার চেষ্টা করুন',
          'Could not save card, please retry'
        )
      );
    }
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

  const handleApplyHistory = (entry: HistoryEntry) => {
    setDob(entry.dob);
    setAsOf(entry.asOf);
    setPersonName(entry.label || '');
    setMode('age');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    onNotify(t(lang, 'আগের হিসাব লোড হয়েছে', 'History entry loaded'));
  };

  const liveSecondsOfDay =
    nowTime.getHours() * 3600 + nowTime.getMinutes() * 60 + nowTime.getSeconds();

  const nearestUpcoming = upcomingStrip[0];

  return (
    <div className="animate-panel">
      {/* Signature Curved Deep Navy Input Header */}
      <div className="bg-navy-800 navy-curve-bottom pt-4 pb-8 sm:pt-5 sm:pb-10 -mx-4 px-4 sm:mx-0 sm:px-8 sm:rounded-b-3xl shadow-md">
        <div className="max-w-2xl mx-auto">
          {/* Compact 5-mode switcher */}
          <div className="flex items-center gap-1 p-1 mb-5 rounded-full bg-navy-900/60 max-w-xl mx-auto overflow-x-auto">
            {(
              [
                { id: 'age', bn: 'বয়স', en: 'Age', hi: 'आयु', es: 'Edad', isPro: false },
                { id: 'job', bn: 'চাকরি', en: 'Eligibility', hi: 'पात्रता', es: 'Elegib.', isPro: true },
                { id: 'diff', bn: 'পার্থক্য', en: 'Compare', hi: 'तुलना', es: 'Comparar', isPro: false },
                { id: 'dateMath', bn: 'তারিখ ±', en: 'Date ±', hi: 'तारीख ±', es: 'Fecha ±', isPro: false },
                { id: 'work', bn: 'অবসর', en: 'Work/Retire', hi: 'सेवानिवृत्ति', es: 'Jubilación', isPro: true },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id !== mode) {
                    setMode(item.id);
                    void recordActionAndMaybeShowInterstitial();
                  }
                }}
                className={`flex-1 min-h-[34px] inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === item.id
                    ? 'mode-active-pill bg-white text-navy-900 shadow-sm'
                    : 'text-sky-100 hover:text-white'
                }`}
              >
                <span>{t4(lang, item.bn, item.en, item.hi, item.es)}</span>
                {item.isPro && (
                  <Crown
                    className={`w-3 h-3 shrink-0 ${
                      mode === item.id ? 'text-amber-600' : 'text-amber-300'
                    }`}
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </div>

          {mode === 'age' && (
            <div className="space-y-4">
              <DateSelectorBar
                idPrefix="calc-start-date"
                lang={lang}
                label={t(lang, 'শুরু (জন্ম তারিখ)', 'Start')}
                value={dob}
                onChange={setDob}
                minYear={1800}
                maxYear={2100}
                variant="header"
                showWeekday
              />

              <DateSelectorBar
                idPrefix="calc-end-date"
                lang={lang}
                label={t(lang, 'শেষ (হিসাবের তারিখ)', 'End')}
                value={asOf}
                onChange={setAsOf}
                minYear={1800}
                maxYear={2100}
                variant="header"
                showWeekday
                extraAction={
                  !isAsOfToday ? (
                    <button
                      type="button"
                      onClick={() => setAsOf(toDateInputValue(getTodayDate()))}
                      className="inline-flex items-center gap-1 text-xs text-sky-200 hover:text-white whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      {t(lang, 'আজ', 'Today')}
                    </button>
                  ) : undefined
                }
              />
            </div>
          )}

          {mode === 'job' && (
            <p className="text-center text-sm text-sky-100 py-1">
              {t(
                lang,
                'যেকোনো চাকরি, ভর্তি, ভিসা বা পরীক্ষার কাট-অফ তারিখ অনুযায়ী বয়স যাচাই করুন',
                'Verify your age against any job, exam, visa, or admission cutoff date'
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

          {mode === 'work' && (
            <p className="text-center text-sm text-sky-100 py-1">
              {t(
                lang,
                'অবসরের তারিখ এবং যেকোনো দুটি তারিখের মধ্যকার কর্মদিবস হিসাব করুন',
                'Plan your retirement date and calculate working days worldwide'
              )}
            </p>
          )}
        </div>
      </div>

      {/* Sub-modes */}
      {mode === 'job' && (
        <div className="mt-6 max-w-5xl mx-auto">
          <PremiumGate
            lang={lang}
            featureKey="job_eligibility"
            titleBn="চাকরি, পরীক্ষা ও ভিসা বয়স যোগ্যতা যাচাই"
            titleEn="Job, Exam & Visa Eligibility Checker"
            descriptionBn="যেকোনো কাট-অফ তারিখের বিপরীতে ১৮+, ২১+, ১৮–৩০, ২১–৩২, ১৮–৩৫ বা কাস্টম বয়সসীমা যাচাই করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
            descriptionEn="Verify your exact eligibility against any cutoff date using global age presets or custom ranges. Watch a short video to open."
          >
            <JobEligibilityView lang={lang} defaultDob={dob} />
          </PremiumGate>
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

      {mode === 'work' && (
        <div className="mt-6 max-w-5xl mx-auto">
          <PremiumGate
            lang={lang}
            featureKey="retirement_work"
            titleBn="অবসর পরিকল্পনা ও কর্মদিবস ক্যালকুলেটর"
            titleEn="Retirement Planner & Working Days"
            descriptionBn="বিশ্বজুড়ে যেকোনো অবসর বয়স (৫৯/৬০/৬২/৬৫/৬৭) ও সাপ্তাহিক ছুটি অনুযায়ী অবসর তারিখ ও কর্মদিবস হিসাব করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
            descriptionEn="Plan retirement across global ages (59/60/62/65/67) and calculate working days for any weekend schedule. Watch a short video to open."
          >
            <WorkAndRetirementView lang={lang} defaultDob={dob} />
          </PremiumGate>
        </div>
      )}

      {/* Primary Calculator View */}
      {mode === 'age' && (
        <div className="max-w-5xl mx-auto mt-4">
          {/* Quiet Today's Multi-Calendar & Upcoming 30-day Strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-4 py-2.5 shadow-xs border border-slate-200/70 text-xs sm:text-sm">
            <span className="text-slate-600 tabular-nums">
              {lang === 'bn' ? (
                <>
                  আজ:{' '}
                  <strong className="font-semibold text-slate-900">
                    {toLocalDigits(todayBangla.day, 'bn')} {todayBangla.monthNameBn}{' '}
                    {toLocalDigits(todayBangla.year, 'bn')}
                  </strong>{' '}
                  <span className="text-slate-400">·</span>{' '}
                  <span className="text-slate-600">
                    {toLocalDigits(todayHijri.day, 'bn')} {todayHijri.monthNameBn}{' '}
                    {toLocalDigits(todayHijri.year, 'bn')} হি.
                  </span>
                </>
              ) : (
                <>
                  {t(lang, 'আজ:', 'Today:')}{' '}
                  <strong className="font-semibold text-slate-900">
                    {formatCompactBirthday(todayDate, lang)}
                  </strong>{' '}
                  <span className="text-slate-400">·</span>{' '}
                  <span className="text-slate-600">
                    {todayHijri.day} {todayHijri.monthNameEn} {todayHijri.year} AH
                  </span>
                </>
              )}
            </span>

            {nearestUpcoming && (
              <button
                type="button"
                onClick={onOpenMyDates}
                className="inline-flex items-center gap-1.5 font-medium text-navy-800 hover:underline underline-offset-2 cursor-pointer"
              >
                <CalendarClock className="w-4 h-4 shrink-0" />
                <span className="truncate max-w-[230px]">
                  {nearestUpcoming.countdown.isToday
                    ? t4(
                        lang,
                        `আজই ${nearestUpcoming.entry.name}!`,
                        `${nearestUpcoming.entry.name} is today!`,
                        `आज ${nearestUpcoming.entry.name} का दिन है!`,
                        `¡Hoy es ${nearestUpcoming.entry.name}!`
                      )
                    : t4(
                        lang,
                        `${nearestUpcoming.entry.name} (${toLocalDigits(
                          nearestUpcoming.countdown.daysRemaining,
                          'bn'
                        )} দিন পর)`,
                        `${nearestUpcoming.entry.name} (in ${nearestUpcoming.countdown.daysRemaining}d)`,
                        `${nearestUpcoming.entry.name} (${nearestUpcoming.countdown.daysRemaining} दिन बाद)`,
                        `${nearestUpcoming.entry.name} (en ${nearestUpcoming.countdown.daysRemaining}d)`
                      )}
                </span>
                {upcomingStrip.length > 1 && (
                  <span className="text-slate-500 tabular-nums">
                    +{toLocalDigits(upcomingStrip.length - 1, lang)}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Primary Action Bar */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
            <button
              type="button"
              disabled={!result?.isValid}
              onClick={handleOpenSavePrompt}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs sm:text-sm font-semibold tracking-wide shadow-sm disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer"
            >
              {t(lang, 'আমার তারিখে সেভ করুন', 'SAVE TO MY DATES')}
            </button>

            <button
              type="button"
              disabled={!result?.isValid}
              onClick={() => onOpenGreetingCard(personName.trim() || undefined, dob)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap cursor-pointer shadow-xs"
            >
              <Sparkles className="w-4 h-4 text-navy-800" />
              {t(lang, 'কার্ড স্টুডিও', 'Wish Card')}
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
              {t(lang, 'কার্ড PNG', 'Age PNG')}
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
              {/* Auto-shown Baby Age Tracker (0–24 months) */}
              {babyInfo && (
                <div className="mb-5 bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-sky-200/80 dark:border-sky-700/40">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                    <div className="flex items-center gap-2">
                      <Baby className="w-5 h-5 text-navy-800" />
                      <h2 className="text-base font-semibold text-navy-900">
                        {t(lang, 'শিশুর বয়স ট্র্যাকার (০–২৪ মাস)', 'Baby Age Tracker (0–24 mo)')}
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {t4(
                        lang,
                        `${toLocalDigits(result.totalMonths, 'bn')} মাস পূর্ণ`,
                        `${result.totalMonths} mo completed`,
                        `${result.totalMonths} माह पूर्ण`,
                        `${result.totalMonths} meses cumplidos`
                      )}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                      <div className="text-xs text-slate-500">
                        {t(lang, 'মোট সপ্তাহ ও দিন', 'Age in Weeks & Days')}
                      </div>
                      <div className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                        {t4(
                          lang,
                          `${toLocalDigits(babyInfo.totalWeeks, 'bn')} সপ্তাহ ${toLocalDigits(
                            babyInfo.remDays,
                            'bn'
                          )} দিন`,
                          `${babyInfo.totalWeeks} weeks ${babyInfo.remDays} days`,
                          `${babyInfo.totalWeeks} सप्ताह ${babyInfo.remDays} दिन`,
                          `${babyInfo.totalWeeks} sem ${babyInfo.remDays} días`
                        )}
                      </div>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
                      <div className="text-xs text-slate-500">
                        {t(lang, 'পরবর্তী মাস পূর্তি', 'Next Monthly Milestone')}
                      </div>
                      <div className="text-base font-bold text-slate-900 mt-1 tabular-nums">
                        {t4(
                          lang,
                          `${toLocalDigits(babyInfo.nextMonthIndex, 'bn')} মাস — ${formatCompactBirthday(babyInfo.nextMonthDate, 'bn')}`,
                          `${babyInfo.nextMonthIndex} mo — ${formatCompactBirthday(babyInfo.nextMonthDate, 'en')}`,
                          `${babyInfo.nextMonthIndex} माह — ${formatCompactBirthday(babyInfo.nextMonthDate, 'hi')}`,
                          `${babyInfo.nextMonthIndex} meses — ${formatCompactBirthday(babyInfo.nextMonthDate, 'es')}`
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <p className="text-xs font-semibold text-navy-900 mb-2">
                      {t(
                        lang,
                        'সাধারণ শিশু টিকা সময়সূচি (WHO নির্দেশিকা)',
                        'General Childhood Immunization Timing (WHO)'
                      )}
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600">
                      {IMMUNIZATION_GUIDE_NOTES.map((item) => {
                        const reached = result.totalMonths >= item.months;
                        return (
                          <li key={item.months} className="flex items-center gap-1.5">
                            {reached ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                            ) : (
                              <Circle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            )}
                            <span className={reached ? 'line-through opacity-75' : ''}>
                              {lang === 'bn' ? item.bn : item.en}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                    <p className="text-[11px] text-slate-500 mt-2.5">
                      {t(
                        lang,
                        '* এটি কেবল সাধারণ তথ্যভিত্তিক নির্দেশিকা। দেশভেদে টিকার সময়সূচি ভিন্ন হয়—অবশ্যই আপনার শিশুর চিকিৎসক ও জাতীয় টিকা কার্ড অনুসরণ করুন।',
                        '* General reference only. Schedules vary by country—always follow your pediatrician and local health authority card.'
                      )}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
                {/* LEFT COLUMN: Hero Age Card */}
                <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-200/70">
                  <div className="hero-card-surface relative text-white px-6 pt-5 pb-6 overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full bg-amber-300/18 blur-3xl"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-14 -left-10 w-40 h-40 rounded-full bg-sky-300/15 blur-3xl"
                    />
                    <div className="relative z-10 flex items-center justify-between pb-3 border-b border-white/15">
                      <h2 className="text-base font-semibold text-white">
                        {t(lang, 'বয়স', 'Age')}
                      </h2>
                      {personName.trim() && (
                        <span className="text-xs font-medium text-sky-100/90 truncate max-w-[180px]">
                          {personName.trim()}
                        </span>
                      )}
                    </div>

                    {/* Big centered YEARS | MONTHS | DAYS */}
                    <div className="relative z-10 grid grid-cols-3 gap-2 pt-5 text-center">
                      <div className="border-r border-white/15">
                        <div className="text-[11px] font-semibold text-sky-100/80 tracking-wide uppercase">
                          {t(lang, 'বছর', 'Years')}
                        </div>
                        <div className="text-4xl sm:text-5xl font-bold text-white tabular-nums mt-1.5 leading-none drop-shadow-xs">
                          {toLocalDigits(result.ymd.years, lang)}
                        </div>
                      </div>
                      <div className="border-r border-white/15">
                        <div className="text-[11px] font-semibold text-sky-100/80 tracking-wide uppercase">
                          {t(lang, 'মাস', 'Months')}
                        </div>
                        <div className="text-4xl sm:text-5xl font-bold text-white tabular-nums mt-1.5 leading-none drop-shadow-xs">
                          {toLocalDigits(result.ymd.months, lang)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold text-sky-100/80 tracking-wide uppercase">
                          {t(lang, 'দিন', 'Days')}
                        </div>
                        <div className="text-4xl sm:text-5xl font-bold text-amber-200 tabular-nums mt-1.5 leading-none drop-shadow-xs">
                          {toLocalDigits(result.ymd.days, lang)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Two-Column Divider Table */}
                  <div className="px-6 pt-3 pb-4">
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
                  <div className="px-6 pt-3 pb-5 border-t border-slate-100 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500">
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
                        {t(lang, result.zodiac.nameBn, result.zodiac.nameEn)}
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
                        {t4(
                          lang,
                          `${toLocalDigits(result.nextBirthday.turningAge, 'bn')}-এ পা দেবেন`,
                          `Turning ${result.nextBirthday.turningAge}`,
                          `${result.nextBirthday.turningAge} वर्ष के होंगे`,
                          `Cumple ${result.nextBirthday.turningAge}`
                        )}
                      </span>
                    </div>

                    {result.nextBirthday.isToday ? (
                      <div className="py-5 text-center">
                        <div className="text-2xl font-bold text-navy-800">
                          {t(lang, 'আজই শুভ জন্মদিন!', 'Happy Birthday today!')}
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                          {t(lang, 'বছরটি পূর্ণ হয়েছে (১০০%)', 'Year complete (100%)')}
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-5 py-5">
                        {/* Circular Year Progress Ring */}
                        <div className="relative w-24 h-24 shrink-0">
                          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-hidden="true">
                            <defs>
                              <linearGradient id="bdayRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="var(--color-navy-700)" />
                                <stop offset="100%" stopColor="#f59e0b" />
                              </linearGradient>
                            </defs>
                            <circle
                              cx="50"
                              cy="50"
                              r="42"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="8"
                              className="text-slate-100 dark:text-slate-800"
                            />
                            <circle
                              cx="50"
                              cy="50"
                              r="42"
                              fill="none"
                              stroke="url(#bdayRingGrad)"
                              strokeWidth="8"
                              strokeLinecap="round"
                              strokeDasharray={2 * Math.PI * 42}
                              strokeDashoffset={
                                2 *
                                Math.PI *
                                42 *
                                (1 - Math.max(0, Math.min(100, result.nextBirthday.progressPercent)) / 100)
                              }
                              className="progress-ring-circle"
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-lg font-bold text-slate-900 tabular-nums leading-none">
                              {toLocalDigits(Math.round(result.nextBirthday.progressPercent), lang)}%
                            </span>
                            <span className="text-[10px] text-slate-500 mt-0.5 leading-none">
                              {t(lang, 'পূর্ণ', 'done')}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 text-center">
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
                            <div className="text-4xl font-bold text-navy-800 tabular-nums mt-1 leading-none">
                              {toLocalDigits(result.nextBirthday.daysAfterMonths, lang)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 10 Upcoming Birthdays List */}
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

                  {/* Famous Birthdays Preview Card */}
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
                          className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full text-navy-800 hover:bg-sky-50 dark:hover:bg-slate-700/60 transition-colors cursor-pointer"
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
                                        eventType: 'birthday',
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

              {/* Birth Profile & Visual Life Milestones Timeline */}
              {dobParsed && (
                <div className="mt-5 bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/80">
                    <h2 className="text-base font-semibold text-navy-900">
                      {t(lang, 'জন্ম পরিচিতি ও জীবনের মাইলফলক', 'Birth Profile & Life Timeline')}
                    </h2>
                    <span className="text-xs font-medium text-slate-500 tabular-nums">
                      {t4(
                        lang,
                        `চলতি বছর পূর্ণ: ${toLocalDigits(result.nextBirthday.progressPercent, 'bn')}%`,
                        `Year progress: ${result.nextBirthday.progressPercent}%`,
                        `वर्ष प्रगति: ${result.nextBirthday.progressPercent}%`,
                        `Progreso anual: ${result.nextBirthday.progressPercent}%`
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

                  {/* Unboxed metadata row */}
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
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>
                      {t(lang, 'জন্মফুল:', 'Birth flower:')}{' '}
                      <strong className="font-semibold text-slate-900">
                        {getBirthFlower(dobParsed.getMonth(), lang)}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span>
                      {t(lang, 'ঋতু:', 'Season:')}{' '}
                      <strong className="font-semibold text-slate-900">
                        {getBirthSeason(dobParsed.getMonth(), lang)}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="tabular-nums">
                      {t(lang, 'বছরের দিন:', 'Day of year:')}{' '}
                      <strong className="font-semibold text-slate-900">
                        {toLocalDigits(getDayOfYear(dobParsed), lang)}
                      </strong>
                    </span>
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <span className="tabular-nums">
                      {t(lang, 'সপ্তাহ (ISO):', 'ISO week:')}{' '}
                      <strong className="font-semibold text-slate-900">
                        W{toLocalDigits(getISOWeekNumber(dobParsed), lang)}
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

                  {/* Visual Life Timeline (all 7 milestones in chronological order) */}
                  <ol className="mt-5 pt-4 border-t border-slate-100 relative space-y-3 pl-7 before:content-[''] before:absolute before:left-[11px] before:top-6 before:bottom-6 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-700">
                    {sortedMilestones.map((m) => (
                      <li
                        key={m.key}
                        className="relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-xl bg-slate-50 px-4 py-3 border border-slate-100"
                      >
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[25px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white dark:ring-[#122336] ${
                            m.isPast
                              ? 'bg-emerald-600 text-white'
                              : m.daysFromAsOf === 0
                              ? 'bg-amber-500 text-white'
                              : 'bg-navy-800 text-white'
                          }`}
                        >
                          {m.isPast ? (
                            <Check className="w-3 h-3" strokeWidth={3} />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </span>

                        <div>
                          <div className="text-sm font-semibold text-navy-900">
                            {lang === 'bn' ? m.labelBn : m.labelEn}
                          </div>
                          <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {formatCompactBirthday(m.date, lang)} ·{' '}
                            {getWeekdayName(m.dayOfWeek, lang)}
                          </div>
                        </div>

                        <div
                          className={`text-xs font-semibold tabular-nums ${
                            m.isPast
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : m.daysFromAsOf === 0
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-navy-800'
                          }`}
                        >
                          {m.isPast
                            ? t(lang, 'অতিক্রান্ত', 'Completed')
                            : m.daysFromAsOf === 0
                            ? t(lang, 'আজই!', 'Today!')
                            : t4(
                                lang,
                                `${formatNumber(m.daysFromAsOf, 'bn')} দিন বাকি`,
                                `In ${formatNumber(m.daysFromAsOf, 'en')}d`,
                                `${formatNumber(m.daysFromAsOf, 'hi')} दिन शेष`,
                                `En ${formatNumber(m.daysFromAsOf, 'es')}d`
                              )}
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              <NativeAdSlot placementId="calc_after_milestones" height={110} />
            </>
          )}

          {/* Collapsible Recent History (Last 10 Calculations) */}
          {history.length > 0 && (
            <div className="mt-5 bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setHistoryOpen((prev) => !prev)}
                className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <History className="w-4 h-4" />
                  {t4(
                    lang,
                    `সাম্প্রতিক হিসাব (${toLocalDigits(history.length, 'bn')})`,
                    `Recent Calculations (${history.length})`,
                    `हाल की गणनाएँ (${history.length})`,
                    `Cálculos recientes (${history.length})`
                  )}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform ${
                    historyOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {historyOpen && (
                <div className="px-5 pb-4 border-t border-slate-100">
                  <div className="flex justify-end py-2">
                    <button
                      type="button"
                      onClick={onClearHistory}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {t(lang, 'সব মুছুন', 'Clear all')}
                    </button>
                  </div>
                  <ul className="divide-y divide-slate-100">
                    {history.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleApplyHistory(item)}
                          className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-lg px-2 transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            {item.label && (
                              <div className="text-xs font-semibold text-navy-900 truncate">
                                {item.label}
                              </div>
                            )}
                            <div className="text-xs sm:text-sm text-slate-700 tabular-nums">
                              {formatDMYHyphen(item.dob, lang)} →{' '}
                              {formatDMYHyphen(item.asOf, lang)}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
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
              {dobParsed ? formatCompactBirthday(dobParsed, lang) : dob}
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
