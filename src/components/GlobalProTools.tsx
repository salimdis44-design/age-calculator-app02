import { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  CalendarPlus,
  Download,
  Plane,
  Plus,
  Timer,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  GoalCategory,
  GoalCountdown,
  Lang,
  ReminderPrefs,
  SavedBirthday,
  VisaTrip,
} from '../types';
import { getTodayDate, parseLocalDate, toDateInputValue } from '../utils/ageCalc';
import { calcSchengenStay } from '../utils/globalTools';
import {
  formatDisplayDate,
  formatNumber,
  t,
  t4,
  toLocalDigits,
} from '../utils/i18n';
import {
  downloadAllBirthdaysICS,
  downloadGoalICS,
  isNativeReminderSupported,
  requestBrowserNotificationPermission,
} from '../services/notifications';
import { DateSelectorBar } from './DateSelectorBar';
import { NativeAdSlot } from './NativeAdSlot';

/* -------------------------------------------------------------------------- */
/* 1. Schengen / Rolling-Window Visa Day Counter                              */
/* -------------------------------------------------------------------------- */
const VISA_PRESETS = [
  { id: 'schengen', labelBn: 'শেনজেন (৯০/১৮০)', labelEn: 'Schengen (90/180)', labelHi: 'शेंगेन (90/180)', labelEs: 'Schengen (90/180)', max: 90, win: 180 },
  { id: 'jp', labelBn: 'জাপান/কোরিয়া (৯০/১৮০)', labelEn: '90 / 180 Standard', labelHi: '90 / 180 मानक', labelEs: '90 / 180 estándar', max: 90, win: 180 },
  { id: 'custom30', labelBn: '৩০ / ৯০ দিন', labelEn: '30 / 90 Days', labelHi: '30 / 90 दिन', labelEs: '30 / 90 días', max: 30, win: 90 },
  { id: 'custom180', labelBn: '১৮০ / ৩৬৫ দিন', labelEn: '180 / 365 Days', labelHi: '180 / 365 दिन', labelEs: '180 / 365 días', max: 180, win: 365 },
];

export function VisaCounterPanel({
  lang,
  trips,
  onSaveTrips,
  onNotify,
}: {
  lang: Lang;
  trips: VisaTrip[];
  onSaveTrips: (trips: VisaTrip[]) => void;
  onNotify: (msg: string) => void;
}) {
  const todayStr = toDateInputValue(getTodayDate());
  const [presetId, setPresetId] = useState('schengen');
  const [checkDate, setCheckDate] = useState(todayStr);
  const [label, setLabel] = useState('');
  const [entryDate, setEntryDate] = useState(() => {
    const d = getTodayDate();
    d.setDate(d.getDate() - 14);
    return toDateInputValue(d);
  });
  const [exitDate, setExitDate] = useState(todayStr);

  const preset = VISA_PRESETS.find((p) => p.id === presetId) || VISA_PRESETS[0];
  const res = useMemo(
    () => calcSchengenStay(trips, checkDate, preset.max, preset.win),
    [trips, checkDate, preset]
  );

  const handleAddTrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryDate || !exitDate || exitDate < entryDate) {
      onNotify(
        t(
          lang,
          'প্রস্থানের তারিখ প্রবেশের তারিখের আগে হতে পারে না',
          'Exit date cannot be before entry date'
        )
      );
      return;
    }
    const next: VisaTrip = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: label.trim() || undefined,
      entryDate,
      exitDate,
    };
    onSaveTrips([next, ...trips]);
    setLabel('');
    onNotify(t(lang, 'ভ্রমণ যোগ হয়েছে', 'Trip added'));
  };

  const handleRemoveTrip = (id: string) => {
    onSaveTrips(trips.filter((tr) => tr.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {VISA_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPresetId(p.id)}
            className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              presetId === p.id
                ? 'bg-navy-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t4(lang, p.labelBn, p.labelEn, p.labelHi, p.labelEs)}
          </button>
        ))}
      </div>

      <DateSelectorBar
        idPrefix="visa-asof"
        lang={lang}
        label={t(lang, 'যে তারিখে হিসাব করবেন', 'Reference / entry check date')}
        value={checkDate}
        onChange={setCheckDate}
        minYear={2010}
        maxYear={2035}
        variant="field"
        showWeekday
      />

      {res && (
        <div
          className={`rounded-2xl p-5 text-white ${
            res.isOverstay ? 'bg-rose-800' : 'bg-navy-800'
          }`}
        >
          <div className="flex items-center gap-2 text-xs text-sky-100">
            <Plane className="w-4 h-4" />
            <span>
              {t(
                lang,
                `গত ${toLocalDigits(preset.win, 'bn')} দিনের হিসাব (${res.windowStartStr} → ${res.windowEndStr})`,
                `Rolling ${preset.win}-day window (${res.windowStartStr} → ${res.windowEndStr})`,
                `पिछले ${preset.win} दिनों की अवधि (${res.windowStartStr} → ${res.windowEndStr})`,
                `Ventana móvil de ${preset.win} días (${res.windowStartStr} → ${res.windowEndStr})`
              )}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-3">
            <div>
              <div className="text-xs text-sky-200">
                {t(lang, 'ব্যবহৃত দিন', 'Days Used')}
              </div>
              <div className="text-3xl font-bold tabular-nums mt-0.5">
                {toLocalDigits(res.daysUsed, lang)} / {toLocalDigits(preset.max, lang)}
              </div>
            </div>
            <div>
              <div className="text-xs text-sky-200">
                {res.isOverstay
                  ? t(lang, 'অতিরিক্ত অবস্থান', 'Overstay')
                  : t(lang, 'বাকি আছে', 'Remaining')}
              </div>
              <div className="text-3xl font-bold tabular-nums mt-0.5">
                {toLocalDigits(Math.abs(res.daysRemaining), lang)} {t(lang, 'দিন', 'd')}
              </div>
            </div>
          </div>
          {res.nextFreedDate && (
            <div className="mt-3 pt-3 border-t border-white/15 text-xs text-sky-100 tabular-nums space-y-1">
              <div>
                {t(lang, 'পরবর্তী দিন খালি হবে: ', 'Next day frees up: ')}
                <strong>{formatDisplayDate(res.nextFreedDate, lang)}</strong>
              </div>
              {res.fullAllowanceDate && (
                <div>
                  {t(
                    lang,
                    `পূর্ণ ${toLocalDigits(preset.max, 'bn')} দিন মিলবে: `,
                    `Full ${preset.max}-day reset: `,
                    `पूर्ण ${preset.max} दिन रीसेट: `,
                    `Reinicio completo de ${preset.max} días: `
                  )}
                  <strong>{formatDisplayDate(res.fullAllowanceDate, lang)}</strong>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add Trip Form */}
      <form
        onSubmit={handleAddTrip}
        className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3"
      >
        <div className="text-xs font-semibold text-slate-800">
          {t(lang, 'ভ্রমণ যোগ করুন (প্রবেশ ও প্রস্থানসহ)', 'Add a Trip (Entry & Exit included)')}
        </div>
        <input
          type="text"
          maxLength={40}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t(lang, 'দেশ / নোট (যেমন: প্যারিস, বার্লিন)', 'Destination / note (e.g. Paris)')}
          className="w-full min-h-[42px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <DateSelectorBar
            idPrefix="visa-entry"
            lang={lang}
            label={t(lang, 'প্রবেশের তারিখ', 'Entry date')}
            value={entryDate}
            onChange={setEntryDate}
            minYear={2010}
            maxYear={2035}
            variant="field"
          />
          <DateSelectorBar
            idPrefix="visa-exit"
            lang={lang}
            label={t(lang, 'প্রস্থানের তারিখ', 'Exit date')}
            value={exitDate}
            onChange={setExitDate}
            minYear={2010}
            maxYear={2035}
            variant="field"
          />
        </div>
        <button
          type="submit"
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-800 text-white text-xs sm:text-sm font-semibold hover:bg-navy-900 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t(lang, 'ভ্রমণ সংরক্ষণ করুন', 'Add Trip')}
        </button>
      </form>

      {trips.length > 0 && (
        <ul className="space-y-2">
          {trips.map((tr) => {
            const s = parseLocalDate(tr.entryDate);
            const e = parseLocalDate(tr.exitDate);
            const span =
              s && e && e >= s
                ? Math.round(
                    (Date.UTC(e.getFullYear(), e.getMonth(), e.getDate()) -
                      Date.UTC(s.getFullYear(), s.getMonth(), s.getDate())) /
                      86_400_000
                  ) + 1
                : 0;
            return (
              <li
                key={tr.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {tr.label || t(lang, 'ভ্রমণ', 'Trip')}
                  </div>
                  <div className="text-xs text-slate-500 tabular-nums">
                    {tr.entryDate} → {tr.exitDate} ·{' '}
                    {t(lang, `${toLocalDigits(span, 'bn')} দিন`, `${span}d`, `${span} दि.`, `${span}d`)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveTrip(tr.id)}
                  aria-label={t(lang, 'মুছুন', 'Delete')}
                  className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-[11px] text-slate-500 leading-relaxed">
        {t(
          lang,
          'নোট: এটি আনুমানিক রোলিং উইন্ডো হিসাব। ভ্রমণের আগে অবশ্যই সংশ্লিষ্ট দেশের দূতাবাস বা ইমিগ্রেশন নিয়ম যাচাই করুন।',
          'Note: Informational rolling-window estimate only. Always verify official rules with immigration authorities before travel.'
        )}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Live Goal & Event Countdowns                                            */
/* -------------------------------------------------------------------------- */
const GOAL_CATEGORIES: Array<{ id: GoalCategory; bn: string; en: string; hi: string; es: string }> = [
  { id: 'exam', bn: 'পরীক্ষা', en: 'Exam', hi: 'परीक्षा', es: 'Examen' },
  { id: 'wedding', bn: 'বিয়ে', en: 'Wedding', hi: 'शादी', es: 'Boda' },
  { id: 'travel', bn: 'ভ্রমণ', en: 'Travel', hi: 'यात्रा', es: 'Viaje' },
  { id: 'launch', bn: 'লক্ষ্য / প্রজেক্ট', en: 'Launch', hi: 'लक्ष्य / लॉन्च', es: 'Meta / Lanzamiento' },
  { id: 'other', bn: 'অন্যান্য', en: 'Other', hi: 'अन्य', es: 'Otro' },
];

export function GoalCountdownsPanel({
  lang,
  goals,
  onSaveGoals,
  onNotify,
}: {
  lang: Lang;
  goals: GoalCountdown[];
  onSaveGoals: (goals: GoalCountdown[]) => void;
  onNotify: (msg: string) => void;
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GoalCategory>('exam');
  const [targetDate, setTargetDate] = useState(() => {
    const d = getTodayDate();
    d.setDate(d.getDate() + 45);
    return toDateInputValue(d);
  });

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean || !targetDate) {
      onNotify(t(lang, 'শিরোনাম ও তারিখ দিন', 'Enter title and target date'));
      return;
    }
    const next: GoalCountdown = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: clean,
      category,
      targetDate,
      createdAt: Date.now(),
    };
    onSaveGoals([next, ...goals]);
    setTitle('');
    onNotify(t(lang, 'কাউন্টডাউন যোগ হয়েছে', 'Countdown added'));
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={handleAdd}
        className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3"
      >
        <input
          type="text"
          maxLength={50}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t(
            lang,
            'ইভেন্টের নাম (যেমন: বিসিএস পরীক্ষা, ইউরোপ ট্রিপ)',
            'Event name (e.g. Final Exam, Japan Trip)'
          )}
          className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30"
        />
        <div className="flex flex-wrap gap-1.5">
          {GOAL_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors ${
                category === c.id
                  ? 'bg-navy-800 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {t4(lang, c.bn, c.en, c.hi, c.es)}
            </button>
          ))}
        </div>
        <DateSelectorBar
          idPrefix="goal-date"
          lang={lang}
          label={t(lang, 'টার্গেট তারিখ', 'Target date')}
          value={targetDate}
          onChange={setTargetDate}
          minYear={2020}
          maxYear={2060}
          variant="field"
          showWeekday
        />
        <button
          type="submit"
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy-800 text-white text-xs sm:text-sm font-semibold hover:bg-navy-900 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {t(lang, 'লাইভ কাউন্টডাউন তৈরি করুন', 'Create Live Countdown')}
        </button>
      </form>

      {goals.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-8 text-center">
          <Timer className="w-8 h-8 text-navy-800 mx-auto mb-2 opacity-80" />
          <p className="text-sm text-slate-600">
            {t(
              lang,
              'পরীক্ষা, বিয়ে, ভ্রমণ বা যেকোনো লক্ষ্যের লাইভ কাউন্টডাউন যোগ করুন।',
              'Add exams, weddings, trips, or milestones for a live second-by-second countdown.'
            )}
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {goals.map((g) => {
            const target = parseLocalDate(g.targetDate);
            const targetMs = target ? target.getTime() : nowMs;
            const diffMs = targetMs - nowMs;
            const passed = diffMs <= 0;
            const absSec = Math.floor(Math.abs(diffMs) / 1000);
            const days = Math.floor(absSec / 86400);
            const hrs = Math.floor((absSec % 86400) / 3600);
            const mins = Math.floor((absSec % 3600) / 60);
            const secs = absSec % 60;
            const totalSpan = Math.max(86400_000, targetMs - g.createdAt);
            const pct = passed
              ? 100
              : Math.min(100, Math.max(0, Math.round(((nowMs - g.createdAt) / totalSpan) * 100)));
            const catMeta = GOAL_CATEGORIES.find((c) => c.id === g.category);

            return (
              <li
                key={g.id}
                className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs text-navy-800 font-medium">
                      {catMeta ? t4(lang, catMeta.bn, catMeta.en, catMeta.hi, catMeta.es) : ''} ·{' '}
                      <span className="tabular-nums">
                        {target ? formatDisplayDate(target, lang) : g.targetDate}
                      </span>
                    </div>
                    <div className="text-base font-bold text-slate-900 mt-0.5 truncate">
                      {g.title}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        if (downloadGoalICS(g, lang)) {
                          onNotify(t(lang, 'ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে', 'Calendar .ics downloaded'));
                        }
                      }}
                      title={t(lang, 'ক্যালেন্ডারে যোগ করুন', 'Add to calendar')}
                      aria-label={t(lang, 'ক্যালেন্ডারে যোগ করুন', 'Add to calendar')}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4 text-navy-800" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSaveGoals(goals.filter((item) => item.id !== g.id))}
                      aria-label={t(lang, 'মুছুন', 'Delete')}
                      className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
                  {[
                    { v: days, bn: 'দিন', en: 'Days', hi: 'दिन', es: 'Días' },
                    { v: hrs, bn: 'ঘণ্টা', en: 'Hours', hi: 'घंटे', es: 'Horas' },
                    { v: mins, bn: 'মিনিট', en: 'Mins', hi: 'मिनट', es: 'Min' },
                    { v: secs, bn: 'সেকেন্ড', en: 'Secs', hi: 'सेकंड', es: 'Seg' },
                  ].map((u) => (
                    <div key={u.en} className="rounded-xl bg-white border border-slate-200/80 py-2">
                      <div className="text-lg font-bold text-navy-900">
                        {formatNumber(u.v, lang)}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {t4(lang, u.bn, u.en, u.hi, u.es)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="h-1.5 rounded-full bg-slate-200/80 overflow-hidden">
                  <div className="h-full bg-navy-800 rounded-full" style={{ width: `${pct}%` }} />
                </div>
                <div className="text-[11px] text-slate-500 tabular-nums">
                  {passed
                    ? t(lang, 'লক্ষ্য তারিখ অতিক্রান্ত হয়েছে', 'Target date reached / passed')
                    : t(
                        lang,
                        `অগ্রগতি: ${toLocalDigits(pct, 'bn')}%`,
                        `Progress: ${pct}%`,
                        `प्रगति: ${pct}%`,
                        `Progreso: ${pct}%`
                      )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <NativeAdSlot placementId="drawer_countdowns" height={96} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Reminder Preferences, Bulk Calendar Export & Full Backup/Restore        */
/* -------------------------------------------------------------------------- */
export function ReminderSettingsPanel({
  lang,
  prefs,
  onSavePrefs,
  birthdays,
  onExportFullBackup,
  onTriggerImport,
  onNotify,
}: {
  lang: Lang;
  prefs: ReminderPrefs;
  onSavePrefs: (prefs: ReminderPrefs) => void;
  birthdays: SavedBirthday[];
  onExportFullBackup: () => void;
  onTriggerImport: () => void;
  onNotify: (msg: string) => void;
}) {
  const nativeSupported = isNativeReminderSupported();
  const [webPerm, setWebPerm] = useState<string>(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission;
  });

  const handleRequestBrowser = async () => {
    const res = await requestBrowserNotificationPermission();
    setWebPerm(res);
    if (res === 'granted') {
      onNotify(t(lang, 'ব্রাউজার নোটিফিকেশন চালু হয়েছে', 'Browser alerts enabled'));
    } else if (res === 'denied') {
      onNotify(t(lang, 'ব্রাউজার সেটিংস থেকে অনুমতি দিন', 'Permission denied in browser settings'));
    } else {
      onNotify(t(lang, 'এই ব্রাউজারে সাপোর্ট নেই; .ics ব্যবহার করুন', 'Not supported here; use .ics export'));
    }
  };

  const handleBulkICS = () => {
    const ok = downloadAllBirthdaysICS(birthdays, lang, prefs);
    if (ok) {
      onNotify(
        t(
          lang,
          'সব জন্মদিন একসাথে .ics ফাইলে ডাউনলোড হয়েছে',
          'All reminders exported to a single .ics file'
        )
      );
    } else {
      onNotify(
        t(
          lang,
          'আগে "আমার তারিখ" ট্যাবে কিছু জন্মদিন সেভ করুন',
          'Save some dates in My Dates first'
        )
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Bell className="w-4 h-4 text-navy-800" />
          <span>{t(lang, 'রিমাইন্ডারের সময়সূচি', 'Reminder Timing')}</span>
        </div>

        <label className="flex items-center justify-between gap-3 text-sm text-slate-700 cursor-pointer">
          <span>{t(lang, '৭ দিন আগে সতর্কবার্তা', '7 days before')}</span>
          <input
            type="checkbox"
            checked={prefs.daysBefore7}
            onChange={(e) => onSavePrefs({ ...prefs, daysBefore7: e.target.checked })}
            className="w-4 h-4 accent-navy-800"
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm text-slate-700 cursor-pointer">
          <span>{t(lang, '১ দিন আগে সতর্কবার্তা', '1 day before')}</span>
          <input
            type="checkbox"
            checked={prefs.daysBefore1}
            onChange={(e) => onSavePrefs({ ...prefs, daysBefore1: e.target.checked })}
            className="w-4 h-4 accent-navy-800"
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm text-slate-700 cursor-pointer">
          <span>{t(lang, 'জন্মদিনের সকালে', 'Morning of the day')}</span>
          <input
            type="checkbox"
            checked={prefs.sameDay}
            onChange={(e) => onSavePrefs({ ...prefs, sameDay: e.target.checked })}
            className="w-4 h-4 accent-navy-800"
          />
        </label>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200/70">
          <label htmlFor="rem-hour" className="text-sm text-slate-700">
            {t(lang, 'পছন্দের সময়', 'Notification hour')}
          </label>
          <select
            id="rem-hour"
            value={prefs.hour}
            onChange={(e) => onSavePrefs({ ...prefs, hour: Number(e.target.value) })}
            className="min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold tabular-nums"
          >
            {[6, 7, 8, 9, 10, 12, 18, 20].map((h) => (
              <option key={h} value={h}>
                {toLocalDigits(String(h).padStart(2, '0'), lang)}:
                {toLocalDigits('00', lang)}
              </option>
            ))}
          </select>
        </div>

        {!nativeSupported && (
          <div className="pt-2 border-t border-slate-200/70">
            <button
              type="button"
              onClick={() => void handleRequestBrowser()}
              className="w-full min-h-[42px] rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-navy-900 hover:bg-slate-100 cursor-pointer"
            >
              {webPerm === 'granted'
                ? t(lang, 'ব্রাউজার অ্যালার্ট চালু আছে', 'Browser Alerts Enabled')
                : t(lang, 'ব্রাউজার অ্যালার্টের অনুমতি দিন', 'Enable Browser Alerts')}
            </button>
          </div>
        )}
      </div>

      {/* Calendar Export */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
        <div className="text-sm font-bold text-slate-900">
          {t(lang, 'ফোনের ক্যালেন্ডার (.ics)', 'Phone Calendar (.ics)')}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          {t(
            lang,
            'একটি ফাইলেই সব জন্মদিন Google বা Apple Calendar-এ যুক্ত করুন (প্রতি বছর স্বয়ংক্রিয়ভাবে পুনরাবৃত্তি হবে)।',
            'Import all saved birthdays into Google or Apple Calendar at once with recurring yearly alerts.'
          )}
        </p>
        <button
          type="button"
          onClick={handleBulkICS}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-navy-800 text-white text-xs sm:text-sm font-semibold hover:bg-navy-900 cursor-pointer"
        >
          <CalendarPlus className="w-4 h-4" />
          {t(
            lang,
            `সব জন্মদিন ক্যালেন্ডারে এক্সপোর্ট (${toLocalDigits(birthdays.length, 'bn')})`,
            `Export All Birthdays (.ics) (${birthdays.length})`,
            `सभी जन्मदिन एक्सपोर्ट करें (.ics) (${birthdays.length})`,
            `Exportar todos los cumpleaños (.ics) (${birthdays.length})`
          )}
        </button>
      </div>

      {/* Full v2 Backup */}
      <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
        <div className="text-sm font-bold text-slate-900">
          {t(lang, 'সম্পূর্ণ ডেটা ব্যাকআপ ও রিস্টোর', 'Full Backup & Restore')}
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          {t(
            lang,
            'জন্মদিন, কাউন্টডাউন, ভিসা ট্রিপ, শিশুর চেকলিস্ট ও সেটিংস সব এক JSON ফাইলে সংরক্ষণ করুন।',
            'Saves birthdays, goal countdowns, visa trips, baby checklists, and preferences in one JSON file.'
          )}
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onExportFullBackup}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-navy-900 hover:bg-slate-100 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t(lang, 'ব্যাকআপ নিন', 'Export JSON')}
          </button>
          <button
            type="button"
            onClick={onTriggerImport}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-navy-900 hover:bg-slate-100 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {t(lang, 'রিস্টোর করুন', 'Restore JSON')}
          </button>
        </div>
      </div>

      <NativeAdSlot placementId="drawer_reminders" height={96} />
    </div>
  );
}
