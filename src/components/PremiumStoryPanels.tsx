import { useMemo, useState } from 'react';
import { CalendarHeart, Download, FileText, Gift, Printer, Sparkles } from 'lucide-react';
import { Lang, UserProfile } from '../types';
import {
  calculateAge,
  getTodayDate,
  parseLocalDate,
  toDateInputValue,
} from '../utils/ageCalc';
import { gregorianToHijriApprox } from '../utils/extraTools';
import {
  calcCosmicStats,
  calcPlanetaryAges,
  getBirthFlower,
  getBirthSeason,
  getBirthstone,
  getChineseZodiac,
  getDayOfYear,
  getGeneration,
  getISOWeekNumber,
} from '../utils/funExtras';
import {
  calcLuckyBirthdayRepeats,
  getAnniversaryGift,
  getMilestoneDayDates,
} from '../utils/premiumExtras';
import {
  formatCompactBirthday,
  formatDisplayDate,
  formatNumber,
  formatYMD,
  getWeekdayName,
  t,
  t4,
  toLocalDigits,
} from '../utils/i18n';
import { exportCanvasPng } from '../utils/shareCard';
import { DateSelectorBar } from './DateSelectorBar';

/* -------------------------------------------------------------------------- */
/* 4. Relationship / Wedding Anniversary Milestones                           */
/* -------------------------------------------------------------------------- */
export function AnniversaryPanel({
  lang,
}: {
  lang: Lang;
}) {
  const today = useMemo(() => getTodayDate(), []);
  const todayStr = toDateInputValue(today);
  const [label, setLabel] = useState('');
  const [startDateStr, setStartDateStr] = useState(() => {
    const d = new Date(today.getFullYear() - 3, today.getMonth(), today.getDate());
    return toDateInputValue(d);
  });

  const info = useMemo(() => {
    const age = calculateAge(startDateStr, todayStr);
    const start = parseLocalDate(startDateStr);
    if (!age || !age.isValid || !start) return null;
    const completedYears = age.ymd.years;
    const nextYear = completedYears + 1;
    const currentGift = completedYears > 0 ? getAnniversaryGift(completedYears) : null;
    const nextGift = getAnniversaryGift(nextYear);
    const dayMilestones = getMilestoneDayDates(start, today);
    return { age, start, completedYears, nextYear, currentGift, nextGift, dayMilestones };
  }, [startDateStr, todayStr, today]);

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <input
          type="text"
          maxLength={40}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder={t(
            lang,
            'দম্পতি বা সম্পর্কের নাম (ঐচ্ছিক)',
            'Couple or relationship title (optional)'
          )}
          className="w-full min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
        />
        <DateSelectorBar
          idPrefix="anniv-date"
          lang={lang}
          label={t(lang, 'বিবাহ / সম্পর্কের শুরুর তারিখ', 'Wedding / anniversary date')}
          value={startDateStr}
          onChange={setStartDateStr}
          minYear={1940}
          maxYear={Number(todayStr.slice(0, 4))}
          variant="field"
          showWeekday
        />
      </div>

      {!info ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'অতীত বা আজকের একটি সঠিক তারিখ নির্বাচন করুন।', 'Choose today or an earlier valid date.')}
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-gradient-to-br from-[#0A3154] to-[#145085] text-white p-5">
            <div className="flex items-center gap-2 text-xs text-amber-200 font-medium">
              <CalendarHeart className="w-4 h-4 shrink-0" />
              <span>{label.trim() || t(lang, 'একসাথে পথচলার হিসাব', 'Time together')}</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-2 tabular-nums">
              {formatYMD(info.age.ymd.years, info.age.ymd.months, info.age.ymd.days, lang)}
            </div>
            <div className="mt-3 pt-3 border-t border-white/15 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-sky-100 tabular-nums">
              <span>
                {formatNumber(info.age.totalDays, lang)} {t(lang, 'দিন', 'days')}
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>
                {formatNumber(info.age.totalWeeks, lang)} {t(lang, 'সপ্তাহ', 'weeks')}
              </span>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span>
                {formatNumber(info.age.totalHours, lang)} {t(lang, 'ঘণ্টা', 'hours')}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-900">
                <Gift className="w-4 h-4 text-amber-600" />
                {t(
                  lang,
                  `${toLocalDigits(info.nextYear, 'bn')}তম বার্ষিকীর উপহার থিম`,
                  `${info.nextYear}${info.nextYear === 1 ? 'st' : info.nextYear === 2 ? 'nd' : info.nextYear === 3 ? 'rd' : 'th'} Anniversary Gift`,
                  `${info.nextYear}वीं सालगिरह का उपहार थीम`,
                  `Regalo de aniversario n.º ${info.nextYear}`
                )}
              </span>
              <span className="text-xs font-medium text-slate-500 tabular-nums">
                {info.age.nextBirthday.isToday
                  ? t(lang, 'আজই!', 'Today!')
                  : t(
                      lang,
                      `${toLocalDigits(info.age.nextBirthday.daysRemaining, 'bn')} দিন বাকি`,
                      `${info.age.nextBirthday.daysRemaining}d left`,
                      `${info.age.nextBirthday.daysRemaining} दिन बाकी`,
                      `faltan ${info.age.nextBirthday.daysRemaining}d`
                    )}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                <div className="text-slate-500">{t(lang, 'ঐতিহ্যবাহী', 'Traditional')}</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {lang === 'bn' ? info.nextGift.nameBn : info.nextGift.nameEn}
                </div>
              </div>
              <div className="rounded-lg bg-white border border-slate-200/80 p-2.5">
                <div className="text-slate-500">{t(lang, 'আধুনিক', 'Modern')}</div>
                <div className="font-semibold text-slate-900 mt-0.5">
                  {lang === 'bn' ? info.nextGift.modernBn : info.nextGift.modernEn}
                </div>
              </div>
            </div>
            {info.currentGift && (
              <div className="text-[11px] text-slate-600">
                {t(lang, 'সর্বশেষ অতিক্রান্ত:', 'Most recent milestone:')}{' '}
                <strong className="font-semibold text-slate-800">
                  {toLocalDigits(info.completedYears, lang)} {t(lang, 'বছর', 'yrs')} —{' '}
                  {lang === 'bn' ? info.currentGift.nameBn : info.currentGift.nameEn}
                </strong>
              </div>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              {t(lang, 'বিশেষ দিনের মাইলফলক', 'Special Day Milestones')}
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {info.dayMilestones.slice(0, 8).map((m) => (
                <div
                  key={m.days}
                  className={`rounded-xl px-3 py-2.5 border text-xs ${
                    m.isPast
                      ? 'bg-emerald-50/60 border-emerald-200/70'
                      : 'bg-slate-50 border-slate-200/80'
                  }`}
                >
                  <div className="font-bold text-slate-900 tabular-nums">
                    {formatNumber(m.days, lang)} {t(lang, 'দিন', 'Days')}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-0.5 tabular-nums">
                    {formatCompactBirthday(m.date, lang)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Lucky Days, Golden Birthday & Exact Weekday Repeats                     */
/* -------------------------------------------------------------------------- */
export function LuckyRepeatsPanel({
  lang,
  defaultDob,
}: {
  lang: Lang;
  defaultDob: string;
}) {
  const today = useMemo(() => getTodayDate(), []);
  const todayStr = toDateInputValue(today);
  const [dobStr, setDobStr] = useState(defaultDob || '1995-01-01');

  const data = useMemo(() => {
    const dob = parseLocalDate(dobStr);
    if (!dob || dob > today) return null;
    return calcLuckyBirthdayRepeats(dob, today);
  }, [dobStr, today]);

  return (
    <div className="space-y-4">
      <DateSelectorBar
        idPrefix="lr-dob"
        lang={lang}
        label={t(lang, 'জন্মতারিখ', 'Birth date')}
        value={dobStr}
        onChange={setDobStr}
        minYear={1920}
        maxYear={Number(todayStr.slice(0, 4))}
        variant="field"
        showWeekday
      />

      {!data ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'সঠিক জন্মতারিখ নির্বাচন করুন।', 'Choose a valid past birth date.')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-amber-50/80 border border-amber-200/80 p-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                <Sparkles className="w-4 h-4" />
                {t(lang, 'গোল্ডেন বার্থডে', 'Golden Birthday')}
              </div>
              <div className="text-lg font-bold text-slate-900 mt-1.5 tabular-nums">
                {formatDisplayDate(data.goldenDate, lang)}
              </div>
              <div className="text-xs text-slate-600 mt-1 tabular-nums">
                {t(
                  lang,
                  `বয়স হবে ${toLocalDigits(data.goldenAge, 'bn')} বছর (${data.goldenIsPast ? 'পার হয়েছে' : 'আসন্ন'})`,
                  `Turning age ${data.goldenAge} (${data.goldenIsPast ? 'passed' : 'upcoming'})`,
                  `आयु ${data.goldenAge} वर्ष (${data.goldenIsPast ? 'बीत चुका' : 'आगामी'})`,
                  `Cumples ${data.goldenAge} años (${data.goldenIsPast ? 'pasado' : 'próximo'})`
                )}
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4">
              <div className="text-xs font-semibold text-navy-800">
                {t(lang, 'পরবর্তী হাফ-বার্থডে', 'Next Half-Birthday')}
              </div>
              <div className="text-lg font-bold text-slate-900 mt-1.5 tabular-nums">
                {formatDisplayDate(data.halfBirthday, lang)}
              </div>
              <div className="text-xs text-slate-600 mt-1">
                {getWeekdayName(data.halfBirthday.getDay(), lang)}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200/80 p-4">
            <h4 className="text-sm font-semibold text-navy-900 mb-2.5">
              {t(
                lang,
                `আবার ${getWeekdayName(data.birthWeekday, 'bn')}-এ জন্মদিন পড়বে যেসব বছরে`,
                `Upcoming birthdays on ${getWeekdayName(data.birthWeekday, 'en')} (birth weekday)`,
                `${getWeekdayName(data.birthWeekday, 'hi')} को आने वाले अगले जन्मदिन`,
                `Próximos cumpleaños en ${getWeekdayName(data.birthWeekday, 'es')}`
              )}
            </h4>
            {data.sameWeekdayUpcoming.length === 0 ? (
              <p className="text-xs text-slate-500">
                {t(lang, 'পরবর্তী ৩৫ বছরে মেলেনি।', 'None found in the next 35 years.')}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {data.sameWeekdayUpcoming.map((item) => (
                  <div
                    key={item.year}
                    className="rounded-lg bg-slate-50 border border-slate-200/70 px-3 py-2 text-center"
                  >
                    <div className="text-sm font-bold text-navy-900 tabular-nums">
                      {toLocalDigits(item.year, lang)}
                    </div>
                    <div className="text-[11px] text-slate-600 tabular-nums">
                      {t(lang, `${toLocalDigits(item.age, 'bn')} বছর`, `Age ${item.age}`, `आयु ${item.age}`, `${item.age} años`)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {data.friday13Upcoming.length > 0 && (
            <div className="rounded-xl bg-indigo-50/70 border border-indigo-200/70 px-4 py-3 text-xs text-indigo-900">
              <strong>{t(lang, 'শুক্রবার ১৩ তারিখ জন্মদিন:', 'Friday the 13th Birthdays:')}</strong>{' '}
              <span className="tabular-nums">
                {data.friday13Upcoming.map((x) => toLocalDigits(x.year, lang)).join(', ')}
              </span>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-2">
              {t(lang, 'পরবর্তী ১০টি জন্মদিন', 'Next 10 Birthdays')}
            </h4>
            <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 bg-white overflow-hidden">
              {data.allUpcoming.map((occ) => (
                <div
                  key={occ.year}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {toLocalDigits(occ.year, lang)} ·{' '}
                    <span className="font-normal text-slate-600">
                      {getWeekdayName(occ.weekday, lang)}
                    </span>
                  </span>
                  <span className="text-slate-600 tabular-nums">
                    {t(lang, `${toLocalDigits(occ.age, 'bn')} বছর`, `Age ${occ.age}`, `आयु ${occ.age}`, `${occ.age} años`)}
                    {occ.isSameWeekday ? (
                      <span className="ml-1.5 font-semibold text-navy-800">★</span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Full Personal Life Report Card (Printable A4 / PNG Export)              */
/* -------------------------------------------------------------------------- */
export function LifeReportPanel({
  lang,
  defaultDob,
  userProfile,
  onNotify,
}: {
  lang: Lang;
  defaultDob: string;
  userProfile: UserProfile | null;
  onNotify: (msg: string) => void;
}) {
  const today = useMemo(() => getTodayDate(), []);
  const todayStr = toDateInputValue(today);
  const [name, setName] = useState(userProfile?.name || '');
  const [dobStr, setDobStr] = useState(defaultDob || userProfile?.dob || '1995-01-01');

  const report = useMemo(() => {
    const dob = parseLocalDate(dobStr);
    const age = calculateAge(dobStr, todayStr);
    if (!dob || !age || !age.isValid) return null;
    const hijri = gregorianToHijriApprox(dob);
    const cosmic = calcCosmicStats(dob, today, age.totalDays);
    const planets = calcPlanetaryAges(age.totalDays);
    return {
      dob,
      age,
      hijri,
      cosmic,
      planets,
      generation: getGeneration(dob.getFullYear(), lang),
      chineseZodiac: getChineseZodiac(dob.getFullYear(), lang),
      birthstone: getBirthstone(dob.getMonth(), lang),
      birthFlower: getBirthFlower(dob.getMonth(), lang),
      birthSeason: getBirthSeason(dob.getMonth(), lang),
      dayOfYear: getDayOfYear(dob),
      isoWeek: getISOWeekNumber(dob),
    };
  }, [dobStr, todayStr, today, lang]);

  const handleDownloadPng = async () => {
    if (!report) return;
    const w = 1080;
    const h = 1440;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Luxury clean light editorial background
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, w, h);

    // Header band
    const grad = ctx.createLinearGradient(0, 0, w, 260);
    grad.addColorStop(0, '#0A3154');
    grad.addColorStop(1, '#145085');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, 260);

    const ff = 'Inter, "Noto Sans Bengali", "Noto Sans Devanagari", system-ui, sans-serif';
    ctx.fillStyle = '#FDE68A';
    ctx.font = `600 24px ${ff}`;
    ctx.textAlign = 'center';
    ctx.fillText(
      t4(lang, 'ব্যক্তিগত লাইফ রিপোর্ট কার্ড', 'PERSONAL LIFE REPORT', 'व्यक्तिगत जीवन रिपोर्ट', 'INFORME PERSONAL DE VIDA'),
      w / 2,
      78
    );

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `700 50px ${ff}`;
    ctx.fillText(
      name.trim() || t4(lang, 'বয়স ক্যালকুলেটর', 'Life Summary', 'आयु कैलकुलेटर', 'Resumen de Vida'),
      w / 2,
      148
    );

    ctx.fillStyle = '#BAE6FD';
    ctx.font = `500 28px ${ff}`;
    ctx.fillText(
      `${formatYMD(report.age.ymd.years, report.age.ymd.months, report.age.ymd.days, lang)}`,
      w / 2,
      204
    );

    // Card rows
    const drawRow = (label: string, value: string, y: number) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.roundRect(64, y, w - 128, 86, 18);
      ctx.fill();
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748B';
      ctx.font = `500 24px ${ff}`;
      ctx.fillText(label, 98, y + 51);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#0F172A';
      ctx.font = `700 26px ${ff}`;
      ctx.fillText(value, w - 98, y + 52);
    };

    const rows: Array<[string, string]> = [
      [t(lang, 'জন্ম তারিখ', 'Date of Birth'), formatDisplayDate(report.dob, lang)],
      [t(lang, 'জন্মবার', 'Born On'), getWeekdayName(report.age.birthDayOfWeek, lang)],
      [t(lang, 'মোট দিন', 'Total Days Lived'), `${formatNumber(report.age.totalDays, lang)} ${t(lang, 'দিন', 'days')}`],
      [t(lang, 'রাশি ও চীনা রাশি', 'Zodiac / Chinese'), `${t(lang, report.age.zodiac.nameBn, report.age.zodiac.nameEn)} · ${report.chineseZodiac}`],
      [t(lang, 'প্রজন্ম', 'Generation'), report.generation],
      [t(lang, 'জন্মরত্ন ও ফুল', 'Birthstone & Flower'), `${report.birthstone} · ${report.birthFlower}`],
      [t(lang, 'জন্ম ঋতু / সপ্তাহ', 'Season / ISO Week'), `${report.birthSeason} · W${toLocalDigits(report.isoWeek, lang)}`],
      [t(lang, 'জন্মদিনের চাঁদ', 'Birth Moon Phase'), `${report.cosmic.moonOnBirth.emoji} ${t4(lang, report.cosmic.moonOnBirth.nameBn, report.cosmic.moonOnBirth.nameEn, report.cosmic.moonOnBirth.nameHi, report.cosmic.moonOnBirth.nameEs)}`],
      [t(lang, 'মঙ্গল গ্রহে বয়স', 'Age on Mars'), `${toLocalDigits(report.planets.find((p) => p.id === 'mars')?.ageYears || '0', lang)} ${t(lang, 'বছর', 'yrs')}`],
      [t(lang, 'পৃথিবীর কক্ষপথ ভ্রমণ', 'Earth Orbit Traveled'), `${formatNumber(report.cosmic.earthOrbitMillionKm, lang)}M km`],
    ];

    rows.forEach((r, idx) => drawRow(r[0], r[1], 304 + idx * 102));

    // Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748B';
    ctx.font = '500 20px Inter, system-ui, sans-serif';
    ctx.fillText(
      `Age Calculator · ${formatDisplayDate(today, lang)}`,
      w / 2,
      h - 48
    );

    const outcome = await exportCanvasPng(
      canvas,
      `life-report-${dobStr}.png`,
      t4(lang, 'লাইফ রিপোর্ট', 'Life Report', 'जीवन रिपोर्ट', 'Informe de vida')
    );
    if (outcome === 'shared') {
      onNotify(t(lang, 'কার্ড শেয়ার করা হয়েছে', 'Age card shared'));
    } else if (outcome === 'downloaded') {
      onNotify(t(lang, 'লাইফ রিপোর্ট PNG ডাউনলোড হয়েছে', 'Life report PNG downloaded'));
    } else {
      onNotify(t(lang, 'কার্ড তৈরি হয়নি, আবার চেষ্টা করুন', 'Could not save card, please retry'));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="rep-name" className="block text-sm font-medium text-slate-700 mb-1.5">
            {t(lang, 'নাম (রিপোর্টে দেখাবে)', 'Name (for report)')}
          </label>
          <input
            id="rep-name"
            type="text"
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t(lang, 'আপনার নাম লিখুন', 'Enter your name')}
            className="w-full min-h-[46px] px-4 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm"
          />
        </div>
        <DateSelectorBar
          idPrefix="rep-dob"
          lang={lang}
          label={t(lang, 'জন্মতারিখ', 'Birth date')}
          value={dobStr}
          onChange={setDobStr}
          minYear={1920}
          maxYear={Number(todayStr.slice(0, 4))}
          variant="field"
        />
      </div>

      {!report ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'সঠিক জন্মতারিখ নির্বাচন করুন।', 'Choose a valid past birth date.')}
        </div>
      ) : (
        <>
          <article className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs">
            <div className="bg-gradient-to-r from-[#0A3154] to-[#145085] text-white p-5">
              <div className="flex items-center gap-2 text-xs text-amber-200 font-semibold">
                <FileText className="w-4 h-4" />
                <span>{t(lang, 'ব্যক্তিগত লাইফ রিপোর্ট', 'Personal Life Report')}</span>
              </div>
              <div className="text-xl font-bold mt-1.5">
                {name.trim() || t(lang, 'আপনার জীবন সারসংক্ষেপ', 'Your Life Summary')}
              </div>
              <div className="text-sm text-sky-100 mt-1 tabular-nums">
                {formatYMD(report.age.ymd.years, report.age.ymd.months, report.age.ymd.days, lang)}
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs sm:text-sm">
              {[
                [t(lang, 'জন্ম তারিখ', 'Date of Birth'), `${formatDisplayDate(report.dob, lang)} (${getWeekdayName(report.age.birthDayOfWeek, lang)})`],
                [t(lang, 'বাংলা জন্ম তারিখ', 'Bangla DOB'), lang === 'bn' ? `${toLocalDigits(report.age.banglaDob.day, 'bn')} ${report.age.banglaDob.monthNameBn} ${toLocalDigits(report.age.banglaDob.year, 'bn')}` : `${report.age.banglaDob.day} ${report.age.banglaDob.monthNameEn} ${report.age.banglaDob.year}`],
                [t(lang, 'হিজরি (আনুমানিক)', 'Hijri (approx.)'), lang === 'bn' ? `${toLocalDigits(report.hijri.day, 'bn')} ${report.hijri.monthNameBn} ${toLocalDigits(report.hijri.year, 'bn')}` : `${report.hijri.day} ${report.hijri.monthNameEn} ${report.hijri.year} AH`],
                [t(lang, 'মোট জীবনকাল', 'Total Lived'), `${formatNumber(report.age.totalDays, lang)} ${t(lang, 'দিন', 'days')} · ${formatNumber(report.age.totalWeeks, lang)} ${t(lang, 'সপ্তাহ', 'wks')}`],
                [t(lang, 'রাশি ও চীনা রাশি', 'Zodiac & Chinese'), `${t(lang, report.age.zodiac.nameBn, report.age.zodiac.nameEn)} · ${report.chineseZodiac}`],
                [t(lang, 'প্রজন্ম ও ঋতু', 'Generation & Season'), `${report.generation} · ${report.birthSeason}`],
                [t(lang, 'জন্মরত্ন ও ফুল', 'Birthstone & Flower'), `${report.birthstone} · ${report.birthFlower}`],
                [t(lang, 'বছরের দিন / ISO সপ্তাহ', 'Day of Year / Week'), `${toLocalDigits(report.dayOfYear, lang)} · W${toLocalDigits(report.isoWeek, lang)}`],
                [t(lang, 'জন্মদিনের চাঁদ', 'Moon at Birth'), `${report.cosmic.moonOnBirth.emoji} ${t4(lang, report.cosmic.moonOnBirth.nameBn, report.cosmic.moonOnBirth.nameEn, report.cosmic.moonOnBirth.nameHi, report.cosmic.moonOnBirth.nameEs)}`],
                [t(lang, 'পূর্ণিমা দেখেছেন', 'Full Moons Seen'), formatNumber(report.cosmic.fullMoonsSeen, lang)],
              ].map(([k, v]) => (
                <div key={k} className="px-4 py-2.5 flex items-center justify-between gap-3">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-semibold text-slate-900 text-right tabular-nums">{v}</span>
                </div>
              ))}
            </div>
          </article>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{t(lang, 'PNG রিপোর্ট ডাউনলোড', 'Download PNG Report')}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{t(lang, 'প্রিন্ট / PDF সেভ', 'Print / Save PDF')}</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
