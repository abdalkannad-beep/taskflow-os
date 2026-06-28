import { useEffect } from 'react';
import { Brain, CalendarRange, TrendingUp } from 'lucide-react';
import { AnalyticsScoreRing } from '../components/analytics/AnalyticsScoreRing';
import { AnalyticsTrendChart } from '../components/analytics/AnalyticsTrendChart';
import { AnalyticsCategoryBreakdown } from '../components/analytics/AnalyticsCategoryBreakdown';
import { AIInsightsPanel } from '../components/analytics/AIInsightsPanel';
import { ProductivityHeatmapPro } from '../components/analytics/ProductivityHeatmapPro';
import { useAnalyticsStore } from '../store/analyticsStore';
import type { AnalyticsRange } from '../types/analytics';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

const ranges: AnalyticsRange[] = ['week', 'month', 'quarter', 'year'];
const rangeLabels: Record<AnalyticsRange, { ar: string; en: string }> = {
  week: { ar: 'أسبوع', en: 'Week' },
  month: { ar: 'شهر', en: 'Month' },
  quarter: { ar: 'ربع سنة', en: 'Quarter' },
  year: { ar: 'سنة', en: 'Year' }
};

export function AnalyticsPage() {
  const { locale } = useI18n();
  const range = useAnalyticsStore((state) => state.range);
  const setRange = useAnalyticsStore((state) => state.setRange);
  const report = useAnalyticsStore((state) => state.report);
  const loading = useAnalyticsStore((state) => state.loading);
  const refresh = useAnalyticsStore((state) => state.refresh);
  useEffect(() => { void refresh(); }, [range]);
  return (
    <div className="page analytics-page">
      <div className="hero-card">
        <div><span className="eyebrow"><Brain size={16}/> {pick(locale, 'تحليلات ذكية', 'Smart analytics')}</span><h1>{pick(locale, 'التحليلات والرؤى الذكية', 'Analytics and AI insights')}</h1><p>{pick(locale, 'افهم نمط إنجازك، المخاطر، التصنيفات، إيقاع التركيز، والتقدم الأسبوعي من لوحة واحدة.', 'Understand your completion pattern, risks, categories, focus rhythm, and weekly progress from one dashboard.')}</p></div>
        <div className="range-tabs">{ranges.map((item) => <button key={item} className={range === item ? 'active' : ''} onClick={() => setRange(item)}><CalendarRange size={15}/>{pick(locale, rangeLabels[item].ar, rangeLabels[item].en)}</button>)}</div>
      </div>
      <div className="analytics-grid">
        <AnalyticsScoreRing summary={report.summary}/>
        <section className="panel mini-metrics">
          <div><TrendingUp/><span>{pick(locale, 'المكتملة', 'Completed')}</span><strong>{report.summary.completedTasks}</strong></div>
          <div><TrendingUp/><span>{pick(locale, 'الإجمالي', 'Total')}</span><strong>{report.summary.totalTasks}</strong></div>
          <div><TrendingUp/><span>{pick(locale, 'المتأخرة', 'Overdue')}</span><strong>{report.summary.overdueTasks}</strong></div>
          <div><TrendingUp/><span>{pick(locale, 'التركيز', 'Focus')}</span><strong>{report.summary.focusMinutes} {pick(locale, 'د', 'm')}</strong></div>
        </section>
      </div>
      {loading && <p className="muted">{pick(locale, 'جاري تحديث التحليلات...', 'Updating analytics...')}</p>}
      <div className="two-col"><AnalyticsTrendChart points={report.series}/><AIInsightsPanel insights={report.insights}/></div>
      <div className="two-col"><ProductivityHeatmapPro points={report.heatmap}/><AnalyticsCategoryBreakdown items={report.categoryBreakdown}/></div>
    </div>
  );
}
