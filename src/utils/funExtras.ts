import { Lang } from '../types';

export interface PlanetAge {
  id: string;
  nameBn: string;
  nameEn: string;
  orbitalDays: number;
  ageYears: string;
  color: string;
}

const PLANETS = [
  { id: 'mercury', nameBn: 'বুধ', nameEn: 'Mercury', orbitalDays: 87.97, color: '#64748B' },
  { id: 'venus', nameBn: 'শুক্র', nameEn: 'Venus', orbitalDays: 224.7, color: '#D97706' },
  { id: 'earth', nameBn: 'পৃথিবী', nameEn: 'Earth', orbitalDays: 365.25, color: '#0D3E6A' },
  { id: 'mars', nameBn: 'মঙ্গল', nameEn: 'Mars', orbitalDays: 686.98, color: '#DC2626' },
  { id: 'jupiter', nameBn: 'বৃহস্পতি', nameEn: 'Jupiter', orbitalDays: 4332.59, color: '#B45309' },
  { id: 'saturn', nameBn: 'শনি', nameEn: 'Saturn', orbitalDays: 10759.22, color: '#92400E' },
  { id: 'uranus', nameBn: 'ইউরেনাস', nameEn: 'Uranus', orbitalDays: 30688.5, color: '#0284C7' },
  { id: 'neptune', nameBn: 'নেপচুন', nameEn: 'Neptune', orbitalDays: 60195, color: '#1D4ED8' },
];

export function calcPlanetaryAges(totalDays: number): PlanetAge[] {
  return PLANETS.map((p) => {
    const val = totalDays / p.orbitalDays;
    return {
      ...p,
      ageYears: val >= 10 ? val.toFixed(1) : val.toFixed(2),
    };
  });
}

const CHINESE_ZODIAC = [
  { bn: 'ইঁদুর', en: 'Rat' },
  { bn: 'ষাঁড়', en: 'Ox' },
  { bn: 'বাঘ', en: 'Tiger' },
  { bn: 'খরগোশ', en: 'Rabbit' },
  { bn: 'ড্রাগন', en: 'Dragon' },
  { bn: 'সাপ', en: 'Snake' },
  { bn: 'ঘোড়া', en: 'Horse' },
  { bn: 'ছাগল', en: 'Goat' },
  { bn: 'বানর', en: 'Monkey' },
  { bn: 'মোরগ', en: 'Rooster' },
  { bn: 'কুকুর', en: 'Dog' },
  { bn: 'শূকর', en: 'Pig' },
];

export function getChineseZodiac(year: number, lang: Lang): string {
  const idx = ((year - 1900) % 12 + 12) % 12;
  return CHINESE_ZODIAC[idx][lang];
}

const BIRTHSTONES = [
  { bn: 'গারনেট (Garnet)', en: 'Garnet' },
  { bn: 'অ্যামেথিস্ট (Amethyst)', en: 'Amethyst' },
  { bn: 'অ্যাকুয়ামেরিন (Aquamarine)', en: 'Aquamarine' },
  { bn: 'হীরা (Diamond)', en: 'Diamond' },
  { bn: 'পান্না (Emerald)', en: 'Emerald' },
  { bn: 'মুক্তা (Pearl)', en: 'Pearl' },
  { bn: 'রুবি (Ruby)', en: 'Ruby' },
  { bn: 'পেরিডট (Peridot)', en: 'Peridot' },
  { bn: 'নীলা (Sapphire)', en: 'Sapphire' },
  { bn: 'ওপাল (Opal)', en: 'Opal' },
  { bn: 'টোপাজ (Topaz)', en: 'Topaz' },
  { bn: 'ফিরোজা (Turquoise)', en: 'Turquoise' },
];

export function getBirthstone(monthZeroIndexed: number, lang: Lang): string {
  return BIRTHSTONES[monthZeroIndexed]?.[lang] || '';
}

export function getGeneration(birthYear: number, lang: Lang): string {
  if (birthYear >= 2013) return lang === 'bn' ? 'জেন আলফা (Gen Alpha)' : 'Gen Alpha';
  if (birthYear >= 1997) return lang === 'bn' ? 'জেন জি (Gen Z)' : 'Gen Z';
  if (birthYear >= 1981) return lang === 'bn' ? 'মিলেনিয়াল (Millennial)' : 'Millennial';
  if (birthYear >= 1965) return lang === 'bn' ? 'জেন এক্স (Gen X)' : 'Gen X';
  if (birthYear >= 1946) return lang === 'bn' ? 'বেবি বুমার (Baby Boomer)' : 'Baby Boomer';
  return lang === 'bn' ? 'সাইলেন্ট জেনারেশন' : 'Silent Generation';
}

const BIRTH_FLOWERS = [
  { bn: 'কার্নেশন (Carnation)', en: 'Carnation' },
  { bn: 'ভায়োলেট (Violet)', en: 'Violet' },
  { bn: 'ড্যাফোডিল (Daffodil)', en: 'Daffodil' },
  { bn: 'ডেইজি (Daisy)', en: 'Daisy' },
  { bn: 'লিলি অব দ্য ভ্যালি', en: 'Lily of the Valley' },
  { bn: 'গোলাপ (Rose)', en: 'Rose' },
  { bn: 'লার্কস্পার (Larkspur)', en: 'Larkspur' },
  { bn: 'গ্ল্যাডিওলাস (Gladiolus)', en: 'Gladiolus' },
  { bn: 'অ্যাস্টার (Aster)', en: 'Aster' },
  { bn: 'গাঁদা (Marigold)', en: 'Marigold' },
  { bn: 'ক্রিস্যান্থেমাম', en: 'Chrysanthemum' },
  { bn: 'নার্সিসাস (Narcissus)', en: 'Narcissus' },
];

export function getBirthFlower(monthZeroIndexed: number, lang: Lang): string {
  return BIRTH_FLOWERS[monthZeroIndexed]?.[lang] || '';
}

export function getBirthSeason(monthZeroIndexed: number, lang: Lang): string {
  // Meteorological season (Northern Hemisphere reference)
  if (monthZeroIndexed === 11 || monthZeroIndexed <= 1) {
    return lang === 'bn' ? 'শীতকাল' : 'Winter';
  }
  if (monthZeroIndexed >= 2 && monthZeroIndexed <= 4) {
    return lang === 'bn' ? 'বসন্তকাল' : 'Spring';
  }
  if (monthZeroIndexed >= 5 && monthZeroIndexed <= 7) {
    return lang === 'bn' ? 'গ্রীষ্মকাল' : 'Summer';
  }
  return lang === 'bn' ? 'শরৎকাল' : 'Autumn';
}

export function getDayOfYear(date: Date): number {
  const start = Date.UTC(date.getFullYear(), 0, 0);
  const current = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.floor((current - start) / 86_400_000);
}

export function getDaysInYear(year: number): number {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
}

export function getDaysLeftInYear(date: Date): number {
  return Math.max(0, getDaysInYear(date.getFullYear()) - getDayOfYear(date));
}

export function getQuarter(date: Date): number {
  return Math.floor(date.getMonth() / 3) + 1;
}

export function getISOWeekNumber(date: Date): number {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
}

export interface MoonPhaseInfo {
  phaseIndex: number; // 0-7
  nameBn: string;
  nameEn: string;
  illuminationPercent: number;
  emoji: string;
}

const MOON_PHASES = [
  { bn: 'অমাবস্যা (New Moon)', en: 'New Moon', emoji: '🌑' },
  { bn: 'শুক্লপক্ষ (Waxing Crescent)', en: 'Waxing Crescent', emoji: '🌒' },
  { bn: 'প্রথম চতুর্থাংশ (First Quarter)', en: 'First Quarter', emoji: '🌓' },
  { bn: 'বর্ধিত চাঁদ (Waxing Gibbous)', en: 'Waxing Gibbous', emoji: '🌔' },
  { bn: 'পূর্ণিমা (Full Moon)', en: 'Full Moon', emoji: '🌕' },
  { bn: 'ক্ষয়িষ্ণু চাঁদ (Waning Gibbous)', en: 'Waning Gibbous', emoji: '🌖' },
  { bn: 'শেষ চতুর্থাংশ (Last Quarter)', en: 'Last Quarter', emoji: '🌗' },
  { bn: 'কৃষ্ণপক্ষ (Waning Crescent)', en: 'Waning Crescent', emoji: '🌘' },
];

export function getMoonPhaseInfo(date: Date): MoonPhaseInfo {
  // Known New Moon reference: 2000-01-06 18:14 UTC
  const synodicMonth = 29.53058867;
  const knownNewMoonUtc = Date.UTC(2000, 0, 6, 18, 14, 0);
  const targetUtc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
  const daysSince = (targetUtc - knownNewMoonUtc) / 86_400_000;
  const cycle = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const phaseRatio = cycle / synodicMonth;
  const phaseIndex = Math.round(phaseRatio * 8) % 8;
  const illuminationPercent = Math.round(((1 - Math.cos(phaseRatio * 2 * Math.PI)) / 2) * 100);
  const meta = MOON_PHASES[phaseIndex];
  return {
    phaseIndex,
    nameBn: meta.bn,
    nameEn: meta.en,
    illuminationPercent,
    emoji: meta.emoji,
  };
}

export function calcLeapYearsLived(dob: Date, today: Date): number {
  let count = 0;
  const startY = dob.getFullYear();
  const endY = today.getFullYear();
  for (let y = startY; y <= endY; y++) {
    const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    if (!isLeap) continue;
    const feb29 = new Date(y, 1, 29);
    if (feb29 >= dob && feb29 <= today) count += 1;
  }
  return count;
}

// Historical approximate world population (in billions) for birth-year context
const WORLD_POP_TABLE: Array<[number, number]> = [
  [1900, 1.65],
  [1920, 1.86],
  [1940, 2.3],
  [1950, 2.54],
  [1960, 3.03],
  [1970, 3.7],
  [1980, 4.44],
  [1990, 5.31],
  [2000, 6.14],
  [2010, 6.96],
  [2020, 7.82],
  [2025, 8.16],
  [2030, 8.55],
];

export function getApproxWorldPopulationBillions(year: number): number {
  if (year <= WORLD_POP_TABLE[0][0]) return WORLD_POP_TABLE[0][1];
  const last = WORLD_POP_TABLE[WORLD_POP_TABLE.length - 1];
  if (year >= last[0]) return last[1];
  for (let i = 0; i < WORLD_POP_TABLE.length - 1; i++) {
    const [y1, p1] = WORLD_POP_TABLE[i];
    const [y2, p2] = WORLD_POP_TABLE[i + 1];
    if (year >= y1 && year <= y2) {
      const t = (year - y1) / (y2 - y1);
      return Math.round((p1 + (p2 - p1) * t) * 100) / 100;
    }
  }
  return 8.16;
}

export interface CosmicStats {
  moonOnBirth: MoonPhaseInfo;
  earthOrbitMillionKm: number;
  earthSpinThousandKm: number;
  fullMoonsSeen: number;
  sunrisesSeen: number;
  leapDaysLived: number;
  seasonsChanged: number;
  popAtBirthBillions: number;
  popNowBillions: number;
  popAddedBillions: number;
}

export function calcCosmicStats(dob: Date, today: Date, totalDays: number): CosmicStats {
  const safeDays = Math.max(0, totalDays);
  const popAtBirthBillions = getApproxWorldPopulationBillions(dob.getFullYear());
  const popNowBillions = getApproxWorldPopulationBillions(today.getFullYear());
  return {
    moonOnBirth: getMoonPhaseInfo(dob),
    earthOrbitMillionKm: Math.round((safeDays / 365.25) * 940), // ~940M km orbit/year
    earthSpinThousandKm: Math.round(safeDays * 28.5), // mid-latitude average rotation distance/day
    fullMoonsSeen: Math.floor(safeDays / 29.53058867),
    sunrisesSeen: safeDays,
    leapDaysLived: calcLeapYearsLived(dob, today),
    seasonsChanged: Math.floor(safeDays / 91.31),
    popAtBirthBillions,
    popNowBillions,
    popAddedBillions: Math.max(0, Math.round((popNowBillions - popAtBirthBillions) * 100) / 100),
  };
}

export interface BirthYearSnapshot {
  decadeLabelBn: string;
  decadeLabelEn: string;
  eraBn: string;
  eraEn: string;
  techBn: string;
  techEn: string;
  highlightsBn: string[];
  highlightsEn: string[];
}

export function getBirthYearSnapshot(birthYear: number): BirthYearSnapshot {
  if (birthYear < 1960) {
    return {
      decadeLabelBn: '১৯৫০ বা তার আগে',
      decadeLabelEn: '1950s or Earlier',
      eraBn: 'পোস্ট-ওয়ার ও আধুনিক বিজ্ঞানের সূচনা যুগ',
      eraEn: 'Early Modern & Post-War Era',
      techBn: 'রেডিও, ল্যান্ডলাইন টেলিফোন ও সাদা-কালো টিভির সময়',
      techEn: 'Radio, landlines, and early black-and-white TV',
      highlightsBn: [
        'ডিএনএ গঠন আবিষ্কার ও মহাকাশ যুগের (Sputnik) সূচনা।',
        'বিশ্বজুড়ে পোলিও টিকা ও আধুনিক ওষুধের ব্যাপক প্রসার।',
      ],
      highlightsEn: [
        'Discovery of DNA structure and the launch of the Space Age.',
        'Widespread rollout of vaccines and modern antibiotics.',
      ],
    };
  }
  if (birthYear < 1970) {
    return {
      decadeLabelBn: '১৯৬০-এর দশক',
      decadeLabelEn: '1960s',
      eraBn: 'মহাকাশ বিজয়ের দশক',
      eraEn: 'The Space Race Decade',
      techBn: 'রঙিন টিভি, প্রথম মেইনফ্রেম কম্পিউটার ও স্যাটেলাইট যোগাযোগ',
      techEn: 'Color TV, early mainframes, and satellite links',
      highlightsBn: [
        '১৯৬৯ সালে মানুষের প্রথম চাঁদে অবতরণ (Apollo 11)।',
        'ক্যাসেট টেপ ও ইন্টারনেটের পূর্বসূরি ARPANET-এর সূচনা।',
      ],
      highlightsEn: [
        'First human Moon landing in 1969 (Apollo 11).',
        'Audio cassettes and the early roots of ARPANET.',
      ],
    };
  }
  if (birthYear < 1980) {
    return {
      decadeLabelBn: '১৯৭০-এর দশক',
      decadeLabelEn: '1970s',
      eraBn: 'মাইক্রোপ্রসেসর ও পার্সোনাল কম্পিউটারের জন্ম',
      eraEn: 'Microprocessor & Early PC Era',
      techBn: 'প্রথম ইমেইল, ফ্লপি ডিস্ক, ভিডিও গেম ও পকেট ক্যালকুলেটর',
      techEn: 'First email, floppy disks, arcade games, pocket calculators',
      highlightsBn: [
        '১৯৭১ সালে বাংলাদেশের স্বাধীনতা অর্জন।',
        'প্রথম মোবাইল ফোন কল (১৯৭৩) ও Apple II কম্পিউটার।',
      ],
      highlightsEn: [
        'First handheld mobile phone call (1973) and Apple II PC.',
        'Breakthroughs in email, Ethernet, and space probes (Voyager).',
      ],
    };
  }
  if (birthYear < 1990) {
    return {
      decadeLabelBn: '১৯৮০-এর দশক',
      decadeLabelEn: '1980s',
      eraBn: 'হোম কম্পিউটার ও ডিজিটাল সংস্কৃতির উত্থান',
      eraEn: 'Home Computing & Digital Rise',
      techBn: 'Walkman, CD প্লেয়ার, VHS এবং শুরুর দিকের PC',
      techEn: 'Walkman, CD players, VHS, and desktop PCs',
      highlightsBn: [
        'DNS ও TCP/IP চালু হয়ে আধুনিক ইন্টারনেটের ভিত্তি তৈরি।',
        'বিশ্বজুড়ে পপ সংস্কৃতি ও কম্পিউটার গেমিংয়ের বিস্ফোরণ।',
      ],
      highlightsEn: [
        'Modern internet foundations (TCP/IP & DNS) established.',
        'Explosion of home gaming consoles and digital music.',
      ],
    };
  }
  if (birthYear < 2000) {
    return {
      decadeLabelBn: '১৯৯০-এর দশক',
      decadeLabelEn: '1990s',
      eraBn: 'ওয়ার্ল্ড ওয়াইড ওয়েব ও মোবাইল যুগের শুরু',
      eraEn: 'World Wide Web & Early Mobile',
      techBn: 'ডায়াল-আপ ইন্টারনেট, SMS, DVD ও বাটন মোবাইল ফোন',
      techEn: 'Dial-up web, SMS, DVDs, and classic mobile phones',
      highlightsBn: [
        'ওয়েব ব্রাউজার, Google (১৯৯৮) ও অনলাইন যোগাযোগের বিপ্লব।',
        'হাবল স্পেস টেলিস্কোপ মহাকাশে পাঠানো হয় (১৯৯০)।',
      ],
      highlightsEn: [
        'Launch of the World Wide Web, early browsers, and Google (1998).',
        'Hubble Space Telescope launched into orbit (1990).',
      ],
    };
  }
  if (birthYear < 2010) {
    return {
      decadeLabelBn: '২০০০-এর দশক',
      decadeLabelEn: '2000s',
      eraBn: 'স্মার্টফোন ও সোশ্যাল মিডিয়ার সূচনা',
      eraEn: 'Social Media & Early Smartphone Era',
      techBn: 'Wi-Fi, ব্রডব্যান্ড, YouTube ও প্রথম iPhone/Android',
      techEn: 'Wi-Fi, broadband, YouTube, and early iPhone/Android',
      highlightsBn: [
        'Facebook, YouTube ও আধুনিক স্মার্টফোন বিপ্লবের সূচনা।',
        'মানব জিনোম প্রকল্প (Human Genome Project) সম্পন্ন।',
      ],
      highlightsEn: [
        'Rise of Facebook, YouTube, and modern touchscreen smartphones.',
        'Completion of the Human Genome Project (2003).',
      ],
    };
  }
  if (birthYear < 2020) {
    return {
      decadeLabelBn: '২০১০-এর দশক',
      decadeLabelEn: '2010s',
      eraBn: 'মোবাইল অ্যাপ ও ক্লাউড কম্পিউটিং যুগ',
      eraEn: 'Apps, Streaming & Cloud Era',
      techBn: '4G ইন্টারনেট, ক্লাউড স্টোরেজ, স্ট্রিমিং ও স্মার্ট ওয়াচ',
      techEn: '4G networks, cloud apps, streaming, and wearables',
      highlightsBn: [
        'মহাকর্ষীয় তরঙ্গ শনাক্ত ও ব্ল্যাক হোলের প্রথম ছবি প্রকাশ।',
        'দৈনন্দিন জীবনে অ্যাপভিত্তিক সেবা ও ডিজিটাল পেমেন্টের প্রসার।',
      ],
      highlightsEn: [
        'Gravitational waves detected and first black hole image captured.',
        'Mobile-first apps and digital payments went global.',
      ],
    };
  }
  return {
    decadeLabelBn: '২০২০-এর দশক',
    decadeLabelEn: '2020s',
    eraBn: 'কৃত্রিম বুদ্ধিমত্তা ও মহাকাশ অনুসন্ধানের যুগ',
    eraEn: 'Modern AI & Space Exploration Era',
    techBn: '5G, জেমস ওয়েব টেলিস্কোপ, বৈদ্যুতিক গাড়ি ও আধুনিক AI',
    techEn: '5G, James Webb Telescope, EVs, and generative AI',
    highlightsBn: [
      'জেমস ওয়েব স্পেস টেলিস্কোপের মাধ্যমে গভীর মহাকাশ পর্যবেক্ষণ।',
      'রিমোট ওয়ার্ক, ডিজিটাল শিক্ষা ও সবুজ শক্তির দ্রুত প্রসার।',
    ],
    highlightsEn: [
      'James Webb Space Telescope unveils deep-universe imagery.',
      'Rapid growth of remote work, clean energy, and smart tech.',
    ],
  };
}

export interface DoubleAgeResult {
  date: Date;
  olderAgeYears: number;
  youngerAgeYears: number;
  isPast: boolean;
  daysFromToday: number;
}

export function calcDoubleAgeDate(
  dob1: Date,
  dob2: Date,
  today: Date
): DoubleAgeResult | null {
  const utc1 = Date.UTC(dob1.getFullYear(), dob1.getMonth(), dob1.getDate());
  const utc2 = Date.UTC(dob2.getFullYear(), dob2.getMonth(), dob2.getDate());
  if (utc1 === utc2) return null;

  const olderUtc = Math.min(utc1, utc2);
  const youngerUtc = Math.max(utc1, utc2);
  const gapMs = youngerUtc - olderUtc;
  const doubleUtc = youngerUtc + gapMs;
  const doubleDate = new Date(doubleUtc);
  const localDouble = new Date(
    doubleDate.getUTCFullYear(),
    doubleDate.getUTCMonth(),
    doubleDate.getUTCDate()
  );
  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const daysFromToday = Math.round((doubleUtc - todayUtc) / 86_400_000);
  const gapYears = Math.round((gapMs / 86_400_000 / 365.2425) * 10) / 10;

  return {
    date: localDouble,
    youngerAgeYears: gapYears,
    olderAgeYears: Math.round(gapYears * 2 * 10) / 10,
    isPast: daysFromToday < 0,
    daysFromToday,
  };
}

