import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, Download, Globe2, Grid3x3 } from 'lucide-react';
import { Lang } from '../types';
import {
  diffInCalendarDays,
  getTodayDate,
  parseLocalDate,
  toDateInputValue,
} from '../utils/ageCalc';
import {
  LIFE_EXPECTANCY_COUNTRIES,
  buildBiorhythmSeries,
  calcBiorhythmAtDate,
  findNextBioPeak,
  getBioStatusLabel,
} from '../utils/premiumExtras';
import {
  formatCompactBirthday,
  formatNumber,
  t,
  t4,
  toLocalDigits,
} from '../utils/i18n';
import { exportCanvasPng } from '../utils/shareCard';
import { DateSelectorBar } from './DateSelectorBar';

/* -------------------------------------------------------------------------- */
/* 1. 90-Year Life Calendar (Weeks Grid + PNG Export)                         */
/* -------------------------------------------------------------------------- */
export function LifeCalendarPanel({
  lang,
  defaultDob,
  onNotify,
}: {
  lang: Lang;
  defaultDob: string;
  onNotify: (msg: string) => void;
}) {
  const today = useMemo(() => getTodayDate(), []);
  const todayStr = toDateInputValue(today);
  const [dobStr, setDobStr] = useState(defaultDob || '1995-01-01');
  const [lifespan, setLifespan] = useState(90);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stats = useMemo(() => {
    const dob = parseLocalDate(dobStr);
    if (!dob || dob > today) return null;
    const daysLived = Math.max(0, diffInCalendarDays(dob, today));
    const weeksLived = Math.floor(daysLived / 7);
    const totalWeeks = lifespan * 52;
    const clampedLived = Math.min(weeksLived, totalWeeks);
    const weeksLeft = Math.max(0, totalWeeks - clampedLived);
    const percent = Math.min(100, Math.round((clampedLived / totalWeeks) * 1000) / 10);
    return { dob, daysLived, weeksLived: clampedLived, totalWeeks, weeksLeft, percent };
  }, [dobStr, lifespan, today]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !stats) return;

    const cols = 52;
    const rows = lifespan;
    const cell = 8;
    const gap = 2;
    const padX = 28;
    const padTop = 74;
    const padBottom = 38;
    const w = padX * 2 + cols * (cell + gap) - gap;
    const h = padTop + rows * (cell + gap) - gap + padBottom;

    canvas.width = w * 2;
    canvas.height = h * 2;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.scale(2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.fillStyle = '#0A3154';
    ctx.font = '700 18px Inter, "Noto Sans Bengali", "Noto Sans Devanagari", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      t4(
        lang,
        `জীবনের ${toLocalDigits(lifespan, 'bn')} বছরের গ্রিড`,
        `Your ${lifespan}-Year Life in Weeks`,
        `आपका ${lifespan} वर्षों का जीवन (सप्ताहों में)`,
        `Tu vida de ${lifespan} años en semanas`
      ),
      padX,
      30
    );

    ctx.fillStyle = '#475569';
    ctx.font = '500 11px Inter, "Noto Sans Bengali", "Noto Sans Devanagari", system-ui, sans-serif';
    ctx.fillText(
      t4(
        lang,
        `${toLocalDigits(stats.weeksLived, 'bn')} সপ্তাহ পার · ${toLocalDigits(stats.weeksLeft, 'bn')} সপ্তাহ বাকি (${toLocalDigits(stats.percent, 'bn')}%)`,
        `${stats.weeksLived.toLocaleString()} weeks lived · ${stats.weeksLeft.toLocaleString()} remaining (${stats.percent}%)`,
        `${stats.weeksLived.toLocaleString()} सप्ताह बीते · ${stats.weeksLeft.toLocaleString()} शेष (${stats.percent}%)`,
        `${stats.weeksLived.toLocaleString()} semanas vividas · ${stats.weeksLeft.toLocaleString()} restantes (${stats.percent}%)`
      ),
      padX,
      49
    );

    // Grid
    for (let r = 0; r < rows; r++) {
      // Decade label on left
      if (r % 10 === 0) {
        ctx.fillStyle = '#64748B';
        ctx.font = '600 8px "Noto Sans Bengali", Outfit, system-ui, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillText(toLocalDigits(r, lang), padX - 6, padTop + r * (cell + gap) + cell - 1);
      }

      for (let c = 0; c < cols; c++) {
        const idx = r * cols + c;
        const x = padX + c * (cell + gap);
        const y = padTop + r * (cell + gap);

        if (idx < stats.weeksLived) {
          ctx.fillStyle = r % 10 === 0 && c === 0 ? '#1D4ED8' : '#0D3E6A';
        } else if (idx === stats.weeksLived) {
          ctx.fillStyle = '#D97706';
        } else {
          ctx.fillStyle = r % 10 === 0 ? '#CBD5E1' : '#E2E8F0';
        }
        ctx.beginPath();
        ctx.roundRect(x, y, cell, cell, 2);
        ctx.fill();
      }
    }

    // Footer Legend
    const fy = h - 16;
    ctx.textAlign = 'left';
    ctx.font = '500 9.5px Inter, system-ui, sans-serif';

    ctx.fillStyle = '#0D3E6A';
    ctx.fillRect(padX, fy - 7, 8, 8);
    ctx.fillStyle = '#334155';
    ctx.fillText(t4(lang, 'পার হওয়া সপ্তাহ', 'Lived', 'बीते सप्ताह', 'Vividas'), padX + 12, fy);

    ctx.fillStyle = '#D97706';
    ctx.fillRect(padX + 95, fy - 7, 8, 8);
    ctx.fillStyle = '#334155';
    ctx.fillText(t4(lang, 'বর্তমান সপ্তাহ', 'Current', 'वर्तमान', 'Actual'), padX + 107, fy);

    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(padX + 185, fy - 7, 8, 8);
    ctx.fillStyle = '#334155';
    ctx.fillText(t4(lang, 'বাকি সপ্তাহ', 'Remaining', 'शेष सप्ताह', 'Restantes'), padX + 197, fy);
  }, [stats, lifespan, lang]);

  const handleDownload = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const outcome = await exportCanvasPng(
      canvas,
      `life-calendar-${lifespan}y.png`,
      t4(lang, 'লাইফ ক্যালেন্ডার', 'Life Calendar', 'जीवन कैलेंडर', 'Calendario de vida')
    );
    if (outcome === 'shared') {
      onNotify(t(lang, 'কার্ড শেয়ার করা হয়েছে', 'Age card shared'));
    } else if (outcome === 'downloaded') {
      onNotify(t(lang, 'লাইফ ক্যালেন্ডার ছবি ডাউনলোড হয়েছে', 'Life calendar PNG downloaded'));
    } else {
      onNotify(t(lang, 'কার্ড তৈরি হয়নি, আবার চেষ্টা করুন', 'Could not save card, please retry'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <DateSelectorBar
          idPrefix="lc-dob"
          lang={lang}
          label={t(lang, 'জন্মতারিখ', 'Birth date')}
          value={dobStr}
          onChange={setDobStr}
          minYear={1920}
          maxYear={Number(todayStr.slice(0, 4))}
          variant="field"
        />
        <div>
          <label htmlFor="lc-span" className="block text-sm font-medium text-slate-700 mb-1.5">
            {t(lang, 'লক্ষ্য আয়ুষ্কাল (বছর)', 'Lifespan grid (years)')}
          </label>
          <select
            id="lc-span"
            value={lifespan}
            onChange={(e) => setLifespan(Number(e.target.value))}
            className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold tabular-nums"
          >
            {[70, 80, 90, 100].map((y) => (
              <option key={y} value={y}>
                {toLocalDigits(y, lang)} {t(lang, 'বছর', 'years')} ({formatNumber(y * 52, lang)}{' '}
                {t(lang, 'সপ্তাহ', 'weeks')})
              </option>
            ))}
          </select>
        </div>
      </div>

      {!stats ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'সঠিক জন্মতারিখ নির্বাচন করুন।', 'Please choose a valid past birth date.')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500">{t(lang, 'পার হয়েছে', 'Lived')}</div>
              <div className="text-base sm:text-lg font-bold text-navy-900 tabular-nums">
                {formatNumber(stats.weeksLived, lang)}
              </div>
              <div className="text-[10px] text-slate-500">{t(lang, 'সপ্তাহ', 'weeks')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500">{t(lang, 'বাকি আছে', 'Remaining')}</div>
              <div className="text-base sm:text-lg font-bold text-emerald-700 tabular-nums">
                {formatNumber(stats.weeksLeft, lang)}
              </div>
              <div className="text-[10px] text-slate-500">{t(lang, 'সপ্তাহ', 'weeks')}</div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500">{t(lang, 'অতিক্রান্ত', 'Completed')}</div>
              <div className="text-base sm:text-lg font-bold text-amber-700 tabular-nums">
                {toLocalDigits(stats.percent, lang)}%
              </div>
              <div className="text-[10px] text-slate-500">
                {t(
                  lang,
                  `${toLocalDigits(lifespan, 'bn')} বছরের`,
                  `of ${lifespan} yrs`,
                  `${lifespan} वर्ष में`,
                  `de ${lifespan} años`
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-2 overflow-auto max-h-[380px]">
            <canvas ref={canvasRef} className="w-full h-auto block rounded-xl" />
          </div>

          <button
            type="button"
            onClick={handleDownload}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t(lang, 'PNG পোস্টার হিসেবে ডাউনলোড করুন', 'Download Life Calendar PNG')}</span>
          </button>

          <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
            <Grid3x3 className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t(
                lang,
                'প্রতিটি ঘর ১ সপ্তাহ নির্দেশ করে (প্রতি সারিতে ৫২ সপ্তাহ = ১ বছর)।',
                'Each dot represents 1 week (52 weeks per row = 1 year).'
              )}
            </span>
          </p>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Biorhythm Cycle Chart                                                   */
/* -------------------------------------------------------------------------- */
export function BiorhythmPanel({
  lang,
  defaultDob,
}: {
  lang: Lang;
  defaultDob: string;
}) {
  const today = useMemo(() => getTodayDate(), []);
  const todayStr = toDateInputValue(today);
  const [dobStr, setDobStr] = useState(defaultDob || '1995-01-01');
  const [targetStr, setTargetStr] = useState(todayStr);

  const data = useMemo(() => {
    const dob = parseLocalDate(dobStr);
    const center = parseLocalDate(targetStr);
    if (!dob || !center || dob > center) return null;
    const current = calcBiorhythmAtDate(dob, center);
    const series = buildBiorhythmSeries(dob, center, 14);
    const physPeak = findNextBioPeak(dob, center, 23);
    const emoPeak = findNextBioPeak(dob, center, 28);
    const intPeak = findNextBioPeak(dob, center, 33);
    return { dob, center, current, series, physPeak, emoPeak, intPeak };
  }, [dobStr, targetStr]);

  const makePath = (series: ReturnType<typeof buildBiorhythmSeries>, key: 'physical' | 'emotional' | 'intellectual') => {
    const w = 520;
    const h = 180;
    const padX = 24;
    const padY = 18;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    return series
      .map((pt, idx) => {
        const x = padX + (idx / (series.length - 1)) * innerW;
        const y = padY + ((100 - pt[key]) / 200) * innerH;
        return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <DateSelectorBar
          idPrefix="bio-dob"
          lang={lang}
          label={t(lang, 'জন্মতারিখ', 'Birth date')}
          value={dobStr}
          onChange={setDobStr}
          minYear={1920}
          maxYear={Number(todayStr.slice(0, 4))}
          variant="field"
        />
        <DateSelectorBar
          idPrefix="bio-target"
          lang={lang}
          label={t(lang, 'পর্যবেক্ষণের তারিখ', 'Target date')}
          value={targetStr}
          onChange={setTargetStr}
          minYear={1950}
          maxYear={2100}
          variant="field"
        />
      </div>

      {!data ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(
            lang,
            'সঠিক জন্মতারিখ ও পর্যবেক্ষণের তারিখ নির্বাচন করুন।',
            'Choose a valid birth date before the target date.'
          )}
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
              <span className="font-semibold text-navy-900 inline-flex items-center gap-1.5">
                <Activity className="w-4 h-4" />
                {t(lang, '২৯ দিনের চক্র (±১৪ দিন)', '29-day rhythm window (±14 days)')}
              </span>
              <span className="tabular-nums">{formatCompactBirthday(data.center, lang)}</span>
            </div>
            <svg viewBox="0 0 520 180" className="w-full h-auto block" role="img" aria-label="Biorhythm chart">
              {/* Zero line */}
              <line x1="24" y1="90" x2="496" y2="90" stroke="#94A3B8" strokeWidth="1" strokeDasharray="4 4" />
              {/* Today vertical marker */}
              <line x1="260" y1="14" x2="260" y2="166" stroke="#0D3E6A" strokeWidth="1.5" strokeDasharray="3 3" />
              {/* Curves */}
              <path d={makePath(data.series, 'physical')} fill="none" stroke="#DC2626" strokeWidth="2.4" strokeLinecap="round" />
              <path d={makePath(data.series, 'emotional')} fill="none" stroke="#0284C7" strokeWidth="2.4" strokeLinecap="round" />
              <path d={makePath(data.series, 'intellectual')} fill="none" stroke="#7C3AED" strokeWidth="2.4" strokeLinecap="round" />
              <text x="260" y="176" textAnchor="middle" fill="#0D3E6A" fontSize="10" fontWeight="700">
                {t(lang, 'নির্বাচিত দিন', 'Selected')}
              </text>
            </svg>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 rounded-full bg-red-600" />
                {t(lang, 'শারীরিক (২৩ দিন)', 'Physical (23d)')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 rounded-full bg-sky-600" />
                {t(lang, 'মানসিক (২৮ দিন)', 'Emotional (28d)')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 rounded-full bg-violet-600" />
                {t(lang, 'বুদ্ধিবৃত্তিক (৩৩ দিন)', 'Intellectual (33d)')}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: t(lang, 'শারীরিক', 'Physical'),
                val: data.current.physical,
                color: 'text-red-600',
                peak: data.physPeak,
              },
              {
                label: t(lang, 'মানসিক', 'Emotional'),
                val: data.current.emotional,
                color: 'text-sky-600',
                peak: data.emoPeak,
              },
              {
                label: t(lang, 'বুদ্ধিবৃত্তিক', 'Intellectual'),
                val: data.current.intellectual,
                color: 'text-violet-600',
                peak: data.intPeak,
              },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white border border-slate-200/80 p-3.5 text-center">
                <div className="text-xs font-medium text-slate-500">{item.label}</div>
                <div className={`text-2xl font-bold mt-1 tabular-nums ${item.color}`}>
                  {item.val > 0 ? '+' : ''}
                  {toLocalDigits(item.val, lang)}%
                </div>
                <div className="text-xs font-semibold text-slate-800 mt-0.5">
                  {getBioStatusLabel(item.val, lang)}
                </div>
                <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  {t(lang, 'পরবর্তী শীর্ষ:', 'Next peak:')}{' '}
                  {formatCompactBirthday(item.peak.date, lang)}
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            {t(
              lang,
              'নোট: বায়োরিদম একটি বিনোদনমূলক গাণিতিক চক্র মডেল—কোনো চিকিৎসা বা বৈজ্ঞানিক পূর্বাভাস নয়।',
              'Note: Biorhythms are a classic recreational math model and not medical or scientific advice.'
            )}
          </p>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Global Life Expectancy Estimator (32 Countries, WHO baseline)           */
/* -------------------------------------------------------------------------- */
export function LifeExpectancyPanel({
  lang,
  defaultDob,
}: {
  lang: Lang;
  defaultDob: string;
}) {
  const today = useMemo(() => getTodayDate(), []);
  const todayStr = toDateInputValue(today);
  const [dobStr, setDobStr] = useState(defaultDob || '1995-01-01');
  const [countryCode, setCountryCode] = useState('BD');
  const [gender, setGender] = useState<'overall' | 'male' | 'female'>('overall');

  const country = useMemo(
    () => LIFE_EXPECTANCY_COUNTRIES.find((c) => c.code === countryCode) || LIFE_EXPECTANCY_COUNTRIES[0],
    [countryCode]
  );

  const result = useMemo(() => {
    const dob = parseLocalDate(dobStr);
    if (!dob || dob > today) return null;
    const expectedYears = country[gender];
    const totalExpectedDays = Math.round(expectedYears * 365.2425);
    const daysLived = Math.max(0, diffInCalendarDays(dob, today));
    const remainingDays = Math.max(0, totalExpectedDays - daysLived);
    const remainingYears = Math.round((remainingDays / 365.2425) * 10) / 10;
    const remainingMonths = Math.floor(remainingDays / 30.437);
    const remainingWeeks = Math.floor(remainingDays / 7);
    const percent = Math.min(100, Math.round((daysLived / totalExpectedDays) * 1000) / 10);
    const targetYear = dob.getFullYear() + Math.round(expectedYears);
    const currentAgeYears = Math.round((daysLived / 365.2425) * 10) / 10;
    return {
      expectedYears,
      currentAgeYears,
      daysLived,
      remainingDays,
      remainingWeeks,
      remainingMonths,
      remainingYears,
      percent,
      targetYear,
      pastAverage: daysLived > totalExpectedDays,
    };
  }, [dobStr, country, gender, today]);

  return (
    <div className="space-y-4">
      <DateSelectorBar
        idPrefix="le-dob"
        lang={lang}
        label={t(lang, 'জন্মতারিখ', 'Birth date')}
        value={dobStr}
        onChange={setDobStr}
        minYear={1920}
        maxYear={Number(todayStr.slice(0, 4))}
        variant="field"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="le-country" className="block text-sm font-medium text-slate-700 mb-1.5">
            {t(lang, 'দেশ / অঞ্চল', 'Country / Region')}
          </label>
          <select
            id="le-country"
            value={countryCode}
            onChange={(e) => setCountryCode(e.target.value)}
            className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-medium"
          >
            {LIFE_EXPECTANCY_COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {lang === 'bn' ? c.nameBn : c.nameEn}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-1.5">
            {t(lang, 'গড় মান নির্বাচন', 'Reference group')}
          </span>
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100">
            {(['overall', 'male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  gender === g ? 'bg-navy-800 text-white' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {g === 'overall'
                  ? t(lang, 'সামগ্রিক', 'All')
                  : g === 'male'
                  ? t(lang, 'পুরুষ', 'Male')
                  : t(lang, 'নারী', 'Female')}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!result ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'সঠিক জন্মতারিখ নির্বাচন করুন।', 'Choose a valid past birth date.')}
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-navy-800 text-white p-5">
            <div className="flex items-center justify-between gap-2 text-xs text-sky-200">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="w-4 h-4" />
                {lang === 'bn' ? country.nameBn : country.nameEn}
              </span>
              <span className="tabular-nums font-semibold">
                {t(
                  lang,
                  `গড় আয়ু: ${toLocalDigits(result.expectedYears, 'bn')} বছর`,
                  `Avg: ${result.expectedYears} yrs`,
                  `औसत: ${result.expectedYears} वर्ष`,
                  `Promedio: ${result.expectedYears} años`
                )}
              </span>
            </div>

            <div className="mt-3 text-3xl font-bold tabular-nums">
              {result.pastAverage
                ? t(lang, 'গড় আয়ুর সীমা পার করেছেন!', 'Past baseline average!')
                : t(
                    lang,
                    `আনুমানিক ${toLocalDigits(result.remainingYears, 'bn')} বছর বাকি`,
                    `~${result.remainingYears} years remaining`,
                    `~${result.remainingYears} वर्ष शेष`,
                    `~${result.remainingYears} años restantes`
                  )}
            </div>

            <div className="mt-4 h-2.5 w-full rounded-full bg-white/15 overflow-hidden">
              <div
                className="h-full bg-amber-300 rounded-full transition-all duration-300"
                style={{ width: `${result.percent}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-sky-100 tabular-nums">
              <span>
                {t(
                  lang,
                  `${toLocalDigits(result.percent, 'bn')}% সম্পন্ন`,
                  `${result.percent}% of average`,
                  `औसत का ${result.percent}%`,
                  `${result.percent}% del promedio`
                )}
              </span>
              <span>
                {t(
                  lang,
                  `আনুমানিক সাল: ${toLocalDigits(result.targetYear, 'bn')}`,
                  `Est. year: ${result.targetYear}`,
                  `अनुमानित वर्ष: ${result.targetYear}`,
                  `Año est.: ${result.targetYear}`
                )}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500">{t(lang, 'বাকি মাস', 'Months left')}</div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatNumber(result.remainingMonths, lang)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500">{t(lang, 'বাকি সপ্তাহ', 'Weeks left')}</div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatNumber(result.remainingWeeks, lang)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3">
              <div className="text-[11px] text-slate-500">{t(lang, 'বাকি দিন', 'Days left')}</div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatNumber(result.remainingDays, lang)}
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 leading-relaxed">
            {t(
              lang,
              'সতর্কবার্তা: এটি WHO-এর গড় জনসংখ্যা পরিসংখ্যানের ওপর ভিত্তি করে একটি সাধারণ শিক্ষামূলক হিসাব মাত্র—ব্যক্তিগত আয়ু জীবনযাপন, স্বাস্থ্য ও প্রকৃতির ওপর নির্ভরশীল।',
              'Disclaimer: Based on approximate WHO population averages for educational reflection only—individual lifespan depends on many personal factors.'
            )}
          </p>
        </>
      )}
    </div>
  );
}
