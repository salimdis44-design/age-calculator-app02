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
