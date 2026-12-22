import { BarChart3, CalendarCheck, FileDown, Flame, Layers, Loader2, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import {
  CATEGORY_LABELS,
  MONTH_SHORT,
  WEEKDAYS_FULL,
  WEEKDAYS_SHORT,
  type UiStrings,
} from '../data/i18n';
import { HABIT_COLORS } from '../data/seed';
import type { Habit, Language } from '../types/habit';
import type { PdfReportPeriod } from '../utils/pdfReport';
import {
  getCategoryBreakdown,
  getHabitProgressOverDays,
  getOverallLongestStreak,
  getOverallProgress30Days,
  getStatsChartData,
  getTotalCompletions,
  getWeekdayBreakdown,
} from '../utils/stats';
import { AreaChart } from './AreaChart';
import { HabitIconBadge } from './HabitIcon';

interface StatsViewProps {
  habits: Habit[];
  language: Language;
  t: UiStrings;
  exportingPdf: PdfReportPeriod | null;
  onExportPdf: (period: PdfReportPeriod) => void;
}

export function StatsView({ habits, language, t, exportingPdf, onExportPdf }: StatsViewProps) {
  const [range, setRange] = useState<'week' | 'month' | 'year'>('month');

  const chartData = getStatsChartData(
    habits,
    range,
    WEEKDAYS_SHORT[language],
    MONTH_SHORT[language]
  );
  const totalDone = getTotalCompletions(habits);
  const avg30 = getOverallProgress30Days(habits);
  const longestStreak = getOverallLongestStreak(habits);
  const weekdays = getWeekdayBreakdown(habits, WEEKDAYS_FULL[language]);
  const bestDay = weekdays.reduce(
    (best, cur) => (cur.pct > best.pct ? cur : best),
    weekdays[0] ?? { name: '-', pct: 0, done: 0 }
  );
  const categories = getCategoryBreakdown(habits);
  const sortedHabits = habits
    .map((h) => ({ habit: h, pct: getHabitProgressOverDays(h, 30) }))
    .sort((a, b) => b.pct - a.pct);

  return (
    <div className="space-y-5 animate-view-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] sm:text-[26px] font-bold text-slate-900 dark:text-white tracking-tight">
            {t.stats}
          </h1>
          <p className="text-[13.5px] text-slate-500 dark:text-indigo-200/70 mt-0.5">
            {language === 'uz'
              ? 'Haftalik va oylik natijalaringiz tahlili'
              : language === 'ru'
                ? 'Аналитика ваших привычек за неделю и месяц'
                : 'Weekly, monthly, and yearly habit performance'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
          {/* Weekly & Monthly PDF export controls */}
          <button
            onClick={() => onExportPdf('week')}
            disabled={exportingPdf !== null}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white dark:bg-[#191536] border border-indigo-100 dark:border-white/[0.08] text-[12.5px] font-semibold text-violet-700 dark:text-violet-300 hf-card-shadow hover:bg-violet-50 dark:hover:bg-violet-500/15 active:scale-95 transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {exportingPdf === 'week' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>{t.weeklyPdf}</span>
          </button>

          <button
            onClick={() => onExportPdf('month')}
            disabled={exportingPdf !== null}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-[12.5px] font-semibold text-white shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-95 transition-all disabled:opacity-60 cursor-pointer whitespace-nowrap"
          >
            {exportingPdf === 'month' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FileDown className="w-3.5 h-3.5" />
            )}
            <span>{t.monthlyPdf}</span>
          </button>

          <div className="inline-flex items-center p-1 rounded-full bg-white dark:bg-[#191536] hf-card-shadow border border-indigo-100/80 dark:border-white/[0.06]">
            {(['week', 'month', 'year'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`px-3.5 py-1 rounded-full text-[12.5px] font-semibold transition-all cursor-pointer ${
                  range === r
                    ? 'bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white shadow-sm'
                    : 'text-slate-600 dark:text-indigo-200/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {r === 'week' ? t.week : r === 'month' ? t.month : t.year}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Summary 4 KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#191536] p-5 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-slate-500 dark:text-indigo-200/70 text-[12.5px] font-medium">
            <span>
              {language === 'uz'
                ? 'Jami bajarishlar'
                : language === 'ru'
                  ? 'Всего выполнений'
                  : 'Total completions'}
            </span>
            <CalendarCheck className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-[28px] font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {totalDone}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#191536] p-5 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-slate-500 dark:text-indigo-200/70 text-[12.5px] font-medium">
            <span>
              {language === 'uz'
                ? "O'rtacha bajarilish"
                : language === 'ru'
                  ? 'Средний процент'
                  : 'Average rate'}
            </span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-[28px] font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {avg30}%
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#191536] p-5 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-slate-500 dark:text-indigo-200/70 text-[12.5px] font-medium">
            <span>{t.kpi.longestStreak}</span>
            <Flame className="w-4 h-4 text-orange-500" />
          </div>
          <div className="text-[28px] font-bold text-slate-900 dark:text-white mt-2 tabular-nums">
            {longestStreak} {t.kpi.days}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#191536] p-5 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between text-slate-500 dark:text-indigo-200/70 text-[12.5px] font-medium">
            <span>
              {language === 'uz'
                ? 'Eng faol kun'
                : language === 'ru'
                  ? 'Лучший день'
                  : 'Most consistent day'}
            </span>
            <Layers className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-[24px] font-bold text-slate-900 dark:text-white mt-2 truncate">
            {bestDay.name}
          </div>
        </div>
      </div>

      {/* Main Trend Area Chart */}
      <div className="rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
        <div className="flex items-center gap-2 mb-4">
          <BarChart3 className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h2 className="text-[18px] font-bold text-slate-900 dark:text-white">
            {language === 'uz'
              ? "O'sish dinamikasi"
              : language === 'ru'
                ? 'Динамика прогресса'
                : 'Completion trend'}
          </h2>
        </div>
        <AreaChart data={chartData} height={240} />
      </div>

      {/* Split breakdown: Per-habit & Per-weekday */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Per habit ranking */}
        <div className="rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white mb-4">
            {language === 'uz'
              ? 'Odatlar kesimida (30 kun)'
              : language === 'ru'
                ? 'По привычкам (30 дней)'
                : 'By habit (30 days)'}
          </h2>
          <div className="space-y-4">
            {sortedHabits.map(({ habit, pct }) => {
              const palette = HABIT_COLORS[habit.color] ?? HABIT_COLORS.violet;
              return (
                <div key={habit.id} className="flex items-center gap-3">
                  <HabitIconBadge icon={habit.icon} color={habit.color} size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-[13px] mb-1">
                      <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {habit.name}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {pct}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-indigo-100 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full w-full rounded-full bg-gradient-to-r ${palette.bar} origin-left transition-transform duration-500`}
                        style={{ transform: `scaleX(${pct / 100})` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
            {sortedHabits.length === 0 && (
              <p className="text-[13px] text-slate-500 dark:text-indigo-200/70">
                {t.noHabitsDesc}
              </p>
            )}
          </div>
        </div>

        {/* Weekday & Category bars */}
        <div className="rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col justify-between gap-6">
          <div>
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-white mb-4">
              {language === 'uz'
                ? 'Hafta kunlari faolligi'
                : language === 'ru'
                  ? 'Активность по дням недели'
                  : 'Weekday consistency'}
            </h2>
            <div className="grid grid-cols-7 gap-2 items-end h-36 pt-2">
              {weekdays.map((wd) => (
                <div key={wd.name} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[10.5px] font-semibold text-slate-500 dark:text-indigo-200/70 tabular-nums">
                    {wd.pct}%
                  </span>
                  <div className="w-full max-w-[34px] h-24 rounded-xl bg-indigo-50 dark:bg-white/[0.06] flex items-end overflow-hidden">
                    <div
                      className="w-full rounded-xl bg-gradient-to-t from-[#5046E5] to-[#8B5CF6] transition-all duration-500"
                      style={{ height: `${Math.max(4, wd.pct)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-700 dark:text-indigo-100">
                    {wd.name.slice(0, 2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-indigo-50 dark:border-white/[0.06]">
            <h3 className="text-[14.5px] font-bold text-slate-900 dark:text-white mb-3">
              {language === 'uz'
                ? "Kategoriyalar bo'yicha"
                : language === 'ru'
                  ? 'По категориям'
                  : 'By category'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {categories.map((c) => (
                <div
                  key={c.category}
                  className="p-3 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.04]"
                >
                  <div className="text-[11.5px] text-slate-500 dark:text-indigo-200/70 truncate">
                    {CATEGORY_LABELS[language][c.category]}
                  </div>
                  <div className="text-[18px] font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {c.pct}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
