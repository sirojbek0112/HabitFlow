import { ChevronDown, Globe, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { UiStrings } from '../data/i18n';
import type { Language, ThemeMode } from '../types/habit';

interface TopBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  userName: string;
  onOpenSettings: () => void;
  onOpenMobileMenu: () => void;
  t: UiStrings;
}

const LANG_OPTIONS: Array<{ id: Language; label: string }> = [
  { id: 'uz', label: "O'zbek" },
  { id: 'ru', label: 'Русский' },
  { id: 'en', label: 'English' },
];

export function TopBar({
  searchQuery,
  onSearchChange,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  userName,
  onOpenSettings,
  onOpenMobileMenu,
  t,
}: TopBarProps) {
  const [langOpen, setLangOpen] = useState(false);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const currentLangLabel = LANG_OPTIONS.find((l) => l.id === language)?.label ?? "O'zbek";
  const initial = (userName.trim()[0] || 'S').toUpperCase();

  return (
    <header className="sticky top-0 z-20 px-4 sm:px-6 lg:px-7 py-3.5 bg-[#f0f2fc]/90 dark:bg-[#0d0a1f]/90 backdrop-blur-md border-b border-indigo-100/70 dark:border-white/[0.06]">
      <div className="flex items-center justify-between gap-3 sm:gap-5">
        {/* Left: mobile menu + search */}
        <div className="flex items-center gap-3 flex-1 max-w-md min-w-0">
          <button
            onClick={onOpenMobileMenu}
            aria-label="Menyu"
            className="lg:hidden p-2.5 rounded-xl bg-white dark:bg-[#191536] text-slate-700 dark:text-slate-200 hf-card-shadow hover:bg-indigo-50 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 dark:text-indigo-300/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full h-10 pl-10 pr-9 rounded-full bg-white dark:bg-[#191536] border border-indigo-100/90 dark:border-white/[0.08] text-[13.5px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-indigo-300/45 focus:outline-none focus:ring-2 focus:ring-violet-500/40 focus:border-violet-400 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right: Language switcher, Theme toggle, Avatar */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language dropdown */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangOpen((o) => !o)}
              className="h-10 px-3 rounded-full bg-white dark:bg-[#191536] border border-indigo-100/90 dark:border-white/[0.08] text-[13px] font-medium text-slate-700 dark:text-slate-200 flex items-center gap-1.5 hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-4 h-4 text-violet-500 dark:text-violet-400" />
              <span className="hidden sm:inline">{currentLangLabel}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                  langOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langOpen && (
              <div className="absolute right-0 mt-2 w-36 rounded-2xl bg-white dark:bg-[#1c173d] border border-indigo-100 dark:border-white/10 shadow-xl py-1.5 z-40 animate-fade-slide-up">
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      onLanguageChange(opt.id);
                      setLangOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2 text-[13px] transition-colors cursor-pointer ${
                      language === opt.id
                        ? 'text-violet-600 dark:text-violet-300 bg-violet-50 dark:bg-violet-500/15 font-semibold'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme toggle switch */}
          <button
            onClick={onToggleTheme}
            aria-label="Mavzuni almashtirish"
            className="hidden sm:flex items-center gap-1.5 h-10 px-2.5 rounded-full bg-white dark:bg-[#191536] border border-indigo-100/90 dark:border-white/[0.08] cursor-pointer hover:border-violet-300 dark:hover:border-violet-500/40 transition-colors"
          >
            <Sun
              className={`w-4 h-4 transition-colors ${
                theme === 'light' ? 'text-amber-500' : 'text-slate-400 dark:text-indigo-300/40'
              }`}
            />
            <span className="relative inline-flex h-5 w-10 items-center rounded-full bg-indigo-100 dark:bg-indigo-500/30 p-0.5">
              <span
                className={`h-4 w-4 rounded-full bg-gradient-to-br from-[#7B5BFF] to-[#4E46E5] shadow transition-transform duration-200 ${
                  theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </span>
            <Moon
              className={`w-4 h-4 transition-colors ${
                theme === 'dark' ? 'text-violet-300' : 'text-slate-400'
              }`}
            />
          </button>

          {/* Avatar button */}
          <button
            onClick={onOpenSettings}
            title={userName}
            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#5B3DF5] to-[#4338CA] text-white font-bold text-[15px] flex items-center justify-center shadow-md shadow-indigo-500/25 hover:scale-105 active:scale-95 transition-transform shrink-0 cursor-pointer"
          >
            {initial}
          </button>
        </div>
      </div>
    </header>
  );
}
