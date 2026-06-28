import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Settings } from '../types/settings';
import type { EnvironmentPreferences } from '../types/environment';

interface SettingsState {
  settings: Settings;
  setLocale: (locale: Settings['locale']) => void;
  setSoundEnabled: (value: boolean) => void;
  setNotificationsEnabled: (value: boolean) => void;
  setCity: (city: string) => void;
  setEnvironment: (patch: Partial<Settings['environment']>) => void;
  importSettings: (settings: Partial<Settings>) => void;
}

const defaultEnvironment: EnvironmentPreferences = {
  sceneMode: 'auto',
  intensity: 'medium',
  workspaceContext: 'auto',
  motionEnabled: true,
  ambientSoundEnabled: false,
  weatherEnabled: true,
  weatherCity: 'Doha'
};

const defaultSettings: Settings = {
  locale: 'ar',
  themeMode: 'auto',
  soundEnabled: false,
  notificationsEnabled: false,
  ambientEnabled: true,
  city: 'Doha',
  environment: defaultEnvironment
};

function repairSettings(value?: Partial<Settings>): Settings {
  return {
    ...defaultSettings,
    ...value,
    environment: {
      ...defaultEnvironment,
      ...(value?.environment || {})
    }
  };
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      setLocale: (locale) => set((s) => ({ settings: { ...s.settings, locale } })),
      setSoundEnabled: (value) => set((s) => ({ settings: { ...s.settings, soundEnabled: value } })),
      setNotificationsEnabled: (value) => set((s) => ({ settings: { ...s.settings, notificationsEnabled: value } })),
      setCity: (city) => set((s) => ({ settings: { ...s.settings, city } })),
      setEnvironment: (patch) => set((s) => ({ settings: { ...s.settings, environment: { ...defaultEnvironment, ...s.settings.environment, ...patch } } })),
      importSettings: (settings) => set({ settings: repairSettings(settings) })
    }),
    {
      name: 'taskflow-os-settings-ar-v3-context',
      version: 3,
      merge: (persisted, current) => {
        const state = persisted as Partial<SettingsState> | undefined;
        return { ...current, ...state, settings: repairSettings(state?.settings) } as SettingsState;
      }
    }
  )
);
