import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarClock,
  CalendarPlus,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  DrawerToolId,
  EventType,
  Lang,
  RelationType,
  ReminderPrefs,
  SavedBirthday,
} from '../types';
import { EVENT_TYPE_LABELS } from '../data/wishes';
import {
  downloadAllBirthdaysICS,
  downloadEventICS,
  isNativeReminderSupported,
} from '../services/notifications';
import { NativeAdSlot } from './NativeAdSlot';
import { pauseNativeBanner } from '../services/admob';
import { registerBackHandler } from '../utils/backNavigation';
import {
  calculateAge,
  getEventCountdown,
  getTodayDate,
  toDateInputValue,
} from '../utils/ageCalc';
import {
  formatDMYHyphen,
  getOrdinalSuffix,
  RELATION_LABELS,
  t,
  t4,
  toLocalDigits,
} from '../utils/i18n';
import { copyToClipboard } from '../utils/shareCard';
import { DateSelectorBar } from './DateSelectorBar';

interface SavedBirthdaysViewProps {
  lang: Lang;
  birthdays: SavedBirthday[];
  reminderPrefs: ReminderPrefs;
  lastBackupAt: number;
  onBackupDone: () => void;
  onExportFullBackup: () => void;
  onOpenTool: (tool: DrawerToolId) => void;
  onOpenGreetingCard: (name?: string, dob?: string) => void;
  onAdd: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onUpdate: (id: string, entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  onImport: (payload: unknown) => void;
  onOpenInCalculator: (entry: SavedBirthday) => void;
  onNotify: (msg: string) => void;
}

type SortKey = 'name' | 'upcoming' | 'age';
type FilterKey = 'all' | 'birthdays' | 'events';

const ALL_EVENT_TYPES: EventType[] = [
  'birthday',
  'anniversary',
  'baby',
  'exam',
  'expiry',
  'other',
];

function allowsFutureDate(type: EventType): boolean {
  return type === 'exam' || type === 'expiry' || type === 'other';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function SavedBirthdaysView({
  lang,
  birthdays,
  reminderPrefs,
  lastBackupAt,
  onBackupDone,
  onExportFullBackup,
  onOpenTool,
  onOpenGreetingCard,
  onAdd,
  onUpdate,
  onDelete,
  onImport,
  onOpenInCalculator,
  onNotify,
}: SavedBirthdaysViewProps) {
  const [sortBy, setSortBy] = useState<SortKey>('upcoming');
  const [sortAsc, setSortAsc] = useState(true);
  const [filterBy, setFilterBy] = useState<FilterKey>('all');
  const [dismissBackupTip, setDismissBackupTip] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const releaseBanner = pauseNativeBanner();
    const releaseBack = registerBackHandler(() => setModalOpen(false));
    return () => {
      releaseBack();
      releaseBanner();
    };
  }, [modalOpen]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [relation, setRelation] = useState<RelationType>('family');
  const [eventType, setEventType] = useState<EventType>('birthday');
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [description, setDescription] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const todayStr = toDateInputValue(getTodayDate());
  const nativeSupported = isNativeReminderSupported();

  const needsBackupReminder =
    !dismissBackupTip &&
    birthdays.length >= 3 &&
    Date.now() - lastBackupAt > 30 * 86400_000;

  const handleExportBackup = () => {
    onExportFullBackup();
    onBackupDone();
  };

  const handleBulkICSExport = () => {
    if (downloadAllBirthdaysICS(birthdays, lang, reminderPrefs)) {
      onNotify(
        t(
          lang,
          'সব জন্মদিন একসাথে .ics ফাইলে ডাউনলোড হয়েছে',
          'All dates exported to a single .ics file'
        )
      );
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || (typeof parsed !== 'object' && !Array.isArray(parsed))) {
        throw new Error('Invalid');
      }
      onImport(parsed);
    } catch {
      onNotify(t(lang, 'সঠিক ব্যাকআপ ফাইল নির্বাচন করুন', 'Invalid backup file'));
    }
  };

  const handleSortClick = (key: SortKey) => {
    if (sortBy === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(key);
      setSortAsc(true);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setName('');
    setDob('1995-01-01');
    setRelation('family');
    setEventType('birthday');
    setReminderEnabled(true);
    setDescription('');
    setModalOpen(true);
  };

  const openEditModal = (entry: SavedBirthday) => {
    setEditingId(entry.id);
    setName(entry.name);
    setDob(entry.dob);
    setRelation(entry.relation);
    setEventType(entry.eventType || 'birthday');
    setReminderEnabled(entry.reminderEnabled ?? false);
    setDescription(entry.description || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName || !dob) {
      onNotify(t(lang, 'নাম ও তারিখ উভয়ই দিন', 'Enter both name and date'));
      return;
    }
    if (!allowsFutureDate(eventType) && dob > todayStr) {
      onNotify(
        t(
          lang,
          'এই ইভেন্টের তারিখ ভবিষ্যতের হতে পারে না',
          'This date cannot be in the future'
        )
      );
      return;
    }
    const payload: Omit<SavedBirthday, 'id' | 'createdAt'> = {
      name: cleanName,
      dob,
      relation,
      eventType,
      reminderEnabled,
      description: description.trim() || undefined,
    };
    if (editingId) {
      onUpdate(editingId, payload);
    } else {
      onAdd(payload);
    }
    setModalOpen(false);
  };

  const handleCopyWish = async (entry: SavedBirthday, turningAge: number) => {
    const type: EventType = entry.eventType || 'birthday';
    let msg: string;
    if (type === 'anniversary') {
      msg = t4(
        lang,
        `শুভ বিবাহবার্ষিকী ${entry.name}! একসাথে সুন্দর, সুখী ও দীর্ঘ পথচলা কামনা করি।`,
        `Happy Anniversary, ${entry.name}! Wishing you many more wonderful years together.`,
        `सालगिरह मुबारक, ${entry.name}! आप दोनों के लिए ढेर सारी खुशियाँ और सुखद साथ की कामना।`,
        `¡Feliz aniversario, ${entry.name}! Les deseo muchos años más llenos de felicidad juntos.`
      );
    } else if (type === 'exam' || type === 'expiry' || type === 'other') {
      const label = EVENT_TYPE_LABELS[type][lang];
      const dateStr = formatDMYHyphen(entry.dob, lang);
      msg = t4(
        lang,
        `${entry.name} (${label}) — তারিখ: ${dateStr}`,
        `${entry.name} (${label}) — Date: ${dateStr}`,
        `${entry.name} (${label}) — तारीख: ${dateStr}`,
        `${entry.name} (${label}) — Fecha: ${dateStr}`
      );
    } else {
      const ageNum = Math.max(1, turningAge);
      msg = t4(
        lang,
        `শুভ জন্মদিন ${entry.name}! তোমার ${toLocalDigits(ageNum, 'bn')}তম জন্মদিনে অনেক অনেক শুভেচ্ছা ও ভালোবাসা। সুস্থ ও সুন্দর জীবন কামনা করি!`,
        `Happy ${getOrdinalSuffix(ageNum)} Birthday, ${entry.name}! Wishing you health, joy, and a wonderful year ahead.`,
        `जन्मदिन की हार्दिक शुभकामनाएँ, ${entry.name}! आपके ${ageNum}वें जन्मदिन पर स्वास्थ्य, खुशियाँ और उज्ज्वल भविष्य की कामना!`,
        `¡Feliz cumpleaños n.º ${ageNum}, ${entry.name}! Te deseo salud, alegría y un año maravilloso.`
      );
    }
    const ok = await copyToClipboard(msg);
    if (ok) {
      onNotify(t(lang, 'শুভেচ্ছা / তথ্য কপি হয়েছে', 'Copied to clipboard'));
    }
  };

  const handleDownloadICS = (entry: SavedBirthday) => {
    const ok = downloadEventICS(entry, lang);
    if (ok) {
      onNotify(
        t(
          lang,
          'ক্যালেন্ডার রিমাইন্ডার (.ics) ডাউনলোড হয়েছে',
          'Calendar reminder (.ics) downloaded'
        )
      );
    } else {
      onNotify(
        t(lang, 'রিমাইন্ডার ফাইল তৈরি হয়নি', 'Could not create reminder file')
      );
    }
  };

  const allEnriched = useMemo(() => {
    return birthdays.map((entry) => {
      const type: EventType = entry.eventType || 'birthday';
      const meta = EVENT_TYPE_LABELS[type];
      const countdown = getEventCountdown(entry.dob, meta.recurring, todayStr);
      const calc = allowsFutureDate(type) ? null : calculateAge(entry.dob, todayStr);
      return { entry, type, meta, countdown, calc };
    });
  }, [birthdays, todayStr]);

  const upcoming30 = useMemo(() => {
    return allEnriched
      .filter(
        (item) =>
          item.countdown !== null &&
          item.countdown.daysRemaining >= 0 &&
          item.countdown.daysRemaining <= 30
      )
      .sort(
        (a, b) =>
          (a.countdown?.daysRemaining ?? 999) - (b.countdown?.daysRemaining ?? 999)
      );
  }, [allEnriched]);

  const enriched = useMemo(() => {
    const dir = sortAsc ? 1 : -1;
    return allEnriched
      .filter((item) => {
        if (filterBy === 'birthdays') return item.type === 'birthday';
        if (filterBy === 'events') return item.type !== 'birthday';
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'name') {
          return a.entry.name.localeCompare(b.entry.name) * dir;
        }
        if (sortBy === 'age') {
          return ((a.calc?.totalDays ?? -1) - (b.calc?.totalDays ?? -1)) * dir;
        }
        const ad = a.countdown?.daysRemaining ?? 99999;
        const bd = b.countdown?.daysRemaining ?? 99999;
        // Push past one-time events to the bottom when sorting ascending
        const aScore = ad < 0 ? 1000000 + Math.abs(ad) : ad;
        const bScore = bd < 0 ? 1000000 + Math.abs(bd) : bd;
        return (aScore - bScore) * dir;
      });
  }, [allEnriched, filterBy, sortBy, sortAsc]);

  const sortOptions: Array<{ key: SortKey; bn: string; en: string; hi: string; es: string }> = [
    { key: 'name', bn: 'নাম', en: 'Name', hi: 'नाम', es: 'Nombre' },
    { key: 'upcoming', bn: 'আসন্ন', en: 'Upcoming', hi: 'आगामी', es: 'Próximo' },
    { key: 'age', bn: 'বয়স', en: 'Age', hi: 'आयु', es: 'Edad' },
  ];

  const filterOptions: Array<{ key: FilterKey; bn: string; en: string; hi: string; es: string }> = [
    { key: 'all', bn: 'সব', en: 'All', hi: 'सभी', es: 'Todos' },
    { key: 'birthdays', bn: 'জন্মদিন', en: 'Birthdays', hi: 'जन्मदिन', es: 'Cumpleaños' },
    { key: 'events', bn: 'ইভেন্ট', en: 'Events', hi: 'इवेंट्स', es: 'Eventos' },
  ];

  return (
    <div className="animate-panel pb-20">
      {/* Navy Sort Bar */}
      <div className="bg-navy-800 -mx-4 px-4 sm:mx-0 sm:px-6 sm:rounded-b-2xl shadow-sm">
        <div className="max-w-3xl mx-auto grid grid-cols-3 h-12 items-center">
          {sortOptions.map((opt) => {
            const isActive = sortBy === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleSortClick(opt.key)}
                className={`h-full inline-flex items-center justify-center gap-1 text-sm font-medium transition-colors cursor-pointer ${
                  isActive ? 'text-white' : 'text-sky-200/80 hover:text-white'
                }`}
              >
                <span>{t4(lang, opt.bn, opt.en, opt.hi, opt.es)}</span>
                {isActive &&
                  (sortAsc ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  ))}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto mt-4 space-y-4">
        {/* Quiet Backup Reminder banner */}
        {needsBackupReminder && (
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-900">
            <span>
              {t(
                lang,
                'নিরাপত্তার জন্য আপনার সংরক্ষিত তারিখগুলো একটি ব্যাকআপ ফাইলে ডাউনলোড করে রাখুন।',
                'Consider exporting a backup copy of your saved dates for safekeeping.'
              )}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleExportBackup}
                className="font-semibold underline underline-offset-2 cursor-pointer"
              >
                {t(lang, 'ব্যাকআপ নিন', 'Export')}
              </button>
              <button
                type="button"
                onClick={() => setDismissBackupTip(true)}
                aria-label={t(lang, 'বন্ধ করুন', 'Dismiss')}
                className="p-1 opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Upcoming 30 Days Summary Strip */}
        {upcoming30.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/70">
            <div className="flex items-center gap-2 text-sm font-semibold text-navy-900 mb-2.5">
              <CalendarClock className="w-4 h-4" />
              {t(
                lang,
                `আগামী ৩০ দিনে আসন্ন (${toLocalDigits(upcoming30.length, 'bn')})`,
                `Coming up in 30 days (${upcoming30.length})`,
                `अगले 30 दिनों में आने वाले (${upcoming30.length})`,
                `Próximos 30 días (${upcoming30.length})`
              )}
            </div>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {upcoming30.map(({ entry, meta, countdown }) => (
                <button
                  key={`up-${entry.id}`}
                  type="button"
                  onClick={() => onOpenInCalculator(entry)}
                  className="shrink-0 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-2 text-left hover:border-navy-600/40 transition-colors cursor-pointer"
                >
                  <div className="text-xs font-semibold text-slate-900 whitespace-nowrap">
                    {entry.name}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums whitespace-nowrap">
                    {meta[lang]} ·{' '}
                    {countdown?.isToday
                      ? t(lang, 'আজই!', 'Today!')
                      : t(
                          lang,
                          `${toLocalDigits(countdown?.daysRemaining ?? 0, 'bn')} দিন পর`,
                          `in ${countdown?.daysRemaining ?? 0}d`,
                          `${countdown?.daysRemaining ?? 0} दिन बाद`,
                          `en ${countdown?.daysRemaining ?? 0}d`
                        )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Filter chips + Backup/Restore toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {filterOptions.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilterBy(opt.key)}
                className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  filterBy === opt.key
                    ? 'bg-navy-800 text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                {t4(lang, opt.bn, opt.en, opt.hi, opt.es)}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenTool('family')}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-navy-800" />
              {t(lang, 'ফ্যামিলি ট্রি', 'Family Tree')}
            </button>
            <button
              type="button"
              onClick={() => onOpenTool('reminders')}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Bell className="w-3.5 h-3.5 text-navy-800" />
              {t(lang, 'অ্যালার্ট', 'Alerts')}
            </button>
            {birthdays.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={handleBulkICSExport}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <CalendarPlus className="w-3.5 h-3.5 text-navy-800" />
                  {t(lang, 'সব .ics', 'All .ics')}
                </button>
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-navy-800" />
                  {t(lang, 'ব্যাকআপ', 'Export')}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-navy-800" />
              {t(lang, 'রিস্টোর', 'Import')}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Empty State or Cards */}
        {birthdays.length === 0 ? (
          <div className="bg-white rounded-2xl px-6 py-12 text-center shadow-sm border border-slate-200/70">
            <div className="mx-auto mb-5 w-32 h-24 flex items-center justify-center" aria-hidden="true">
              <svg viewBox="0 0 140 100" className="w-full h-full">
                <rect x="20" y="20" width="100" height="68" rx="14" className="fill-slate-100 dark:fill-slate-800/80 stroke-slate-300 dark:stroke-slate-700" strokeWidth="2" />
                <path d="M20 38 H120" className="stroke-slate-200 dark:stroke-slate-700" strokeWidth="2" />
                <rect x="42" y="11" width="8" height="16" rx="4" style={{ fill: 'var(--color-navy-800)' }} />
                <rect x="90" y="11" width="8" height="16" rx="4" style={{ fill: 'var(--color-navy-800)' }} />
                <circle cx="48" cy="56" r="6" className="fill-amber-300" />
                <circle cx="70" cy="56" r="6" className="fill-slate-200 dark:fill-slate-700" />
                <circle cx="92" cy="56" r="6" className="fill-slate-200 dark:fill-slate-700" />
                <circle cx="48" cy="74" r="6" className="fill-slate-200 dark:fill-slate-700" />
                <circle cx="70" cy="74" r="6" style={{ fill: 'var(--color-navy-700)' }} opacity="0.35" />
                <circle cx="92" cy="74" r="6" className="fill-slate-200 dark:fill-slate-700" />
                <circle cx="114" cy="24" r="11" className="fill-amber-400" />
                <path d="M114 19 v10 M109 24 h10" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
              </svg>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              {t(lang, 'এখনো কোনো তারিখ সংরক্ষিত নেই', 'No saved dates yet')}
            </h2>
            <p className="text-sm text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
              {t(
                lang,
                'নিচের বাটনে ট্যাপ করে জন্মদিন, বিবাহবার্ষিকী, পরীক্ষা বা মেয়াদ শেষের তারিখ যোগ করুন।',
                'Tap the button below to save birthdays, anniversaries, baby milestones, exams, or expiry dates.'
              )}
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-6 min-h-[44px] inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 shadow-sm transition active:scale-[0.98] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {t(lang, 'নতুন তারিখ যোগ করুন', 'Add Date / Event')}
            </button>
          </div>
        ) : enriched.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center shadow-sm border border-slate-200/70 text-sm text-slate-500">
            {t(lang, 'এই ক্যাটাগরিতে কোনো তারিখ নেই।', 'No saved items match this filter.')}
          </div>
        ) : (
          <div className="space-y-3">
            {enriched.map(({ entry, type, meta, countdown, calc }) => {
              const isToday = countdown?.isToday ?? false;
              const isPastOneTime = countdown?.isPast ?? false;
              const daysRemaining = countdown?.daysRemaining ?? 0;
              const nextM = countdown?.monthsRemaining ?? 0;
              const nextD = countdown?.daysAfterMonths ?? 0;
              const yearsOld = calc?.ymd.years ?? 0;
              const turningAge = isToday ? yearsOld : yearsOld + 1;
              const canMakeCard = type === 'birthday' || type === 'anniversary' || type === 'baby';

              const countdownText = isToday
                ? t(lang, 'আজই!', 'Today!')
                : isPastOneTime
                ? t(
                    lang,
                    `${toLocalDigits(Math.abs(daysRemaining), 'bn')} দিন আগে পেরিয়ে গেছে`,
                    `${Math.abs(daysRemaining)} days ago`,
                    `${Math.abs(daysRemaining)} दिन पहले`,
                    `hace ${Math.abs(daysRemaining)} días`
                  )
                : meta.recurring === 'monthly'
                ? t(
                    lang,
                    `${toLocalDigits(daysRemaining, 'bn')} দিন পর (${toLocalDigits(
                      countdown?.yearsCompleted ?? 0,
                      'bn'
                    )} মাস)`,
                    `in ${daysRemaining}d (${countdown?.yearsCompleted ?? 0} mo)`,
                    `${daysRemaining} दिन बाद (${countdown?.yearsCompleted ?? 0} माह)`,
                    `en ${daysRemaining}d (${countdown?.yearsCompleted ?? 0} m)`
                  )
                : nextM > 0
                ? t4(
                    lang,
                    `${toLocalDigits(nextM, 'bn')} মাস ${toLocalDigits(nextD, 'bn')} দিন`,
                    `${nextM} months ${nextD} days`,
                    `${nextM} माह ${nextD} दिन`,
                    `${nextM} meses ${nextD} días`
                  )
                : t(
                    lang,
                    `${toLocalDigits(daysRemaining, 'bn')} দিন বাকি`,
                    `${daysRemaining} days left`,
                    `${daysRemaining} दिन बाकी`,
                    `faltan ${daysRemaining} días`
                  );

              const isSoon = !isPastOneTime && !isToday && daysRemaining > 0 && daysRemaining <= 7;
              const avatarPalette = [
                'bg-sky-100 text-sky-900 dark:bg-sky-900/50 dark:text-sky-100',
                'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-100',
                'bg-amber-100 text-amber-900 dark:bg-amber-900/45 dark:text-amber-100',
                'bg-indigo-100 text-indigo-900 dark:bg-indigo-900/50 dark:text-indigo-100',
                'bg-rose-100 text-rose-900 dark:bg-rose-900/45 dark:text-rose-100',
                'bg-teal-100 text-teal-900 dark:bg-teal-900/50 dark:text-teal-100',
              ];
              const colorHash = Array.from(entry.name || '').reduce(
                (acc, ch) => acc + ch.charCodeAt(0),
                0
              );
              const avatarTone = avatarPalette[colorHash % avatarPalette.length];

              return (
                <article
                  key={entry.id}
                  onClick={() => onOpenInCalculator(entry)}
                  className={`bg-white rounded-2xl p-4 sm:p-5 shadow-sm border transition-all cursor-pointer hover:shadow-md ${
                    isToday
                      ? 'border-emerald-400/70 ring-1 ring-emerald-300/40 dark:border-emerald-500/60'
                      : isSoon
                      ? 'border-amber-300/80 ring-1 ring-amber-200/40 dark:border-amber-500/50'
                      : 'border-slate-200/70 hover:border-navy-600/40'
                  }`}
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    {/* Color-coded Initial Avatar */}
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full shrink-0 flex items-center justify-center font-bold text-base sm:text-lg shadow-xs ${avatarTone}`}
                    >
                      {getInitials(entry.name)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-500 tabular-nums">
                        <span className="font-semibold text-navy-800">{meta[lang]}</span>
                        <span>·</span>
                        <span>{RELATION_LABELS[entry.relation][lang]}</span>
                        {!allowsFutureDate(type) && calc?.isValid && (
                          <>
                            <span>·</span>
                            <span>
                              {t(
                                lang,
                                `${toLocalDigits(yearsOld, 'bn')} বছর`,
                                `${yearsOld} yrs`,
                                `${yearsOld} वर्ष`,
                                `${yearsOld} años`
                              )}
                            </span>
                          </>
                        )}
                        {entry.reminderEnabled && (
                          <Bell
                            className="w-3.5 h-3.5 text-navy-800 inline"
                            aria-label={t(lang, 'রিমাইন্ডার চালু', 'Reminder on')}
                          />
                        )}
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5 leading-snug">
                        {entry.name}
                        {entry.description && (
                          <span className="font-normal text-slate-700">
                            , {entry.description}
                          </span>
                        )}
                      </h3>

                      <div className="mt-1.5 text-xs sm:text-sm text-slate-600 space-y-0.5 tabular-nums">
                        <div>
                          {t(lang, 'তারিখ:', 'Date:')}{' '}
                          <span className="font-medium text-slate-800">
                            {formatDMYHyphen(entry.dob, lang)}
                          </span>
                        </div>
                        <div
                          className={
                            isToday
                              ? 'text-navy-800 font-semibold'
                              : isPastOneTime
                              ? 'text-slate-500'
                              : ''
                          }
                        >
                          {meta.recurring === 'once'
                            ? t(lang, 'অবস্থা:', 'Status:')
                            : t(lang, 'পরবর্তী:', 'Next:')}{' '}
                          {countdownText}
                        </div>
                      </div>

                      {/* Quick Action Row */}
                      <div
                        className="mt-3 pt-2.5 border-t border-slate-100 flex flex-wrap items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {canMakeCard && (
                          <button
                            type="button"
                            onClick={() => onOpenGreetingCard(entry.name, entry.dob)}
                            className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-navy-900 hover:bg-slate-100 transition-colors cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            {t(lang, 'কার্ড', 'Card')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDownloadICS(entry)}
                          title={t(
                            lang,
                            'ক্যালেন্ডার রিমাইন্ডার (.ics)',
                            'Add calendar reminder (.ics)'
                          )}
                          className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <CalendarPlus className="w-3.5 h-3.5 text-navy-800" />
                          {t(lang, 'রিমাইন্ডার', '.ics')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyWish(entry, turningAge)}
                          title={t(lang, 'শুভেচ্ছা / তথ্য কপি', 'Copy wish / info')}
                          aria-label={t(lang, 'শুভেচ্ছা / তথ্য কপি', 'Copy wish / info')}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 transition-colors cursor-pointer"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(entry)}
                          title={t(lang, 'সম্পাদনা', 'Edit')}
                          aria-label={t(lang, 'সম্পাদনা', 'Edit')}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-navy-900 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(entry.id)}
                          title={t(lang, 'মুছুন', 'Delete')}
                          aria-label={t(lang, 'মুছুন', 'Delete')}
                          className="w-8 h-8 inline-flex items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="mt-5">
          <NativeAdSlot placementId="saved_dates_bottom" height={110} />
        </div>
      </div>

      {/* Floating Deep Navy (+) Button */}
      <button
        type="button"
        onClick={openAddModal}
        aria-label={t(lang, 'নতুন তারিখ যোগ করুন', 'Add new date or event')}
        className="fixed bottom-20 md:bottom-8 right-5 md:right-8 z-30 w-14 h-14 rounded-full bg-navy-800 hover:bg-navy-900 text-white shadow-lg flex items-center justify-center transition-transform active:scale-95 cursor-pointer"
      >
        <Plus className="w-7 h-7" strokeWidth={2.5} />
      </button>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[92vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-navy-900">
                {editingId
                  ? t(lang, 'তারিখ / ইভেন্ট সম্পাদনা', 'Edit date / event')
                  : t(lang, 'নতুন তারিখ / ইভেন্ট যোগ করুন', 'Add date / event')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label={t(lang, 'বন্ধ করুন', 'Close')}
                className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Event Type */}
              <div>
                <span className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t(lang, 'ইভেন্টের ধরন', 'Event Type')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_EVENT_TYPES.map((typeKey) => (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setEventType(typeKey)}
                      className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        eventType === typeKey
                          ? 'bg-navy-800 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {EVENT_TYPE_LABELS[typeKey][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="modal-bday-name"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {t(lang, 'নাম / শিরোনাম', 'Name / Title')}
                </label>
                <input
                  id="modal-bday-name"
                  type="text"
                  required
                  maxLength={50}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t(
                    lang,
                    'যেমন: মা, পাসপোর্ট মেয়াদ, পরীক্ষা',
                    'e.g. Mom, Passport Expiry, Exam'
                  )}
                  className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
                />
              </div>

              <DateSelectorBar
                idPrefix="modal-bday-dob"
                lang={lang}
                label={
                  allowsFutureDate(eventType)
                    ? t(lang, 'ইভেন্টের তারিখ', 'Event Date')
                    : t(lang, 'তারিখ', 'Date')
                }
                value={dob}
                onChange={setDob}
                minYear={1800}
                maxYear={allowsFutureDate(eventType) ? 2100 : Number(todayStr.slice(0, 4))}
                variant="field"
                showWeekday
              />

              <div>
                <label
                  htmlFor="modal-bday-desc"
                  className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                  {t(lang, 'নোট / পরিচয় (ঐচ্ছিক)', 'Short note (optional)')}
                </label>
                <input
                  id="modal-bday-desc"
                  type="text"
                  maxLength={80}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder={t(lang, 'যেমন: স্কুল বন্ধু বা জরুরি নথি', 'e.g. College friend')}
                  className="w-full min-h-[46px] px-4 py-2 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
                />
              </div>

              <div>
                <span className="block text-sm font-medium text-slate-700 mb-1.5">
                  {t(lang, 'ক্যাটাগরি', 'Category')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['family', 'friend', 'colleague', 'other'] as RelationType[]).map((rel) => (
                    <button
                      key={rel}
                      type="button"
                      onClick={() => setRelation(rel)}
                      className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        relation === rel
                          ? 'bg-navy-800 text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {RELATION_LABELS[rel][lang]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reminder Toggle */}
              <label className="flex items-start gap-3 rounded-xl bg-slate-50 p-3.5 border border-slate-200/80 cursor-pointer">
                <input
                  type="checkbox"
                  checked={reminderEnabled}
                  onChange={(e) => setReminderEnabled(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-navy-800"
                />
                <span className="text-xs text-slate-700 leading-relaxed">
                  <strong className="block text-sm font-semibold text-slate-900">
                    {t(lang, 'রিমাইন্ডার চালু রাখুন (৭ দিন, ১ দিন আগে ও সেদিন)', 'Enable reminder (7d, 1d, same day)')}
                  </strong>
                  {nativeSupported
                    ? t(
                        lang,
                        'এই অ্যান্ড্রয়েড অ্যাপে নির্ধারিত সময়ে নোটিফিকেশন আসবে।',
                        'Local notifications will be scheduled automatically on this device.'
                      )
                    : t(
                        lang,
                        'ওয়েবে সেভ করার পর প্রতিটি কার্ডের "রিমাইন্ডার" বাটন থেকে (.ics) ফাইল ফোনের ক্যালেন্ডারে যুক্ত করতে পারবেন।',
                        'On web, use the .ics button on any card to add alerts to Google/Apple Calendar.'
                      )}
                </span>
              </label>

              <button
                type="submit"
                className="w-full min-h-[48px] mt-2 rounded-xl bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition-colors cursor-pointer"
              >
                {editingId
                  ? t(lang, 'পরিবর্তন সেভ করুন', 'Update Date')
                  : t(lang, 'সংরক্ষণ করুন', 'Save Date')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
