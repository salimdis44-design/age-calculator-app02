import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { Lang } from '../types';
import { t } from '../utils/i18n';

interface PrivacyPolicyModalProps {
  lang: Lang;
  onClose: () => void;
}

export function PrivacyPolicyModal({ lang, onClose }: PrivacyPolicyModalProps) {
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
          {lang === 'bn' ? (
            <>
              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  ১. আমরা ব্যক্তিগত তথ্য সংগ্রহ করি না
                </h3>
                <p>
                  এই অ্যাপ ব্যবহার করতে কোনো লগইন বা অ্যাকাউন্ট লাগে না। আপনার নাম, জন্ম তারিখ, নোট বা বয়সের কোনো হিসাব আমাদের নিজস্ব কোনো সার্ভারে পাঠানো, বিক্রি বা শেয়ার করা হয় না।
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  ২. ডিভাইসে স্থানীয় সংরক্ষণ (Local Storage)
                </h3>
                <p>
                  আপনার নির্বাচিত ভাষা, শেষ ব্যবহৃত জন্ম তারিখ এবং <strong>আমার তারিখ</strong> তালিকার তথ্য শুধুমাত্র আপনার নিজের ডিভাইসেই সংরক্ষিত থাকে। আপনি চাইলে যেকোনো সময় JSON ব্যাকআপ এক্সপোর্ট, ইম্পোর্ট বা মুছে ফেলতে পারবেন।
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  ৩. অনুমতি (Permissions)
                </h3>
                <p>
                  অ্যাপটি ক্যামেরা, মাইক্রোফোন, কন্টাক্ট, এসএমএস বা জিপিএস লোকেশনের কোনো অনুমতি নেয় না।
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  ৪. তৃতীয় পক্ষের সেবা
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Wikipedia Public API:</strong> “বিখ্যাত জন্মদিন” ট্যাবে নির্বাচিত মাস ও দিনের বিখ্যাত ব্যক্তিদের তথ্য দেখাতে শুধু মাস ও দিন পাঠানো হয়—আপনার নাম বা জন্ম সাল কখনোই নয়।
                  </li>
                  <li>
                    <strong>Google Fonts:</strong> বাংলা ও ইংরেজি ফন্ট লোড করার জন্য ব্যবহৃত হয়।
                  </li>
                  <li>
                    <strong>Google AdMob (শুধুমাত্র মোবাইল স্টোর ভার্সনে):</strong> Android/iOS অ্যাপে বিজ্ঞাপন চালু থাকলে Google AdMob ডিভাইসের Advertising ID ব্যবহার করতে পারে; আপনি ফোনের সেটিংস থেকে তা নিয়ন্ত্রণ করতে পারবেন।
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  ৫. শিশুদের গোপনীয়তা ও তথ্য মুছে ফেলা
                </h3>
                <p>
                  অ্যাপটি সব বয়সের ব্যবহারকারীর জন্য নিরাপদ। যেকোনো সংরক্ষিত তারিখ অ্যাপের ভেতর থেকেই মুছে ফেলা যাবে অথবা ব্রাউজার/অ্যাপ ডেটা ক্লিয়ার করলে সব তথ্য স্থায়ীভাবে মুছে যাবে।
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  ৬. যোগাযোগ
                </h3>
                <p>
                  যেকোনো প্রশ্ন বা পরামর্শের জন্য ইমেইল করুন:{' '}
                  <a
                    href="mailto:salimdis44@gmail.com"
                    className="font-semibold text-navy-800 underline underline-offset-2"
                  >
                    salimdis44@gmail.com
                  </a>
                </p>
              </section>
            </>
          ) : (
            <>
              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  1. No Personal Data Collection
                </h3>
                <p>
                  No sign-up or login is required. We do not collect, transmit, store, sell, or share your name, birth date, notes, or calculations on our servers.
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  2. Local Storage on Your Device
                </h3>
                <p>
                  Your language preference, last used birth date, and saved entries in <strong>My Dates</strong> remain strictly inside your device's local storage. You can export, import, or delete them at any time.
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  3. Device Permissions
                </h3>
                <p>
                  This app does not request camera, microphone, contacts, SMS, or precise GPS location permissions.
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  4. Third-Party Services
                </h3>
                <ul className="list-disc pl-5 space-y-1">
                  <li>
                    <strong>Wikipedia Public REST API:</strong> In the Famous Birthdays tab, only the selected month and day are sent to retrieve notable births—never your name or birth year.
                  </li>
                  <li>
                    <strong>Google Fonts:</strong> Used to load Hind Siliguri and Outfit typefaces.
                  </li>
                  <li>
                    <strong>Google AdMob (Native App Store Version Only):</strong> If ads are enabled in the Android/iOS store build, Google AdMob may use Advertising ID per Google's Privacy Policy. You can manage ad personalization in your device settings.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  5. Children's Privacy &amp; Data Deletion
                </h3>
                <p>
                  Safe for all ages. Remove individual entries inside <strong>My Dates</strong> or clear browser/app storage to permanently erase all saved data.
                </p>
              </section>

              <section>
                <h3 className="text-base font-semibold text-navy-900 mb-1.5">
                  6. Contact
                </h3>
                <p>
                  For any questions, email:{' '}
                  <a
                    href="mailto:salimdis44@gmail.com"
                    className="font-semibold text-navy-800 underline underline-offset-2"
                  >
                    salimdis44@gmail.com
                  </a>
                </p>
              </section>
            </>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <a
            href="/privacy-policy.html"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-navy-800 hover:underline"
          >
            <span>
              {t(lang, 'আলাদা পেজে খুলুন (/privacy-policy.html)', 'Open standalone page')}
            </span>
            <ExternalLink className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-lg bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition-colors cursor-pointer"
          >
            {t(lang, 'বন্ধ করুন', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}
