import {
  Check,
  Download,
  FileDown,
  Globe,
  Loader2,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { UiStrings } from '../data/i18n';
import type { AppSettings, Language, ThemeMode } from '../types/habit';
import type { PdfReportPeriod } from '../utils/pdfReport';

interface SettingsViewProps {
  settings: AppSettings;
  habitsCount: number;
  sampleCount: number;
  t: UiStrings;
  exportingPdf: PdfReportPeriod | null;
  onExportPdf: (period: PdfReportPeriod) => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onExportJson: () => void;
  onImportJson: (text: string) => void;
  onRemoveSamples: () => void;
  onResetDemo: () => void;
  onClearAll: () => void;
}

export function SettingsView({
  settings,
  habitsCount,
  sampleCount,
  t,
  exportingPdf,
  onExportPdf,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onRemoveSamples,
  onResetDemo,
  onClearAll,
}: SettingsViewProps) {
  const [nameDraft, setNameDraft] = useState(settings.userName);
  const [savedNotice, setSavedNotice] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const lang = settings.language;

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameDraft.trim() || 'Sirojbek';
    onUpdateSettings({ userName: cleaned });
    setNameDraft(cleaned);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-5 max-w-4xl animate-view-enter">
      <div>
        <h1 className="text-[24px] sm:text-[26px] font-bold text-slate-900 dark:text-white tracking-tight">
          {t.nav.settings}
        </h1>
        <p className="text-[13.5px] text-slate-500 dark:text-indigo-200/70 mt-0.5">
          {lang === 'uz'
            ? "Profil, ko'rinish va ma'lumotlar zaxirasini boshqaring"
            : lang === 'ru'
              ? 'Управляйте профилем, темой и резервными копиями'
              : 'Manage your profile, appearance, and local backups'}
        </p>
      </div>

      {/* Profile card */}
      <div className="rounded-3xl bg-white dark:bg-[#191536] p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
        <div className="flex items-center gap-2.5 mb-4">
          <User className="w-5 h-5 text-violet-600 dark:text-violet-400" />
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
            {lang === 'uz' ? 'Profil' : lang === 'ru' ? 'Профиль' : 'Profile'}
          </h2>
        </div>

        <form onSubmit={saveName} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nameDraft}
            onChange={(e) => setNameDraft(e.target.value)}
            placeholder={lang === 'uz' ? 'Ismingiz' : lang === 'ru' ? 'Ваше имя' : 'Your name'}
            className="flex-1 h-11 px-4 rounded-2xl bg-indigo-50/70 dark:bg-white/[0.06] border border-indigo-100 dark:border-white/[0.08] text-[14px] text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500/40"
          />
          <button
            type="submit"
            className="h-11 px-6 rounded-full bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white text-[13.5px] font-semibold shadow-md shadow-indigo-500/20 active:scale-95 transition-all inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {savedNotice && <Check className="w-4 h-4" />}
            {t.save}
          </button>
        </form>
      </div>

      {/* Theme & Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-3xl bg-white dark:bg-[#191536] p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white mb-4">
            {lang === 'uz' ? 'Mavzu' : lang === 'ru' ? 'Тема оформления' : 'Appearance'}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {(['light', 'dark'] as ThemeMode[]).map((mode) => {
              const active = settings.theme === mode;
              return (
                <button
                  key={mode}
                  onClick={() => onUpdateSettings({ theme: mode })}
                  className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all cursor-pointer ${
                    active
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-white shadow-sm'
                      : 'border-indigo-100 dark:border-white/[0.08] text-slate-600 dark:text-indigo-200/75 hover:bg-indigo-50/50 dark:hover:bg-white/[0.04]'
                  }`}
                >
                  {mode === 'light' ? (
                    <Sun className="w-6 h-6 text-amber-500" />
                  ) : (
                    <Moon className="w-6 h-6 text-violet-400" />
                  )}
                  <span className="text-[13px] font-semibold">
                    {mode === 'light'
                      ? lang === 'uz'
                        ? "Yorug' rejim"
                        : lang === 'ru'
                          ? 'Светлая'
                          : 'Light Mode'
                      : lang === 'uz'
                        ? 'Tungi rejim'
                        : lang === 'ru'
                          ? 'Тёмная'
                          : 'Dark Mode'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-[#191536] p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06]">
          <div className="flex items-center gap-2 mb-4">
            <Globe className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
              {lang === 'uz' ? 'Til' : lang === 'ru' ? 'Язык' : 'Language'}
            </h2>
          </div>
          <div className="space-y-2">
            {(
              [
                { id: 'uz', label: "O'zbek tili" },
                { id: 'ru', label: 'Русский язык' },
                { id: 'en', label: 'English' },
              ] as Array<{ id: Language; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => onUpdateSettings({ language: opt.id })}
                className={`w-full px-4 py-2.5 rounded-xl border text-left text-[13.5px] font-semibold flex items-center justify-between transition-all cursor-pointer ${
                  settings.language === opt.id
                    ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-white'
                    : 'border-indigo-100 dark:border-white/[0.08] text-slate-700 dark:text-indigo-200 hover:bg-indigo-50/60 dark:hover:bg-white/[0.05]'
                }`}
              >
                <span>{opt.label}</span>
                {settings.language === opt.id && <Check className="w-4 h-4 text-violet-500" />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Data Backup & Reset */}
      <div className="rounded-3xl bg-white dark:bg-[#191536] p-6 hf-card-shadow border border-white/80 dark:border-white/[0.06] space-y-4">
        <div>
          <h2 className="text-[17px] font-bold text-slate-900 dark:text-white">
            {lang === 'uz'
              ? "Ma'lumotlarni boshqarish"
              : lang === 'ru'
                ? 'Управление данными'
                : 'Data management'}
          </h2>
          <p className="text-[13px] text-slate-500 dark:text-indigo-200/70 mt-1 tabular-nums">
            {lang === 'uz'
              ? `Barcha ma'lumotlar qurilmangizda (LocalStorage) xavfsiz saqlanadi · Hozir ${habitsCount} ta odat.`
              : lang === 'ru'
                ? `Все данные хранятся локально в браузере · Сейчас ${habitsCount} привычек.`
                : `All data is stored locally in your browser · ${habitsCount} habits saved.`}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => onExportPdf('week')}
            disabled={exportingPdf !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-200 text-[13px] font-semibold hover:bg-violet-100 dark:hover:bg-violet-500/25 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {exportingPdf === 'week' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4" />
            )}
            {t.weeklyPdf}
          </button>

          <button
            onClick={() => onExportPdf('month')}
            disabled={exportingPdf !== null}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#6D4CFF] to-[#5046E5] text-white text-[13px] font-semibold shadow-sm hover:opacity-95 transition-all disabled:opacity-60 cursor-pointer"
          >
            {exportingPdf === 'month' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <FileDown className="w-4 h-4" />
            )}
            {t.monthlyPdf}
          </button>

          <button
            onClick={onExportJson}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-white/[0.07] text-indigo-700 dark:text-indigo-100 text-[13px] font-semibold hover:bg-indigo-100 dark:hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {lang === 'uz' ? 'Eksport (JSON)' : lang === 'ru' ? 'Экспорт (JSON)' : 'Export JSON'}
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-white/[0.07] text-indigo-700 dark:text-indigo-100 text-[13px] font-semibold hover:bg-indigo-100 dark:hover:bg-white/15 transition-colors cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {lang === 'uz' ? 'Import (JSON)' : lang === 'ru' ? 'Импорт (JSON)' : 'Import JSON'}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            onChange={handleFileChange}
            className="hidden"
          />

          {sampleCount > 0 && (
            <button
              onClick={onRemoveSamples}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[13px] font-semibold hover:bg-rose-100 dark:hover:bg-rose-500/25 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              {t.removeSamplesBtn} ({sampleCount})
            </button>
          )}

          <button
            onClick={onResetDemo}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[13px] font-semibold hover:bg-amber-100 dark:hover:bg-amber-500/25 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {lang === 'uz'
              ? 'Namunaviy odatlarni tiklash'
              : lang === 'ru'
                ? 'Сбросить к примеру'
                : 'Restore sample habits'}
          </button>

          <button
            onClick={onClearAll}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-[13px] font-semibold hover:bg-rose-100 dark:hover:bg-rose-500/25 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            {lang === 'uz'
              ? 'Barchasini tozalash'
              : lang === 'ru'
                ? 'Очистить всё'
                : 'Clear all data'}
          </button>
        </div>
      </div>
    </div>
  );
}
