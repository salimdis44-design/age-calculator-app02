import { EventType, Lang } from '../types';

export type WishCategory =
  | 'parents'
  | 'sibling'
  | 'friend'
  | 'spouse'
  | 'colleague'
  | 'baby';

export interface WishTemplate {
  id: string;
  category: WishCategory;
  bn: string;
  en: string;
}

export const WISH_CATEGORIES: Array<{
  id: WishCategory;
  labelBn: string;
  labelEn: string;
}> = [
  { id: 'parents', labelBn: 'মা–বাবা', labelEn: 'Parents' },
  { id: 'sibling', labelBn: 'ভাই–বোন', labelEn: 'Sibling' },
  { id: 'friend', labelBn: 'বন্ধু', labelEn: 'Friend' },
  { id: 'spouse', labelBn: 'জীবনসঙ্গী', labelEn: 'Spouse' },
  { id: 'colleague', labelBn: 'সহকর্মী', labelEn: 'Colleague' },
  { id: 'baby', labelBn: 'ছোট্ট শিশু', labelEn: 'Baby / Kid' },
];

export const WISH_TEMPLATES: WishTemplate[] = [
  // Parents
  {
    id: 'p1',
    category: 'parents',
    bn: 'শুভ জন্মদিন! আপনার ভালোবাসা, দোয়া আর ছায়ায় আমাদের জীবন সুন্দর। আল্লাহ আপনাকে সুস্থ ও দীর্ঘ জীবন দান করুন।',
    en: 'Happy Birthday! Your love and blessings guide us every single day. Wishing you good health and endless happiness.',
  },
  {
    id: 'p2',
    category: 'parents',
    bn: 'জীবনের সবচেয়ে বড় আশীর্বাদ আপনি। জন্মদিনে অনেক শ্রদ্ধা, ভালোবাসা আর সুস্থতার কামনা রইল।',
    en: 'You are our greatest blessing. Sending endless love, gratitude, and warmest wishes on your birthday.',
  },
  {
    id: 'p3',
    category: 'parents',
    bn: 'আপনার হাসিটাই আমাদের পুরো পরিবারের আনন্দ। শুভ জন্মদিন—প্রতিটি দিন কাটুক শান্তি আর সুস্বাস্থ্যে।',
    en: 'Your smile lights up our entire home. Happy Birthday—may every day bring peace and good health.',
  },
  // Sibling
  {
    id: 's1',
    category: 'sibling',
    bn: 'শুভ জন্মদিন! ঝগড়া আর খুনসুটির পরেও তুই আমার সবচেয়ে প্রিয় মানুষ। তোর সব স্বপ্ন পূরণ হোক।',
    en: 'Happy Birthday! Even after all our silly fights, you remain my favorite person. May all your dreams come true.',
  },
  {
    id: 's2',
    category: 'sibling',
    bn: 'নতুন বছরটি তোর জীবনে বয়ে আনুক সাফল্য, আনন্দ আর দারুণ সব স্মৃতি। শুভ জন্মদিন!',
    en: 'Wishing you a year filled with success, laughter, and unforgettable memories. Happy Birthday!',
  },
  {
    id: 's3',
    category: 'sibling',
    bn: 'সব সময় পাশে থাকার জন্য ধন্যবাদ। জন্মদিনে অনেক ভালোবাসা ও শুভকামনা রইল।',
    en: 'Thank you for always having my back. Sending tons of love and good wishes on your special day.',
  },
  // Friend
  {
    id: 'f1',
    category: 'friend',
    bn: 'শুভ জন্মদিন বন্ধু! আমাদের আড্ডা, হাসি আর বন্ধুত্ব আজীবন অটুট থাকুক। সামনে আরও দারুণ সময় আসুক!',
    en: 'Happy Birthday, friend! Here is to our laughter, memories, and many more adventures ahead.',
  },
  {
    id: 'f2',
    category: 'friend',
    bn: 'তোর মতো খাঁটি বন্ধু পাওয়া সত্যিই সৌভাগ্যের। আজকের দিনটি প্রাণভরে উপভোগ কর—শুভ জন্মদিন!',
    en: 'Lucky to have a true friend like you. Celebrate big today—Happy Birthday!',
  },
  {
    id: 'f3',
    category: 'friend',
    bn: 'নতুন বছরে সব চিন্তা দূর হোক, আসুক নতুন সুযোগ আর অফুরন্ত আনন্দ। শুভ জন্মদিন!',
    en: 'May this new chapter bring fresh opportunities, big wins, and endless joy. Happy Birthday!',
  },
  // Spouse
  {
    id: 'sp1',
    category: 'spouse',
    bn: 'শুভ জন্মদিন প্রিয়! তোমার সাথে কাটানো প্রতিটি দিন আমার কাছে সেরা উপহার। আজীবন এভাবেই পাশে থেকো।',
    en: 'Happy Birthday, my love! Every day spent with you is my favorite gift. Grateful for you always.',
  },
  {
    id: 'sp2',
    category: 'spouse',
    bn: 'আমার জীবনের সবচেয়ে সুন্দর অধ্যায় তুমি। জন্মদিনে অনেক ভালোবাসা—সবসময় সুখী ও সুস্থ থেকো।',
    en: 'You are the most beautiful chapter of my life. Wishing you joy, warmth, and love today and always.',
  },
  {
    id: 'sp3',
    category: 'spouse',
    bn: 'একসাথে আরও শত শত বসন্ত আর স্মৃতি গড়ার প্রত্যাশায়—শুভ জন্মদিন!',
    en: 'Here is to countless more seasons and memories together. Happy Birthday!',
  },
  // Colleague
  {
    id: 'c1',
    category: 'colleague',
    bn: 'শুভ জন্মদিন! আপনার কর্মজীবন ও ব্যক্তিগত জীবনে আরও সাফল্য, সুস্বাস্থ্য এবং প্রশান্তি কামনা করি।',
    en: 'Happy Birthday! Wishing you continued success, great health, and happiness in both work and life.',
  },
  {
    id: 'c2',
    category: 'colleague',
    bn: 'আপনার মতো সহকর্মীর সাথে কাজ করা আনন্দের। জন্মদিনে আন্তরিক শুভেচ্ছা ও শুভকামনা।',
    en: 'It is a pleasure working with you. Sending warm wishes on your birthday and for the year ahead.',
  },
  // Baby / Kid
  {
    id: 'b1',
    category: 'baby',
    bn: 'শুভ জন্মদিন ছোট্ট সোনা! তোমার নিষ্পাপ হাসিতে ভরে উঠুক পুরো বাড়ি। সুস্থ, সুন্দর ও উজ্জ্বল ভবিষ্যৎ কামনা করি।',
    en: 'Happy Birthday, little star! May your bright smile fill every room and your future shine wonderfully.',
  },
  {
    id: 'b2',
    category: 'baby',
    bn: 'ছোট্ট পায়ে বড় স্বপ্নের পথে এগিয়ে যাও। জন্মদিনে অনেক আদর, দোয়া ও ভালোবাসা রইল।',
    en: 'Grow happy, curious, and kind. Sending lots of hugs, blessings, and birthday cheer!',
  },
];

export const EVENT_TYPE_LABELS: Record<
  EventType,
  { bn: string; en: string; recurring: 'yearly' | 'monthly' | 'once' }
> = {
  birthday: { bn: 'জন্মদিন', en: 'Birthday', recurring: 'yearly' },
  anniversary: { bn: 'বিবাহবার্ষিকী', en: 'Anniversary', recurring: 'yearly' },
  baby: { bn: 'শিশুর মাস পূর্তি', en: 'Baby Milestone', recurring: 'monthly' },
  exam: { bn: 'পরীক্ষা / আবেদন', en: 'Exam / Deadline', recurring: 'once' },
  expiry: { bn: 'মেয়াদ শেষ', en: 'Expiry Date', recurring: 'once' },
  other: { bn: 'অন্যান্য ইভেন্ট', en: 'Other Event', recurring: 'once' },
};

export function getWishesForCategory(category: WishCategory, lang: Lang): string[] {
  return WISH_TEMPLATES.filter((w) => w.category === category).map((w) => w[lang]);
}
