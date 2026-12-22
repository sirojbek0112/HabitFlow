export type NavPage =
  | 'dashboard'
  | 'habits'
  | 'calendar'
  | 'stats'
  | 'achievements'
  | 'settings';

export type Language = 'uz' | 'ru' | 'en';

export type ThemeMode = 'light' | 'dark';

export type HabitCategory =
  | 'health'
  | 'sport'
  | 'education'
  | 'mind'
  | 'nutrition'
  | 'productivity'
  | 'finance'
  | 'other';

export type HabitColor =
  | 'violet'
  | 'indigo'
  | 'blue'
  | 'emerald'
  | 'teal'
  | 'rose'
  | 'amber'
  | 'orange';

export type HabitIconId =
  | 'droplets'
  | 'dumbbell'
  | 'book'
  | 'brain'
  | 'apple'
  | 'sun'
  | 'moon'
  | 'footprints'
  | 'code'
  | 'wallet'
  | 'heart'
  | 'music'
  | 'coffee'
  | 'target';

export type RepeatType = 'daily' | 'weekly' | 'custom';

export interface Habit {
  id: string;
  name: string;
  description: string;
  category: HabitCategory;
  color: HabitColor;
  icon: HabitIconId;
  repeatType: RepeatType;
  /** Number of days per week when repeatType === 'weekly' (1..6) */
  weeklyTarget: number;
  /** Weekday numbers 0=Mon .. 6=Sun when repeatType === 'custom' */
  customDays: number[];
  /** Optional unit label like "8 stakan" or "30 daqiqa" */
  goalLabel?: string;
  /** YYYY-MM-DD creation date */
  createdAt: string;
  /** True when the habit came from built-in example data */
  isSample?: boolean;
  /** Map of YYYY-MM-DD -> true for completed days */
  completions: Record<string, boolean>;
}

export interface AppSettings {
  userName: string;
  theme: ThemeMode;
  language: Language;
  dailyNotes: Record<string, string>;
  /** Persisted flag so example habits never reappear after user removes them */
  samplesDismissed?: boolean;
}

export interface HabitFlowState {
  habits: Habit[];
  settings: AppSettings;
  version: number;
}

export interface AchievementDef {
  id: string;
  titleKey: string;
  descKey: string;
  badgeStyle: 'gold-crown' | 'violet-star' | 'blue-flame' | 'silver-lock' | 'emerald-leaf' | 'rose-heart' | 'amber-bolt' | 'indigo-trophy' | 'teal-spark';
  target: number;
  current: number;
  unlocked: boolean;
  unitLabel: string;
}

export type ToastType = 'success' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}
