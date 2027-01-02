import { useEffect, useRef, useState } from 'react';
import {
  NativeAdRect,
  NativeAdTemplateKind,
  getBannerHeightPx,
  isAdFreeActive,
  isNativeFeedAdSupported,
  loadNativeFeedSlot,
  onAdMobInitialized,
  onAdOverlaySuspendedChange,
  onBannerVisibilityChange,
  removeNativeFeedSlot,
  updateNativeFeedSlotPlacement,
} from '../services/admob';

interface NativeAdSlotProps {
  placementId: string;
  height?: number;
  template?: NativeAdTemplateKind;
}

function intersectRects(a: NativeAdRect, b: NativeAdRect): NativeAdRect | null {
  const left = Math.max(a.x, b.x);
  const top = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.width, b.x + b.width);
  const bottom = Math.min(a.y + a.height, b.y + b.height);
  if (right - left <= 1 || bottom - top <= 1) return null;
  return { x: left, y: top, width: right - left, height: bottom - top };
}

function findScrollContainer(el: HTMLElement): HTMLElement | null {
  let node = el.parentElement;
  while (node && node !== document.body && node !== document.documentElement) {
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (overflowY === 'auto' || overflowY === 'scroll') {
      return node;
    }
    node = node.parentElement;
  }
  return null;
}

function computeClippedPlacement(el: HTMLElement): {
  visible: boolean;
  rect?: NativeAdRect;
  clipRect?: NativeAdRect;
} {
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) {
    return { visible: false };
  }

  const slotRect: NativeAdRect = {
    x: r.left,
    y: r.top,
    width: r.width,
    height: r.height,
  };

  // Keep native ad strictly clear of sticky header and bottom nav + banner
  const header = document.querySelector('header');
  const headerBottom = header
    ? Math.max(0, header.getBoundingClientRect().bottom)
    : 0;

  let bottomLimit = window.innerHeight;
  const mobileNav = document.querySelector('nav.fixed.bottom-0');
  if (mobileNav) {
    const navRect = mobileNav.getBoundingClientRect();
    if (navRect.height > 0 && navRect.top < bottomLimit) {
      bottomLimit = navRect.top;
    }
  }
  const bannerHeight = getBannerHeightPx();
  if (bannerHeight > 0) {
    bottomLimit = Math.min(bottomLimit, window.innerHeight - bannerHeight - (mobileNav && window.getComputedStyle(mobileNav).display !== 'none' ? 62 : 0));
  }

  let clip: NativeAdRect | null = {
    x: 0,
    y: headerBottom,
    width: window.innerWidth,
    height: Math.max(0, bottomLimit - headerBottom),
  };

  // Clip inside modal/drawer scroll container if present
  const scrollParent = findScrollContainer(el);
  if (scrollParent && clip) {
    const sr = scrollParent.getBoundingClientRect();
    clip = intersectRects(clip, {
      x: sr.left,
      y: sr.top,
      width: sr.width,
      height: sr.height,
    });
  }

  if (!clip) return { visible: false };

  const visibleIntersection = intersectRects(slotRect, clip);
  if (!visibleIntersection) return { visible: false };

  return {
    visible: true,
    rect: slotRect,
    clipRect: clip,
  };
}

/**
 * Real Google AdMob Native Ad slot wired to `@capacitor-community/admob@8.5.1`
 * (`NativeAdFeed` low-level bridge).
 * Completely invisible (`null`) on web/PWA or when the native plugin is unavailable.
 */
export function NativeAdSlot({
  placementId,
  height = 110,
  template,
}: NativeAdSlotProps) {
  const supported = isNativeFeedAdSupported() && !isAdFreeActive();
  const preferredTemplate: NativeAdTemplateKind =
    template ?? (placementId.startsWith('drawer_') ? 'small' : 'medium');

  const containerRef = useRef<HTMLDivElement>(null);
  const [activeTemplate, setActiveTemplate] = useState<NativeAdTemplateKind>(preferredTemplate);
  const [status, setStatus] = useState<'loading' | 'rendered' | 'hidden'>('loading');
  const [sdkReady, setSdkReady] = useState(false);

  // Android NativeAdExecutor minimum heights: small >= 120dp, medium >= 300dp
  const minHeight = activeTemplate === 'small' ? 128 : 308;
  const effectiveHeight = Math.max(height, minHeight);

  useEffect(() => {
    if (!supported) return;
    return onAdMobInitialized(setSdkReady);
  }, [supported]);

  useEffect(() => {
    if (!supported || !sdkReady) return;
    let active = true;
    let rafId = 0;

    const sendPlacement = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el || !active) return;
      const placement = computeClippedPlacement(el);
      updateNativeFeedSlotPlacement(placementId, placement);
    };

    const scheduleSync = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(sendPlacement);
    };

    void loadNativeFeedSlot(placementId, preferredTemplate).then((loadedTemplate) => {
      if (!active) return;
      if (loadedTemplate) {
        setActiveTemplate(loadedTemplate);
        setStatus('rendered');
        // Allow React one frame to update container height before sending coordinates
        window.requestAnimationFrame(scheduleSync);
      } else {
        setStatus('hidden');
      }
    });

    window.addEventListener('resize', scheduleSync);
    window.addEventListener('scroll', scheduleSync, { capture: true, passive: true });
    const unsubBanner = onBannerVisibilityChange(() => scheduleSync());
    const unsubOverlay = onAdOverlaySuspendedChange(() => scheduleSync());

    return () => {
      active = false;
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', scheduleSync);
      window.removeEventListener('scroll', scheduleSync, { capture: true });
      unsubBanner();
      unsubOverlay();
      void removeNativeFeedSlot(placementId);
    };
  }, [placementId, preferredTemplate, sdkReady, supported]);

  if (!supported || status === 'hidden') return null;

  return (
    <div
      ref={containerRef}
      data-native-ad-slot={placementId}
      style={{ height: effectiveHeight, minHeight }}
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
