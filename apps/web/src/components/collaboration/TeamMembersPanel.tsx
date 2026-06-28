import { Crown, Shield, UserCheck, UserMinus, Wifi } from 'lucide-react';
import { useCollaborationStore } from '../../store/collaborationStore';
import type { MemberRole } from '../../types/collaboration';
import { initials } from '../../utils/mentions';
import { useI18n } from '../../i18n/useI18n';
import { formatLocalDate } from '../../utils/i18nHelpers';

const roleIcon: Record<MemberRole, any> = { owner: Crown, admin: Shield, editor: UserCheck, viewer: Wifi };

export function TeamMembersPanel() {
  const { t, locale } = useI18n();
  const members = useCollaborationStore((s) => s.members);
  const updateRole = useCollaborationStore((s) => s.updateRole);
  const remove = useCollaborationStore((s) => s.removeMember);
  return <section className="pro-card collab-card"><div className="section-title"><h2>{t('teamMembers')}</h2><span className="badge">{members.filter((m) => m.online).length} {t('online')}</span></div><div className="member-list">{members.map((member) => { const Icon = roleIcon[member.role]; return <div className="member-row" key={member.id}><div className="avatar">{member.avatar || initials(member.name)}</div><div className="member-main"><strong>{member.name}</strong><span>{member.email}</span><small>{member.online ? t('online') : t('lastSeen')} · {formatLocalDate(member.lastSeen, locale)}</small></div><Icon size={18}/><select className="input compact" value={member.role} onChange={(e) => updateRole(member.id, e.target.value as MemberRole)} disabled={member.role === 'owner'}><option value="owner">{t('owner')}</option><option value="admin">{t('admin')}</option><option value="editor">{t('editor')}</option><option value="viewer">{t('viewer')}</option></select>{member.role !== 'owner' && <button className="icon-btn danger" onClick={() => remove(member.id)}><UserMinus size={18}/></button>}</div>; })}</div></section>;
}
