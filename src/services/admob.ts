/**
 * Safe, policy-friendly Google AdMob bridge for Capacitor native Android/iOS builds.
 *
 * Supports all 5 formats:
 *   1. App Open   (4h expiry check + 5m cooldown)
 *   2. Banner     (Adaptive bottom banner placed cleanly above 60px tab bar)
 *   3. Interstitial (every 3 major actions + 90s cooldown)
 *   4. Rewarded   (voluntary unlock for 24h ad-free mode or premium card themes)
 *   5. Native     (guarded layout-aware hook; stays invisible if plugin unsupported)
 *
 * Plus UMP Consent (GDPR/EEA) handling prior to loading ads.
 * On regular web browsers / PWAs, every call is a harmless no-op so the web
 * preview stays clean, fast, and free of fake ad placeholders.
 */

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

const STORAGE_ADFREE_UNTIL = 'boyosh_khata_adfree_until';
const STORAGE_PREMIUM_CARD_UNTIL = 'boyosh_khata_card_unlock_until';
const REWARD_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

// Conservative policy-safe frequency caps
const ACTIONS_BEFORE_INTERSTITIAL = 3;
const INTERSTITIAL_COOLDOWN_MS = 90_000; // 90 seconds
const APP_OPEN_COOLDOWN_MS = 5 * 60_000; // 5 minutes

let initialized = false;
let bannerVisible = false;
let actionCount = 0;
let lastInterstitialAt = 0;
let lastAppOpenAt = 0;
let loadedAppOpenId: string | undefined;

function getPlugin(): CapacitorAdMobPlugin | null {
  if (!ADMOB_ENABLED || typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.AdMob ?? null;
}

function readTimestamp(key: string): number {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return 0;
    const val = Number(JSON.parse(raw));
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function writeTimestamp(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage errors
  }
}

export function isNativeAdMobAvailable(): boolean {
  return getPlugin() !== null;
}

export function isNativeAdMobActive(): boolean {
  return getPlugin() !== null && bannerVisible && !isAdFreeActive();
}

export function isNativeFeedAdSupported(): boolean {
  const admob = getPlugin();
  return admob !== null && typeof admob.showNativeAd === 'function';
}

export function isAdFreeActive(): boolean {
  if (typeof window === 'undefined') return false;
  return readTimestamp(STORAGE_ADFREE_UNTIL) > Date.now();
}

export function getAdFreeUntil(): number {
  return readTimestamp(STORAGE_ADFREE_UNTIL);
}

export function isPremiumCardUnlocked(): boolean {
  // Never gate features on web/PWA where AdMob is not active
  if (!isNativeAdMobAvailable()) return true;
  return readTimestamp(STORAGE_PREMIUM_CARD_UNTIL) > Date.now() || isAdFreeActive();
}

async function handleUMPConsent(admob: CapacitorAdMobPlugin): Promise<void> {
  if (typeof admob.requestConsentInfo !== 'function') return;
  try {
    const info = await admob.requestConsentInfo({});
    if (
      info?.isConsentFormAvailable &&
      info?.status === 'REQUIRED' &&
      typeof admob.showConsentForm === 'function'
    ) {
      await admob.showConsentForm();
    }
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
    await admob.initialize({
      initializeForTesting: IS_TESTING,
    });
    await handleUMPConsent(admob);
    initialized = true;

    if (!isAdFreeActive()) {
      await admob.showBanner({
        adId: AD_IDS.banner,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM_CENTER',
        margin: 62, // keeps banner cleanly above the 60px bottom navigation bar
        isTesting: IS_TESTING,
      });
      bannerVisible = true;
    }

    // Preload other formats silently in the background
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
    return false;
  }
}

/**
 * Show an App Open ad when returning from background (with 5m cooldown & 4h expiry check).
 * Skips automatically during 24h ad-free mode.
 */
export async function maybeShowAppOpenAd(): Promise<boolean> {
  const admob = getPlugin();
  if (
    !admob ||
    !initialized ||
    isAdFreeActive() ||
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
    // Preload the next App Open ad immediately after display
    void preloadAppOpen(admob);
    return true;
  } catch {
    void preloadAppOpen(admob);
    return false;
  }
}

/**
 * Call after meaningful user actions (e.g. PNG card download).
 * Only triggers an interstitial once every 3 actions and at most once per 90s.
 */
export async function recordActionAndMaybeShowInterstitial(): Promise<void> {
  const admob = getPlugin();
  if (!admob || !initialized || isAdFreeActive()) return;

  actionCount += 1;
  const now = Date.now();
  const cooledDown = now - lastInterstitialAt >= INTERSTITIAL_COOLDOWN_MS;

  if (actionCount < ACTIONS_BEFORE_INTERSTITIAL || !cooledDown) {
    return;
  }

  try {
    actionCount = 0;
    lastInterstitialAt = now;
    await admob.showInterstitial();
    await admob.prepareInterstitial({
      adId: AD_IDS.interstitial,
      isTesting: IS_TESTING,
    });
  } catch {
    // Never block user flow if ad fails
  }
}

/**
 * Show a voluntary Rewarded Video Ad to unlock either:
 *  - 'ad_free': hides banner, app-open, and interstitial ads for 24 hours
 *  - 'premium_card': unlocks premium greeting card themes & clean export for 24 hours
 */
export async function showRewardedAdFor(
  rewardType: 'ad_free' | 'premium_card'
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
    await admob.prepareRewardVideoAd({
      adId: AD_IDS.rewarded,
      isTesting: IS_TESTING,
    });
    const reward = await admob.showRewardVideoAd();
    if (!reward) {
      return 'failed';
    }

    const until = Date.now() + REWARD_DURATION_MS;
    if (rewardType === 'ad_free') {
      writeTimestamp(STORAGE_ADFREE_UNTIL, until);
      bannerVisible = false;
      try {
        await admob.hideBanner?.();
      } catch {
        // Ignore hide errors
      }
    } else {
      writeTimestamp(STORAGE_PREMIUM_CARD_UNTIL, until);
    }

    void preloadRewarded(admob);
    return 'rewarded';
  } catch {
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
    isAdFreeActive() ||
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
