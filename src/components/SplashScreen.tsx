import { useEffect, useState } from 'react';
import { ArrowRight, Globe } from 'lucide-react';
import { Lang } from '../types';
import { t, toLocalDigits } from '../utils/i18n';
import { PWAInstallButton } from './PWAInstallButton';
import appLogo from '../assets/images/app-logo.png';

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
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1500;
    let frame = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));
      if (ratio < 1) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const isReady = progress >= 100;

  const statusText =
    progress < 42
      ? t(lang, 'টাইমলাইন সাজানো হচ্ছে...', 'Preparing your timeline...')
      : progress < 86
      ? t(lang, 'ক্যালেন্ডার ও টুলস লোড হচ্ছে...', 'Loading calendars & tools...')
      : t(lang, 'সবকিছু প্রস্তুত!', 'Ready to go!');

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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-between bg-gradient-to-b from-[#132B7E] via-[#0A1D56] to-[#040C26] text-white select-none transition-all duration-300 ease-out overflow-hidden ${
        exiting
          ? 'opacity-0 scale-[1.04] pointer-events-none'
          : 'opacity-100 scale-100'
      }`}
    >
      {/* Layered drifting ambient aurora glows */}
      <div
        aria-hidden="true"
        className="absolute top-[28%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[26rem] h-[26rem] sm:w-[32rem] sm:h-[32rem] rounded-full bg-sky-400/20 blur-3xl pointer-events-none splash-glow"
      />
      <div
        aria-hidden="true"
        className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-amber-400/20 blur-3xl pointer-events-none splash-glow-alt"
      />

      {/* Top Bar: Clean Language Switcher */}
      <div className="relative z-10 w-full max-w-5xl mx-auto px-5 pt-6 sm:pt-8 flex items-center justify-end">
        <div
          role="group"
          aria-label={t(lang, 'ভাষা নির্বাচন করুন', 'Select language')}
          className="inline-flex items-center gap-1 p-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md shadow-sm"
        >
          <span
            aria-hidden="true"
            className="pl-2.5 pr-1 text-sky-200/90 inline-flex items-center"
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

      {/* Centerpiece: Floating Hourglass Logo with Dual Orbital Rings + Live Progress */}
      <div className="relative z-10 flex flex-col items-center px-6 text-center max-w-md w-full my-auto">
        <div className="relative w-40 h-40 sm:w-44 sm:h-44 flex items-center justify-center splash-emblem">
          <svg
            viewBox="0 0 160 160"
            className="absolute inset-0 w-full h-full pointer-events-none"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="splashArcGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="55%" stopColor="#FDE68A" />
                <stop offset="100%" stopColor="#F59E0B" />
              </linearGradient>
            </defs>

            {/* Outer counter-rotating dotted orbital halo */}
            <circle
              cx="80"
              cy="80"
              r="76"
              stroke="rgba(186,230,253,0.22)"
              strokeWidth="1.5"
              strokeDasharray="3 9"
              className="splash-orbit-cw"
            />
            {/* Inner soft champagne orbital arc */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="rgba(253,230,138,0.28)"
              strokeWidth="1.5"
              strokeDasharray="65 160"
              strokeLinecap="round"
              className="splash-orbit-ccw"
            />
            {/* Primary animated loading progress ring */}
            <circle
              cx="80"
              cy="80"
              r="70"
              stroke="url(#splashArcGrad)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="440"
              strokeDashoffset="440"
              className="splash-ring"
              transform="rotate(-90 80 80)"
            />
          </svg>

          <div className="relative rounded-[28px] overflow-hidden shadow-[0_20px_50px_rgba(3,10,38,0.75)] ring-1 ring-white/25 splash-float">
            <img
              src={appLogo}
              alt={t(lang, 'বয়স ক্যালকুলেটর লোগো', 'Age Calculator logo')}
              className="w-[108px] h-[108px] sm:w-[118px] sm:h-[118px] object-cover block"
            />
            {/* Sweeping glossy light sheen */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent splash-sheen"
            />
          </div>
        </div>

        {/* Title & Subtitle */}
        <h1 className="mt-6 text-3xl sm:text-4xl font-bold tracking-tight text-white splash-text drop-shadow-sm">
          {t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}
        </h1>
        <p className="mt-2 text-sm sm:text-base text-sky-100/85 splash-text-delay">
          {t(
            lang,
            'নিখুঁত বয়স, জন্মদিন ও জীবনের মাইলফলক',
            'Exact age, birthdays & life milestones'
          )}
        </p>

        {/* Sleek Animated Progress Bar */}
        <div className="mt-7 w-full max-w-[240px] splash-text-delay">
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-medium text-sky-100/80 mb-2 tabular-nums">
            <span className="truncate">{statusText}</span>
            <span className="text-amber-200 font-semibold shrink-0 ml-2">
              {toLocalDigits(progress, lang)}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-amber-400 transition-[width] duration-75 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Primary Action Button */}
        <button
          type="button"
          onClick={handleStart}
          className={`splash-light-btn mt-7 min-h-[50px] min-w-[210px] px-8 py-3 rounded-full bg-white text-navy-900 font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-[0_12px_30px_rgba(0,0,0,0.3)] hover:bg-sky-50 active:scale-[0.97] transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
            isReady ? 'opacity-100 translate-y-0 scale-100' : 'opacity-90 translate-y-0.5 scale-[0.98]'
          }`}
        >
          <span>{t(lang, 'শুরু করুন', 'Start')}</span>
          <ArrowRight className="w-5 h-5" strokeWidth={2.5} />
        </button>
      </div>

      {/* Bottom balanced spacer */}
      <div className="relative z-10 w-full px-6 pb-7 sm:pb-8 flex flex-col items-center gap-3 text-center">
        <PWAInstallButton lang={lang} variant="splash" />
        <p className="text-xs text-sky-200/65">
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
