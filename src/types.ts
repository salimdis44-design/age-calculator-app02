export type Lang = 'bn' | 'en' | 'hi' | 'es';

export type TabId = 'calculator' | 'dates' | 'famous' | 'facts';

export type CalcMode = 'age' | 'job' | 'diff' | 'dateMath' | 'work';

export type RelationType = 'family' | 'friend' | 'colleague' | 'famous' | 'other';

export type EventType = 'birthday' | 'anniversary' | 'exam' | 'expiry' | 'baby' | 'other';

export type ThemeMode = 'light' | 'dark';

export type AccentTheme = 'navy' | 'emerald' | 'indigo' | 'sunset';

export type FontScale = 'normal' | 'large';

export type DrawerToolId =
  | 'converter'
  | 'service'
  | 'edd'
  | 'worldTime'
  | 'milestones'
  | 'family'
  | 'baby'
  | 'pet'
  | 'visa'
  | 'countdowns'
  | 'reminders'
  | 'faq'
  | 'lifeCalendar'
  | 'biorhythm'
  | 'lifeExpectancy'
  | 'anniversary'
  | 'luckyRepeats'
  | 'lifeReport';

export type GoalCategory = 'exam' | 'wedding' | 'travel' | 'launch' | 'other';

export interface GoalCountdown {
  id: string;
  title: string;
  targetDate: string; // YYYY-MM-DD
  category: GoalCategory;
  createdAt: number;
}

export interface VisaTrip {
  id: string;
  label?: string;
  entryDate: string; // YYYY-MM-DD
  exitDate: string; // YYYY-MM-DD
}

export interface ReminderPrefs {
  enabled: boolean;
  daysBefore7: boolean;
  daysBefore1: boolean;
  sameDay: boolean;
  hour: number; // 0-23
}

export interface FullBackupPayload {
  version: 2;
  exportedAt: number;
  birthdays: SavedBirthday[];
  goals?: GoalCountdown[];
  visaTrips?: VisaTrip[];
  babyChecked?: Record<string, string[]>;
  reminderPrefs?: ReminderPrefs;
}

export interface UserProfile {
  name: string;
  dob: string; // YYYY-MM-DD
}

export interface SavedBirthday {
  id: string;
  name: string;
  dob: string; // YYYY-MM-DD
  relation: RelationType;
  eventType?: EventType;
  reminderEnabled?: boolean;
  description?: string;
  createdAt: number;
}

export interface HistoryEntry {
  id: string;
  dob: string;
  asOf: string;
  label?: string;
  createdAt: number;
}

export interface YMD {
  years: number;
  months: number;
  days: number;
}

export interface BanglaDate {
  day: number;
  monthIndex: number;
  year: number;
  monthNameBn: string;
  monthNameEn: string;
}

export interface ZodiacSign {
  id: string;
  nameBn: string;
  nameEn: string;
  rangeEn: string;
  rangeBn: string;
}

export interface UpcomingBirthdayYear {
  date: Date;
  year: number;
  dayOfWeek: number;
  turningAge: number;
}

export interface AgeResult {
  dob: Date;
  asOf: Date;
  ymd: YMD;
  birthDayOfWeek: number;
  asOfDayOfWeek: number;
  totalYears: number;
  totalMonths: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  totalDays: number;
  totalHours: number;
  totalMinutes: number;
  totalSeconds: number;
  nextBirthday: {
    date: Date;
    dayOfWeek: number;
    daysRemaining: number;
    monthsRemaining: number;
    daysAfterMonths: number;
    turningAge: number;
    progressPercent: number;
    isToday: boolean;
  };
  upcoming10Years: UpcomingBirthdayYear[];
  banglaDob: BanglaDate;
  zodiac: ZodiacSign;
  milestones: Array<{
    key:
      | 'five_k'
      | 'ten_k'
      | 'fifteen_k'
      | 'twenty_k'
      | 'twenty_five_k'
      | 'round_age'
      | 'half_bday';
    labelBn: string;
    labelEn: string;
    date: Date;
    dayOfWeek: number;
    daysFromAsOf: number;
    isPast: boolean;
  }>;
  isValid: boolean;
  error?: 'future_dob' | 'invalid_date';
}

export interface EligibilityResult {
  status: 'eligible' | 'too_young' | 'over_limit';
  ageAtCutoff: YMD;
  totalDaysAtCutoff: number;
  minEligibleDate: Date;
  maxEligibleDate: Date;
  diffFromMin?: YMD;
  diffFromMax?: YMD;
  daysToMax?: number;
  daysToMin?: number;
}

export interface AgeDiffResult {
  older: 'first' | 'second' | 'same';
  ymd: YMD;
  totalMonths: number;
  totalWeeks: number;
  remainingDaysAfterWeeks: number;
  totalDays: number;
}

export interface FamousPerson {
  id: string;
  name: string;
  nameBn?: string;
  birthYear: number;
  month: number; // 1-12
  day: number; // 1-31
  description: string;
  descriptionBn?: string;
  wikiUrl: string;
  source?: 'curated' | 'wikipedia';
}

export interface LifeFact {
  id: number;
  titleBn: string;
  titleEn: string;
  bodyBn: string;
  bodyEn: string;
  unit: 'years' | 'days' | 'hours' | 'count';
  perYearValue: number; // approximate average per year of life (for personalized calculation)
  personalLabelBn: string;
  personalLabelEn: string;
}
