import { useEffect, useMemo, useRef, useState } from 'react';
import { Copy, Download, Lock, PlayCircle, Share2, Sparkles, X } from 'lucide-react';
import { Lang } from '../types';
import { WISH_CATEGORIES, WishCategory, getWishesForCategory } from '../data/wishes';
import { calculateAge, getTodayDate, toDateInputValue } from '../utils/ageCalc';
import { formatDisplayDate, t, toLocalDigits } from '../utils/i18n';
import { copyToClipboard } from '../utils/shareCard';
import {
  isNativeAdMobAvailable,
  recordActionAndMaybeShowInterstitial,
  showRewardedAdFor,
} from '../services/admob';

interface GreetingCardModalProps {
  lang: Lang;
  initialName?: string;
  initialDob?: string;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

interface CardTheme {
  id: string;
  labelBn: string;
  labelEn: string;
  bgStart: string;
  bgEnd: string;
  cardBg: string;
  accent: string;
  titleColor: string;
  textColor: string;
  mutedColor: string;
  premium?: boolean;
}

const CARD_THEMES: CardTheme[] = [
  {
    id: 'navy',
    labelBn: 'ডিপ নেভি',
    labelEn: 'Navy Classic',
    bgStart: '#0A3154',
    bgEnd: '#145085',
    cardBg: 'rgba(255,255,255,0.08)',
    accent: '#7DD3FC',
    titleColor: '#FFFFFF',
    textColor: '#F1F5F9',
    mutedColor: '#BAE6FD',
  },
  {
    id: 'emerald',
    labelBn: 'এমেরাল্ড',
    labelEn: 'Emerald',
    bgStart: '#064E3B',
    bgEnd: '#0F766E',
    cardBg: 'rgba(255,255,255,0.09)',
    accent: '#6EE7B7',
    titleColor: '#FFFFFF',
    textColor: '#ECFDF5',
    mutedColor: '#A7F3D0',
  },
  {
    id: 'rose',
    labelBn: 'রোজ গোল্ড',
    labelEn: 'Warm Rose',
    bgStart: '#881337',
    bgEnd: '#BE185D',
    cardBg: 'rgba(255,255,255,0.1)',
    accent: '#FBCFE8',
    titleColor: '#FFFFFF',
    textColor: '#FFF1F2',
    mutedColor: '#FCE7F3',
  },
  {
    id: 'amber',
    labelBn: 'গোল্ডেন',
    labelEn: 'Golden',
    bgStart: '#78350F',
    bgEnd: '#B45309',
    cardBg: 'rgba(255,255,255,0.1)',
    accent: '#FDE68A',
    titleColor: '#FFFFFF',
    textColor: '#FFFBEB',
    mutedColor: '#FEF3C7',
  },
  {
    id: 'royal',
    labelBn: 'রয়াল গোল্ড',
    labelEn: 'Royal Gold',
    bgStart: '#1E1B4B',
    bgEnd: '#312E81',
    cardBg: 'rgba(250,204,21,0.1)',
    accent: '#FACC15',
    titleColor: '#FEF08A',
    textColor: '#F8FAFC',
    mutedColor: '#E0E7FF',
    premium: true,
  },
  {
    id: 'aurora',
    labelBn: 'অরোরা',
    labelEn: 'Midnight Aurora',
    bgStart: '#0F172A',
    bgEnd: '#134E4A',
    cardBg: 'rgba(94,234,212,0.09)',
    accent: '#5EEAD4',
    titleColor: '#FFFFFF',
    textColor: '#ECFEFF',
    mutedColor: '#99F6E4',
    premium: true,
  },
];

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function GreetingCardModal({
  lang,
  initialName = '',
  initialDob = '',
  onClose,
  onNotify,
}: GreetingCardModalProps) {
  const [themeId, setThemeId] = useState<string>('navy');
  const [category, setCategory] = useState<WishCategory>('friend');
  const [recipientName, setRecipientName] = useState(initialName);
  const wishes = useMemo(() => getWishesForCategory(category, lang), [category, lang]);
  const [message, setMessage] = useState(() => getWishesForCategory('friend', lang)[0] || '');
  const [showMeta, setShowMeta] = useState(true);
  const [premiumUnlocked, setPremiumUnlocked] = useState(false);
  const [loadingReward, setLoadingReward] = useState(false);
  const [hideBrandFooter, setHideBrandFooter] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const nativeAdsOn = isNativeAdMobAvailable();

  const todayStr = toDateInputValue(getTodayDate());
  const ageInfo = useMemo(
    () => (initialDob ? calculateAge(initialDob, todayStr) : null),
    [initialDob, todayStr]
  );

  const theme = CARD_THEMES.find((th) => th.id === themeId) || CARD_THEMES[0];

  const handleSelectCategory = (nextCat: WishCategory) => {
    setCategory(nextCat);
    const list = getWishesForCategory(nextCat, lang);
    if (list[0]) setMessage(list[0]);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const width = 960;
    const height = 620;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Gradient background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, theme.bgStart);
    grad.addColorStop(1, theme.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Minimalist decorative rings
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(width - 90, 95, 130, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(100, height - 80, 110, 0, Math.PI * 2);
    ctx.stroke();

    // Inner glass panel
    ctx.fillStyle = theme.cardBg;
    ctx.beginPath();
    ctx.roundRect(52, 52, width - 104, height - 104, 28);
    ctx.fill();

    // Accent strip
    ctx.fillStyle = theme.accent;
    ctx.fillRect(width / 2 - 48, 96, 96, 4);

    const fontStack = '"Hind Siliguri", "Outfit", system-ui, sans-serif';
    ctx.textAlign = 'center';

    // Top header
    ctx.fillStyle = theme.mutedColor;
    ctx.font = `600 24px ${fontStack}`;
    ctx.fillText(
      lang === 'bn' ? 'শুভ জন্মদিন!' : 'Happy Birthday!',
      width / 2,
      146
    );

    // Recipient name
    const cleanName = recipientName.trim() || (lang === 'bn' ? 'প্রিয়জন' : 'Dear Friend');
    ctx.fillStyle = theme.titleColor;
    ctx.font = `700 58px ${fontStack}`;
    ctx.fillText(cleanName, width / 2, 222);

    // Message wrapped neatly
    ctx.fillStyle = theme.textColor;
    ctx.font = `500 28px ${fontStack}`;
    const lines = wrapLines(ctx, message, width - 220, 4);
    const startY = 296;
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, startY + idx * 42);
    });

    // Optional date / age footer
    if (showMeta && ageInfo?.isValid) {
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(140, 468, width - 280, 1);

      ctx.fillStyle = theme.mutedColor;
      ctx.font = `500 21px ${fontStack}`;
      const ageLabel =
        lang === 'bn'
          ? `${toLocalDigits(ageInfo.nextBirthday.turningAge, 'bn')}তম জন্মদিন · ${formatDisplayDate(ageInfo.dob, 'bn')}`
          : `${toLocalDigits(ageInfo.nextBirthday.turningAge, 'en')}th Birthday · ${formatDisplayDate(ageInfo.dob, 'en')}`;
      ctx.fillText(ageLabel, width / 2, 506);
    }

    // Quiet brand footer (can be hidden cleanly once unlocked / on web)
    if (!hideBrandFooter) {
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.font = `500 18px ${fontStack}`;
      ctx.fillText(lang === 'bn' ? '— বয়স ক্যালকুলেটর' : '— Age Calculator', width / 2, 544);
    }
  }, [theme, recipientName, message, showMeta, ageInfo, lang, hideBrandFooter]);

  const handleUnlockPremium = async () => {
    if (!nativeAdsOn) {
      onNotify(
        t(
          lang,
          'Android অ্যাপে ছোট ভিডিও অ্যাড দেখে প্রিমিয়াম থিম ও ক্লিন PNG আনলক করা যাবে।',
          'Watch a Rewarded Video Ad inside the Android app to unlock premium themes & clean PNG.'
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
          'প্রিমিয়াম থিম ও ক্লিন এক্সপোর্ট আনলক হয়েছে!',
          'Premium themes & clean export unlocked!'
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png')
    );
    if (!blob) {
      onNotify(t(lang, 'কার্ড তৈরি করা যায়নি', 'Could not generate card'));
      return;
    }

    const fileName = 'birthday-greeting-card.png';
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
    const full = recipientName.trim()
      ? `${recipientName.trim()} — ${message}`
      : message;
    const ok = await copyToClipboard(full);
    if (ok) onNotify(t(lang, 'শুভেচ্ছা বার্তা কপি হয়েছে', 'Wish copied'));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'শুভেচ্ছা কার্ড মেকার', 'Greeting Card Maker')}
      onClick={onClose}
      className="fixed inset-0 z-[110] bg-slate-900/65 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        <div className="bg-navy-800 text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-sky-200" />
            <h2 className="text-base sm:text-lg font-bold">
              {t(lang, 'জন্মদিনের কার্ড ও শুভেচ্ছা স্টুডিও', 'Greeting Card & Wishes')}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'বন্ধ করুন', 'Close')}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-5">
          {/* Live Canvas Preview */}
          <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          {/* Theme selector */}
          <div>
            <div className="text-xs font-semibold text-slate-600 mb-2">
              {t(lang, 'কার্ডের থিম', 'Card theme')}
            </div>
            <div className="flex flex-wrap gap-2">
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
                    className={`min-h-[36px] inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'border-navy-800 bg-navy-800 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/40"
                      style={{ backgroundColor: th.bgStart }}
                      aria-hidden="true"
                    />
                    {lang === 'bn' ? th.labelBn : th.labelEn}
                    {locked && <Lock className="w-3 h-3 text-amber-600" />}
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
                      'প্রিমিয়াম থিম ও ক্লিন PNG ব্যবহারে ভিডিও দেখুন (Rewarded Ad)',
                      'Watch Rewarded Ad for Premium Themes & Clean PNG'
                    )}
              </button>
            )}
          </div>

          {/* Recipient name */}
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
              className="w-full min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
            />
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
                    {lang === 'bn' ? cat.labelBn : cat.labelEn}
                  </button>
                );
              })}
            </div>

            <div className="space-y-2">
              {wishes.map((w, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(w)}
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
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30 focus:border-navy-800"
            />
          </div>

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
        </div>

        {/* Footer actions */}
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyWish}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-slate-300 text-slate-800 text-xs sm:text-sm font-medium hover:bg-slate-100 cursor-pointer"
          >
            <Copy className="w-4 h-4" />
            {t(lang, 'শুভেচ্ছা কপি', 'Copy Wish')}
          </button>
          <button
            type="button"
            onClick={() => void exportCard(false)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-slate-300 text-navy-900 text-xs sm:text-sm font-semibold hover:bg-slate-100 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t(lang, 'ডাউনলোড', 'Download')}
          </button>
          <button
            type="button"
            onClick={() => void exportCard(true)}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-navy-800 hover:bg-navy-900 text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            {t(lang, 'শেয়ার করুন', 'Share Card')}
          </button>
        </div>
      </div>
    </div>
  );
}
