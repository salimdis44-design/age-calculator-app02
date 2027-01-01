/**
 * Safe, policy-friendly Google AdMob bridge for Capacitor native Android/iOS builds.
 *
 * Supports all formats cleanly:
 *   1. App Open     (foreground resume via native App state + visibilitychange, 60s cooldown, 4h expiry)
 *   2. Banner       (Adaptive bottom banner pinned above the 60px mobile nav bar, live height sync)
 *   3. Interstitial (every 3 meaningful actions + 45s safety cooldown, auto-preload & retry)
 *   4. Rewarded     (strictly per-visit unlock for Premium features, instant preloaded play + event verification)
 *   5. Native       (guarded layout-aware hook; stays safely hidden when plugin lacks showNativeAd)
 *
 * Plus UMP Consent (GDPR/EEA) handling and full lifecycle event listeners from
 * `@capacitor-community/admob@8`. On regular web browsers / PWAs, every SDK call is
 * a harmless no-op so no fake ads or mock video players ever appear.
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

interface PluginListenerHandle {
  remove: () => Promise<void> | void;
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
  }) => Promise<{ adUnitId?: string }>;
  isAppOpenLoaded?: (options?: {
    adId?: string;
  }) => Promise<{ value: boolean }>;
  showAppOpen?: (options?: {
    adId?: string;
  }) => Promise<void>;
  addListener?: (
    eventName: string,
    listenerFunc: (data: unknown) => void
  ) => Promise<PluginListenerHandle> | PluginListenerHandle;
  // Guarded optional native ad hooks (plugin version dependent — not present in v7/v8)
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

// When IS_TESTING is true, ALWAYS use Google's official test ad unit IDs so
// unapproved/new real IDs can never cause No-Fill errors or invalid-traffic flags.
const AD_IDS = {
  appOpen: IS_TESTING
    ? TEST_IDS.appOpen
    : import.meta.env.VITE_ADMOB_APP_OPEN_ID || TEST_IDS.appOpen,
  banner: IS_TESTING
    ? TEST_IDS.banner
    : import.meta.env.VITE_ADMOB_BANNER_ID || TEST_IDS.banner,
  interstitial: IS_TESTING
    ? TEST_IDS.interstitial
    : import.meta.env.VITE_ADMOB_INTERSTITIAL_ID || TEST_IDS.interstitial,
  rewarded: IS_TESTING
    ? TEST_IDS.rewarded
    : import.meta.env.VITE_ADMOB_REWARDED_ID || TEST_IDS.rewarded,
  native: IS_TESTING
    ? TEST_IDS.native
    : import.meta.env.VITE_ADMOB_NATIVE_ID || TEST_IDS.native,
};

// Policy-safe frequency caps
const ACTIONS_BEFORE_INTERSTITIAL = 3;
const INTERSTITIAL_COOLDOWN_MS = 45_000; // 45 seconds between interstitials
const APP_OPEN_COOLDOWN_MS = 60_000; // 60 seconds between App Open ads
const APP_OPEN_EXPIRY_MS = 4 * 60 * 60_000; // 4 hours (Google AdMob expiry rule)
const FULLSCREEN_GRACE_MS = 25_000; // never show App Open right after closing Interstitial/Rewarded
const MIN_BACKGROUND_MS = 1_000; // ignore sub-second flickers
const RETRY_DELAYS_MS = [3_000, 8_000, 20_000];
const LOADING_SAFETY_TIMEOUT_MS = 10_000;
const BANNER_MARGIN_PX = 62; // sits cleanly above the 60px mobile bottom navigation bar

export interface AdLoadingState {
  bannerLoading: boolean;
  interstitialLoading: boolean;
}

let initialized = false;
let initPromise: Promise<boolean> | null = null;
let listenersAttached = false;
let bannerVisible = false;
let bannerHeightPx = 0;
let bannerPauseCount = 0;
let bannerRetryCount = 0;
let bannerRetryTimer: number | null = null;
let actionCount = 0;
let lastInterstitialAt = 0;
let lastAppOpenAt = 0;
let lastFullscreenAdClosedAt = 0;
let wentBackgroundAt = 0;
let fullscreenAdShowing = false;
let loadedAppOpenId: string | undefined;
let appOpenLoadedAt = 0;
let interstitialReady = false;
let interstitialPreparing: Promise<boolean> | null = null;
let interstitialRetryCount = 0;
let interstitialRetryTimer: number | null = null;
let rewardedReady = false;
let rewardedPreparing: Promise<boolean> | null = null;
let rewardedRetryCount = 0;
let rewardedRetryTimer: number | null = null;
let appOpenPreparing: Promise<boolean> | null = null;
let appOpenRetryCount = 0;
let appOpenRetryTimer: number | null = null;
let loadingSafetyTimer: number | null = null;

let adLoadingState: AdLoadingState = {
  bannerLoading: false,
  interstitialLoading: false,
};
const loadingListeners = new Set<(state: AdLoadingState) => void>();
const bannerListeners = new Set<(visible: boolean) => void>();

function applyBannerCssVar(visible: boolean, height: number): void {
  if (typeof document === 'undefined') return;
  const effective = visible ? Math.max(50, Math.min(120, Math.round(height || 64))) : 0;
  document.documentElement.style.setProperty('--ad-banner-height', `${effective}px`);
}

function setBannerVisibility(visible: boolean, height?: number): void {
  if (typeof height === 'number' && height > 0) {
    bannerHeightPx = height;
  } else if (visible && bannerHeightPx <= 0) {
    bannerHeightPx = 64;
  }
  const changed = bannerVisible !== visible;
  bannerVisible = visible;
  applyBannerCssVar(visible, bannerHeightPx);
  if (changed) {
    bannerListeners.forEach((cb) => cb(visible));
  }
}

export function onBannerVisibilityChange(cb: (visible: boolean) => void): () => void {
  bannerListeners.add(cb);
  cb(bannerVisible);
  return () => {
    bannerListeners.delete(cb);
  };
}

function updateAdLoading(patch: Partial<AdLoadingState>): void {
  adLoadingState = { ...adLoadingState, ...patch };
  if (loadingSafetyTimer !== null) {
    window.clearTimeout(loadingSafetyTimer);
    loadingSafetyTimer = null;
  }
  if (adLoadingState.interstitialLoading && typeof window !== 'undefined') {
    loadingSafetyTimer = window.setTimeout(() => {
      loadingSafetyTimer = null;
      adLoadingState = { ...adLoadingState, interstitialLoading: false };
      loadingListeners.forEach((cb) => cb(adLoadingState));
    }, LOADING_SAFETY_TIMEOUT_MS);
  }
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

/**
 * Mark that the app transitioned into the background so returning to foreground
 * triggers App Open cleanly while ignoring sub-second focus flickers.
 */
export function markAppBackgrounded(): void {
  wentBackgroundAt = Date.now();
}

function scheduleRetry(
  kind: 'banner' | 'interstitial' | 'rewarded' | 'appOpen',
  admob: CapacitorAdMobPlugin
): void {
  if (typeof window === 'undefined') return;
  if (kind === 'banner') {
    if (bannerRetryTimer !== null || bannerRetryCount >= RETRY_DELAYS_MS.length) return;
    const delay = RETRY_DELAYS_MS[bannerRetryCount++];
    bannerRetryTimer = window.setTimeout(() => {
      bannerRetryTimer = null;
      void showAdaptiveBanner(admob);
    }, delay);
  } else if (kind === 'interstitial') {
    if (interstitialRetryTimer !== null || interstitialRetryCount >= RETRY_DELAYS_MS.length) return;
    const delay = RETRY_DELAYS_MS[interstitialRetryCount++];
    interstitialRetryTimer = window.setTimeout(() => {
      interstitialRetryTimer = null;
      void preloadInterstitial(admob);
    }, delay);
  } else if (kind === 'rewarded') {
    if (rewardedRetryTimer !== null || rewardedRetryCount >= RETRY_DELAYS_MS.length) return;
    const delay = RETRY_DELAYS_MS[rewardedRetryCount++];
    rewardedRetryTimer = window.setTimeout(() => {
      rewardedRetryTimer = null;
      void preloadRewarded(admob);
    }, delay);
  } else {
    if (appOpenRetryTimer !== null || appOpenRetryCount >= RETRY_DELAYS_MS.length) return;
    const delay = RETRY_DELAYS_MS[appOpenRetryCount++];
    appOpenRetryTimer = window.setTimeout(() => {
      appOpenRetryTimer = null;
      void preloadAppOpen(admob);
    }, delay);
  }
}

function attachGlobalListeners(admob: CapacitorAdMobPlugin): void {
  if (listenersAttached || typeof admob.addListener !== 'function') return;
  listenersAttached = true;

  const listen = (event: string, cb: (data: unknown) => void) => {
    try {
      void admob.addListener?.(event, cb);
    } catch {
      // Ignore unsupported event names safely
    }
  };

  // Banner lifecycle (exact strings from @capacitor-community/admob)
  listen('bannerAdLoaded', () => {
    bannerRetryCount = 0;
    setBannerVisibility(true);
    updateAdLoading({ bannerLoading: false });
    if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
      void admob.hideBanner();
    }
  });
  listen('bannerAdSizeChanged', (data) => {
    const h = (data as { height?: number } | null)?.height;
    if (typeof h === 'number' && h > 0) {
      setBannerVisibility(true, h);
    }
  });
  listen('bannerAdFailedToLoad', () => {
    updateAdLoading({ bannerLoading: false });
    if (!bannerVisible) {
      scheduleRetry('banner', admob);
    }
  });

  // Interstitial lifecycle
  listen('interstitialAdLoaded', () => {
    interstitialReady = true;
    interstitialRetryCount = 0;
  });
  listen('interstitialAdFailedToLoad', () => {
    interstitialReady = false;
    scheduleRetry('interstitial', admob);
  });
  listen('interstitialAdDismissed', () => {
    interstitialReady = false;
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    updateAdLoading({ interstitialLoading: false });
    void preloadInterstitial(admob);
  });
  listen('interstitialAdFailedToShow', () => {
    interstitialReady = false;
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    updateAdLoading({ interstitialLoading: false });
    scheduleRetry('interstitial', admob);
  });

  // Rewarded lifecycle
  listen('onRewardedVideoAdLoaded', () => {
    rewardedReady = true;
    rewardedRetryCount = 0;
  });
  listen('onRewardedVideoAdFailedToLoad', () => {
    rewardedReady = false;
    scheduleRetry('rewarded', admob);
  });
  listen('onRewardedVideoAdDismissed', () => {
    rewardedReady = false;
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    updateAdLoading({ interstitialLoading: false });
    void preloadRewarded(admob);
  });
  listen('onRewardedVideoAdFailedToShow', () => {
    rewardedReady = false;
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    updateAdLoading({ interstitialLoading: false });
    scheduleRetry('rewarded', admob);
  });

  // App Open lifecycle (@capacitor-community/admob v8)
  listen('appOpenAdLoaded', (data) => {
    const unitId = (data as { adUnitId?: string } | null)?.adUnitId;
    loadedAppOpenId = unitId || AD_IDS.appOpen;
    appOpenLoadedAt = Date.now();
    appOpenRetryCount = 0;
  });
  listen('appOpenAdFailedToLoad', () => {
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    scheduleRetry('appOpen', admob);
  });
  listen('appOpenAdClosed', () => {
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    void preloadAppOpen(admob);
  });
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

async function showAdaptiveBanner(admob: CapacitorAdMobPlugin): Promise<boolean> {
  try {
    updateAdLoading({ bannerLoading: true });
    await admob.showBanner({
      adId: AD_IDS.banner,
      adSize: 'ADAPTIVE_BANNER',
      position: 'BOTTOM_CENTER',
      margin: BANNER_MARGIN_PX,
      isTesting: IS_TESTING,
    });
    bannerRetryCount = 0;
    setBannerVisibility(true);
    if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
      void admob.hideBanner();
    }
    return true;
  } catch {
    try {
      await admob.showBanner({
        adId: AD_IDS.banner,
        adSize: 'BANNER',
        position: 'BOTTOM_CENTER',
        margin: BANNER_MARGIN_PX,
        isTesting: IS_TESTING,
      });
      bannerRetryCount = 0;
      setBannerVisibility(true, 56);
      if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
        void admob.hideBanner();
      }
      return true;
    } catch {
      setBannerVisibility(false);
      scheduleRetry('banner', admob);
      return false;
    }
  } finally {
    updateAdLoading({ bannerLoading: false });
  }
}

function preloadAppOpen(admob: CapacitorAdMobPlugin): Promise<boolean> {
  if (typeof admob.loadAppOpen !== 'function') return Promise.resolve(false);
  if (appOpenPreparing) return appOpenPreparing;

  appOpenPreparing = (async () => {
    try {
      const res = await admob.loadAppOpen!({
        adId: AD_IDS.appOpen,
      });
      loadedAppOpenId = res?.adUnitId || AD_IDS.appOpen;
      appOpenLoadedAt = Date.now();
      appOpenRetryCount = 0;
      return true;
    } catch {
      loadedAppOpenId = undefined;
      appOpenLoadedAt = 0;
      scheduleRetry('appOpen', admob);
      return false;
    } finally {
      appOpenPreparing = null;
    }
  })();

  return appOpenPreparing;
}

function preloadInterstitial(admob: CapacitorAdMobPlugin): Promise<boolean> {
  if (typeof admob.prepareInterstitial !== 'function') return Promise.resolve(false);
  if (interstitialPreparing) return interstitialPreparing;

  interstitialPreparing = (async () => {
    try {
      await admob.prepareInterstitial({
        adId: AD_IDS.interstitial,
        isTesting: IS_TESTING,
      });
      interstitialReady = true;
      interstitialRetryCount = 0;
      return true;
    } catch {
      interstitialReady = false;
      scheduleRetry('interstitial', admob);
      return false;
    } finally {
      interstitialPreparing = null;
    }
  })();

  return interstitialPreparing;
}

function preloadRewarded(admob: CapacitorAdMobPlugin): Promise<boolean> {
  if (typeof admob.prepareRewardVideoAd !== 'function') return Promise.resolve(false);
  if (rewardedPreparing) return rewardedPreparing;

  rewardedPreparing = (async () => {
    try {
      await admob.prepareRewardVideoAd!({
        adId: AD_IDS.rewarded,
        isTesting: IS_TESTING,
      });
      rewardedReady = true;
      rewardedRetryCount = 0;
      return true;
    } catch {
      rewardedReady = false;
      scheduleRetry('rewarded', admob);
      return false;
    } finally {
      rewardedPreparing = null;
    }
  })();

  return rewardedPreparing;
}

/**
 * Initialize UMP Consent + AdMob SDK + listeners + Adaptive Banner + parallel
 * preload of App Open, Interstitial, and Rewarded ads inside native Capacitor builds.
 */
export async function initAdMob(): Promise<boolean> {
  const admob = getPlugin();
  if (!admob) return false;
  if (initialized) return bannerVisible;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      updateAdLoading({ bannerLoading: true });
      await admob.initialize({
        initializeForTesting: IS_TESTING,
      });
      initialized = true;
      attachGlobalListeners(admob);

      await handleUMPConsent(admob);

      const [bannerRes] = await Promise.allSettled([
        showAdaptiveBanner(admob),
        preloadInterstitial(admob),
        preloadAppOpen(admob),
        preloadRewarded(admob),
      ]);

      return bannerRes.status === 'fulfilled' ? bannerRes.value : bannerVisible;
    } catch {
      updateAdLoading({ bannerLoading: false });
      return false;
    } finally {
      initPromise = null;
    }
  })();

  return initPromise;
}

/**
 * Show an App Open ad when returning from background (60s cooldown & 4h expiry check).
 * Requires @capacitor-community/admob v8+ (`loadAppOpen` / `isAppOpenLoaded` / `showAppOpen`).
 */
export async function maybeShowAppOpenAd(): Promise<boolean> {
  const admob = getPlugin();
  if (
    !admob ||
    !initialized ||
    fullscreenAdShowing ||
    typeof admob.showAppOpen !== 'function' ||
    typeof admob.isAppOpenLoaded !== 'function'
  ) {
    return false;
  }

  const now = Date.now();
  // Require that the app actually spent a brief moment in background
  if (wentBackgroundAt > 0 && now - wentBackgroundAt < MIN_BACKGROUND_MS) {
    return false;
  }
  wentBackgroundAt = 0;

  if (
    now - lastAppOpenAt < APP_OPEN_COOLDOWN_MS ||
    now - lastFullscreenAdClosedAt < FULLSCREEN_GRACE_MS
  ) {
    return false;
  }

  // Enforce 4-hour AdMob expiry rule
  if (appOpenLoadedAt > 0 && now - appOpenLoadedAt >= APP_OPEN_EXPIRY_MS) {
    appOpenLoadedAt = 0;
    loadedAppOpenId = undefined;
    void preloadAppOpen(admob);
    return false;
  }

  try {
    const targetId = loadedAppOpenId || AD_IDS.appOpen;
    const check = await admob.isAppOpenLoaded({ adId: targetId });
    if (!check?.value) {
      void preloadAppOpen(admob);
      return false;
    }
    fullscreenAdShowing = true;
    await admob.showAppOpen({ adId: targetId });
    lastAppOpenAt = Date.now();
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    return true;
  } catch {
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    scheduleRetry('appOpen', admob);
    return false;
  } finally {
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    void preloadAppOpen(admob);
  }
}

/**
 * Call after meaningful user actions (tab switches, tool opens, saves, PNG export).
 * Triggers an interstitial once every 3 actions with a 45s safety cooldown.
 * Only locks out after an interstitial actually displays successfully.
 */
export async function recordActionAndMaybeShowInterstitial(): Promise<void> {
  const admob = getPlugin();
  if (!admob || fullscreenAdShowing) return;

  if (!initialized) {
    void initAdMob();
    return;
  }

  actionCount += 1;
  const now = Date.now();
  const cooledDown = now - lastInterstitialAt >= INTERSTITIAL_COOLDOWN_MS;

  if (actionCount < ACTIONS_BEFORE_INTERSTITIAL || !cooledDown) {
    if (!interstitialReady && !interstitialPreparing) {
      void preloadInterstitial(admob);
    }
    return;
  }

  if (!interstitialReady) {
    updateAdLoading({ interstitialLoading: true });
    const ready = await preloadInterstitial(admob);
    updateAdLoading({ interstitialLoading: false });
    if (!ready) return;
  }

  try {
    // Ensure WebView loading backdrop is completely hidden BEFORE presenting native ad
    updateAdLoading({ interstitialLoading: false });
    fullscreenAdShowing = true;
    await admob.showInterstitial();
    actionCount = 0;
    lastInterstitialAt = Date.now();
    interstitialReady = false;
  } catch {
    interstitialReady = false;
    scheduleRetry('interstitial', admob);
  } finally {
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    updateAdLoading({ interstitialLoading: false });
    void preloadInterstitial(admob);
  }
}

/**
 * Show a real Rewarded Video Ad to unlock a premium feature for the current open/visit.
 * Waits for initialization if tapped quickly, reuses a preloaded ad immediately when ready,
 * and clears the WebView loading overlay BEFORE showing the native fullscreen video.
 */
export async function showRewardedAdFor(
  _rewardType: RewardType
): Promise<'rewarded' | 'unavailable' | 'failed'> {
  const admob = getPlugin();
  if (
    !admob ||
    typeof admob.prepareRewardVideoAd !== 'function' ||
    typeof admob.showRewardVideoAd !== 'function'
  ) {
    return 'unavailable';
  }

  if (!initialized) {
    await initAdMob();
    if (!initialized) {
      return 'unavailable';
    }
  }

  if (fullscreenAdShowing) {
    return 'failed';
  }

  let earnedViaEvent = false;
  let listenerHandle: PluginListenerHandle | null = null;

  try {
    if (!rewardedReady) {
      updateAdLoading({ interstitialLoading: true });
      const ready = await preloadRewarded(admob);
      updateAdLoading({ interstitialLoading: false });
      if (!ready) {
        return 'failed';
      }
    }

    if (typeof admob.addListener === 'function') {
      try {
        const res = await admob.addListener('onRewardedVideoAdReward', () => {
          earnedViaEvent = true;
        });
        listenerHandle = res ?? null;
      } catch {
        // Proceed relying on showRewardVideoAd return value
      }
    }

    // Clear WebView skeleton before launching native video Activity
    updateAdLoading({ interstitialLoading: false });
    fullscreenAdShowing = true;
    const reward = await admob.showRewardVideoAd();
    rewardedReady = false;

    const rewardValid =
      earnedViaEvent ||
      (reward != null && (reward.amount === undefined || reward.amount > 0));

    return rewardValid ? 'rewarded' : 'failed';
  } catch {
    rewardedReady = false;
    scheduleRetry('rewarded', admob);
    return 'failed';
  } finally {
    fullscreenAdShowing = false;
    lastFullscreenAdClosedAt = Date.now();
    updateAdLoading({ interstitialLoading: false });
    if (listenerHandle?.remove) {
      try {
        await listenerHandle.remove();
      } catch {
        // Ignore cleanup failure
      }
    }
    void preloadRewarded(admob);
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
 * while modals or drawers cover the screen — preventing overlap on buttons
 * (also required by Google AdMob accidental-click policy).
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
