import { EventType, Lang, SavedBirthday } from '../types';
import { EVENT_TYPE_LABELS } from '../data/wishes';
import { daysInMonth, getTodayDate, parseLocalDate, toDateInputValue } from '../utils/ageCalc';
import { t4 } from '../utils/i18n';

interface CapacitorLocalNotificationsPlugin {
  requestPermissions?: () => Promise<{ display?: string }>;
  schedule?: (options: {
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      schedule: { at: Date; repeats?: boolean; every?: 'year' | 'month' };
    }>;
  }) => Promise<void>;
  cancel?: (options: { notifications: Array<{ id: number }> }) => Promise<void>;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    LocalNotifications?: CapacitorLocalNotificationsPlugin;
  };
}

function getNativeNotifications(): CapacitorLocalNotificationsPlugin | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  if (!cap?.isNativePlatform?.()) return null;
  return cap.Plugins?.LocalNotifications ?? null;
}

export function isNativeReminderSupported(): boolean {
  return getNativeNotifications() !== null;
}

function hashId(str: string, offset: number): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h % 100000000) * 10 + offset;
}

function getNextTargetDate(entry: SavedBirthday): Date | null {
  const base = parseLocalDate(entry.dob);
  if (!base) return null;
  const today = getTodayDate();
  const type: EventType = entry.eventType || 'birthday';
  const mode = EVENT_TYPE_LABELS[type].recurring;

  if (mode === 'once') {
    return base;
  }

  if (mode === 'monthly') {
    const candidateThis = new Date(
      today.getFullYear(),
      today.getMonth(),
      Math.min(base.getDate(), daysInMonth(today.getFullYear(), today.getMonth()))
    );
    if (candidateThis >= today) return candidateThis;
    const nextMonth = today.getMonth() === 11 ? 0 : today.getMonth() + 1;
    const nextYear = today.getMonth() === 11 ? today.getFullYear() + 1 : today.getFullYear();
    return new Date(nextYear, nextMonth, Math.min(base.getDate(), daysInMonth(nextYear, nextMonth)));
  }

  // Yearly recurring
  const candidate = new Date(
    today.getFullYear(),
    base.getMonth(),
    Math.min(base.getDate(), daysInMonth(today.getFullYear(), base.getMonth()))
  );
  if (candidate >= today) return candidate;
  const nextY = today.getFullYear() + 1;
  return new Date(nextY, base.getMonth(), Math.min(base.getDate(), daysInMonth(nextY, base.getMonth())));
}

/**
 * Schedule 7-day-before, 1-day-before, and day-of-morning local notifications
 * inside Capacitor Android/iOS builds when `@capacitor/local-notifications` is available.
 */
export async function syncNativeReminder(
  entry: SavedBirthday,
  lang: Lang
): Promise<'scheduled' | 'cancelled' | 'unsupported'> {
  const plugin = getNativeNotifications();
  if (!plugin || !plugin.schedule || !plugin.cancel) return 'unsupported';

  const ids = [hashId(entry.id, 1), hashId(entry.id, 2), hashId(entry.id, 3)];
  try {
    await plugin.cancel({ notifications: ids.map((id) => ({ id })) });
  } catch {
    // Ignore cancel errors
  }

  if (!entry.reminderEnabled) return 'cancelled';

  const target = getNextTargetDate(entry);
  if (!target) return 'cancelled';

  try {
    if (plugin.requestPermissions) {
      const perm = await plugin.requestPermissions();
      if (perm.display === 'denied') return 'unsupported';
    }

    const typeLabel = EVENT_TYPE_LABELS[entry.eventType || 'birthday'][lang];
    const now = Date.now();
    const offsets: Array<{ daysBefore: number; id: number; bodies: Record<Lang, string> }> = [
      {
        daysBefore: 7,
        id: ids[0],
        bodies: {
          bn: `আগামী ৭ দিন পর ${entry.name}-এর ${typeLabel}!`,
          en: `${entry.name}'s ${typeLabel} is in 7 days!`,
          hi: `7 दिनों में ${entry.name} का ${typeLabel} है!`,
          es: `¡El ${typeLabel} de ${entry.name} es en 7 días!`,
        },
      },
      {
        daysBefore: 1,
        id: ids[1],
        bodies: {
          bn: `আগামীকাল ${entry.name}-এর ${typeLabel}!`,
          en: `Tomorrow is ${entry.name}'s ${typeLabel}!`,
          hi: `कल ${entry.name} का ${typeLabel} है!`,
          es: `¡Mañana es el ${typeLabel} de ${entry.name}!`,
        },
      },
      {
        daysBefore: 0,
        id: ids[2],
        bodies: {
          bn: `আজই ${entry.name}-এর ${typeLabel}! শুভেচ্ছা জানাতে ভুলবেন না।`,
          en: `Today is ${entry.name}'s ${typeLabel}! Don't forget to send your wishes.`,
          hi: `आज ${entry.name} का ${typeLabel} है! शुभकामनाएँ भेजना न भूलें।`,
          es: `¡Hoy es el ${typeLabel} de ${entry.name}! No olvides enviar tus saludos.`,
        },
      },
    ];

    const toSchedule = offsets
      .map((item) => {
        const at = new Date(
          target.getFullYear(),
          target.getMonth(),
          target.getDate() - item.daysBefore,
          9,
          0,
          0
        );
        return {
          id: item.id,
          title: t4(
            lang,
            'বয়স ক্যালকুলেটর রিমাইন্ডার',
            'Age Calculator Reminder',
            'आयु कैलकुलेटर रिमाइंडर',
            'Recordatorio de Calculadora de Edad'
          ),
          body: item.bodies[lang],
          schedule: { at },
        };
      })
      .filter((n) => n.schedule.at.getTime() > now + 5000);

    if (toSchedule.length > 0) {
      await plugin.schedule({ notifications: toSchedule });
    }
    return 'scheduled';
  } catch {
    return 'unsupported';
  }
}

function escapeICS(text: string): string {
  return text.replace(/[\\;,]/g, (m) => `\\${m}`).replace(/\r?\n/g, '\\n');
}

function toICSDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}${m}${day}`;
}

/**
 * Generates and downloads a universal `.ics` calendar file with 7-day, 1-day,
 * and same-morning reminders — works offline on Android Google Calendar,
 * Apple Calendar, and desktop calendars.
 */
export function downloadEventICS(entry: SavedBirthday, lang: Lang): boolean {
  const target = getNextTargetDate(entry);
  if (!target) return false;

  const end = new Date(target.getFullYear(), target.getMonth(), target.getDate() + 1);
  const type: EventType = entry.eventType || 'birthday';
  const mode = EVENT_TYPE_LABELS[type].recurring;
  const label = EVENT_TYPE_LABELS[type][lang];
  const summary =
    lang === 'bn' ? `${entry.name} — ${label}` : `${entry.name} - ${label}`;
  const desc = entry.description ? escapeICS(entry.description) : escapeICS(label);
  const rrule =
    mode === 'yearly'
      ? 'RRULE:FREQ=YEARLY'
      : mode === 'monthly'
      ? 'RRULE:FREQ=MONTHLY'
      : '';

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Boyosh Khata//Age Calculator//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${entry.id}@boyoshkhata.app`,
    `DTSTAMP:${toICSDate(getTodayDate())}T090000Z`,
    `DTSTART;VALUE=DATE:${toICSDate(target)}`,
    `DTEND;VALUE=DATE:${toICSDate(end)}`,
    ...(rrule ? [rrule] : []),
    `SUMMARY:${escapeICS(summary)}`,
    `DESCRIPTION:${desc}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICS(summary)}`,
    'TRIGGER:-P7D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICS(summary)}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${escapeICS(summary)}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  try {
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reminder-${toDateInputValue(target)}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    return true;
  } catch {
    return false;
  }
}

export function downloadAllBirthdaysICS(
  entries: SavedBirthday[],
  lang: Lang,
  prefs?: { daysBefore7?: boolean; daysBefore1?: boolean; sameDay?: boolean; hour?: number }
): boolean {
  if (entries.length === 0) return false;
  const d7 = prefs?.daysBefore7 !== false;
  const d1 = prefs?.daysBefore1 !== false;
  const d0 = prefs?.sameDay !== false;
  const hour = Math.min(23, Math.max(0, prefs?.hour ?? 9));

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Age Calculator//Global Reminders//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
  ];

  const stamp = `${toICSDate(getTodayDate())}T090000Z`;
  let added = 0;

  for (const entry of entries) {
    const target = getNextTargetDate(entry);
    if (!target) continue;
    added += 1;
    const end = new Date(target.getFullYear(), target.getMonth(), target.getDate() + 1);
    const type: EventType = entry.eventType || 'birthday';
    const mode = EVENT_TYPE_LABELS[type].recurring;
    const label = EVENT_TYPE_LABELS[type][lang];
    const summary =
      lang === 'bn' ? `${entry.name} — ${label}` : `${entry.name} - ${label}`;
    const desc = entry.description ? escapeICS(entry.description) : escapeICS(label);
    const rrule =
      mode === 'yearly'
        ? 'RRULE:FREQ=YEARLY'
        : mode === 'monthly'
        ? 'RRULE:FREQ=MONTHLY'
        : '';

    lines.push(
      'BEGIN:VEVENT',
      `UID:${entry.id}@boyoshkhata.app`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${toICSDate(target)}`,
      `DTEND;VALUE=DATE:${toICSDate(end)}`,
      ...(rrule ? [rrule] : []),
      `SUMMARY:${escapeICS(summary)}`,
      `DESCRIPTION:${desc}`
    );
    if (d7) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeICS(summary)}`, 'TRIGGER:-P7D', 'END:VALARM');
    }
    if (d1) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeICS(summary)}`, 'TRIGGER:-P1D', 'END:VALARM');
    }
    if (d0) {
      lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${escapeICS(summary)}`, `TRIGGER:PT${hour}H`, 'END:VALARM');
    }
    lines.push('END:VEVENT');
  }

  if (added === 0) return false;
  lines.push('END:VCALENDAR');

  try {
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `all-reminders-${toDateInputValue(getTodayDate())}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    return true;
  } catch {
    return false;
  }
}

export function downloadGoalICS(
  goal: { id: string; title: string; targetDate: string },
  lang: Lang
): boolean {
  const target = parseLocalDate(goal.targetDate);
  if (!target) return false;
  const end = new Date(target.getFullYear(), target.getMonth(), target.getDate() + 1);
  const summary = escapeICS(goal.title);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Age Calculator//Goal Countdown//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:goal-${goal.id}@boyoshkhata.app`,
    `DTSTAMP:${toICSDate(getTodayDate())}T090000Z`,
    `DTSTART;VALUE=DATE:${toICSDate(target)}`,
    `DTEND;VALUE=DATE:${toICSDate(end)}`,
    `SUMMARY:${summary}`,
    `DESCRIPTION:${escapeICS(t4(lang, 'টার্গেট কাউন্টডাউন', 'Target Countdown', 'लक्ष्य काउंटडाउन', 'Cuenta regresiva objetivo'))}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${summary}`,
    'TRIGGER:-P1D',
    'END:VALARM',
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${summary}`,
    'TRIGGER:PT9H',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  try {
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `countdown-${toDateInputValue(target)}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
    return true;
  } catch {
    return false;
  }
}

export async function requestBrowserNotificationPermission(): Promise<
  'granted' | 'denied' | 'unsupported'
> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const res = await Notification.requestPermission();
    return res === 'granted' ? 'granted' : 'denied';
  } catch {
    return 'unsupported';
  }
}

