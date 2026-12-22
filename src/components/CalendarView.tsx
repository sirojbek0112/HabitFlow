import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Flame,
  NotebookPen,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { MONTH_NAMES, WEEKDAYS_SHORT, type UiStrings } from '../data/i18n';
import type { Habit, Language } from '../types/habit';
import {
  formatReadableDate,
  getLastNDaysKeys,
  getMonthCalendarCells,
  getTodayKey,
  parseDateKey,
} from '../utils/date';
import {
  getDayCompletionRatio,
  getMonthlyOverallProgress,
  isHabitScheduledOnDate,
} from '../utils/stats';
import { HabitIconBadge } from './HabitIcon';

interface CalendarViewProps {
  habits: Habit[];
  language: Language;
  t: UiStrings;
  initialSelectedDate: string;
  dailyNotes: Record<string, string>;
  onSaveNote: (dateKey: string, text: string) => void;
  onToggleDate: (habitId: string, dateKey: string) => void;
}

export function CalendarView({
  habits,
  language,
  t,
  initialSelectedDate,
  dailyNotes,
  onSaveNote,
  onToggleDate,
}: CalendarViewProps) {
  const initialDate = parseDateKey(initialSelectedDate || getTodayKey());
  const [year, setYear] = useState(initialDate.getFullYear());
  const [month, setMonth] = useState(initialDate.getMonth());
  const [selectedDate, setSelectedDate] = useState(initialSelectedDate || getTodayKey());
  const [habitFilter, setHabitFilter] = useState<'all' | string>('all');
  const [noteDraft, setNoteDraft] = useState(dailyNotes[selectedDate] ?? '');

  useEffect(() => {
    setNoteDraft(dailyNotes[selectedDate] ?? '');
  }, [selectedDate, dailyNotes]);

  useEffect(() => {
    if (initialSelectedDate) {
      const d = parseDateKey(initialSelectedDate);
      setYear(d.getFullYear());
      setMonth(d.getMonth());
      setSelectedDate(initialSelectedDate);
    }
  }, [initialSelectedDate]);

  const todayKey = getTodayKey();
  const filteredHabits =
    habitFilter === 'all' ? habits : habits.filter((h) => h.id === habitFilter);

  const cells = getMonthCalendarCells(year, month);
  const monthlySummary = getMonthlyOverallProgress(filteredHabits, year, month);

  // 12-week (84 days) progress heatmap
  const heatmapDays = getLastNDaysKeys(todayKey, 84);
  const heatmapWeeks: string[][] = [];
  for (let i = 0; i < heatmapDays.length; i += 7) {
    heatmapWeeks.push(heatmapDays.slice(i, i + 7));
  }

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const jumpToday = () => {
    const d = new Date();
    setYear(d.getFullYear());
    setMonth(d.getMonth());
    setSelectedDate(todayKey);
  };

  const selectedRatio = getDayCompletionRatio(filteredHabits, selectedDate);

  return (
    <div className="space-y-5 animate-view-enter">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] sm:text-[26px] font-bold text-slate-900 dark:text-white tracking-tight">
            {t.calendar}
          </h1>
          <p className="text-[13.5px] text-slate-500 dark:text-indigo-200/70 mt-0.5">
            {t.thisMonthSummary(monthlySummary.completedDays, monthlySummary.pct)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={habitFilter}
            onChange={(e) => setHabitFilter(e.target.value)}
            aria-label="Odat bo'yicha filtr"
            className="h-10 px-3.5 rounded-full bg-white dark:bg-[#191536] border border-indigo-100 dark:border-white/[0.08] text-[13px] font-semibold text-slate-800 dark:text-white hf-card-shadow focus:outline-none focus:ring-2 focus:ring-violet-500/40 cursor-pointer"
          >
            <option value="all" className="dark:bg-[#191536]">
              {t.all} ({habits.length})
            </option>
            {habits.map((h) => (
              <option key={h.id} value={h.id} className="dark:bg-[#191536]">
                {h.name}
              </option>
            ))}
          </select>

          <button
            onClick={jumpToday}
            className="h-10 px-4 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white text-[13px] font-semibold shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-95 transition-all cursor-pointer"
          >
            {language === 'uz' ? 'Bugun' : language === 'ru' ? 'Сегодня' : 'Today'}
          </button>
        </div>
      </div>

      {/* Main split: Large calendar + Day detail inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Large Month Grid */}
        <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <CalendarIcon className="w-5 h-5 text-violet-600 dark:text-violet-400" />
              <h2 className="text-[18px] font-bold text-slate-900 dark:text-white">
                {MONTH_NAMES[language][month]} {year}
              </h2>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={prevMonth}
                aria-label="Oldingi oy"
                className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-white/[0.06] flex items-center justify-center text-slate-600 dark:text-indigo-200 hover:bg-violet-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={nextMonth}
                aria-label="Keyingi oy"
                className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-white/[0.06] flex items-center justify-center text-slate-600 dark:text-indigo-200 hover:bg-violet-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 mb-2 text-center">
            {WEEKDAYS_SHORT[language].map((wd) => (
              <div
                key={wd}
                className="text-[12px] font-semibold text-slate-400 dark:text-indigo-300/60"
              >
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {cells.map((cell) => {
              if (!cell.inCurrentMonth) {
                return <div key={cell.dateKey} className="min-h-[58px] sm:min-h-[68px]" />;
              }
              const ratio = getDayCompletionRatio(filteredHabits, cell.dateKey);
              const isSelected = cell.dateKey === selectedDate;
              const isPerfect = !cell.isFuture && ratio.total > 0 && ratio.pct === 100;
              const isPartial = !cell.isFuture && ratio.done > 0 && ratio.pct < 100;
              const isMissed =
                !cell.isFuture && !cell.isToday && ratio.total > 0 && ratio.done === 0;

              let bgStyle =
                'bg-slate-50/80 dark:bg-white/[0.03] text-slate-700 dark:text-indigo-100/80 hover:bg-indigo-50 dark:hover:bg-white/[0.07]';
              if (isPerfect) {
                bgStyle =
                  'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-500/30';
              } else if (isPartial) {
                bgStyle =
                  'bg-violet-50 dark:bg-violet-500/15 text-violet-800 dark:text-violet-200 hover:bg-violet-100 dark:hover:bg-violet-500/25';
              } else if (isMissed) {
                bgStyle =
                  'bg-rose-50/60 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-100/70';
              }

              return (
                <button
                  key={cell.dateKey}
                  onClick={() => setSelectedDate(cell.dateKey)}
                  className={`min-h-[58px] sm:min-h-[68px] p-2 rounded-2xl border flex flex-col items-center justify-between transition-all duration-150 cursor-pointer active:scale-95 ${bgStyle} ${
                    isSelected
                      ? 'border-violet-600 ring-2 ring-violet-500/30 shadow-sm'
                      : cell.isToday
                        ? 'border-indigo-400 dark:border-violet-400/70'
                        : 'border-transparent'
                  }`}
                >
                  <span
                    className={`text-[13px] font-bold tabular-nums leading-none ${
                      cell.isToday
                        ? 'w-6 h-6 rounded-full bg-gradient-to-br from-[#6D4CFF] to-[#5046E5] text-white flex items-center justify-center'
                        : ''
                    }`}
                  >
                    {cell.day}
                  </span>

                  {!cell.isFuture && ratio.total > 0 && (
                    <div className="w-full space-y-1">
                      <div className="h-1.5 w-full rounded-full bg-black/5 dark:bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full origin-left ${
                            isPerfect
                              ? 'bg-emerald-500'
                              : isPartial
                                ? 'bg-violet-500'
                                : 'bg-rose-300 dark:bg-rose-500/60'
                          }`}
                          style={{ width: `${ratio.pct}%` }}
                        />
                      </div>
                      <div className="text-[10px] font-semibold tabular-nums text-center opacity-80">
                        {ratio.done}/{ratio.total}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 pt-3 border-t border-indigo-50 dark:border-white/[0.06] flex flex-wrap items-center gap-4 text-[12px] text-slate-500 dark:text-indigo-200/70">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500" />
              100% {t.completed}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-violet-500" />
              {language === 'uz' ? 'Qisman' : language === 'ru' ? 'Частично' : 'Partial'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-300 dark:bg-rose-500/60" />
              {t.missed}
            </span>
          </div>
        </div>

        {/* Right: Selected day habits & note */}
        <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] flex flex-col">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-indigo-50 dark:border-white/[0.06]">
            <div>
              <h3 className="text-[16px] font-bold text-slate-900 dark:text-white">
                {formatReadableDate(selectedDate, MONTH_NAMES[language])}
              </h3>
              <p className="text-[12.5px] text-slate-500 dark:text-indigo-200/70 tabular-nums mt-0.5">
                {selectedRatio.done} / {selectedRatio.total} ({selectedRatio.pct}%)
              </p>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-violet-500/15 flex items-center justify-center text-violet-600 dark:text-violet-300 font-bold text-[14px] tabular-nums">
              {selectedRatio.pct}%
            </div>
          </div>

          <div className="flex-1 py-4 space-y-2.5 overflow-y-auto max-h-[340px]">
            {filteredHabits.map((habit) => {
              const isDone = Boolean(habit.completions[selectedDate]);
              const scheduled = isHabitScheduledOnDate(habit, selectedDate);
              return (
                <button
                  key={habit.id}
                  onClick={() => onToggleDate(habit.id, selectedDate)}
                  className={`w-full p-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition-all cursor-pointer active:scale-[0.99] ${
                    isDone
                      ? 'bg-emerald-50/70 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-slate-50/80 dark:bg-white/[0.03] border-transparent hover:border-indigo-200 dark:hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <HabitIconBadge icon={habit.icon} color={habit.color} size="sm" />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate">
                        {habit.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-indigo-200/60">
                        {isDone
                          ? t.completed
                          : scheduled
                            ? t.pending
                            : language === 'uz'
                              ? 'Rejadan tashqari'
                              : 'Optional'}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all ${
                      isDone
                        ? 'bg-emerald-500 text-white'
                        : 'border-2 border-indigo-200 dark:border-indigo-400/40 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Daily note */}
          <div className="pt-4 border-t border-indigo-50 dark:border-white/[0.06] space-y-2">
            <label
              htmlFor="hf-day-note"
              className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-700 dark:text-indigo-200"
            >
              <NotebookPen className="w-4 h-4 text-violet-500" />
              {language === 'uz'
                ? 'Kunlik izoh'
                : language === 'ru'
                  ? 'Заметка дня'
                  : 'Daily note'}
            </label>
            <textarea
              id="hf-day-note"
              rows={2}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              onBlur={() => onSaveNote(selectedDate, noteDraft)}
              placeholder={
                language === 'uz'
                  ? 'Bugungi natijangiz haqida qisqa izoh...'
                  : language === 'ru'
                    ? 'Короткая заметка о дне...'
                    : 'Short reflection for this day...'
              }
              className="w-full p-3 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.05] text-[13px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-indigo-300/40 border border-transparent focus:border-violet-400 focus:outline-none resize-none"
            />
          </div>
        </div>
      </div>

      {/* 12-week Consistency Heatmap */}
      <div className="rounded-3xl bg-white dark:bg-[#191536] p-5 sm:p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500 fill-orange-400/70" />
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
              {language === 'uz'
                ? 'Oylik progress xaritasi (so‘nggi 12 hafta)'
                : language === 'ru'
                  ? 'Карта прогресса (последние 12 недель)'
                  : 'Progress heatmap (last 12 weeks)'}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-indigo-200/70">
            <span>0%</span>
            <span className="w-3.5 h-3.5 rounded bg-indigo-100/70 dark:bg-white/[0.07]" />
            <span className="w-3.5 h-3.5 rounded bg-violet-300 dark:bg-violet-500/40" />
            <span className="w-3.5 h-3.5 rounded bg-violet-500 dark:bg-violet-500/75" />
            <span className="w-3.5 h-3.5 rounded bg-emerald-500" />
            <span>100%</span>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="grid grid-cols-12 gap-2 min-w-[540px]">
            {heatmapWeeks.map((week, wIdx) => (
              <div key={wIdx} className="grid grid-rows-7 gap-2">
                {week.map((dKey) => {
                  const ratio = getDayCompletionRatio(filteredHabits, dKey);
                  let cellClass = 'bg-indigo-100/70 dark:bg-white/[0.06]';
                  if (ratio.pct === 100 && ratio.total > 0) cellClass = 'bg-emerald-500';
                  else if (ratio.pct >= 66) cellClass = 'bg-violet-500 dark:bg-violet-500/80';
                  else if (ratio.pct >= 33) cellClass = 'bg-violet-300 dark:bg-violet-500/45';
                  else if (ratio.pct > 0) cellClass = 'bg-indigo-200 dark:bg-indigo-400/30';

                  return (
                    <button
                      key={dKey}
                      onClick={() => {
                        setSelectedDate(dKey);
                        const d = parseDateKey(dKey);
                        setYear(d.getFullYear());
                        setMonth(d.getMonth());
                      }}
                      title={`${dKey}: ${ratio.done}/${ratio.total} (${ratio.pct}%)`}
                      className={`h-6 w-full rounded-md transition-transform hover:scale-110 cursor-pointer ${cellClass} ${
                        dKey === selectedDate ? 'ring-2 ring-offset-1 ring-violet-600' : ''
                      }`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
