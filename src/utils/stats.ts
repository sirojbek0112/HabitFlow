import type { AchievementDef, Habit, HabitCategory } from '../types/habit';
import {
  addDays,
  getLastNDaysKeys,
  getMonthDateKeys,
  getTodayKey,
  getWeekDateKeys,
  getWeekdayMonStartFromKey,
  parseDateKey,
} from './date';

export function isHabitScheduledOnDate(habit: Habit, dateKey: string): boolean {
  if (habit.repeatType === 'daily') return true;
  if (habit.repeatType === 'custom') {
    const dow = getWeekdayMonStartFromKey(dateKey);
    return habit.customDays.includes(dow);
  }
  // For weekly target habits, consider them selectable any day
  return true;
}

export function isHabitCompleted(habit: Habit, dateKey: string): boolean {
  return Boolean(habit.completions[dateKey]);
}

export function getWeeklyGoalCount(habit: Habit): number {
  if (habit.repeatType === 'daily') return 7;
  if (habit.repeatType === 'custom') return Math.max(1, habit.customDays.length);
  return Math.max(1, Math.min(7, habit.weeklyTarget));
}

export function getWeeklyCompletionStats(
  habit: Habit,
  referenceDateKey: string = getTodayKey()
): { done: number; target: number; pct: number } {
  const weekKeys = getWeekDateKeys(referenceDateKey);
  const done = weekKeys.filter((k) => Boolean(habit.completions[k])).length;
  const target = getWeeklyGoalCount(habit);
  const pct = Math.min(100, Math.round((done / Math.max(1, target)) * 100));
  return { done, target, pct };
}

export function getCurrentStreak(habit: Habit, referenceDateKey: string = getTodayKey()): number {
  let streak = 0;
  let cursor = referenceDateKey;

  // Allow today to be uncompleted without breaking yesterday's active streak
  if (!habit.completions[cursor]) {
    cursor = addDays(cursor, -1);
  }

  for (let i = 0; i < 400; i++) {
    if (habit.repeatType === 'custom') {
      const dow = getWeekdayMonStartFromKey(cursor);
      if (!habit.customDays.includes(dow)) {
        cursor = addDays(cursor, -1);
        continue;
      }
    }
    if (habit.completions[cursor]) {
      streak++;
      cursor = addDays(cursor, -1);
    } else {
      break;
    }
  }
  return streak;
}

export function getLongestStreak(habit: Habit): number {
  const keys = Object.keys(habit.completions)
    .filter((k) => habit.completions[k])
    .sort();
  if (keys.length === 0) return 0;

  let best = 0;
  let current = 0;
  const today = getTodayKey();
  const startKey = keys[0];
  let cursor = startKey;

  for (let i = 0; i < 1500 && cursor <= today; i++) {
    if (habit.repeatType === 'custom') {
      const dow = getWeekdayMonStartFromKey(cursor);
      if (!habit.customDays.includes(dow)) {
        cursor = addDays(cursor, 1);
        continue;
      }
    }
    if (habit.completions[cursor]) {
      current++;
      if (current > best) best = current;
    } else {
      current = 0;
    }
    cursor = addDays(cursor, 1);
  }
  return best;
}

export function getMissedDaysCount(habit: Habit, lookbackDays = 30): number {
  const today = getTodayKey();
  let missed = 0;
  for (let i = 1; i <= lookbackDays; i++) {
    const key = addDays(today, -i);
    if (key < habit.createdAt) break;
    if (habit.repeatType === 'custom' && !isHabitScheduledOnDate(habit, key)) continue;
    if (habit.repeatType === 'weekly') continue;
    if (!habit.completions[key]) missed++;
  }
  return missed;
}

export function getOverallLongestStreak(habits: Habit[]): number {
  if (habits.length === 0) return 0;
  return Math.max(0, ...habits.map((h) => getLongestStreak(h)));
}

export function getTotalCompletions(habits: Habit[]): number {
  return habits.reduce(
    (sum, h) => sum + Object.values(h.completions).filter(Boolean).length,
    0
  );
}

export function getTodaySummary(habits: Habit[], todayKey: string = getTodayKey()) {
  const total = habits.length;
  const done = habits.filter((h) => Boolean(h.completions[todayKey])).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return { total, done, pct };
}

export function getMonthlyOverallProgress(
  habits: Habit[],
  year: number,
  monthIndex: number
): { completedDays: number; totalDaysPassed: number; pct: number } {
  const today = getTodayKey();
  const keys = getMonthDateKeys(year, monthIndex).filter((k) => k <= today);
  if (habits.length === 0 || keys.length === 0) {
    return { completedDays: 0, totalDaysPassed: keys.length, pct: 0 };
  }

  let totalPossible = 0;
  let totalDone = 0;
  let completedDays = 0;

  for (const k of keys) {
    const dayDone = habits.filter((h) => Boolean(h.completions[k])).length;
    totalPossible += habits.length;
    totalDone += dayDone;
    if (dayDone > 0) completedDays++;
  }

  const pct = totalPossible === 0 ? 0 : Math.round((totalDone / totalPossible) * 100);
  return { completedDays, totalDaysPassed: keys.length, pct };
}

export function getDayCompletionRatio(
  habits: Habit[],
  dateKey: string
): { done: number; total: number; pct: number } {
  if (habits.length === 0) return { done: 0, total: 0, pct: 0 };
  const scheduled = habits.filter((h) => isHabitScheduledOnDate(h, dateKey));
  const list = scheduled.length > 0 ? scheduled : habits;
  const done = list.filter((h) => Boolean(h.completions[dateKey])).length;
  return {
    done,
    total: list.length,
    pct: Math.round((done / Math.max(1, list.length)) * 100),
  };
}

export function getHabitProgressOverDays(habit: Habit, days = 30): number {
  const today = getTodayKey();
  const keys = getLastNDaysKeys(today, days).filter((k) => k >= habit.createdAt);
  if (keys.length === 0) return 0;

  if (habit.repeatType === 'weekly') {
    const weeks = Math.max(1, keys.length / 7);
    const expected = weeks * getWeeklyGoalCount(habit);
    const done = keys.filter((k) => Boolean(habit.completions[k])).length;
    return Math.min(100, Math.round((done / Math.max(1, expected)) * 100));
  }

  const scheduled = keys.filter((k) => isHabitScheduledOnDate(hOrFallback(habit), k));
  const pool = scheduled.length > 0 ? scheduled : keys;
  const done = pool.filter((k) => Boolean(habit.completions[k])).length;
  return Math.round((done / pool.length) * 100);
}

function hOrFallback(habit: Habit): Habit {
  return habit;
}

export function getOverallProgress30Days(habits: Habit[]): number {
  if (habits.length === 0) return 0;
  const today = getTodayKey();
  const keys = getLastNDaysKeys(today, 30);
  let possible = 0;
  let done = 0;
  for (const k of keys) {
    for (const h of habits) {
      if (k < h.createdAt) continue;
      if (h.repeatType === 'custom' && !isHabitScheduledOnDate(h, k)) continue;
      possible++;
      if (h.completions[k]) done++;
    }
  }
  if (possible === 0) return 0;
  return Math.round((done / possible) * 100);
}

export interface ChartPoint {
  label: string;
  value: number; // 0..100
  detail: string;
}

export function getStatsChartData(
  habits: Habit[],
  range: 'week' | 'month' | 'year',
  weekdaysShort: string[],
  monthShort: string[]
): ChartPoint[] {
  const today = getTodayKey();

  if (range === 'week') {
    const keys = getWeekDateKeys(today);
    return keys.map((k, idx) => {
      const ratio = getDayCompletionRatio(habits, k);
      return {
        label: weekdaysShort[idx],
        value: k > today ? 0 : ratio.pct,
        detail: `${ratio.done} / ${ratio.total} (${ratio.pct}%)`,
      };
    });
  }

  if (range === 'month') {
    const d = parseDateKey(today);
    const year = d.getFullYear();
    const month = d.getMonth();
    const days = getMonthDateKeys(year, month);
    const buckets: Array<{ label: string; keys: string[] }> = [
      { label: '1-7', keys: days.slice(0, 7) },
      { label: '8-14', keys: days.slice(7, 14) },
      { label: '15-21', keys: days.slice(14, 21) },
      { label: '22-28', keys: days.slice(21, 28) },
      { label: `29-${days.length}`, keys: days.slice(28) },
    ].filter((b) => b.keys.length > 0);

    return buckets.map((b) => {
      const validKeys = b.keys.filter((k) => k <= today);
      if (validKeys.length === 0 || habits.length === 0) {
        return { label: b.label, value: 0, detail: '0%' };
      }
      let done = 0;
      let total = 0;
      for (const k of validKeys) {
        const r = getDayCompletionRatio(habits, k);
        done += r.done;
        total += r.total;
      }
      const pct = total === 0 ? 0 : Math.round((done / total) * 100);
      return {
        label: b.label,
        value: pct,
        detail: `${done} / ${total} (${pct}%)`,
      };
    });
  }

  // Year: last 12 months
  const now = parseDateKey(today);
  const points: ChartPoint[] = [];
  for (let i = 11; i >= 0; i--) {
    const target = new Date(now.getFullYear(), now.getMonth() - i, 1, 12, 0, 0);
    const mKeys = getMonthDateKeys(target.getFullYear(), target.getMonth()).filter(
      (k) => k <= today
    );
    let done = 0;
    let total = 0;
    for (const k of mKeys) {
      for (const h of habits) {
        if (k < h.createdAt) continue;
        total++;
        if (h.completions[k]) done++;
      }
    }
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    points.push({
      label: monthShort[target.getMonth()],
      value: pct,
      detail: `${monthShort[target.getMonth()]} ${target.getFullYear()}: ${pct}%`,
    });
  }
  return points;
}

export function getWeekdayBreakdown(
  habits: Habit[],
  weekdaysFull: string[]
): Array<{ name: string; pct: number; done: number }> {
  const today = getTodayKey();
  const keys = getLastNDaysKeys(today, 42);
  const buckets = Array.from({ length: 7 }, () => ({ done: 0, total: 0 }));

  for (const k of keys) {
    const dow = getWeekdayMonStartFromKey(k);
    for (const h of habits) {
      if (k < h.createdAt) continue;
      if (h.repeatType === 'custom' && !isHabitScheduledOnDate(h, k)) continue;
      buckets[dow].total++;
      if (h.completions[k]) buckets[dow].done++;
    }
  }

  return buckets.map((b, i) => ({
    name: weekdaysFull[i],
    done: b.done,
    pct: b.total === 0 ? 0 : Math.round((b.done / b.total) * 100),
  }));
}

export function getCategoryBreakdown(
  habits: Habit[]
): Array<{ category: HabitCategory; count: number; pct: number }> {
  const map = new Map<HabitCategory, Habit[]>();
  for (const h of habits) {
    const arr = map.get(h.category) ?? [];
    arr.push(h);
    map.set(h.category, arr);
  }
  return Array.from(map.entries())
    .map(([category, list]) => {
      const avg =
        list.reduce((sum, h) => sum + getHabitProgressOverDays(h, 30), 0) /
        Math.max(1, list.length);
      return {
        category,
        count: list.length,
        pct: Math.round(avg),
      };
    })
    .sort((a, b) => b.pct - a.pct);
}

export function hasAnyPerfectDay(habits: Habit[]): boolean {
  if (habits.length === 0) return false;
  const today = getTodayKey();
  const keys = getLastNDaysKeys(today, 60);
  return keys.some((k) => {
    const r = getDayCompletionRatio(habits, k);
    return r.total > 0 && r.done === r.total;
  });
}

export function computeAchievements(
  habits: Habit[],
  titles: Record<string, string>,
  descs: Record<string, string>,
  daysLabel: string
): AchievementDef[] {
  const longest = getOverallLongestStreak(habits);
  const totalDone = getTotalCompletions(habits);
  const perfect = hasAnyPerfectDay(habits) ? 1 : 0;

  return [
    {
      id: 'streak_7',
      titleKey: titles.streak_7,
      descKey: descs.streak_7,
      badgeStyle: 'gold-crown',
      target: 7,
      current: Math.min(7, longest),
      unlocked: longest >= 7,
      unitLabel: daysLabel,
    },
    {
      id: 'streak_14',
      titleKey: titles.streak_14,
      descKey: descs.streak_14,
      badgeStyle: 'violet-star',
      target: 14,
      current: Math.min(14, longest),
      unlocked: longest >= 14,
      unitLabel: daysLabel,
    },
    {
      id: 'streak_28',
      titleKey: titles.streak_28,
      descKey: descs.streak_28,
      badgeStyle: 'blue-flame',
      target: 28,
      current: Math.min(28, longest),
      unlocked: longest >= 28,
      unitLabel: daysLabel,
    },
    {
      id: 'streak_50',
      titleKey: titles.streak_50,
      descKey: descs.streak_50,
      badgeStyle: 'silver-lock',
      target: 50,
      current: Math.min(50, longest),
      unlocked: longest >= 50,
      unitLabel: daysLabel,
    },
    {
      id: 'first_step',
      titleKey: titles.first_step,
      descKey: descs.first_step,
      badgeStyle: 'emerald-leaf',
      target: 1,
      current: Math.min(1, totalDone),
      unlocked: totalDone >= 1,
      unitLabel: 'ta',
    },
    {
      id: 'streak_3',
      titleKey: titles.streak_3,
      descKey: descs.streak_3,
      badgeStyle: 'amber-bolt',
      target: 3,
      current: Math.min(3, longest),
      unlocked: longest >= 3,
      unitLabel: daysLabel,
    },
    {
      id: 'collector_5',
      titleKey: titles.collector_5,
      descKey: descs.collector_5,
      badgeStyle: 'indigo-trophy',
      target: 5,
      current: Math.min(5, habits.length),
      unlocked: habits.length >= 5,
      unitLabel: 'ta',
    },
    {
      id: 'perfect_day',
      titleKey: titles.perfect_day,
      descKey: descs.perfect_day,
      badgeStyle: 'rose-heart',
      target: 1,
      current: perfect,
      unlocked: perfect >= 1,
      unitLabel: daysLabel,
    },
    {
      id: 'total_100',
      titleKey: titles.total_100,
      descKey: descs.total_100,
      badgeStyle: 'teal-spark',
      target: 100,
      current: Math.min(100, totalDone),
      unlocked: totalDone >= 100,
      unitLabel: 'ta',
    },
  ];
}
