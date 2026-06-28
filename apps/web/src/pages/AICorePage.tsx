import { NaturalTaskComposer } from '../components/ai/NaturalTaskComposer';
import { ProductivityReportCard } from '../components/ai/ProductivityReportCard';
import { SmartCommandCenter } from '../components/ai/SmartCommandCenter';
import { SmartPlanner } from '../components/ai/SmartPlanner';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function AICorePage() {
  const { locale } = useI18n();
  return <section className="page"><header className="page-header"><div><p className="eyebrow">{pick(locale, 'المرحلة 6', 'Sprint 6')}</p><h1>{pick(locale, 'نواة الذكاء الاصطناعي', 'AI Core')}</h1><p className="muted">{pick(locale, 'مساعد يتحكم بالمهام، يخطط اليوم، ويحلل الإنتاجية.', 'An assistant that creates tasks, plans the day, and analyzes productivity.')}</p></div></header><div className="ai-grid"><NaturalTaskComposer/><SmartPlanner/><ProductivityReportCard/><SmartCommandCenter/></div></section>;
}
