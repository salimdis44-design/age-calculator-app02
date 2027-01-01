import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { Lang } from '../types';
import { t, t4 } from '../utils/i18n';

interface PrivacyPolicyModalProps {
  lang: Lang;
  onClose: () => void;
}

const PRIVACY_SECTIONS: Record<
  Lang,
  Array<{ heading: string; body?: string; list?: Array<{ label: string; text: string }>; contact?: string }>
> = {
  bn: [
    {
      heading: '১. আমরা ব্যক্তিগত তথ্য সংগ্রহ করি না',
      body: 'এই অ্যাপ ব্যবহার করতে কোনো লগইন বা অ্যাকাউন্ট লাগে না। আপনার নাম, জন্ম তারিখ, নোট বা বয়সের কোনো হিসাব আমাদের নিজস্ব কোনো সার্ভারে পাঠানো, বিক্রি বা শেয়ার করা হয় না।',
    },
    {
      heading: '২. ডিভাইসে স্থানীয় সংরক্ষণ (Local Storage)',
      body: 'আপনার নির্বাচিত ভাষা, শেষ ব্যবহৃত জন্ম তারিখ এবং আমার তারিখ তালিকার তথ্য শুধুমাত্র আপনার নিজের ডিভাইসেই সংরক্ষিত থাকে। আপনি চাইলে যেকোনো সময় JSON ব্যাকআপ এক্সপোর্ট, ইম্পোর্ট বা মুছে ফেলতে পারবেন।',
    },
    {
      heading: '৩. অনুমতি (Permissions)',
      body: 'অ্যাপটি ক্যামেরা, মাইক্রোফোন, কন্টাক্ট, এসএমএস বা জিপিএস লোকেশনের কোনো অনুমতি নেয় না।',
    },
    {
      heading: '৪. তৃতীয় পক্ষের সেবা',
      list: [
        {
          label: 'Wikipedia Public API:',
          text: '“বিখ্যাত জন্মদিন” ট্যাবে নির্বাচিত মাস ও দিনের বিখ্যাত ব্যক্তিদের তথ্য দেখাতে শুধু মাস ও দিন পাঠানো হয়—আপনার নাম বা জন্ম সাল কখনোই নয়।',
        },
        {
          label: 'Google Fonts:',
          text: 'বাংলা, হিন্দি ও ইংরেজি ফন্ট লোড করার জন্য ব্যবহৃত হয়।',
        },
        {
          label: 'Google AdMob (শুধুমাত্র মোবাইল স্টোর ভার্সনে):',
          text: 'Android অ্যাপে বিজ্ঞাপন চালু থাকলে Google AdMob ডিভাইসের Advertising ID ব্যবহার করতে পারে; আপনি ফোনের সেটিংস থেকে তা নিয়ন্ত্রণ করতে পারবেন।',
        },
      ],
    },
    {
      heading: '৫. শিশুদের গোপনীয়তা ও তথ্য মুছে ফেলা',
      body: 'অ্যাপটি সব বয়সের ব্যবহারকারীর জন্য নিরাপদ। যেকোনো সংরক্ষিত তারিখ অ্যাপের ভেতর থেকেই মুছে ফেলা যাবে অথবা ব্রাউজার/অ্যাপ ডেটা ক্লিয়ার করলে সব তথ্য স্থায়ীভাবে মুছে যাবে।',
    },
    {
      heading: '৬. যোগাযোগ',
      contact: 'যেকোনো প্রশ্ন বা পরামর্শের জন্য ইমেইল করুন:',
    },
  ],
  en: [
    {
      heading: '1. No Personal Data Collection',
      body: 'No sign-up or login is required. We do not collect, transmit, store, sell, or share your name, birth date, notes, or calculations on our servers.',
    },
    {
      heading: '2. Local Storage on Your Device',
      body: "Your language preference, last used birth date, and saved entries in My Dates remain strictly inside your device's local storage. You can export, import, or delete them at any time.",
    },
    {
      heading: '3. Device Permissions',
      body: 'This app does not request camera, microphone, contacts, SMS, or precise GPS location permissions.',
    },
    {
      heading: '4. Third-Party Services',
      list: [
        {
          label: 'Wikipedia Public REST API:',
          text: 'In the Famous Birthdays tab, only the selected month and day are sent to retrieve notable births—never your name or birth year.',
        },
        {
          label: 'Google Fonts:',
          text: 'Used to load Noto Sans Bengali, Noto Sans Devanagari, Hind Siliguri, and Outfit typefaces.',
        },
        {
          label: 'Google AdMob (Android app only):',
          text: 'When ads are active in the Android APK, Google AdMob may use the device Advertising ID; you can reset or opt out in your phone settings.',
        },
      ],
    },
    {
      heading: '5. Children’s Privacy & Data Deletion',
      body: 'This app is safe for all ages. You can delete any saved date directly inside the app, or clear browser/app storage to remove all data permanently.',
    },
    {
      heading: '6. Contact',
      contact: 'For any questions or feedback, email:',
    },
  ],
  hi: [
    {
      heading: '1. कोई व्यक्तिगत डेटा संग्रह नहीं',
      body: 'इस ऐप के उपयोग के लिए किसी लॉगिन या खाते की आवश्यकता नहीं है। आपका नाम, जन्मतिथि, नोट्स या गणनाएँ हमारे किसी सर्वर पर भेजी, बेची या साझा नहीं की जातीं।',
    },
    {
      heading: '2. आपके डिवाइस पर स्थानीय संग्रहण',
      body: 'आपकी चुनी गई भाषा, अंतिम जन्मतिथि और मेरी तारीखों में सहेजी गई प्रविष्टियाँ केवल आपके डिवाइस में रहती हैं। आप इन्हें कभी भी JSON बैकअप के रूप में निर्यात, आयात या हटा सकते हैं।',
    },
    {
      heading: '3. डिवाइस अनुमतियाँ',
      body: 'यह ऐप कैमरा, माइक्रोफ़ोन, संपर्क, SMS या GPS लोकेशन की कोई अनुमति नहीं माँगता।',
    },
    {
      heading: '4. तृतीय-पक्ष सेवाएँ',
      list: [
        {
          label: 'Wikipedia Public API:',
          text: 'प्रसिद्ध जन्मदिन टैब में केवल चुना गया महीना और दिन भेजा जाता है—आपका नाम या जन्म वर्ष कभी नहीं।',
        },
        {
          label: 'Google Fonts:',
          text: 'हिंदी, बांग्ला और अंग्रेजी फ़ॉन्ट लोड करने के लिए उपयोग किया जाता है।',
        },
        {
          label: 'Google AdMob (केवल Android ऐप में):',
          text: 'Android APK में विज्ञापन सक्रिय होने पर Google AdMob डिवाइस की Advertising ID का उपयोग कर सकता है; आप फ़ोन सेटिंग्स से इसे नियंत्रित कर सकते हैं।',
        },
      ],
    },
    {
      heading: '5. बच्चों की गोपनीयता और डेटा हटाना',
      body: 'यह ऐप सभी आयु वर्गों के लिए सुरक्षित है। आप ऐप से किसी भी सहेजी गई तारीख को सीधे हटा सकते हैं या ऐप डेटा साफ करके सब कुछ स्थायी रूप से हटा सकते हैं।',
    },
    {
      heading: '6. संपर्क',
      contact: 'किसी भी प्रश्न या सुझाव के लिए ईमेल करें:',
    },
  ],
  es: [
    {
      heading: '1. Sin recopilación de datos personales',
      body: 'No se requiere registro ni inicio de sesión. No recopilamos, transmitimos, almacenamos, vendemos ni compartimos tu nombre, fecha de nacimiento, notas ni cálculos en nuestros servidores.',
    },
    {
      heading: '2. Almacenamiento local en tu dispositivo',
      body: 'Tu idioma preferido, última fecha de nacimiento y los registros de Mis Fechas se guardan únicamente en tu dispositivo. Puedes exportarlos, importarlos o eliminarlos en cualquier momento.',
    },
    {
      heading: '3. Permisos del dispositivo',
      body: 'Esta aplicación no solicita permisos de cámara, micrófono, contactos, SMS ni ubicación GPS precisa.',
    },
    {
      heading: '4. Servicios de terceros',
      list: [
        {
          label: 'Wikipedia Public API:',
          text: 'En la pestaña Famosos solo se envía el mes y día seleccionados para obtener nacimientos notables, nunca tu nombre ni año de nacimiento.',
        },
        {
          label: 'Google Fonts:',
          text: 'Se utiliza para cargar las tipografías de la aplicación.',
        },
        {
          label: 'Google AdMob (solo en app Android):',
          text: 'Cuando los anuncios están activos en el APK de Android, Google AdMob puede usar el ID de publicidad del dispositivo; puedes administrarlo en los ajustes del móvil.',
        },
      ],
    },
    {
      heading: '5. Privacidad infantil y eliminación de datos',
      body: 'Esta aplicación es segura para todas las edades. Puedes eliminar cualquier fecha guardada dentro de la app o borrar los datos del navegador/app para eliminar todo de forma permanente.',
    },
    {
      heading: '6. Contacto',
      contact: 'Para preguntas o sugerencias, escribe a:',
    },
  ],
};

export function PrivacyPolicyModal({ lang, onClose }: PrivacyPolicyModalProps) {
  const sections = PRIVACY_SECTIONS[lang];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t(lang, 'গোপনীয়তা নীতি', 'Privacy Policy')}
      onClick={onClose}
      className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-slate-900 rounded-t-3xl sm:rounded-2xl w-full max-w-2xl max-h-[86vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="bg-navy-800 text-white px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-sky-200 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold truncate">
                {t(lang, 'গোপনীয়তা নীতি', 'Privacy Policy')}
              </h2>
              <p className="text-xs text-sky-100/80">
                {t(
                  lang,
                  'সর্বশেষ হালনাগাদ: ৩০ ডিসেম্বর, ২০২৬',
                  'Last updated: December 30, 2026'
                )}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(lang, 'বন্ধ করুন', 'Close')}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-6 py-5 space-y-5 text-sm text-slate-700 leading-relaxed">
          {sections.map((sec) => (
            <section key={sec.heading}>
              <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                {sec.heading}
              </h3>
              {sec.body && <p>{sec.body}</p>}
              {sec.list && (
                <ul className="list-disc pl-5 space-y-1">
                  {sec.list.map((item) => (
                    <li key={item.label}>
                      <strong>{item.label}</strong> {item.text}
                    </li>
                  ))}
                </ul>
              )}
              {sec.contact && (
                <p>
                  {sec.contact}{' '}
                  <a
                    href="mailto:salimdis44@gmail.com"
                    className="font-semibold text-navy-800 underline underline-offset-2"
                  >
                    salimdis44@gmail.com
                  </a>
                </p>
              )}
            </section>
          ))}

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
            <span>{t(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator')}</span>
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-navy-800 hover:underline font-medium"
            >
              <span>
                {t4(
                  lang,
                  'Google গোপনীয়তা নীতি',
                  'Google Privacy Policy',
                  'Google गोपनीयता नीति',
                  'Privacidad de Google'
                )}
              </span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
