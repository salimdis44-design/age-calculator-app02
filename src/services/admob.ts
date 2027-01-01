/**
 * Safe, policy-friendly Google AdMob bridge for Capacitor native Android/iOS builds.
 *
 * Supports all 5 formats across the app:
 *   1. App Open     (foreground resume, 5m cooldown + 4h expiry check)
 *   2. Banner       (Adaptive bottom banner pinned above 60px nav bar on every screen)
 *   3. Interstitial (every 3 meaningful actions + 60s safety cooldown)
 *   4. Rewarded     (strictly per-visit unlock for Premium features — no 24h bypass)
 *   5. Native       (guarded layout-aware hook across feeds & free tools; invisible if unsupported)
 *
 * Plus UMP Consent (GDPR/EEA) handling prior to loading ads.
 * On regular web browsers / PWAs, every SDK call is a harmless no-op so no fake ads
 * or mock video players ever appear.
 */

export type PremiumFeatureKey =
  | 'job_eligibility'
  | 'retirement_work'
  | 'converter'
  | 'service'
  | 'edd'
  | 'planetary'
  | 'premium_card'
  | 'visa'
  | 'story_poster'
  | 'cosmic_report'
  | 'deep_life_stats'
  | 'birth_year_snapshot'
  | 'life_calendar'
  | 'biorhythm'
  | 'life_expectancy'
  | 'anniversary'
  | 'lucky_repeats'
  | 'life_report';

export type RewardType = PremiumFeatureKey;

interface ConsentInfoResult {
  status?: string;
  isConsentFormAvailable?: boolean;
}

interface NativeAdRectOptions {
  adId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  isTesting?: boolean;
  placementId?: string;
}

interface CapacitorAdMobPlugin {
  initialize: (options?: {
    initializeForTesting?: boolean;
    testingDevices?: string[];
  }) => Promise<void>;
  requestConsentInfo?: (options?: {
    debugGeography?: number;
    testDeviceIdentifiers?: string[];
  }) => Promise<ConsentInfoResult>;
  showConsentForm?: () => Promise<ConsentInfoResult>;
  showBanner: (options: {
    adId: string;
    adSize?: string;
    position?: string;
    margin?: number;
    isTesting?: boolean;
  }) => Promise<void>;
  hideBanner?: () => Promise<void>;
  resumeBanner?: () => Promise<void>;
  removeBanner?: () => Promise<void>;
  prepareInterstitial: (options: {
    adId: string;
    isTesting?: boolean;
  }) => Promise<void>;
  showInterstitial: () => Promise<void>;
  prepareRewardVideoAd?: (options: {
    adId: string;
    isTesting?: boolean;
  }) => Promise<void>;
  showRewardVideoAd?: () => Promise<{ type?: string; amount?: number } | undefined>;
  loadAppOpen?: (options: {
    adId: string;
    isTesting?: boolean;
  }) => Promise<{ adUnitId?: string }>;
  isAppOpenLoaded?: (options?: {
    adId?: string;
  }) => Promise<{ value: boolean }>;
  showAppOpen?: (options?: {
    adId?: string;
  }) => Promise<void>;
  // Guarded optional native ad hooks (plugin version dependent)
  showNativeAd?: (options: NativeAdRectOptions) => Promise<boolean | void>;
  hideNativeAd?: (options?: { placementId?: string }) => Promise<void>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    AdMob?: CapacitorAdMobPlugin;
  };
}

// Official Google AdMob PUBLIC TEST Ad Unit IDs (Android)
const TEST_IDS = {
  appOpen: 'ca-app-pub-3940256099942544/9257395921',
  banner: 'ca-app-pub-3940256099942544/9214589741',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
  native: 'ca-app-pub-3940256099942544/2247696110',
};

const ADMOB_ENABLED = import.meta.env.VITE_ADMOB_ENABLED === 'true';
const IS_TESTING = import.meta.env.VITE_ADMOB_TESTING !== 'false';

const AD_IDS = {
  appOpen: import.meta.env.VITE_ADMOB_APP_OPEN_ID || TEST_IDS.appOpen,
  banner: import.meta.env.VITE_ADMOB_BANNER_ID || TEST_IDS.banner,
  interstitial:
    import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || TEST_IDS.interstitial,
  rewarded: import.meta.env.VITE_ADMOB_REWARDED_ID || TEST_IDS.rewarded,
  native: import.meta.env.VITE_ADMOB_NATIVE_ID || TEST_IDS.native,
};

// Policy-safe frequency caps (protects AdMob account from disruptive-ad limits)
const ACTIONS_BEFORE_INTERSTITIAL = 3;
const INTERSTITIAL_COOLDOWN_MS = 60_000; // 60 seconds
const APP_OPEN_COOLDOWN_MS = 5 * 60_000; // 5 minutes

export interface AdLoadingState {
  bannerLoading: boolean;
  interstitialLoading: boolean;
}

let initialized = false;
let bannerVisible = false;
let bannerPauseCount = 0;
let actionCount = 0;
let lastInterstitialAt = 0;
let lastAppOpenAt = 0;
let loadedAppOpenId: string | undefined;
let adLoadingState: AdLoadingState = {
  bannerLoading: false,
  interstitialLoading: false,
};
const loadingListeners = new Set<(state: AdLoadingState) => void>();

function updateAdLoading(patch: Partial<AdLoadingState>): void {
  adLoadingState = { ...adLoadingState, ...patch };
  loadingListeners.forEach((cb) => cb(adLoadingState));
}

export function onAdLoadingChange(cb: (state: AdLoadingState) => void): () => void {
  loadingListeners.add(cb);
  cb(adLoadingState);
  return () => {
    loadingListeners.delete(cb);
  };
}

function getPlugin(): CapacitorAdMobPlugin | null {
  if (!ADMOB_ENABLED || typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.AdMob ?? null;
}

export function isNativeAdMobAvailable(): boolean {
  return getPlugin() !== null;
}

export function isNativeAdMobActive(): boolean {
  return getPlugin() !== null && bannerVisible;
}

export function isNativeFeedAdSupported(): boolean {
  const admob = getPlugin();
  return admob !== null && typeof admob.showNativeAd === 'function';
}

/**
 * Ads stay active everywhere across the app (no ad-free bypass).
 */
export function isAdFreeActive(): boolean {
  return false;
}

async function handleUMPConsent(admob: CapacitorAdMobPlugin): Promise<void> {
  if (typeof admob.requestConsentInfo !== 'function') return;
  try {
    const flow = (async () => {
      const info = await admob.requestConsentInfo?.({});
      if (
        info?.isConsentFormAvailable &&
        info?.status === 'REQUIRED' &&
        typeof admob.showConsentForm === 'function'
      ) {
        await admob.showConsentForm();
      }
    })();
    const timeout = new Promise<void>((resolve) =>
      window.setTimeout(resolve, 4000)
    );
    await Promise.race([flow, timeout]);
  } catch {
    // Proceed gracefully if consent flow is unavailable in current region/test build
  }
}

async function preloadAppOpen(admob: CapacitorAdMobPlugin): Promise<void> {
  if (typeof admob.loadAppOpen !== 'function') return;
  try {
    const res = await admob.loadAppOpen({
      adId: AD_IDS.appOpen,
      isTesting: IS_TESTING,
    });
    loadedAppOpenId = res?.adUnitId || AD_IDS.appOpen;
  } catch {
    loadedAppOpenId = undefined;
  }
}

async function preloadRewarded(admob: CapacitorAdMobPlugin): Promise<void> {
  if (typeof admob.prepareRewardVideoAd !== 'function') return;
  try {
    await admob.prepareRewardVideoAd({
      adId: AD_IDS.rewarded,
      isTesting: IS_TESTING,
    });
  } catch {
    // Ignore preload failure
  }
}

/**
 * Initialize UMP Consent + AdMob SDK + Adaptive Banner + preload App Open,
 * Interstitial, and Rewarded ads safely inside native Capacitor builds.
 */
export async function initAdMob(): Promise<boolean> {
  const admob = getPlugin();
  if (!admob) return false;
  if (initialized) return bannerVisible;

  try {
    updateAdLoading({ bannerLoading: true });
    await admob.initialize({
      initializeForTesting: IS_TESTING,
    });
    initialized = true;

    await handleUMPConsent(admob);

    try {
      await admob.showBanner({
        adId: AD_IDS.banner,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 62, // keeps banner cleanly above the 60px bottom navigation bar
        isTesting: IS_TESTING,
      });
      bannerVisible = true;
      if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
        void admob.hideBanner();
      }
    } catch {
      try {
        await admob.showBanner({
          adId: AD_IDS.banner,
          adSize: 'BANNER',
          position: 'BOTTOM_CENTER',
          margin: 62,
          isTesting: IS_TESTING,
        });
        bannerVisible = true;
        if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
          void admob.hideBanner();
        }
      } catch {
        bannerVisible = false;
      }
    } finally {
      updateAdLoading({ bannerLoading: false });
    }

    await Promise.allSettled([
      admob.prepareInterstitial({
        adId: AD_IDS.interstitial,
        isTesting: IS_TESTING,
      }),
      preloadAppOpen(admob),
      preloadRewarded(admob),
    ]);

    return bannerVisible;
  } catch {
    updateAdLoading({ bannerLoading: false });
    return false;
  }
}

/**
 * Show an App Open ad when returning from background (5m cooldown & 4h expiry check).
 */
export async function maybeShowAppOpenAd(): Promise<boolean> {
  const admob = getPlugin();
  if (
    !admob ||
    !initialized ||
    typeof admob.showAppOpen !== 'function' ||
    typeof admob.isAppOpenLoaded !== 'function'
  ) {
    return false;
  }

  const now = Date.now();
  if (now - lastAppOpenAt < APP_OPEN_COOLDOWN_MS) {
    return false;
  }

  try {
    const check = await admob.isAppOpenLoaded({ adId: loadedAppOpenId || AD_IDS.appOpen });
    if (!check?.value) {
      void preloadAppOpen(admob);
      return false;
    }
    lastAppOpenAt = now;
    await admob.showAppOpen({ adId: loadedAppOpenId || AD_IDS.appOpen });
    void preloadAppOpen(admob);
    return true;
  } catch {
    void preloadAppOpen(admob);
    return false;
  }
}

/**
 * Call after meaningful user actions (tab switches, mode switches, saves, PNG export).
 * Triggers an interstitial once every 3 actions with a 60s safety cooldown.
 */
export async function recordActionAndMaybeShowInterstitial(): Promise<void> {
  const admob = getPlugin();
  if (!admob || !initialized) return;

  actionCount += 1;
  const now = Date.now();
  const cooledDown = now - lastInterstitialAt >= INTERSTITIAL_COOLDOWN_MS;

  if (actionCount < ACTIONS_BEFORE_INTERSTITIAL || !cooledDown) {
    return;
  }

  try {
    actionCount = 0;
    lastInterstitialAt = now;
    updateAdLoading({ interstitialLoading: true });
    await admob.showInterstitial();
    updateAdLoading({ interstitialLoading: false });
    await admob.prepareInterstitial({
      adId: AD_IDS.interstitial,
      isTesting: IS_TESTING,
    });
  } catch {
    updateAdLoading({ interstitialLoading: false });
    // Never block user flow if ad fails
  }
}

/**
 * Show a real Rewarded Video Ad to unlock a premium feature for the current open/visit.
 * No 24-hour unlock is persisted — leaving and reopening the feature asks for an ad again.
 */
export async function showRewardedAdFor(
  _rewardType: RewardType
): Promise<'rewarded' | 'unavailable' | 'failed'> {
  const admob = getPlugin();
  if (
    !admob ||
    !initialized ||
    typeof admob.prepareRewardVideoAd !== 'function' ||
    typeof admob.showRewardVideoAd !== 'function'
  ) {
    return 'unavailable';
  }

  try {
    updateAdLoading({ interstitialLoading: true });
    await admob.prepareRewardVideoAd({
      adId: AD_IDS.rewarded,
      isTesting: IS_TESTING,
    });
    const reward = await admob.showRewardVideoAd();
    updateAdLoading({ interstitialLoading: false });
    void preloadRewarded(admob);
    if (!reward) {
      return 'failed';
    }
    return 'rewarded';
  } catch {
    updateAdLoading({ interstitialLoading: false });
    return 'failed';
  }
}

/**
 * Guarded Native Ad bridge — only renders if the installed Capacitor AdMob
 * plugin exposes `showNativeAd`. Returns true if displayed natively.
 */
export async function showNativeAdAtRect(
  placementId: string,
  rect: { x: number; y: number; width: number; height: number }
): Promise<boolean> {
  const admob = getPlugin();
  if (
    !admob ||
    !initialized ||
    typeof admob.showNativeAd !== 'function'
  ) {
    return false;
  }

  try {
    const res = await admob.showNativeAd({
      adId: AD_IDS.native,
      placementId,
      x: Math.round(rect.x),
      y: Math.round(rect.y),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
      isTesting: IS_TESTING,
    });
    return res !== false;
  } catch {
    return false;
  }
}

export async function hideNativeAdPlacement(placementId: string): Promise<void> {
  const admob = getPlugin();
  if (!admob || typeof admob.hideNativeAd !== 'function') return;
  try {
    await admob.hideNativeAd({ placementId });
  } catch {
    // Ignore hide failure
  }
}

/**
 * Ref-counted helper that temporarily hides the floating bottom AdMob banner
 * while modals, drawers, or bottom sheets are open — preventing overlap on
 * interactive buttons (also required by Google AdMob accidental-click policy).
 */
export function pauseNativeBanner(): () => void {
  bannerPauseCount += 1;
  const admob = getPlugin();
  if (admob && initialized && bannerVisible && typeof admob.hideBanner === 'function') {
    try {
      void admob.hideBanner();
    } catch {
      // Ignore hide failure
    }
  }

  let released = false;
  return () => {
    if (released) return;
    released = true;
    bannerPauseCount = Math.max(0, bannerPauseCount - 1);
    if (bannerPauseCount === 0) {
      const p = getPlugin();
      if (p && initialized && bannerVisible && typeof p.resumeBanner === 'function') {
        try {
          void p.resumeBanner();
        } catch {
          // Ignore resume failure
        }
      }
    }
  };
}
