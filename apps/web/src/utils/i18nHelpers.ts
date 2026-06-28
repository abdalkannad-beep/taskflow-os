export type Locale = 'ar' | 'en';

export function pick(locale: Locale, ar: string, en: string) {
  return locale === 'ar' ? ar : en;
}

export function formatLocalDate(value: string | Date, locale: Locale) {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleString(locale === 'ar' ? 'ar-QA' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

export function formatMonthYear(value: Date, locale: Locale) {
  return value.toLocaleString(locale === 'ar' ? 'ar-QA' : 'en-US', { month: 'long', year: 'numeric' });
}
