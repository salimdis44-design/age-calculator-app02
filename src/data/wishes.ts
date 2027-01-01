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
  hi: string;
  es: string;
}

export const WISH_CATEGORIES: Array<{
  id: WishCategory;
  labelBn: string;
  labelEn: string;
  labelHi: string;
  labelEs: string;
}> = [
  { id: 'parents', labelBn: 'মা–বাবা', labelEn: 'Parents', labelHi: 'माता–पिता', labelEs: 'Padres' },
  { id: 'sibling', labelBn: 'ভাই–বোন', labelEn: 'Sibling', labelHi: 'भाई–बहन', labelEs: 'Hermanos' },
  { id: 'friend', labelBn: 'বন্ধু', labelEn: 'Friend', labelHi: 'दोस्त', labelEs: 'Amigo' },
  { id: 'spouse', labelBn: 'জীবনসঙ্গী', labelEn: 'Spouse', labelHi: 'जीवनसाथी', labelEs: 'Pareja' },
  { id: 'colleague', labelBn: 'সহকর্মী', labelEn: 'Colleague', labelHi: 'सहकर्मी', labelEs: 'Colega' },
  { id: 'baby', labelBn: 'ছোট্ট শিশু', labelEn: 'Baby / Kid', labelHi: 'नन्हा शिशु', labelEs: 'Bebé / Niño' },
];

export const WISH_TEMPLATES: WishTemplate[] = [
  // Parents
  {
    id: 'p1',
    category: 'parents',
    bn: 'শুভ জন্মদিন! আপনার ভালোবাসা, দোয়া আর ছায়ায় আমাদের জীবন সুন্দর। আল্লাহ আপনাকে সুস্থ ও দীর্ঘ জীবন দান করুন।',
    en: 'Happy Birthday! Your love and blessings guide us every single day. Wishing you good health and endless happiness.',
    hi: 'जन्मदिन की हार्दिक शुभकामनाएँ! आपका प्रेम और आशीर्वाद हमें हर दिन राह दिखाता है। आपके उत्तम स्वास्थ्य और अनंत खुशियों की कामना।',
    es: '¡Feliz cumpleaños! Tu amor y bendiciones nos guían cada día. Te deseamos salud y felicidad infinita.',
  },
  {
    id: 'p2',
    category: 'parents',
    bn: 'জীবনের সবচেয়ে বড় আশীর্বাদ আপনি। জন্মদিনে অনেক শ্রদ্ধা, ভালোবাসা আর সুস্থতার কামনা রইল।',
    en: 'You are our greatest blessing. Sending endless love, gratitude, and warmest wishes on your birthday.',
    hi: 'आप हमारे जीवन का सबसे बड़ा आशीर्वाद हैं। जन्मदिन पर ढेर सारा सम्मान, प्यार और स्वस्थ जीवन की शुभकामनाएँ।',
    es: 'Eres nuestra mayor bendición. Te enviamos todo nuestro amor, gratitud y mejores deseos en tu cumpleaños.',
  },
  {
    id: 'p3',
    category: 'parents',
    bn: 'আপনার হাসিটাই আমাদের পুরো পরিবারের আনন্দ। শুভ জন্মদিন—প্রতিটি দিন কাটুক শান্তি আর সুস্বাস্থ্যে।',
    en: 'Your smile lights up our entire home. Happy Birthday—may every day bring peace and good health.',
    hi: 'आपकी मुस्कान हमारे पूरे घर को रोशन करती है। शुभ जन्मदिन—आपका हर दिन शांति और सेहत से भरा रहे।',
    es: 'Tu sonrisa ilumina todo nuestro hogar. ¡Feliz cumpleaños! Que cada día te traiga paz y salud.',
  },
  // Sibling
  {
    id: 's1',
    category: 'sibling',
    bn: 'শুভ জন্মদিন! ঝগড়া আর খুনসুটির পরেও তুই আমার সবচেয়ে প্রিয় মানুষ। তোর সব স্বপ্ন পূরণ হোক।',
    en: 'Happy Birthday! Even after all our silly fights, you remain my favorite person. May all your dreams come true.',
    hi: 'जन्मदिन मुबारक! सारी नोकझोंक के बाद भी तुम मेरे सबसे प्रिय इंसान हो। तुम्हारे सारे सपने पूरे हों।',
    es: '¡Feliz cumpleaños! Incluso después de nuestras peleas, sigues siendo mi persona favorita. Que se cumplan tus sueños.',
  },
  {
    id: 's2',
    category: 'sibling',
    bn: 'নতুন বছরটি তোর জীবনে বয়ে আনুক সাফল্য, আনন্দ আর দারুণ সব স্মৃতি। শুভ জন্মদিন!',
    en: 'Wishing you a year filled with success, laughter, and unforgettable memories. Happy Birthday!',
    hi: 'आने वाला वर्ष तुम्हारे जीवन में सफलता, हँसी और यादगार पल लेकर आए। जन्मदिन मुबारक!',
    es: 'Te deseo un año lleno de éxito, risas y recuerdos inolvidables. ¡Feliz cumpleaños!',
  },
  {
    id: 's3',
    category: 'sibling',
    bn: 'সব সময় পাশে থাকার জন্য ধন্যবাদ। জন্মদিনে অনেক ভালোবাসা ও শুভকামনা রইল।',
    en: 'Thank you for always having my back. Sending tons of love and good wishes on your special day.',
    hi: 'हमेशा साथ देने के लिए शुक्रिया। तुम्हारे खास दिन पर ढेर सारा प्यार और शुभकामनाएँ।',
    es: 'Gracias por estar siempre a mi lado. Te envío mucho amor y buenos deseos en tu día especial.',
  },
  // Friend
  {
    id: 'f1',
    category: 'friend',
    bn: 'শুভ জন্মদিন বন্ধু! আমাদের আড্ডা, হাসি আর বন্ধুত্ব আজীবন অটুট থাকুক। সামনে আরও দারুণ সময় আসুক!',
    en: 'Happy Birthday, friend! Here is to our laughter, memories, and many more adventures ahead.',
    hi: 'जन्मदिन मुबारक दोस्त! हमारी हँसी, यादें और दोस्ती हमेशा यूँ ही बनी रहे। आगे और भी शानदार सफर हो!',
    es: '¡Feliz cumpleaños, amigo! Brindo por nuestras risas, recuerdos y muchas aventuras por venir.',
  },
  {
    id: 'f2',
    category: 'friend',
    bn: 'তোর মতো খাঁটি বন্ধু পাওয়া সত্যিই সৌভাগ্যের। আজকের দিনটি প্রাণভরে উপভোগ কর—শুভ জন্মদিন!',
    en: 'Lucky to have a true friend like you. Celebrate big today—Happy Birthday!',
    hi: 'तुम्हारे जैसा सच्चा दोस्त मिलना सौभाग्य की बात है। आज का दिन खुलकर मनाओ—जन्मदिन मुबारक!',
    es: 'Qué suerte tener una amistad verdadera como la tuya. Celebra a lo grande hoy—¡Feliz cumpleaños!',
  },
  {
    id: 'f3',
    category: 'friend',
    bn: 'নতুন বছরে সব চিন্তা দূর হোক, আসুক নতুন সুযোগ আর অফুরন্ত আনন্দ। শুভ জন্মদিন!',
    en: 'May this new chapter bring fresh opportunities, big wins, and endless joy. Happy Birthday!',
    hi: 'यह नया साल नए अवसर, बड़ी सफलताएँ और अपार खुशियाँ लेकर आए। जन्मदिन मुबारक!',
    es: 'Que este nuevo capítulo traiga nuevas oportunidades, grandes logros y alegría sin fin. ¡Feliz cumpleaños!',
  },
  // Spouse
  {
    id: 'sp1',
    category: 'spouse',
    bn: 'শুভ জন্মদিন প্রিয়! তোমার সাথে কাটানো প্রতিটি দিন আমার কাছে সেরা উপহার। আজীবন এভাবেই পাশে থেকো।',
    en: 'Happy Birthday, my love! Every day spent with you is my favorite gift. Grateful for you always.',
    hi: 'जन्मदिन मुबारक हो प्रिय! तुम्हारे साथ बीता हर दिन मेरे लिए सबसे प्यारा उपहार है। हमेशा ऐसे ही साथ रहना।',
    es: '¡Feliz cumpleaños, amor! Cada día contigo es mi regalo favorito. Siempre agradecido por ti.',
  },
  {
    id: 'sp2',
    category: 'spouse',
    bn: 'আমার জীবনের সবচেয়ে সুন্দর অধ্যায় তুমি। জন্মদিনে অনেক ভালোবাসা—সবসময় সুখী ও সুস্থ থেকো।',
    en: 'You are the most beautiful chapter of my life. Wishing you joy, warmth, and love today and always.',
    hi: 'तुम मेरे जीवन का सबसे खूबसूरत अध्याय हो। जन्मदिन पर ढेर सारा प्यार—हमेशा खुश और स्वस्थ रहो।',
    es: 'Eres el capítulo más hermoso de mi vida. Te deseo alegría, calidez y amor hoy y siempre.',
  },
  {
    id: 'sp3',
    category: 'spouse',
    bn: 'একসাথে আরও শত শত বসন্ত আর স্মৃতি গড়ার প্রত্যাশায়—শুভ জন্মদিন!',
    en: 'Here is to countless more seasons and memories together. Happy Birthday!',
    hi: 'साथ मिलकर और भी अनगिनत मौसम और यादें सँजोने की कामना के साथ—शुभ जन्मदिन!',
    es: 'Por infinitas estaciones y recuerdos más juntos. ¡Feliz cumpleaños!',
  },
  // Colleague
  {
    id: 'c1',
    category: 'colleague',
    bn: 'শুভ জন্মদিন! আপনার কর্মজীবন ও ব্যক্তিগত জীবনে আরও সাফল্য, সুস্বাস্থ্য এবং প্রশান্তি কামনা করি।',
    en: 'Happy Birthday! Wishing you continued success, great health, and happiness in both work and life.',
    hi: 'जन्मदिन की शुभकामनाएँ! आपके करियर और निजी जीवन में निरंतर सफलता, उत्तम स्वास्थ्य और खुशियों की कामना।',
    es: '¡Feliz cumpleaños! Te deseo éxito continuo, gran salud y felicidad en el trabajo y la vida.',
  },
  {
    id: 'c2',
    category: 'colleague',
    bn: 'আপনার মতো সহকর্মীর সাথে কাজ করা আনন্দের। জন্মদিনে আন্তরিক শুভেচ্ছা ও শুভকামনা।',
    en: 'It is a pleasure working with you. Sending warm wishes on your birthday and for the year ahead.',
    hi: 'आपके साथ काम करना खुशी की बात है। जन्मदिन और आने वाले वर्ष के लिए हार्दिक शुभकामनाएँ।',
    es: 'Es un placer trabajar contigo. Te envío mis mejores deseos en tu cumpleaños y para el año que comienza.',
  },
  // Baby / Kid
  {
    id: 'b1',
    category: 'baby',
    bn: 'শুভ জন্মদিন ছোট্ট সোনা! তোমার নিষ্পাপ হাসিতে ভরে উঠুক পুরো বাড়ি। সুস্থ, সুন্দর ও উজ্জ্বল ভবিষ্যৎ কামনা করি।',
    en: 'Happy Birthday, little star! May your bright smile fill every room and your future shine wonderfully.',
    hi: 'जन्मदिन मुबारक नन्हे सितारे! तुम्हारी प्यारी मुस्कान से पूरा घर खिल उठे और तुम्हारा भविष्य उज्ज्वल हो।',
    es: '¡Feliz cumpleaños, estrellita! Que tu dulce sonrisa llene cada rincón y tu futuro brille con luz propia.',
  },
  {
    id: 'b2',
    category: 'baby',
    bn: 'ছোট্ট পায়ে বড় স্বপ্নের পথে এগিয়ে যাও। জন্মদিনে অনেক আদর, দোয়া ও ভালোবাসা রইল।',
    en: 'Grow happy, curious, and kind. Sending lots of hugs, blessings, and birthday cheer!',
    hi: 'खुश, जिज्ञासु और दयालु बनकर आगे बढ़ो। जन्मदिन पर ढेर सारा प्यार और आशीर्वाद!',
    es: 'Crece feliz, curioso y bondadoso. ¡Muchos abrazos, bendiciones y alegría en tu cumpleaños!',
  },
];

export const EVENT_TYPE_LABELS: Record<
  EventType,
  { bn: string; en: string; hi: string; es: string; recurring: 'yearly' | 'monthly' | 'once' }
> = {
  birthday: { bn: 'জন্মদিন', en: 'Birthday', hi: 'जन्मदिन', es: 'Cumpleaños', recurring: 'yearly' },
  anniversary: { bn: 'বিবাহবার্ষিকী', en: 'Anniversary', hi: 'वर्षगांठ', es: 'Aniversario', recurring: 'yearly' },
  baby: { bn: 'শিশুর মাস পূর্তি', en: 'Baby Milestone', hi: 'शिशु माइलस्टोन', es: 'Hito del bebé', recurring: 'monthly' },
  exam: { bn: 'পরীক্ষা / আবেদন', en: 'Exam / Deadline', hi: 'परीक्षा / अंतिम तिथि', es: 'Examen / Fecha límite', recurring: 'once' },
  expiry: { bn: 'মেয়াদ শেষ', en: 'Expiry Date', hi: 'समाप्ति तिथि', es: 'Vencimiento', recurring: 'once' },
  other: { bn: 'অন্যান্য ইভেন্ট', en: 'Other Event', hi: 'अन्य इवेंट', es: 'Otro evento', recurring: 'once' },
};

export function getWishesForCategory(category: WishCategory, lang: Lang): string[] {
  return WISH_TEMPLATES.filter((w) => w.category === category).map((w) => w[lang]);
}
