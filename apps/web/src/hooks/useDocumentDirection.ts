import { useEffect } from 'react';
import { useI18n } from '../i18n/useI18n';

export function useDocumentDirection() {
  const { locale, dir } = useI18n();
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);
}
