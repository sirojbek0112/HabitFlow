import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CATEGORY_LABELS, COLOR_LABELS, WEEKDAYS_SHORT, type UiStrings } from '../data/i18n';
import {
  HABIT_CATEGORY_LIST,
  HABIT_COLOR_LIST,
  HABIT_COLORS,
  HABIT_ICON_LIST,
} from '../data/seed';
import type {
  Habit,
  HabitCategory,
  HabitColor,
  HabitIconId,
  Language,
  RepeatType,
} from '../types/habit';
import { getTodayKey } from '../utils/date';
import { renderHabitGlyph } from './HabitIcon';

interface HabitModalProps {
  open: boolean;
  editingHabit: Habit | null;
  language: Language;
  t: UiStrings;
  onClose: () => void;
  onSave: (habit: Habit, isNew: boolean) => void;
}

export function HabitModal({
  open,
  editingHabit,
  language,
  t,
  onClose,
  onSave,
}: HabitModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [goalLabel, setGoalLabel] = useState('');
  const [category, setCategory] = useState<HabitCategory>('health');
  const [color, setColor] = useState<HabitColor>('violet');
  const [icon, setIcon] = useState<HabitIconId>('droplets');
  const [repeatType, setRepeatType] = useState<RepeatType>('daily');
  const [weeklyTarget, setWeeklyTarget] = useState(5);
  const [customDays, setCustomDays] = useState<number[]>([0, 1, 2, 3, 4]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setDescription(editingHabit.description);
      setGoalLabel(editingHabit.goalLabel ?? '');
      setCategory(editingHabit.category);
      setColor(editingHabit.color);
      setIcon(editingHabit.icon);
      setRepeatType(editingHabit.repeatType);
      setWeeklyTarget(editingHabit.weeklyTarget);
      setCustomDays(editingHabit.customDays.length ? editingHabit.customDays : [0, 1, 2, 3, 4]);
    } else {
      setName('');
      setDescription('');
      setGoalLabel('');
      setCategory('health');
      setColor('violet');
      setIcon('target');
      setRepeatType('daily');
      setWeeklyTarget(5);
      setCustomDays([0, 1, 2, 3, 4]);
    }
    setError('');
  }, [open, editingHabit]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggleDay = (d: number) => {
    setCustomDays((prev) =>
      prev.includes(d)
        ? prev.length > 1
          ? prev.filter((x) => x !== d)
          : prev
        : [...prev, d].sort()
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(
        language === 'uz'
          ? 'Iltimos, odat nomini kiriting.'
          : language === 'ru'
            ? 'Пожалуйста, введите название привычки.'
            : 'Please enter a habit name.'
      );
      return;
    }

    const habit: Habit = editingHabit
      ? {
          ...editingHabit,
          name: trimmed,
          description: description.trim(),
          goalLabel: goalLabel.trim() || undefined,
          category,
          color,
          icon,
          repeatType,
          weeklyTarget,
          customDays: repeatType === 'custom' ? customDays : [0, 1, 2, 3, 4, 5, 6],
        }
      : {
          id: `h-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: trimmed,
          description: description.trim(),
          goalLabel: goalLabel.trim() || undefined,
          category,
          color,
          icon,
          repeatType,
          weeklyTarget,
          customDays: repeatType === 'custom' ? customDays : [0, 1, 2, 3, 4, 5, 6],
          createdAt: getTodayKey(),
          isSample: false,
          completions: {},
        };

    onSave(habit, !editingHabit);
    onClose();
  };

  const selectedPalette = HABIT_COLORS[color];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hf-habit-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#191536] border border-indigo-100 dark:border-white/10 shadow-2xl animate-modal-in">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-white/95 dark:bg-[#191536]/95 backdrop-blur-md border-b border-indigo-50 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl ${selectedPalette.softBg} ${selectedPalette.darkSoftBg} ${selectedPalette.text} ${selectedPalette.darkText} flex items-center justify-center`}
            >
              {renderHabitGlyph(icon, 'w-5 h-5')}
            </div>
            <h2
              id="hf-habit-modal-title"
              className="text-[18px] font-bold text-slate-900 dark:text-white"
            >
              {editingHabit ? t.editHabit : t.newHabit}
            </h2>
          </div>

          <button
            onClick={onClose}
            aria-label="Yopish"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label
              htmlFor="hf-habit-name"
              className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100 mb-1.5"
            >
              {language === 'uz'
                ? 'Odat nomi'
                : language === 'ru'
                  ? 'Название привычки'
                  : 'Habit name'}
              <span className="text-rose-500 ml-0.5">*</span>
            </label>
            <input
              id="hf-habit-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                language === 'uz'
                  ? "Masalan: Ingliz tili o'rganish"
                  : language === 'ru'
                    ? 'Например: Учить английский'
                    : 'e.g. Learn English'
              }
              autoFocus
              className="w-full h-11 px-4 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.06] border border-indigo-100 dark:border-white/[0.08] text-[14px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-indigo-300/45 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400"
            />
            {error && <p className="mt-1.5 text-[12px] font-medium text-rose-500">{error}</p>}
          </div>

          {/* Description & optional goal */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2">
              <label
                htmlFor="hf-habit-desc"
                className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100 mb-1.5"
              >
                {language === 'uz' ? 'Tavsifi' : language === 'ru' ? 'Описание' : 'Description'}
              </label>
              <input
                id="hf-habit-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  language === 'uz'
                    ? 'Masalan: Kuniga 20 ta yangi so‘z'
                    : language === 'ru'
                      ? 'Например: 20 новых слов в день'
                      : 'e.g. 20 new words a day'
                }
                className="w-full h-11 px-4 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.06] border border-indigo-100 dark:border-white/[0.08] text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-indigo-300/45 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400"
              />
            </div>
            <div>
              <label
                htmlFor="hf-habit-goal"
                className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100 mb-1.5"
              >
                {language === 'uz' ? 'Maqsad' : language === 'ru' ? 'Цель' : 'Goal'}
              </label>
              <input
                id="hf-habit-goal"
                type="text"
                value={goalLabel}
                onChange={(e) => setGoalLabel(e.target.value)}
                placeholder={language === 'uz' ? '30 daqiqa' : '30 min'}
                className="w-full h-11 px-4 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.06] border border-indigo-100 dark:border-white/[0.08] text-[13.5px] text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-indigo-300/45 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400"
              />
            </div>
          </div>

          {/* Category */}
          <div>
            <span className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100 mb-2">
              {language === 'uz' ? 'Kategoriya' : language === 'ru' ? 'Категория' : 'Category'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {HABIT_CATEGORY_LIST.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-3 rounded-xl text-[12.5px] font-semibold border transition-all cursor-pointer ${
                    category === cat
                      ? 'bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] border-transparent text-white shadow-sm'
                      : 'bg-indigo-50/50 dark:bg-white/[0.04] border-indigo-100/80 dark:border-white/[0.06] text-slate-700 dark:text-indigo-100 hover:border-violet-300'
                  }`}
                >
                  {CATEGORY_LABELS[language][cat]}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <span className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100 mb-2">
              {language === 'uz' ? 'Rang' : language === 'ru' ? 'Цвет' : 'Color'} —{' '}
              <span className="text-slate-500 dark:text-indigo-200/70 font-medium">
                {COLOR_LABELS[language][color]}
              </span>
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              {HABIT_COLOR_LIST.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  aria-label={COLOR_LABELS[language][c]}
                  className={`w-9 h-9 rounded-full transition-transform cursor-pointer ${
                    color === c
                      ? 'scale-110 ring-3 ring-offset-2 ring-violet-500 dark:ring-offset-[#191536]'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: HABIT_COLORS[c].hex }}
                />
              ))}
            </div>
          </div>

          {/* Icon picker */}
          <div>
            <span className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100 mb-2">
              {language === 'uz' ? 'Ikonka' : language === 'ru' ? 'Иконка' : 'Icon'}
            </span>
            <div className="grid grid-cols-7 gap-2">
              {HABIT_ICON_LIST.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`h-10 rounded-xl flex items-center justify-center border transition-all cursor-pointer ${
                    icon === ic
                      ? `${selectedPalette.softBg} ${selectedPalette.darkSoftBg} ${selectedPalette.text} ${selectedPalette.darkText} border-violet-400 scale-105`
                      : 'bg-indigo-50/40 dark:bg-white/[0.04] border-transparent text-slate-500 dark:text-indigo-200/70 hover:bg-indigo-100/70 dark:hover:bg-white/10'
                  }`}
                >
                  {renderHabitGlyph(ic, 'w-5 h-5')}
                </button>
              ))}
            </div>
          </div>

          {/* Repeat schedule */}
          <div className="space-y-3">
            <span className="block text-[13px] font-semibold text-slate-700 dark:text-indigo-100">
              {language === 'uz'
                ? 'Takrorlash jadvali'
                : language === 'ru'
                  ? 'Частота повторения'
                  : 'Repeat schedule'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['daily', 'weekly', 'custom'] as RepeatType[]).map((rt) => (
                <button
                  key={rt}
                  type="button"
                  onClick={() => setRepeatType(rt)}
                  className={`py-2.5 px-3 rounded-xl text-[12.5px] font-semibold border transition-all cursor-pointer ${
                    repeatType === rt
                      ? 'bg-violet-600 border-violet-600 text-white shadow-sm'
                      : 'bg-indigo-50/50 dark:bg-white/[0.04] border-indigo-100/80 dark:border-white/[0.06] text-slate-700 dark:text-indigo-100 hover:border-violet-300'
                  }`}
                >
                  {rt === 'daily'
                    ? t.daily
                    : rt === 'weekly'
                      ? language === 'uz'
                        ? 'Haftada'
                        : language === 'ru'
                          ? 'В неделю'
                          : 'Weekly'
                      : language === 'uz'
                        ? 'Kunlar'
                        : language === 'ru'
                          ? 'По дням'
                          : 'Days'}
                </button>
              ))}
            </div>

            {repeatType === 'weekly' && (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.05] flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-slate-700 dark:text-indigo-100">
                  {t.weeklyDays(weeklyTarget)}
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setWeeklyTarget(n)}
                      className={`w-8 h-8 rounded-lg text-[12.5px] font-bold transition-colors cursor-pointer ${
                        weeklyTarget === n
                          ? 'bg-violet-600 text-white'
                          : 'bg-white dark:bg-[#231d49] text-slate-700 dark:text-indigo-100 hover:bg-violet-100'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {repeatType === 'custom' && (
              <div className="p-3.5 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.05] grid grid-cols-7 gap-1.5">
                {WEEKDAYS_SHORT[language].map((lbl, idx) => {
                  const active = customDays.includes(idx);
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => toggleDay(idx)}
                      className={`h-9 rounded-xl text-[12px] font-bold transition-all cursor-pointer ${
                        active
                          ? 'bg-violet-600 text-white shadow-sm'
                          : 'bg-white dark:bg-[#231d49] text-slate-600 dark:text-indigo-200/75 hover:bg-violet-100'
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2 border-t border-indigo-50 dark:border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-full text-[13.5px] font-semibold text-slate-600 dark:text-indigo-200 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] hover:from-[#7A5BFF] hover:to-[#5C53EE] text-white text-[13.5px] font-semibold shadow-md shadow-indigo-500/25 active:scale-95 transition-all cursor-pointer"
            >
              {editingHabit ? t.save : t.create}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
