import { useMemo, useState } from 'react';
import {
  Baby,
  Check,
  Clock,
  Dog,
  Cat,
  Flag,
  Plus,
  Users,
} from 'lucide-react';
import { Lang, SavedBirthday, UserProfile } from '../types';
import { getTodayDate, toDateInputValue } from '../utils/ageCalc';
import {
  BABY_CHECKLIST_ITEMS,
  DogSize,
  PetSpecies,
  buildFamilyEntriesFromSaved,
  buildLifeMilestones,
  calcBabyAge,
  calcFamilyAgeStats,
  calcPetAge,
  formatShortGap,
} from '../utils/globalTools';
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
import { DateSelectorBar } from './DateSelectorBar';
import { NativeAdSlot } from './NativeAdSlot';

/* -------------------------------------------------------------------------- */
/* 1. Life Milestones Timeline                                                */
/* -------------------------------------------------------------------------- */
export function MilestonesPanel({
  lang,
  defaultDob,
}: {
  lang: Lang;
  defaultDob: string;
}) {
  const todayStr = toDateInputValue(getTodayDate());
  const [dob, setDob] = useState(defaultDob || '1995-01-01');
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'reached'>('all');

  const items = useMemo(() => buildLifeMilestones(dob, todayStr), [dob, todayStr]);
  const nextMilestone = useMemo(() => items.find((m) => !m.isReached) ?? null, [items]);
  const filtered = useMemo(() => {
    if (filter === 'upcoming') return items.filter((m) => !m.isReached);
    if (filter === 'reached') return items.filter((m) => m.isReached);
    return items;
  }, [items, filter]);

  const reachedCount = items.filter((m) => m.isReached).length;

  return (
    <div className="space-y-4">
      <DateSelectorBar
        idPrefix="ms-dob"
        lang={lang}
        label={t(lang, 'জন্মতারিখ নির্বাচন করুন', 'Birth date')}
        value={dob}
        onChange={setDob}
        minYear={1920}
        maxYear={Number(todayStr.slice(0, 4))}
        variant="field"
        showWeekday
      />

      {items.length === 0 ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'সঠিক অতীত জন্মতারিখ দিন।', 'Please pick a valid past birth date.')}
        </div>
      ) : (
        <>
          {nextMilestone && (
            <div className="rounded-2xl bg-navy-800 text-white p-5">
              <div className="flex items-center gap-2 text-xs text-sky-200">
                <Flag className="w-4 h-4 shrink-0" />
                <span>{t(lang, 'পরবর্তী বড় মাইলস্টোন', 'Next Major Milestone')}</span>
              </div>
              <div className="text-xl sm:text-2xl font-bold mt-1.5">
                {lang === 'bn' ? nextMilestone.titleBn : nextMilestone.titleEn}
              </div>
              <div className="text-xs sm:text-sm text-sky-100 mt-1 tabular-nums">
                {formatDisplayDate(nextMilestone.date, lang)} ·{' '}
                {getWeekdayName(nextMilestone.date.getDay(), lang)} ·{' '}
                {t(
                  lang,
                  `${formatNumber(nextMilestone.daysFromToday, 'bn')} দিন বাকি`,
                  `${formatNumber(nextMilestone.daysFromToday, 'en')} days left`,
                  `${formatNumber(nextMilestone.daysFromToday, 'hi')} दिन बाकी`,
                  `faltan ${formatNumber(nextMilestone.daysFromToday, 'es')} días`
                )}
              </div>
              <div className="mt-3.5 h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-sky-300 rounded-full"
                  style={{ width: `${nextMilestone.progressPercent}%` }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-sky-200 tabular-nums">
                <span>
                  {t(
                    lang,
                    `সম্পন্ন: ${toLocalDigits(reachedCount, 'bn')} / ${toLocalDigits(items.length, 'bn')}`,
                    `Reached: ${reachedCount} / ${items.length}`,
                    `पूर्ण: ${reachedCount} / ${items.length}`,
                    `Alcanzados: ${reachedCount} / ${items.length}`
                  )}
                </span>
                <span>{toLocalDigits(nextMilestone.progressPercent, lang)}%</span>
              </div>
            </div>
          )}

          {/* Interactive segmented filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
            {(
              [
                { id: 'all', bn: 'সব', en: 'All', hi: 'सभी', es: 'Todos' },
                { id: 'upcoming', bn: 'আসন্ন', en: 'Upcoming', hi: 'आगामी', es: 'Próximos' },
                { id: 'reached', bn: 'অর্জিত', en: 'Reached', hi: 'पूर्ण', es: 'Alcanzados' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilter(opt.id)}
                className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filter === opt.id
                    ? 'bg-navy-800 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t4(lang, opt.bn, opt.en, opt.hi, opt.es)}
              </button>
            ))}
          </div>

          <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-slate-50 overflow-hidden">
            {filtered.map((m) => (
              <li
                key={m.id}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 ${
                      m.isReached
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                        : 'bg-sky-100 text-navy-800 dark:bg-sky-900/50 dark:text-sky-200'
                    }`}
                  >
                    {m.isReached ? (
                      <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {lang === 'bn' ? m.titleBn : m.titleEn}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {formatDisplayDate(m.date, lang)} · {getWeekdayName(m.date.getDay(), lang)}
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <div
                    className={`text-xs font-semibold ${
                      m.isReached ? 'text-emerald-700 dark:text-emerald-400' : 'text-navy-800'
                    }`}
                  >
                    {m.isReached
                      ? t(lang, 'পূর্ণ হয়েছে', 'Reached')
                      : t(
                          lang,
                          `${formatNumber(m.daysFromToday, 'bn')} দিন`,
                          `in ${formatNumber(m.daysFromToday, 'en')}d`,
                          `${formatNumber(m.daysFromToday, 'hi')} दिन बाद`,
                          `en ${formatNumber(m.daysFromToday, 'es')}d`
                        )}
                  </div>
                  {m.isReached && (
                    <div className="text-[11px] text-slate-400">
                      {t(
                        lang,
                        `${formatNumber(Math.abs(m.daysFromToday), 'bn')} দিন আগে`,
                        `${formatNumber(Math.abs(m.daysFromToday), 'en')}d ago`,
                        `${formatNumber(Math.abs(m.daysFromToday), 'hi')} दिन पहले`,
                        `hace ${formatNumber(Math.abs(m.daysFromToday), 'es')}d`
                      )}
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <NativeAdSlot placementId="drawer_milestones" height={96} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Family Age Tree & Group Comparison                                      */
/* -------------------------------------------------------------------------- */
export function FamilyTreePanel({
  lang,
  birthdays,
  userProfile,
  onQuickAddBirthday,
  onNotify,
}: {
  lang: Lang;
  birthdays: SavedBirthday[];
  userProfile: UserProfile | null;
  onQuickAddBirthday: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onNotify: (msg: string) => void;
}) {
  const todayStr = toDateInputValue(getTodayDate());
  const [includeProfile, setIncludeProfile] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDob, setNewDob] = useState('2000-01-01');

  const entries = useMemo(
    () => buildFamilyEntriesFromSaved(birthdays, userProfile, includeProfile),
    [birthdays, userProfile, includeProfile]
  );

  const summary = useMemo(
    () => calcFamilyAgeStats(entries, todayStr),
    [entries, todayStr]
  );

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean || !newDob || newDob > todayStr) {
      onNotify(t(lang, 'সঠিক নাম ও জন্মতারিখ দিন', 'Enter a valid name and birth date'));
      return;
    }
    onQuickAddBirthday({
      name: clean,
      dob: newDob,
      relation: 'family',
      eventType: 'birthday',
      reminderEnabled: true,
    });
    setNewName('');
    setShowAdd(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {userProfile ? (
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeProfile}
              onChange={(e) => setIncludeProfile(e.target.checked)}
              className="w-4 h-4 accent-navy-800"
            />
            {t(
              lang,
              `নিজেকে যুক্ত রাখুন (${userProfile.name})`,
              `Include me (${userProfile.name})`,
              `मुझे शामिल करें (${userProfile.name})`,
              `Incluirme (${userProfile.name})`
            )}
          </label>
        ) : (
          <span className="text-xs text-slate-500">
            {t(lang, 'সেভ করা জন্মদিনগুলো থেকে স্বয়ংক্রিয় তুলনা', 'Auto-compared from your saved birthdays')}
          </span>
        )}
        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-800 text-white text-xs font-semibold hover:bg-navy-900 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          {t(lang, 'সদস্য যোগ করুন', 'Add Member')}
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddMember}
          className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 space-y-3"
        >
          <input
            type="text"
            maxLength={40}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t(lang, 'সদস্যের নাম (যেমন: বাবা, বোন)', 'Member name (e.g. Dad, Sister)')}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-navy-600/30"
          />
          <DateSelectorBar
            idPrefix="fam-add-dob"
            lang={lang}
            label={t(lang, 'জন্মতারিখ', 'Birth date')}
            value={newDob}
            onChange={setNewDob}
            minYear={1920}
            maxYear={Number(todayStr.slice(0, 4))}
            variant="field"
          />
          <button
            type="submit"
            className="w-full min-h-[42px] rounded-xl bg-navy-800 text-white text-xs font-semibold hover:bg-navy-900 cursor-pointer"
          >
            {t(lang, 'তালিকায় সেভ করুন', 'Save to Family List')}
          </button>
        </form>
      )}

      {summary.members.length === 0 ? (
        <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-8 text-center">
          <Users className="w-8 h-8 text-navy-800 mx-auto mb-2.5 opacity-80" />
          <p className="text-sm font-medium text-slate-800">
            {t(lang, 'এখনো কোনো সদস্যের জন্মদিন নেই', 'No family birthdays added yet')}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {t(
              lang,
              'উপরের বাটনে বা "আমার তারিখ" ট্যাবে জন্মদিন সেভ করলে সবার বয়সের তুলনা এখানে দেখা যাবে।',
              'Add birthdays above or in My Dates to see everyone sorted with exact age gaps.'
            )}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
              <div className="text-[11px] text-slate-500">{t(lang, 'সদস্য', 'Members')}</div>
              <div className="text-xl font-bold text-navy-900 tabular-nums mt-0.5">
                {toLocalDigits(summary.members.length, lang)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
              <div className="text-[11px] text-slate-500">{t(lang, 'গড় বয়স', 'Avg Age')}</div>
              <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {toLocalDigits(summary.averageYears, lang)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
              <div className="text-[11px] text-slate-500">{t(lang, 'সম্মিলিত বছর', 'Combined')}</div>
              <div className="text-xl font-bold text-slate-900 tabular-nums mt-0.5">
                {toLocalDigits(summary.totalYears, lang)}
              </div>
            </div>
          </div>

          {summary.oldest && summary.youngest && summary.members.length > 1 && (
            <div className="rounded-xl bg-sky-50/70 dark:bg-sky-900/25 border border-sky-200 dark:border-sky-700/40 px-4 py-3 text-xs sm:text-sm text-slate-800 space-y-1">
              <div>
                <span className="text-slate-500">{t(lang, 'সবচেয়ে বড়: ', 'Oldest: ')}</span>
                <strong className="text-navy-900">{summary.oldest.name}</strong>
                <span className="text-slate-500"> · </span>
                <span className="text-slate-500">{t(lang, 'সবচেয়ে ছোট: ', 'Youngest: ')}</span>
                <strong className="text-navy-900">{summary.youngest.name}</strong>
              </div>
              {summary.nextCelebration && (
                <div className="text-xs text-slate-600 tabular-nums">
                  {t(lang, 'পরবর্তী জন্মদিন: ', 'Next birthday: ')}
                  <strong className="text-slate-900">{summary.nextCelebration.name}</strong>
                  {' · '}
                  {summary.nextCelebration.nextBirthdayDays === 0
                    ? t(lang, 'আজই!', 'Today!')
                    : t(
                        lang,
                        `${toLocalDigits(summary.nextCelebration.nextBirthdayDays, 'bn')} দিন পর`,
                        `in ${summary.nextCelebration.nextBirthdayDays}d`,
                        `${summary.nextCelebration.nextBirthdayDays} दिन बाद`,
                        `en ${summary.nextCelebration.nextBirthdayDays}d`
                      )}
                </div>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {summary.members.map((m, idx) => (
              <div key={m.id}>
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {toLocalDigits(idx + 1, lang)}. {m.name}
                      </div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {formatYMD(m.ymd.years, m.ymd.months, m.ymd.days, lang)}
                      </div>
                    </div>
                    <div className="text-right shrink-0 tabular-nums">
                      <div className="text-sm font-bold text-navy-900">
                        {t(
                          lang,
                          `${toLocalDigits(m.ymd.years, 'bn')} বছর`,
                          `${m.ymd.years}y`,
                          `${m.ymd.years} वर्ष`,
                          `${m.ymd.years} a`
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2.5 h-2 rounded-full bg-slate-200/70 overflow-hidden">
                    <div
                      className="h-full bg-navy-800 rounded-full"
                      style={{ width: `${m.relativePercent}%` }}
                    />
                  </div>
                </div>
                {m.gapToNextYounger && (
                  <div className="text-center text-[11px] text-slate-500 py-1 tabular-nums">
                    ↕ {t(lang, 'পার্থক্য:', 'Gap:')} {toLocalDigits(formatShortGap(m.gapToNextYounger, lang), lang)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <NativeAdSlot placementId="drawer_family" height={96} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Baby Age & WHO Milestone / Immunization Reference                       */
/* -------------------------------------------------------------------------- */
export function BabyTrackerPanel({
  lang,
  babyChecked,
  onToggleBabyCheck,
}: {
  lang: Lang;
  babyChecked: Record<string, string[]>;
  onToggleBabyCheck: (dobKey: string, itemId: string) => void;
}) {
  const todayStr = toDateInputValue(getTodayDate());
  const [babyDob, setBabyDob] = useState(() => {
    const d = getTodayDate();
    d.setMonth(d.getMonth() - 5);
    return toDateInputValue(d);
  });
  const [section, setSection] = useState<'milestone' | 'vaccine'>('milestone');

  const stats = useMemo(() => calcBabyAge(babyDob, todayStr), [babyDob, todayStr]);
  const checkedSet = useMemo(
    () => new Set(babyChecked[babyDob] || []),
    [babyChecked, babyDob]
  );

  const visibleItems = useMemo(
    () => BABY_CHECKLIST_ITEMS.filter((it) => it.kind === section),
    [section]
  );

  return (
    <div className="space-y-4">
      <DateSelectorBar
        idPrefix="baby-dob"
        lang={lang}
        label={t(lang, 'শিশুর জন্মতারিখ', "Baby's birth date")}
        value={babyDob}
        onChange={setBabyDob}
        minYear={Number(todayStr.slice(0, 4)) - 5}
        maxYear={Number(todayStr.slice(0, 4))}
        variant="field"
        showWeekday
      />

      {!stats ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'আজ বা তার আগের তারিখ নির্বাচন করুন।', 'Select today or an earlier date.')}
        </div>
      ) : (
        <>
          <div className="rounded-2xl bg-navy-800 text-white p-5 text-center">
            <div className="inline-flex items-center gap-1.5 text-xs text-sky-200">
              <Baby className="w-4 h-4" />
              <span>{t(lang, 'শিশুর সঠিক বয়স', "Baby's Exact Age")}</span>
            </div>
            <div className="text-2xl sm:text-3xl font-bold mt-1.5 tabular-nums">
              {t(
                lang,
                `${toLocalDigits(stats.weeks, 'bn')} সপ্তাহ ${toLocalDigits(stats.daysAfterWeeks, 'bn')} দিন`,
                `${stats.weeks} weeks ${stats.daysAfterWeeks} days`,
                `${stats.weeks} सप्ताह ${stats.daysAfterWeeks} दिन`,
                `${stats.weeks} semanas ${stats.daysAfterWeeks} días`
              )}
            </div>
            <div className="text-xs sm:text-sm text-sky-100 mt-1 tabular-nums">
              {t(
                lang,
                `${toLocalDigits(stats.months, 'bn')} মাস ${toLocalDigits(stats.daysAfterMonths, 'bn')} দিন · মোট ${formatNumber(stats.totalDays, 'bn')} দিন`,
                `${stats.months} months ${stats.daysAfterMonths} days · ${formatNumber(stats.totalDays, 'en')} days total`,
                `${stats.months} माह ${stats.daysAfterMonths} दिन · कुल ${formatNumber(stats.totalDays, 'hi')} दिन`,
                `${stats.months} meses ${stats.daysAfterMonths} días · ${formatNumber(stats.totalDays, 'es')} días en total`
              )}
            </div>
            <div className="text-[11px] text-sky-200 mt-2 tabular-nums">
              {t(lang, 'পরবর্তী মাসপূর্তি:', 'Next monthversary:')}{' '}
              {formatCompactBirthday(stats.nextMonthlyLabel, lang)}
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setSection('milestone')}
              className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                section === 'milestone'
                  ? 'bg-navy-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(lang, 'বৃদ্ধি ও মাইলস্টোন', 'Growth Milestones')}
            </button>
            <button
              type="button"
              onClick={() => setSection('vaccine')}
              className={`flex-1 min-h-[38px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                section === 'vaccine'
                  ? 'bg-navy-800 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t(lang, 'সাধারণ টিকার সূচি', 'Vaccine Guide')}
            </button>
          </div>

          <ul className="space-y-2">
            {visibleItems.map((it) => {
              const checked = checkedSet.has(it.id);
              const dueReached = stats.weeks >= it.dueWeeks;
              return (
                <li key={it.id}>
                  <label
                    className={`flex items-start gap-3 rounded-xl px-3.5 py-3 border cursor-pointer transition-colors ${
                      checked
                        ? 'bg-emerald-50/80 border-emerald-200'
                        : 'bg-slate-50 border-slate-200/80'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleBabyCheck(babyDob, it.id)}
                      className="mt-1 w-4 h-4 accent-navy-800 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-semibold text-navy-800 tabular-nums">
                        {lang === 'bn' ? it.stageBn : it.stageEn}
                        {!checked && dueReached && (
                          <span className="text-amber-700 dark:text-amber-400">
                            {' '}
                            · {t(lang, 'সময় হয়েছে', 'Due now')}
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-slate-800 mt-0.5 leading-snug">
                        {lang === 'bn' ? it.labelBn : it.labelEn}
                      </div>
                    </div>
                  </label>
                </li>
              );
            })}
          </ul>

          <p className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200 rounded-xl p-3 leading-relaxed">
            {t(
              lang,
              'সতর্কবার্তা: এটি WHO-এর সাধারণ রেফারেন্স মাত্র। আপনার দেশের জাতীয় টিকা সূচি ও শিশুর সঠিক স্বাস্থ্য পরামর্শের জন্য অবশ্যই শিশু বিশেষজ্ঞের সাথে পরামর্শ করুন।',
              'Note: General WHO reference guide only. Always follow your country’s official schedule and consult a pediatrician.'
            )}
          </p>
        </>
      )}

      <NativeAdSlot placementId="drawer_baby" height={96} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Pet Age Converter (Dog size-aware & Cat AAHA curves)                    */
/* -------------------------------------------------------------------------- */
export function PetAgePanel({ lang }: { lang: Lang }) {
  const todayStr = toDateInputValue(getTodayDate());
  const [species, setSpecies] = useState<PetSpecies>('dog');
  const [dogSize, setDogSize] = useState<DogSize>('medium');
  const [dob, setDob] = useState(() => {
    const d = getTodayDate();
    d.setFullYear(d.getFullYear() - 3);
    return toDateInputValue(d);
  });

  const result = useMemo(
    () => calcPetAge(species, dob, dogSize, todayStr),
    [species, dob, dogSize, todayStr]
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setSpecies('dog')}
          className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            species === 'dog' ? 'bg-navy-800 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Dog className="w-4 h-4" />
          {t(lang, 'কুকুর (Dog)', 'Dog')}
        </button>
        <button
          type="button"
          onClick={() => setSpecies('cat')}
          className={`min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
            species === 'cat' ? 'bg-navy-800 text-white' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Cat className="w-4 h-4" />
          {t(lang, 'বিড়াল (Cat)', 'Cat')}
        </button>
      </div>

      {species === 'dog' && (
        <div>
          <span className="block text-xs font-medium text-slate-600 mb-1.5">
            {t(lang, 'কুকুরের আকার (ওজন অনুযায়ী)', 'Dog breed size')}
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                { id: 'small', bn: 'ছোট (<১০ কেজি)', en: 'Small (<10kg)', hi: 'छोटा (<10 किग्रा)', es: 'Pequeño (<10kg)' },
                { id: 'medium', bn: 'মাঝারি (১০–২৫)', en: 'Medium (10–25)', hi: 'मध्यम (10–25)', es: 'Mediano (10–25)' },
                { id: 'large', bn: 'বড় (২৫–৪৫)', en: 'Large (25–45)', hi: 'बड़ा (25–45)', es: 'Grande (25–45)' },
                { id: 'giant', bn: 'বিশাল (৪৫+)', en: 'Giant (45+kg)', hi: 'विशाल (45+किग्रा)', es: 'Gigante (45+kg)' },
              ] as const
            ).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setDogSize(s.id)}
                className={`min-h-[38px] px-2 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  dogSize === s.id
                    ? 'bg-navy-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {t4(lang, s.bn, s.en, s.hi, s.es)}
              </button>
            ))}
          </div>
        </div>
      )}

      <DateSelectorBar
        idPrefix="pet-dob"
        lang={lang}
        label={t(lang, 'পোষা প্রাণীর জন্মতারিখ', "Pet's birth date")}
        value={dob}
        onChange={setDob}
        minYear={1995}
        maxYear={Number(todayStr.slice(0, 4))}
        variant="field"
        showWeekday
      />

      {!result ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(lang, 'সঠিক অতীত জন্মতারিখ নির্বাচন করুন।', 'Choose a valid past date.')}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-2xl bg-navy-800 text-white p-5 text-center">
            <div className="text-xs text-sky-200">
              {t(lang, 'মানুষের বয়সের সমতুল্য', 'Equivalent Human Age')}
            </div>
            <div className="text-4xl font-bold mt-1 tabular-nums">
              {t(
                lang,
                `≈ ${toLocalDigits(result.humanYears, 'bn')} বছর`,
                `≈ ${result.humanYears} yrs`,
                `≈ ${result.humanYears} वर्ष`,
                `≈ ${result.humanYears} años`
              )}
            </div>
            <div className="text-xs sm:text-sm text-sky-100 mt-1.5 tabular-nums">
              {t(
                lang,
                `প্রকৃত বয়স: ${toLocalDigits(result.petYears, 'bn')} বছর · ${result.stageBn}`,
                `Actual age: ${result.petYears}y · ${result.stageEn}`,
                `वास्तविक आयु: ${result.petYears} वर्ष · ${result.stageEn}`,
                `Edad real: ${result.petYears} a · ${result.stageEn}`
              )}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 text-xs sm:text-sm text-slate-700 space-y-1.5">
            <div className="font-semibold text-slate-900">
              {t(lang, 'যত্নের পরামর্শ', 'Care Tip')}
            </div>
            <p className="leading-relaxed">
              {lang === 'bn' ? result.tipBn : result.tipEn}
            </p>
            <div className="text-xs text-slate-500 pt-1 tabular-nums">
              {t(lang, 'পরবর্তী জন্মদিন: ', 'Next birthday: ')}
              {result.nextBirthdayDays === 0
                ? t(lang, 'আজই!', 'Today!')
                : t(
                    lang,
                    `${toLocalDigits(result.nextBirthdayDays, 'bn')} দিন পর`,
                    `in ${result.nextBirthdayDays} days`,
                    `${result.nextBirthdayDays} दिन बाद`,
                    `en ${result.nextBirthdayDays} días`
                  )}
            </div>
          </div>
        </div>
      )}

      <NativeAdSlot placementId="drawer_pet" height={96} />
    </div>
  );
}
