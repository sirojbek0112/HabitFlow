import {
  ArrowRight,
  BarChart3,
  Calendar as CalendarIcon,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Crown,
  Edit3,
  FileDown,
  Flame,
  History,
  Loader2,
  MoreVertical,
  Plus,
  Rocket,
  Star,
  Trash2,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { MONTH_NAMES, MONTH_SHORT, WEEKDAYS_SHORT, type UiStrings } from '../data/i18n';
import type { Habit, Language, NavPage } from '../types/habit';
import { getMonthCalendarCells, getTodayKey } from '../utils/date';
import type { PdfReportPeriod } from '../utils/pdfReport';
import {
  computeAchievements,
  getDayCompletionRatio,
  getMonthlyOverallProgress,
  getOverallLongestStreak,
  getOverallProgress30Days,
  getStatsChartData,
  getTodaySummary,
  getWeeklyCompletionStats,
} from '../utils/stats';
import { AreaChart } from './AreaChart';
import { HabitIconBadge } from './HabitIcon';
import {
  AchievementMedal,
  HeroIllustration,
  MiniSparkline,
  MountainIllustration,
} from './Illustrations';

interface DashboardViewProps {
  habits: Habit[];
  allHabitsCount: number;
  userName: string;
  language: Language;
  t: UiStrings;
  searchQuery: string;
  onToggleToday: (habitId: string) => void;
  onAddHabit: () => void;
  onEditHabit: (habit: Habit) => void;
  onDeleteHabit: (habit: Habit) => void;
  onNavigate: (page: NavPage) => void;
  onSelectCalendarDate: (dateKey: string) => void;
  exportingPdf: PdfReportPeriod | null;
  onExportPdf: (period: PdfReportPeriod) => void;
}

export function DashboardView({
  habits,
  allHabitsCount,
  userName,
  language,
  t,
  searchQuery,
  onToggleToday,
  onAddHabit,
  onEditHabit,
  onDeleteHabit,
  onNavigate,
  onSelectCalendarDate,
  exportingPdf,
  onExportPdf,
}: DashboardViewProps) {
  const todayKey = getTodayKey();
  const now = new Date();
  const [calYear, setCalYear] = useState(now.getFullYear());
  const [calMonth, setCalMonth] = useState(now.getMonth());
  const [statsRange, setStatsRange] = useState<'week' | 'month' | 'year'>('month');
  const [menuHabitId, setMenuHabitId] = useState<string | null>(null);
  const [burstHabitId, setBurstHabitId] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuHabitId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const todaySummary = getTodaySummary(habits, todayKey);
  const longestStreak = getOverallLongestStreak(habits);
  const overallProgress = getOverallProgress30Days(habits);

  const calCells = getMonthCalendarCells(calYear, calMonth);
  const monthlySummary = getMonthlyOverallProgress(habits, calYear, calMonth);

  const chartData = getStatsChartData(
    habits,
    statsRange,
    WEEKDAYS_SHORT[language],
    MONTH_SHORT[language]
  );

  const achievements = computeAchievements(
    habits,
    t.achTitles,
    t.achDescs,
    t.kpi.days
  ).slice(0, 4);

  const visibleHabits = searchQuery.trim()
    ? habits.filter(
        (h) =>
          h.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          h.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : habits;

  const handleToggleCheck = (habit: Habit) => {
    const willBeDone = !habit.completions[todayKey];
    onToggleToday(habit.id);
    if (willBeDone) {
      setBurstHabitId(habit.id);
      setTimeout(() => {
        setBurstHabitId((prev) => (prev === habit.id ? null : prev));
      }, 520);
    }
  };

  const prevMonth = () => {
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const getRepeatLabel = (habit: Habit) => {
    if (habit.repeatType === 'daily') return t.daily;
    if (habit.repeatType === 'weekly') return t.weeklyDays(habit.weeklyTarget);
    const shortDays = WEEKDAYS_SHORT[language];
    const picked = habit.customDays
      .slice()
      .sort()
      .map((d) => shortDays[d])
      .join(', ');
    return picked || t.customDays;
  };

  return (
    <div className="space-y-5 animate-view-enter">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl hf-hero-gradient text-white px-6 sm:px-8 py-6 sm:py-7 shadow-lg shadow-indigo-500/20">
        {/* Soft atmospheric light orbs */}
        <div className="pointer-events-none absolute -top-20 -right-12 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-sky-300/20 blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-lg text-center md:text-left">
            <h1 className="text-[24px] sm:text-[30px] lg:text-[32px] font-bold tracking-tight leading-tight text-balance">
              {t.heroGreetingPrefix}, {userName}!{' '}
              <span aria-hidden="true" className="inline-block">
                👋
              </span>
            </h1>
            <p className="mt-2.5 text-[14px] sm:text-[15px] text-indigo-100/90 leading-relaxed max-w-md mx-auto md:mx-0">
              {t.heroSubtitle}
            </p>
            <button
              onClick={onAddHabit}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#4C3AE3] text-[14px] font-semibold shadow-md shadow-indigo-950/15 hover:bg-indigo-50 hover:shadow-lg active:scale-[0.97] transition-all cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-rose-500" />
              <span>{t.heroCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[380px] shrink-0 animate-soft-float">
            <HeroIllustration />
          </div>
        </div>
      </section>

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Total habits */}
        <div className="rounded-2xl bg-white dark:bg-[#191536] p-4.5 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex items-center justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6D4CFF] to-[#5046E5] flex items-center justify-center text-white shadow-md shadow-indigo-500/25 shrink-0">
              <Check className="w-6 h-6 stroke-[2.8]" />
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-medium text-slate-500 dark:text-indigo-200/70 truncate">
                {t.kpi.totalHabits}
              </div>
              <div className="text-[24px] font-bold text-slate-900 dark:text-white leading-tight tabular-nums mt-0.5">
                {allHabitsCount}
              </div>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <MiniSparkline color="emerald" />
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums -mt-1">
              {t.kpi.active}
            </span>
          </div>
        </div>

        {/* KPI 2: Completed today */}
        <div className="rounded-2xl bg-white dark:bg-[#191536] p-4.5 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex items-center justify-between gap-3 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-500/25 shrink-0">
              <CheckSquare className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div className="min-w-0">
              <div className="text-[12.5px] font-medium text-slate-500 dark:text-indigo-200/70 truncate">
                {t.kpi.completedToday}
              </div>
              <div className="text-[24px] font-bold text-slate-900 dark:text-white leading-tight tabular-nums mt-0.5">
                {todaySummary.done} / {todaySummary.total}
              </div>
            </div>
          </div>
          <div className="hidden sm:flex flex-col items-end shrink-0">
            <MiniSparkline color="blue" />
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums -mt-1">
              {todaySummary.pct}%
            </span>
          </div>
        </div>

        {/* KPI 3: Longest streak */}
        <div className="rounded-2xl bg-white dark:bg-[#191536] p-4.5 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white shadow-md shadow-orange-500/25 shrink-0">
            <Flame className="w-6 h-6 fill-white/85" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-medium text-slate-500 dark:text-indigo-200/70 truncate">
              {t.kpi.longestStreak}
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[24px] font-bold text-slate-900 dark:text-white leading-tight tabular-nums">
                {longestStreak} {t.kpi.days}
              </span>
              {longestStreak >= 7 && (
                <Crown className="w-4 h-4 text-violet-500 fill-violet-500 shrink-0" />
              )}
            </div>
          </div>
        </div>

        {/* KPI 4: Overall progress */}
        <div className="rounded-2xl bg-white dark:bg-[#191536] p-4.5 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex items-center gap-3.5 transition-transform duration-200 hover:-translate-y-0.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-400 flex items-center justify-center text-white shadow-md shadow-amber-500/25 shrink-0">
            <Star className="w-6 h-6 fill-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[12.5px] font-medium text-slate-500 dark:text-indigo-200/70 truncate">
              {t.kpi.overallProgress}
            </div>
            <div className="flex items-center gap-3 mt-1">
              <span className="text-[24px] font-bold text-slate-900 dark:text-white leading-none tabular-nums">
                {overallProgress}%
              </span>
              <div className="flex-1 h-2 rounded-full bg-indigo-100 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full w-full rounded-full hf-progress-fill"
                  style={{ transform: `scaleX(${overallProgress / 100})` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Middle 2-Column Bento: My Habits + Calendar */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: My Habits list */}
        <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckSquare className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
              <h2 className="text-[18px] font-bold text-slate-900 dark:text-white truncate">
                {t.myHabits}
              </h2>
            </div>

            <button
              onClick={onAddHabit}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] hover:from-[#7A5BFF] hover:to-[#5C53EE] text-white text-[13px] font-semibold shadow-md shadow-indigo-500/25 active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[2.6]" />
              <span>{t.addHabit}</span>
            </button>
          </div>

          {visibleHabits.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <div className="w-14 h-14 rounded-2xl bg-violet-50 dark:bg-violet-500/15 flex items-center justify-center text-violet-500 mb-3">
                <CheckSquare className="w-7 h-7" />
              </div>
              <p className="text-[15px] font-semibold text-slate-800 dark:text-slate-100">
                {searchQuery ? t.noSearchResults : t.noHabitsTitle}
              </p>
              {!searchQuery && (
                <>
                  <p className="text-[13px] text-slate-500 dark:text-indigo-200/70 mt-1 max-w-xs">
                    {t.noHabitsDesc}
                  </p>
                  <button
                    onClick={onAddHabit}
                    className="mt-4 px-4 py-2 rounded-full bg-violet-600 text-white text-[13px] font-semibold hover:bg-violet-700 transition-colors cursor-pointer"
                  >
                    + {t.addHabit}
                  </button>
                </>
              )}
            </div>
          ) : (
            <div className="divide-y divide-indigo-50 dark:divide-white/[0.06] flex-1">
              {visibleHabits.slice(0, 6).map((habit) => {
                const isDone = Boolean(habit.completions[todayKey]);
                const weekly = getWeeklyCompletionStats(habit, todayKey);
                const isBursting = burstHabitId === habit.id;

                return (
                  <div
                    key={habit.id}
                    className="group py-3.5 first:pt-1.5 last:pb-1 flex items-center justify-between gap-3 sm:gap-4 transition-colors"
                  >
                    {/* Icon & title */}
                    <div className="flex items-center gap-3.5 min-w-0 flex-1">
                      <HabitIconBadge icon={habit.icon} color={habit.color} />
                      <div className="min-w-0">
                        <div
                          className={`text-[14.5px] font-semibold truncate transition-colors ${
                            isDone
                              ? 'text-slate-900 dark:text-white'
                              : 'text-slate-800 dark:text-slate-100'
                          }`}
                        >
                          {habit.name}
                        </div>
                        <div className="text-[12.5px] text-slate-500 dark:text-indigo-200/65 truncate">
                          {habit.description || getRepeatLabel(habit)}
                        </div>
                      </div>
                    </div>

                    {/* Repeat cadence label (desktop) */}
                    <div className="hidden xl:flex items-center gap-1.5 text-[12px] text-slate-500 dark:text-indigo-200/70 whitespace-nowrap shrink-0 w-32">
                      <CalendarIcon className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                      <span className="truncate">{getRepeatLabel(habit)}</span>
                    </div>

                    {/* Progress bar + fraction */}
                    <div className="hidden sm:flex items-center gap-3 w-36 md:w-44 shrink-0">
                      <div className="flex-1 h-2 rounded-full bg-indigo-100/90 dark:bg-white/10 overflow-hidden">
                        <div
                          className="h-full w-full rounded-full hf-progress-fill"
                          style={{ transform: `scaleX(${weekly.pct / 100})` }}
                        />
                      </div>
                      <span className="text-[12.5px] font-semibold text-slate-700 dark:text-slate-200 tabular-nums w-10 text-right">
                        {weekly.done} / {weekly.target}
                      </span>
                    </div>

                    {/* Completion toggle button + menu */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleToggleCheck(habit)}
                        aria-label={isDone ? 'Bajarilgan' : 'Bajarish'}
                        className={`relative w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                          isDone
                            ? 'bg-gradient-to-br from-[#6D4CFF] to-[#5046E5] text-white shadow-md shadow-indigo-500/35'
                            : 'border-2 border-indigo-200 dark:border-indigo-400/40 bg-transparent text-transparent hover:border-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10'
                        } ${isBursting ? 'animate-habit-pop' : 'active:scale-90'}`}
                      >
                        {isBursting && (
                          <span className="pointer-events-none absolute inset-0 rounded-full border-2 border-violet-500 animate-check-burst" />
                        )}
                        <Check className="w-4 h-4 stroke-[3]" />
                      </button>

                      {/* More menu */}
                      <div className="relative" ref={menuHabitId === habit.id ? menuRef : null}>
                        <button
                          onClick={() =>
                            setMenuHabitId((prev) => (prev === habit.id ? null : habit.id))
                          }
                          aria-label="Harakatlar"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {menuHabitId === habit.id && (
                          <div className="absolute right-0 mt-1 w-40 rounded-2xl bg-white dark:bg-[#211b47] border border-indigo-100 dark:border-white/10 shadow-xl py-1.5 z-30 animate-fade-slide-up">
                            <button
                              onClick={() => {
                                setMenuHabitId(null);
                                onEditHabit(habit);
                              }}
                              className="w-full px-3.5 py-2 text-left text-[13px] text-slate-700 dark:text-slate-100 hover:bg-violet-50 dark:hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-violet-500" />
                              {t.editHabit}
                            </button>
                            <button
                              onClick={() => {
                                setMenuHabitId(null);
                                onNavigate('calendar');
                              }}
                              className="w-full px-3.5 py-2 text-left text-[13px] text-slate-700 dark:text-slate-100 hover:bg-violet-50 dark:hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                            >
                              <History className="w-3.5 h-3.5 text-sky-500" />
                              {t.calendar}
                            </button>
                            <button
                              onClick={() => {
                                setMenuHabitId(null);
                                onDeleteHabit(habit);
                              }}
                              className="w-full px-3.5 py-2 text-left text-[13px] text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {t.deleteHabit}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {visibleHabits.length > 6 && (
                <div className="pt-3 text-center">
                  <button
                    onClick={() => onNavigate('habits')}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-violet-600 dark:text-violet-300 hover:text-violet-700 cursor-pointer"
                  >
                    <span>
                      {t.viewAll} ({visibleHabits.length})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Mini Calendar Card */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarIcon className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
              <h2 className="text-[17px] font-bold text-slate-900 dark:text-white truncate">
                {t.calendar}
              </h2>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={prevMonth}
                aria-label="Oldingi oy"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-indigo-200 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 min-w-[100px] text-center">
                {MONTH_NAMES[language][calMonth]} {calYear}
              </span>
              <button
                onClick={nextMonth}
                aria-label="Keyingi oy"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:text-indigo-200 dark:hover:text-white hover:bg-indigo-50 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday headings */}
          <div className="grid grid-cols-7 gap-1 mb-2 text-center">
            {WEEKDAYS_SHORT[language].map((wd) => (
              <div
                key={wd}
                className="text-[11.5px] font-semibold text-slate-400 dark:text-indigo-300/60"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* Month day cells */}
          <div className="grid grid-cols-7 gap-1 flex-1 items-center">
            {calCells.map((cell) => {
              if (!cell.inCurrentMonth) {
                return <div key={cell.dateKey} className="h-8" />;
              }
              const ratio = getDayCompletionRatio(habits, cell.dateKey);
              const isPerfect = !cell.isFuture && ratio.total > 0 && ratio.pct === 100;
              const isPartial = !cell.isFuture && ratio.done > 0 && ratio.pct < 100;

              let btnClass =
                'text-slate-700 dark:text-indigo-100/85 hover:bg-indigo-50 dark:hover:bg-white/10';
              if (cell.isToday) {
                btnClass =
                  'bg-gradient-to-br from-[#6D4CFF] to-[#5046E5] text-white font-bold shadow-md shadow-indigo-500/35';
              } else if (isPerfect) {
                btnClass =
                  'bg-emerald-500 text-white font-semibold shadow-sm hover:bg-emerald-600';
              } else if (isPartial) {
                btnClass =
                  'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/25 dark:text-emerald-300 font-semibold hover:bg-emerald-200 dark:hover:bg-emerald-500/35';
              }

              return (
                <button
                  key={cell.dateKey}
                  onClick={() => onSelectCalendarDate(cell.dateKey)}
                  title={`${cell.day}: ${ratio.done}/${ratio.total} (${ratio.pct}%)`}
                  className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-[12.5px] tabular-nums transition-all duration-150 cursor-pointer active:scale-90 ${btnClass}`}
                >
                  {isPerfect && !cell.isToday ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    cell.day
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom monthly summary strip */}
          <button
            onClick={() => onNavigate('calendar')}
            className="mt-4 w-full rounded-2xl bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-500/15 dark:to-violet-500/15 p-3.5 flex items-center gap-3 text-left hover:from-indigo-100/90 hover:to-violet-100/90 dark:hover:from-indigo-500/25 dark:hover:to-violet-500/25 transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#231d49] flex items-center justify-center text-violet-600 dark:text-violet-300 shadow-sm shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                {t.thisMonthSummary(monthlySummary.completedDays, monthlySummary.pct)}
              </div>
              <div className="mt-1.5 h-1.5 w-full rounded-full bg-indigo-200/70 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full w-full rounded-full hf-progress-fill"
                  style={{ transform: `scaleX(${monthlySummary.pct / 100})` }}
                />
              </div>
            </div>
            <Trophy className="w-7 h-7 text-amber-400 fill-amber-300 shrink-0" />
          </button>
        </div>
      </section>

      {/* Bottom 3-Column Row: Statistics + Achievements + Motivational Card */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 items-stretch">
        {/* Statistics chart card */}
        <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2 min-w-0">
              <BarChart3 className="w-5 h-5 text-violet-600 dark:text-violet-400 shrink-0" />
              <h2 className="text-[17px] font-bold text-slate-900 dark:text-white truncate">
                {t.stats}
              </h2>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <div className="inline-flex items-center p-1 rounded-full bg-indigo-50 dark:bg-white/[0.06] gap-0.5 shrink-0">
                {(['week', 'month', 'year'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setStatsRange(r)}
                    className={`px-3 py-1 rounded-full text-[11.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                      statsRange === r
                        ? 'bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white shadow-sm'
                        : 'text-slate-500 dark:text-indigo-200/70 hover:text-slate-800 dark:hover:text-white'
                    }`}
                  >
                    {r === 'week' ? t.week : r === 'month' ? t.month : t.year}
                  </button>
                ))}
              </div>
              <button
                onClick={() => onExportPdf(statsRange === 'week' ? 'week' : 'month')}
                disabled={exportingPdf !== null}
                title={statsRange === 'week' ? t.weeklyPdf : t.monthlyPdf}
                aria-label={statsRange === 'week' ? t.weeklyPdf : t.monthlyPdf}
                className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-white/[0.06] text-violet-600 dark:text-violet-300 hover:bg-violet-100 dark:hover:bg-violet-500/20 flex items-center justify-center transition-colors disabled:opacity-60 cursor-pointer shrink-0"
              >
                {exportingPdf !== null ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <FileDown className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <AreaChart data={chartData} height={158} compact />
          </div>
        </div>

        {/* Achievements card */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2 min-w-0">
              <Trophy className="w-5 h-5 text-amber-500 fill-amber-400/70 shrink-0" />
              <h2 className="text-[17px] font-bold text-slate-900 dark:text-white truncate">
                {t.achievements}
              </h2>
            </div>
            <button
              onClick={() => onNavigate('achievements')}
              className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-violet-600 dark:text-violet-300 hover:text-violet-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.viewAll}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 my-auto">
            {achievements.map((ach) => (
              <button
                key={ach.id}
                onClick={() => onNavigate('achievements')}
                className="flex flex-col items-center text-center gap-2 group cursor-pointer"
              >
                <AchievementMedal
                  style={ach.badgeStyle}
                  unlocked={ach.unlocked}
                  size="sm"
                />
                <div className="leading-tight">
                  <div className="text-[11.5px] font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                    {t.streakDays(ach.target)}
                  </div>
                  <div className="text-[10.5px] text-slate-400 dark:text-indigo-200/60">
                    {t.streakLabel}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Motivational gradient banner */}
        <div className="md:col-span-2 lg:col-span-3 relative overflow-hidden rounded-3xl hf-hero-gradient text-white p-5 sm:p-6 shadow-lg shadow-indigo-500/20 flex flex-col justify-between min-h-[196px]">
          <div className="relative z-10 max-w-[78%]">
            <h3 className="text-[16px] font-bold leading-snug text-balance">
              {t.motivationTitle}
            </h3>
            <p className="mt-2 text-[12.5px] text-indigo-100/90 leading-relaxed">
              {t.motivationSubtitle}
            </p>
          </div>

          <div className="relative z-10 mt-5">
            <button
              onClick={() => onNavigate('stats')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#4C3AE3] text-[13px] font-semibold shadow hover:bg-indigo-50 active:scale-95 transition-all cursor-pointer"
            >
              <span>{t.motivationBtn}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right mountain illustration */}
          <div className="pointer-events-none absolute -bottom-1 -right-2 w-36 h-32 opacity-95">
            <MountainIllustration />
          </div>
        </div>
      </section>
    </div>
  );
}
