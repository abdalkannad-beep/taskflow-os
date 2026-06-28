import { useTaskStore } from '../../store/taskStore';
import { todayKey } from '../../utils/date';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

export function ProductivityHeatmap() {
  const { locale } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const days = Array.from({ length: 84 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (83 - i));
    const key = todayKey(d);
    const count = tasks.filter((t) => t.completedAt && todayKey(new Date(t.completedAt)) === key).length;
    return { key, count };
  });
  return <div className="card"><div className="section-title"><h2>{pick(locale, 'خريطة الإنتاجية', 'Productivity heatmap')}</h2><span>{pick(locale, 'آخر 12 أسبوعًا', 'Last 12 weeks')}</span></div><div className="heatmap">{days.map((d) => <span key={d.key} title={`${d.key}: ${d.count}`} className={`heat c${Math.min(4, d.count)}`}/>)}</div></div>;
}
