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
 * Zero-clutter native ad mount point.
 * Completely invisible (`null`) on web/PWA, during 24h ad-free mode, or when
 * the installed native AdMob plugin does not expose native-feed rendering.
 */
export function NativeAdSlot({ placementId, height = 110 }: NativeAdSlotProps) {
  const supported = isNativeFeedAdSupported() && !isAdFreeActive();
  const containerRef = useRef<HTMLDivElement>(null);
  const [rendered, setRendered] = useState(false);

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
        if (active) setRendered(ok);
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

  if (!supported) return null;

  return (
    <div
      ref={containerRef}
      data-native-ad-slot={placementId}
      style={{ height: rendered ? height : 0 }}
      aria-hidden="true"
      className="w-full overflow-hidden rounded-2xl my-4 transition-all"
    />
  );
}
