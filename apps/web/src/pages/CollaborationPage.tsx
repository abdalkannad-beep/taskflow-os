import { UsersRound } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { CollaborationStats } from '../components/collaboration/CollaborationStats';
import { TeamMembersPanel } from '../components/collaboration/TeamMembersPanel';
import { InvitePanel } from '../components/collaboration/InvitePanel';
import { CommentsPanel } from '../components/collaboration/CommentsPanel';
import { ActivityFeedPanel } from '../components/collaboration/ActivityFeedPanel';
import { pick } from '../utils/i18nHelpers';

export function CollaborationPage() {
  const { t, locale } = useI18n();
  return <div className="page collaboration-page"><div className="page-header"><div className="hero"><p className="eyebrow">{pick(locale, 'المرحلة 9', 'Sprint 9')}</p><h1>{t('collaborationTitle')}</h1><p>{t('collaborationIntro')}</p></div><button className="primary-btn"><UsersRound size={18}/>{t('workspaceLive')}</button></div><CollaborationStats/><div className="collab-layout"><div className="collab-main"><CommentsPanel/><TeamMembersPanel/></div><div className="collab-side"><InvitePanel/><ActivityFeedPanel/></div></div></div>;
}
