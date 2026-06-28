import { dictionaries, type DictionaryKey } from './dictionaries';
import { useSettingsStore } from '../store/settingsStore';

export function useI18n() {
  const locale = useSettingsStore((s) => s.settings.locale);
  const t = (key: DictionaryKey) => dictionaries[locale][key] ?? key;
  return { locale, t, dir: locale === 'ar' ? 'rtl' : 'ltr' };
}
