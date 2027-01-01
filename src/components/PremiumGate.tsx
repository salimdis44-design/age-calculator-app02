import { useState } from 'react';
import { Crown, Lock, PlayCircle, Smartphone } from 'lucide-react';
import { Lang } from '../types';
import { t } from '../utils/i18n';
import {
  PremiumFeatureKey,
  isNativeAdMobAvailable,
  showRewardedAdFor,
} from '../services/admob';

interface PremiumGateProps {
  lang: Lang;
  featureKey: PremiumFeatureKey;
  titleBn: string;
  titleEn: string;
  titleHi?: string;
  titleEs?: string;
  descriptionBn: string;
  descriptionEn: string;
  descriptionHi?: string;
  descriptionEs?: string;
  compact?: boolean;
  onUnlocked?: () => void;
  children: React.ReactNode;
}

/**
 * Strict per-visit Rewarded-Ad gate for premium features.
 * No 24-hour unlock is saved — every time a user opens this feature,
 * they must complete a real Google AdMob Rewarded Video Ad inside the
 * native Android APK to access it.
 */
export function PremiumGate({
  lang,
  featureKey,
  titleBn,
  titleEn,
  titleHi,
  titleEs,
  descriptionBn,
  descriptionEn,
  descriptionHi,
  descriptionEs,
  compact = false,
  onUnlocked,
  children,
}: PremiumGateProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const nativeAvailable = isNativeAdMobAvailable();

  const handleWatchReward = async () => {
    if (busy) return;
    setFeedback(null);
    setBusy(true);
    try {
      const result = await showRewardedAdFor(featureKey);
      if (result === 'rewarded') {
        setUnlocked(true);
        onUnlocked?.();
      } else if (result === 'unavailable') {
        setFeedback(
          t(
            lang,
            'এই ফিচারটি আনলক করতে Android অ্যাপে ভিডিও অ্যাড লোড হওয়া প্রয়োজন।',
            'Rewarded video ads require the native Android app.'
          )
        );
      } else {
        setFeedback(
          t(
            lang,
            'পুরো ভিডিও দেখা হয়নি বা অ্যাড লোড হয়নি। খুলতে আবার ভিডিও দেখুন।',
            'Video not completed or unavailable. Watch the full ad to open.'
          )
        );
      }
    } finally {
      setBusy(false);
    }
  };

  if (unlocked) {
    return <>{children}</>;
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-amber-300/60 dark:border-amber-600/40 bg-white dark:bg-[#112233] shadow-sm text-center ${
        compact ? 'px-5 py-6' : 'px-6 py-9 sm:py-11'
      }`}
    >
      {/* Subtle champagne-gold ambient highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-40 rounded-full bg-amber-300/15 dark:bg-amber-400/10 blur-3xl"
      />

      <div className="relative z-10 max-w-md mx-auto flex flex-col items-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0A3154] to-[#145085] border border-amber-300/50 shadow-md flex items-center justify-center text-amber-300 mb-4">
          <Crown className="w-7 h-7" strokeWidth={2.2} />
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide text-amber-700 dark:text-amber-300 mb-1.5">
          <Lock className="w-3.5 h-3.5" />
          <span>{t(lang, 'প্রিমিয়াম ফিচার', 'Premium Feature')}</span>
        </div>

        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
          {t(lang, titleBn, titleEn, titleHi, titleEs)}
        </h3>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {t(lang, descriptionBn, descriptionEn, descriptionHi, descriptionEs)}
        </p>

        {nativeAvailable ? (
          <div className="mt-6 w-full max-w-xs">
            <button
              type="button"
              disabled={busy}
              onClick={handleWatchReward}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-gradient-to-r from-[#0A3154] to-[#145085] hover:brightness-110 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md transition active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              <PlayCircle className="w-4.5 h-4.5 text-amber-300 shrink-0" />
              <span>
                {busy
                  ? t(lang, 'ভিডিও লোড হচ্ছে...', 'Loading video...')
                  : t(
                      lang,
                      'ভিডিও দেখে ওপেন করুন',
                      'Watch Video to Open'
                    )}
              </span>
            </button>
          </div>
        ) : (
          <div className="mt-5 w-full max-w-sm rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/70 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5 text-left">
            <Smartphone className="w-4 h-4 text-navy-800 dark:text-sky-300 shrink-0 mt-0.5" />
            <span className="leading-relaxed">
              {t(
                lang,
                'এই প্রিমিয়াম ফিচারটি Android অ্যাপে Rewarded Video বিজ্ঞাপন দেখলে সাথে সাথে ওপেন হবে। ওয়েব ব্রাউজারে AdMob চলে না বলে এখানে কোনো ভুয়া বিজ্ঞাপন দেখানো হয়নি।',
                'This premium feature opens immediately after watching a real Rewarded Video Ad inside the Android app. No mock ads are shown in web browsers.'
              )}
            </span>
          </div>
        )}

        {feedback && (
          <p className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-300">
            {feedback}
          </p>
        )}
      </div>
    </div>
  );
}
