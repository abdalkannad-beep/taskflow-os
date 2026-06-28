import { Bell, MessageCircle, UserPlus, ShieldCheck, Radio } from 'lucide-react';
import { useCollaborationStore } from '../../store/collaborationStore';
import { useI18n } from '../../i18n/useI18n';
import { formatLocalDate, pick } from '../../utils/i18nHelpers';

const icons: any = { comment: MessageCircle, mention: Bell, invite: UserPlus, role: ShieldCheck, presence: Radio, handoff: Bell };

export function ActivityFeedPanel() {
  const { t, locale } = useI18n();
  const events = useCollaborationStore((s) => s.events);
  return <section className="pro-card collab-card"><div className="section-title"><h2>{t('teamActivity')}</h2><span className="badge">{pick(locale, 'مباشر', 'Live')}</span></div><div className="collab-feed">{events.slice(0, 12).map((event) => { const Icon = icons[event.type] || Bell; return <div className="feed-row" key={event.id}><div className="feed-icon"><Icon size={16}/></div><div><strong>{event.title}</strong><p>{event.body}</p><small>{formatLocalDate(event.createdAt, locale)}</small></div></div>; })}</div></section>;
}
