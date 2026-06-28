import { Activity, Trash2 } from 'lucide-react';
import { useActivityStore } from '../store/activityStore';
import { useI18n } from '../i18n/useI18n';
import { formatLocalDate, pick } from '../utils/i18nHelpers';

export function ActivityPage() {
  const { locale } = useI18n();
  const events = useActivityStore((s) => s.events);
  const clear = useActivityStore((s) => s.clear);
  return <section className="page"><div className="page-head"><div><p className="eyebrow">{pick(locale, 'سجل التدقيق', 'Audit log')}</p><h1>{pick(locale, 'سجل النشاط', 'Activity log')}</h1><p className="muted">{pick(locale, 'خط زمني محلي يعرض أهم العمليات داخل التطبيق.', 'A local timeline of the most important actions inside the app.')}</p></div><button className="btn" onClick={clear}><Trash2 size={16}/> {pick(locale, 'مسح السجل', 'Clear log')}</button></div><div className="timeline-list">{events.length === 0 ? <article className="card"><Activity/> {pick(locale, 'لا يوجد نشاط حتى الآن.', 'No activity yet.')}</article> : events.map((e) => <article className="timeline-item" key={e.id}><span className="dot"/><div><strong>{e.title}</strong><p>{e.description || e.kind}</p><small>{formatLocalDate(e.createdAt, locale)}</small></div></article>)}</div></section>;
}
