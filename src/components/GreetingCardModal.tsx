import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Camera,
  Copy,
  Crown,
  Download,
  Lock,
  PlayCircle,
  QrCode,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { Lang } from '../types';
import { WISH_CATEGORIES, WishCategory, getWishesForCategory } from '../data/wishes';
import { calculateAge, getTodayDate, toDateInputValue } from '../utils/ageCalc';
import { formatDisplayDate, formatYMD, t, t4, toLocalDigits } from '../utils/i18n';
import { copyToClipboard, getPublicAppUrl } from '../utils/shareCard';
import {
  CARD_OCCASIONS,
  CARD_THEMES,
  CardOccasionId,
  WishCardTemplateId,
  renderWishCard,
} from '../utils/wishCardRenderer';
import {
  isNativeAdMobAvailable,
  recordActionAndMaybeShowInterstitial,
  showRewardedAdFor,
} from '../services/admob';

interface GreetingCardModalProps {
  lang: Lang;
  initialName?: string;
  initialDob?: string;
  hasNativeBanner?: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

export function GreetingCardModal({
  lang,
  initialName = '',
  initialDob = '',
  hasNativeBanner = false,
  onClose,
  onNotify,
}: GreetingCardModalProps) {
  const [cardFormat, setCardFormat] = useState<'classic' | 'story'>('classic');
  const [themeId, setThemeId] = useState<WishCardTemplateId>('celebration');
  const [occasion, setOccasion] = useState<CardOccasionId>('birthday');
  const [category, setCategory] = useState<WishCategory>('friend');
  const [recipientName, setRecipientName] = useState(initialName);
  const [senderName, setSenderName] = useState('');
  const wishes = useMemo(() => getWishesForCategory(category, lang), [category, lang]);
  const [message, setMessage] = useState(() => getWishesForCategory('friend', lang)[0] || '');
  const [messageEdited, setMessageEdited] = useState(false);
  const [showMeta, setShowMeta] = useState(true);
  const [showQr, setShowQr] = useState(true);
  const [showClassicQr, setShowClassicQr] = useState(false);
  const [qrMode, setQrMode] = useState<'link' | 'text'>('link');
  const [qrReady, setQrReady] = useState(true);
  const [premiumUnlocked, setPremiumUnlocked] = useState(false);
  const [loadingReward, setLoadingReward] = useState(false);
  const [hideBrandFooter, setHideBrandFooter] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoImg, setPhotoImg] = useState<HTMLImageElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const nativeAdsOn = isNativeAdMobAvailable();

  const todayStr = toDateInputValue(getTodayDate());
  const ageInfo = useMemo(
    () => (initialDob ? calculateAge(initialDob, todayStr) : null),
    [initialDob, todayStr]
  );

  // Sync default wish when language switches (unless user wrote a custom message)
  useEffect(() => {
    if (!messageEdited && wishes[0]) {
      setMessage(wishes[0]);
    }
  }, [lang, messageEdited, wishes]);

  const handleSelectCategory = (nextCat: WishCategory) => {
    setCategory(nextCat);
    setMessageEdited(false);
    const list = getWishesForCategory(nextCat, lang);
    if (list[0]) setMessage(list[0]);
  };

  const handlePickPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : null;
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        setPhotoUrl(dataUrl);
        setPhotoImg(img);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setPhotoUrl(null);
    setPhotoImg(null);
  };

  const qrEnabledForCurrent = cardFormat === 'story' ? showQr : showClassicQr;

  const qrPayload = useMemo(() => {
    const cleanName =
      recipientName.trim() || t4(lang, 'প্রিয়জন', 'Dear Friend', 'प्रिय मित्र', 'Querido amigo');
    const cleanSender = senderName.trim();
    const cleanMsg = message.trim();

    if (qrMode === 'text') {
      const lines = [cleanName];
      if (ageInfo?.isValid) {
        lines.push(
          `${formatYMD(ageInfo.ymd.years, ageInfo.ymd.months, ageInfo.ymd.days, lang)} (${formatDisplayDate(ageInfo.dob, lang)})`
        );
      }
      if (cleanMsg) lines.push('', cleanMsg);
      if (cleanSender) lines.push(`— ${cleanSender}`);
      return lines.join('\n').slice(0, 420);
    }

    const params = new URLSearchParams();
    params.set('name', cleanName.slice(0, 40));
    if (initialDob) params.set('dob', initialDob);
    params.set('lang', lang);
    if (cleanSender) params.set('from', cleanSender.slice(0, 36));
    if (cleanMsg) params.set('msg', cleanMsg.slice(0, 140));
    return `${getPublicAppUrl()}/?${params.toString()}`;
  }, [ageInfo, initialDob, lang, message, qrMode, recipientName, senderName]);

  useEffect(() => {
    let cancelled = false;
    const draw = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      let qrCanvas: HTMLCanvasElement | null = null;
      if (qrEnabledForCurrent) {
        setQrReady(false);
        try {
          const qc = document.createElement('canvas');
          await QRCode.toCanvas(qc, qrPayload, {
            width: cardFormat === 'story' ? 300 : 200,
            margin: 2,
            errorCorrectionLevel: 'M',
            color: { dark: '#0A1E3A', light: '#FFFFFF' },
          });
          if (cancelled) return;
          qrCanvas = qc;
        } catch {
          qrCanvas = null;
        } finally {
          if (!cancelled) setQrReady(true);
        }
      } else {
        setQrReady(true);
      }

      if (cancelled) return;
      renderWishCard({
        canvas,
        themeId,
        cardFormat,
        occasion,
        lang,
        recipientName,
        senderName,
        message,
        showMeta,
        ageInfo,
        hideBrandFooter,
        photoImg,
        qrCanvas,
      });
    };

    void draw();
    return () => {
      cancelled = true;
    };
  }, [
    themeId,
    cardFormat,
    occasion,
    lang,
    recipientName,
    senderName,
    message,
    showMeta,
    qrEnabledForCurrent,
    qrPayload,
    ageInfo,
    hideBrandFooter,
    photoImg,
  ]);

  const handleUnlockPremium = async () => {
    if (!nativeAdsOn) {
      onNotify(
        t(
          lang,
          'Android অ্যাপে ছোট ভিডিও অ্যাড দেখে প্রিমিয়াম ডিজাইন ও ক্লিন PNG আনলক করা যাবে।',
          'Watch a Rewarded Video Ad inside the Android app to unlock premium templates & clean PNG.'
        )
      );
      return;
    }
    if (loadingReward) return;
    setLoadingReward(true);
    const outcome = await showRewardedAdFor('premium_card');
    setLoadingReward(false);
    if (outcome === 'rewarded') {
      setPremiumUnlocked(true);
      onNotify(
        t(
          lang,
          'প্রিমিয়াম কার্ড ডিজাইন ও ক্লিন এক্সপোর্ট আনলক হয়েছে!',
          'Premium card templates & clean export unlocked!'
        )
      );
    } else {
      onNotify(
        t(
          lang,
          'এই মুহূর্তে ভিডিও অ্যাড পাওয়া যায়নি, পরে চেষ্টা করুন।',
          'Video ad unavailable right now, please try again shortly.'
        )
      );
    }
  };

  const exportCard = async (preferShare: boolean) => {
    const selectedTheme = CARD_THEMES.find((th) => th.id === themeId);
    if ((cardFormat === 'story' || selectedTheme?.premium) && !premiumUnlocked) {
      await handleUnlockPremium();
      return;
    }
    if (!qrReady) {
      onNotify(t4(lang, 'QR কোড তৈরি হচ্ছে, একটু অপেক্ষা করুন...', 'Generating QR code, please wait...', 'QR कोड बन रहा है, कृपया प्रतीक्षा करें...', 'Generando código QR, espera...'));
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) {
      onNotify(t(lang, 'কার্ড তৈরি করা যায়নি', 'Could not generate card'));
      return;
    }

    const fileName =
      cardFormat === 'story'
        ? `wish-story-${themeId}.png`
        : `wish-card-${themeId}.png`;
    if (preferShare) {
      try {
        const file = new File([blob], fileName, { type: 'image/png' });
        if (
          typeof navigator !== 'undefined' &&
          typeof navigator.canShare === 'function' &&
          navigator.canShare({ files: [file] }) &&
          typeof navigator.share === 'function'
        ) {
          await navigator.share({
            title: t(lang, 'শুভ জন্মদিন!', 'Happy Birthday!'),
            text: message,
            files: [file],
          });
          onNotify(t(lang, 'কার্ড শেয়ার হয়েছে', 'Greeting card shared'));
          return;
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    onNotify(t(lang, 'গ্রিটিং কার্ড ডাউনলোড হয়েছে', 'Greeting card downloaded'));
    void recordActionAndMaybeShowInterstitial();
  };

  const handleCopyWish = async () => {
    const header = recipientName.trim() ? `${recipientName.trim()} — ` : '';
    const footer = senderName.trim() ? `\n— ${senderName.trim()}` : '';
    const ok = await copyToClipboard(`${header}${message}${footer}`);
    if (ok) onNotify(t(lang, 'শুভেচ্ছা বার্তা কপি হয়েছে', 'Wish copied'));
  };

  return (
    <section
      role="region"
      aria-label={t(lang, 'শুভেচ্ছা কার্ড মেকার', 'Greeting Card Maker')}
      className={`fixed inset-x-0 top-0 z-[48] bg-[#F4F7FA] dark:bg-[#0D1A28] flex flex-col animate-panel ${
        hasNativeBanner ? 'subpage-offset-banner' : 'bottom-[60px] md:bottom-0'
      }`}
    >
      <header className="bg-navy-800 text-white px-3 sm:px-6 h-14 sm:h-16 flex items-center gap-2.5 shrink-0 shadow-sm">
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'ফিরে যান', 'Back')}
          className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-white/15 text-white cursor-pointer shrink-0 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <Sparkles className="w-5 h-5 text-amber-300 shrink-0" />
        <h2 className="text-base sm:text-lg font-bold truncate flex-1">
          {t(lang, 'ডিজাইনার শুভেচ্ছা কার্ড স্টুডিও', 'Designer Wish Card Studio')}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'বন্ধ করুন', 'Close')}
          className="hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      <div className="overflow-y-auto flex-1">
        <div className="max-w-2xl mx-auto p-4 sm:p-5 space-y-5 bg-white sm:my-4 sm:rounded-2xl sm:border sm:border-slate-200/80 sm:shadow-sm">
          {/* Format Switcher: Classic Card vs 9:16 Story Poster + QR */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setCardFormat('classic')}
              className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                cardFormat === 'classic'
                  ? 'bg-navy-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(lang, 'ক্লাসিক কার্ড (16:10)', 'Classic Card (16:10)')}
            </button>
            <button
              type="button"
              onClick={() => setCardFormat('story')}
              className={`min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                cardFormat === 'story'
                  ? 'bg-navy-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <QrCode className="w-4 h-4 shrink-0" />
              {t(lang, 'স্টোরি পোস্টার (9:16)', 'Story + QR (9:16)')}
            </button>
          </div>

          {/* Live Canvas Preview */}
          <div
            className={`rounded-2xl overflow-hidden shadow-lg border border-slate-200 mx-auto ${
              cardFormat === 'story' ? 'max-w-[270px]' : 'w-full'
            }`}
          >
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          {/* Visual Thumbnail Template Picker (8 truly distinct designs) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-slate-700">
                {t(lang, 'ডিজাইন টেমপ্লেট বেছে নিন (৮টি আলাদা লুক)', 'Choose a card design (8 unique styles)')}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {CARD_THEMES.map((th) => {
                const active = th.id === themeId;
                const locked = Boolean(th.premium) && !premiumUnlocked;
                return (
                  <button
                    key={th.id}
                    type="button"
                    onClick={() => {
                      if (locked) {
                        void handleUnlockPremium();
                      } else {
                        setThemeId(th.id);
                      }
                    }}
                    className={`relative rounded-xl overflow-hidden border-2 p-2.5 min-h-[68px] flex flex-col justify-between text-left transition-all cursor-pointer ${
                      active
                        ? 'border-navy-800 ring-2 ring-navy-800/25 scale-[1.01]'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                    style={{ background: th.previewBg }}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: th.previewAccent }}
                      />
                      {th.premium && (
                        <span
                          className={`inline-flex items-center gap-0.5 text-[10px] font-bold ${
                            th.isLight ? 'text-amber-700' : 'text-amber-300'
                          }`}
                        >
                          {locked ? <Lock className="w-3 h-3" /> : <Crown className="w-3 h-3" />}
                        </span>
                      )}
                    </div>
                    <span
                      className="text-[11px] font-bold leading-tight mt-2 truncate"
                      style={{ color: th.previewText }}
                    >
                      {t4(lang, th.labelBn, th.labelEn, th.labelHi, th.labelEs)}
                    </span>
                  </button>
                );
              })}
            </div>

            {!premiumUnlocked && (
              <button
                type="button"
                disabled={loadingReward}
                onClick={() => void handleUnlockPremium()}
                className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-navy-800 dark:text-amber-300 hover:underline cursor-pointer disabled:opacity-60"
              >
                {nativeAdsOn ? (
                  <PlayCircle className="w-4 h-4" />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-amber-600" />
                )}
                {loadingReward
                  ? t(lang, 'ভিডিও লোড হচ্ছে...', 'Loading video...')
                  : t(
                      lang,
                      'রাজকীয় আর্চ, রয়াল গোল্ড ও অরোরা থিম আনলক করতে ভিডিও দেখুন',
                      'Watch Rewarded Ad to unlock Emerald Arch, Royal Deco & Aurora'
                    )}
              </button>
            )}
          </div>

          {/* Occasion Picker */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">
              {t(lang, 'উপলক্ষ', 'Occasion')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CARD_OCCASIONS.map((o) => {
                const active = o.id === occasion;
                return (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => setOccasion(o.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-navy-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t4(lang, o.labelBn, o.labelEn, o.labelHi, o.labelEs)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recipient, Sender & Optional Portrait Photo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="card-recipient"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                {t(lang, 'যাঁকে পাঠাবেন তাঁর নাম', 'Recipient name')}
              </label>
              <input
                id="card-recipient"
                type="text"
                maxLength={40}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder={t(lang, 'যেমন: আম্মু, রাফি', 'e.g. Mom, Rafi')}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30"
              />
            </div>

            <div>
              <label
                htmlFor="card-sender"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                {t(lang, 'পাঠাচ্ছেন (ঐচ্ছিক)', 'From / Sender (optional)')}
              </label>
              <input
                id="card-sender"
                type="text"
                maxLength={36}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder={t(lang, 'যেমন: তোমার বন্ধু সাঈদ', 'e.g. With love, Sam')}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30"
              />
            </div>
          </div>

          {/* Optional Photo Upload */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 py-3">
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handlePickPhoto}
              className="hidden"
            />
            {photoUrl ? (
              <img
                src={photoUrl}
                alt=""
                className="w-11 h-11 rounded-full object-cover border-2 border-navy-800 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 shrink-0">
                <Camera className="w-5 h-5" />
              </div>
            )}
            <div className="flex-1 min-w-[140px]">
              <div className="text-xs font-semibold text-slate-800">
                {t(lang, 'কার্ডে প্রিয়জনের ছবি যুক্ত করুন', 'Add a photo on the card')}
              </div>
              <div className="text-[11px] text-slate-500">
                {t(lang, 'ছবিটি শুধু আপনার ফোনেই প্রসেস হবে', 'Processed locally on your device only')}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="min-h-[36px] px-3 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs font-semibold cursor-pointer"
              >
                {photoUrl
                  ? t(lang, 'পরিবর্তন', 'Change')
                  : t(lang, 'ছবি নিন', 'Add Photo')}
              </button>
              {photoUrl && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  aria-label={t(lang, 'ছবি মুছুন', 'Remove photo')}
                  className="min-h-[36px] w-9 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white text-rose-600 hover:bg-rose-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Relationship categories */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">
              {t(lang, 'সম্পর্ক অনুযায়ী রেডিমেড শুভেচ্ছা', 'Ready-made wishes by relationship')}
            </div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {WISH_CATEGORIES.map((cat) => {
                const active = cat.id === category;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-navy-800 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {t4(lang, cat.labelBn, cat.labelEn, cat.labelHi, cat.labelEs)}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {wishes.map((w, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setMessage(w);
                    setMessageEdited(false);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm transition-colors cursor-pointer ${
                    message === w
                      ? 'border-navy-800 bg-sky-50/70 text-slate-900'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>

          {/* Custom message box */}
          <div>
            <label
              htmlFor="card-message"
              className="block text-xs font-semibold text-slate-600 mb-1.5"
            >
              {t(lang, 'নিজের মতো বার্তা লিখুন / সম্পাদনা করুন', 'Edit or write custom message')}
            </label>
            <textarea
              id="card-message"
              rows={3}
              maxLength={220}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setMessageEdited(true);
              }}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
            />
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap gap-x-5 gap-y-2">
              {ageInfo?.isValid && (
                <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showMeta}
                    onChange={(e) => setShowMeta(e.target.checked)}
                    className="w-4 h-4 accent-navy-800 rounded"
                  />
                  {t(lang, 'কার্ডে বয়স ও জন্ম তারিখ দেখান', 'Show age & birth date on card')}
                </label>
              )}
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={qrEnabledForCurrent}
                  onChange={(e) => {
                    if (cardFormat === 'story') setShowQr(e.target.checked);
                    else setShowClassicQr(e.target.checked);
                  }}
                  className="w-4 h-4 accent-navy-800 rounded"
                />
                {t4(
                  lang,
                  'কার্ডে QR কোড যুক্ত করুন',
                  'Include QR code on card',
                  'कार्ड पर QR कोड जोड़ें',
                  'Incluir código QR en la tarjeta'
                )}
              </label>
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hideBrandFooter}
                  onChange={(e) => {
                    if (e.target.checked && !premiumUnlocked) {
                      void handleUnlockPremium();
                      return;
                    }
                    setHideBrandFooter(e.target.checked);
                  }}
                  className="w-4 h-4 accent-navy-800 rounded"
                />
                {t(lang, 'ওয়াটারমার্ক ছাড়া (Clean PNG)', 'Hide watermark (Clean PNG)')}
                {!premiumUnlocked && <Lock className="w-3 h-3 text-amber-600" />}
              </label>
            </div>

            {qrEnabledForCurrent && (
              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <QrCode className="w-4 h-4 text-navy-800 shrink-0" />
                  <span>
                    {t4(
                      lang,
                      'QR স্ক্যান করলে কী দেখাবে:',
                      'When scanned, QR opens:',
                      'स्कैन करने पर QR क्या दिखाएगा:',
                      'Al escanear, el QR abre:'
                    )}
                  </span>
                </div>
                <div className="inline-flex rounded-lg bg-slate-200/70 p-0.5 gap-0.5">
                  <button
                    type="button"
                    onClick={() => setQrMode('link')}
                    className={`min-h-[30px] px-3 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      qrMode === 'link'
                        ? 'bg-navy-800 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {t4(lang, 'ওয়েব লিংক', 'Web Link', 'वेब लिंक', 'Enlace web')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQrMode('text')}
                    className={`min-h-[30px] px-3 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                      qrMode === 'text'
                        ? 'bg-navy-800 text-white shadow-xs'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    {t4(lang, 'অফলাইন শুভেচ্ছা', 'Offline Wish', 'ऑफ़लाइन संदेश', 'Mensaje offline')}
                  </button>
                </div>
                <p className="w-full text-[11px] text-slate-500">
                  {qrMode === 'link'
                    ? t4(
                        lang,
                        'যেকোনো ফোনের ক্যামেরা দিয়ে স্ক্যান করলে সরাসরি বয়স ও আপনার শুভেচ্ছা খুলে যাবে।',
                        'Scanning with any phone camera opens this exact age & wish in the app.',
                        'किसी भी फ़ोन कैमरे से स्कैन करने पर सीधे उम्र और शुभकामना खुल जाएगी।',
                        'Al escanear con cualquier cámara se abrirá la edad y tu mensaje en la app.'
                      )
                    : t4(
                        lang,
                        'ইন্টারনেট ছাড়াই স্ক্যান করে নাম, বয়স ও শুভেচ্ছা বার্তা সাথে সাথে পড়া যাবে।',
                        'Readable 100% offline — shows name, age & wish text inside any QR scanner.',
                        'बिना इंटरनेट के भी किसी QR स्कैनर में नाम, आयु और शुभकामना पढ़ी जा सकती है।',
                        'Se lee 100% sin conexión: muestra nombre, edad y mensaje en cualquier lector QR.'
                      )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer actions cleanly positioned ABOVE bottom nav + live AdMob banner */}
      <div className="px-4 sm:px-5 py-3 bg-white dark:bg-[#122336] border-t border-slate-200 dark:border-slate-700/70 shrink-0 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleCopyWish}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-100 cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            {t(lang, 'কপি', 'Copy')}
          </button>
          <button
            type="button"
            onClick={() => void exportCard(false)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-navy-900 text-xs sm:text-sm font-semibold hover:bg-slate-100 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t(lang, 'ডাউনলোড', 'Download')}
          </button>
          <button
            type="button"
            onClick={() => void exportCard(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            {t(lang, 'শেয়ার করুন', 'Share Card')}
          </button>
        </div>
      </div>
    </section>
  );
}
