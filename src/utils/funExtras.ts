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

const CHINESE_ZODIAC: Array<Record<Lang, string>> = [
  { bn: 'ইঁদুর', en: 'Rat', hi: 'चूहा', es: 'Rata' },
  { bn: 'ষাঁড়', en: 'Ox', hi: 'बैल', es: 'Buey' },
  { bn: 'বাঘ', en: 'Tiger', hi: 'बाघ', es: 'Tigre' },
  { bn: 'খরগোশ', en: 'Rabbit', hi: 'खरगोश', es: 'Conejo' },
  { bn: 'ড্রাগন', en: 'Dragon', hi: 'ड्रैगन', es: 'Dragón' },
  { bn: 'সাপ', en: 'Snake', hi: 'साँप', es: 'Serpiente' },
  { bn: 'ঘোড়া', en: 'Horse', hi: 'घोड़ा', es: 'Caballo' },
  { bn: 'ছাগল', en: 'Goat', hi: 'बकरी', es: 'Cabra' },
  { bn: 'বানর', en: 'Monkey', hi: 'बंदर', es: 'Mono' },
  { bn: 'মোরগ', en: 'Rooster', hi: 'मुर्गा', es: 'Gallo' },
  { bn: 'কুকুর', en: 'Dog', hi: 'कुत्ता', es: 'Perro' },
  { bn: 'শূকর', en: 'Pig', hi: 'सूअर', es: 'Cerdo' },
];

export function getChineseZodiac(year: number, lang: Lang): string {
  const idx = ((year - 1900) % 12 + 12) % 12;
  return CHINESE_ZODIAC[idx][lang];
}

const BIRTHSTONES: Array<Record<Lang, string>> = [
  { bn: 'গারনেট (Garnet)', en: 'Garnet', hi: 'गार्नेट', es: 'Granate' },
  { bn: 'অ্যামেথিস্ট (Amethyst)', en: 'Amethyst', hi: 'एमेथिस्ट (जमुनिया)', es: 'Amatista' },
  { bn: 'অ্যাকুয়ামেরিন (Aquamarine)', en: 'Aquamarine', hi: 'एक्वामरीन', es: 'Aguamarina' },
  { bn: 'হীরা (Diamond)', en: 'Diamond', hi: 'हीरा', es: 'Diamante' },
  { bn: 'পান্না (Emerald)', en: 'Emerald', hi: 'पन्ना', es: 'Esmeralda' },
  { bn: 'মুক্তা (Pearl)', en: 'Pearl', hi: 'मोती', es: 'Perla' },
  { bn: 'রুবি (Ruby)', en: 'Ruby', hi: 'माणिक (रूबी)', es: 'Rubí' },
  { bn: 'পেরিডট (Peridot)', en: 'Peridot', hi: 'पेरिडॉट', es: 'Peridoto' },
  { bn: 'নীলা (Sapphire)', en: 'Sapphire', hi: 'नीलम', es: 'Zafiro' },
  { bn: 'ওপাল (Opal)', en: 'Opal', hi: 'ओपल', es: 'Ópalo' },
  { bn: 'টোপাজ (Topaz)', en: 'Topaz', hi: 'पुखराज (टोपाज़)', es: 'Topacio' },
  { bn: 'ফিরোজা (Turquoise)', en: 'Turquoise', hi: 'फिरोज़ा', es: 'Turquesa' },
];

export function getBirthstone(monthZeroIndexed: number, lang: Lang): string {
  return BIRTHSTONES[monthZeroIndexed]?.[lang] || '';
}

export function getGeneration(birthYear: number, lang: Lang): string {
  if (birthYear >= 2013) return lang === 'bn' ? 'জেন আলফা (Gen Alpha)' : lang === 'hi' ? 'जेन अल्फा (Gen Alpha)' : lang === 'es' ? 'Generación Alfa' : 'Gen Alpha';
  if (birthYear >= 1997) return lang === 'bn' ? 'জেন জি (Gen Z)' : lang === 'hi' ? 'जेन ज़ी (Gen Z)' : lang === 'es' ? 'Generación Z' : 'Gen Z';
  if (birthYear >= 1981) return lang === 'bn' ? 'মিলেনিয়াল (Millennial)' : lang === 'hi' ? 'मिलेनियल' : lang === 'es' ? 'Millennial' : 'Millennial';
  if (birthYear >= 1965) return lang === 'bn' ? 'জেন এক্স (Gen X)' : lang === 'hi' ? 'जेन एक्स (Gen X)' : lang === 'es' ? 'Generación X' : 'Gen X';
  if (birthYear >= 1946) return lang === 'bn' ? 'বেবি বুমার (Baby Boomer)' : lang === 'hi' ? 'बेबी बूमर' : lang === 'es' ? 'Baby Boomer' : 'Baby Boomer';
  return lang === 'bn' ? 'সাইলেন্ট জেনারেশন' : lang === 'hi' ? 'साइलेंट जेनरेशन' : lang === 'es' ? 'Generación Silenciosa' : 'Silent Generation';
}

const BIRTH_FLOWERS: Array<Record<Lang, string>> = [
  { bn: 'কার্নেশন (Carnation)', en: 'Carnation', hi: 'कार्नेशन', es: 'Clavel' },
  { bn: 'ভায়োলেট (Violet)', en: 'Violet', hi: 'वायलेट', es: 'Violeta' },
  { bn: 'ড্যাফোডিল (Daffodil)', en: 'Daffodil', hi: 'डैफ़ोडिल', es: 'Narciso' },
  { bn: 'ডেইজি (Daisy)', en: 'Daisy', hi: 'डेज़ी', es: 'Margarita' },
  { bn: 'লিলি অব দ্য ভ্যালি', en: 'Lily of the Valley', hi: 'लिली ऑफ़ द वैली', es: 'Lirio de los valles' },
  { bn: 'গোলাপ (Rose)', en: 'Rose', hi: 'गुलाब', es: 'Rosa' },
  { bn: 'লার্কস্পার (Larkspur)', en: 'Larkspur', hi: 'लार्कस्पर', es: 'Espuela de caballero' },
  { bn: 'গ্ল্যাডিওলাস (Gladiolus)', en: 'Gladiolus', hi: 'ग्लैडियोलस', es: 'Gladiolo' },
  { bn: 'অ্যাস্টার (Aster)', en: 'Aster', hi: 'एस्टर', es: 'Áster' },
  { bn: 'গাঁদা (Marigold)', en: 'Marigold', hi: 'गेंदा', es: 'Caléndula' },
  { bn: 'ক্রিস্যান্থেমাম', en: 'Chrysanthemum', hi: 'गुलदाउदी', es: 'Crisantemo' },
  { bn: 'নার্সিসাস (Narcissus)', en: 'Narcissus', hi: 'नरगिस', es: 'Narciso' },
];

export function getBirthFlower(monthZeroIndexed: number, lang: Lang): string {
  return BIRTH_FLOWERS[monthZeroIndexed]?.[lang] || '';
}

export function getBirthSeason(monthZeroIndexed: number, lang: Lang): string {
  // Meteorological season (Northern Hemisphere reference)
  if (monthZeroIndexed === 11 || monthZeroIndexed <= 1) {
    return lang === 'bn' ? 'শীতকাল' : lang === 'hi' ? 'शीत ऋतु' : lang === 'es' ? 'Invierno' : 'Winter';
  }
  if (monthZeroIndexed >= 2 && monthZeroIndexed <= 4) {
    return lang === 'bn' ? 'বসন্তকাল' : lang === 'hi' ? 'वसंत ऋतु' : lang === 'es' ? 'Primavera' : 'Spring';
  }
  if (monthZeroIndexed >= 5 && monthZeroIndexed <= 7) {
    return lang === 'bn' ? 'গ্রীষ্মকাল' : lang === 'hi' ? 'ग्रीष्म ऋतु' : lang === 'es' ? 'Verano' : 'Summer';
  }
  return lang === 'bn' ? 'শরৎকাল' : lang === 'hi' ? 'शरद ऋतु' : lang === 'es' ? 'Otoño' : 'Autumn';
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
  nameHi: string;
  nameEs: string;
  illuminationPercent: number;
  emoji: string;
}

const MOON_PHASES = [
  { bn: 'অমাবস্যা (New Moon)', en: 'New Moon', hi: 'अमावस्या', es: 'Luna nueva', emoji: '🌑' },
  { bn: 'শুক্লপক্ষ (Waxing Crescent)', en: 'Waxing Crescent', hi: 'शुक्ल पक्ष (बढ़ता चाँद)', es: 'Luna creciente', emoji: '🌒' },
  { bn: 'প্রথম চতুর্থাংশ (First Quarter)', en: 'First Quarter', hi: 'प्रथम चतुर्थांश', es: 'Cuarto creciente', emoji: '🌓' },
  { bn: 'বর্ধিত চাঁদ (Waxing Gibbous)', en: 'Waxing Gibbous', hi: 'शुक्ल गिबस', es: 'Gibosa creciente', emoji: '🌔' },
  { bn: 'পূর্ণিমা (Full Moon)', en: 'Full Moon', hi: 'पूर्णिमा', es: 'Luna llena', emoji: '🌕' },
  { bn: 'ক্ষয়িষ্ণু চাঁদ (Waning Gibbous)', en: 'Waning Gibbous', hi: 'कृष्ण गिबस', es: 'Gibosa menguante', emoji: '🌖' },
  { bn: 'শেষ চতুর্থাংশ (Last Quarter)', en: 'Last Quarter', hi: 'अंतिम चतुर्थांश', es: 'Cuarto menguante', emoji: '🌗' },
  { bn: 'কৃষ্ণপক্ষ (Waning Crescent)', en: 'Waning Crescent', hi: 'कृष्ण पक्ष (घटता चाँद)', es: 'Luna menguante', emoji: '🌘' },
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
    nameHi: meta.hi,
    nameEs: meta.es,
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
  decadeLabelHi: string;
  decadeLabelEs: string;
  eraBn: string;
  eraEn: string;
  eraHi: string;
  eraEs: string;
  techBn: string;
  techEn: string;
  techHi: string;
  techEs: string;
  highlightsBn: string[];
  highlightsEn: string[];
  highlightsHi: string[];
  highlightsEs: string[];
}

export function getBirthYearSnapshot(birthYear: number): BirthYearSnapshot {
  if (birthYear < 1960) {
    return {
      decadeLabelBn: '১৯৫০ বা তার আগে',
      decadeLabelEn: '1950s or Earlier',
      decadeLabelHi: '1950 या उससे पहले',
      decadeLabelEs: 'Años 1950 o antes',
      eraBn: 'পোস্ট-ওয়ার ও আধুনিক বিজ্ঞানের সূচনা যুগ',
      eraEn: 'Early Modern & Post-War Era',
      eraHi: 'प्रारंभिक आधुनिक और युद्धोत्तर युग',
      eraEs: 'Era Moderna Temprana y Posguerra',
      techBn: 'রেডিও, ল্যান্ডলাইন টেলিফোন ও সাদা-কালো টিভির সময়',
      techEn: 'Radio, landlines, and early black-and-white TV',
      techHi: 'रेडियो, लैंडलाइन और ब्लैक-एंड-व्हाइट टीवी का दौर',
      techEs: 'Radio, teléfonos fijos y TV en blanco y negro',
      highlightsBn: [
        'ডিএনএ গঠন আবিষ্কার ও মহাকাশ যুগের (Sputnik) সূচনা।',
        'বিশ্বজুড়ে পোলিও টিকা ও আধুনিক ওষুধের ব্যাপক প্রসার।',
      ],
      highlightsEn: [
        'Discovery of DNA structure and the launch of the Space Age.',
        'Widespread rollout of vaccines and modern antibiotics.',
      ],
      highlightsHi: [
        'डीएनए संरचना की खोज और अंतरिक्ष युग की शुरुआत।',
        'टीकों और आधुनिक एंटीबायोटिक दवाओं का व्यापक प्रसार।',
      ],
      highlightsEs: [
        'Descubrimiento de la estructura del ADN e inicio de la era espacial.',
        'Expansión mundial de vacunas y antibióticos modernos.',
      ],
    };
  }
  if (birthYear < 1970) {
    return {
      decadeLabelBn: '১৯৬০-এর দশক',
      decadeLabelEn: '1960s',
      decadeLabelHi: '1960 का दशक',
      decadeLabelEs: 'Años 1960',
      eraBn: 'মহাকাশ বিজয়ের দশক',
      eraEn: 'The Space Race Decade',
      eraHi: 'अंतरिक्ष दौड़ का दशक',
      eraEs: 'La década de la carrera espacial',
      techBn: 'রঙিন টিভি, প্রথম মেইনফ্রেম কম্পিউটার ও স্যাটেলাইট যোগাযোগ',
      techEn: 'Color TV, early mainframes, and satellite links',
      techHi: 'रंगीन टीवी, शुरुआती मेनफ्रेम और सैटेलाइट लिंक',
      techEs: 'TV en color, primeros mainframes y enlaces satelitales',
      highlightsBn: [
        '১৯৬৯ সালে মানুষের প্রথম চাঁদে অবতরণ (Apollo 11)।',
        'ক্যাসেট টেপ ও ইন্টারনেটের পূর্বসূরি ARPANET-এর সূচনা।',
      ],
      highlightsEn: [
        'First human Moon landing in 1969 (Apollo 11).',
        'Audio cassettes and the early roots of ARPANET.',
      ],
      highlightsHi: [
        '1969 में चंद्रमा पर पहला मानव कदम (अपोलो 11)।',
        'ऑडियो कैसेट और इंटरनेट के पूर्वज ARPANET की शुरुआत।',
      ],
      highlightsEs: [
        'Primer alunizaje humano en 1969 (Apolo 11).',
        'Casetes de audio y los inicios de ARPANET.',
      ],
    };
  }
  if (birthYear < 1980) {
    return {
      decadeLabelBn: '১৯৭০-এর দশক',
      decadeLabelEn: '1970s',
      decadeLabelHi: '1970 का दशक',
      decadeLabelEs: 'Años 1970',
      eraBn: 'মাইক্রোপ্রসেসর ও পার্সোনাল কম্পিউটারের জন্ম',
      eraEn: 'Microprocessor & Early PC Era',
      eraHi: 'माइक्रोप्रोसेसर और शुरुआती पीसी का युग',
      eraEs: 'Era del microprocesador y los primeros PC',
      techBn: 'প্রথম ইমেইল, ফ্লপি ডিস্ক, ভিডিও গেম ও পকেট ক্যালকুলেটর',
      techEn: 'First email, floppy disks, arcade games, pocket calculators',
      techHi: 'पहला ईमेल, फ्लॉपी डिस्क, आर्केड गेम और पॉकेट कैलकुलेटर',
      techEs: 'Primer correo, disquetes, arcade y calculadoras de bolsillo',
      highlightsBn: [
        '১৯৭১ সালে বাংলাদেশের স্বাধীনতা অর্জন।',
        'প্রথম মোবাইল ফোন কল (১৯৭৩) ও Apple II কম্পিউটার।',
      ],
      highlightsEn: [
        'First handheld mobile phone call (1973) and Apple II PC.',
        'Breakthroughs in email, Ethernet, and space probes (Voyager).',
      ],
      highlightsHi: [
        'पहली मोबाइल फोन कॉल (1973) और Apple II कंप्यूटर।',
        'ईमेल, ईथरनेट और अंतरिक्ष यान (Voyager) में बड़ी सफलता।',
      ],
      highlightsEs: [
        'Primera llamada móvil (1973) y ordenador Apple II.',
        'Avances en correo electrónico, Ethernet y sondas Voyager.',
      ],
    };
  }
  if (birthYear < 1990) {
    return {
      decadeLabelBn: '১৯৮০-এর দশক',
      decadeLabelEn: '1980s',
      decadeLabelHi: '1980 का दशक',
      decadeLabelEs: 'Años 1980',
      eraBn: 'হোম কম্পিউটার ও ডিজিটাল সংস্কৃতির উত্থান',
      eraEn: 'Home Computing & Digital Rise',
      eraHi: 'होम कंप्यूटर और डिजिटल संस्कृति का उदय',
      eraEs: 'Auge de la informática doméstica y lo digital',
      techBn: 'Walkman, CD প্লেয়ার, VHS এবং শুরুর দিকের PC',
      techEn: 'Walkman, CD players, VHS, and desktop PCs',
      techHi: 'वॉकमैन, सीडी प्लेयर, वीएचएस और डेस्कटॉप पीसी',
      techEs: 'Walkman, lectores de CD, VHS y ordenadores de escritorio',
      highlightsBn: [
        'DNS ও TCP/IP চালু হয়ে আধুনিক ইন্টারনেটের ভিত্তি তৈরি।',
        'বিশ্বজুড়ে পপ সংস্কৃতি ও কম্পিউটার গেমিংয়ের বিস্ফোরণ।',
      ],
      highlightsEn: [
        'Modern internet foundations (TCP/IP & DNS) established.',
        'Explosion of home gaming consoles and digital music.',
      ],
      highlightsHi: [
        'आधुनिक इंटरनेट की नींव (TCP/IP और DNS) रखी गई।',
        'होम गेमिंग कंसोल और डिजिटल संगीत का तेजी से विस्तार।',
      ],
      highlightsEs: [
        'Se establecen las bases de internet moderno (TCP/IP y DNS).',
        'Auge de las consolas domésticas y la música digital.',
      ],
    };
  }
  if (birthYear < 2000) {
    return {
      decadeLabelBn: '১৯৯০-এর দশক',
      decadeLabelEn: '1990s',
      decadeLabelHi: '1990 का दशक',
      decadeLabelEs: 'Años 1990',
      eraBn: 'ওয়ার্ল্ড ওয়াইড ওয়েব ও মোবাইল যুগের শুরু',
      eraEn: 'World Wide Web & Early Mobile',
      eraHi: 'वर्ल्ड वाइड वेब और शुरुआती मोबाइल युग',
      eraEs: 'La web mundial y primeros móviles',
      techBn: 'ডায়াল-আপ ইন্টারনেট, SMS, DVD ও বাটন মোবাইল ফোন',
      techEn: 'Dial-up web, SMS, DVDs, and classic mobile phones',
      techHi: 'डायल-अप इंटरनेट, SMS, DVD और क्लासिक मोबाइल फोन',
      techEs: 'Internet por teléfono, SMS, DVD y móviles clásicos',
      highlightsBn: [
        'ওয়েব ব্রাউজার, Google (১৯৯৮) ও অনলাইন যোগাযোগের বিপ্লব।',
        'হাবল স্পেস টেলিস্কোপ মহাকাশে পাঠানো হয় (১৯৯০)।',
      ],
      highlightsEn: [
        'Launch of the World Wide Web, early browsers, and Google (1998).',
        'Hubble Space Telescope launched into orbit (1990).',
      ],
      highlightsHi: [
        'वर्ल्ड वाइड वेब, शुरुआती ब्राउज़र और Google (1998) की शुरुआत।',
        'हबल स्पेस टेलीस्कोप को कक्षा में भेजा गया (1990)।',
      ],
      highlightsEs: [
        'Lanzamiento de la web, navegadores y Google (1998).',
        'Lanzamiento del telescopio espacial Hubble (1990).',
      ],
    };
  }
  if (birthYear < 2010) {
    return {
      decadeLabelBn: '২০০০-এর দশক',
      decadeLabelEn: '2000s',
      decadeLabelHi: '2000 का दशक',
      decadeLabelEs: 'Años 2000',
      eraBn: 'স্মার্টফোন ও সোশ্যাল মিডিয়ার সূচনা',
      eraEn: 'Social Media & Early Smartphone Era',
      eraHi: 'सोशल मीडिया और शुरुआती स्मार्टफोन का युग',
      eraEs: 'Era de redes sociales y primeros smartphones',
      techBn: 'Wi-Fi, ব্রডব্যান্ড, YouTube ও প্রথম iPhone/Android',
      techEn: 'Wi-Fi, broadband, YouTube, and early iPhone/Android',
      techHi: 'Wi-Fi, ब्रॉडबैंड, YouTube और शुरुआती iPhone/Android',
      techEs: 'Wi-Fi, banda ancha, YouTube y primeros iPhone/Android',
      highlightsBn: [
        'Facebook, YouTube ও আধুনিক স্মার্টফোন বিপ্লবের সূচনা।',
        'মানব জিনোম প্রকল্প (Human Genome Project) সম্পন্ন।',
      ],
      highlightsEn: [
        'Rise of Facebook, YouTube, and modern touchscreen smartphones.',
        'Completion of the Human Genome Project (2003).',
      ],
      highlightsHi: [
        'Facebook, YouTube और आधुनिक टचस्क्रीन स्मार्टफोन का उदय।',
        'ह्यूमन जीनोम प्रोजेक्ट (2003) पूरा हुआ।',
      ],
      highlightsEs: [
        'Auge de Facebook, YouTube y smartphones táctiles modernos.',
        'Finalización del Proyecto Genoma Humano (2003).',
      ],
    };
  }
  if (birthYear < 2020) {
    return {
      decadeLabelBn: '২০১০-এর দশক',
      decadeLabelEn: '2010s',
      decadeLabelHi: '2010 का दशक',
      decadeLabelEs: 'Años 2010',
      eraBn: 'মোবাইল অ্যাপ ও ক্লাউড কম্পিউটিং যুগ',
      eraEn: 'Apps, Streaming & Cloud Era',
      eraHi: 'ऐप्स, स्ट्रीमिंग और क्लाउड का युग',
      eraEs: 'Era de apps, streaming y la nube',
      techBn: '4G ইন্টারনেট, ক্লাউড স্টোরেজ, স্ট্রিমিং ও স্মার্ট ওয়াচ',
      techEn: '4G networks, cloud apps, streaming, and wearables',
      techHi: '4G नेटवर्क, क्लाउड ऐप्स, स्ट्रीमिंग और स्मार्टवॉच',
      techEs: 'Redes 4G, apps en la nube, streaming y relojes inteligentes',
      highlightsBn: [
        'মহাকর্ষীয় তরঙ্গ শনাক্ত ও ব্ল্যাক হোলের প্রথম ছবি প্রকাশ।',
        'দৈনন্দিন জীবনে অ্যাপভিত্তিক সেবা ও ডিজিটাল পেমেন্টের প্রসার।',
      ],
      highlightsEn: [
        'Gravitational waves detected and first black hole image captured.',
        'Mobile-first apps and digital payments went global.',
      ],
      highlightsHi: [
        'गुरुत्वाकर्षण तरंगों की खोज और ब्लैक होल की पहली तस्वीर।',
        'मोबाइल ऐप्स और डिजिटल भुगतान का वैश्विक विस्तार।',
      ],
      highlightsEs: [
        'Detección de ondas gravitacionales y primera imagen de un agujero negro.',
        'Expansión mundial de apps móviles y pagos digitales.',
      ],
    };
  }
  return {
    decadeLabelBn: '২০২০-এর দশক',
    decadeLabelEn: '2020s',
    decadeLabelHi: '2020 का दशक',
    decadeLabelEs: 'Años 2020',
    eraBn: 'কৃত্রিম বুদ্ধিমত্তা ও মহাকাশ অনুসন্ধানের যুগ',
    eraEn: 'Modern AI & Space Exploration Era',
    eraHi: 'आधुनिक AI और अंतरिक्ष अन्वेषण का युग',
    eraEs: 'Era de la IA moderna y exploración espacial',
    techBn: '5G, জেমস ওয়েব টেলিস্কোপ, বৈদ্যুতিক গাড়ি ও আধুনিক AI',
    techEn: '5G, James Webb Telescope, EVs, and generative AI',
    techHi: '5G, जेम्स वेब टेलीस्कोप, ईवी और आधुनिक AI',
    techEs: '5G, telescopio James Webb, vehículos eléctricos e IA',
    highlightsBn: [
      'জেমস ওয়েব স্পেস টেলিস্কোপের মাধ্যমে গভীর মহাকাশ পর্যবেক্ষণ।',
      'রিমোট ওয়ার্ক, ডিজিটাল শিক্ষা ও সবুজ শক্তির দ্রুত প্রসার।',
    ],
    highlightsEn: [
      'James Webb Space Telescope unveils deep-universe imagery.',
      'Rapid growth of remote work, clean energy, and smart tech.',
    ],
    highlightsHi: [
      'जेम्स वेब टेलीस्कोप ने गहरे ब्रह्मांड की तस्वीरें दिखाईं।',
      'रिमोट वर्क, स्वच्छ ऊर्जा और स्मार्ट तकनीक का तेज विकास।',
    ],
    highlightsEs: [
      'El telescopio James Webb revela imágenes del universo profundo.',
      'Rápido avance del teletrabajo, energía limpia y tecnología inteligente.',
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

