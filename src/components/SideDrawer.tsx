import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Baby,
  Bell,
  Briefcase,
  CalendarClock,
  CalendarHeart,
  CalendarSync,
  ChevronRight,
  Clock,
  Copy,
  Crown,
  Download,
  FileText,
  Flag,
  Globe,
  Globe2,
  Grid3x3,
  HelpCircle,
  Mail,
  Moon,
  Palette,
  PawPrint,
  Plane,
  Scale,
  Share2,
  Shield,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  Type,
  Upload,
  User,
  Users,
  X,
} from 'lucide-react';
import {
  AccentTheme,
  CalcMode,
  DrawerToolId,
  FontScale,
  Lang,
  SavedBirthday,
  ThemeMode,
  UserProfile,
} from '../types';
import {
  calculateAge,
  getTodayDate,
  toBanglaDate,
  toDateInputValue,
} from '../utils/ageCalc';
import { LANG_OPTIONS, formatCompactBirthday, t, t4, toLocalDigits } from '../utils/i18n';
import { copyToClipboard } from '../utils/shareCard';
import { DateSelectorBar } from './DateSelectorBar';
import { registerBackHandler } from '../utils/backNavigation';
import appLogo from '../assets/images/app-logo.png';

interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  accentTheme: AccentTheme;
  onChangeAccent: (accent: AccentTheme) => void;
  fontScale: FontScale;
  onToggleFontScale: () => void;
  userProfile: UserProfile | null;
  onSaveProfile: (profile: UserProfile | null) => void;
  onLoadProfileInCalculator: (profile: UserProfile) => void;
  savedCount: number;
  historyCount: number;
  onOpenTool: (tool: DrawerToolId) => void;
  onJumpToCalcMode: (mode: CalcMode) => void;
  onOpenGreetingCard: () => void;
  onExportBackup: () => void;
  onImportBackup: (payload: unknown) => void;
  onClearHistory: () => void;
  onOpenPrivacy: () => void;
  onNotify: (msg: string) => void;
}

const CONTACT_EMAIL = 'salimdis44@gmail.com';
const APP_VERSION = '1.2';

export function SideDrawer({
  open,
  onClose,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  accentTheme,
  onChangeAccent,
  fontScale,
  onToggleFontScale,
  userProfile,
  onSaveProfile,
  onLoadProfileInCalculator,
  savedCount,
  historyCount,
  onOpenTool,
  onJumpToCalcMode,
  onOpenGreetingCard,
  onExportBackup,
  onImportBackup,
  onClearHistory,
  onOpenPrivacy,
  onNotify,
}: SideDrawerProps) {
  const [editingProfile, setEditingProfile] = useState(false);
  useEffect(() => {
    if (!open || !editingProfile) return;
    return registerBackHandler(() => setEditingProfile(false));
  }, [open, editingProfile]);

  const [draftName, setDraftName] = useState('');
  const [draftDob, setDraftDob] = useState('1995-01-01');
  const fileRef = useRef<HTMLInputElement>(null);

  const todayDate = useMemo(() => getTodayDate(), [open]);
  const todayStr = toDateInputValue(todayDate);
  const todayBangla = useMemo(() => toBanglaDate(todayDate), [todayDate]);

  const profileAge = useMemo(() => {
    if (!userProfile?.dob) return null;
    const calc = calculateAge(userProfile.dob, todayStr);
    return calc?.isValid ? calc : null;
  }, [userProfile, todayStr]);

  useEffect(() => {
    if (!open) {
      setEditingProfile(false);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const startEditProfile = () => {
    setDraftName(userProfile?.name || '');
    setDraftDob(userProfile?.dob || '1995-01-01');
    setEditingProfile(true);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftDob || draftDob > todayStr) {
      onNotify(
        t(lang, 'সঠিক জন্মতারিখ নির্বাচন করুন', 'Please select a valid birth date')
      );
      return;
    }
    onSaveProfile({
      name: draftName.trim() || t(lang, 'আমার প্রোফাইল', 'My Profile'),
      dob: draftDob,
    });
    setEditingProfile(false);
    onNotify(t(lang, 'প্রোফাইল সংরক্ষিত হয়েছে', 'Profile saved'));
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
      onImportBackup(parsed);
      onClose();
    } catch {
      onNotify(t(lang, 'সঠিক ব্যাকআপ ফাইল নির্বাচন করুন', 'Invalid backup file'));
    }
  };

  const handleShareApp = async () => {
    const text = t4(
      lang,
      `বয়স ক্যালকুলেটর — নিখুঁত বয়স, তারিখ কনভার্টার, বিশ্ব সময়, অবসর ও কর্মদিবস এবং শুভেচ্ছা কার্ড তৈরি করুন: ${window.location.origin}`,
      `Age Calculator — Exact age, multi-calendar converter, world clock, retirement planner, working days & greeting cards: ${window.location.origin}`,
      `आयु कैलकुलेटर — सटीक आयु, कैलेंडर कन्वर्टर, विश्व समय, सेवानिवृत्ति व कार्य दिवस और ग्रीटिंग कार्ड: ${window.location.origin}`,
      `Calculadora de Edad — Edad exacta, conversor de calendarios, hora mundial, jubilación, días hábiles y tarjetas: ${window.location.origin}`
    );
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator'),
          text,
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    const ok = await copyToClipboard(text);
    if (ok) {
      onNotify(t(lang, 'অ্যাপের লিংক কপি হয়েছে', 'App link copied'));
    }
  };

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(CONTACT_EMAIL);
    if (ok) {
      onNotify(t(lang, 'ইমেইল ঠিকানা কপি হয়েছে', 'Contact email copied'));
    }
  };

  const openTool = (tool: DrawerToolId) => {
    onClose();
    onOpenTool(tool);
  };

  const jumpMode = (mode: CalcMode) => {
    onClose();
    onJumpToCalcMode(mode);
  };

  const profileInitials = userProfile?.name
    ? Array.from(userProfile.name.trim())[0]?.toUpperCase() || 'A'
    : '';

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-[60] transition-opacity duration-200 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Slide-in Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t(lang, 'মেনু ড্রয়ার', 'Navigation drawer')}
        className={`relative h-full w-[88vw] max-w-[348px] bg-[#F1F5F9] dark:bg-[#091320] rounded-r-3xl shadow-[0_24px_60px_rgba(4,12,38,0.45)] flex flex-col overflow-hidden transition-transform duration-250 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Theme-Synced Brand & Profile Header */}
        <div className="hero-card-surface relative text-white px-5 pt-5 pb-4 shrink-0 overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-8 w-44 h-44 rounded-full bg-amber-300/18 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -left-10 w-40 h-40 rounded-full bg-sky-300/15 blur-3xl"
          />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={appLogo}
                alt=""
                aria-hidden="true"
                className="w-11 h-11 rounded-2xl ring-1 ring-amber-200/45 object-cover shrink-0 shadow-lg"
              />
              <div className="min-w-0">
                <h2 className="text-lg font-bold leading-tight truncate">
                  {t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}
                </h2>
                <p className="text-xs text-sky-100/90 mt-0.5 tabular-nums truncate">
                  {formatCompactBirthday(todayDate, lang)} ·{' '}
                  {lang === 'bn'
                    ? `${toLocalDigits(todayBangla.day, 'bn')} ${todayBangla.monthNameBn} ${toLocalDigits(todayBangla.year, 'bn')}`
                    : `${todayBangla.day} ${todayBangla.monthNameEn} ${todayBangla.year}`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t(lang, 'মেনু বন্ধ করুন', 'Close menu')}
              className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-white/12 hover:bg-white/22 text-white cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-4.5 h-4.5" />
            </button>
          </div>

          {/* Profile Card */}
          <div className="relative z-10 mt-4 rounded-2xl bg-white/12 backdrop-blur-sm border border-white/18 p-3">
            {!editingProfile ? (
              userProfile ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber-300/25 border border-amber-200/50 text-amber-100 font-bold text-base flex items-center justify-center shrink-0">
                    {profileInitials}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLoadProfileInCalculator(userProfile);
                      onClose();
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="text-sm font-bold text-white truncate">
                      {userProfile.name}
                    </div>
                    <div className="text-xs text-sky-100/90 tabular-nums mt-0.5">
                      {profileAge
                        ? t4(
                            lang,
                            `${toLocalDigits(profileAge.ymd.years, 'bn')} বছর ${toLocalDigits(profileAge.ymd.months, 'bn')} মাস`,
                            `${profileAge.ymd.years}y ${profileAge.ymd.months}m`,
                            `${profileAge.ymd.years} वर्ष ${profileAge.ymd.months} माह`,
                            `${profileAge.ymd.years}a ${profileAge.ymd.months}m`
                          )
                        : userProfile.dob}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={startEditProfile}
                    className="px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 text-[11px] font-semibold text-white shrink-0 cursor-pointer transition-colors"
                  >
                    {t(lang, 'বদলান', 'Edit')}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={startEditProfile}
                  className="w-full flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-white">
                    <span className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4 text-amber-200" />
                    </span>
                    {t(lang, 'নিজের জন্মতারিখ সেট করুন', 'Set your birth date')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-sky-100 shrink-0" />
                </button>
              )
            ) : (
              <form onSubmit={handleProfileSubmit} className="space-y-2.5">
                <input
                  type="text"
                  maxLength={32}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder={t(lang, 'আপনার নাম', 'Your name')}
                  className="w-full min-h-[38px] px-3 rounded-lg bg-white text-slate-900 text-xs sm:text-sm focus:outline-none"
                />
                <div className="bg-white rounded-lg p-2">
                  <DateSelectorBar
                    idPrefix="drawer-profile-dob"
                    lang={lang}
                    label={t(lang, 'জন্মতারিখ', 'Birth date')}
                    value={draftDob}
                    onChange={setDraftDob}
                    minYear={1920}
                    maxYear={Number(todayStr.slice(0, 4))}
                    variant="field"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  {userProfile ? (
                    <button
                      type="button"
                      onClick={() => {
                        onSaveProfile(null);
                        setEditingProfile(false);
                      }}
                      className="text-[11px] text-rose-200 hover:text-white cursor-pointer"
                    >
                      {t(lang, 'মুছুন', 'Remove')}
                    </button>
                  ) : (
                    <span />
                  )}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProfile(false)}
                      className="text-xs text-sky-100 hover:text-white px-2 py-1 cursor-pointer"
                    >
                      {t(lang, 'বাতিল', 'Cancel')}
                    </button>
                    <button
                      type="submit"
                      className="splash-light-btn px-3.5 py-1 rounded-lg bg-white text-navy-900 text-xs font-bold cursor-pointer"
                    >
                      {t(lang, 'সেভ', 'Save')}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Quiet inline profile stats */}
            {!editingProfile && (savedCount > 0 || historyCount > 0) && (
              <div className="mt-2.5 pt-2.5 border-t border-white/15 flex items-center gap-4 text-[11px] text-sky-100/90 tabular-nums">
                <span>
                  {t(lang, 'সেভ করা তারিখ:', 'Saved:')}{' '}
                  <strong className="font-bold text-white">
                    {toLocalDigits(savedCount, lang)}
                  </strong>
                </span>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span>
                  {t(lang, 'হিসাব:', 'History:')}{' '}
                  <strong className="font-bold text-white">
                    {toLocalDigits(historyCount, lang)}
                  </strong>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Organized Sections */}
        <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-4">
          {/* Quick-Access 2x2 Tile Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            <QuickTile
              Icon={Sparkles}
              label={t(lang, 'কার্ড স্টুডিও', 'Wish Cards')}
              tone="bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300"
              onClick={() => {
                onClose();
                onOpenGreetingCard();
              }}
            />
            <QuickTile
              Icon={Globe}
              label={t(lang, 'বিশ্ব সময়', 'World Time')}
              tone="bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300"
              onClick={() => openTool('worldTime')}
            />
            <QuickTile
              Icon={CalendarSync}
              label={t(lang, 'কনভার্টার', 'Converter')}
              tone="bg-amber-50 text-amber-700 dark:bg-amber-950/45 dark:text-amber-300"
              pro
              onClick={() => openTool('converter')}
            />
            <QuickTile
              Icon={Clock}
              label={t(lang, 'অবসর ও কর্ম', 'Retirement')}
              tone="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
              pro
              onClick={() => jumpMode('work')}
            />
          </div>

          {/* Section 1: Settings & Appearance (Sleek Unified Card) */}
          <DrawerGroup title={t(lang, 'সাজসজ্জা ও ভাষা', 'Appearance & Language')}>
            <div className="p-3.5 space-y-3">
              {/* Dark Mode Toggle Switch */}
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-navy-800 flex items-center justify-center">
                    {theme === 'dark' ? (
                      <Moon className="w-4 h-4" />
                    ) : (
                      <Sun className="w-4 h-4" />
                    )}
                  </span>
                  {t(lang, 'ডার্ক মোড', 'Dark Mode')}
                </span>
                <ToggleSwitch
                  checked={theme === 'dark'}
                  onToggle={onToggleTheme}
                  label={t(lang, 'ডার্ক মোড', 'Dark Mode')}
                />
              </div>

              {/* Font Scale Toggle Switch */}
              <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
                <span className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-800">
                  <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-navy-800 flex items-center justify-center">
                    <Type className="w-4 h-4" />
                  </span>
                  {t(lang, 'বড় লেখা (A+)', 'Large Text (A+)')}
                </span>
                <ToggleSwitch
                  checked={fontScale === 'large'}
                  onToggle={onToggleFontScale}
                  label={t(lang, 'বড় লেখা', 'Large Text')}
                />
              </div>

              {/* 4-Language Selector Grid */}
              <div className="pt-2.5 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                  <Globe className="w-3.5 h-3.5 text-navy-800" />
                  <span>{t(lang, 'ভাষা', 'Language')}</span>
                </div>
                <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1">
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLang(opt.id)}
                      className={`py-1.5 px-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer truncate ${
                        lang === opt.id
                          ? 'bg-navy-800 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {opt.native}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Accent Theme Swatches */}
              <div className="pt-2.5 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-2">
                  <Palette className="w-3.5 h-3.5 text-navy-800" />
                  <span>{t(lang, 'অ্যাপের রঙের থিম', 'Accent Color Theme')}</span>
                </div>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      { id: 'navy', swatch: '#0d3e6a', bn: 'নেভি', en: 'Navy', hi: 'नेवी', es: 'Azul' },
                      { id: 'emerald', swatch: '#047857', bn: 'সবুজ', en: 'Emerald', hi: 'हरा', es: 'Verde' },
                      { id: 'indigo', swatch: '#3730a3', bn: 'রয়াল', en: 'Indigo', hi: 'रॉयल', es: 'Índigo' },
                      { id: 'sunset', swatch: '#9a3412', bn: 'সানসেট', en: 'Sunset', hi: 'सनसेट', es: 'Ámbar' },
                    ] as const
                  ).map((opt) => {
                    const active = accentTheme === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onChangeAccent(opt.id)}
                        className={`flex flex-col items-center gap-1.5 py-2 px-1 rounded-xl border transition-all cursor-pointer ${
                          active
                            ? 'border-navy-800 bg-slate-50 shadow-xs'
                            : 'border-transparent hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full shadow-inner transition-transform ${
                            active ? 'scale-110 ring-2 ring-offset-2 ring-amber-400' : ''
                          }`}
                          style={{ backgroundColor: opt.swatch }}
                        />
                        <span className="text-[11px] font-semibold text-slate-700 leading-none">
                          {opt[lang]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </DrawerGroup>

          {/* Section 2: Premium Life Studio (Gold-accented unified card) */}
          <DrawerGroup
            title={t(lang, 'প্রিমিয়াম লাইফ স্টুডিও', 'Premium Life Studio')}
            premium
          >
            <GroupedItem
              Icon={Grid3x3}
              label={t(lang, 'জীবনের সাপ্তাহিক গ্রিড', 'Life Calendar (Weeks)')}
              sub={t(lang, '৯০ বছরের ডট-গ্রিড ও PNG', '90-year dot grid + PNG poster')}
              pro
              onClick={() => openTool('lifeCalendar')}
            />
            <GroupedItem
              Icon={Activity}
              label={t(lang, 'বায়োরিদম চক্র গ্রাফ', 'Biorhythm Chart')}
              sub={t(lang, 'শারীরিক, মানসিক ও মেধার গ্রাফ', '29-day energy sine-wave chart')}
              pro
              onClick={() => openTool('biorhythm')}
            />
            <GroupedItem
              Icon={Globe2}
              label={t(lang, 'বৈশ্বিক গড় আয়ু হিসাব', 'Life Expectancy')}
              sub={t(lang, '৩২টি দেশের WHO ভিত্তিক তুলনা', 'WHO baselines for 32 countries')}
              pro
              onClick={() => openTool('lifeExpectancy')}
            />
            <GroupedItem
              Icon={CalendarHeart}
              label={t(lang, 'বিবাহবার্ষিকী ও মাইলফলক', 'Anniversary Milestones')}
              sub={t(lang, 'উপহারের থিম ও বিশেষ দিন', 'Gift guide & 1k/10k day dates')}
              pro
              onClick={() => openTool('anniversary')}
            />
            <GroupedItem
              Icon={Sparkles}
              label={t(lang, 'গোল্ডেন ও জন্মবার পুনরাবৃত্তি', 'Golden & Weekday Repeats')}
              sub={t(lang, 'একই বারে জন্মদিন ও হাফ-বার্থডে', 'Same-weekday matches (35 yrs)')}
              pro
              onClick={() => openTool('luckyRepeats')}
            />
            <GroupedItem
              Icon={FileText}
              label={t(lang, 'পূর্ণাঙ্গ লাইফ রিপোর্ট', 'Full Life Report Card')}
              sub={t(lang, 'প্রিন্ট / PDF ও PNG এক্সপোর্ট', 'Printable A4 / PDF & PNG')}
              pro
              onClick={() => openTool('lifeReport')}
            />
          </DrawerGroup>

          {/* Section 3: Calculators & Extra Tools */}
          <DrawerGroup title={t(lang, 'হিসাব ও বিশেষ টুলস', 'Calculators & Tools')}>
            <GroupedItem
              Icon={Briefcase}
              label={t(lang, 'চাকরির মোট মেয়াদ', 'Service Length')}
              sub={t(lang, 'যোগদান থেকে মোট সার্ভিস', 'Total job tenure calculator')}
              pro
              onClick={() => openTool('service')}
            />
            <GroupedItem
              Icon={Baby}
              label={t(lang, 'গর্ভকালীন হিসাব (EDD)', 'Pregnancy Due Date')}
              sub={t(lang, 'সম্ভাব্য জন্মতারিখ ও সপ্তাহ', 'Estimated date & weeks')}
              pro
              onClick={() => openTool('edd')}
            />
            <GroupedItem
              Icon={Plane}
              label={t(lang, 'শেনজেন / ভিসা কাউন্টার', 'Visa Day Counter')}
              sub={t(lang, '৯০/১৮০ রোলিং উইন্ডো হিসাব', '90/180 rolling-window tracker')}
              pro
              onClick={() => openTool('visa')}
            />
            <GroupedItem
              Icon={CalendarClock}
              label={t(lang, 'চাকরির বয়স যাচাই', 'Job Age Eligibility')}
              onClick={() => jumpMode('job')}
            />
            <GroupedItem
              Icon={Scale}
              label={t(lang, 'বয়সের পার্থক্য তুলনা', 'Age Difference')}
              onClick={() => jumpMode('diff')}
            />
          </DrawerGroup>

          {/* Section 4: Family, Life & Reminders */}
          <DrawerGroup title={t(lang, 'পরিবার, জীবন ও রিমাইন্ডার', 'Family, Life & Alerts')}>
            <GroupedItem
              Icon={Flag}
              label={t(lang, 'লাইফ মাইলস্টোন টাইমলাইন', 'Life Milestones')}
              sub={t(lang, '১০,০০০ দিন ও ১ বিলিয়ন সেকেন্ড', '10k days, 1B seconds & jubilees')}
              onClick={() => openTool('milestones')}
            />
            <GroupedItem
              Icon={Users}
              label={t(lang, 'ফ্যামিলি এজ ট্রি', 'Family Age Tree')}
              sub={t(lang, 'পরিবারের সবার বয়স তুলনা', 'Sorted ages & exact gaps')}
              onClick={() => openTool('family')}
            />
            <GroupedItem
              Icon={Baby}
              label={t(lang, 'বেবি এজ ও মাইলস্টোন', 'Baby Age & Milestones')}
              sub={t(lang, 'সপ্তাহ হিসাব ও WHO সূচি', 'Weeks, WHO growth & vaccines')}
              onClick={() => openTool('baby')}
            />
            <GroupedItem
              Icon={PawPrint}
              label={t(lang, 'পেট এজ কনভার্টার', 'Pet Age Converter')}
              sub={t(lang, 'কুকুর ও বিড়ালের মানবীয় বয়স', 'Dog & cat to human age')}
              onClick={() => openTool('pet')}
            />
            <GroupedItem
              Icon={Timer}
              label={t(lang, 'লাইভ গোল কাউন্টডাউন', 'Live Countdowns')}
              sub={t(lang, 'পরীক্ষা, বিয়ে, ভ্রমণ ও লক্ষ্য', 'Exams, weddings, trips & goals')}
              onClick={() => openTool('countdowns')}
            />
            <GroupedItem
              Icon={Bell}
              label={t(lang, 'রিমাইন্ডার ও .ics ব্যাকআপ', 'Reminders & .ics Export')}
              sub={t(lang, 'নোটিফিকেশন, ক্যালেন্ডার ও JSON', 'Alerts, bulk .ics & full backup')}
              onClick={() => openTool('reminders')}
            />
          </DrawerGroup>

          {/* Section 5: Backup & Data */}
          <DrawerGroup title={t(lang, 'ব্যাকআপ ও ডেটা', 'Backup & Data')}>
            {savedCount > 0 && (
              <GroupedItem
                Icon={Download}
                label={t4(
                  lang,
                  `ব্যাকআপ ডাউনলোড (${toLocalDigits(savedCount, 'bn')})`,
                  `Export Backup (${savedCount})`,
                  `बैकअप डाउनलोड (${savedCount})`,
                  `Exportar copia (${savedCount})`
                )}
                onClick={() => {
                  onExportBackup();
                  onClose();
                }}
              />
            )}
            <GroupedItem
              Icon={Upload}
              label={t(lang, 'ব্যাকআপ রিস্টোর করুন', 'Import Backup')}
              onClick={() => fileRef.current?.click()}
            />
            {historyCount > 0 && (
              <GroupedItem
                Icon={Trash2}
                label={t4(
                  lang,
                  `সাম্প্রতিক হিসাব মুছুন (${toLocalDigits(historyCount, 'bn')})`,
                  `Clear History (${historyCount})`,
                  `इतिहास साफ करें (${historyCount})`,
                  `Borrar historial (${historyCount})`
                )}
                danger
                onClick={() => {
                  onClearHistory();
                }}
              />
            )}
          </DrawerGroup>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {/* Section 6: Help & Info */}
          <DrawerGroup title={t(lang, 'সহায়তা ও তথ্য', 'Help & Info')}>
            <GroupedItem
              Icon={HelpCircle}
              label={t(lang, 'সাধারণ প্রশ্ন (FAQ)', 'Help & FAQ')}
              onClick={() => openTool('faq')}
            />
            <GroupedItem
              Icon={Share2}
              label={t(lang, 'অ্যাপটি শেয়ার করুন', 'Share This App')}
              onClick={handleShareApp}
            />
            <div className="flex items-center gap-1 pr-2 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                  'Age Calculator Feedback'
                )}`}
                className="flex-1 flex items-center gap-3 px-3.5 py-3 text-sm font-medium text-slate-800 min-w-0"
              >
                <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-navy-800 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 shrink-0" />
                </span>
                <span className="truncate">
                  {t(lang, 'মতামত / যোগাযোগ', 'Feedback / Contact')}
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                title={t(lang, 'ইমেইল কপি করুন', 'Copy email')}
                aria-label={t(lang, 'ইমেইল কপি করুন', 'Copy email')}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-navy-900 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <GroupedItem
              Icon={Shield}
              label={t(lang, 'গোপনীয়তা নীতি', 'Privacy Policy')}
              onClick={() => {
                onClose();
                onOpenPrivacy();
              }}
            />
          </DrawerGroup>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-white dark:bg-[#0D1A2A] border-t border-slate-200/75 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
          <span className="font-medium">{t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}</span>
          <span className="tabular-nums font-semibold text-navy-800">
            {t4(lang, `ভার্সন ${toLocalDigits(APP_VERSION, 'bn')}`, `v${APP_VERSION}`, `v${APP_VERSION}`, `v${APP_VERSION}`)}
          </span>
        </div>
      </aside>
    </div>
  );
}

function QuickTile({
  Icon,
  label,
  tone,
  pro,
  onClick,
}: {
  Icon: typeof Clock;
  label: string;
  tone: string;
  pro?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative bg-white rounded-2xl p-3 border border-slate-200/70 shadow-xs hover:shadow-sm hover:border-navy-600/30 active:scale-[0.98] transition-all flex items-center gap-2.5 text-left cursor-pointer"
    >
      <span className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
        <Icon className="w-4.5 h-4.5" />
      </span>
      <span className="text-xs font-semibold text-slate-800 leading-snug truncate">
        {label}
      </span>
      {pro && (
        <Crown
          className="w-3 h-3 text-amber-500 absolute top-2 right-2"
          aria-label="Premium"
        />
      )}
    </button>
  );
}

function ToggleSwitch({
  checked,
  onToggle,
  label,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
        checked ? 'bg-navy-800' : 'bg-slate-300 dark:bg-slate-700'
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-sm transition-transform ${
          checked ? 'translate-x-5.5' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

function DrawerGroup({
  title,
  premium,
  children,
}: {
  title: string;
  premium?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="px-2 mb-1.5 flex items-center gap-1.5">
        {premium && (
          <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
        )}
        <h3
          className={`text-[11px] font-bold uppercase tracking-wider ${
            premium ? 'text-amber-700 dark:text-amber-300' : 'text-slate-500'
          }`}
        >
          {title}
        </h3>
      </div>
      <div
        className={`bg-white rounded-2xl border shadow-xs overflow-hidden divide-y divide-slate-100 ${
          premium
            ? 'border-amber-300/60 dark:border-amber-500/35'
            : 'border-slate-200/70'
        }`}
      >
        {children}
      </div>
    </section>
  );
}

function GroupedItem({
  Icon,
  label,
  sub,
  pro,
  danger,
  onClick,
}: {
  Icon: typeof Clock;
  label: string;
  sub?: string;
  pro?: boolean;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group w-full flex items-center gap-3 px-3.5 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/40 active:bg-slate-100 transition-colors cursor-pointer ${
        danger ? 'text-rose-700 dark:text-rose-400' : 'text-slate-800'
      }`}
    >
      <span
        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
          danger
            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
            : pro
            ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/45 dark:text-amber-300'
            : 'bg-slate-100 text-navy-800 dark:bg-slate-800/80'
        }`}
      >
        <Icon className="w-4 h-4 shrink-0" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm font-medium leading-snug">
          <span className="truncate">{label}</span>
          {pro && (
            <Crown
              className="w-3.5 h-3.5 text-amber-500 shrink-0"
              aria-label="Premium"
            />
          )}
        </div>
        {sub && <div className="text-[11px] text-slate-500 truncate mt-0.5">{sub}</div>}
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform shrink-0" />
    </button>
  );
}
