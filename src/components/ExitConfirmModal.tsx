import { useEffect } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { Lang } from '../types';
import { t } from '../utils/i18n';
import appLogo from '../assets/images/app-logo.png';

interface ExitConfirmModalProps {
  lang: Lang;
  onCancel: () => void;
  onConfirmExit: () => void;
}

/**
 * Friendly, policy-safe Exit Confirmation dialog shown when pressing Back on
 * the root Home screen instead of closing the app abruptly.
 */
export function ExitConfirmModal({
  lang,
  onCancel,
  onConfirmExit,
}: ExitConfirmModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="exit-dialog-title"
      aria-describedby="exit-dialog-desc"
      onClick={onCancel}
      className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-[3px] flex items-center justify-center p-5 animate-panel"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[340px] rounded-3xl overflow-hidden bg-white dark:bg-[#112233] border border-slate-200/80 dark:border-slate-700/70 shadow-[0_24px_60px_rgba(4,12,38,0.45)]"
      >
        {/* Top Deep Navy Header Band */}
        <div className="relative bg-gradient-to-br from-[#0A3154] via-[#0D3E6A] to-[#145085] px-6 pt-6 pb-5 text-center overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-28 rounded-full bg-amber-300/20 blur-2xl"
          />
          <div className="relative z-10 flex flex-col items-center">
            <img
              src={appLogo}
              alt=""
              aria-hidden="true"
              className="w-14 h-14 rounded-2xl ring-2 ring-amber-200/50 shadow-lg object-cover mb-3"
            />
            <h2
              id="exit-dialog-title"
              className="text-lg font-bold text-white leading-snug"
            >
              {t(lang, 'অ্যাপটি বন্ধ করতে চান?', 'Exit Age Calculator?')}
            </h2>
            <p className="mt-1 text-xs text-sky-100/85">
              {t(
                lang,
                'বয়স ক্যালকুলেটর ব্যবহারের জন্য ধন্যবাদ!',
                'Thank you for using Age Calculator!'
              )}
            </p>
          </div>
        </div>

        {/* Body & Actions */}
        <div className="px-5 pt-4 pb-5 space-y-4">
          <div
            id="exit-dialog-desc"
            className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <span>
              {t(
                lang,
                'আপনার সেভ করা জন্মদিন ও হিসাবগুলো আপনার ফোনেই সম্পূর্ণ নিরাপদে সংরক্ষিত থাকবে।',
                'Your saved birthdays and calculations remain safely stored on your device.'
              )}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              autoFocus
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-navy-800 hover:bg-navy-900 text-white text-sm font-semibold shadow-sm transition active:scale-[0.98] cursor-pointer"
            >
              {t(lang, 'ফিরে থাকুন', 'Stay')}
            </button>
            <button
              type="button"
              onClick={onConfirmExit}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/50 dark:hover:bg-rose-900/60 border border-rose-200/80 dark:border-rose-700/60 text-rose-700 dark:text-rose-200 text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition active:scale-[0.98] cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>{t(lang, 'বন্ধ করুন', 'Exit')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
