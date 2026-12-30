import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { Lang } from '../types';
import { t } from '../utils/i18n';

interface PWAInstallButtonProps {
  lang: Lang;
  variant?: 'splash' | 'inline';
}

export function PWAInstallButton({
  lang,
  variant = 'inline',
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  const buttonLabel = isInstallable
    ? t(lang, 'অ্যাপ ইনস্টল করুন', 'Install App')
    : t(lang, 'ফোনে ইনস্টল গাইড', 'Install on Phone');

  const btnClasses =
    variant === 'splash'
      ? 'min-h-[42px] px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer backdrop-blur-sm whitespace-nowrap'
      : 'min-h-[44px] px-4 py-2 rounded-lg bg-white border border-slate-200 text-navy-900 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 hover:bg-slate-50 transition-colors cursor-pointer shadow-xs whitespace-nowrap';

  return (
    <>
      <button type="button" onClick={handleClick} className={btnClasses}>
        {isInstallable ? (
          <Download className="w-4 h-4 shrink-0" />
        ) : (
          <Smartphone className="w-4 h-4 shrink-0" />
        )}
        <span>{buttonLabel}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-[120] bg-slate-900/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="bg-white text-slate-900 rounded-t-3xl sm:rounded-2xl w-full max-w-md p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-lg font-bold text-navy-900">
                {t(lang, 'ফোনে ইনস্টল করার নিয়ম', 'Install on Your Phone')}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t(lang, 'বন্ধ করুন', 'Close')}
                className="w-9 h-9 inline-flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-700 leading-relaxed">
              {!isIOS ? (
                <>
                  <div>
                    <h4 className="font-semibold text-navy-900 mb-1">
                      {t(lang, 'অ্যান্ড্রয়েড (Chrome):', 'Android (Chrome):')}
                    </h4>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li>
                        {t(
                          lang,
                          'অ্যাপটির পাবলিশ করা লিংক Chrome ব্রাউজারে খুলুন।',
                          'Open the published app link in Chrome.'
                        )}
                      </li>
                      <li>
                        {t(
                          lang,
                          'উপরে ডানদিকের ৩টি ডট (⋮) মেনুতে ট্যাপ করুন।',
                          'Tap the three-dot menu (⋮) in the top right.'
                        )}
                      </li>
                      <li>
                        {t(
                          lang,
                          '“Add to Home screen” বা “Install app” নির্বাচন করুন।',
                          'Select “Install app” or “Add to Home screen”.'
                        )}
                      </li>
                    </ol>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <h4 className="font-semibold text-navy-900 mb-1">
                      {t(lang, 'আইফোন / আইপ্যাড (Safari):', 'iPhone / iPad (Safari):')}
                    </h4>
                    <ol className="list-decimal pl-5 space-y-1">
                      <li>
                        {t(
                          lang,
                          'লিংকটি Safari ব্রাউজারে খুলুন।',
                          'Open the link in Safari.'
                        )}
                      </li>
                      <li>
                        {t(
                          lang,
                          'নিচের Share বাটনে ট্যাপ করুন।',
                          'Tap the Share button in the toolbar.'
                        )}
                      </li>
                      <li>
                        {t(
                          lang,
                          '“Add to Home Screen” বেছে নিয়ে Add চাপুন।',
                          'Scroll down, tap “Add to Home Screen”, then tap Add.'
                        )}
                      </li>
                    </ol>
                  </div>
                </>
              ) : (
                <ol className="list-decimal pl-5 space-y-2">
                  <li>
                    {t(
                      lang,
                      'Safari ব্রাউজারের নিচে Share বাটনে ট্যাপ করুন।',
                      'Tap the Share button in the Safari toolbar.'
                    )}
                  </li>
                  <li>
                    {t(
                      lang,
                      'নিচে স্ক্রল করে “Add to Home Screen” নির্বাচন করুন।',
                      'Scroll down and tap “Add to Home Screen”.'
                    )}
                  </li>
                  <li>
                    {t(
                      lang,
                      'উপরে ডানদিকে “Add” বাটনে ট্যাপ করলেই হোম স্ক্রিনে অ্যাপ আইকন চলে আসবে।',
                      'Tap “Add” to place the app icon on your home screen.'
                    )}
                  </li>
                </ol>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-6 w-full min-h-[46px] rounded-xl bg-navy-800 text-white text-sm font-semibold hover:bg-navy-900 transition-colors cursor-pointer"
            >
              {t(lang, 'বুঝেছি', 'Got it')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
