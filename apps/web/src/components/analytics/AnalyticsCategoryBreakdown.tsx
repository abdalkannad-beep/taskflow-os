import type { CategoryBreakdownItem } from '../../types/analytics';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

export function AnalyticsCategoryBreakdown({ items }: { items: CategoryBreakdownItem[] }) {
  const { t, locale } = useI18n();
  return (
    <section className="panel">
      <div className="section-title"><h2>{pick(locale, 'تفصيل التصنيفات', 'Category breakdown')}</h2><span>{items.length}</span></div>
      <div className="category-breakdown">
        {items.length === 0 && <p className="muted">{pick(locale, 'لا توجد تصنيفات حتى الآن.', 'No categories yet.')}</p>}
        {items.map((item) => <div className="category-row" key={item.label}>
          <div><strong>{t(item.label as any)}</strong><span>{item.completed}/{item.total}</span></div>
          <div className="progress"><span style={{ width: `${item.completionRate}%` }}/></div>
          <b>{item.completionRate}%</b>
        </div>)}
      </div>
    </section>
  );
}
