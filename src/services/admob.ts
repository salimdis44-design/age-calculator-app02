/**
 * Safe Google AdMob bridge for Capacitor native Android/iOS builds.
 *
 * On regular web browsers / PWAs, every function is a harmless no-op so the
 * web preview stays fast, clean, and error-free.
 *
 * Inside a Capacitor build with `@capacitor-community/admob` installed and
 * `VITE_ADMOB_ENABLED="true"`, this module initializes AdMob, displays a
 * safe adaptive banner above the bottom navigation bar, and applies
 * conservative frequency capping on interstitial ads.
 */

interface CapacitorAdMobPlugin {
  initialize: (options?: {
    initializeForTesting?: boolean;
    testingDevices?: string[];
  }) => Promise<void>;
  showBanner: (options: {
    adId: string;
    adSize?: string;
    position?: string;
    margin?: number;
    isTesting?: boolean;
  }) => Promise<void>;
  hideBanner?: () => Promise<void>;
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
  showRewardVideoAd?: () => Promise<unknown>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    AdMob?: CapacitorAdMobPlugin;
  };
}

// Official Google AdMob PUBLIC TEST Ad Unit IDs (Android)
const TEST_IDS = {
  banner: 'ca-app-pub-3940256099942544/9214589741',
  interstitial: 'ca-app-pub-3940256099942544/1033173712',
  rewarded: 'ca-app-pub-3940256099942544/5224354917',
};

const ADMOB_ENABLED = import.meta.env.VITE_ADMOB_ENABLED === 'true';
const IS_TESTING = import.meta.env.VITE_ADMOB_TESTING !== 'false';

const AD_IDS = {
  banner: import.meta.env.VITE_ADMOB_BANNER_ID || TEST_IDS.banner,
  interstitial:
    import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || TEST_IDS.interstitial,
  rewarded: import.meta.env.VITE_ADMOB_REWARDED_ID || TEST_IDS.rewarded,
};

// Conservative frequency capping so users are never spammed
const ACTIONS_BEFORE_INTERSTITIAL = 3;
const INTERSTITIAL_COOLDOWN_MS = 90_000;

let initialized = false;
let bannerVisible = false;
let actionCount = 0;
let lastInterstitialAt = 0;

function getPlugin(): CapacitorAdMobPlugin | null {
  if (!ADMOB_ENABLED || typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.AdMob ?? null;
}

export function isNativeAdMobActive(): boolean {
  return getPlugin() !== null && bannerVisible;
}

/**
 * Initialize AdMob and show a safe bottom adaptive banner sitting above the
 * 60px mobile bottom navigation bar (no accidental mis-taps).
 */
export async function initAdMob(): Promise<boolean> {
  const admob = getPlugin();
  if (!admob || initialized) return bannerVisible;

  try {
    await admob.initialize({
      initializeForTesting: IS_TESTING,
    });
    initialized = true;

    await admob.showBanner({
      adId: AD_IDS.banner,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: 62, // keeps banner cleanly above the 60px bottom tab bar
      isTesting: IS_TESTING,
    });
    bannerVisible = true;

    // Preload interstitial silently
    await admob.prepareInterstitial({
      adId: AD_IDS.interstitial,
      isTesting: IS_TESTING,
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Call after meaningful user actions (e.g. PNG card download).
 * Only triggers an interstitial once every 3 actions and at most once per 90s.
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
    await admob.showInterstitial();
    // Preload next one
    await admob.prepareInterstitial({
      adId: AD_IDS.interstitial,
      isTesting: IS_TESTING,
    });
  } catch {
    // Ignore ad load failures so user experience is never blocked
  }
}
