import { FamousPerson } from '../types';

/**
 * Accurate curated list of globally and regionally renowned figures
 * (used for instant name search and offline fallback alongside live Wikipedia On This Day API).
 */
export const CURATED_FAMOUS_PEOPLE: FamousPerson[] = [
  {
    id: 'tagore-1861',
    name: 'Rabindranath Tagore',
    nameBn: 'রবীন্দ্রনাথ ঠাকুর',
    birthYear: 1861,
    month: 5,
    day: 7,
    description: 'Bengali poet, writer, playwright, composer, and Nobel laureate',
    descriptionBn: 'বাংলা সাহিত্যের বিশ্বকবি, লেখক, সুরকার ও নোবেল বিজয়ী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Rabindranath_Tagore',
    source: 'curated',
  },
  {
    id: 'nazrul-1899',
    name: 'Kazi Nazrul Islam',
    nameBn: 'কাজী নজরুল ইসলাম',
    birthYear: 1899,
    month: 5,
    day: 24,
    description: 'National poet of Bangladesh, writer, and musician',
    descriptionBn: 'বাংলাদেশের জাতীয় কবি, বিদ্রোহী কবি ও সুরকার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Kazi_Nazrul_Islam',
    source: 'curated',
  },
  {
    id: 'rokeya-1880',
    name: 'Begum Rokeya',
    nameBn: 'বেগম রোকেয়া',
    birthYear: 1880,
    month: 12,
    day: 9,
    description: 'Bengali feminist thinker, writer, educator, and social reformer',
    descriptionBn: 'বাঙালি নারী জাগরণের অগ্রদূত, লেখিকা ও সমাজসংস্কারক',
    wikiUrl: 'https://en.wikipedia.org/wiki/Begum_Rokeya',
    source: 'curated',
  },
  {
    id: 'humayun-1948',
    name: 'Humayun Ahmed',
    nameBn: 'হুমায়ূন আহমেদ',
    birthYear: 1948,
    month: 11,
    day: 13,
    description: 'Bangladeshi novelist, dramatist, screenwriter, and filmmaker',
    descriptionBn: 'বাংলাদেশের জনপ্রিয় কথাসাহিত্যিক, নাট্যকার ও চলচ্চিত্র নির্মাতা',
    wikiUrl: 'https://en.wikipedia.org/wiki/Humayun_Ahmed',
    source: 'curated',
  },
  {
    id: 'shakib-1987',
    name: 'Shakib Al Hasan',
    nameBn: 'সাকিব আল হাসান',
    birthYear: 1987,
    month: 3,
    day: 24,
    description: 'Bangladeshi international cricketer and former captain',
    descriptionBn: 'বাংলাদেশি আন্তর্জাতিক ক্রিকেটার ও অলরাউন্ডার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Shakib_Al_Hasan',
    source: 'curated',
  },
  {
    id: 'mashrafe-1983',
    name: 'Mashrafe Mortaza',
    nameBn: 'মাশরাফি বিন মুর্তজা',
    birthYear: 1983,
    month: 10,
    day: 5,
    description: 'Bangladeshi former cricketer and national team captain',
    descriptionBn: 'বাংলাদেশ জাতীয় ক্রিকেট দলের সাবেক অধিনায়ক ও পেস বোলার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Mashrafe_Mortaza',
    source: 'curated',
  },
  {
    id: 'satyajit-1921',
    name: 'Satyajit Ray',
    nameBn: 'সত্যজিৎ রায়',
    birthYear: 1921,
    month: 5,
    day: 2,
    description: 'Bengali filmmaker, screenwriter, author, and composer',
    descriptionBn: 'বিশ্বখ্যাত চলচ্চিত্র নির্মাতা, লেখক ও চিত্রশিল্পী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Satyajit_Ray',
    source: 'curated',
  },
  {
    id: 'jibanananda-1899',
    name: 'Jibanananda Das',
    nameBn: 'জীবনানন্দ দাশ',
    birthYear: 1899,
    month: 2,
    day: 17,
    description: 'Influential Bengali poet, writer, and novelist',
    descriptionBn: 'রূপসী বাংলার কবি ও আধুনিক বাংলা সাহিত্যের অন্যতম প্রধান কবি',
    wikiUrl: 'https://en.wikipedia.org/wiki/Jibanananda_Das',
    source: 'curated',
  },
  {
    id: 'jasimuddin-1903',
    name: 'Jasimuddin',
    nameBn: 'জসীম উদ্‌দীন',
    birthYear: 1903,
    month: 1,
    day: 1,
    description: 'Bangladeshi poet known as Pollikobi (Poet of the Countryside)',
    descriptionBn: 'বাংলাদেশের পল্লীকবি, লেখক ও লোকসাহিত্য গবেষক',
    wikiUrl: 'https://en.wikipedia.org/wiki/Jasimuddin',
    source: 'curated',
  },
  {
    id: 'cronaldo-1985',
    name: 'Cristiano Ronaldo',
    nameBn: 'ক্রিস্টিয়ানো রোনালদো',
    birthYear: 1985,
    month: 2,
    day: 5,
    description: 'Portuguese footballer',
    descriptionBn: 'পর্তুগিজ ফুটবলার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Cristiano_Ronaldo',
    source: 'curated',
  },
  {
    id: 'ronaldo-br-1976',
    name: 'Ronaldo',
    nameBn: 'রোনালদো নাজারিও',
    birthYear: 1976,
    month: 9,
    day: 18,
    description: 'Brazilian footballer',
    descriptionBn: 'ব্রাজিলিয়ান কিংবদন্তি ফুটবলার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Ronaldo_(Brazilian_footballer)',
    source: 'curated',
  },
  {
    id: 'ronaldo-vieira-1998',
    name: 'Ronaldo Vieira',
    nameBn: 'রোনালদো ভিয়েরা',
    birthYear: 1998,
    month: 7,
    day: 19,
    description: 'Bissau-Guinean footballer',
    descriptionBn: 'বিসাউ-গিনিয়ান ফুটবলার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Ronaldo_Vieira',
    source: 'curated',
  },
  {
    id: 'messi-1987',
    name: 'Lionel Messi',
    nameBn: 'লিওনেল মেসি',
    birthYear: 1987,
    month: 6,
    day: 24,
    description: 'Argentine footballer and World Cup winner',
    descriptionBn: 'আর্জেন্টাইন বিশ্বকাপজয়ী ফুটবলার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Lionel_Messi',
    source: 'curated',
  },
  {
    id: 'neymar-1992',
    name: 'Neymar',
    nameBn: 'নেইমার জুনিয়র',
    birthYear: 1992,
    month: 2,
    day: 5,
    description: 'Brazilian footballer',
    descriptionBn: 'ব্রাজিলিয়ান ফুটবলার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Neymar',
    source: 'curated',
  },
  {
    id: 'kohli-1988',
    name: 'Virat Kohli',
    nameBn: 'বিরাট কোহলি',
    birthYear: 1988,
    month: 11,
    day: 5,
    description: 'Indian cricketer',
    descriptionBn: 'ভারতীয় ক্রিকেটার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Virat_Kohli',
    source: 'curated',
  },
  {
    id: 'sachin-1973',
    name: 'Sachin Tendulkar',
    nameBn: 'শচীন টেন্ডুলকার',
    birthYear: 1973,
    month: 4,
    day: 24,
    description: 'Indian former international cricketer',
    descriptionBn: 'ভারতীয় কিংবদন্তি ক্রিকেটার',
    wikiUrl: 'https://en.wikipedia.org/wiki/Sachin_Tendulkar',
    source: 'curated',
  },
  {
    id: 'jolie-1975',
    name: 'Angelina Jolie',
    nameBn: 'অ্যাঞ্জেলিনা জোলি',
    birthYear: 1975,
    month: 6,
    day: 4,
    description: 'American actress, filmmaker, and humanitarian',
    descriptionBn: 'মার্কিন অভিনেত্রী, নির্মাতা ও মানবাধিকারকর্মী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Angelina_Jolie',
    source: 'curated',
  },
  {
    id: 'einstein-1879',
    name: 'Albert Einstein',
    nameBn: 'আলবার্ট আইনস্টাইন',
    birthYear: 1879,
    month: 3,
    day: 14,
    description: 'German-born theoretical physicist and Nobel laureate',
    descriptionBn: 'বিশ্ববিখ্যাত তাত্ত্বিক পদার্থবিজ্ঞানী ও নোবেল বিজয়ী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Albert_Einstein',
    source: 'curated',
  },
  {
    id: 'hawking-1942',
    name: 'Stephen Hawking',
    nameBn: 'স্টিফেন হকিং',
    birthYear: 1942,
    month: 1,
    day: 8,
    description: 'English theoretical physicist and cosmologist',
    descriptionBn: 'ইংরেজ তাত্ত্বিক পদার্থবিজ্ঞানী ও মহাবিশ্বতত্ত্ববিদ',
    wikiUrl: 'https://en.wikipedia.org/wiki/Stephen_Hawking',
    source: 'curated',
  },
  {
    id: 'curie-1867',
    name: 'Marie Curie',
    nameBn: 'মারি কুরি',
    birthYear: 1867,
    month: 11,
    day: 7,
    description: 'Polish-French physicist and chemist, two-time Nobel laureate',
    descriptionBn: 'দুইবার নোবেল বিজয়ী পদার্থবিজ্ঞানী ও রসায়নবিদ',
    wikiUrl: 'https://en.wikipedia.org/wiki/Marie_Curie',
    source: 'curated',
  },
  {
    id: 'kalam-1931',
    name: 'A. P. J. Abdul Kalam',
    nameBn: 'এ পি জে আবদুল কালাম',
    birthYear: 1931,
    month: 10,
    day: 15,
    description: 'Indian aerospace scientist and 11th President of India',
    descriptionBn: 'ভারতের প্রখ্যাত বিজ্ঞানী ও সাবেক রাষ্ট্রপতি',
    wikiUrl: 'https://en.wikipedia.org/wiki/A._P._J._Abdul_Kalam',
    source: 'curated',
  },
  {
    id: 'ali-1942',
    name: 'Muhammad Ali',
    nameBn: 'মুহাম্মদ আলী',
    birthYear: 1942,
    month: 1,
    day: 17,
    description: 'American heavyweight boxer and activist',
    descriptionBn: 'বিশ্ববিখ্যাত বক্সার ও মানবাধিকারকর্মী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Muhammad_Ali',
    source: 'curated',
  },
  {
    id: 'mandela-1918',
    name: 'Nelson Mandela',
    nameBn: 'নেলসন ম্যান্ডেলা',
    birthYear: 1918,
    month: 7,
    day: 18,
    description: 'South African anti-apartheid leader and former president',
    descriptionBn: 'দক্ষিণ আফ্রিকার সাবেক রাষ্ট্রপতি ও শান্তিতে নোবেল বিজয়ী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Nelson_Mandela',
    source: 'curated',
  },
  {
    id: 'tesla-1856',
    name: 'Nikola Tesla',
    nameBn: 'নিকোলা টেসলা',
    birthYear: 1856,
    month: 7,
    day: 10,
    description: 'Serbian-American inventor and electrical engineer',
    descriptionBn: 'উদ্ভাবক, পদার্থবিজ্ঞানী ও তড়িৎ প্রকৌশলী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Nikola_Tesla',
    source: 'curated',
  },
  {
    id: 'jobs-1955',
    name: 'Steve Jobs',
    nameBn: 'স্টিভ জবস',
    birthYear: 1955,
    month: 2,
    day: 24,
    description: 'American entrepreneur and co-founder of Apple',
    descriptionBn: 'অ্যাপলের সহ-প্রতিষ্ঠাতা ও প্রযুক্তি উদ্যোক্তা',
    wikiUrl: 'https://en.wikipedia.org/wiki/Steve_Jobs',
    source: 'curated',
  },
  {
    id: 'gates-1955',
    name: 'Bill Gates',
    nameBn: 'বিল গেটস',
    birthYear: 1955,
    month: 10,
    day: 28,
    description: 'American business magnate and co-founder of Microsoft',
    descriptionBn: 'মাইক্রোসফটের সহ-প্রতিষ্ঠাতা ও জনহিতৈষী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Bill_Gates',
    source: 'curated',
  },
  {
    id: 'malala-1997',
    name: 'Malala Yousafzai',
    nameBn: 'মালালা ইউসুফজাই',
    birthYear: 1997,
    month: 7,
    day: 12,
    description: 'Pakistani education activist and Nobel Peace Prize laureate',
    descriptionBn: 'শিক্ষা অধিকারকর্মী ও সর্বকনিষ্ঠ নোবেল বিজয়ী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Malala_Yousafzai',
    source: 'curated',
  },
  {
    id: 'yunus-1940',
    name: 'Muhammad Yunus',
    nameBn: 'মুহাম্মদ ইউনূস',
    birthYear: 1940,
    month: 6,
    day: 28,
    description: 'Bangladeshi economist, social entrepreneur, and Nobel laureate',
    descriptionBn: 'বাংলাদেশি অর্থনীতিবিদ ও নোবেল শান্তি পুরস্কার বিজয়ী',
    wikiUrl: 'https://en.wikipedia.org/wiki/Muhammad_Yunus',
    source: 'curated',
  },
  {
    id: 'srk-1965',
    name: 'Shah Rukh Khan',
    nameBn: 'শাহরুখ খান',
    birthYear: 1965,
    month: 11,
    day: 2,
    description: 'Indian actor and film producer',
    descriptionBn: 'ভারতীয় জনপ্রিয় অভিনেতা ও প্রযোজক',
    wikiUrl: 'https://en.wikipedia.org/wiki/Shah_Rukh_Khan',
    source: 'curated',
  },
  {
    id: 'ramanujan-1887',
    name: 'Srinivasa Ramanujan',
    nameBn: 'শ্রীনিবাস রামানুজন',
    birthYear: 1887,
    month: 12,
    day: 22,
    description: 'Indian mathematician',
    descriptionBn: 'বিশ্ববিখ্যাত গণিতবিদ',
    wikiUrl: 'https://en.wikipedia.org/wiki/Srinivasa_Ramanujan',
    source: 'curated',
  },
  {
    id: 'bose-1858',
    name: 'Jagadish Chandra Bose',
    nameBn: 'জগদীশ চন্দ্র বসু',
    birthYear: 1858,
    month: 11,
    day: 30,
    description: 'Bengali polymath, physicist, biologist, and pioneer of radio science',
    descriptionBn: 'বাঙালি পদার্থবিজ্ঞানী, জীববিজ্ঞানী ও বেতার বিজ্ঞানের অগ্রদূত',
    wikiUrl: 'https://en.wikipedia.org/wiki/Jagadish_Chandra_Bose',
    source: 'curated',
  },
  {
    id: 'jpp-1989',
    name: 'Jason Pierre-Paul',
    birthYear: 1989,
    month: 1,
    day: 1,
    description: 'American football player',
    wikiUrl: 'https://en.wikipedia.org/wiki/Jason_Pierre-Paul',
    source: 'curated',
  },
  {
    id: 'meryl-1987',
    name: 'Meryl Davis',
    birthYear: 1987,
    month: 1,
    day: 1,
    description: 'American ice dancer and Olympic champion',
    wikiUrl: 'https://en.wikipedia.org/wiki/Meryl_Davis',
    source: 'curated',
  },
  {
    id: 'cuevas-1986',
    name: 'Pablo Cuevas',
    birthYear: 1986,
    month: 1,
    day: 1,
    description: 'Uruguayan tennis player',
    wikiUrl: 'https://en.wikipedia.org/wiki/Pablo_Cuevas',
    source: 'curated',
  },
];

interface WikiBirthItem {
  text: string;
  year: number;
  pages?: Array<{
    title?: string;
    normalizedtitle?: string;
    description?: string;
    content_urls?: {
      desktop?: { page?: string };
      mobile?: { page?: string };
    };
  }>;
}

const wikiCache = new Map<string, FamousPerson[]>();

/**
 * Fetches real historical/celebrity births for any month/day from Wikipedia's
 * public REST API (On This Day). Merges curated local favorites first and falls
 * back gracefully if offline.
 */
export async function fetchFamousBirthdaysByDate(
  month: number,
  day: number
): Promise<FamousPerson[]> {
  const key = `${month}-${day}`;
  const curatedMatches = CURATED_FAMOUS_PEOPLE.filter(
    (p) => p.month === month && p.day === day
  );

  if (wikiCache.has(key)) {
    return wikiCache.get(key)!;
  }

  try {
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/feed/onthisday/births/${mm}/${dd}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) throw new Error('Wikipedia API unavailable');
    const data = (await res.json()) as { births?: WikiBirthItem[] };
    const births = Array.isArray(data.births) ? data.births : [];

    const existingNames = new Set(curatedMatches.map((c) => c.name.toLowerCase()));
    const mapped: FamousPerson[] = [];

    // Prefer more recent / well-known modern figures first (sorted descending by year)
    const sortedBirths = [...births].sort((a, b) => (b.year ?? 0) - (a.year ?? 0));

    for (const item of sortedBirths) {
      if (mapped.length >= 25) break;
      const page = item.pages?.[0];
      const name = page?.normalizedtitle || item.text?.split(',')[0]?.trim();
      const wikiUrl = page?.content_urls?.desktop?.page || page?.content_urls?.mobile?.page;
      if (!name || !wikiUrl || existingNames.has(name.toLowerCase())) continue;

      existingNames.add(name.toLowerCase());
      const desc =
        page?.description ||
        item.text?.split(',').slice(1).join(',').trim() ||
        'Notable historical figure';

      mapped.push({
        id: `wiki-${month}-${day}-${item.year}-${name}`,
        name,
        birthYear: item.year,
        month,
        day,
        description: desc,
        wikiUrl,
        source: 'wikipedia',
      });
    }

    const combined = [...curatedMatches, ...mapped];
    wikiCache.set(key, combined);
    return combined;
  } catch {
    return curatedMatches;
  }
}

export interface HistoricalEvent {
  id: string;
  year: number;
  text: string;
  wikiUrl?: string;
}

const historyEventCache = new Map<string, HistoricalEvent[]>();

export async function fetchHistoricalEventsByDate(
  month: number,
  day: number
): Promise<HistoricalEvent[]> {
  const key = `ev-${month}-${day}`;
  if (historyEventCache.has(key)) {
    return historyEventCache.get(key)!;
  }
  try {
    const mm = String(month).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) throw new Error('Wikipedia events unavailable');
    const data = (await res.json()) as {
      events?: Array<{
        year?: number;
        text?: string;
        pages?: Array<{
          content_urls?: { desktop?: { page?: string }; mobile?: { page?: string } };
        }>;
      }>;
    };
    const raw = Array.isArray(data.events) ? data.events : [];
    const sorted = [...raw]
      .filter((e) => typeof e.year === 'number' && typeof e.text === 'string' && e.text.trim())
      .sort((a, b) => (b.year ?? 0) - (a.year ?? 0))
      .slice(0, 12)
      .map((e, idx) => ({
        id: `ev-${month}-${day}-${e.year}-${idx}`,
        year: e.year!,
        text: e.text!.trim(),
        wikiUrl:
          e.pages?.[0]?.content_urls?.desktop?.page ||
          e.pages?.[0]?.content_urls?.mobile?.page,
      }));
    historyEventCache.set(key, sorted);
    return sorted;
  } catch {
    return [];
  }
}

