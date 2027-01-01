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
import { formatCompactBirthday, t, toLocalDigits } from '../utils/i18n';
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
    const text =
      lang === 'bn'
        ? `বয়স ক্যালকুলেটর — নিখুঁত বয়স, তারিখ কনভার্টার, বিশ্ব সময়, অবসর ও কর্মদিবস এবং শুভেচ্ছা কার্ড তৈরি করুন: ${window.location.origin}`
        : `Age Calculator — Exact age, multi-calendar converter, world clock, retirement planner, working days & greeting cards: ${window.location.origin}`;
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

  return (
    <div
      aria-hidden={!open}
      className={`fixed inset-0 z-[60] transition-opacity duration-200 ${
        open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Dimmed Backdrop */}
      <div
        className="absolute inset-0 bg-slate-900/55 backdrop-blur-[2px]"
        onClick={onClose}
      />

      {/* Slide-in Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={t(lang, 'মেনু ড্রয়ার', 'Navigation drawer')}
        className={`relative h-full w-[86vw] max-w-[330px] bg-[#F8FAFC] dark:bg-[#0D1A28] shadow-2xl flex flex-col transition-transform duration-250 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top Navy Brand & Profile Header */}
        <div className="bg-gradient-to-br from-[#0A3154] via-[#0D3E6A] to-[#145085] text-white px-5 pt-5 pb-4 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={appLogo}
                alt=""
                aria-hidden="true"
                className="w-10 h-10 rounded-xl ring-1 ring-amber-200/40 object-cover shrink-0 shadow-md"
              />
              <div className="min-w-0">
                <h2 className="text-lg font-bold leading-tight truncate">
                  {t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}
                </h2>
                <p className="text-xs text-sky-200/90 mt-0.5 tabular-nums truncate">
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
              className="w-8 h-8 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Profile Card */}
          <div className="mt-4 rounded-xl bg-white/10 border border-white/15 p-3">
            {!editingProfile ? (
              userProfile ? (
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onLoadProfileInCalculator(userProfile);
                      onClose();
                    }}
                    className="min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div className="text-sm font-semibold truncate">{userProfile.name}</div>
                    <div className="text-xs text-sky-200 tabular-nums">
                      {profileAge
                        ? t(
                            lang,
                            `${toLocalDigits(profileAge.ymd.years, 'bn')} বছর ${toLocalDigits(
                              profileAge.ymd.months,
                              'bn'
                            )} মাস`,
                            `${profileAge.ymd.years}y ${profileAge.ymd.months}m`
                          )
                        : userProfile.dob}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={startEditProfile}
                    className="text-[11px] font-semibold text-sky-100 underline underline-offset-2 shrink-0 cursor-pointer"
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
                  <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-medium text-white">
                    <User className="w-4 h-4 text-sky-200 shrink-0" />
                    {t(lang, 'নিজের জন্মতারিখ সেট করুন', 'Set your birth date')}
                  </span>
                  <ChevronRight className="w-4 h-4 text-sky-200 shrink-0" />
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
                      className="splash-light-btn px-3 py-1 rounded-lg bg-white text-navy-900 text-xs font-bold cursor-pointer"
                    >
                      {t(lang, 'সেভ', 'Save')}
                    </button>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Scrollable Organized Sections */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          {/* Section 1: Extra Tools */}
          <DrawerSection title={t(lang, 'নতুন ও দরকারি টুলস', 'Extra Tools')}>
            <DrawerItem
              Icon={CalendarSync}
              label={t(lang, 'তারিখ কনভার্টার', 'Date Converter')}
              sub={t(lang, 'ইংরেজি ↔ বাংলা ও হিজরি', 'EN ↔ Bangla & Hijri')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('converter');
              }}
            />
            <DrawerItem
              Icon={Briefcase}
              label={t(lang, 'চাকরির মোট মেয়াদ', 'Service Length')}
              sub={t(lang, 'যোগদান থেকে মোট সার্ভিস', 'Total job tenure calculator')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('service');
              }}
            />
            <DrawerItem
              Icon={Baby}
              label={t(lang, 'গর্ভকালীন হিসাব (EDD)', 'Pregnancy Due Date')}
              sub={t(lang, 'সম্ভাব্য জন্মতারিখ ও সপ্তাহ', 'Estimated date & weeks')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('edd');
              }}
            />
            <DrawerItem
              Icon={Globe}
              label={t(lang, 'বিশ্ব সময়', 'World Time')}
              sub={t(lang, 'স্থানীয় ও বিশ্বের লাইভ সময়', 'Your local & global live clocks')}
              onClick={() => {
                onClose();
                onOpenTool('worldTime');
              }}
            />
          </DrawerSection>

          {/* Section 1A: Premium Life Studio (Strict Rewarded-Ad Locked) */}
          <DrawerSection title={t(lang, 'প্রিমিয়াম লাইফ স্টুডিও', 'Premium Life Studio')}>
            <DrawerItem
              Icon={Grid3x3}
              label={t(lang, 'জীবনের সাপ্তাহিক গ্রিড', 'Life Calendar (Weeks)')}
              sub={t(lang, '৯০ বছরের ডট-গ্রিড ও PNG', '90-year dot grid + PNG poster')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('lifeCalendar');
              }}
            />
            <DrawerItem
              Icon={Activity}
              label={t(lang, 'বায়োরিদম চক্র গ্রাফ', 'Biorhythm Chart')}
              sub={t(lang, 'শারীরিক, মানসিক ও মেধার গ্রাফ', '29-day energy sine-wave chart')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('biorhythm');
              }}
            />
            <DrawerItem
              Icon={Globe2}
              label={t(lang, 'বৈশ্বিক গড় আয়ু হিসাব', 'Life Expectancy')}
              sub={t(lang, '৩২টি দেশের WHO ভিত্তিক তুলনা', 'WHO baselines for 32 countries')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('lifeExpectancy');
              }}
            />
            <DrawerItem
              Icon={CalendarHeart}
              label={t(lang, 'বিবাহবার্ষিকী ও মাইলফলক', 'Anniversary Milestones')}
              sub={t(lang, 'উপহারের থিম ও বিশেষ দিনের হিসাব', 'Gift guide & 1k/10k day dates')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('anniversary');
              }}
            />
            <DrawerItem
              Icon={Sparkles}
              label={t(lang, 'গোল্ডেন ও জন্মবার পুনরাবৃত্তি', 'Golden & Weekday Repeats')}
              sub={t(lang, 'একই বারে জন্মদিন ও হাফ-বার্থডে', 'Same-weekday matches (35 yrs)')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('luckyRepeats');
              }}
            />
            <DrawerItem
              Icon={FileText}
              label={t(lang, 'পূর্ণাঙ্গ লাইফ রিপোর্ট', 'Full Life Report Card')}
              sub={t(lang, 'প্রিন্ট / PDF ও PNG এক্সপোর্ট', 'Printable A4 / PDF & PNG')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('lifeReport');
              }}
            />
          </DrawerSection>

          {/* Section 1B: Global Life, Family & Travel Tools */}
          <DrawerSection title={t(lang, 'গ্লোবাল লাইফ ও ট্রাভেল টুলস', 'Global Life & Travel')}>
            <DrawerItem
              Icon={Flag}
              label={t(lang, 'লাইফ মাইলস্টোন টাইমলাইন', 'Life Milestones')}
              sub={t(lang, '১০,০০০ দিন ও ১ বিলিয়ন সেকেন্ড', '10k days, 1B seconds & jubilees')}
              onClick={() => {
                onClose();
                onOpenTool('milestones');
              }}
            />
            <DrawerItem
              Icon={Users}
              label={t(lang, 'ফ্যামিলি এজ ট্রি', 'Family Age Tree')}
              sub={t(lang, 'পরিবারের সবার বয়স তুলনা', 'Sorted ages & exact gaps')}
              onClick={() => {
                onClose();
                onOpenTool('family');
              }}
            />
            <DrawerItem
              Icon={Baby}
              label={t(lang, 'বেবি এজ ও মাইলস্টোন', 'Baby Age & Milestones')}
              sub={t(lang, 'সপ্তাহ হিসাব ও WHO সূচি', 'Weeks, WHO growth & vaccines')}
              onClick={() => {
                onClose();
                onOpenTool('baby');
              }}
            />
            <DrawerItem
              Icon={PawPrint}
              label={t(lang, 'পেট এজ কনভার্টার', 'Pet Age Converter')}
              sub={t(lang, 'কুকুর ও বিড়ালের মানবীয় বয়স', 'Dog & cat to human age')}
              onClick={() => {
                onClose();
                onOpenTool('pet');
              }}
            />
            <DrawerItem
              Icon={Timer}
              label={t(lang, 'লাইভ গোল কাউন্টডাউন', 'Live Countdowns')}
              sub={t(lang, 'পরীক্ষা, বিয়ে, ভ্রমণ ও লক্ষ্য', 'Exams, weddings, trips & goals')}
              onClick={() => {
                onClose();
                onOpenTool('countdowns');
              }}
            />
            <DrawerItem
              Icon={Plane}
              label={t(lang, 'শেনজেন / ভিসা কাউন্টার', 'Visa Day Counter')}
              sub={t(lang, '৯০/১৮০ রোলিং উইন্ডো হিসাব', '90/180 rolling-window tracker')}
              pro
              onClick={() => {
                onClose();
                onOpenTool('visa');
              }}
            />
            <DrawerItem
              Icon={Bell}
              label={t(lang, 'রিমাইন্ডার ও .ics ব্যাকআপ', 'Reminders & .ics Export')}
              sub={t(lang, 'নোটিফিকেশন, ক্যালেন্ডার ও JSON', 'Alerts, bulk .ics & full backup')}
              onClick={() => {
                onClose();
                onOpenTool('reminders');
              }}
            />
          </DrawerSection>

          {/* Section 2: Quick Shortcuts */}
          <DrawerSection title={t(lang, 'দ্রুত শর্টকাট', 'Quick Shortcuts')}>
            <DrawerItem
              Icon={Sparkles}
              label={t(lang, 'কার্ড স্টুডিও', 'Wish Card Studio')}
              onClick={() => {
                onClose();
                onOpenGreetingCard();
              }}
            />
            <DrawerItem
              Icon={Clock}
              label={t(lang, 'অবসর ও কর্মদিবস', 'Retirement & Working Days')}
              onClick={() => {
                onClose();
                onJumpToCalcMode('work');
              }}
            />
            <DrawerItem
              Icon={CalendarClock}
              label={t(lang, 'চাকরির বয়স যাচাই', 'Job Age Eligibility')}
              onClick={() => {
                onClose();
                onJumpToCalcMode('job');
              }}
            />
            <DrawerItem
              Icon={Scale}
              label={t(lang, 'বয়সের পার্থক্য তুলনা', 'Age Difference')}
              onClick={() => {
                onClose();
                onJumpToCalcMode('diff');
              }}
            />
          </DrawerSection>

          {/* Section 3: Settings & Data */}
          <DrawerSection title={t(lang, 'সেটিংস ও ডেটা', 'Settings & Data')}>
            <div className="bg-white rounded-xl border border-slate-200/80 p-3 space-y-2.5">
              {/* Theme toggle */}
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                  {theme === 'dark' ? (
                    <Moon className="w-4 h-4 text-navy-800" />
                  ) : (
                    <Sun className="w-4 h-4 text-navy-800" />
                  )}
                  {t(lang, 'ডার্ক মোড', 'Dark Mode')}
                </span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    theme === 'dark'
                      ? 'bg-navy-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {theme === 'dark' ? t(lang, 'চালু', 'On') : t(lang, 'বন্ধ', 'Off')}
                </button>
              </div>

              {/* Font Scale toggle */}
              <div className="flex items-center justify-between gap-2 text-sm border-t border-slate-100 pt-2.5">
                <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                  <Type className="w-4 h-4 text-navy-800" />
                  {t(lang, 'লেখার আকার', 'Font Size')}
                </span>
                <button
                  type="button"
                  onClick={onToggleFontScale}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    fontScale === 'large'
                      ? 'bg-navy-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {fontScale === 'large'
                    ? t(lang, 'বড় (A+)', 'Large (A+)')
                    : t(lang, 'স্বাভাবিক (A)', 'Normal (A)')}
                </button>
              </div>

              {/* Language toggle */}
              <div className="flex items-center justify-between gap-2 text-sm border-t border-slate-100 pt-2.5">
                <span className="inline-flex items-center gap-2 text-slate-700 font-medium">
                  <Globe className="w-4 h-4 text-navy-800" />
                  {t(lang, 'ভাষা', 'Language')}
                </span>
                <div className="inline-flex rounded-full bg-slate-100 p-0.5">
                  {(['bn', 'en'] as Lang[]).map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeLang(code)}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        lang === code
                          ? 'bg-navy-800 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {code === 'bn' ? 'বাংলা' : 'EN'}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-1 space-y-1">
              {savedCount > 0 && (
                <DrawerItem
                  Icon={Download}
                  label={t(
                    lang,
                    `ব্যাকআপ ডাউনলোড (${toLocalDigits(savedCount, 'bn')})`,
                    `Export Backup (${savedCount})`
                  )}
                  onClick={() => {
                    onExportBackup();
                    onClose();
                  }}
                />
              )}
              <DrawerItem
                Icon={Upload}
                label={t(lang, 'ব্যাকআপ রিস্টোর করুন', 'Import Backup')}
                onClick={() => fileRef.current?.click()}
              />
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
              {historyCount > 0 && (
                <DrawerItem
                  Icon={Trash2}
                  label={t(
                    lang,
                    `সাম্প্রতিক হিসাব মুছুন (${toLocalDigits(historyCount, 'bn')})`,
                    `Clear History (${historyCount})`
                  )}
                  danger
                  onClick={() => {
                    onClearHistory();
                  }}
                />
              )}
            </div>
          </DrawerSection>

          {/* Section 4: Help & Info */}
          <DrawerSection title={t(lang, 'সহায়তা ও তথ্য', 'Help & Info')}>
            <DrawerItem
              Icon={HelpCircle}
              label={t(lang, 'সাধারণ প্রশ্ন (FAQ)', 'Help & FAQ')}
              onClick={() => {
                onClose();
                onOpenTool('faq');
              }}
            />
            <DrawerItem
              Icon={Share2}
              label={t(lang, 'অ্যাপটি শেয়ার করুন', 'Share This App')}
              onClick={handleShareApp}
            />
            <div className="flex items-center gap-1 rounded-xl bg-white border border-slate-200/80 pr-1.5">
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
                  'Age Calculator Feedback'
                )}`}
                className="flex-1 flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-slate-800 hover:text-navy-900 min-w-0"
              >
                <Mail className="w-4 h-4 text-navy-800 shrink-0" />
                <span className="truncate">
                  {t(lang, 'মতামত / যোগাযোগ', 'Feedback / Contact')}
                </span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                title={t(lang, 'ইমেইল কপি করুন', 'Copy email')}
                aria-label={t(lang, 'ইমেইল কপি করুন', 'Copy email')}
                className="w-8 h-8 inline-flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-navy-900 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <DrawerItem
              Icon={Shield}
              label={t(lang, 'গোপনীয়তা নীতি', 'Privacy Policy')}
              onClick={() => {
                onClose();
                onOpenPrivacy();
              }}
            />
          </DrawerSection>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200/80 text-[11px] text-slate-500 flex items-center justify-between shrink-0">
          <span>{t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}</span>
          <span className="tabular-nums font-medium">
            {t(lang, `ভার্সন ${toLocalDigits(APP_VERSION, 'bn')}`, `v${APP_VERSION}`)}
          </span>
        </div>
      </aside>
    </div>
  );
}

function DrawerSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h3 className="px-2 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
        {title}
      </h3>
      <div className="space-y-1">{children}</div>
    </section>
  );
}

function DrawerItem({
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
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white border border-slate-200/80 text-left hover:border-navy-600/35 transition-colors cursor-pointer ${
        danger ? 'text-rose-700 dark:text-rose-400' : 'text-slate-800'
      }`}
    >
      <Icon
        className={`w-4 h-4 shrink-0 ${
          danger ? 'text-rose-600 dark:text-rose-400' : 'text-navy-800'
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5 text-sm font-medium leading-snug">
          <span className="truncate">{label}</span>
          {pro && (
            <Crown
              className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
              aria-label="Premium"
            />
          )}
        </div>
        {sub && <div className="text-[11px] text-slate-500 truncate">{sub}</div>}
      </div>
      <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
    </button>
  );
}
