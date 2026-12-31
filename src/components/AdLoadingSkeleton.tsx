import { useEffect, useState } from 'react';
import { Lang } from '../types';
import { t } from '../utils/i18n';
import { AdLoadingState, onAdLoadingChange } from '../services/admob';

interface AdLoadingSkeletonsProps {
  lang: Lang;
}

/**
 * Real-state pulse & shimmer loading skeletons for native AdMob ads.
 * Only appear momentarily while an actual native Banner, Interstitial, or
 * Rewarded ad is loading inside the Android/iOS APK. Never renders fake ads
 * or empty boxes on web browsers / PWAs.
 */
export function AdLoadingSkeletons({ lang }: AdLoadingSkeletonsProps) {
  const [state, setState] = useState<AdLoadingState>({
    bannerLoading: false,
    interstitialLoading: false,
  });

  useEffect(() => {
    return onAdLoadingChange(setState);
  }, []);

  if (!state.bannerLoading && !state.interstitialLoading) return null;

  return (
    <>
      {/* Smooth Banner Loading Shimmer Bar (sits cleanly above 60px mobile nav bar) */}
      {state.bannerLoading && (
        <div
          aria-hidden="true"
          className="fixed bottom-[62px] left-1/2 -translate-x-1/2 z-30 w-[calc(100%-16px)] max-w-[468px] h-[52px] rounded-xl bg-white/95 dark:bg-[#122336]/95 border border-slate-200/80 dark:border-slate-700/60 shadow-sm px-3.5 flex items-center gap-3 ad-shimmer-card pointer-events-none"
        >
          <div className="w-8 h-8 rounded-lg bg-slate-200/90 dark:bg-slate-700/70 shrink-0 ad-pulse-bar" />
          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="h-2.5 w-3/5 rounded-full bg-slate-200/90 dark:bg-slate-700/70 ad-pulse-bar" />
            <div className="h-2 w-2/5 rounded-full bg-slate-200/70 dark:bg-slate-700/50 ad-pulse-bar" />
          </div>
          <div className="w-14 h-6 rounded-md bg-slate-200/90 dark:bg-slate-700/70 shrink-0 ad-pulse-bar" />
        </div>
      )}

      {/* Smooth Interstitial / Rewarded Loading Card Overlay */}
      {state.interstitialLoading && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[90] bg-slate-950/45 backdrop-blur-[2px] flex items-center justify-center p-5"
        >
          <div className="w-full max-w-xs rounded-2xl bg-white dark:bg-[#122336] border border-slate-200/80 dark:border-slate-700/70 shadow-2xl p-5 ad-shimmer-card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-slate-200/90 dark:bg-slate-700/70 ad-pulse-bar shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-3/4 rounded-full bg-slate-200/90 dark:bg-slate-700/70 ad-pulse-bar" />
                <div className="h-2.5 w-1/2 rounded-full bg-slate-200/70 dark:bg-slate-700/50 ad-pulse-bar" />
              </div>
            </div>
            <div className="h-24 w-full rounded-xl bg-slate-100 dark:bg-slate-800/80 ad-pulse-bar mb-3.5" />
            <div className="h-2.5 w-2/3 mx-auto rounded-full bg-slate-200/80 dark:bg-slate-700/60 ad-pulse-bar mb-2" />
            <p className="text-center text-xs font-medium text-slate-600 dark:text-slate-300 mt-2">
              {t(lang, 'বিজ্ঞাপন লোড হচ্ছে...', 'Loading ad...')}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
