import { AgeResult, Lang } from '../types';
import { formatDisplayDate, formatNumber, getWeekdayName, t4, toLocalDigits } from './i18n';

const FALLBACK_PUBLIC_APP_URL =
  'https://ais-pre-zrpnych5ktddflkauggyne-36090556422.asia-east1.run.app';

/**
 * Return a publicly reachable web URL for QR codes and share sheets.
 * Inside Capacitor Android APKs, `window.location.origin` is `https://localhost`,
 * which is dead when scanned on another phone — so fall back to the live app URL.
 */
export function getPublicAppUrl(): string {
  const envUrl = import.meta.env.VITE_PUBLIC_APP_URL as string | undefined;
  if (envUrl && /^https?:\/\//i.test(envUrl.trim())) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    const origin = window.location.origin;
    const isLocalHost =
      /^https?:\/\/(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i.test(origin) ||
      /^capacitor:/i.test(origin) ||
      /^file:/i.test(origin) ||
      origin === 'null';
    if (!isLocalHost && /^https?:\/\//i.test(origin)) {
      return origin.replace(/\/+$/, '');
    }
  }
  return FALLBACK_PUBLIC_APP_URL;
}

/**
 * Reliable cross-platform PNG export for both web browsers and Capacitor Android WebView.
 * Uses `toBlob` + Web Share API (`navigator.share({ files })`) with a DOM-attached
 * `<a download>` fallback (raw `canvas.toDataURL` + detached click fails on Android WebView).
 */
export async function exportCanvasPng(
  canvas: HTMLCanvasElement,
  fileName: string,
  title: string,
  text?: string
): Promise<'shared' | 'downloaded' | 'failed'> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return 'failed';

  try {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] }) &&
      typeof navigator.share === 'function'
    ) {
      await navigator.share({ title, text, files: [file] });
      return 'shared';
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'failed';
    }
  }

  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}

export function buildAgeShareText(
  result: AgeResult,
  lang: Lang,
  personName?: string
): string {
  const nameLine = personName?.trim()
    ? `${t4(lang, 'নাম', 'Name', 'नाम', 'Nombre')}: ${personName.trim()}\n`
    : '';

  if (lang === 'bn') {
    return `${nameLine}জন্ম তারিখ: ${formatDisplayDate(result.dob, 'bn')} (${getWeekdayName(result.birthDayOfWeek, 'bn')})
হিসাবের তারিখ: ${formatDisplayDate(result.asOf, 'bn')}

বর্তমান বয়স: ${toLocalDigits(result.ymd.years, 'bn')} বছর, ${toLocalDigits(result.ymd.months, 'bn')} মাস, ${toLocalDigits(result.ymd.days, 'bn')} দিন
মোট দিন: ${formatNumber(result.totalDays, 'bn')} দিন
পরবর্তী জন্মদিন: ${formatDisplayDate(result.nextBirthday.date, 'bn')} (${
      result.nextBirthday.isToday
        ? 'আজই জন্মদিন!'
        : `${toLocalDigits(result.nextBirthday.daysRemaining, 'bn')} দিন বাকি`
    })
বাংলা তারিখ: ${toLocalDigits(result.banglaDob.day, 'bn')} ${result.banglaDob.monthNameBn} ${toLocalDigits(result.banglaDob.year, 'bn')}
— বয়স ক্যালকুলেটর`;
  }

  if (lang === 'hi') {
    return `${nameLine}जन्मतिथि: ${formatDisplayDate(result.dob, 'hi')} (${getWeekdayName(result.birthDayOfWeek, 'hi')})
तारीख तक: ${formatDisplayDate(result.asOf, 'hi')}

सटीक आयु: ${result.ymd.years} वर्ष, ${result.ymd.months} महीने, ${result.ymd.days} दिन
कुल दिन: ${formatNumber(result.totalDays, 'hi')} दिन
अगला जन्मदिन: ${formatDisplayDate(result.nextBirthday.date, 'hi')} (${
      result.nextBirthday.isToday ? 'आज!' : `${result.nextBirthday.daysRemaining} दिन शेष`
    })
— आयु कैलकुलेटर`;
  }

  if (lang === 'es') {
    return `${nameLine}Fecha de nacimiento: ${formatDisplayDate(result.dob, 'es')} (${getWeekdayName(result.birthDayOfWeek, 'es')})
A fecha de: ${formatDisplayDate(result.asOf, 'es')}

Edad exacta: ${result.ymd.years} años, ${result.ymd.months} meses, ${result.ymd.days} días
Días totales: ${formatNumber(result.totalDays, 'es')} días
Próximo cumpleaños: ${formatDisplayDate(result.nextBirthday.date, 'es')} (${
      result.nextBirthday.isToday ? '¡Hoy!' : `faltan ${result.nextBirthday.daysRemaining} días`
    })
— Calculadora de Edad`;
  }

  return `${nameLine}Date of Birth: ${formatDisplayDate(result.dob, 'en')} (${getWeekdayName(result.birthDayOfWeek, 'en')})
As of: ${formatDisplayDate(result.asOf, 'en')}

Exact Age: ${result.ymd.years} years, ${result.ymd.months} months, ${result.ymd.days} days
Total Days: ${formatNumber(result.totalDays, 'en')} days
Next Birthday: ${formatDisplayDate(result.nextBirthday.date, 'en')} (${
    result.nextBirthday.isToday ? 'Today!' : `${result.nextBirthday.daysRemaining} days left`
  })
Bangla Date: ${result.banglaDob.day} ${result.banglaDob.monthNameEn} ${result.banglaDob.year}
— Age Calculator`;
}

/** Generate a clean, high-resolution downloadable PNG summary card */
export async function downloadAgeCardPng(
  result: AgeResult,
  lang: Lang,
  personName?: string
): Promise<'shared' | 'downloaded' | 'failed'> {
  const width = 960;
  const height = 560;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return 'failed';

  // Clean crisp deep navy background matching app theme
  ctx.fillStyle = '#0A3154';
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric sky accent strip along top edge
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(0, 0, width, 10);

  // Subtle inner card surface
  ctx.fillStyle = '#0D3E6A';
  roundRect(ctx, 48, 48, width - 96, height - 96, 20);
  ctx.fill();

  const fontStack = '"Noto Sans Bengali", "Noto Sans Devanagari", "Outfit", system-ui, sans-serif';

  // Brand mark
  ctx.fillStyle = '#BAE6FD';
  ctx.font = `600 22px ${fontStack}`;
  ctx.fillText(t4(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator', 'आयु कैलकुलेटर', 'Calculadora de Edad'), 92, 108);

  // Name or subtitle
  ctx.fillStyle = '#94A3B8';
  ctx.font = `400 20px ${fontStack}`;
  const headerRight = personName?.trim()
    ? personName.trim()
    : t4(lang, 'নিখুঁত বয়সের হিসাব', 'Exact Age Summary', 'सटीक आयु सारांश', 'Resumen de Edad');
  ctx.textAlign = 'right';
  ctx.fillText(headerRight, width - 92, 108);
  ctx.textAlign = 'left';

  // Hairline divider
  ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.fillRect(92, 134, width - 184, 1);

  // Main Y / M / D readout
  const stats = [
    {
      value: toLocalDigits(result.ymd.years, lang),
      label: t4(lang, 'বছর', result.ymd.years === 1 ? 'Year' : 'Years', 'वर्ष', result.ymd.years === 1 ? 'Año' : 'Años'),
    },
    {
      value: toLocalDigits(result.ymd.months, lang),
      label: t4(lang, 'মাস', result.ymd.months === 1 ? 'Month' : 'Months', 'महीने', result.ymd.months === 1 ? 'Mes' : 'Meses'),
    },
    {
      value: toLocalDigits(result.ymd.days, lang),
      label: t4(lang, 'দিন', result.ymd.days === 1 ? 'Day' : 'Days', 'दिन', result.ymd.days === 1 ? 'Día' : 'Días'),
    },
  ];

  stats.forEach((stat, idx) => {
    const x = 92 + idx * 268;
    ctx.fillStyle = '#F8FAFC';
    ctx.font = `700 84px ${fontStack}`;
    ctx.fillText(stat.value, x, 258);

    ctx.fillStyle = '#94A3B8';
    ctx.font = `500 24px ${fontStack}`;
    ctx.fillText(stat.label, x + 2, 298);
  });

  // Divider
  ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.fillRect(92, 336, width - 184, 1);

  // Bottom details
  const leftMeta = [
    {
      k: t4(lang, 'জন্ম তারিখ', 'Date of Birth', 'जन्मतिथि', 'Fecha de nacimiento'),
      v: `${formatDisplayDate(result.dob, lang)} · ${getWeekdayName(result.birthDayOfWeek, lang)}`,
    },
    {
      k: t4(lang, 'মোট দিন', 'Total Days Lived', 'कुल दिन जिए', 'Total de días vividos'),
      v: `${formatNumber(result.totalDays, lang)} ${t4(lang, 'দিন', 'days', 'दिन', 'días')}`,
    },
  ];

  const rightMeta = [
    {
      k: t4(lang, 'বাংলা তারিখ', 'Bangla Date', 'बांग्ला तारीख', 'Fecha bengalí'),
      v:
        lang === 'bn'
          ? `${toLocalDigits(result.banglaDob.day, 'bn')} ${result.banglaDob.monthNameBn} ${toLocalDigits(result.banglaDob.year, 'bn')}`
          : `${result.banglaDob.day} ${result.banglaDob.monthNameEn} ${result.banglaDob.year}`,
    },
    {
      k: t4(lang, 'পরবর্তী জন্মদিন', 'Next Birthday', 'अगला जन्मदिन', 'Próximo cumpleaños'),
      v: result.nextBirthday.isToday
        ? t4(lang, 'আজই জন্মদিন!', 'Today!', 'आज!', '¡Hoy!')
        : `${toLocalDigits(result.nextBirthday.daysRemaining, lang)} ${t4(
            lang,
            'দিন বাকি',
            'days left',
            'दिन शेष',
            'días restantes'
          )}`,
    },
  ];

  leftMeta.forEach((item, idx) => {
    const y = 386 + idx * 66;
    ctx.fillStyle = '#94A3B8';
    ctx.font = `400 18px ${fontStack}`;
    ctx.fillText(item.k, 92, y);
    ctx.fillStyle = '#F1F5F9';
    ctx.font = `600 22px ${fontStack}`;
    ctx.fillText(item.v, 92, y + 30);
  });

  rightMeta.forEach((item, idx) => {
    const y = 386 + idx * 66;
    ctx.fillStyle = '#94A3B8';
    ctx.font = `400 18px ${fontStack}`;
    ctx.fillText(item.k, 520, y);
    ctx.fillStyle = '#F1F5F9';
    ctx.font = `600 22px ${fontStack}`;
    ctx.fillText(item.v, 520, y + 30);
  });

  const safeSlug = personName?.trim()
    ? personName
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\u0980-\u09ff]+/gi, '-')
        .replace(/^-+|-+$/g, '')
    : '';
  const fileName = safeSlug ? `boyosh-${safeSlug}.png` : 'boyosh-khata-age-card.png';

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) return 'failed';

  // Prefer native file share sheet when supported (works cleanly on mobile/APK)
  try {
    const file = new File([blob], fileName, { type: 'image/png' });
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] }) &&
      typeof navigator.share === 'function'
    ) {
      await navigator.share({
        title: t4(lang, 'বয়স ক্যালকুলেটর', 'Age Calculator', 'आयु कैलकुलेटर', 'Calculadora de Edad'),
        files: [file],
      });
      return 'shared';
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return 'failed';
    }
    // Fall through to browser download
  }

  try {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = fileName;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    return 'downloaded';
  } catch {
    return 'failed';
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
