import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Baby,
  Bell,
  Briefcase,
  CalendarHeart,
  CalendarSync,
  Check,
  ChevronDown,
  FileText,
  Flag,
  Globe,
  Globe2,
  Grid3x3,
  HelpCircle,
  Moon,
  PawPrint,
  Plane,
  Sparkles,
  Sun,
  Timer,
  Users,
  X,
} from 'lucide-react';
import {
  DrawerToolId,
  GoalCountdown,
  Lang,
  ReminderPrefs,
  SavedBirthday,
  UserProfile,
  VisaTrip,
} from '../types';
import {
  calculateAge,
  getTodayDate,
  parseLocalDate,
  toBanglaDate,
  toDateInputValue,
} from '../utils/ageCalc';
import {
  BANGLA_MONTH_OPTIONS,
  WORLD_TIME_CITIES,
  banglaToGregorian,
  calcPregnancyEDD,
  getBanglaMonthLength,
  getLocalTimeZone,
  getTimeZoneOffsetMinutes,
  gregorianToHijriApprox,
} from '../utils/extraTools';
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
import { PremiumGate } from './PremiumGate';
import { NativeAdSlot } from './NativeAdSlot';
import {
  BabyTrackerPanel,
  FamilyTreePanel,
  MilestonesPanel,
  PetAgePanel,
} from './GlobalLifeTools';
import {
  GoalCountdownsPanel,
  ReminderSettingsPanel,
  VisaCounterPanel,
} from './GlobalProTools';
import {
  BiorhythmPanel,
  LifeCalendarPanel,
  LifeExpectancyPanel,
} from './PremiumLifePanels';
import {
  AnniversaryPanel,
  LifeReportPanel,
  LuckyRepeatsPanel,
} from './PremiumStoryPanels';

interface DrawerToolsModalProps {
  tool: DrawerToolId;
  lang: Lang;
  defaultDob: string;
  birthdays: SavedBirthday[];
  userProfile: UserProfile | null;
  goals: GoalCountdown[];
  visaTrips: VisaTrip[];
  babyChecked: Record<string, string[]>;
  reminderPrefs: ReminderPrefs;
  onSaveGoals: (goals: GoalCountdown[]) => void;
  onSaveVisaTrips: (trips: VisaTrip[]) => void;
  onToggleBabyCheck: (dobKey: string, itemId: string) => void;
  onSaveReminderPrefs: (prefs: ReminderPrefs) => void;
  onQuickAddBirthday: (entry: Omit<SavedBirthday, 'id' | 'createdAt'>) => void;
  onExportFullBackup: () => void;
  onTriggerImportBackup: () => void;
  hasNativeBanner?: boolean;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

const FAQ_ITEMS = [
  {
    qBn: 'লিপ ইয়ারে (২৯ ফেব্রুয়ারি) জন্ম হলে বয়স ও জন্মদিন কীভাবে হিসাব হয়?',
    qEn: 'How are leap year (Feb 29) birthdays calculated?',
    qHi: 'लीप वर्ष (29 फरवरी) के जन्मदिन की गणना कैसे की जाती है?',
    qEs: '¿Cómo se calculan los cumpleaños en año bisiesto (29 de febrero)?',
    aBn: 'যে বছরগুলোতে ২৯ ফেব্রুয়ারি নেই, সেসব বছরে পরবর্তী জন্মদিনের হিসাব ২৮ ফেব্রুয়ারি ধরে নিখুঁতভাবে দেখানো হয়। মোট দিন ও সপ্তাহ হিসাবের সময় প্রতিটি লিপ ইয়ারের বাড়তি দিন ধরা হয়।',
    aEn: 'In non-leap years, Feb 29 birthdays safely clamp to Feb 28 for countdowns and upcoming lists. Total days and weeks always include every leap day.',
    aHi: 'गैर-लीप वर्षों में 29 फरवरी के जन्मदिन काउंटडाउन के लिए 28 फरवरी पर सुरक्षित रूप से गणना किए जाते हैं। कुल दिनों और सप्ताहों में हर लीप दिन शामिल रहता है।',
    aEs: 'En años no bisiestos, los cumpleaños del 29 de febrero se ajustan al 28 de febrero para las cuentas regresivas. El total de días y semanas siempre incluye cada día bisiesto.',
  },
  {
    qBn: 'বাংলা ও হিজরি তারিখ কি স্থানীয় চাঁদ দেখার সাথে হুবহু মিলবে?',
    qEn: 'How accurate are the Bangla and Hijri calendar dates?',
    qHi: 'बांग्ला और हिजरी कैलेंडर तिथियाँ कितनी सटीक हैं?',
    qEs: '¿Qué tan precisas son las fechas de los calendarios bengalí e hijri?',
    aBn: 'বাংলা তারিখ বাংলা একাডেমির ২০১৯ সালের সংশোধিত বর্ষপঞ্জি (পহেলা বৈশাখ ১৪ এপ্রিল) অনুযায়ী সঠিক। হিজরি তারিখ উম্মুল কুরা হিসাবের ভিত্তিতে আনুমানিক—স্থানীয় চাঁদ দেখার ওপর ভিত্তি করে ±১ দিন পার্থক্য হতে পারে।',
    aEn: 'Bangla dates follow the revised 2019 Bangla Academy calendar (Pohela Boishakh = April 14). Hijri dates use the Umm al-Qura calculation and may vary ±1 day depending on local moon sighting.',
    aHi: 'बांग्ला तिथियाँ संशोधित 2019 बांग्ला अकादमी कैलेंडर के अनुसार हैं। हिजरी तिथियाँ उम्म अल-क़ुरा गणना पर आधारित अनुमानित हैं और स्थानीय चाँद दिखने पर ±1 दिन भिन्न हो सकती हैं।',
    aEs: 'Las fechas bengalíes siguen el calendario revisado de 2019. Las fechas hijri usan el cálculo Umm al-Qura y pueden variar ±1 día según el avistamiento local de la luna.',
  },
  {
    qBn: 'জন্মদিন বা ইভেন্টের রিমাইন্ডার কীভাবে কাজ করে?',
    qEn: 'How do birthday and event reminders work?',
    qHi: 'जन्मदिन और इवेंट रिमाइंडर कैसे काम करते हैं?',
    qEs: '¿Cómo funcionan los recordatorios de cumpleaños y eventos?',
    aBn: 'ওয়েব/PWA ব্যবহারকারীরা "আমার তারিখ" ট্যাবের প্রতিটি কার্ডে থাকা রিমাইন্ডার (.ics) বাটনে চাপ দিয়ে Google বা Apple Calendar-এ ৭ দিন, ১ দিন আগে ও সেদিনের অ্যালার্ম যুক্ত করতে পারবেন। আর অ্যান্ড্রয়েড APK-তে লোকাল নোটিফিকেশন সাপোর্ট যুক্ত আছে।',
    aEn: 'On web/PWA, tap the .ics button on any saved card to import 7-day, 1-day, and same-day alarms into Google or Apple Calendar. Native Android APK builds also wire local notifications.',
    aHi: 'वेब/PWA पर किसी भी सहेजे गए कार्ड पर .ics बटन टैप करके Google या Apple Calendar में 7 दिन, 1 दिन और उसी दिन का अलार्म जोड़ें। Android ऐप में लोकल नोटिफिकेशन भी उपलब्ध हैं।',
    aEs: 'En web/PWA, toca el botón .ics en cualquier tarjeta guardada para importar alarmas de 7 días, 1 día y del mismo día a Google o Apple Calendar. La app de Android también incluye notificaciones locales.',
  },
  {
    qBn: 'আমার সেভ করা তারিখগুলো কোথায় সংরক্ষিত থাকে?',
    qEn: 'Where are my saved dates stored?',
    qHi: 'मेरी सहेजी गई तिथियाँ कहाँ संग्रहीत होती हैं?',
    qEs: '¿Dónde se guardan mis fechas?',
    aBn: 'আপনার সব জন্মদিন, ইভেন্ট, প্রোফাইল ও সাম্প্রতিক হিসাব কেবল আপনার নিজের ফোনের ব্রাউজার/অ্যাপে (Local Storage) সংরক্ষিত থাকে—কোনো সার্ভারে পাঠানো হয় না। ফোন বদলানোর আগে "ব্যাকআপ" ফাইল ডাউনলোড করে রাখা ভালো।',
    aEn: 'Everything is stored locally on your device only—never sent to any server. Remember to export a JSON backup before switching phones or clearing browser data.',
    aHi: 'आपकी सभी तिथियाँ और डेटा केवल आपके डिवाइस के लोकल स्टोरेज में सुरक्षित रहते हैं—किसी सर्वर पर नहीं भेजे जाते। फ़ोन बदलने से पहले JSON बैकअप डाउनलोड करें।',
    aEs: 'Todo se guarda únicamente en tu dispositivo y nunca se envía a ningún servidor. Recuerda exportar una copia de seguridad JSON antes de cambiar de teléfono.',
  },
  {
    qBn: 'গর্ভকালীন (EDD) হিসাব কি চিকিৎসা পরামর্শের বিকল্প?',
    qEn: 'Is the Pregnancy EDD calculator medical advice?',
    qHi: 'क्या गर्भावस्था (EDD) कैलकुलेटर चिकित्सा सलाह है?',
    qEs: '¿La calculadora de fecha probable de parto (EDD) es consejo médico?',
    aBn: 'না। এটি কেবল সাধারণ গাণিতিক নিয়ম (Naegele’s rule) অনুযায়ী আনুমানিক সময় জানায়। প্রকৃত তারিখ ও যেকোনো স্বাস্থ্যগত বিষয়ে অবশ্যই চিকিৎসকের পরামর্শ ও আল্ট্রাসনোগ্রাম রিপোর্ট অনুসরণ করুন।',
    aEn: 'No. It provides an estimate based on standard cycle math (Naegele’s rule). Always consult a qualified doctor and ultrasound reports for accurate care.',
    aHi: 'नहीं। यह केवल सामान्य गणितीय नियम (Naegele’s rule) के आधार पर अनुमान देता है। सटीक जानकारी और देखभाल के लिए हमेशा योग्य डॉक्टर से सलाह लें।',
    aEs: 'No. Ofrece una estimación basada en la regla matemática estándar (regla de Naegele). Consulta siempre a un médico y tus ecografías.',
  },
];

export function DrawerToolsModal({
  tool,
  lang,
  defaultDob,
  birthdays,
  userProfile,
  goals,
  visaTrips,
  babyChecked,
  reminderPrefs,
  onSaveGoals,
  onSaveVisaTrips,
  onToggleBabyCheck,
  onSaveReminderPrefs,
  onQuickAddBirthday,
  onExportFullBackup,
  onTriggerImportBackup,
  hasNativeBanner = false,
  onNotify,
  onClose,
}: DrawerToolsModalProps) {
  const todayDate = getTodayDate();
  const todayStr = toDateInputValue(todayDate);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const meta = {
    converter: {
      titleBn: 'তারিখ কনভার্টার (ইংরেজি ↔ বাংলা ও হিজরি)',
      titleEn: 'Date Converter (EN ↔ BN & Hijri)',
      Icon: CalendarSync,
    },
    service: {
      titleBn: 'চাকরির মোট মেয়াদ (Service Length)',
      titleEn: 'Service Length Calculator',
      Icon: Briefcase,
    },
    edd: {
      titleBn: 'গর্ভকালীন / সম্ভাব্য জন্মতারিখ (EDD)',
      titleEn: 'Pregnancy Due Date (EDD)',
      Icon: Baby,
    },
    worldTime: {
      titleBn: 'বিশ্ব সময় (World Time)',
      titleEn: 'World Time',
      Icon: Globe,
    },
    milestones: {
      titleBn: 'লাইফ মাইলস্টোন টাইমলাইন',
      titleEn: 'Life Milestones Timeline',
      Icon: Flag,
    },
    family: {
      titleBn: 'ফ্যামিলি এজ ট্রি (বয়স তুলনা)',
      titleEn: 'Family Age Tree',
      Icon: Users,
    },
    baby: {
      titleBn: 'বেবি এজ ও মাইলস্টোন ট্র্যাকার',
      titleEn: 'Baby Age & Milestones',
      Icon: Baby,
    },
    pet: {
      titleBn: 'পেট এজ কনভার্টার (কুকুর ও বিড়াল)',
      titleEn: 'Pet Age Converter',
      Icon: PawPrint,
    },
    visa: {
      titleBn: 'শেনজেন / ভিসা ডে-কাউন্টার (90/180)',
      titleEn: 'Visa / Schengen Day Counter',
      Icon: Plane,
    },
    countdowns: {
      titleBn: 'লাইভ ইভেন্ট ও গোল কাউন্টডাউন',
      titleEn: 'Live Goal Countdowns',
      Icon: Timer,
    },
    reminders: {
      titleBn: 'রিমাইন্ডার, ক্যালেন্ডার (.ics) ও ব্যাকআপ',
      titleEn: 'Reminders, .ics & Backup',
      Icon: Bell,
    },
    faq: {
      titleBn: 'সাধারণ প্রশ্ন ও সহায়তা (FAQ)',
      titleEn: 'Help & FAQ',
      Icon: HelpCircle,
    },
    lifeCalendar: {
      titleBn: 'জীবনের সাপ্তাহিক গ্রিড (90-Year Grid)',
      titleEn: 'Life Calendar (Weeks Grid)',
      Icon: Grid3x3,
    },
    biorhythm: {
      titleBn: 'বায়োরিদম চক্র গ্রাফ (Biorhythm)',
      titleEn: 'Biorhythm Cycle Chart',
      Icon: Activity,
    },
    lifeExpectancy: {
      titleBn: 'বৈশ্বিক গড় আয়ু ও অগ্রগতি',
      titleEn: 'Global Life Expectancy',
      Icon: Globe2,
    },
    anniversary: {
      titleBn: 'বিবাহবার্ষিকী ও সম্পর্কের মাইলফলক',
      titleEn: 'Anniversary Milestones',
      Icon: CalendarHeart,
    },
    luckyRepeats: {
      titleBn: 'গোল্ডেন বার্থডে ও জন্মবার পুনরাবৃত্তি',
      titleEn: 'Golden & Weekday Repeats',
      Icon: Sparkles,
    },
    lifeReport: {
      titleBn: 'পূর্ণাঙ্গ লাইফ রিপোর্ট কার্ড (PDF/PNG)',
      titleEn: 'Full Personal Life Report',
      Icon: FileText,
    },
  }[tool];

  const HeaderIcon = meta.Icon;

  return (
    <section
      role="region"
      aria-label={t(lang, meta.titleBn, meta.titleEn)}
      className={`fixed inset-x-0 top-0 z-[45] bg-[#F4F7FA] dark:bg-[#0D1A28] flex flex-col animate-panel ${
        hasNativeBanner ? 'subpage-offset-banner' : 'bottom-[60px] md:bottom-0'
      }`}
    >
      {/* Native full-width top app bar with Back button */}
      <header className="bg-navy-800 text-white px-3 sm:px-6 h-14 sm:h-16 flex items-center gap-2.5 shrink-0 shadow-sm">
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'ফিরে যান', 'Back')}
          className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-white/15 text-white cursor-pointer shrink-0 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <HeaderIcon className="w-5 h-5 text-sky-200 shrink-0" />
        <h2 className="text-base sm:text-lg font-bold truncate flex-1">
          {t(lang, meta.titleBn, meta.titleEn)}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label={t(lang, 'বন্ধ করুন', 'Close')}
          className="hidden sm:inline-flex w-9 h-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer shrink-0"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* Full-height scrollable body */}
      <div className="overflow-y-auto flex-1">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 pb-10">
          {tool === 'converter' && (
            <PremiumGate
              lang={lang}
              featureKey="converter"
              compact
              titleBn="তারিখ কনভার্টার (ইংরেজি ↔ বাংলা ও হিজরি)"
              titleEn="Multi-Calendar Date Converter"
              descriptionBn="বাংলা একাডেমির ২০১৯ বর্ষপঞ্জি ও আনুমানিক হিজরি তারিখসহ তাৎক্ষণিক রূপান্তর। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Convert instantly between Gregorian, revised Bangla, and approx. Hijri calendars. Watch a short video to open."
            >
              <DateConverterPanel lang={lang} todayStr={todayStr} />
            </PremiumGate>
          )}
          {tool === 'service' && (
            <PremiumGate
              lang={lang}
              featureKey="service"
              compact
              titleBn="চাকরির মোট মেয়াদ ক্যালকুলেটর"
              titleEn="Service Length Calculator"
              descriptionBn="যোগদানের তারিখ থেকে মোট বছর, মাস ও দিন এবং অবসর পর্যন্ত হিসাব করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Calculate exact job tenure from joining date to any target date. Watch a short video to open."
            >
              <ServiceLengthPanel lang={lang} todayStr={todayStr} defaultDob={defaultDob} />
            </PremiumGate>
          )}
          {tool === 'edd' && (
            <PremiumGate
              lang={lang}
              featureKey="edd"
              compact
              titleBn="গর্ভকালীন / সম্ভাব্য জন্মতারিখ (EDD)"
              titleEn="Pregnancy Due Date (EDD)"
              descriptionBn="সপ্তাহ, ট্রাইমেস্টার ও সম্ভাব্য জন্মতারিখের সাধারণ গাণিতিক হিসাব। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Track estimated due date, gestational weeks, and trimesters. Watch a short video to open."
            >
              <PregnancyEDDPanel lang={lang} todayStr={todayStr} />
            </PremiumGate>
          )}
          {tool === 'worldTime' && (
            <div className="space-y-4">
              <WorldTimePanel lang={lang} />
              <NativeAdSlot placementId="drawer_world_time" height={100} />
            </div>
          )}
          {tool === 'milestones' && (
            <MilestonesPanel lang={lang} defaultDob={defaultDob} />
          )}
          {tool === 'family' && (
            <FamilyTreePanel
              lang={lang}
              birthdays={birthdays}
              userProfile={userProfile}
              onQuickAddBirthday={onQuickAddBirthday}
              onNotify={onNotify}
            />
          )}
          {tool === 'baby' && (
            <BabyTrackerPanel
              lang={lang}
              babyChecked={babyChecked}
              onToggleBabyCheck={onToggleBabyCheck}
            />
          )}
          {tool === 'pet' && <PetAgePanel lang={lang} />}
          {tool === 'visa' && (
            <PremiumGate
              lang={lang}
              featureKey="visa"
              compact
              titleBn="শেনজেন / ভিসা ডে-কাউন্টার (90/180)"
              titleEn="Schengen / Visa Day Counter"
              descriptionBn="রোলিং ১৮০ দিনের মধ্যে ব্যবহৃত ও বাকি দিন এবং পরবর্তী নিরাপদ প্রবেশের তারিখ হিসাব করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Track rolling 180-day stays, remaining days, and safe re-entry dates. Watch a short video to open."
            >
              <VisaCounterPanel
                lang={lang}
                trips={visaTrips}
                onSaveTrips={onSaveVisaTrips}
                onNotify={onNotify}
              />
            </PremiumGate>
          )}
          {tool === 'countdowns' && (
            <GoalCountdownsPanel
              lang={lang}
              goals={goals}
              onSaveGoals={onSaveGoals}
              onNotify={onNotify}
            />
          )}
          {tool === 'reminders' && (
            <ReminderSettingsPanel
              lang={lang}
              prefs={reminderPrefs}
              onSavePrefs={onSaveReminderPrefs}
              birthdays={birthdays}
              onExportFullBackup={onExportFullBackup}
              onTriggerImport={onTriggerImportBackup}
              onNotify={onNotify}
            />
          )}
          {tool === 'faq' && (
            <div className="space-y-4">
              <FaqPanel lang={lang} />
              <NativeAdSlot placementId="drawer_faq" height={100} />
            </div>
          )}
          {tool === 'lifeCalendar' && (
            <PremiumGate
              lang={lang}
              featureKey="life_calendar"
              compact
              titleBn="জীবনের সাপ্তাহিক গ্রিড (90-Year Grid)"
              titleEn="Life Calendar (90-Year Grid)"
              descriptionBn="আপনার জীবনের প্রতিটি সপ্তাহ একটি ডট-গ্রিডে দেখুন এবং PNG পোস্টার হিসেবে ডাউনলোড করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Visualize every week of your life on a printable dot grid and export a high-res PNG. Watch a short video to open."
            >
              <LifeCalendarPanel lang={lang} defaultDob={defaultDob} onNotify={onNotify} />
            </PremiumGate>
          )}
          {tool === 'biorhythm' && (
            <PremiumGate
              lang={lang}
              featureKey="biorhythm"
              compact
              titleBn="বায়োরিদম চক্র গ্রাফ"
              titleEn="Biorhythm Cycle Chart"
              descriptionBn="শারীরিক, মানসিক ও বুদ্ধিবৃত্তিক শক্তির ২৯ দিনের ইন্টার‍্যাক্টিভ গ্রাফ ও পরবর্তী শীর্ষ দিন দেখুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Explore your 29-day physical, emotional, and intellectual wave chart with next peak dates. Watch a short video to open."
            >
              <BiorhythmPanel lang={lang} defaultDob={defaultDob} />
            </PremiumGate>
          )}
          {tool === 'lifeExpectancy' && (
            <PremiumGate
              lang={lang}
              featureKey="life_expectancy"
              compact
              titleBn="বৈশ্বিক গড় আয়ু ও জীবন-অগ্রগতি"
              titleEn="Global Life Expectancy Estimator"
              descriptionBn="বিশ্বের ৩২টি দেশের WHO ভিত্তিক গড় আয়ু অনুযায়ী আপনার জীবন-অগ্রগতি ও বাকি সপ্তাহ/মাস হিসাব করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Estimate life progress and remaining weeks using WHO baselines across 32 countries. Watch a short video to open."
            >
              <LifeExpectancyPanel lang={lang} defaultDob={defaultDob} />
            </PremiumGate>
          )}
          {tool === 'anniversary' && (
            <PremiumGate
              lang={lang}
              featureKey="anniversary"
              compact
              titleBn="বিবাহবার্ষিকী ও সম্পর্কের মাইলফলক"
              titleEn="Anniversary & Gift Milestones"
              descriptionBn="মোট একসাথে দিন, ঐতিহ্যবাহী ও আধুনিক উপহারের থিম এবং ১০০/১০০০/১০০০০ দিনের তারিখ জানুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Track days together, traditional & modern anniversary gift themes, and special day milestones. Watch a short video to open."
            >
              <AnniversaryPanel lang={lang} />
            </PremiumGate>
          )}
          {tool === 'luckyRepeats' && (
            <PremiumGate
              lang={lang}
              featureKey="lucky_repeats"
              compact
              titleBn="গোল্ডেন বার্থডে ও জন্মবার পুনরাবৃত্তি"
              titleEn="Golden Birthday & Weekday Repeats"
              descriptionBn="আগামী ৩৫ বছরে ঠিক জন্মের দিনেই জন্মদিন কবে পড়বে, গোল্ডেন ও হাফ-বার্থডে জানুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Find your Golden Birthday, Half-Birthday, and exact birth-weekday matches for the next 35 years. Watch a short video to open."
            >
              <LuckyRepeatsPanel lang={lang} defaultDob={defaultDob} />
            </PremiumGate>
          )}
          {tool === 'lifeReport' && (
            <PremiumGate
              lang={lang}
              featureKey="life_report"
              compact
              titleBn="পূর্ণাঙ্গ লাইফ রিপোর্ট কার্ড (PDF/PNG)"
              titleEn="Full Personal Life Report"
              descriptionBn="বয়স, রাশি, জন্মফুল, চাঁদের দশা ও মহাজাগতিক হিসাব একসাথে প্রিন্ট বা PNG পোস্টার হিসেবে সেভ করুন। ভিডিও অ্যাড দেখে ওপেন করুন।"
              descriptionEn="Export or print a polished personal life report combining zodiac, moon phase, cosmic stats & more. Watch a short video to open."
            >
              <LifeReportPanel
                lang={lang}
                defaultDob={defaultDob}
                userProfile={userProfile}
                onNotify={onNotify}
              />
            </PremiumGate>
          )}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. Date Converter (Gregorian ↔ Bangla & Hijri)                             */
/* -------------------------------------------------------------------------- */
function DateConverterPanel({ lang, todayStr }: { lang: Lang; todayStr: string }) {
  const [dir, setDir] = useState<'g2b' | 'b2g'>('g2b');
  const [gDateStr, setGDateStr] = useState(todayStr);

  const initialBangla = useMemo(() => toBanglaDate(getTodayDate()), []);
  const [bYear, setBYear] = useState(initialBangla.year);
  const [bMonth, setBMonth] = useState(initialBangla.monthIndex);
  const [bDay, setBDay] = useState(initialBangla.day);

  const maxBDay = getBanglaMonthLength(bYear, bMonth);
  const safeBDay = Math.min(bDay, maxBDay);

  const activeGregDate = useMemo(() => {
    if (dir === 'g2b') return parseLocalDate(gDateStr);
    return banglaToGregorian(bYear, bMonth, safeBDay);
  }, [dir, gDateStr, bYear, bMonth, safeBDay]);

  const activeBangla = useMemo(
    () => (activeGregDate ? toBanglaDate(activeGregDate) : null),
    [activeGregDate]
  );
  const activeHijri = useMemo(
    () => (activeGregDate ? gregorianToHijriApprox(activeGregDate) : null),
    [activeGregDate]
  );

  const banglaYearRange = useMemo(() => {
    const arr: number[] = [];
    for (let y = 1500; y >= 1300; y--) arr.push(y);
    return arr;
  }, []);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100">
        <button
          type="button"
          onClick={() => setDir('g2b')}
          className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            dir === 'g2b'
              ? 'bg-navy-800 text-white shadow-xs'
              : 'text-slate-700 hover:bg-white/60'
          }`}
        >
          {t(lang, 'ইংরেজি → বাংলা ও হিজরি', 'Gregorian → BN & Hijri')}
        </button>
        <button
          type="button"
          onClick={() => setDir('b2g')}
          className={`min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            dir === 'b2g'
              ? 'bg-navy-800 text-white shadow-xs'
              : 'text-slate-700 hover:bg-white/60'
          }`}
        >
          {t(lang, 'বাংলা → ইংরেজি ও হিজরি', 'Bangla → EN & Hijri')}
        </button>
      </div>

      {dir === 'g2b' ? (
        <DateSelectorBar
          idPrefix="conv-greg"
          lang={lang}
          label={t(lang, 'ইংরেজি তারিখ নির্বাচন করুন', 'Select Gregorian date')}
          value={gDateStr}
          onChange={setGDateStr}
          minYear={1900}
          maxYear={2100}
          variant="field"
          showWeekday
        />
      ) : (
        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-slate-700">
            {t(lang, 'বাংলা তারিখ নির্বাচন করুন', 'Select Bangla date')}
          </span>
          <div className="grid grid-cols-[1fr_1.4fr_1fr] gap-2">
            <select
              value={safeBDay}
              onChange={(e) => setBDay(Number(e.target.value))}
              aria-label={t(lang, 'বাংলা দিন', 'Bangla day')}
              className="min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-600/30"
            >
              {Array.from({ length: maxBDay }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  {toLocalDigits(d, lang)}
                </option>
              ))}
            </select>
            <select
              value={bMonth}
              onChange={(e) => setBMonth(Number(e.target.value))}
              aria-label={t(lang, 'বাংলা মাস', 'Bangla month')}
              className="min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-navy-600/30"
            >
              {BANGLA_MONTH_OPTIONS.map((m) => (
                <option key={m.index} value={m.index}>
                  {lang === 'bn' ? m.bn : m.en}
                </option>
              ))}
            </select>
            <select
              value={bYear}
              onChange={(e) => setBYear(Number(e.target.value))}
              aria-label={t(lang, 'বাংলা সন', 'Bangla year')}
              className="min-h-[46px] px-3 rounded-xl border border-slate-300 bg-white text-slate-900 font-medium tabular-nums focus:outline-none focus:ring-2 focus:ring-navy-600/30"
            >
              {banglaYearRange.map((y) => (
                <option key={y} value={y}>
                  {toLocalDigits(y, lang)}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {activeGregDate && activeBangla && activeHijri && (
        <div className="space-y-3">
          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="text-xs font-medium text-slate-500">
              {t(lang, 'ইংরেজি (Gregorian)', 'Gregorian Date')}
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
              {formatDisplayDate(activeGregDate, lang)}
            </div>
            <div className="text-xs text-navy-800 font-medium mt-0.5">
              {getWeekdayName(activeGregDate.getDay(), lang)}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="text-xs font-medium text-slate-500">
              {t(lang, 'বাংলা (সংশোধিত বর্ষপঞ্জি)', 'Bangla (Revised Calendar)')}
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
              {lang === 'bn'
                ? `${toLocalDigits(activeBangla.day, 'bn')} ${activeBangla.monthNameBn} ${toLocalDigits(activeBangla.year, 'bn')} বঙ্গাব্দ`
                : `${activeBangla.day} ${activeBangla.monthNameEn} ${activeBangla.year} BS`}
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4 border border-slate-200/80">
            <div className="text-xs font-medium text-slate-500">
              {t(lang, 'হিজরি (আনুমানিক)', 'Hijri (Approximate)')}
            </div>
            <div className="text-lg font-bold text-slate-900 mt-1 tabular-nums">
              {lang === 'bn'
                ? `${toLocalDigits(activeHijri.day, 'bn')} ${activeHijri.monthNameBn} ${toLocalDigits(activeHijri.year, 'bn')} হিজরি`
                : `${activeHijri.day} ${activeHijri.monthNameEn} ${activeHijri.year} AH`}
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5">
              {t(
                lang,
                '* স্থানীয় চাঁদ দেখার ওপর ভিত্তি করে হিজরি তারিখ ±১ দিন পরিবর্তন হতে পারে।',
                '* Hijri date may vary by ±1 day depending on local moon sighting.'
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Service Length Calculator                                               */
/* -------------------------------------------------------------------------- */
function ServiceLengthPanel({
  lang,
  todayStr,
  defaultDob,
}: {
  lang: Lang;
  todayStr: string;
  defaultDob: string;
}) {
  const defaultJoin = useMemo(() => {
    const d = parseLocalDate(defaultDob);
    if (d) {
      const candidateYear = Math.min(Number(todayStr.slice(0, 4)), d.getFullYear() + 24);
      if (candidateYear >= 1950 && candidateYear < Number(todayStr.slice(0, 4))) {
        return `${candidateYear}-01-01`;
      }
    }
    return `${Math.max(1990, Number(todayStr.slice(0, 4)) - 5)}-01-01`;
  }, [defaultDob, todayStr]);

  const [joinDate, setJoinDate] = useState(defaultJoin);
  const [endDate, setEndDate] = useState(todayStr);

  const calc = useMemo(() => calculateAge(joinDate, endDate), [joinDate, endDate]);

  return (
    <div className="space-y-4">
      <p className="text-xs sm:text-sm text-slate-600">
        {t(
          lang,
          'চাকরিতে যোগদানের তারিখ থেকে শেষ বা আজকের তারিখ পর্যন্ত মোট সার্ভিস লেন্থ হিসাব করুন।',
          'Calculate total service length between your joining date and today or a target date.'
        )}
      </p>

      <div className="space-y-3">
        <DateSelectorBar
          idPrefix="svc-join"
          lang={lang}
          label={t(lang, 'যোগদানের তারিখ', 'Joining Date')}
          value={joinDate}
          onChange={setJoinDate}
          minYear={1950}
          maxYear={2100}
          variant="field"
          showWeekday
        />
        <DateSelectorBar
          idPrefix="svc-end"
          lang={lang}
          label={t(lang, 'শেষ / হিসাবের তারিখ', 'As of / End Date')}
          value={endDate}
          onChange={setEndDate}
          minYear={1950}
          maxYear={2100}
          variant="field"
          showWeekday
        />
      </div>

      {!calc?.isValid ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(
            lang,
            'যোগদানের তারিখ শেষের তারিখের পরে হতে পারে না।',
            'Joining date cannot be after the end date.'
          )}
        </div>
      ) : (
        <div className="space-y-3 pt-1">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-5 text-center">
            <div className="text-xs font-medium text-slate-500">
              {t(lang, 'মোট চাকরির মেয়াদ', 'Total Service Length')}
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-navy-900 mt-1.5 tabular-nums">
              {formatYMD(calc.ymd.years, calc.ymd.months, calc.ymd.days, lang)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
              <div className="text-[11px] text-slate-500">{t(lang, 'মোট মাস', 'Months')}</div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatNumber(calc.totalMonths, lang)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
              <div className="text-[11px] text-slate-500">{t(lang, 'মোট সপ্তাহ', 'Weeks')}</div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatNumber(calc.totalWeeks, lang)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3 border border-slate-200/80">
              <div className="text-[11px] text-slate-500">{t(lang, 'মোট দিন', 'Days')}</div>
              <div className="text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {formatNumber(calc.totalDays, lang)}
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 px-4 py-3 border border-slate-200/80 text-xs sm:text-sm text-slate-700 flex items-center justify-between gap-2">
            <span>{t(lang, 'পরবর্তী চাকরির বর্ষপূর্তি:', 'Next work anniversary:')}</span>
            <strong className="font-semibold text-navy-900 tabular-nums">
              {calc.nextBirthday.isToday
                ? t(lang, 'আজই!', 'Today!')
                : `${formatCompactBirthday(calc.nextBirthday.date, lang)} (${t(
                    lang,
                    `${toLocalDigits(calc.nextBirthday.daysRemaining, 'bn')} দিন`,
                    `${calc.nextBirthday.daysRemaining}d`,
                    `${calc.nextBirthday.daysRemaining} दिन`,
                    `${calc.nextBirthday.daysRemaining}d`
                  )})`}
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Pregnancy Due Date (EDD) Calculator                                     */
/* -------------------------------------------------------------------------- */
function PregnancyEDDPanel({ lang, todayStr }: { lang: Lang; todayStr: string }) {
  const [lmpDate, setLmpDate] = useState(() => {
    const d = getTodayDate();
    d.setDate(d.getDate() - 84); // Default 12 weeks ago
    return toDateInputValue(d);
  });
  const [cycleLen, setCycleLen] = useState(28);

  const res = useMemo(
    () => calcPregnancyEDD(lmpDate, cycleLen, todayStr),
    [lmpDate, cycleLen, todayStr]
  );

  return (
    <div className="space-y-4">
      <DateSelectorBar
        idPrefix="edd-lmp"
        lang={lang}
        label={t(lang, 'শেষ মাসিকের প্রথম দিন (LMP)', 'First day of last period (LMP)')}
        value={lmpDate}
        onChange={setLmpDate}
        minYear={Number(todayStr.slice(0, 4)) - 2}
        maxYear={Number(todayStr.slice(0, 4)) + 1}
        variant="field"
        showWeekday
      />

      <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 border border-slate-200/80">
        <label htmlFor="edd-cycle" className="text-sm font-medium text-slate-700">
          {t(lang, 'সাধারণ চক্রের দৈর্ঘ্য (দিন)', 'Average cycle length (days)')}
        </label>
        <select
          id="edd-cycle"
          value={cycleLen}
          onChange={(e) => setCycleLen(Number(e.target.value))}
          className="min-h-[38px] px-3 rounded-lg border border-slate-300 bg-white text-slate-900 font-semibold tabular-nums"
        >
          {Array.from({ length: 15 }, (_, i) => i + 21).map((c) => (
            <option key={c} value={c}>
              {toLocalDigits(c, lang)} {t(lang, 'দিন', 'd')}
            </option>
          ))}
        </select>
      </div>

      {!res || res.isBeforeLMP ? (
        <div className="rounded-xl bg-amber-50/80 border border-amber-200 p-4 text-sm text-amber-900 text-center">
          {t(
            lang,
            'অনুগ্রহ করে আজকের বা আগের একটি তারিখ নির্বাচন করুন।',
            'Please choose today or an earlier date.'
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-5 text-center">
            <div className="text-xs font-medium text-slate-500">
              {t(lang, 'সম্ভাব্য জন্মতারিখ (EDD)', 'Estimated Due Date (EDD)')}
            </div>
            <div className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
              {formatDisplayDate(res.edd, lang)}
            </div>
            <div className="text-xs font-medium text-slate-600 mt-1">
              {getWeekdayName(res.edd.getDay(), lang)} ·{' '}
              {res.isPastDue
                ? t(
                    lang,
                    `${toLocalDigits(res.remainingDays, 'bn')} দিন পেরিয়েছে`,
                    `${res.remainingDays} days past due`,
                    `${res.remainingDays} दिन अधिक हो चुके`,
                    `${res.remainingDays} días de retraso`
                  )
                : t(
                    lang,
                    `${toLocalDigits(res.remainingDays, 'bn')} দিন বাকি`,
                    `${res.remainingDays} days remaining`,
                    `${res.remainingDays} दिन शेष`,
                    `faltan ${res.remainingDays} días`
                  )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
              <div className="text-xs text-slate-500">{t(lang, 'বর্তমান সময়কাল', 'Current Progress')}</div>
              <div className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                {t(
                  lang,
                  `${toLocalDigits(res.weeks, 'bn')} সপ্তাহ ${toLocalDigits(res.days, 'bn')} দিন`,
                  `${res.weeks}w ${res.days}d`,
                  `${res.weeks} स. ${res.days} दि.`,
                  `${res.weeks}s ${res.days}d`
                )}
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-200/80">
              <div className="text-xs text-slate-500">{t(lang, 'ট্রাইমেস্টার', 'Trimester')}</div>
              <div className="text-lg font-bold text-slate-900 mt-0.5 tabular-nums">
                {res.trimester === 1
                  ? t(lang, '১ম ট্রাইমেস্টার', '1st Trimester')
                  : res.trimester === 2
                  ? t(lang, '২য় ট্রাইমেস্টার', '2nd Trimester')
                  : t(lang, '৩য় ট্রাইমেস্টার', '3rd Trimester')}
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-500 mb-1 tabular-nums">
              <span>{t(lang, 'অগ্রগতি', 'Progress')}</span>
              <span>{toLocalDigits(res.progressPercent, lang)}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-navy-800 rounded-full transition-all duration-300"
                style={{ width: `${res.progressPercent}%` }}
              />
            </div>
          </div>

          {/* Milestones */}
          <ul className="space-y-2 pt-1">
            {res.milestones.map((m) => (
              <li
                key={m.week}
                className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 border border-slate-100 text-xs sm:text-sm"
              >
                <span className="inline-flex items-center gap-2 text-slate-800">
                  {m.reached ? (
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" strokeWidth={2.5} />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-navy-800 shrink-0 ml-1 mr-1" />
                  )}
                  {lang === 'bn' ? m.labelBn : m.labelEn}
                </span>
                <span className="text-xs font-medium text-slate-500 tabular-nums whitespace-nowrap">
                  {formatCompactBirthday(m.date, lang)}
                </span>
              </li>
            ))}
          </ul>

          <p className="text-[11px] text-amber-800 bg-amber-50/80 border border-amber-200 rounded-xl p-3 leading-relaxed">
            {t(
              lang,
              'সতর্কবার্তা: এটি কেবল সাধারণ গাণিতিক আনুমানিক হিসাব। সঠিক তারিখ ও পরামর্শের জন্য অবশ্যই স্ত্রীরোগ বিশেষজ্ঞ ও আল্ট্রাসনোগ্রাম রিপোর্ট অনুসরণ করুন।',
              'Disclaimer: This is an approximate mathematical estimate only. Always consult a qualified doctor and ultrasound reports for medical care.'
            )}
          </p>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. World Time Comparison (Auto-detects device timezone + global hubs)      */
/* -------------------------------------------------------------------------- */
function WorldTimePanel({ lang }: { lang: Lang }) {
  const [now, setNow] = useState(() => new Date());
  const localTz = useMemo(() => getLocalTimeZone(), []);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const localOffset = getTimeZoneOffsetMinutes(now, localTz);

  const cityList = useMemo(() => {
    const hasLocal = WORLD_TIME_CITIES.some((c) => c.timeZone === localTz);
    const localCityLabel = localTz.includes('/')
      ? localTz.split('/').pop()!.replace(/_/g, ' ')
      : localTz;
    const base = hasLocal
      ? WORLD_TIME_CITIES.map((c) => ({ ...c, isHome: c.timeZone === localTz }))
      : [
          {
            id: 'local',
            timeZone: localTz,
            nameBn: `${localCityLabel} (আপনার সময়)`,
            nameEn: `${localCityLabel} (Your time)`,
            isHome: true,
          },
          ...WORLD_TIME_CITIES.map((c) => ({ ...c, isHome: false })),
        ];
    return [...base].sort((a, b) => Number(Boolean(b.isHome)) - Number(Boolean(a.isHome)));
  }, [localTz]);

  const formatDiff = (tz: string) => {
    const diffMin = getTimeZoneOffsetMinutes(now, tz) - localOffset;
    if (diffMin === 0) return t(lang, 'আপনার স্থানীয় সময়', 'Your local time');
    const sign = diffMin > 0 ? '+' : '-';
    const abs = Math.abs(diffMin);
    const hrs = Math.floor(abs / 60);
    const mins = abs % 60;
    const hStr =
      mins > 0 ? `${hrs}:${String(mins).padStart(2, '0')}` : `${hrs}`;
    return t(
      lang,
      `স্থানীয় সময় থেকে ${sign}${toLocalDigits(hStr, 'bn')} ঘণ্টা`,
      `${sign}${hStr}h vs local`,
      `स्थानीय से ${sign}${hStr} घंटे`,
      `${sign}${hStr}h vs local`
    );
  };

  return (
    <div className="space-y-3">
      <p className="text-xs sm:text-sm text-slate-600">
        {t(
          lang,
          'আপনার বর্তমান স্থানীয় সময়ের সাথে বিশ্বের প্রধান শহরগুলোর লাইভ সময়ের তুলনা:',
          'Live clock comparison between your device timezone and major global cities:'
        )}
      </p>
      <ul className="space-y-2.5">
        {cityList.map((city) => {
          const intlLocale =
            lang === 'bn' ? 'bn-BD' : lang === 'hi' ? 'hi-IN' : lang === 'es' ? 'es-ES' : 'en-US';
          const timeStr = now.toLocaleTimeString('en-US', {
            timeZone: city.timeZone,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
          });
          const dateStr = now.toLocaleDateString(intlLocale, {
            timeZone: city.timeZone,
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          });
          const hour24 = Number(
            now.toLocaleTimeString('en-GB', {
              timeZone: city.timeZone,
              hour: '2-digit',
              hour12: false,
            })
          );
          const isDay = hour24 >= 6 && hour24 < 18;

          return (
            <li
              key={city.id}
              className={`rounded-xl px-4 py-3 border flex items-center justify-between gap-3 ${
                city.isHome
                  ? 'bg-sky-50/70 dark:bg-sky-900/25 border-sky-200 dark:border-sky-700/40'
                  : 'bg-slate-50 border-slate-200/80'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  {isDay ? (
                    <Sun className="w-4 h-4 text-amber-500 shrink-0" />
                  ) : (
                    <Moon className="w-4 h-4 text-indigo-400 shrink-0" />
                  )}
                  <span className="truncate">{lang === 'bn' ? city.nameBn : city.nameEn}</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 pl-5.5">
                  {toLocalDigits(dateStr, lang)} · {formatDiff(city.timeZone)}
                </div>
              </div>
              <div className="text-sm sm:text-base font-bold text-navy-900 tabular-nums whitespace-nowrap">
                {toLocalDigits(timeStr, lang)}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. FAQ Panel                                                               */
/* -------------------------------------------------------------------------- */
function FaqPanel({ lang }: { lang: Lang }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="space-y-2.5">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={idx}
            className="rounded-xl border border-slate-200/80 bg-slate-50 overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
            >
              <span className="text-sm font-semibold text-slate-900">
                {t4(lang, item.qBn, item.qEn, item.qHi, item.qEs)}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-4 pb-3.5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-200/60 pt-2.5">
                {t4(lang, item.aBn, item.aEn, item.aHi, item.aEs)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
