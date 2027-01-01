import { useMemo, useState } from 'react';
import { ArrowDown, Globe2, Orbit, Sparkles } from 'lucide-react';
import { LIFE_FACTS, PREMIUM_LIFE_FACTS } from '../data/lifeFacts';
import { Lang } from '../types';
import { calculateAge, getTodayDate, toDateInputValue } from '../utils/ageCalc';
import {
  calcCosmicStats,
  calcPlanetaryAges,
  getBirthYearSnapshot,
} from '../utils/funExtras';
import { formatNumber, t, t4, toLocalDigits } from '../utils/i18n';
import { LIFE_FACTS_I18N } from '../i18n/facts';
import { NativeAdSlot } from './NativeAdSlot';
import { PremiumGate } from './PremiumGate';

interface LifeFactsViewProps {
  lang: Lang;
  dob: string;
}

const PLANET_HI: Record<string, string> = {
  mercury: 'बुध',
  venus: 'शुक्र',
  earth: 'पृथ्वी',
  mars: 'मंगल',
  jupiter: 'बृहस्पति',
  saturn: 'शनि',
  uranus: 'यूरेनस',
  neptune: 'नेपच्यून',
};

const PLANET_ES: Record<string, string> = {
  mercury: 'Mercurio',
  venus: 'Venus',
  earth: 'Tierra',
  mars: 'Marte',
  jupiter: 'Júpiter',
  saturn: 'Saturno',
  uranus: 'Urano',
  neptune: 'Neptuno',
};

export function LifeFactsView({ lang, dob }: LifeFactsViewProps) {
  const [expandedId, setExpandedId] = useState<number | null>(1);
  const [expandedProId, setExpandedProId] = useState<number | null>(11);
  const todayStr = toDateInputValue(getTodayDate());
  const age = useMemo(() => calculateAge(dob, todayStr), [dob, todayStr]);

  const ageInYears = age?.isValid ? age.totalDays / 365.25 : 0;
  const planetaryAges = useMemo(
    () => (age?.isValid ? calcPlanetaryAges(age.totalDays) : []),
    [age]
  );
  const cosmicStats = useMemo(
    () =>
      age?.isValid ? calcCosmicStats(age.dob, age.asOf, age.totalDays) : null,
    [age]
  );
  const birthSnapshot = useMemo(
    () => (age?.isValid ? getBirthYearSnapshot(age.dob.getFullYear()) : null),
    [age]
  );

  const formatPersonal = (value: number, unit: 'years' | 'days' | 'hours' | 'count') => {
    if (unit === 'years') {
      const yrs = value.toFixed(1);
      return `${toLocalDigits(yrs, lang)} ${t(lang, 'বছর', 'years')}`;
    }
    if (unit === 'days') {
      return `${formatNumber(value, lang)} ${t(lang, 'দিন', 'days')}`;
    }
    if (unit === 'hours') {
      return `${formatNumber(value, lang)} ${t(lang, 'ঘণ্টা', 'hours')}`;
    }
    return formatNumber(value, lang);
  };

  return (
    <div className="animate-panel">
      {/* Navy header bar */}
      <div className="bg-navy-800 navy-curve-bottom pt-5 pb-8 -mx-4 px-4 sm:mx-0 sm:px-8 sm:rounded-b-3xl shadow-md mb-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            {t(lang, 'আমাদের জীবন নিয়ে মজার তথ্য', 'Facts About Our Lives')}
          </h1>
          {age?.isValid && (
            <p className="text-sm text-sky-100 mt-1.5 tabular-nums">
              {t4(
                lang,
                `অন্য গ্রহে আপনার বয়স ও ${toLocalDigits(age.ymd.years, 'bn')} বছরের মজার হিসাব`,
                `See your age on other planets, cosmic stats & estimates for your ${age.ymd.years} years`,
                `अन्य ग्रहों पर आपकी आयु और ${age.ymd.years} वर्षों के रोचक आँकड़े`,
                `Mira tu edad en otros planetas y datos para tus ${age.ymd.years} años`
              )}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto space-y-6">
        {!age?.isValid && (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-amber-200">
            <p className="text-sm text-amber-900 font-medium">
              {t(
                lang,
                'আপনার ব্যক্তিগত হিসাব ও প্রিমিয়াম রিপোর্ট দেখতে ক্যালকুলেটর ট্যাবে আজকের বা আগের একটি সঠিক জন্ম তারিখ নির্বাচন করুন।',
                'Select a valid past birth date in the Calculator tab to see your cosmic profile and personal estimates.'
              )}
            </p>
          </div>
        )}

        {/* Premium 1: Age on Other Planets */}
        {planetaryAges.length > 0 && (
          <PremiumGate
            lang={lang}
            featureKey="planetary"
            compact
            titleBn="অন্য গ্রহে আপনার বয়স"
            titleEn="Your Age on Other Planets"
            descriptionBn="বুধ, শুক্র, মঙ্গল, বৃহস্পতি ও শনিসহ সৌরজগতের ৮টি গ্রহে আপনার বয়স কত দেখুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
            descriptionEn="See how old you are on Mercury, Venus, Mars, Jupiter, Saturn & all 8 planets. Watch a short video to open."
          >
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70">
              <div className="pb-3 border-b border-slate-100 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-base sm:text-lg font-semibold text-navy-900">
                  {t(lang, 'অন্য গ্রহে আপনার বয়স', 'Your age on other planets')}
                </h2>
                <span className="text-xs text-slate-500">
                  {t(lang, 'গ্রহের কক্ষপথের বছর অনুযায়ী', 'Measured in planetary years')}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {planetaryAges.map((planet) => (
                  <div
                    key={planet.id}
                    className="rounded-xl bg-slate-50 p-3.5 text-center border border-slate-100"
                  >
                    <div
                      className="w-7 h-7 rounded-full mx-auto mb-2"
                      style={{ backgroundColor: planet.color }}
                      aria-hidden="true"
                    />
                    <div className="text-xs font-medium text-slate-500">
                      {t4(
                        lang,
                        planet.nameBn,
                        planet.nameEn,
                        PLANET_HI[planet.id] ?? planet.nameEn,
                        PLANET_ES[planet.id] ?? planet.nameEn
                      )}
                    </div>
                    <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5 leading-tight">
                      {toLocalDigits(planet.ageYears, lang)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {t(lang, 'বছর', 'years')}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </PremiumGate>
        )}

        {/* Premium 2: Cosmic & Moon Report */}
        {cosmicStats && age?.isValid && (
          <PremiumGate
            lang={lang}
            featureKey="cosmic_report"
            compact
            titleBn="ব্যক্তিগত মহাজাগতিক ও চাঁদের রিপোর্ট"
            titleEn="Cosmic & Birth Moon Report"
            descriptionBn="আপনার জন্মদিনে চাঁদের দশা, সূর্যের চারপাশে পৃথিবীর ঘূর্ণন দূরত্ব, দেখা পূর্ণিমা ও বিশ্ব জনসংখ্যার পরিবর্তন। ভিডিও অ্যাড দেখে ওপেন করুন।"
            descriptionEn="Moon phase at birth, Earth's orbital distance traveled, full moons seen, and global population change. Watch a short video to open."
          >
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70 space-y-4">
              <div className="pb-3 border-b border-slate-100 flex items-center gap-2">
                <Orbit className="w-5 h-5 text-navy-800" />
                <h2 className="text-base sm:text-lg font-semibold text-navy-900">
                  {t(lang, 'ব্যক্তিগত মহাজাগতিক ও চাঁদের রিপোর্ট', 'Cosmic & Birth Moon Report')}
                </h2>
              </div>

              <div className="rounded-xl bg-navy-800 text-white p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-sky-200">
                    {t(lang, 'আপনার জন্মের রাতে চাঁদের দশা', 'Moon Phase on Your Birth Date')}
                  </div>
                  <div className="text-xl sm:text-2xl font-bold mt-1">
                    {cosmicStats.moonOnBirth.emoji}{' '}
                    {t4(
                      lang,
                      cosmicStats.moonOnBirth.nameBn,
                      cosmicStats.moonOnBirth.nameEn,
                      cosmicStats.moonOnBirth.nameHi,
                      cosmicStats.moonOnBirth.nameEs
                    )}
                  </div>
                </div>
                <div className="text-right tabular-nums">
                  <div className="text-xs text-sky-200">
                    {t(lang, 'আলোকিত অংশ', 'Illumination')}
                  </div>
                  <div className="text-2xl font-bold">
                    {toLocalDigits(cosmicStats.moonOnBirth.illuminationPercent, lang)}%
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center tabular-nums">
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <div className="text-[11px] text-slate-500">
                    {t(lang, 'সূর্যের কক্ষপথে ভ্রমণ', 'Earth Orbit Traveled')}
                  </div>
                  <div className="text-lg font-bold text-navy-900 mt-1">
                    {formatNumber(cosmicStats.earthOrbitMillionKm, lang)}M
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t(lang, 'কিমি (কোটি ≈)', 'km')}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <div className="text-[11px] text-slate-500">
                    {t(lang, 'দেখা পূর্ণিমা', 'Full Moons Seen')}
                  </div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {formatNumber(cosmicStats.fullMoonsSeen, lang)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t(lang, 'বার', 'cycles')}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <div className="text-[11px] text-slate-500">
                    {t(lang, 'পেরিয়ে আসা লিপ ডে', 'Leap Days Lived')}
                  </div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {formatNumber(cosmicStats.leapDaysLived, lang)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t(lang, '২৯ ফেব্রুয়ারি', 'Feb 29s')}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100">
                  <div className="text-[11px] text-slate-500">
                    {t(lang, 'মৌসুম পরিবর্তন', 'Seasons Changed')}
                  </div>
                  <div className="text-lg font-bold text-slate-900 mt-1">
                    {formatNumber(cosmicStats.seasonsChanged, lang)}
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {t(lang, 'বার', 'seasons')}
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm tabular-nums">
                <div>
                  <div className="text-slate-500">
                    {t(lang, 'পৃথিবীর জনসংখ্যা (আনুমানিক)', 'Approx. World Population')}
                  </div>
                  <div className="font-semibold text-slate-900 mt-0.5">
                    {t4(
                      lang,
                      `জন্মের সময় ~${toLocalDigits(cosmicStats.popAtBirthBillions, 'bn')} বিলিয়ন → আজ ~${toLocalDigits(cosmicStats.popNowBillions, 'bn')} বিলিয়ন`,
                      `At birth ~${cosmicStats.popAtBirthBillions}B → Today ~${cosmicStats.popNowBillions}B`,
                      `जन्म के समय ~${cosmicStats.popAtBirthBillions}B → आज ~${cosmicStats.popNowBillions}B`,
                      `Al nacer ~${cosmicStats.popAtBirthBillions}B → Hoy ~${cosmicStats.popNowBillions}B`
                    )}
                  </div>
                </div>
                <div className="font-bold text-navy-800">
                  +{toLocalDigits(cosmicStats.popAddedBillions, lang)}{' '}
                  {t(lang, 'বিলিয়ন বৃদ্ধি', 'B added')}
                </div>
              </div>
            </section>
          </PremiumGate>
        )}

        {/* Premium 3: Birth Year Snapshot */}
        {birthSnapshot && age?.isValid && (
          <PremiumGate
            lang={lang}
            featureKey="birth_year_snapshot"
            compact
            titleBn="আপনার জন্মদশকের বিশ্ব-চিত্র"
            titleEn="Your Birth Decade Snapshot"
            descriptionBn="আপনার জন্মসালের দশকে প্রযুক্তি, বিশ্ব ইতিহাস ও সময়ের প্রধান পরিবর্তনগুলো জানুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
            descriptionEn="Explore the defining tech, culture, and world milestones of the decade you were born. Watch a short video to open."
          >
            <section className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70 space-y-3">
              <div className="pb-3 border-b border-slate-100 flex items-center gap-2">
                <Globe2 className="w-5 h-5 text-navy-800" />
                <h2 className="text-base sm:text-lg font-semibold text-navy-900">
                  {t4(
                    lang,
                    `${birthSnapshot.decadeLabelBn} — ${birthSnapshot.eraBn}`,
                    `${birthSnapshot.decadeLabelEn} — ${birthSnapshot.eraEn}`,
                    `${birthSnapshot.decadeLabelHi} — ${birthSnapshot.eraHi}`,
                    `${birthSnapshot.decadeLabelEs} — ${birthSnapshot.eraEs}`
                  )}
                </h2>
              </div>
              <p className="text-sm text-slate-700">
                <strong className="text-slate-900">
                  {t(lang, 'প্রযুক্তির অবস্থা: ', 'Everyday Tech: ')}
                </strong>
                {t4(lang, birthSnapshot.techBn, birthSnapshot.techEn, birthSnapshot.techHi, birthSnapshot.techEs)}
              </p>
              <ul className="space-y-1.5 text-sm text-slate-600 list-disc pl-5">
                {t4(
                  lang,
                  birthSnapshot.highlightsBn,
                  birthSnapshot.highlightsEn,
                  birthSnapshot.highlightsHi,
                  birthSnapshot.highlightsEs
                ).map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>
            </section>
          </PremiumGate>
        )}

        <NativeAdSlot placementId="life_facts_feed" height={110} />

        {/* Free Numbered Fact Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LIFE_FACTS.map((fact, idx) => {
            const isOpen = expandedId === fact.id;
            const personalVal = ageInYears * fact.perYearValue;
            const accents = [
              { num: 'text-sky-700 dark:text-sky-300', ring: 'border-sky-200 dark:border-sky-700/60 text-sky-800 dark:text-sky-200' },
              { num: 'text-emerald-700 dark:text-emerald-300', ring: 'border-emerald-200 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-200' },
              { num: 'text-amber-600 dark:text-amber-300', ring: 'border-amber-200 dark:border-amber-700/60 text-amber-800 dark:text-amber-200' },
              { num: 'text-indigo-700 dark:text-indigo-300', ring: 'border-indigo-200 dark:border-indigo-700/60 text-indigo-800 dark:text-indigo-200' },
              { num: 'text-rose-600 dark:text-rose-300', ring: 'border-rose-200 dark:border-rose-700/60 text-rose-800 dark:text-rose-200' },
              { num: 'text-teal-700 dark:text-teal-300', ring: 'border-teal-200 dark:border-teal-700/60 text-teal-800 dark:text-teal-200' },
            ];
            const accent = accents[idx % accents.length];

            return (
              <article
                key={fact.id}
                onClick={() => setExpandedId(isOpen ? null : fact.id)}
                className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70 hover:border-navy-600/35 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                  <span className={`text-5xl font-bold tabular-nums leading-none ${accent.num}`}>
                    {toLocalDigits(fact.id, lang)}
                  </span>
                  <span
                    className={`w-11 h-11 rounded-full border-2 flex items-center justify-center transition-all duration-200 shrink-0 ${
                      isOpen
                        ? 'rotate-180 bg-navy-800 border-navy-800 text-white'
                        : accent.ring
                    }`}
                  >
                    <ArrowDown className="w-5 h-5" strokeWidth={2.4} />
                  </span>
                </div>

                <h2 className="text-lg font-bold text-slate-900 mt-4">
                  {t4(
                    lang,
                    fact.titleBn,
                    fact.titleEn,
                    LIFE_FACTS_I18N[fact.id]?.hi.title ?? fact.titleEn,
                    LIFE_FACTS_I18N[fact.id]?.es.title ?? fact.titleEn
                  )}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {t4(
                    lang,
                    fact.bodyBn,
                    fact.bodyEn,
                    LIFE_FACTS_I18N[fact.id]?.hi.body ?? fact.bodyEn,
                    LIFE_FACTS_I18N[fact.id]?.es.body ?? fact.bodyEn
                  )}
                </p>

                {isOpen && age?.isValid && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">
                      {t4(
                        lang,
                        fact.personalLabelBn,
                        fact.personalLabelEn,
                        LIFE_FACTS_I18N[fact.id]?.hi.personalLabel ?? fact.personalLabelEn,
                        LIFE_FACTS_I18N[fact.id]?.es.personalLabel ?? fact.personalLabelEn
                      )}
                    </span>
                    <span className="text-base font-bold text-navy-800 tabular-nums shrink-0">
                      {formatPersonal(personalVal, fact.unit)}
                    </span>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Premium 4: 10 Deep Personal Life Stats Pack */}
        <PremiumGate
          lang={lang}
          featureKey="deep_life_stats"
          titleBn="গভীর জীবন-পরিসংখ্যান (১০টি অতিরিক্ত কার্ড)"
          titleEn="Deep Life Stats Pack (10 Extra Cards)"
          descriptionBn="রক্ত পাম্প (লিটার), চুল ও নখের বৃদ্ধি, হাঁটার দূরত্ব, গৃহীত বাতাস ও বলা শব্দসংখ্যাসহ ১০টি বিস্তারিত ব্যক্তিগত হিসাব। ভিডিও অ্যাড দেখে ওপেন করুন।"
          descriptionEn="Blood pumped, hair & nail growth, km walked, air inhaled, words spoken & 5 more personalized estimates. Watch a short video to open."
        >
          <section className="space-y-4">
            <div className="flex items-center gap-2 px-1">
              <Sparkles className="w-5 h-5 text-navy-800" />
              <h2 className="text-lg font-bold text-navy-900">
                {t(lang, 'গভীর জীবন-পরিসংখ্যান (প্রিমিয়াম প্যাক)', 'Deep Life Stats (Premium Pack)')}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PREMIUM_LIFE_FACTS.map((fact) => {
                const isOpen = expandedProId === fact.id;
                const personalVal = ageInYears * fact.perYearValue;

                return (
                  <article
                    key={fact.id}
                    onClick={() => setExpandedProId(isOpen ? null : fact.id)}
                    className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200/70 hover:border-navy-600/40 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-100">
                      <span className="text-5xl font-bold text-slate-800 tabular-nums leading-none">
                        {toLocalDigits(fact.id, lang)}
                      </span>
                      <span
                        className={`w-12 h-12 rounded-full border-2 border-slate-700 flex items-center justify-center text-slate-800 transition-transform duration-200 shrink-0 ${
                          isOpen ? 'rotate-180 bg-navy-800 border-navy-800 text-white' : ''
                        }`}
                      >
                        <ArrowDown className="w-6 h-6" strokeWidth={2.5} />
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 mt-4">
                      {t4(
                        lang,
                        fact.titleBn,
                        fact.titleEn,
                        LIFE_FACTS_I18N[fact.id]?.hi.title ?? fact.titleEn,
                        LIFE_FACTS_I18N[fact.id]?.es.title ?? fact.titleEn
                      )}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {t4(
                        lang,
                        fact.bodyBn,
                        fact.bodyEn,
                        LIFE_FACTS_I18N[fact.id]?.hi.body ?? fact.bodyEn,
                        LIFE_FACTS_I18N[fact.id]?.es.body ?? fact.bodyEn
                      )}
                    </p>

                    {isOpen && age?.isValid && (
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-3">
                        <span className="text-xs font-medium text-slate-500">
                          {t4(
                            lang,
                            fact.personalLabelBn,
                            fact.personalLabelEn,
                            LIFE_FACTS_I18N[fact.id]?.hi.personalLabel ?? fact.personalLabelEn,
                            LIFE_FACTS_I18N[fact.id]?.es.personalLabel ?? fact.personalLabelEn
                          )}
                        </span>
                        <span className="text-base font-bold text-navy-800 tabular-nums shrink-0">
                          {formatPersonal(personalVal, fact.unit)}
                        </span>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        </PremiumGate>
      </div>
    </div>
  );
}
