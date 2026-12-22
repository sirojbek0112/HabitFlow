import { CheckCircle2, Lock, Trophy } from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import type { Habit, Language } from '../types/habit';
import { computeAchievements, getTotalCompletions } from '../utils/stats';
import { AchievementMedal } from './Illustrations';

interface AchievementsViewProps {
  habits: Habit[];
  language: Language;
  t: UiStrings;
}

export function AchievementsView({ habits, language, t }: AchievementsViewProps) {
  const achievements = computeAchievements(habits, t.achTitles, t.achDescs, t.kpi.days);
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalCompletions = getTotalCompletions(habits);

  // Level calculation: 100 XP per 10 completions (each completion = 10 XP)
  const totalXp = totalCompletions * 10;
  const level = Math.floor(totalXp / 150) + 1;
  const xpInLevel = totalXp % 150;
  const levelPct = Math.round((xpInLevel / 150) * 100);

  return (
    <div className="space-y-5 animate-view-enter">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-3xl hf-hero-gradient text-white p-6 sm:p-7 shadow-lg shadow-indigo-500/20">
        <div className="pointer-events-none absolute -top-16 -right-12 w-60 h-60 rounded-full bg-white/10 blur-2xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0">
              <Trophy className="w-9 h-9 text-amber-300 fill-amber-300/80" />
            </div>
            <div>
              <h1 className="text-[24px] sm:text-[28px] font-bold tracking-tight">
                {t.achievements}
              </h1>
              <p className="text-[14px] text-indigo-100/90 tabular-nums mt-0.5">
                {unlockedCount} / {achievements.length}{' '}
                {language === 'uz'
                  ? 'yutuq ochilgan'
                  : language === 'ru'
                    ? 'наград открыто'
                    : 'badges unlocked'}
              </p>
            </div>
          </div>

          <div className="w-full md:w-72 bg-white/12 backdrop-blur-sm rounded-2xl p-4">
            <div className="flex items-center justify-between text-[13px] font-semibold">
              <span>
                {language === 'uz'
                  ? `Daraja ${level}`
                  : language === 'ru'
                    ? `Уровень ${level}`
                    : `Level ${level}`}
              </span>
              <span className="tabular-nums text-indigo-100">{totalXp} XP</span>
            </div>
            <div className="mt-2 h-2 w-full rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-500"
                style={{ width: `${levelPct}%` }}
              />
            </div>
            <div className="mt-1.5 text-[11px] text-indigo-100/80 tabular-nums">
              {xpInLevel} / 150 XP
            </div>
          </div>
        </div>
      </section>

      {/* Badges Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((ach) => {
          const pct = Math.min(100, Math.round((ach.current / Math.max(1, ach.target)) * 100));
          return (
            <div
              key={ach.id}
              className={`rounded-3xl bg-white dark:bg-[#191536] p-5 hf-card-shadow border transition-all duration-200 hover:-translate-y-0.5 ${
                ach.unlocked
                  ? 'border-violet-200/80 dark:border-violet-500/30'
                  : 'border-white/80 dark:border-white/[0.06] opacity-90'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <AchievementMedal style={ach.badgeStyle} unlocked={ach.unlocked} size="lg" />
                {ach.unlocked ? (
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    {language === 'uz' ? 'Ochilgan' : language === 'ru' ? 'Открыто' : 'Unlocked'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-slate-400 dark:text-indigo-300/60">
                    <Lock className="w-3.5 h-3.5" />
                    {language === 'uz' ? 'Yopiq' : language === 'ru' ? 'Закрыто' : 'Locked'}
                  </span>
                )}
              </div>

              <h3 className="mt-4 text-[16px] font-bold text-slate-900 dark:text-white">
                {ach.titleKey}
              </h3>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-indigo-200/70">
                {ach.descKey}
              </p>

              <div className="mt-4">
                <div className="flex items-center justify-between text-[12px] font-semibold mb-1.5 tabular-nums">
                  <span className="text-slate-500 dark:text-indigo-200/70">
                    {ach.current} / {ach.target} {ach.unitLabel}
                  </span>
                  <span className={ach.unlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-violet-600 dark:text-violet-300'}>
                    {pct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-indigo-100 dark:bg-white/10 overflow-hidden">
                  <div
                    className={`h-full w-full rounded-full origin-left transition-transform duration-500 ${
                      ach.unlocked
                        ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                        : 'hf-progress-fill'
                    }`}
                    style={{ transform: `scaleX(${pct / 100})` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
