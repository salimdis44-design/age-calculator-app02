import { useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import { Lang } from '../types';
import { t } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';

interface SplashScreenProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  onFinish: () => void;
}

export function SplashScreen({
  lang,
  onChangeLang,
  onFinish,
}: SplashScreenProps) {
  const [exiting, setExiting] = useState(false);

  const handleStart = () => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(onFinish, 320);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(
        lang,
        'বয়স ক্যালকুলেটর স্বাগত স্ক্রিন',
        'Age Calculator welcome screen'
      )}
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-gradient-to-b from-[#0A3154] via-[#0D3E6A] to-[#082640] text-white select-none transition-all duration-300 ease-out overflow-hidden ${
        exiting
          ? 'opacity-0 scale-[1.03] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Ambient soft radial highlight */}
      <div
        aria-hidden="true"
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 sm:w-[26rem] sm:h-[26rem] rounded-full bg-sky-400/15 blur-3xl pointer-events-none splash-glow"
      />

      {/* Top Bar: Clean Professional Language Switcher */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-5 pt-6 sm:pt-8 flex items-center justify-end">
        <div
          role="group"
          aria-label={t(lang, 'ভাষা নির্বাচন করুন', 'Select language')}
          className="inline-flex items-center gap-1 p-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md shadow-sm"
        >
          <span
            aria-hidden="true"
            className="pl-2.5 pr-1 text-sky-200/85 inline-flex items-center"
          >
            <Globe className="w-4 h-4" />
          </span>
          {(
            [
              { code: 'bn', label: 'বাংলা' },
              { code: 'en', label: 'English' },
            ] as const
          ).map((option) => {
            const active = lang === option.code;
            return (
              <button
                key={option.code}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeLang(option.code)}
                className={`min-h-[36px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
                  active
                    ? 'splash-light-btn bg-white text-navy-900 shadow-sm'
                    : 'text-sky-100/85 hover:text-white'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Center Content: Animated Emblem + Headline + Start Button */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-md w-full my-auto">
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center splash-emblem">
          <svg
            viewBox="0 0 112 112"
            className="w-full h-full drop-shadow-xl"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Outer subtle ring */}
            <circle
              cx="56"
              cy="56"
              r="50"
              stroke="rgba(186, 230, 253, 0.22)"
              strokeWidth="2.5"
            />
            <circle
              cx="56"
              cy="56"
              r="50"
              stroke="#7DD3FC"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="314"
              strokeDashoffset="314"
              className="splash-ring"
              transform="rotate(-90 56 56)"
            />

            {/* Minimal Calendar Body */}
            <rect
              x="29"
              y="34"
              width="54"
              height="48"
              rx="10"
              fill="rgba(255,255,255,0.96)"
            />
            <path
              d="M29 44C29 38.4772 33.4772 34 39 34H73C78.5228 34 83 38.4772 83 44V49H29V44Z"
              fill="#145085"
            />
            {/* Binding pins */}
            <rect x="43" y="27" width="5" height="12" rx="2.5" fill="#7DD3FC" />
            <rect x="64" y="27" width="5" height="12" rx="2.5" fill="#7DD3FC" />

            {/* Crisp Clock Hands inside calendar */}
            <circle cx="56" cy="65" r="11" stroke="#0D3E6A" strokeWidth="2.5" />
            <path
              d="M56 59V65L60.5 67.5"
              stroke="#0D3E6A"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Title & Subtitle */}
        <h1 className="mt-7 text-3xl sm:text-4xl font-bold tracking-tight text-white splash-text">
          {t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-sky-100/85 splash-text-delay">
          {t(
            lang,
            'নিখুঁত বয়স, জন্মদিন ও জীবনের মাইলফলক',
            'Exact age, birthdays & life milestones'
          )}
        </p>

        {/* Primary Start Button */}
        <button
          type="button"
          onClick={handleStart}
          className="splash-light-btn mt-10 min-h-[52px] min-w-[208px] px-8 py-3.5 rounded-full bg-white text-navy-900 font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-lg hover:bg-sky-50 active:scale-[0.97] transition-all cursor-pointer splash-text-delay focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <span>{t(lang, 'শুরু করুন', 'Start')}</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </div>

      {/* Bottom balanced spacer with install button + subtle feature note */}
      <div className="relative z-10 w-full px-6 pb-7 sm:pb-8 flex flex-col items-center gap-3 text-center">
        <PWAInstallButton lang={lang} variant="splash" />
        <p className="text-xs text-sky-200/60">
          {t(
            lang,
            'ক্যালকুলেটর · আমার তারিখ · বিখ্যাত জন্মদিন · মজার তথ্য',
            'Calculator · My Dates · Famous Birthdays · Facts'
          )}
        </p>
      </div>
    </div>
  );
}
