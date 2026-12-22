import { createSeedState, SEED_HABIT_IDS } from '../data/seed';
import type { Habit, HabitFlowState } from '../types/habit';

export const STORAGE_KEY = 'habitflow_app_state_v1';
export const SAMPLES_DISMISSED_KEY = 'habitflow_samples_dismissed_v1';

export function isSampleHabit(habit: Habit): boolean {
  if (typeof habit.isSample === 'boolean') return habit.isSample;
  return SEED_HABIT_IDS.has(habit.id);
}

export function isSamplesDismissedFlag(): boolean {
  try {
    return window.localStorage.getItem(SAMPLES_DISMISSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSamplesDismissedFlag(dismissed: boolean): void {
  try {
    if (dismissed) {
      window.localStorage.setItem(SAMPLES_DISMISSED_KEY, 'true');
    } else {
      window.localStorage.removeItem(SAMPLES_DISMISSED_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function createCleanEmptyState(): HabitFlowState {
  return {
    habits: [],
    settings: {
      userName: 'Sirojbek',
      theme: 'light',
      language: 'uz',
      dailyNotes: {},
      samplesDismissed: true,
    },
    version: 1,
  };
}

export function loadState(): HabitFlowState {
  const dismissedGlobally = isSamplesDismissedFlag();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      if (dismissedGlobally) {
        const clean = createCleanEmptyState();
        saveState(clean);
        return clean;
      }
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }

    const parsed = JSON.parse(raw) as Partial<HabitFlowState>;
    if (!parsed || !Array.isArray(parsed.habits) || !parsed.settings) {
      if (dismissedGlobally) {
        const clean = createCleanEmptyState();
        saveState(clean);
        return clean;
      }
      const seed = createSeedState();
      saveState(seed);
      return seed;
    }

    const samplesDismissed = Boolean(parsed.settings.samplesDismissed) || dismissedGlobally;
    const habits = samplesDismissed
      ? parsed.habits.filter((h) => h && !isSampleHabit(h))
      : parsed.habits;

    return {
      habits,
      settings: {
        userName: parsed.settings.userName || 'Sirojbek',
        theme: parsed.settings.theme === 'dark' ? 'dark' : 'light',
        language:
          parsed.settings.language === 'ru' || parsed.settings.language === 'en'
            ? parsed.settings.language
            : 'uz',
        dailyNotes:
          parsed.settings.dailyNotes && typeof parsed.settings.dailyNotes === 'object'
            ? parsed.settings.dailyNotes
            : {},
        samplesDismissed,
      },
      version: 1,
    };
  } catch {
    return dismissedGlobally ? createCleanEmptyState() : createSeedState();
  }
}

export function saveState(state: HabitFlowState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (state.settings.samplesDismissed) {
      window.localStorage.setItem(SAMPLES_DISMISSED_KEY, 'true');
    }
  } catch {
    // Storage quota full or unavailable; fail silently without crashing UI
  }
}

export function exportStateAsJson(state: HabitFlowState): void {
  const data = JSON.stringify(state, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const today = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `habitflow-backup-${today}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function parseImportedState(jsonText: string): HabitFlowState | null {
  try {
    const parsed = JSON.parse(jsonText) as Partial<HabitFlowState>;
    if (!parsed || !Array.isArray(parsed.habits)) return null;
    const validHabits = parsed.habits.filter(
      (h) => h && typeof h.id === 'string' && typeof h.name === 'string' && h.completions
    );
    return {
      habits: validHabits,
      settings: {
        userName:
          typeof parsed.settings?.userName === 'string' && parsed.settings.userName.trim()
            ? parsed.settings.userName.trim()
            : 'Sirojbek',
        theme: parsed.settings?.theme === 'dark' ? 'dark' : 'light',
        language:
          parsed.settings?.language === 'ru' || parsed.settings?.language === 'en'
            ? parsed.settings.language
            : 'uz',
        dailyNotes:
          parsed.settings?.dailyNotes && typeof parsed.settings.dailyNotes === 'object'
            ? parsed.settings.dailyNotes
            : {},
        samplesDismissed: Boolean(parsed.settings?.samplesDismissed),
      },
      version: 1,
    };
  } catch {
    return null;
  }
}
