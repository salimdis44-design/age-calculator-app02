import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Calendar, History, Loader2, Search, X } from 'lucide-react';
import { FamousPerson, Lang, SavedBirthday } from '../types';
import {
  CURATED_FAMOUS_PEOPLE,
  HistoricalEvent,
  fetchFamousBirthdaysByDate,
  fetchHistoricalEventsByDate,
} from '../data/famousPeople';
import { MONTHS, t, t4, toLocalDigits } from '../utils/i18n';
import { NativeAdSlot } from './NativeAdSlot';

interface FamousBirthdaysViewProps {
  lang: Lang;
  initialMonth: number;
  initialDay: number;
  onSavePerson: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
}

export function FamousBirthdaysView({
  lang,
  initialMonth,
  initialDay,
  onSavePerson,
}: FamousBirthdaysViewProps) {
  const [filterByDate, setFilterByDate] = useState(true);
  const [month, setMonth] = useState(initialMonth);
  const [day, setDay] = useState(initialDay);
  const [query, setQuery] = useState('');
  const [datePeople, setDatePeople] = useState<FamousPerson[]>([]);
  const [loading, setLoading] = useState(false);
  const [activePanel, setActivePanel] = useState<'births' | 'events'>('births');
  const [historyEvents, setHistoryEvents] = useState<HistoricalEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(false);

  useEffect(() => {
    setMonth(initialMonth);
    setDay(initialDay);
  }, [initialMonth, initialDay]);

  const maxDayInMonth = new Date(2024, month, 0).getDate();
  const safeDay = Math.min(day, maxDayInMonth);

  useEffect(() => {
    if (!filterByDate) return;
    let active = true;
    const curatedInstant = CURATED_FAMOUS_PEOPLE.filter(
      (p) => p.month === month && p.day === safeDay
    );
    setDatePeople(curatedInstant);
    setLoading(true);

    fetchFamousBirthdaysByDate(month, safeDay)
      .then((res) => {
        if (active) setDatePeople(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filterByDate, month, safeDay]);

  useEffect(() => {
    if (!filterByDate) return;
    let active = true;
    setEventsLoading(true);
    fetchHistoricalEventsByDate(month, safeDay)
      .then((res) => {
        if (active) setHistoryEvents(res);
      })
      .finally(() => {
        if (active) setEventsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [filterByDate, month, safeDay]);

  const displayList = useMemo(() => {
    const source = filterByDate ? datePeople : CURATED_FAMOUS_PEOPLE;
    const q = query.trim().toLowerCase();
    if (!q) return source;
    return source.filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        (p.nameBn && p.nameBn.toLowerCase().includes(q)) ||
        p.description.toLowerCase().includes(q) ||
        (p.descriptionBn && p.descriptionBn.toLowerCase().includes(q)) ||
        String(p.birthYear).includes(q)
      );
    });
  }, [filterByDate, datePeople, query]);

  const handleSave = (person: FamousPerson) => {
    const name = lang === 'bn' && person.nameBn ? person.nameBn : person.name;
    const desc =
      lang === 'bn' && person.descriptionBn
        ? person.descriptionBn
        : person.description;
    const mm = String(person.month).padStart(2, '0');
    const dd = String(person.day).padStart(2, '0');
    onSavePerson({
      name,
      dob: `${person.birthYear}-${mm}-${dd}`,
      relation: 'famous',
      description: desc,
    });
  };

  return (
    <div className="animate-panel">
      {/* Curved Navy Header matching Screenshots 1 & 3 */}
      <div className="bg-navy-800 navy-curve-bottom pt-5 pb-9 -mx-4 px-4 sm:mx-0 sm:px-8 sm:rounded-b-3xl shadow-md">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-4">
            <h1 className="text-2xl sm:text-3xl font-semibold text-white">
              {t(lang, 'বিখ্যাত জন্মদিন', 'Famous Birthdays')}
            </h1>
            {filterByDate && (
              <p className="text-sm text-sky-100 mt-1 tabular-nums">
                {t4(
                  lang,
                  `${toLocalDigits(safeDay, 'bn')} ${MONTHS.bn[month - 1]} তারিখে জন্ম`,
                  `On ${String(safeDay).padStart(2, '0')} ${MONTHS.en[month - 1]}`,
                  `${safeDay} ${MONTHS.hi[month - 1]} को जन्म`,
                  `Nacidos el ${safeDay} de ${MONTHS.es[month - 1].toLowerCase()}`
                )}
              </p>
            )}
          </div>

          {/* By date checkbox + day/month selector */}
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <label className="inline-flex items-center gap-2 text-sm text-white font-medium cursor-pointer select-none shrink-0">
              <input
                type="checkbox"
                checked={filterByDate}
                onChange={(e) => setFilterByDate(e.target.checked)}
                className="w-4 h-4 rounded accent-sky-300 cursor-pointer"
              />
              {t(lang, 'তারিখ অনুযায়ী', 'By date')}
            </label>

            <div
              className={`flex-1 min-w-[200px] bg-white/95 rounded-full h-11 px-4 flex items-center justify-between gap-2 transition-opacity ${
                filterByDate ? 'opacity-100' : 'opacity-45 pointer-events-none'
              }`}
            >
              <div className="flex-1 flex items-center justify-center gap-2 text-slate-900 font-semibold text-sm tabular-nums">
                <select
                  aria-label={t(lang, 'দিন', 'Day')}
                  value={safeDay}
                  onChange={(e) => setDay(Number(e.target.value))}
                  className="bg-transparent focus:outline-none cursor-pointer text-center"
                >
                  {Array.from({ length: maxDayInMonth }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      {toLocalDigits(d, lang)}
                    </option>
                  ))}
                </select>
                <span className="text-slate-300">-</span>
                <select
                  aria-label={t(lang, 'মাস', 'Month')}
                  value={month}
                  onChange={(e) => {
                    const nextMonth = Number(e.target.value);
                    const nextMaxDay = new Date(2024, nextMonth, 0).getDate();
                    setMonth(nextMonth);
                    setDay((prev) => Math.min(prev, nextMaxDay));
                  }}
                  className="bg-transparent focus:outline-none cursor-pointer text-center"
                >
                  {MONTHS[lang].map((mName, idx) => (
                    <option key={mName} value={idx + 1}>
                      {mName}
                    </option>
                  ))}
                </select>
              </div>
              <Calendar className="w-4 h-4 text-navy-800 shrink-0" />
            </div>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(
                lang,
                'নাম বা পেশা দিয়ে খুঁজুন (যেমন: রোনালদো, নজরুল)',
                'Search name (e.g. Ronaldo, Messi, Tagore)'
              )}
              className="w-full h-11 sm:h-12 pl-11 pr-10 rounded-full bg-white text-slate-900 text-sm sm:text-base placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-300"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t(lang, 'মুছুন', 'Clear search')}
                className="w-8 h-8 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results list */}
      <div className="max-w-5xl mx-auto mt-6">
        {filterByDate && (
          <div className="mb-4 flex items-center gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 max-w-md">
            <button
              type="button"
              onClick={() => setActivePanel('births')}
              className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                activePanel === 'births'
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t(lang, 'বিখ্যাত জন্মদিন', 'Birthdays')}
            </button>
            <button
              type="button"
              onClick={() => setActivePanel('events')}
              className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activePanel === 'events'
                  ? 'bg-navy-800 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <History className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'এই দিনে ইতিহাসে', 'On This Day')}</span>
            </button>
          </div>
        )}

        {filterByDate && activePanel === 'events' ? (
          eventsLoading && historyEvents.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 flex items-center justify-center gap-3 text-slate-600 shadow-sm border border-slate-100">
              <Loader2 className="w-5 h-5 animate-spin text-navy-800" />
              <span className="text-sm font-medium">
                {t(lang, 'ইতিহাসের ঘটনা লোড হচ্ছে…', 'Loading historical events…')}
              </span>
            </div>
          ) : historyEvents.length === 0 ? (
            <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
              <p className="text-base font-medium text-slate-800">
                {t(
                  lang,
                  'এই তারিখের ঐতিহাসিক ঘটনা এখন পাওয়া যায়নি।',
                  'No historical events available right now for this date.'
                )}
              </p>
              <p className="text-xs text-slate-500 mt-1.5">
                {t(
                  lang,
                  'ইন্টারনেট সংযোগ চালু থাকলে উইকিপিডিয়া থেকে ঘটনাগুলো দেখাবে।',
                  'Connect to the internet to load live events from Wikipedia.'
                )}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {historyEvents
                .filter((ev) => {
                  const q = query.trim().toLowerCase();
                  if (!q) return true;
                  return ev.text.toLowerCase().includes(q) || String(ev.year).includes(q);
                })
                .map((ev) => (
                  <article
                    key={ev.id}
                    className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/70 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-navy-800 tabular-nums mb-1.5">
                        {toLocalDigits(ev.year, lang)}
                      </div>
                      <p className="text-[14px] text-slate-800 leading-relaxed">
                        {ev.text}
                      </p>
                    </div>
                    {ev.wikiUrl && (
                      <div className="flex justify-end">
                        <a
                          href={ev.wikiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1 rounded-lg border border-slate-200 bg-white text-xs font-semibold tracking-wide text-navy-900 hover:bg-slate-50 transition-colors"
                        >
                          WIKIPEDIA <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </article>
                ))}
            </div>
          )
        ) : loading && displayList.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 flex items-center justify-center gap-3 text-slate-600 shadow-sm border border-slate-100">
            <Loader2 className="w-5 h-5 animate-spin text-navy-800" />
            <span className="text-sm font-medium">
              {t(lang, 'উইকিপিডিয়া থেকে তথ্য লোড হচ্ছে…', 'Loading births from Wikipedia…')}
            </span>
          </div>
        ) : displayList.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-slate-100">
            <p className="text-base font-medium text-slate-800">
              {t(lang, 'কোনো ফলাফল পাওয়া যায়নি', 'No matching people found')}
            </p>
            {filterByDate && (
              <button
                type="button"
                onClick={() => setFilterByDate(false)}
                className="mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-navy-800 text-white text-sm font-medium hover:bg-navy-900 cursor-pointer"
              >
                {t(lang, 'সব বিখ্যাত ব্যক্তিকে দেখুন', 'Search all famous people')}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayList.map((person) => {
              const displayName =
                lang === 'bn' && person.nameBn ? person.nameBn : person.name;
              const displayDesc =
                lang === 'bn' && person.descriptionBn
                  ? person.descriptionBn
                  : person.description;
              return (
                <article
                  key={person.id}
                  className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200/70 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="text-xs text-slate-400 tabular-nums mb-1.5">
                      {toLocalDigits(person.day, lang)}-
                      {toLocalDigits(person.month, lang)}-
                      {toLocalDigits(person.birthYear, lang)}
                    </div>
                    <p className="text-[15px] text-slate-800 leading-relaxed">
                      <span className="tabular-nums font-medium text-slate-700">
                        {toLocalDigits(person.birthYear, lang)}
                      </span>{' '}
                      -{' '}
                      <a
                        href={person.wikiUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-navy-900 underline decoration-slate-300 underline-offset-2 hover:decoration-navy-800"
                      >
                        {displayName}
                      </a>
                      , {displayDesc}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => handleSave(person)}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-navy-900 hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      {t(lang, 'সেভ', 'SAVE')}
                    </button>
                    <a
                      href={person.wikiUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold tracking-wide text-navy-900 hover:bg-slate-50 transition-colors"
                    >
                      WIKIPEDIA <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        )}
        <div className="mt-5">
          <NativeAdSlot placementId="famous_feed_bottom" height={110} />
        </div>
      </div>
    </div>
  );
}
