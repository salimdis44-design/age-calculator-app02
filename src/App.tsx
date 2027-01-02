/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Cake, Calculator, ClipboardList, Menu, Moon, Sparkles, Sun, X } from 'lucide-react';
import { AgeCalculatorView } from './components/AgeCalculatorView';
import { DrawerToolsModal } from './components/DrawerToolsModal';
import { FamousBirthdaysView } from './components/FamousBirthdaysView';
import { GreetingCardModal } from './components/GreetingCardModal';
import { LifeFactsView } from './components/LifeFactsView';
import { SavedBirthdaysView } from './components/SavedBirthdaysView';
import { SideDrawer } from './components/SideDrawer';
import { SplashScreen } from './components/SplashScreen';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { ExitConfirmModal } from './components/ExitConfirmModal';
import {
  AccentTheme,
  CalcMode,
  DrawerToolId,
  FontScale,
  FullBackupPayload,
  GoalCountdown,
  HistoryEntry,
  Lang,
  ReminderPrefs,
  SavedBirthday,
  TabId,
  ThemeMode,
  UserProfile,
  VisaTrip,
} from './types';
import { getTodayDate, parseLocalDate, toDateInputValue } from './utils/ageCalc';
import { LANG_OPTIONS, t, t4, toLocalDigits } from './utils/i18n';
import {
  initAdMob,
  markAppBackgrounded,
  maybeShowAppOpenAd,
  onBannerVisibilityChange,
  onSplashComplete,
  pauseNativeBanner,
  recordActionAndMaybeShowInterstitial,
} from './services/admob';
import { runTopBackHandler } from './utils/backNavigation';
import { syncNativeReminder } from './services/notifications';
import appLogo from './assets/images/app-logo.png';
import { AdLoadingSkeletons } from './components/AdLoadingSkeleton';

const STORAGE_KEYS = {
  lang: 'boyosh_khata_lang',
  dob: 'boyosh_khata_dob',
  birthdays: 'boyosh_khata_birthdays',
  theme: 'boyosh_khata_theme',
  accent: 'boyosh_khata_accent',
  font: 'boyosh_khata_font',
  history: 'boyosh_khata_history',
  lastBackup: 'boyosh_khata_last_backup',
  profile: 'boyosh_khata_profile',
  goals: 'boyosh_khata_goals',
  visaTrips: 'boyosh_khata_visa_trips',
  babyChecked: 'boyosh_khata_baby_checked',
  reminderPrefs: 'boyosh_khata_reminder_prefs',
};

const DEFAULT_REMINDER_PREFS: ReminderPrefs = {
  enabled: true,
  daysBefore7: true,
  daysBefore1: true,
  sameDay: true,
  hour: 9,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = readStorage<Lang | null>(STORAGE_KEYS.lang, null);
    if (saved === 'bn' || saved === 'en' || saved === 'hi' || saved === 'es') return saved;
    const browserLang =
      typeof navigator !== 'undefined' ? (navigator.language || '').toLowerCase() : '';
    if (browserLang.startsWith('bn')) return 'bn';
    if (browserLang.startsWith('hi')) return 'hi';
    if (browserLang.startsWith('es')) return 'es';
    return 'en';
  });
  const [theme, setTheme] = useState<ThemeMode>(() =>
    readStorage<ThemeMode>(STORAGE_KEYS.theme, 'light') === 'dark' ? 'dark' : 'light'
  );
  const [accentTheme, setAccentTheme] = useState<AccentTheme>(() => {
    const saved = readStorage<string>(STORAGE_KEYS.accent, 'navy');
    return saved === 'emerald' || saved === 'indigo' || saved === 'sunset' ? saved : 'navy';
  });
  const [fontScale, setFontScale] = useState<FontScale>(() =>
    readStorage<FontScale>(STORAGE_KEYS.font, 'normal') === 'large' ? 'large' : 'normal'
  );
  const [activeTab, setActiveTab] = useState<TabId>('calculator');
  const [calcMode, setCalcMode] = useState<CalcMode>('age');
  const [dob, setDob] = useState<string>(() => {
    const stored = readStorage<string>(STORAGE_KEYS.dob, '1990-01-01');
    return parseLocalDate(stored) ? stored : '1990-01-01';
  });
  const [asOf, setAsOf] = useState<string>(() => toDateInputValue(getTodayDate()));
  const [personName, setPersonName] = useState('');
  const [famousDate, setFamousDate] = useState<{ month: number; day: number }>(() => {
    const stored = readStorage<string>(STORAGE_KEYS.dob, '1990-01-01');
    const d = parseLocalDate(stored);
    return { month: d ? d.getMonth() + 1 : 1, day: d ? d.getDate() : 1 };
  });
  const [birthdays, setBirthdays] = useState<SavedBirthday[]>(() =>
    readStorage<SavedBirthday[]>(STORAGE_KEYS.birthdays, [])
  );
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    const raw = readStorage<HistoryEntry[]>(STORAGE_KEYS.history, []);
    return Array.isArray(raw) ? raw.slice(0, 10) : [];
  });
  const [lastBackupAt, setLastBackupAt] = useState<number>(() => {
    const stored = readStorage<number>(STORAGE_KEYS.lastBackup, 0);
    return typeof stored === 'number' && stored > 0 ? stored : Date.now();
  });
  const [greetingCardState, setGreetingCardState] = useState<{
    open: boolean;
    name?: string;
    dob?: string;
  }>({ open: false });

  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => {
    const raw = readStorage<UserProfile | null>(STORAGE_KEYS.profile, null);
    return raw && typeof raw.dob === 'string' && parseLocalDate(raw.dob) ? raw : null;
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<DrawerToolId | null>(null);

  const [goals, setGoals] = useState<GoalCountdown[]>(() =>
    readStorage<GoalCountdown[]>(STORAGE_KEYS.goals, [])
  );
  const [visaTrips, setVisaTrips] = useState<VisaTrip[]>(() =>
    readStorage<VisaTrip[]>(STORAGE_KEYS.visaTrips, [])
  );
  const [babyChecked, setBabyChecked] = useState<Record<string, string[]>>(() =>
    readStorage<Record<string, string[]>>(STORAGE_KEYS.babyChecked, {})
  );
  const [reminderPrefs, setReminderPrefs] = useState<ReminderPrefs>(() =>
    readStorage<ReminderPrefs>(STORAGE_KEYS.reminderPrefs, DEFAULT_REMINDER_PREFS)
  );
  const globalImportRef = useRef<HTMLInputElement>(null);

  const [toast, setToast] = useState<string | null>(null);
  const [sharedWish, setSharedWish] = useState<{
    name?: string;
    msg?: string;
    from?: string;
  } | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [hasNativeBanner, setHasNativeBanner] = useState(false);

  // Deep-link handler for QR codes & shared Wish Cards (?name=&dob=&lang=&msg=&from=)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.search) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const qDob = params.get('dob')?.trim() || '';
      const qName = params.get('name')?.trim().slice(0, 40) || '';
      const qLang = params.get('lang')?.trim().toLowerCase() || '';
      const qMsg = params.get('msg')?.trim().slice(0, 220) || '';
      const qFrom = params.get('from')?.trim().slice(0, 36) || '';
      const validDob = parseLocalDate(qDob);

      if (!validDob && !qMsg && !qName) return;

      if (qLang === 'bn' || qLang === 'en' || qLang === 'hi' || qLang === 'es') {
        setLang(qLang);
      }
      if (validDob) {
        setDob(qDob);
        setFamousDate({ month: validDob.getMonth() + 1, day: validDob.getDate() });
      }
      if (qName) {
        setPersonName(qName);
      }
      if (qName || qMsg) {
        setSharedWish({ name: qName || undefined, msg: qMsg || undefined, from: qFrom || undefined });
      }
      setActiveTab('calculator');
      setCalcMode('age');
      setShowSplash(false);

      // Clean query string so refreshing doesn't replay the shared banner forever
      window.history.replaceState(null, '', window.location.pathname + window.location.hash);
    } catch {
      // Ignore malformed query strings
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
      document.documentElement.lang = lang;
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
      document.documentElement.classList.toggle('dark', theme === 'dark');
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.accent, JSON.stringify(accentTheme));
      document.documentElement.dataset.accent = accentTheme;
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      const colors: Record<AccentTheme, string> = {
        navy: '#0d3e6a',
        emerald: '#047857',
        indigo: '#3730a3',
        sunset: '#9a3412',
      };
      if (metaTheme) metaTheme.setAttribute('content', colors[accentTheme]);
    } catch {
      // Ignore storage errors
    }
  }, [accentTheme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.font, JSON.stringify(fontScale));
      document.documentElement.classList.toggle('font-large', fontScale === 'large');
    } catch {
      // Ignore storage errors
    }
  }, [fontScale]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.dob, JSON.stringify(dob));
    } catch {
      // Ignore storage errors
    }
  }, [dob]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.birthdays, JSON.stringify(birthdays));
    } catch {
      // Ignore storage errors
    }
  }, [birthdays]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(history));
    } catch {
      // Ignore storage errors
    }
  }, [history]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lastBackup, JSON.stringify(lastBackupAt));
    } catch {
      // Ignore storage errors
    }
  }, [lastBackupAt]);

  useEffect(() => {
    try {
      if (userProfile) {
        window.localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(userProfile));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.profile);
      }
    } catch {
      // Ignore storage errors
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.goals, JSON.stringify(goals));
    } catch {
      // Ignore storage errors
    }
  }, [goals]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.visaTrips, JSON.stringify(visaTrips));
    } catch {
      // Ignore storage errors
    }
  }, [visaTrips]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.babyChecked, JSON.stringify(babyChecked));
    } catch {
      // Ignore storage errors
    }
  }, [babyChecked]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reminderPrefs, JSON.stringify(reminderPrefs));
    } catch {
      // Ignore storage errors
    }
  }, [reminderPrefs]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Initialize AdMob SDK + preload App Open/Interstitial/Rewarded immediately on mount
  // (banner stays deferred until SplashScreen finishes so it never covers the welcome view)
  useEffect(() => {
    const unsubscribe = onBannerVisibilityChange(setHasNativeBanner);
    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;
    void initAdMob().then((visible) => {
      if (active && visible) {
        setHasNativeBanner(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (showSplash) return;
    onSplashComplete();
  }, [showSplash]);

  // Latest navigation state ref for hardware/gesture Back button handling
  const backStateRef = useRef({
    showSplash,
    showExitConfirm,
    showPrivacy,
    drawerOpen,
    greetingOpen: greetingCardState.open,
    activeTool,
    activeTab,
    calcMode,
    lang,
  });
  backStateRef.current = {
    showSplash,
    showExitConfirm,
    showPrivacy,
    drawerOpen,
    greetingOpen: greetingCardState.open,
    activeTool,
    activeTab,
    calcMode,
    lang,
  };

  const handleConfirmExit = useCallback(() => {
    setShowExitConfirm(false);
    const cap = (
      window as unknown as {
        Capacitor?: {
          isNativePlatform?: () => boolean;
          Plugins?: { App?: { exitApp?: () => Promise<void> | void } };
        };
      }
    ).Capacitor;
    if (cap?.isNativePlatform?.() && cap.Plugins?.App?.exitApp) {
      void cap.Plugins.App.exitApp();
    } else {
      showToast(
        t(
          lang,
          'Android অ্যাপে এখান থেকে অ্যাপটি নিরাপদে বন্ধ হবে।',
          'In the Android app, this safely closes the app.'
        )
      );
    }
  }, [lang, showToast]);

  const handleBackNavigation = useCallback((): boolean => {
    const s = backStateRef.current;
    if (s.showExitConfirm) {
      setShowExitConfirm(false);
      return true;
    }
    if (s.showPrivacy) {
      setShowPrivacy(false);
      return true;
    }
    if (s.drawerOpen) {
      if (!runTopBackHandler()) {
        setDrawerOpen(false);
      }
      return true;
    }
    if (runTopBackHandler()) {
      return true;
    }
    if (s.greetingOpen) {
      setGreetingCardState({ open: false });
      return true;
    }
    if (s.activeTool) {
      setActiveTool(null);
      return true;
    }
    if (s.activeTab !== 'calculator') {
      setActiveTab('calculator');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    if (s.calcMode !== 'age') {
      setCalcMode('age');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    if (s.showSplash) {
      return false;
    }
    // Root Home screen: show friendly Exit Confirmation dialog
    setShowExitConfirm(true);
    return true;
  }, []);

  // Native Android hardware/gesture Back + App Open foreground resume via @capacitor/app
  useEffect(() => {
    interface CapAppPlugin {
      addListener?: (
        event: string,
        cb: (data: { isActive?: boolean; canGoBack?: boolean }) => void
      ) => Promise<{ remove: () => Promise<void> | void }> | { remove: () => Promise<void> | void };
      exitApp?: () => Promise<void> | void;
    }
    const cap = (
      window as unknown as {
        Capacitor?: {
          isNativePlatform?: () => boolean;
          Plugins?: { App?: CapAppPlugin };
        };
      }
    ).Capacitor;
    const isNative = Boolean(cap?.isNativePlatform?.());
    const appPlugin = cap?.Plugins?.App;

    const handles: Array<{ remove: () => Promise<void> | void }> = [];
    let disposed = false;

    const register = (
      event: string,
      cb: (data: { isActive?: boolean; canGoBack?: boolean }) => void
    ) => {
      if (!appPlugin?.addListener) return;
      try {
        const res = appPlugin.addListener(event, cb);
        if (res && typeof (res as Promise<unknown>).then === 'function') {
          void (res as Promise<{ remove: () => Promise<void> | void }>).then((h) => {
            if (disposed) void h?.remove?.();
            else if (h) handles.push(h);
          });
        } else if (res) {
          handles.push(res as { remove: () => Promise<void> | void });
        }
      } catch {
        // Ignore unavailable listener
      }
    };

    if (isNative && appPlugin?.addListener) {
      register('backButton', () => {
        const handled = handleBackNavigation();
        if (!handled) {
          void appPlugin.exitApp?.();
        }
      });
      register('appStateChange', (state) => {
        if (state?.isActive === false) {
          markAppBackgrounded();
        } else if (state?.isActive === true && !backStateRef.current.showSplash) {
          void maybeShowAppOpenAd();
        }
      });
    }

    // Fallback visibilitychange listener (works on all Android WebViews & browsers)
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        markAppBackgrounded();
      } else if (document.visibilityState === 'visible' && !backStateRef.current.showSplash) {
        void maybeShowAppOpenAd();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // Web/PWA browser back-button support when native @capacitor/app isn't handling it
    const handlePopState = () => {
      if (isNative && appPlugin?.addListener) return;
      const handled = handleBackNavigation();
      if (handled) {
        window.history.pushState({ boyoshNav: true }, '');
      }
    };
    if (!(isNative && appPlugin?.addListener)) {
      window.addEventListener('popstate', handlePopState);
    }

    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('popstate', handlePopState);
      handles.forEach((h) => {
        try {
          void h.remove?.();
        } catch {
          // Ignore cleanup failure
        }
      });
    };
  }, [handleBackNavigation]);

  // Seed one history entry on web/PWA whenever navigating away from root Home
  const isAtRootView =
    !showExitConfirm &&
    !showPrivacy &&
    !drawerOpen &&
    !greetingCardState.open &&
    !activeTool &&
    activeTab === 'calculator' &&
    calcMode === 'age';
  const pushedGuardRef = useRef(false);
  useEffect(() => {
    const cap = (
      window as unknown as {
        Capacitor?: { isNativePlatform?: () => boolean; Plugins?: { App?: { addListener?: unknown } } };
      }
    ).Capacitor;
    if (cap?.isNativePlatform?.() && cap.Plugins?.App?.addListener) return;
    if (!isAtRootView && !pushedGuardRef.current) {
      pushedGuardRef.current = true;
      window.history.pushState({ boyoshNav: true }, '');
    } else if (isAtRootView) {
      pushedGuardRef.current = false;
    }
  }, [isAtRootView]);

  // Hide floating native AdMob banner only while the slide-in drawer, privacy dialog, or exit dialog covers the screen.
  // Full-screen drawer tools and the Wish Card Studio sit cleanly ABOVE the live banner so ads stay active!
  const anyOverlayOpen = drawerOpen || showPrivacy || showExitConfirm;
  useEffect(() => {
    if (!anyOverlayOpen) return;
    return pauseNativeBanner();
  }, [anyOverlayOpen]);

  const handleAddHistory = useCallback(
    (entryDob: string, entryAsOf: string, label?: string) => {
      setHistory((prev) => {
        const cleanLabel = label?.trim() || undefined;
        const head = prev[0];
        if (
          head &&
          head.dob === entryDob &&
          head.asOf === entryAsOf &&
          (head.label || undefined) === cleanLabel
        ) {
          return prev;
        }
        const filtered = prev.filter(
          (item) =>
            !(
              item.dob === entryDob &&
              item.asOf === entryAsOf &&
              (item.label || undefined) === cleanLabel
            )
        );
        const next: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          dob: entryDob,
          asOf: entryAsOf,
          label: cleanLabel,
          createdAt: Date.now(),
        };
        return [next, ...filtered].slice(0, 10);
      });
    },
    []
  );

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    showToast(t(lang, 'হিসাবের ইতিহাস মুছে ফেলা হয়েছে', 'History cleared'));
  }, [lang, showToast]);

  const handleOpenTool = useCallback((tool: DrawerToolId) => {
    setActiveTool(tool);
    void recordActionAndMaybeShowInterstitial();
  }, []);

  const handleOpenGreetingCard = useCallback((name?: string, cardDob?: string) => {
    setGreetingCardState({ open: true, name, dob: cardDob });
    void recordActionAndMaybeShowInterstitial();
  }, []);

  const handleExportBackup = useCallback(() => {
    const todayStr = toDateInputValue(getTodayDate());
    const payload: FullBackupPayload = {
      version: 2,
      exportedAt: Date.now(),
      birthdays,
      goals,
      visaTrips,
      babyChecked,
      reminderPrefs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `age-calculator-backup-${todayStr}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    setLastBackupAt(Date.now());
    showToast(t(lang, 'সম্পূর্ণ ব্যাকআপ ফাইল ডাউনলোড হয়েছে', 'Full backup downloaded'));
  }, [birthdays, goals, visaTrips, babyChecked, reminderPrefs, lang, showToast]);

  const handleToggleBabyCheck = useCallback((dobKey: string, itemId: string) => {
    setBabyChecked((prev) => {
      const current = new Set(prev[dobKey] || []);
      if (current.has(itemId)) current.delete(itemId);
      else current.add(itemId);
      return { ...prev, [dobKey]: Array.from(current) };
    });
  }, []);

  const handleLoadProfileInCalculator = useCallback((profile: UserProfile) => {
    setPersonName(profile.name);
    setDob(parseLocalDate(profile.dob) ? profile.dob : '1990-01-01');
    setAsOf(toDateInputValue(getTodayDate()));
    setCalcMode('age');
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleJumpToCalcMode = useCallback((mode: CalcMode) => {
    setCalcMode(mode);
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAddBirthday = (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => {
    const exists = birthdays.some(
      (b) => b.name.toLowerCase() === entry.name.toLowerCase() && b.dob === entry.dob
    );
    if (exists) {
      showToast(
        t(lang, 'এটি আগে থেকেই সেভ করা আছে', 'Already saved in My Dates')
      );
      return;
    }
    const newItem: SavedBirthday = {
      ...entry,
      eventType: entry.eventType || 'birthday',
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setBirthdays((prev) => [newItem, ...prev]);
    void syncNativeReminder(newItem, lang);
    showToast(
      t(
        lang,
        `${entry.name} সংরক্ষিত হয়েছে`,
        `Saved ${entry.name} to My Dates`,
        `${entry.name} मेरी तारीखों में सहेजा गया`,
        `Se guardó ${entry.name} en Mis Fechas`
      )
    );
  };

  const handleUpdateBirthday = (
    id: string,
    entry: Omit<SavedBirthday, 'id' | 'createdAt'>
  ) => {
    let updated: SavedBirthday | null = null;
    setBirthdays((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        updated = { ...item, ...entry };
        return updated;
      })
    );
    if (updated) {
      void syncNativeReminder(updated, lang);
    }
    showToast(t(lang, 'তথ্য আপডেট হয়েছে', 'Date updated'));
  };

  const handleDeleteBirthday = (id: string) => {
    const target = birthdays.find((item) => item.id === id);
    setBirthdays((prev) => prev.filter((item) => item.id !== id));
    if (target) {
      void syncNativeReminder({ ...target, reminderEnabled: false }, lang);
    }
    showToast(t(lang, 'তালিকা থেকে মুছে ফেলা হয়েছে', 'Removed from My Dates'));
  };

  const handleImportBirthdays = (rawPayload: unknown) => {
    const isV2 =
      rawPayload !== null &&
      typeof rawPayload === 'object' &&
      !Array.isArray(rawPayload) &&
      Array.isArray((rawPayload as FullBackupPayload).birthdays);

    const incomingBirthdays = Array.isArray(rawPayload)
      ? (rawPayload as SavedBirthday[])
      : isV2
      ? (rawPayload as FullBackupPayload).birthdays
      : null;

    if (!incomingBirthdays) {
      showToast(t(lang, 'সঠিক ব্যাকআপ ফাইল নির্বাচন করুন', 'Invalid backup file'));
      return;
    }

    setBirthdays((prev) => {
      const seen = new Set(prev.map((b) => `${b.name.toLowerCase()}|${b.dob}`));
      const fresh = incomingBirthdays.filter(
        (b) =>
          b &&
          typeof b.name === 'string' &&
          typeof b.dob === 'string' &&
          !seen.has(`${b.name.toLowerCase()}|${b.dob}`)
      );
      showToast(
        t(
          lang,
          `${toLocalDigits(fresh.length, 'bn')}টি নতুন তারিখ রিস্টোর হয়েছে`,
          `Restored ${fresh.length} new date(s)`,
          `${fresh.length} नई तारीख़ें पुनर्स्थापित की गईं`,
          `Se restauraron ${fresh.length} fecha(s) nueva(s)`
        )
      );
      return [...fresh, ...prev];
    });

    if (isV2) {
      const v2 = rawPayload as FullBackupPayload;
      if (Array.isArray(v2.goals)) {
        setGoals((prev) => {
          const ids = new Set(prev.map((g) => g.id));
          return [...v2.goals!.filter((g) => g && typeof g.title === 'string' && !ids.has(g.id)), ...prev];
        });
      }
      if (Array.isArray(v2.visaTrips)) {
        setVisaTrips((prev) => {
          const ids = new Set(prev.map((tr) => tr.id));
          return [...v2.visaTrips!.filter((tr) => tr && tr.entryDate && tr.exitDate && !ids.has(tr.id)), ...prev];
        });
      }
      if (v2.babyChecked && typeof v2.babyChecked === 'object') {
        setBabyChecked((prev) => ({ ...v2.babyChecked, ...prev }));
      }
      if (v2.reminderPrefs && typeof v2.reminderPrefs === 'object') {
        setReminderPrefs((prev) => ({ ...prev, ...v2.reminderPrefs }));
      }
    }
  };

  const handleOpenInCalculator = (entry: SavedBirthday) => {
    setPersonName(entry.name);
    setDob(parseLocalDate(entry.dob) ? entry.dob : '1990-01-01');
    setAsOf(toDateInputValue(getTodayDate()));
    setCalcMode('age');
    setActiveTab('calculator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFamousForDate = (month: number, day: number) => {
    setFamousDate({ month, day });
    setActiveTab('famous');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: Array<{
    id: TabId;
    labels: Record<Lang, string>;
    Icon: typeof Calculator;
  }> = [
    {
      id: 'calculator',
      labels: { bn: 'ক্যালকুলেটর', en: 'Calculator', hi: 'कैलकुलेटर', es: 'Calcular' },
      Icon: Calculator,
    },
    {
      id: 'dates',
      labels: { bn: 'আমার তারিখ', en: 'My Dates', hi: 'मेरी तारीखें', es: 'Mis Fechas' },
      Icon: ClipboardList,
    },
    {
      id: 'famous',
      labels: { bn: 'বিখ্যাত', en: 'Famous', hi: 'प्रसिद्ध', es: 'Famosos' },
      Icon: Cake,
    },
    {
      id: 'facts',
      labels: { bn: 'মজার তথ্য', en: 'Facts', hi: 'रोचक तथ्य', es: 'Datos' },
      Icon: BookOpen,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] dark:bg-[#0B1622] text-slate-900 dark:text-slate-100">
      {/* Deep Navy Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-navy-800 text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 flex items-center justify-between gap-2 sm:gap-5">
          {/* Zone 1: Menu Drawer Button + Brand Title */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={t(lang, 'মেনু খুলুন', 'Open menu')}
              className="w-9 h-9 -ml-1 inline-flex items-center justify-center rounded-full text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" strokeWidth={2.2} />
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTool(null);
                setGreetingCardState({ open: false });
                setActiveTab('calculator');
              }}
              className="inline-flex items-center gap-2 text-[15px] sm:text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <img
                src={appLogo}
                alt=""
                aria-hidden="true"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg ring-1 ring-amber-200/35 object-cover shrink-0 shadow-sm"
              />
              <span>{t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}</span>
            </button>
          </div>

          {/* Zone 2: 4 single-line text nav tabs (Desktop) */}
          <nav
            aria-label={t(lang, 'প্রধান মেনু', 'Primary navigation')}
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    const hadSubpage = Boolean(activeTool) || greetingCardState.open;
                    setActiveTool(null);
                    setGreetingCardState({ open: false });
                    if (item.id !== activeTab || hadSubpage) {
                      setActiveTab(item.id);
                      void recordActionAndMaybeShowInterstitial();
                    }
                  }}
                  className={`relative py-4 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-sky-200/80 hover:text-white'
                  }`}
                >
                  {item.labels[lang]}
                  {item.id === 'dates' && birthdays.length > 0 && (
                    <span className="ml-1.5 text-xs text-sky-200 tabular-nums">
                      ({toLocalDigits(birthdays.length, lang)})
                    </span>
                  )}
                  {isActive && (
                    <span className="absolute left-0 right-0 bottom-0 h-0.5 bg-white" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Font size, Dark Mode & Language toggles */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setFontScale((prev) => (prev === 'normal' ? 'large' : 'normal'))
              }
              title={t(lang, 'লেখার আকার পরিবর্তন', 'Toggle font size')}
              aria-label={t(lang, 'লেখার আকার পরিবর্তন', 'Toggle font size')}
              aria-pressed={fontScale === 'large'}
              className={`min-h-[32px] min-w-[32px] px-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                fontScale === 'large'
                  ? 'bg-white text-navy-900'
                  : 'bg-white/15 hover:bg-white/25 text-white'
              }`}
            >
              {fontScale === 'large' ? 'A+' : 'A'}
            </button>

            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              title={t(lang, 'ডার্ক / লাইট মোড', 'Toggle dark mode')}
              aria-label={t(lang, 'ডার্ক / লাইট মোড', 'Toggle dark mode')}
              aria-pressed={theme === 'dark'}
              className="min-h-[32px] min-w-[32px] inline-flex items-center justify-center rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <select
              aria-label={t(lang, 'ভাষা নির্বাচন করুন', 'Select language')}
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="min-h-[32px] px-2 sm:px-2.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors cursor-pointer focus:outline-none [&>option]:bg-slate-900 [&>option]:text-white"
            >
              {LANG_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.short}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-20 md:pb-12">
        {sharedWish && (
          <div
            role="status"
            className="mt-4 rounded-2xl border border-amber-300/70 dark:border-amber-600/40 bg-amber-50/90 dark:bg-amber-950/40 px-4 py-3.5 flex items-start gap-3 shadow-sm animate-panel"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-400/25 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0 mt-0.5">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-amber-900 dark:text-amber-200">
                {sharedWish.name
                  ? t4(
                      lang,
                      `${sharedWish.name}-এর জন্য বিশেষ শুভেচ্ছা কার্ড`,
                      `Special wish card for ${sharedWish.name}`,
                      `${sharedWish.name} के लिए विशेष शुभकामना कार्ड`,
                      `Tarjeta especial para ${sharedWish.name}`
                    )
                  : t4(
                      lang,
                      'শেয়ার করা শুভেচ্ছা কার্ড',
                      'Shared wish card',
                      'साझा किया गया शुभकामना कार्ड',
                      'Tarjeta compartida'
                    )}
              </div>
              {sharedWish.msg && (
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-100 leading-relaxed break-words">
                  “{sharedWish.msg}”
                </p>
              )}
              {sharedWish.from && (
                <p className="mt-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                  — {sharedWish.from}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setSharedWish(null)}
              aria-label={t(lang, 'বন্ধ করুন', 'Close')}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-amber-800 dark:text-amber-200 hover:bg-amber-200/60 dark:hover:bg-amber-900/50 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
        {activeTab === 'calculator' && (
          <AgeCalculatorView
            lang={lang}
            mode={calcMode}
            setMode={setCalcMode}
            dob={dob}
            setDob={setDob}
            asOf={asOf}
            setAsOf={setAsOf}
            personName={personName}
            setPersonName={setPersonName}
            birthdays={birthdays}
            history={history}
            onAddHistory={handleAddHistory}
            onClearHistory={handleClearHistory}
            onOpenMyDates={() => {
              setActiveTab('dates');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGreetingCard={handleOpenGreetingCard}
            onQuickSave={handleAddBirthday}
            onOpenFamousForDate={handleOpenFamousForDate}
            onNotify={showToast}
          />
        )}

        {activeTab === 'dates' && (
          <SavedBirthdaysView
            lang={lang}
            birthdays={birthdays}
            reminderPrefs={reminderPrefs}
            lastBackupAt={lastBackupAt}
            onBackupDone={() => setLastBackupAt(Date.now())}
            onExportFullBackup={handleExportBackup}
            onOpenTool={handleOpenTool}
            onOpenGreetingCard={handleOpenGreetingCard}
            onAdd={handleAddBirthday}
            onUpdate={handleUpdateBirthday}
            onDelete={handleDeleteBirthday}
            onImport={handleImportBirthdays}
            onOpenInCalculator={handleOpenInCalculator}
            onNotify={showToast}
          />
        )}

        {activeTab === 'famous' && (
          <FamousBirthdaysView
            lang={lang}
            initialMonth={famousDate.month}
            initialDay={famousDate.day}
            onSavePerson={handleAddBirthday}
          />
        )}

        {activeTab === 'facts' && <LifeFactsView lang={lang} dob={dob} />}
      </main>

      {/* Quiet Footer with Privacy Policy */}
      <footer
        className={`max-w-5xl w-full mx-auto px-4 sm:px-6 pt-2 ${
          hasNativeBanner ? 'footer-offset-banner' : 'pb-20 md:pb-8'
        }`}
      >
        <div className="border-t border-slate-200/80 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {t(lang, '© ২০২৬ বয়স ক্যালকুলেটর', '© 2026 Age Calculator')}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPrivacy(true)}
              className="font-medium text-navy-800 hover:underline underline-offset-2 cursor-pointer"
            >
              {t(lang, 'গোপনীয়তা নীতি', 'Privacy Policy')}
            </button>
          </div>
        </div>
      </footer>

      {/* Deep Navy Mobile Bottom Navigation Bar */}
      <nav
        aria-label={t(lang, 'মোবাইল নেভিগেশন', 'Mobile navigation')}
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-navy-800 text-white border-t border-white/10"
      >
        <div className="grid grid-cols-4 h-[60px] items-center">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  const hadSubpage = Boolean(activeTool) || greetingCardState.open;
                  setActiveTool(null);
                  setGreetingCardState({ open: false });
                  if (item.id !== activeTab || hadSubpage) {
                    setActiveTab(item.id);
                    void recordActionAndMaybeShowInterstitial();
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`relative h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                  isActive ? 'text-white bg-navy-900/45' : 'text-sky-100/75 hover:text-white'
                }`}
              >
                {isActive && <span aria-hidden="true" className="nav-active-indicator" />}
                <Icon
                  className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}
                  strokeWidth={isActive ? 2.4 : 1.75}
                />
                <span className={`text-[11px] leading-none whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {item.labels[lang]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Real-state Ad Loading Skeletons (native APK only while ads load) */}
      <AdLoadingSkeletons lang={lang} />

      {/* Non-blocking Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-1/2 -translate-x-1/2 z-[65] px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg whitespace-nowrap animate-panel ${
            hasNativeBanner ? 'toast-offset-banner' : 'bottom-20 md:bottom-6'
          }`}
        >
          {toast}
        </div>
      )}

      {/* Launch Splash Screen */}
      {showSplash && (
        <SplashScreen
          lang={lang}
          onChangeLang={setLang}
          onFinish={() => setShowSplash(false)}
        />
      )}

      {/* Greeting Card Maker Modal */}
      {greetingCardState.open && (
        <GreetingCardModal
          lang={lang}
          initialName={greetingCardState.name}
          initialDob={greetingCardState.dob}
          hasNativeBanner={hasNativeBanner}
          onClose={() => setGreetingCardState({ open: false })}
          onNotify={showToast}
        />
      )}

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <PrivacyPolicyModal lang={lang} onClose={() => setShowPrivacy(false)} />
      )}

      {/* Friendly Exit Confirmation Dialog */}
      {showExitConfirm && (
        <ExitConfirmModal
          lang={lang}
          onCancel={() => setShowExitConfirm(false)}
          onConfirmExit={handleConfirmExit}
        />
      )}

      {/* Side Navigation Drawer */}
      <SideDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        accentTheme={accentTheme}
        onChangeAccent={setAccentTheme}
        fontScale={fontScale}
        onToggleFontScale={() =>
          setFontScale((prev) => (prev === 'normal' ? 'large' : 'normal'))
        }
        userProfile={userProfile}
        onSaveProfile={setUserProfile}
        onLoadProfileInCalculator={handleLoadProfileInCalculator}
        savedCount={birthdays.length}
        historyCount={history.length}
        onOpenTool={handleOpenTool}
        onJumpToCalcMode={handleJumpToCalcMode}
        onOpenGreetingCard={() => handleOpenGreetingCard(personName.trim() || undefined, dob)}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBirthdays}
        onClearHistory={handleClearHistory}
        onOpenPrivacy={() => setShowPrivacy(true)}
        onNotify={showToast}
      />

      {/* Hidden global JSON import input triggered from Reminders modal */}
      <input
        ref={globalImportRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (!file) return;
          try {
            const parsed = JSON.parse(await file.text());
            handleImportBirthdays(parsed);
          } catch {
            showToast(t(lang, 'সঠিক ব্যাকআপ ফাইল নির্বাচন করুন', 'Invalid backup file'));
          }
        }}
      />

      {/* Drawer Extra Tools Modal */}
      {activeTool && (
        <DrawerToolsModal
          tool={activeTool}
          lang={lang}
          defaultDob={userProfile?.dob || dob}
          birthdays={birthdays}
          userProfile={userProfile}
          goals={goals}
          visaTrips={visaTrips}
          babyChecked={babyChecked}
          reminderPrefs={reminderPrefs}
          onSaveGoals={setGoals}
          onSaveVisaTrips={setVisaTrips}
          onToggleBabyCheck={handleToggleBabyCheck}
          onSaveReminderPrefs={setReminderPrefs}
          onQuickAddBirthday={handleAddBirthday}
          onExportFullBackup={handleExportBackup}
          onTriggerImportBackup={() => globalImportRef.current?.click()}
          hasNativeBanner={hasNativeBanner}
          onNotify={showToast}
          onClose={() => setActiveTool(null)}
        />
      )}
    </div>
  );
}
