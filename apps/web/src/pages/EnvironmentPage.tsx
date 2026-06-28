import { EnvironmentControlPanel } from '../components/environment/EnvironmentControlPanel';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function EnvironmentPage() {
  const { t, locale } = useI18n();
  return <section className="page">
    <div className="page-header">
      <div className="hero">
        <p className="eyebrow">{pick(locale, 'المرحلة 7', 'Sprint 7')}</p>
        <h1>{t('environment')}</h1>
        <p>{t('environmentPageIntro')}</p>
      </div>
    </div>
    <EnvironmentControlPanel />
  </section>;
}
