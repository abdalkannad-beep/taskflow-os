import { useI18n } from '../i18n/useI18n';

export function PlaceholderPage({ name }: { name: string }) {
  const { t } = useI18n();
  return <div className="card"><div className="hero"><h1>{t(name as never)}</h1><p>{t('tagLine')}</p></div></div>;
}
