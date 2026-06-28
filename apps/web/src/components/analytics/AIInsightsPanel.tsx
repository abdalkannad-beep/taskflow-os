import type { ProductivityInsight } from '../../types/analytics';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

export function AIInsightsPanel({ insights }: { insights: ProductivityInsight[] }) {
  const { locale } = useI18n();
  return (
    <section className="panel">
      <div className="section-title"><h2>{pick(locale, 'الرؤى الذكية', 'AI insights')}</h2><span>{insights.length}</span></div>
      <div className="insight-list">
        {insights.map((insight) => <article className={`insight ${insight.tone}`} key={insight.id}>
          <strong>{insight.title}</strong>
          <p>{insight.detail}</p>
          <small>{pick(locale, 'الأثر', 'Impact')} {insight.scoreImpact > 0 ? '+' : ''}{insight.scoreImpact}</small>
        </article>)}
      </div>
    </section>
  );
}
