import { CheckCircle2, Info } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { AchievementsView } from './components/AchievementsView';
import { CalendarView } from './components/CalendarView';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { HabitModal } from './components/HabitModal';
import { HabitsView } from './components/HabitsView';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { StatsView } from './components/StatsView';
import { TopBar } from './components/TopBar';
import { UI_STRINGS } from './data/i18n';
import { createSeedState, SEED_NOTE_TEXT } from './data/seed';
import type {
  AppSettings,
  Habit,
  HabitFlowState,
  Language,
  NavPage,
  ToastItem,
  ToastType,
} from './types/habit';
import { getTodayKey } from './utils/date';
import { exportHabitPdfReport, type PdfReportPeriod } from './utils/pdfReport';
import {
  exportStateAsJson,
  isSampleHabit,
  loadState,
  parseImportedState,
  saveState,
  setSamplesDismissedFlag,
} from './utils/storage';

export default function App() {
  const [state, setState] = useState<HabitFlowState>(() => loadState());
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calendarSelectedDate, setCalendarSelectedDate] = useState(getTodayKey());

  const [habitModalOpen, setHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Habit | null>(null);
  const [removeSamplesConfirm, setRemoveSamplesConfirm] = useState(false);
  const [clearAllConfirm, setClearAllConfirm] = useState(false);
  const [exportingPdf, setExportingPdf] = useState<PdfReportPeriod | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const lang = state.settings.language;
  const t = UI_STRINGS[lang];
  const sampleCount = state.habits.filter(isSampleHabit).length;

  // Sync state to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 2600);
  }, []);

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  };

  const handleLanguageChange = (language: Language) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, language },
    }));
  };

  const handleUpdateSettings = (patch: Partial<AppSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    if (patch.userName) {
      showToast(
        lang === 'uz'
          ? 'Profil yangilandi'
          : lang === 'ru'
            ? 'Профиль обновлён'
            : 'Profile updated',
        'success'
      );
    }
  };

  const handleSaveHabit = (habit: Habit, isNew: boolean) => {
    setState((prev) => ({
      ...prev,
      habits: isNew
        ? [habit, ...prev.habits]
        : prev.habits.map((h) => (h.id === habit.id ? habit : h)),
    }));
    showToast(
      isNew
        ? lang === 'uz'
          ? `"${habit.name}" qo'shildi!`
          : lang === 'ru'
            ? `"${habit.name}" добавлено!`
            : `"${habit.name}" added!`
        : lang === 'uz'
          ? `"${habit.name}" yangilandi!`
          : lang === 'ru'
            ? `"${habit.name}" обновлено!`
            : `"${habit.name}" updated!`,
      'success'
    );
  };

  const handleToggleDate = (habitId: string, dateKey: string) => {
    let becameDone = false;
    let habitName = '';
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        habitName = h.name;
        const nextCompletions = { ...h.completions };
        if (nextCompletions[dateKey]) {
          delete nextCompletions[dateKey];
          becameDone = false;
        } else {
          nextCompletions[dateKey] = true;
          becameDone = true;
        }
        return { ...h, completions: nextCompletions };
      }),
    }));

    if (becameDone && dateKey === getTodayKey()) {
      showToast(
        lang === 'uz'
          ? `Ajoyib! "${habitName}" bajarildi`
          : lang === 'ru'
            ? `Отлично! "${habitName}" выполнено`
            : `Great! Completed "${habitName}"`,
        'success'
      );
    }
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    const removedName = deleteTarget.name;
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== deleteTarget.id),
    }));
    setDeleteTarget(null);
    showToast(
      lang === 'uz'
        ? `"${removedName}" o'chirildi`
        : lang === 'ru'
          ? `"${removedName}" удалено`
          : `"${removedName}" deleted`,
      'info'
    );
  };

  const handleSaveDailyNote = (dateKey: string, text: string) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        dailyNotes: {
          ...prev.settings.dailyNotes,
          [dateKey]: text,
        },
      },
    }));
  };

  const handleExport = () => {
    exportStateAsJson(state);
    showToast(
      lang === 'uz'
        ? 'Zaxira nusxa yuklab olindi'
        : lang === 'ru'
          ? 'Резервная копия скачана'
          : 'Backup downloaded',
      'success'
    );
  };

  const handleImport = (text: string) => {
    const parsed = parseImportedState(text);
    if (!parsed) {
      showToast(
        lang === 'uz'
          ? "Fayl formati noto'g'ri"
          : lang === 'ru'
            ? 'Неверный формат файла'
            : 'Invalid backup file',
        'warning'
      );
      return;
    }
    setState(parsed);
    showToast(
      lang === 'uz'
        ? "Ma'lumotlar muvaffaqiyatli yuklandi!"
        : lang === 'ru'
          ? 'Данные успешно импортированы!'
          : 'Data imported successfully!',
      'success'
    );
  };

  const handleConfirmRemoveSamples = () => {
    setSamplesDismissedFlag(true);
    setState((prev) => {
      const remainingNotes: Record<string, string> = {};
      for (const [key, val] of Object.entries(prev.settings.dailyNotes)) {
        if (val !== SEED_NOTE_TEXT) {
          remainingNotes[key] = val;
        }
      }
      return {
        ...prev,
        habits: prev.habits.filter((h) => !isSampleHabit(h)),
        settings: {
          ...prev.settings,
          dailyNotes: remainingNotes,
          samplesDismissed: true,
        },
      };
    });
    setRemoveSamplesConfirm(false);
    showToast(
      lang === 'uz'
        ? "Barcha misol odatlar o'chirildi! Endi faqat sizning odatlaringiz saqlanadi."
        : lang === 'ru'
          ? 'Все примеры удалены! Теперь сохраняются только ваши привычки.'
          : 'All sample habits removed permanently!',
      'success'
    );
  };

  const handleExportPdf = async (period: PdfReportPeriod) => {
    if (exportingPdf) return;
    setExportingPdf(period);
    try {
      await exportHabitPdfReport({
        habits: state.habits,
        period,
        userName: state.settings.userName,
        language: lang,
      });
      showToast(t.pdfExportSuccess(period === 'week' ? t.week : t.month), 'success');
    } catch {
      showToast(t.pdfExportError, 'warning');
    } finally {
      setExportingPdf(null);
    }
  };

  const handleResetDemo = () => {
    setSamplesDismissedFlag(false);
    const seed = createSeedState();
    setState((prev) => ({
      ...seed,
      settings: {
        ...seed.settings,
        theme: prev.settings.theme,
        language: prev.settings.language,
        userName: prev.settings.userName,
        samplesDismissed: false,
      },
    }));
    showToast(
      lang === 'uz'
        ? 'Namunaviy odatlar tiklandi'
        : lang === 'ru'
          ? 'Примеры привычек восстановлены'
          : 'Sample habits restored',
      'info'
    );
  };

  const handleClearAll = () => {
    setSamplesDismissedFlag(true);
    setState((prev) => ({
      ...prev,
      habits: [],
      settings: {
        ...prev.settings,
        dailyNotes: {},
        samplesDismissed: true,
      },
    }));
    setClearAllConfirm(false);
    showToast(
      lang === 'uz'
        ? "Barcha ma'lumotlar tozalandi"
        : lang === 'ru'
          ? 'Все данные очищены'
          : 'All data cleared',
      'info'
    );
  };

  const openNewHabitModal = () => {
    setEditingHabit(null);
    setHabitModalOpen(true);
  };

  const openEditHabitModal = (habit: Habit) => {
    setEditingHabit(habit);
    setHabitModalOpen(true);
  };

  const handleSelectCalendarDate = (dateKey: string) => {
    setCalendarSelectedDate(dateKey);
    setActivePage('calendar');
  };

  return (
    <div className="min-h-screen flex bg-[#f0f2fc] dark:bg-[#0d0a1f] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        theme={state.settings.theme}
        onToggleTheme={handleToggleTheme}
        sampleCount={sampleCount}
        samplesDismissed={Boolean(state.settings.samplesDismissed)}
        onRemoveSamples={() => setRemoveSamplesConfirm(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        t={t}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          language={lang}
          onLanguageChange={handleLanguageChange}
          theme={state.settings.theme}
          onToggleTheme={handleToggleTheme}
          userName={state.settings.userName}
          onOpenSettings={() => setActivePage('settings')}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          t={t}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-7 py-5 max-w-[1440px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView
              habits={state.habits}
              allHabitsCount={state.habits.length}
              userName={state.settings.userName}
              language={lang}
              t={t}
              searchQuery={searchQuery}
              onToggleToday={(id) => handleToggleDate(id, getTodayKey())}
              onAddHabit={openNewHabitModal}
              onEditHabit={openEditHabitModal}
              onDeleteHabit={(h) => setDeleteTarget(h)}
              onNavigate={setActivePage}
              onSelectCalendarDate={handleSelectCalendarDate}
              exportingPdf={exportingPdf}
              onExportPdf={handleExportPdf}
            />
          )}

          {activePage === 'habits' && (
            <HabitsView
              habits={state.habits}
              language={lang}
              t={t}
              searchQuery={searchQuery}
              onToggleDate={handleToggleDate}
              onAddHabit={openNewHabitModal}
              onEditHabit={openEditHabitModal}
              onDeleteHabit={(h) => setDeleteTarget(h)}
            />
          )}

          {activePage === 'calendar' && (
            <CalendarView
              habits={state.habits}
              language={lang}
              t={t}
              initialSelectedDate={calendarSelectedDate}
              dailyNotes={state.settings.dailyNotes}
              onSaveNote={handleSaveDailyNote}
              onToggleDate={handleToggleDate}
            />
          )}

          {activePage === 'stats' && (
            <StatsView
              habits={state.habits}
              language={lang}
              t={t}
              exportingPdf={exportingPdf}
              onExportPdf={handleExportPdf}
            />
          )}

          {activePage === 'achievements' && (
            <AchievementsView habits={state.habits} language={lang} t={t} />
          )}

          {activePage === 'settings' && (
            <SettingsView
              settings={state.settings}
              habitsCount={state.habits.length}
              sampleCount={sampleCount}
              t={t}
              exportingPdf={exportingPdf}
              onExportPdf={handleExportPdf}
              onUpdateSettings={handleUpdateSettings}
              onExportJson={handleExport}
              onImportJson={handleImport}
              onRemoveSamples={() => setRemoveSamplesConfirm(true)}
              onResetDemo={handleResetDemo}
              onClearAll={() => setClearAllConfirm(true)}
            />
          )}
        </main>
      </div>

      {/* Add / Edit Habit Modal */}
      <HabitModal
        open={habitModalOpen}
        editingHabit={editingHabit}
        language={lang}
        t={t}
        onClose={() => {
          setHabitModalOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
      />

      {/* Delete Habit Confirmation */}
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={t.confirmDeleteTitle}
        description={deleteTarget ? t.confirmDeleteDesc(deleteTarget.name) : ''}
        confirmLabel={t.yesDelete}
        cancelLabel={t.cancel}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Clear All Confirmation */}
      <ConfirmModal
        open={clearAllConfirm}
        title={
          lang === 'uz'
            ? "Barcha ma'lumotlarni tozalaysizmi?"
            : lang === 'ru'
              ? 'Очистить все данные?'
              : 'Clear all data?'
        }
        description={
          lang === 'uz'
            ? "Barcha odatlar va bajarilish tarixi butunlay o'chiriladi."
            : lang === 'ru'
              ? 'Все привычки и история выполнения будут удалены.'
              : 'All habits and completion history will be permanently deleted.'
        }
        confirmLabel={t.yesDelete}
        cancelLabel={t.cancel}
        onConfirm={handleClearAll}
        onCancel={() => setClearAllConfirm(false)}
      />

      {/* Remove Sample Habits Confirmation */}
      <ConfirmModal
        open={removeSamplesConfirm}
        title={t.confirmRemoveSamplesTitle}
        description={t.confirmRemoveSamplesDesc(sampleCount)}
        confirmLabel={t.yesRemoveSamples}
        cancelLabel={t.cancel}
        onConfirm={handleConfirmRemoveSamples}
        onCancel={() => setRemoveSamplesConfirm(false)}
      />

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#181433] dark:bg-violet-600 text-white text-[13px] font-semibold shadow-xl animate-toast-in"
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-200 shrink-0" />
            ) : (
              <Info className="w-4 h-4 text-indigo-300 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
