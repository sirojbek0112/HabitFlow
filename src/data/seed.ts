import type { Habit, HabitColor, HabitFlowState, HabitIconId, HabitCategory } from '../types/habit';
import { addDays, getTodayKey, getWeekdayMonStartFromKey } from '../utils/date';

export const HABIT_COLORS: Record<
  HabitColor,
  {
    hex: string;
    softBg: string;
    darkSoftBg: string;
    text: string;
    darkText: string;
    bar: string;
    ring: string;
  }
> = {
  violet: {
    hex: '#7C3AED',
    softBg: 'bg-violet-100',
    darkSoftBg: 'dark:bg-violet-500/20',
    text: 'text-violet-600',
    darkText: 'dark:text-violet-300',
    bar: 'from-violet-500 to-indigo-500',
    ring: 'ring-violet-500',
  },
  indigo: {
    hex: '#4F46E5',
    softBg: 'bg-indigo-100',
    darkSoftBg: 'dark:bg-indigo-500/20',
    text: 'text-indigo-600',
    darkText: 'dark:text-indigo-300',
    bar: 'from-indigo-500 to-blue-500',
    ring: 'ring-indigo-500',
  },
  blue: {
    hex: '#2563EB',
    softBg: 'bg-sky-100',
    darkSoftBg: 'dark:bg-sky-500/20',
    text: 'text-sky-600',
    darkText: 'dark:text-sky-300',
    bar: 'from-sky-500 to-blue-600',
    ring: 'ring-sky-500',
  },
  emerald: {
    hex: '#10B981',
    softBg: 'bg-emerald-100',
    darkSoftBg: 'dark:bg-emerald-500/20',
    text: 'text-emerald-600',
    darkText: 'dark:text-emerald-300',
    bar: 'from-emerald-500 to-teal-500',
    ring: 'ring-emerald-500',
  },
  teal: {
    hex: '#0D9488',
    softBg: 'bg-teal-100',
    darkSoftBg: 'dark:bg-teal-500/20',
    text: 'text-teal-600',
    darkText: 'dark:text-teal-300',
    bar: 'from-teal-500 to-cyan-500',
    ring: 'ring-teal-500',
  },
  rose: {
    hex: '#E11D48',
    softBg: 'bg-rose-100',
    darkSoftBg: 'dark:bg-rose-500/20',
    text: 'text-rose-600',
    darkText: 'dark:text-rose-300',
    bar: 'from-rose-500 to-pink-500',
    ring: 'ring-rose-500',
  },
  amber: {
    hex: '#D97706',
    softBg: 'bg-amber-100',
    darkSoftBg: 'dark:bg-amber-500/20',
    text: 'text-amber-600',
    darkText: 'dark:text-amber-300',
    bar: 'from-amber-500 to-orange-500',
    ring: 'ring-amber-500',
  },
  orange: {
    hex: '#EA580C',
    softBg: 'bg-orange-100',
    darkSoftBg: 'dark:bg-orange-500/20',
    text: 'text-orange-600',
    darkText: 'dark:text-orange-300',
    bar: 'from-orange-500 to-amber-500',
    ring: 'ring-orange-500',
  },
};

export const HABIT_COLOR_LIST: HabitColor[] = [
  'violet',
  'indigo',
  'blue',
  'emerald',
  'teal',
  'rose',
  'amber',
  'orange',
];

export const HABIT_ICON_LIST: HabitIconId[] = [
  'droplets',
  'dumbbell',
  'book',
  'brain',
  'apple',
  'sun',
  'moon',
  'footprints',
  'code',
  'wallet',
  'heart',
  'music',
  'coffee',
  'target',
];

export const HABIT_CATEGORY_LIST: HabitCategory[] = [
  'health',
  'sport',
  'education',
  'mind',
  'nutrition',
  'productivity',
  'finance',
  'other',
];

function buildCompletions(daysBack: number, patternFn: (offset: number, dow: number) => boolean): Record<string, boolean> {
  const today = getTodayKey();
  const map: Record<string, boolean> = {};
  for (let offset = daysBack; offset >= 0; offset--) {
    const key = addDays(today, -offset);
    const dow = getWeekdayMonStartFromKey(key);
    if (patternFn(offset, dow)) {
      map[key] = true;
    }
  }
  return map;
}

export const SEED_HABIT_IDS = new Set([
  'h-water',
  'h-sport',
  'h-read',
  'h-meditate',
  'h-nutrition',
  'h-wake',
]);

export const SEED_NOTE_TEXT = "Bugun suv ichish va kitob o'qishni o'z vaqtida bajardim!";

export function createSeedState(): HabitFlowState {
  const today = getTodayKey();
  const createdBase = addDays(today, -45);

  const habits: Habit[] = [
    {
      id: 'h-water',
      name: "Ko'proq suv ichish",
      description: 'Kuniga 8 stakan suv ichish',
      category: 'health',
      color: 'blue',
      icon: 'droplets',
      repeatType: 'daily',
      weeklyTarget: 7,
      customDays: [0, 1, 2, 3, 4, 5, 6],
      goalLabel: '8 stakan',
      createdAt: createdBase,
      isSample: true,
      // Strong 28-day streak ending today so longest streak badge matches the design!
      completions: buildCompletions(45, (offset) => {
        if (offset <= 27) return true;
        return offset % 4 !== 0;
      }),
    },
    {
      id: 'h-sport',
      name: "Sport bilan shug'ullanish",
      description: '30 daqiqa mashq qilish',
      category: 'sport',
      color: 'indigo',
      icon: 'dumbbell',
      repeatType: 'daily',
      weeklyTarget: 7,
      customDays: [0, 1, 2, 3, 4, 5, 6],
      goalLabel: '30 daqiqa',
      createdAt: createdBase,
      isSample: true,
      completions: buildCompletions(45, (offset, dow) => {
        if (offset === 0) return false; // pending today
        if (offset === 5 || offset === 12 || offset === 21) return false;
        if (dow === 6 && offset > 14 && offset % 2 === 0) return false;
        return true;
      }),
    },
    {
      id: 'h-read',
      name: "Kitob o'qish",
      description: 'Kamida 20 daqiqa',
      category: 'education',
      color: 'violet',
      icon: 'book',
      repeatType: 'daily',
      weeklyTarget: 7,
      customDays: [0, 1, 2, 3, 4, 5, 6],
      goalLabel: '20 daqiqa',
      createdAt: createdBase,
      isSample: true,
      completions: buildCompletions(45, (offset) => {
        if (offset === 0) return true;
        if (offset === 2 || offset === 3 || offset === 9 || offset === 16 || offset === 24) return false;
        return offset < 32 ? true : offset % 3 !== 0;
      }),
    },
    {
      id: 'h-meditate',
      name: 'Meditatsiya qilish',
      description: '10 daqiqa tinchlanish',
      category: 'mind',
      color: 'teal',
      icon: 'brain',
      repeatType: 'weekly',
      weeklyTarget: 5,
      customDays: [0, 1, 2, 3, 4],
      goalLabel: '10 daqiqa',
      createdAt: createdBase,
      isSample: true,
      completions: buildCompletions(45, (offset, dow) => {
        if (offset === 0) return false;
        if (dow === 5 || dow === 6) return offset % 3 === 1;
        return offset % 6 !== 4;
      }),
    },
    {
      id: 'h-nutrition',
      name: "Sog'lom ovqatlanish",
      description: 'Fastfuddan voz kechish',
      category: 'nutrition',
      color: 'rose',
      icon: 'apple',
      repeatType: 'daily',
      weeklyTarget: 7,
      customDays: [0, 1, 2, 3, 4, 5, 6],
      goalLabel: '3 mahal',
      createdAt: createdBase,
      isSample: true,
      completions: buildCompletions(45, (offset) => {
        if (offset === 0) return true;
        if (offset === 4 || offset === 14 || offset === 27) return false;
        return offset < 35 ? true : offset % 2 === 0;
      }),
    },
    {
      id: 'h-wake',
      name: "Erta uyg'onish",
      description: 'Soat 06:30 da uyg‘onish',
      category: 'productivity',
      color: 'amber',
      icon: 'sun',
      repeatType: 'custom',
      weeklyTarget: 6,
      customDays: [0, 1, 2, 3, 4, 5],
      goalLabel: '06:30',
      createdAt: createdBase,
      isSample: true,
      completions: buildCompletions(45, (offset, dow) => {
        if (offset === 0) return true;
        if (dow === 6) return false;
        return offset % 5 !== 2;
      }),
    },
  ];

  return {
    habits,
    settings: {
      userName: 'Sirojbek',
      theme: 'light',
      language: 'uz',
      dailyNotes: {
        [today]: SEED_NOTE_TEXT,
      },
      samplesDismissed: false,
    },
    version: 1,
  };
}
