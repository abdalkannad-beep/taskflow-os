export type Locale = 'ar' | 'en';
export type ThemeMode = 'auto' | 'dark' | 'light';
export type TimeScene = 'midnight' | 'night' | 'dawn' | 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'rain' | 'snow';

import type { EnvironmentPreferences } from './environment';

export interface Settings {
  locale: Locale;
  themeMode: ThemeMode;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  ambientEnabled: boolean;
  city: string;
  environment: EnvironmentPreferences;
}
