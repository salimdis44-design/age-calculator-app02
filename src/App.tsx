/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BookOpen, Cake, Calculator, ClipboardList } from 'lucide-react';
import { AgeCalculatorView } from './components/AgeCalculatorView';
import { FamousBirthdaysView } from './components/FamousBirthdaysView';
import { LifeFactsView } from './components/LifeFactsView';
import { SavedBirthdaysView } from './components/SavedBirthdaysView';
import { SplashScreen } from './components/SplashScreen';
import { PrivacyPolicyModal } from './components/PrivacyPolicyModal';
import { CalcMode, Lang, SavedBirthday, TabId } from './types';
import { getTodayDate, parseLocalDate, toDateInputValue } from './utils/ageCalc';
import { t, toLocalDigits } from './utils/i18n';
import { initAdMob } from './services/admob';

const STORAGE_KEYS = {
  lang: 'boyosh_khata_lang',
  dob: 'boyosh_khata_dob',
  birthdays: 'boyosh_khata_birthdays',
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
  const [lang, setLang] = useState<Lang>(() =>
    readStorage<Lang>(STORAGE_KEYS.lang, 'bn') === 'en' ? 'en' : 'bn'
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
  const [toast, setToast] = useState<string | null>(null);
  const [showSplash, setShowSplash] = useState(true);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [hasNativeBanner, setHasNativeBanner] = useState(false);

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

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Initialize native AdMob only after leaving splash screen (no-op on web/PWA)
  useEffect(() => {
    if (showSplash) return;
    let active = true;
    initAdMob().then((visible) => {
      if (active && visible) setHasNativeBanner(true);
    });
    return () => {
      active = false;
    };
  }, [showSplash]);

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
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
    };
    setBirthdays((prev) => [newItem, ...prev]);
    showToast(
      t(
        lang,
        `${entry.name} সংরক্ষিত হয়েছে`,
        `Saved ${entry.name} to My Dates`
      )
    );
  };

  const handleUpdateBirthday = (
    id: string,
    entry: Omit<SavedBirthday, 'id' | 'createdAt'>
  ) => {
    setBirthdays((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...entry } : item))
    );
    showToast(t(lang, 'তথ্য আপডেট হয়েছে', 'Date updated'));
  };

  const handleDeleteBirthday = (id: string) => {
    setBirthdays((prev) => prev.filter((item) => item.id !== id));
    showToast(t(lang, 'তালিকা থেকে মুছে ফেলা হয়েছে', 'Removed from My Dates'));
  };

  const handleImportBirthdays = (imported: SavedBirthday[]) => {
    setBirthdays((prev) => {
      const seen = new Set(prev.map((b) => `${b.name.toLowerCase()}|${b.dob}`));
      const fresh = imported.filter(
        (b) =>
          b &&
          typeof b.name === 'string' &&
          typeof b.dob === 'string' &&
          !seen.has(`${b.name.toLowerCase()}|${b.dob}`)
      );
      showToast(
        t(
          lang,
          `${toLocalDigits(fresh.length, 'bn')}টি নতুন তারিখ যুক্ত হয়েছে`,
          `Imported ${fresh.length} new date(s)`
        )
      );
      return [...fresh, ...prev];
    });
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
    labelBn: string;
    labelEn: string;
    Icon: typeof Calculator;
  }> = [
    {
      id: 'calculator',
      labelBn: 'ক্যালকুলেটর',
      labelEn: 'Calculator',
      Icon: Calculator,
    },
    {
      id: 'dates',
      labelBn: 'আমার তারিখ',
      labelEn: 'My Dates',
      Icon: ClipboardList,
    },
    {
      id: 'famous',
      labelBn: 'বিখ্যাত',
      labelEn: 'Famous',
      Icon: Cake,
    },
    {
      id: 'facts',
      labelBn: 'মজার তথ্য',
      labelEn: 'Facts',
      Icon: BookOpen,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F1F5F9] text-slate-900">
      {/* Deep Navy Sticky Top Bar matching Screenshots */}
      <header className="sticky top-0 z-30 bg-navy-800 text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => setActiveTab('calculator')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}
          </button>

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
                  onClick={() => setActiveTab(item.id)}
                  className={`relative py-4 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive ? 'text-white' : 'text-sky-200/80 hover:text-white'
                  }`}
                >
                  {lang === 'bn' ? item.labelBn : item.labelEn}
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

          {/* Zone 3: Language toggle */}
          <button
            type="button"
            onClick={() => setLang((prev) => (prev === 'bn' ? 'en' : 'bn'))}
            className="min-h-[34px] px-3.5 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'bn' ? 'English' : 'বাংলা'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 pb-20 md:pb-12">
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
            onQuickSave={handleAddBirthday}
            onOpenFamousForDate={handleOpenFamousForDate}
            onNotify={showToast}
          />
        )}

        {activeTab === 'dates' && (
          <SavedBirthdaysView
            lang={lang}
            birthdays={birthdays}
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

      {/* Quiet Footer with Privacy Policy (non-sticky, visible on desktop & mobile) */}
      <footer
        className={`max-w-5xl w-full mx-auto px-4 sm:px-6 pt-2 ${
          hasNativeBanner ? 'pb-36 md:pb-24' : 'pb-20 md:pb-8'
        }`}
      >
        <div className="border-t border-slate-200/80 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            {t(lang, '© ২০২৬ বয়স ক্যালকুলেটর (বয়স খাতা)', '© 2026 Age Calculator (Boyosh Khata)')}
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

      {/* Deep Navy Mobile Bottom Navigation Bar matching all 4 screenshots */}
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
                  setActiveTab(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`h-full min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                  isActive ? 'text-white bg-navy-900/50' : 'text-sky-200/80'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.4 : 1.75} />
                <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                  {lang === 'bn' ? item.labelBn : item.labelEn}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Non-blocking Toast feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium shadow-lg whitespace-nowrap animate-panel"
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

      {/* Privacy Policy Modal */}
      {showPrivacy && (
        <PrivacyPolicyModal lang={lang} onClose={() => setShowPrivacy(false)} />
      )}
    </div>
  );
}
