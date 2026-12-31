import { useEffect, useRef, useState } from 'react';
import {
  hideNativeAdPlacement,
  isAdFreeActive,
  isNativeFeedAdSupported,
  showNativeAdAtRect,
} from '../services/admob';

interface NativeAdSlotProps {
  placementId: string;
  height?: number;
}

/**
 * Zero-clutter native ad mount point with smooth shimmer/pulse loading state.
 * Completely invisible (`null`) on web/PWA or when the installed native AdMob
 * plugin does not expose native-feed rendering.
 */
export function NativeAdSlot({ placementId, height = 110 }: NativeAdSlotProps) {
  const supported = isNativeFeedAdSupported() && !isAdFreeActive();
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'loading' | 'rendered' | 'hidden'>('loading');

  useEffect(() => {
    if (!supported) return;
    const el = containerRef.current;
    if (!el) return;

    let active = true;
    const syncPosition = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      void showNativeAdAtRect(placementId, {
        x: rect.left,
        y: rect.top,
        width: rect.width,
        height: rect.height,
      }).then((ok) => {
        if (active) setStatus(ok ? 'rendered' : 'hidden');
      });
    };

    const raf = window.requestAnimationFrame(syncPosition);
    window.addEventListener('resize', syncPosition);
    window.addEventListener('scroll', syncPosition, { passive: true });

    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', syncPosition);
      window.removeEventListener('scroll', syncPosition);
      void hideNativeAdPlacement(placementId);
    };
  }, [placementId, supported]);

  if (!supported || status === 'hidden') return null;

  return (
    <div
      ref={containerRef}
      data-native-ad-slot={placementId}
      style={{ height }}
      aria-hidden="true"
      className={`w-full overflow-hidden rounded-2xl my-4 transition-all ${
        status === 'loading'
          ? 'bg-white dark:bg-[#122336] border border-slate-200/80 dark:border-slate-700/60 p-4 flex items-center gap-3.5 ad-shimmer-card'
          : ''
      }`}
    >
      {status === 'loading' && (
        <>
          <div className="w-12 h-12 rounded-xl bg-slate-200/90 dark:bg-slate-700/70 shrink-0 ad-pulse-bar" />
          <div className="flex-1 space-y-2 min-w-0">
            <div className="h-3 w-3/5 rounded-full bg-slate-200/90 dark:bg-slate-700/70 ad-pulse-bar" />
            <div className="h-2.5 w-4/5 rounded-full bg-slate-200/70 dark:bg-slate-700/50 ad-pulse-bar" />
            <div className="h-2 w-1/3 rounded-full bg-slate-200/60 dark:bg-slate-700/40 ad-pulse-bar" />
          </div>
          <div className="w-16 h-8 rounded-lg bg-slate-200/90 dark:bg-slate-700/70 shrink-0 ad-pulse-bar" />
        </>
      )}
    </div>
  );
}
