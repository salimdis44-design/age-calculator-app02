/**
 * Safe, policy-friendly Google AdMob bridge for Capacitor native Android/iOS builds
 * targeting `@capacitor-community/admob@8.5.1`.
 *
 * Supports all 5 real AdMob formats cleanly:
 *   1. App Open     (cold start after splash + foreground resume, 60s cooldown, 4h expiry)
 *   2. Banner       (Adaptive bottom banner pinned above the 60px mobile nav bar, live height sync)
 *   3. Interstitial (every 3 meaningful actions + 45s safety cooldown, 55m expiry, event-driven state)
 *   4. Rewarded     (strictly per-visit unlock for Premium features, instant preloaded play)
 *   5. Native Feed  (real v8.5.1 `startNativeAdFeed` / `loadNativeAd` / `updateNativeAdPlacements`
 *                    native Google Mobile Ads views with clipping, max-3 LRU slots, & overlay hiding)
 *
 * Plus UMP Consent (GDPR/EEA), network-reconnect retry recovery, and full lifecycle
 * listeners verified against `@capacitor-community/admob@8.5.1` Android Kotlin/Java sources.
 * On regular web browsers / PWAs, every SDK call is a harmless no-op (zero fake/mock ads).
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

export type NativeAdTemplateKind = 'small' | 'medium';

export interface NativeAdRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface NativeAdStyleTokens {
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  cornerRadius?: number;
  headlineColor?: string;
  headlineFontSize?: number;
  bodyColor?: string;
  bodyFontSize?: number;
  callToActionBackgroundColor?: string;
  callToActionTextColor?: string;
  callToActionFontSize?: number;
}

interface ConsentInfoResult {
  status?: string;
  isConsentFormAvailable?: boolean;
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
  getBannerSize?: () => Promise<{ width?: number; height?: number }>;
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
  }) => Promise<{ adUnitId?: string } | void>;
  showInterstitial: (options?: { adId?: string }) => Promise<void>;
  prepareRewardVideoAd?: (options: {
    adId: string;
    isTesting?: boolean;
  }) => Promise<{ adUnitId?: string } | void>;
  showRewardVideoAd?: (options?: {
    adId?: string;
  }) => Promise<{ type?: string; amount?: number } | undefined>;
  loadAppOpen?: (options: {
    adId: string;
  }) => Promise<{ adUnitId?: string }>;
  isAppOpenLoaded?: (options?: {
    adId?: string;
  }) => Promise<{ value: boolean }>;
  showAppOpen?: (options?: {
    adId?: string;
  }) => Promise<void>;
  // Real @capacitor-community/admob@8.5.1 Native Ads feed bridge
  startNativeAdFeed?: (options: {
    feedId: string;
    sessionId: string;
  }) => Promise<void>;
  destroyNativeAdFeed?: (options: {
    feedId: string;
    sessionId: string;
  }) => Promise<void>;
  loadNativeAd?: (options: {
    feedId: string;
    sessionId: string;
    slotKey: string;
    template: NativeAdTemplateKind;
    adId?: string;
    isTesting?: boolean;
    style?: NativeAdStyleTokens;
  }) => Promise<void>;
  updateNativeAdPlacements?: (options: {
    feedId: string;
    sessionId: string;
    sequence: number;
    placements: Array<{
      feedId: string;
      slotKey: string;
      generation: number;
      visible: boolean;
      rect?: NativeAdRect;
      clipRect?: NativeAdRect;
    }>;
  }) => Promise<void>;
  removeNativeAd?: (options: {
    feedId: string;
    sessionId: string;
    slotKey: string;
  }) => Promise<void>;
  addListener?: (
    eventName: string,
    listenerFunc: (data: unknown) => void
  ) => Promise<PluginListenerHandle> | PluginListenerHandle;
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

// Policy-safe frequency caps & expiry limits
const ACTIONS_BEFORE_INTERSTITIAL = 3;
const INTERSTITIAL_COOLDOWN_MS = 45_000; // 45 seconds between interstitials
const INTERSTITIAL_EXPIRY_MS = 55 * 60_000; // safe margin under Google's 1h expiry
const APP_OPEN_COOLDOWN_MS = 60_000; // 60 seconds between App Open ads
const APP_OPEN_EXPIRY_MS = 4 * 60 * 60_000; // 4 hours (Google AdMob expiry rule)
const APP_OPEN_COLD_START_WINDOW_MS = 12_000; // show cold-start App Open only shortly after launch
const FULLSCREEN_GRACE_MS = 25_000; // never show App Open right after closing Interstitial/Rewarded
const FULLSCREEN_SAFETY_TIMEOUT_MS = 90_000; // recover if a native dismiss event is ever dropped
const MIN_BACKGROUND_MS = 1_000; // ignore sub-second focus flickers
const RETRY_DELAYS_MS = [3_000, 8_000, 20_000];
const LOADING_SAFETY_TIMEOUT_MS = 10_000;
const BANNER_MARGIN_PX = 62; // sits cleanly above the 60px mobile bottom navigation bar
const NATIVE_FEED_ID = 'boyosh_native_feed';
const MAX_NATIVE_ADS_PER_FEED = 3;

export interface AdLoadingState {
  bannerLoading: boolean;
  interstitialLoading: boolean;
}

let initialized = false;
let initPromise: Promise<boolean> | null = null;
let listenersAttached = false;
let onlineListenerAttached = false;

// Splash & cold-start coordination
let splashDismissed = false;
let coldStartAppOpenAttempted = false;
let coldStartStartedAt = 0;
let pendingResumeAppOpen = false;

// Banner state
let bannerRequested = false;
let bannerVisible = false;
let bannerHeightPx = 0;
let bannerPauseCount = 0;
let bannerRetryCount = 0;
let bannerRetryTimer: number | null = null;

// Fullscreen ad state
let fullscreenAdShowing = false;
let fullscreenKind: 'appOpen' | 'interstitial' | 'rewarded' | null = null;
let fullscreenSafetyTimer: number | null = null;
let lastFullscreenAdClosedAt = 0;
let wentBackgroundAt = 0;

// App Open state
let lastAppOpenAt = 0;
let loadedAppOpenId: string | undefined;
let appOpenLoadedAt = 0;
let appOpenPreparing: Promise<boolean> | null = null;
let appOpenRetryCount = 0;
let appOpenRetryTimer: number | null = null;
let appOpenInFlight = false;

// Interstitial state
let actionCount = 0;
let lastInterstitialAt = 0;
let interstitialReady = false;
let loadedInterstitialId: string | undefined;
let interstitialLoadedAt = 0;
let interstitialPreparing: Promise<boolean> | null = null;
let interstitialRetryCount = 0;
let interstitialRetryTimer: number | null = null;

// Rewarded state
let rewardedReady = false;
let loadedRewardedId: string | undefined;
let rewardedPreparing: Promise<boolean> | null = null;
let rewardedRetryCount = 0;
let rewardedRetryTimer: number | null = null;

let loadingSafetyTimer: number | null = null;

let adLoadingState: AdLoadingState = {
  bannerLoading: false,
  interstitialLoading: false,
};

const loadingListeners = new Set<(state: AdLoadingState) => void>();
const bannerListeners = new Set<(visible: boolean) => void>();
const overlayStateListeners = new Set<(hidden: boolean) => void>();
const initListeners = new Set<(ready: boolean) => void>();

// Native Feed singleton state (@capacitor-community/admob@8.5.1)
interface NativeSlotState {
  slotKey: string;
  template: NativeAdTemplateKind;
  generation: number;
  status: 'idle' | 'loading' | 'loaded' | 'failed';
  lastUsedAt: number;
  lastPlacement: {
    visible: boolean;
    rect?: NativeAdRect;
    clipRect?: NativeAdRect;
  };
  retriedAsMedium?: boolean;
}

let nativeFeedSessionId: string | null = null;
let nativeFeedPromise: Promise<boolean> | null = null;
let nativePlacementSequence = 1;
const nativeSlots = new Map<string, NativeSlotState>();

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

export function getBannerHeightPx(): number {
  return bannerVisible ? bannerHeightPx || 64 : 0;
}

export function isAdOverlaySuspended(): boolean {
  return !splashDismissed || bannerPauseCount > 0 || fullscreenAdShowing;
}

function notifyOverlayState(): void {
  const hidden = isAdOverlaySuspended();
  overlayStateListeners.forEach((cb) => cb(hidden));
  void flushNativePlacements();
}

export function onAdOverlaySuspendedChange(cb: (hidden: boolean) => void): () => void {
  overlayStateListeners.add(cb);
  cb(isAdOverlaySuspended());
  return () => {
    overlayStateListeners.delete(cb);
  };
}

export function onAdMobInitialized(cb: (ready: boolean) => void): () => void {
  initListeners.add(cb);
  if (initialized) cb(true);
  return () => {
    initListeners.delete(cb);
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
  return (
    admob !== null &&
    typeof admob.startNativeAdFeed === 'function' &&
    typeof admob.loadNativeAd === 'function' &&
    typeof admob.updateNativeAdPlacements === 'function'
  );
}

/**
 * Ads stay active everywhere across the app (no ad-free bypass).
 */
export function isAdFreeActive(): boolean {
  return false;
}

function beginFullscreenAd(kind: 'appOpen' | 'interstitial' | 'rewarded'): void {
  fullscreenAdShowing = true;
  fullscreenKind = kind;
  if (fullscreenSafetyTimer !== null) {
    window.clearTimeout(fullscreenSafetyTimer);
  }
  if (typeof window !== 'undefined') {
    fullscreenSafetyTimer = window.setTimeout(() => {
      fullscreenSafetyTimer = null;
      if (fullscreenAdShowing) {
        fullscreenAdShowing = false;
        fullscreenKind = null;
        lastFullscreenAdClosedAt = Date.now();
        updateAdLoading({ interstitialLoading: false });
        notifyOverlayState();
      }
    }, FULLSCREEN_SAFETY_TIMEOUT_MS);
  }
  notifyOverlayState();
}

function endFullscreenAd(
  kind: 'appOpen' | 'interstitial' | 'rewarded' | 'any',
  actuallyShown: boolean
): void {
  if (kind !== 'any' && fullscreenKind && fullscreenKind !== kind) return;
  if (fullscreenSafetyTimer !== null) {
    window.clearTimeout(fullscreenSafetyTimer);
    fullscreenSafetyTimer = null;
  }
  fullscreenAdShowing = false;
  fullscreenKind = null;
  if (actuallyShown) {
    lastFullscreenAdClosedAt = Date.now();
  }
  updateAdLoading({ interstitialLoading: false });
  notifyOverlayState();
}

/**
 * Mark that the app transitioned into the background so returning to foreground
 * triggers App Open cleanly while ignoring sub-second focus flickers and
 * ignoring native AdMob fullscreen Activities.
 */
export function markAppBackgrounded(): void {
  if (fullscreenAdShowing) return;
  if (wentBackgroundAt === 0) {
    wentBackgroundAt = Date.now();
  }
}

function clearRetryTimer(kind: 'banner' | 'interstitial' | 'rewarded' | 'appOpen'): void {
  if (kind === 'banner' && bannerRetryTimer !== null) {
    window.clearTimeout(bannerRetryTimer);
    bannerRetryTimer = null;
  } else if (kind === 'interstitial' && interstitialRetryTimer !== null) {
    window.clearTimeout(interstitialRetryTimer);
    interstitialRetryTimer = null;
  } else if (kind === 'rewarded' && rewardedRetryTimer !== null) {
    window.clearTimeout(rewardedRetryTimer);
    rewardedRetryTimer = null;
  } else if (kind === 'appOpen' && appOpenRetryTimer !== null) {
    window.clearTimeout(appOpenRetryTimer);
    appOpenRetryTimer = null;
  }
}

function scheduleRetry(
  kind: 'banner' | 'interstitial' | 'rewarded' | 'appOpen',
  admob: CapacitorAdMobPlugin
): void {
  if (typeof window === 'undefined') return;
  if (kind === 'banner') {
    if (!splashDismissed) return;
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

/**
 * Reset exhausted retry counters and reload any missing formats (called on
 * network reconnect or returning to foreground after offline/no-fill periods).
 */
function recoverMissingAds(admob: CapacitorAdMobPlugin): void {
  if (!initialized) return;
  if (splashDismissed && !bannerVisible) {
    bannerRetryCount = 0;
    clearRetryTimer('banner');
    void showAdaptiveBanner(admob);
  }
  if (!interstitialReady && !interstitialPreparing) {
    interstitialRetryCount = 0;
    clearRetryTimer('interstitial');
    void preloadInterstitial(admob);
  }
  if (!rewardedReady && !rewardedPreparing) {
    rewardedRetryCount = 0;
    clearRetryTimer('rewarded');
    void preloadRewarded(admob);
  }
  if (!loadedAppOpenId && !appOpenPreparing) {
    appOpenRetryCount = 0;
    clearRetryTimer('appOpen');
    void preloadAppOpen(admob);
  }
}

function attachOnlineRecovery(admob: CapacitorAdMobPlugin): void {
  if (onlineListenerAttached || typeof window === 'undefined') return;
  onlineListenerAttached = true;
  window.addEventListener('online', () => {
    recoverMissingAds(admob);
  });
}

function isErrorCodeCancelled(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: unknown }).code;
  const msg = String((err as { message?: unknown }).message ?? '');
  return code === 'REWARDED_AD_CANCELLED' || /dismissed before earning/i.test(msg);
}

function isErrorExpired(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as { code?: unknown }).code;
  const msg = String((err as { message?: unknown }).message ?? '');
  return code === 'AD_EXPIRED' || /expired/i.test(msg);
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

  // Banner lifecycle (exact strings from @capacitor-community/admob@8.5.1)
  listen('bannerAdLoaded', () => {
    bannerRetryCount = 0;
    clearRetryTimer('banner');
    setBannerVisibility(true);
    updateAdLoading({ bannerLoading: false });
    if ((bannerPauseCount > 0 || !splashDismissed) && typeof admob.hideBanner === 'function') {
      void admob.hideBanner();
    }
    void syncBannerHeight(admob);
    void flushNativePlacements();
  });
  listen('bannerAdSizeChanged', (data) => {
    const h = (data as { height?: number } | null)?.height;
    if (typeof h === 'number' && h > 0) {
      setBannerVisibility(true, h);
      void flushNativePlacements();
    } else if (typeof h === 'number' && h === 0 && !bannerRequested) {
      setBannerVisibility(false);
    }
  });
  listen('bannerAdFailedToLoad', () => {
    updateAdLoading({ bannerLoading: false });
    if (!bannerVisible) {
      scheduleRetry('banner', admob);
    }
  });

  // Interstitial lifecycle
  listen('interstitialAdLoaded', (data) => {
    const unitId = (data as { adUnitId?: string } | null)?.adUnitId;
    interstitialReady = true;
    loadedInterstitialId = unitId || AD_IDS.interstitial;
    interstitialLoadedAt = Date.now();
    interstitialRetryCount = 0;
    clearRetryTimer('interstitial');
  });
  listen('interstitialAdFailedToLoad', () => {
    interstitialReady = false;
    loadedInterstitialId = undefined;
    interstitialLoadedAt = 0;
    scheduleRetry('interstitial', admob);
  });
  listen('interstitialAdShowed', () => {
    beginFullscreenAd('interstitial');
  });
  listen('interstitialAdDismissed', () => {
    interstitialReady = false;
    loadedInterstitialId = undefined;
    interstitialLoadedAt = 0;
    endFullscreenAd('interstitial', true);
    void preloadInterstitial(admob);
  });
  listen('interstitialAdFailedToShow', () => {
    interstitialReady = false;
    loadedInterstitialId = undefined;
    interstitialLoadedAt = 0;
    endFullscreenAd('interstitial', false);
    scheduleRetry('interstitial', admob);
  });

  // Rewarded lifecycle
  listen('onRewardedVideoAdLoaded', (data) => {
    const unitId = (data as { adUnitId?: string } | null)?.adUnitId;
    rewardedReady = true;
    loadedRewardedId = unitId || AD_IDS.rewarded;
    rewardedRetryCount = 0;
    clearRetryTimer('rewarded');
  });
  listen('onRewardedVideoAdFailedToLoad', () => {
    rewardedReady = false;
    loadedRewardedId = undefined;
    scheduleRetry('rewarded', admob);
  });
  listen('onRewardedVideoAdShowed', () => {
    beginFullscreenAd('rewarded');
  });
  listen('onRewardedVideoAdDismissed', () => {
    rewardedReady = false;
    loadedRewardedId = undefined;
    rewardedRetryCount = 0;
    clearRetryTimer('rewarded');
    endFullscreenAd('rewarded', true);
    void preloadRewarded(admob);
  });
  listen('onRewardedVideoAdFailedToShow', () => {
    rewardedReady = false;
    loadedRewardedId = undefined;
    endFullscreenAd('rewarded', false);
    scheduleRetry('rewarded', admob);
  });

  // App Open lifecycle (exact strings from @capacitor-community/admob@8.5.1)
  listen('appOpenAdLoaded', (data) => {
    const unitId = (data as { adUnitId?: string } | null)?.adUnitId;
    loadedAppOpenId = unitId || AD_IDS.appOpen;
    appOpenLoadedAt = Date.now();
    appOpenRetryCount = 0;
    clearRetryTimer('appOpen');
    // Cold-start App Open: if user already exited Splash inside the launch window, show now!
    tryColdStartAppOpen();
  });
  listen('appOpenAdFailedToLoad', () => {
    // Ignore spurious concurrent-load rejections if our own JS promise is active
    if (!appOpenPreparing) {
      loadedAppOpenId = undefined;
      appOpenLoadedAt = 0;
      scheduleRetry('appOpen', admob);
    }
  });
  listen('appOpenAdOpened', () => {
    beginFullscreenAd('appOpen');
  });
  listen('appOpenAdClosed', () => {
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    appOpenInFlight = false;
    appOpenRetryCount = 0;
    clearRetryTimer('appOpen');
    endFullscreenAd('appOpen', true);
    void preloadAppOpen(admob);
  });
  listen('appOpenAdFailedToShow', () => {
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    appOpenInFlight = false;
    endFullscreenAd('appOpen', false);
    scheduleRetry('appOpen', admob);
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

async function syncBannerHeight(admob: CapacitorAdMobPlugin): Promise<void> {
  if (typeof admob.getBannerSize !== 'function') return;
  try {
    const size = await admob.getBannerSize();
    if (size && typeof size.height === 'number' && size.height > 0) {
      setBannerVisibility(true, size.height);
    }
  } catch {
    // Ignore unsupported call
  }
}

async function showAdaptiveBanner(admob: CapacitorAdMobPlugin): Promise<boolean> {
  if (!splashDismissed) return false;
  bannerRequested = true;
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
    clearRetryTimer('banner');
    setBannerVisibility(true);
    if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
      void admob.hideBanner();
    }
    void syncBannerHeight(admob);
    void flushNativePlacements();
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
      clearRetryTimer('banner');
      setBannerVisibility(true, 56);
      if (bannerPauseCount > 0 && typeof admob.hideBanner === 'function') {
        void admob.hideBanner();
      }
      void syncBannerHeight(admob);
      void flushNativePlacements();
      return true;
    } catch {
      bannerRequested = false;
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
      clearRetryTimer('appOpen');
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
      const res = await admob.prepareInterstitial({
        adId: AD_IDS.interstitial,
        isTesting: IS_TESTING,
      });
      interstitialReady = true;
      loadedInterstitialId = res?.adUnitId || AD_IDS.interstitial;
      interstitialLoadedAt = Date.now();
      interstitialRetryCount = 0;
      clearRetryTimer('interstitial');
      return true;
    } catch {
      interstitialReady = false;
      loadedInterstitialId = undefined;
      interstitialLoadedAt = 0;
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
      const res = await admob.prepareRewardVideoAd!({
        adId: AD_IDS.rewarded,
        isTesting: IS_TESTING,
      });
      rewardedReady = true;
      loadedRewardedId = res?.adUnitId || AD_IDS.rewarded;
      rewardedRetryCount = 0;
      clearRetryTimer('rewarded');
      return true;
    } catch {
      rewardedReady = false;
      loadedRewardedId = undefined;
      scheduleRetry('rewarded', admob);
      return false;
    } finally {
      rewardedPreparing = null;
    }
  })();

  return rewardedPreparing;
}

function tryColdStartAppOpen(): void {
  if (coldStartAppOpenAttempted || !splashDismissed || !initialized) return;
  if (!loadedAppOpenId || fullscreenAdShowing || appOpenInFlight) return;
  if (bannerPauseCount > 0) return;
  if (Date.now() - coldStartStartedAt > APP_OPEN_COLD_START_WINDOW_MS) {
    coldStartAppOpenAttempted = true;
    return;
  }
  coldStartAppOpenAttempted = true;
  void maybeShowAppOpenAd({ isColdStart: true });
}

/**
 * Initialize UMP Consent + AdMob SDK + listeners + parallel preload of App Open,
 * Interstitial, and Rewarded ads inside native Capacitor builds.
 * Safe to call immediately on app mount (during SplashScreen); the floating Banner
 * waits until `onSplashComplete()` so it never covers the splash screen.
 */
export async function initAdMob(): Promise<boolean> {
  const admob = getPlugin();
  if (!admob) return false;
  if (initialized) {
    if (splashDismissed && !bannerVisible) {
      return showAdaptiveBanner(admob);
    }
    return bannerVisible;
  }
  if (initPromise) return initPromise;

  if (coldStartStartedAt === 0) {
    coldStartStartedAt = Date.now();
  }

  initPromise = (async () => {
    try {
      await admob.initialize({
        initializeForTesting: IS_TESTING,
      });
      initialized = true;
      attachGlobalListeners(admob);
      attachOnlineRecovery(admob);

      await handleUMPConsent(admob);

      initListeners.forEach((cb) => cb(true));

      const tasks: Array<Promise<boolean>> = [
        preloadAppOpen(admob),
        preloadInterstitial(admob),
        preloadRewarded(admob),
      ];
      if (splashDismissed) {
        tasks.unshift(showAdaptiveBanner(admob));
      }
      const results = await Promise.allSettled(tasks);

      // If a foreground resume happened while initializing, honor it now
      if (splashDismissed) {
        if (pendingResumeAppOpen) {
          pendingResumeAppOpen = false;
          void maybeShowAppOpenAd();
        } else if (!coldStartAppOpenAttempted) {
          tryColdStartAppOpen();
        }
      }

      if (splashDismissed) {
        const bannerRes = results[0];
        return bannerRes?.status === 'fulfilled' ? bannerRes.value : bannerVisible;
      }
      return false;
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
 * Called right when the user dismisses the SplashScreen and enters the main app.
 * Displays the Adaptive Banner and triggers the cold-start App Open Ad if ready
 * (or lets `appOpenAdLoaded` trigger it inside the 12-second cold-start window).
 */
export function onSplashComplete(): void {
  if (splashDismissed) return;
  splashDismissed = true;
  if (coldStartStartedAt === 0) {
    coldStartStartedAt = Date.now();
  }
  notifyOverlayState();

  const admob = getPlugin();
  if (!admob) return;

  if (!initialized) {
    void initAdMob();
    return;
  }

  if (!bannerVisible) {
    void showAdaptiveBanner(admob);
  } else if (bannerPauseCount === 0 && typeof admob.resumeBanner === 'function') {
    void admob.resumeBanner();
  }

  tryColdStartAppOpen();
}

/**
 * Show an App Open ad on cold start (right after splash) or when returning from
 * background (60s cooldown, 25s grace after Interstitial/Rewarded, 4h expiry).
 * Requires @capacitor-community/admob v8+ (`loadAppOpen` / `isAppOpenLoaded` / `showAppOpen`).
 */
export async function maybeShowAppOpenAd(options?: {
  isColdStart?: boolean;
}): Promise<boolean> {
  const isColdStart = Boolean(options?.isColdStart);
  const admob = getPlugin();
  if (
    !admob ||
    typeof admob.showAppOpen !== 'function' ||
    typeof admob.isAppOpenLoaded !== 'function'
  ) {
    return false;
  }

  if (!initialized) {
    if (!isColdStart) pendingResumeAppOpen = true;
    void initAdMob();
    return false;
  }

  // Recover any formats that gave up during an earlier offline period
  if (!isColdStart) {
    recoverMissingAds(admob);
  }

  if (!splashDismissed || fullscreenAdShowing || appOpenInFlight) {
    return false;
  }

  const now = Date.now();

  if (!isColdStart) {
    // Only consider a genuine background -> foreground transition
    if (wentBackgroundAt === 0) {
      return false;
    }
    if (now - wentBackgroundAt < MIN_BACKGROUND_MS) {
      // Ignore sub-second focus flickers without losing a pending real background later
      wentBackgroundAt = 0;
      return false;
    }
    wentBackgroundAt = 0;
  }

  if (
    now - lastAppOpenAt < APP_OPEN_COOLDOWN_MS ||
    (lastFullscreenAdClosedAt > 0 && now - lastFullscreenAdClosedAt < FULLSCREEN_GRACE_MS)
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

  appOpenInFlight = true;
  let actuallyShown = false;

  try {
    const targetId = loadedAppOpenId || AD_IDS.appOpen;
    const check = await admob.isAppOpenLoaded({ adId: targetId });
    if (!check?.value) {
      appOpenInFlight = false;
      loadedAppOpenId = undefined;
      appOpenLoadedAt = 0;
      void preloadAppOpen(admob);
      return false;
    }

    if (fullscreenAdShowing) {
      appOpenInFlight = false;
      return false;
    }

    coldStartAppOpenAttempted = true;
    beginFullscreenAd('appOpen');
    actuallyShown = true;
    await admob.showAppOpen({ adId: targetId });
    lastAppOpenAt = Date.now();
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    return true;
  } catch {
    loadedAppOpenId = undefined;
    appOpenLoadedAt = 0;
    // Never apply the 25s fullscreen lockout when App Open failed to present!
    actuallyShown = false;
    scheduleRetry('appOpen', admob);
    return false;
  } finally {
    appOpenInFlight = false;
    if (fullscreenKind === 'appOpen' || !actuallyShown) {
      endFullscreenAd('appOpen', actuallyShown);
    }
    void preloadAppOpen(admob);
  }
}

/**
 * Call after meaningful user actions (tab switches, tool opens, saves, PNG export).
 * Triggers an interstitial once every 3 actions with a 45s safety cooldown.
 *
 * IMPORTANT: In `@capacitor-community/admob@8.5.1`, `showInterstitial()` resolves
 * immediately when presented — NOT when dismissed — so `fullscreenAdShowing` stays
 * `true` until `interstitialAdDismissed` / `interstitialAdFailedToShow` fires!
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

  // Refresh if past the safe 55-minute mark (Google expires interstitials after 1h)
  if (
    interstitialReady &&
    interstitialLoadedAt > 0 &&
    now - interstitialLoadedAt >= INTERSTITIAL_EXPIRY_MS
  ) {
    interstitialReady = false;
    loadedInterstitialId = undefined;
    interstitialLoadedAt = 0;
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
    beginFullscreenAd('interstitial');
    const targetId = loadedInterstitialId;
    await admob.showInterstitial(targetId ? { adId: targetId } : undefined);
    actionCount = 0;
    lastInterstitialAt = Date.now();
    interstitialReady = false;
    loadedInterstitialId = undefined;
    interstitialLoadedAt = 0;
    // Do NOT clear fullscreenAdShowing here — wait for interstitialAdDismissed event
    // (protected by FULLSCREEN_SAFETY_TIMEOUT_MS).
  } catch (err) {
    interstitialReady = false;
    loadedInterstitialId = undefined;
    interstitialLoadedAt = 0;
    endFullscreenAd('interstitial', false);
    if (isErrorExpired(err)) {
      interstitialRetryCount = 0;
      clearRetryTimer('interstitial');
      void preloadInterstitial(admob);
    } else {
      scheduleRetry('interstitial', admob);
    }
  }
}

/**
 * Show a real Rewarded Video Ad to unlock a premium feature for the current open/visit.
 *
 * IMPORTANT: In `@capacitor-community/admob@8.5.1`, `showRewardVideoAd()` resolves
 * as soon as the reward is earned (end card may still be open!) and rejects with
 * code `REWARDED_AD_CANCELLED` if closed early. `fullscreenAdShowing` stays `true`
 * until `onRewardedVideoAdDismissed` / `onRewardedVideoAdFailedToShow` fires (or
 * immediate rejection).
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
    beginFullscreenAd('rewarded');
    const targetId = loadedRewardedId;
    const reward = await admob.showRewardVideoAd(
      targetId ? { adId: targetId } : undefined
    );
    rewardedReady = false;
    loadedRewardedId = undefined;

    const rewardValid =
      earnedViaEvent ||
      (reward != null && (reward.amount === undefined || reward.amount > 0));

    return rewardValid ? 'rewarded' : 'failed';
  } catch (err) {
    rewardedReady = false;
    loadedRewardedId = undefined;
    if (isErrorCodeCancelled(err)) {
      // User closed early — clean end & immediate reload without retry penalty
      endFullscreenAd('rewarded', true);
      rewardedRetryCount = 0;
      clearRetryTimer('rewarded');
      void preloadRewarded(admob);
    } else {
      endFullscreenAd('rewarded', false);
      scheduleRetry('rewarded', admob);
    }
    return 'failed';
  } finally {
    updateAdLoading({ interstitialLoading: false });
    if (listenerHandle?.remove) {
      try {
        await listenerHandle.remove();
      } catch {
        // Ignore cleanup failure
      }
    }
  }
}

/* --------------------------------------------------------------------------
 * Real Native Ad Feed Bridge (`@capacitor-community/admob@8.5.1`)
 * ------------------------------------------------------------------------ */

function getNativeAdStyleTokens(): NativeAdStyleTokens {
  const isDark =
    typeof document !== 'undefined' &&
    document.documentElement.classList.contains('dark');
  if (isDark) {
    return {
      backgroundColor: '#122336',
      borderColor: '#334155',
      borderWidth: 1,
      cornerRadius: 16,
      headlineColor: '#F8FAFC',
      headlineFontSize: 15,
      bodyColor: '#CBD5E1',
      bodyFontSize: 12,
      callToActionBackgroundColor: '#0284C7',
      callToActionTextColor: '#FFFFFF',
      callToActionFontSize: 13,
    };
  }
  return {
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    borderWidth: 1,
    cornerRadius: 16,
    headlineColor: '#0F172A',
    headlineFontSize: 15,
    bodyColor: '#475569',
    bodyFontSize: 12,
    callToActionBackgroundColor: '#0A3154',
    callToActionTextColor: '#FFFFFF',
    callToActionFontSize: 13,
  };
}

async function ensureNativeFeedStarted(admob: CapacitorAdMobPlugin): Promise<boolean> {
  if (!isNativeFeedAdSupported() || !initialized) return false;
  if (nativeFeedSessionId) return true;
  if (nativeFeedPromise) return nativeFeedPromise;

  nativeFeedPromise = (async () => {
    try {
      const sessionId = `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await admob.startNativeAdFeed!({
        feedId: NATIVE_FEED_ID,
        sessionId,
      });
      nativeFeedSessionId = sessionId;
      return true;
    } catch {
      nativeFeedSessionId = null;
      return false;
    } finally {
      nativeFeedPromise = null;
    }
  })();

  return nativeFeedPromise;
}

async function flushNativePlacements(): Promise<void> {
  const admob = getPlugin();
  if (!admob || !nativeFeedSessionId || typeof admob.updateNativeAdPlacements !== 'function') {
    return;
  }
  const hiddenGlobally = isAdOverlaySuspended();
  const placements: Array<{
    feedId: string;
    slotKey: string;
    generation: number;
    visible: boolean;
    rect?: NativeAdRect;
    clipRect?: NativeAdRect;
  }> = [];

  nativeSlots.forEach((slot) => {
    if (slot.status !== 'loaded') return;
    if (hiddenGlobally || !slot.lastPlacement.visible || !slot.lastPlacement.rect || !slot.lastPlacement.clipRect) {
      placements.push({
        feedId: NATIVE_FEED_ID,
        slotKey: slot.slotKey,
        generation: slot.generation,
        visible: false,
      });
    } else {
      placements.push({
        feedId: NATIVE_FEED_ID,
        slotKey: slot.slotKey,
        generation: slot.generation,
        visible: true,
        rect: slot.lastPlacement.rect,
        clipRect: slot.lastPlacement.clipRect,
      });
    }
  });

  if (placements.length === 0) return;

  try {
    await admob.updateNativeAdPlacements({
      feedId: NATIVE_FEED_ID,
      sessionId: nativeFeedSessionId,
      sequence: nativePlacementSequence++,
      placements,
    });
  } catch {
    // Ignore transient projection errors
  }
}

async function evictOldestNativeSlotIfNeeded(
  admob: CapacitorAdMobPlugin,
  keepSlotKey: string
): Promise<void> {
  const activeCount = Array.from(nativeSlots.values()).filter(
    (s) => s.slotKey !== keepSlotKey && (s.status === 'loading' || s.status === 'loaded')
  );
  while (activeCount.length >= MAX_NATIVE_ADS_PER_FEED) {
    activeCount.sort((a, b) => a.lastUsedAt - b.lastUsedAt);
    const victim = activeCount.shift();
    if (!victim) break;
    victim.status = 'idle';
    victim.lastPlacement = { visible: false };
    if (nativeFeedSessionId && typeof admob.removeNativeAd === 'function') {
      try {
        await admob.removeNativeAd({
          feedId: NATIVE_FEED_ID,
          sessionId: nativeFeedSessionId,
          slotKey: victim.slotKey,
        });
      } catch {
        // Ignore removal error
      }
    }
  }
}

/**
 * Load a real native Google Mobile Ads slot inside the shared v8.5.1 feed.
 * Returns `'small' | 'medium'` on success (in case a `small` slot auto-upgraded
 * to `medium` to display a video creative), or `null` if unavailable/failed.
 */
export async function loadNativeFeedSlot(
  slotKey: string,
  preferredTemplate: NativeAdTemplateKind
): Promise<NativeAdTemplateKind | null> {
  const admob = getPlugin();
  if (!admob || !isNativeFeedAdSupported() || !initialized) return null;

  const started = await ensureNativeFeedStarted(admob);
  if (!started || !nativeFeedSessionId) return null;

  let slot = nativeSlots.get(slotKey);
  if (!slot) {
    slot = {
      slotKey,
      template: preferredTemplate,
      generation: 1,
      status: 'idle',
      lastUsedAt: Date.now(),
      lastPlacement: { visible: false },
    };
    nativeSlots.set(slotKey, slot);
  } else {
    slot.generation += 1;
    slot.lastUsedAt = Date.now();
  }

  if (slot.status === 'loaded') {
    return slot.template;
  }

  await evictOldestNativeSlotIfNeeded(admob, slotKey);

  const attemptLoad = async (template: NativeAdTemplateKind): Promise<'ok' | 'video_mismatch' | 'fail'> => {
    slot!.template = template;
    slot!.status = 'loading';
    try {
      await admob.loadNativeAd!({
        feedId: NATIVE_FEED_ID,
        sessionId: nativeFeedSessionId!,
        slotKey,
        template,
        adId: AD_IDS.native,
        isTesting: IS_TESTING,
        style: getNativeAdStyleTokens(),
      });
      slot!.status = 'loaded';
      slot!.lastUsedAt = Date.now();
      return 'ok';
    } catch (err) {
      const msg = err instanceof Error ? err.message : String((err as { message?: unknown })?.message ?? '');
      if (template === 'small' && /video|medium/i.test(msg)) {
        return 'video_mismatch';
      }
      slot!.status = 'failed';
      return 'fail';
    }
  };

  let res = await attemptLoad(preferredTemplate);
  if (res === 'video_mismatch' && !slot.retriedAsMedium) {
    slot.retriedAsMedium = true;
    res = await attemptLoad('medium');
  }

  if (res === 'ok') {
    void flushNativePlacements();
    return slot.template;
  }
  return null;
}

export function updateNativeFeedSlotPlacement(
  slotKey: string,
  placement: { visible: boolean; rect?: NativeAdRect; clipRect?: NativeAdRect }
): void {
  const slot = nativeSlots.get(slotKey);
  if (!slot) return;
  slot.lastUsedAt = Date.now();
  slot.lastPlacement = placement;
  void flushNativePlacements();
}

export async function removeNativeFeedSlot(slotKey: string): Promise<void> {
  const slot = nativeSlots.get(slotKey);
  if (!slot) return;
  slot.status = 'idle';
  slot.lastPlacement = { visible: false };
  const admob = getPlugin();
  if (admob && nativeFeedSessionId && typeof admob.removeNativeAd === 'function') {
    try {
      await admob.removeNativeAd({
        feedId: NATIVE_FEED_ID,
        sessionId: nativeFeedSessionId,
        slotKey,
      });
    } catch {
      // Ignore cleanup error
    }
  }
  nativeSlots.delete(slotKey);
}

/**
 * Ref-counted helper that temporarily hides the floating bottom AdMob banner
 * (and active Native Feed slots) while modals or drawers cover the screen —
 * preventing overlap on buttons (required by Google AdMob accidental-click policy).
 */
export function pauseNativeBanner(): () => void {
  bannerPauseCount += 1;
  notifyOverlayState();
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
    notifyOverlayState();
    if (bannerPauseCount === 0 && splashDismissed) {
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
