import {
  AlertCircle,
  Calendar as CalendarIcon,
  Check,
  Edit3,
  Flame,
  Plus,
  Trash2,
  Trophy,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORY_LABELS, WEEKDAYS_SHORT, type UiStrings } from '../data/i18n';
import { HABIT_CATEGORY_LIST, HABIT_COLORS } from '../data/seed';
import type { Habit, HabitCategory, Language } from '../types/habit';
import { getLastNDaysKeys, getTodayKey, getWeekdayMonStartFromKey } from '../utils/date';
import {
  getCurrentStreak,
  getHabitProgressOverDays,
  getLongestStreak,
  getMissedDaysCount,
  getWeeklyCompletionStats,
  isHabitScheduledOnDate,
} from '../utils/stats';
import { HabitIconBadge } from './HabitIcon';

interface HabitsViewProps {
  habits: Habit[];
  language: Language;
  t: UiStrings;
  searchQuery: string;
  onToggleDate: (habitId: string, dateKey: string) => void;
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habit: Habit) => void;
}

type StatusFilter = 'all' | 'pending' | 'completed';
type SortBy = 'newest' | 'streak' | 'progress' | 'name';

export function HabitsView({
  habits,
  language,
  t,
  searchQuery,
  onToggleDate,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
}: HabitsViewProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | HabitCategory>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortBy, setSortBy] = useState<SortBy>('streak');
  const todayKey = getTodayKey();
  const last7Keys = getLastNDaysKeys(todayKey, 7);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = habits.filter((h) => {
      if (categoryFilter !== 'all' && h.category !== categoryFilter) return false;
      const doneToday = Boolean(h.completions[todayKey]);
      if (statusFilter === 'completed' && !doneToday) return false;
      if (statusFilter === 'pending' && doneToday) return false;
      if (
        q &&
        !h.name.toLowerCase().includes(q) &&
        !h.description.toLowerCase().includes(q) &&
        !CATEGORY_LABELS[language][h.category].toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'progress')
        return getHabitProgressOverDays(b, 30) - getHabitProgressOverDays(a, 30);
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      return getCurrentStreak(b, todayKey) - getCurrentStreak(a, todayKey);
    });
  }, [habits, categoryFilter, statusFilter, sortBy, searchQuery, language, todayKey]);

  const getRepeatText = (habit: Habit) => {
    if (habit.repeatType === 'daily') return t.daily;
    if (habit.repeatType === 'weekly') return t.weeklyDays(habit.weeklyTarget);
    const shortDays = WEEKDAYS_SHORT[language];
    return habit.customDays
      .slice()
      .sort()
      .map((d) => shortDays[d])
      .join(', ');
  };

  return (
    <div className="space-y-5 animate-view-enter">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] sm:text-[26px] font-bold text-slate-900 dark:text-white tracking-tight">
            {t.myHabits}
          </h1>
          <p className="text-[13.5px] text-slate-500 dark:text-indigo-200/70 mt-0.5 tabular-nums">
            {habits.length} {t.kpi.active} · {t.completed}:{' '}
            {habits.filter((h) => h.completions[todayKey]).length}/{habits.length}
          </p>
        </div>

        <button
          onClick={onAddHabit}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] hover:from-[#7A5BFF] hover:to-[#5C53EE] text-white text-[14px] font-semibold shadow-md shadow-indigo-500/25 active:scale-[0.97] transition-all cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4 stroke-[2.8]" />
          <span>{t.newHabit}</span>
        </button>
      </div>

      {/* Filters toolbar */}
      <div className="rounded-3xl bg-white dark:bg-[#191536] p-4 hf-card-shadow border border-white/80 dark:border-white/[0.06] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Status segmented filter */}
          <div className="inline-flex items-center p-1 rounded-xl bg-indigo-50 dark:bg-white/[0.06] gap-1 self-start">
            {(['all', 'pending', 'completed'] as StatusFilter[]).map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === s
                    ? 'bg-white dark:bg-[#2a2359] text-violet-700 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-indigo-200/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {s === 'all' ? t.all : s === 'pending' ? t.pending : t.completed}
              </button>
            ))}
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="hf-sort-habits"
              className="text-[12.5px] font-medium text-slate-500 dark:text-indigo-200/70 whitespace-nowrap"
            >
              {language === 'uz' ? 'Saralash:' : language === 'ru' ? 'Сортировка:' : 'Sort:'}
            </label>
            <select
              id="hf-sort-habits"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="h-9 px-3 rounded-xl bg-indigo-50 dark:bg-white/[0.06] text-[12.5px] font-semibold text-slate-800 dark:text-white border border-transparent focus:border-violet-400 focus:outline-none cursor-pointer"
            >
              <option value="streak" className="dark:bg-[#191536]">
                {language === 'uz' ? 'Ketma-ketlik' : language === 'ru' ? 'По серии' : 'Streak'}
              </option>
              <option value="progress" className="dark:bg-[#191536]">
                Progress %
              </option>
              <option value="name" className="dark:bg-[#191536]">
                {language === 'uz' ? 'Nomi (A-Z)' : language === 'ru' ? 'Название' : 'Name'}
              </option>
              <option value="newest" className="dark:bg-[#191536]">
                {language === 'uz' ? 'Yangi' : language === 'ru' ? 'Новые' : 'Newest'}
              </option>
            </select>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              categoryFilter === 'all'
                ? 'bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white'
                : 'bg-slate-100/80 dark:bg-white/[0.05] text-slate-600 dark:text-indigo-200/75 hover:bg-indigo-100 dark:hover:bg-white/10'
            }`}
          >
            {t.all}
          </button>
          {HABIT_CATEGORY_LIST.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white'
                  : 'bg-slate-100/80 dark:bg-white/[0.05] text-slate-600 dark:text-indigo-200/75 hover:bg-indigo-100 dark:hover:bg-white/10'
              }`}
            >
              {CATEGORY_LABELS[language][cat]}
            </button>
          ))}
        </div>
      </div>

      {/* Habits Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#191536] p-12 text-center hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <p className="text-[16px] font-semibold text-slate-800 dark:text-white">
            {searchQuery || categoryFilter !== 'all' || statusFilter !== 'all'
              ? t.noSearchResults
              : t.noHabitsTitle}
          </p>
          <p className="text-[13px] text-slate-500 dark:text-indigo-200/70 mt-1">
            {t.noHabitsDesc}
          </p>
          <button
            onClick={onAddHabit}
            className="mt-5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white text-[13.5px] font-semibold cursor-pointer hover:shadow-md transition-all"
          >
            + {t.addHabit}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((habit) => {
            const palette = HABIT_COLORS[habit.color] ?? HABIT_COLORS.violet;
            const currentStreak = getCurrentStreak(habit, todayKey);
            const longestStreak = getLongestStreak(habit);
            const missed30 = getMissedDaysCount(habit, 30);
            const weekly = getWeeklyCompletionStats(habit, todayKey);
            const monthlyPct = getHabitProgressOverDays(habit, 30);

            return (
              <div
                key={habit.id}
                className="group rounded-3xl bg-white dark:bg-[#191536] p-5 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col gap-4 transition-all duration-200 hover:-translate-y-0.5 animate-fade-slide-up"
              >
                {/* Top row: Icon, title, metadata, action icons */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <HabitIconBadge icon={habit.icon} color={habit.color} size="lg" />
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-bold text-slate-900 dark:text-white truncate">
                        {habit.name}
                      </h3>
                      <p className="text-[12.5px] text-slate-500 dark:text-indigo-200/70 truncate">
                        {habit.description || CATEGORY_LABELS[language][habit.category]}
                      </p>
                      <div className="flex items-center gap-2 text-[11.5px] text-slate-400 dark:text-indigo-300/60 mt-1">
                        <span>{CATEGORY_LABELS[language][habit.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <CalendarIcon className="w-3 h-3" />
                          {getRepeatText(habit)}
                        </span>
                        {habit.goalLabel && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{habit.goalLabel}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() => onEditHabit(habit)}
                      aria-label={t.editHabit}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-500/15 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDeleteHabit(habit)}
                      aria-label={t.deleteHabit}
                      className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Progress bars & streak stats */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium text-slate-600 dark:text-indigo-200/80">
                      {language === 'uz'
                        ? 'Oylik natija (30 kun)'
                        : language === 'ru'
                          ? 'За 30 дней'
                          : '30-day progress'}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {monthlyPct}% · {weekly.done}/{weekly.target} {t.week.toLowerCase()}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-indigo-100/90 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full w-full rounded-full bg-gradient-to-r ${palette.bar} origin-left transition-transform duration-500`}
                      style={{ transform: `scaleX(${monthlyPct / 100})` }}
                    />
                  </div>
                </div>

                {/* 7-day interactive matrix */}
                <div className="grid grid-cols-7 gap-1.5 pt-1">
                  {last7Keys.map((dateKey) => {
                    const dow = getWeekdayMonStartFromKey(dateKey);
                    const label = WEEKDAYS_SHORT[language][dow];
                    const dayNum = Number(dateKey.slice(8, 10));
                    const isDone = Boolean(habit.completions[dateKey]);
                    const isToday = dateKey === todayKey;
                    const scheduled = isHabitScheduledOnDate(habit, dateKey);
                    const isMissed =
                      !isDone && !isToday && scheduled && habit.repeatType !== 'weekly' && dateKey >= habit.createdAt;

                    return (
                      <button
                        key={dateKey}
                        onClick={() => onToggleDate(habit.id, dateKey)}
                        title={dateKey}
                        className={`flex flex-col items-center justify-center py-2 rounded-xl border transition-all duration-150 cursor-pointer active:scale-90 ${
                          isDone
                            ? 'bg-emerald-500 border-emerald-500 text-white shadow-sm shadow-emerald-500/25'
                            : isToday
                              ? 'bg-violet-50 dark:bg-violet-500/15 border-violet-400 text-violet-700 dark:text-violet-200 hover:bg-violet-100'
                              : isMissed
                                ? 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200/80 dark:border-rose-500/20 text-rose-500 dark:text-rose-300 hover:bg-rose-100/80'
                                : 'bg-slate-50 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-indigo-200/60 hover:bg-indigo-50'
                        }`}
                      >
                        <span className="text-[10px] font-medium opacity-85">{label}</span>
                        <span className="mt-0.5 text-[12px] font-bold tabular-nums leading-none">
                          {isDone ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : dayNum}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Footer mini stats */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-indigo-50 dark:border-white/[0.06] text-[12px]">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                      <Flame className="w-3.5 h-3.5 fill-amber-500/70" />
                      {currentStreak} {t.kpi.days}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-indigo-200/70 tabular-nums">
                      <Trophy className="w-3.5 h-3.5 text-violet-500" />
                      {longestStreak} {t.kpi.days}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-rose-500/90 dark:text-rose-400 tabular-nums font-medium">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {t.missed}: {missed30}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
