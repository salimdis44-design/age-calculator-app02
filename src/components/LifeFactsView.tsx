import { useMemo, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { LIFE_FACTS } from '../data/lifeFacts';
import { Lang } from '../types';
import { calculateAge, getTodayDate, toDateInputValue } from '../utils/ageCalc';
import { calcPlanetaryAges } from '../utils/funExtras';
import { formatNumber, t, toLocalDigits } from '../utils/i18n';
import { NativeAdSlot } from './NativeAdSlot';
import { PremiumGate } from './PremiumGate';

interface LifeFactsViewProps {
  lang: Lang;
  dob: string;
}

export function LifeFactsView({ lang, dob }: LifeFactsViewProps) {
  const [expandedId, setExpandedId] = useState<number | null>(1);
  const todayStr = toDateInputValue(getTodayDate());
  const age = useMemo(() => calculateAge(dob, todayStr), [dob, todayStr]);

  const ageInYears = age?.isValid ? age.totalDays / 365.25 : 0;
  const planetaryAges = useMemo(
    () => (age?.isValid ? calcPlanetaryAges(age.totalDays) : []),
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
      {/* Navy header bar matching Screenshot 2 */}
      <div className="bg-navy-800 navy-curve-bottom pt-5 pb-8 -mx-4 px-4 sm:mx-0 sm:px-8 sm:rounded-b-3xl shadow-md mb-6">
        <div className="max-w-3xl mx-auto text-center">
          <h1 className="text-2xl sm:text-3xl font-semibold text-white">
            {t(lang, 'আমাদের জীবন নিয়ে মজার তথ্য', 'Facts About Our Lives')}
          </h1>
          {age?.isValid && (
            <p className="text-sm text-sky-100 mt-1.5 tabular-nums">
              {t(
                lang,
                `অন্য গ্রহে আপনার বয়স ও ${toLocalDigits(age.ymd.years, 'bn')} বছরের মজার হিসাব`,
                `See your age on other planets & estimates for your ${age.ymd.years} years`
              )}
            </p>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto space-y-6">
        {/* New Feature: Age on Other Planets */}
        {!age?.isValid && (
          <div className="bg-white rounded-2xl p-6 text-center shadow-sm border border-amber-200">
            <p className="text-sm text-amber-900 font-medium">
              {t(
                lang,
                'আপনার ব্যক্তিগত হিসাব ও অন্য গ্রহে বয়স দেখতে ক্যালকুলেটর ট্যাবে আজকের বা আগের একটি সঠিক জন্ম তারিখ নির্বাচন করুন।',
                'Select a valid past birth date in the Calculator tab to see your age on other planets and personal estimates.'
              )}
            </p>
          </div>
        )}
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
                      {lang === 'bn' ? planet.nameBn : planet.nameEn}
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

        <NativeAdSlot placementId="life_facts_feed" height={110} />

        {/* Numbered Fact Cards matching Screenshot 2 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LIFE_FACTS.map((fact) => {
            const isOpen = expandedId === fact.id;
            const personalVal = ageInYears * fact.perYearValue;

            return (
              <article
                key={fact.id}
                onClick={() => setExpandedId(isOpen ? null : fact.id)}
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

                <h2 className="text-lg font-bold text-slate-900 mt-4">
                  {lang === 'bn' ? fact.titleBn : fact.titleEn}
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  {lang === 'bn' ? fact.bodyBn : fact.bodyEn}
                </p>

                {isOpen && age?.isValid && (
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline justify-between gap-3">
                    <span className="text-xs font-medium text-slate-500">
                      {lang === 'bn' ? fact.personalLabelBn : fact.personalLabelEn}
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
      </div>
    </div>
  );
}
