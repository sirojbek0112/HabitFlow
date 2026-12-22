import {
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  CheckSquare,
  FileDown,
  Home,
  Moon,
  Settings,
  Sun,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import type { UiStrings } from '../data/i18n';
import type { NavPage, ThemeMode } from '../types/habit';

interface SidebarProps {
  activePage: NavPage;
  onNavigate: (page: NavPage) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  sampleCount: number;
  samplesDismissed: boolean;
  onRemoveSamples: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  t: UiStrings;
}

export function Sidebar({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
  sampleCount,
  samplesDismissed,
  onRemoveSamples,
  mobileOpen,
  onCloseMobile,
  t,
}: SidebarProps) {
  const navItems: Array<{ id: NavPage; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <Home className="w-[18px] h-[18px]" /> },
    { id: 'habits', label: t.nav.habits, icon: <CheckSquare className="w-[18px] h-[18px]" /> },
    { id: 'calendar', label: t.nav.calendar, icon: <Calendar className="w-[18px] h-[18px]" /> },
    { id: 'stats', label: t.nav.stats, icon: <BarChart3 className="w-[18px] h-[18px]" /> },
    { id: 'achievements', label: t.nav.achievements, icon: <Trophy className="w-[18px] h-[18px]" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-[18px] h-[18px]" /> },
  ];

  const handleSelect = (id: NavPage) => {
    onNavigate(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full hf-sidebar-bg text-white px-4 py-6 select-none">
      {/* Brand header */}
      <div className="flex items-center justify-between px-2 mb-8">
        <button
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 rounded-xl"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7B5BFF] to-[#5046E5] flex items-center justify-center shadow-lg shadow-indigo-950/60 transition-transform duration-200 group-hover:scale-105 shrink-0">
            <Check className="w-5 h-5 text-white stroke-[3]" />
          </div>
          <div className="min-w-0">
            <div className="text-[19px] font-bold tracking-tight leading-tight text-white">
              HabitFlow
            </div>
            <div className="text-[11px] text-indigo-200/70 truncate leading-snug">
              {t.brandTagline}
            </div>
          </div>
        </button>

        <button
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-indigo-200/80 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 space-y-1.5" aria-label="Asosiy navigatsiya">
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleSelect(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                isActive
                  ? 'hf-active-nav text-white font-semibold'
                  : 'text-indigo-200/75 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <span className={isActive ? 'text-white' : 'text-indigo-300/80'}>
                {item.icon}
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom remove-samples card (replaces old Premium card) */}
      {sampleCount > 0 ? (
        <div className="mt-6 rounded-2xl border border-indigo-400/20 bg-gradient-to-b from-indigo-500/15 to-violet-950/50 p-4 text-center">
          <div className="w-10 h-10 mx-auto mb-2.5 rounded-xl bg-rose-400/15 flex items-center justify-center">
            <Trash2 className="w-5 h-5 text-rose-400" />
          </div>
          <h3 className="text-[14px] font-semibold text-white">{t.removeSamplesTitle}</h3>
          <p className="text-[11.5px] text-indigo-200/70 mt-1 mb-3.5 leading-relaxed">
            {t.removeSamplesDesc}
          </p>
          <button
            onClick={onRemoveSamples}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-[#6E4CFF] to-[#5046E5] hover:from-rose-500 hover:to-rose-600 text-white text-[13px] font-semibold transition-all duration-150 active:scale-[0.97] shadow-lg shadow-indigo-950/50 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>
              {t.removeSamplesBtn} ({sampleCount})
            </span>
          </button>
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-gradient-to-b from-emerald-500/10 to-indigo-950/40 p-4 text-center">
          <div className="w-10 h-10 mx-auto mb-2.5 rounded-xl bg-emerald-400/15 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          </div>
          <h3 className="text-[13.5px] font-semibold text-white">
            {samplesDismissed ? t.samplesRemovedTitle : t.myHabits}
          </h3>
          <p className="text-[11.5px] text-indigo-200/70 mt-1 mb-3 leading-relaxed">
            {t.samplesRemovedDesc}
          </p>
          <button
            onClick={() => handleSelect('stats')}
            className="w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[12.5px] font-semibold transition-all duration-150 active:scale-[0.97] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <FileDown className="w-3.5 h-3.5 text-emerald-300" />
            <span>{t.exportPdf}</span>
          </button>
        </div>
      )}

      {/* Bottom theme toggle */}
      <div className="mt-5 flex flex-col items-center gap-2.5">
        <button
          onClick={onToggleTheme}
          aria-label="Mavzuni almashtirish"
          className="flex items-center gap-2.5 px-3 py-1.5 rounded-full hover:bg-white/[0.06] transition-colors cursor-pointer"
        >
          <Sun
            className={`w-4 h-4 transition-colors ${
              theme === 'light' ? 'text-amber-300' : 'text-indigo-300/50'
            }`}
          />
          <span className="relative inline-flex h-6 w-11 items-center rounded-full bg-indigo-400/30 p-0.5 transition-colors">
            <span
              className={`h-5 w-5 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 shadow transition-transform duration-200 ${
                theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </span>
          <Moon
            className={`w-4 h-4 transition-colors ${
              theme === 'dark' ? 'text-violet-300' : 'text-indigo-300/50'
            }`}
          />
        </button>
        <span className="text-[11px] text-indigo-300/45 tracking-wide">HabitFlow</span>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[240px] shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[264px] max-w-[82vw] h-full shadow-2xl z-10 animate-fade-slide-up">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
