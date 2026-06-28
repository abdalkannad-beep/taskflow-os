import { Users, MessageSquare, UserPlus, Activity } from 'lucide-react';
import { useCollaborationStore } from '../../store/collaborationStore';
import { useI18n } from '../../i18n/useI18n';
export function CollaborationStats(){
 const {t}=useI18n(); const members=useCollaborationStore(s=>s.members); const comments=useCollaborationStore(s=>s.comments); const invites=useCollaborationStore(s=>s.invites); const events=useCollaborationStore(s=>s.events);
 const data=[['members',members.length,Users],['comments',comments.length,MessageSquare],['invites',invites.filter(i=>i.status==='pending').length,UserPlus],['events',events.length,Activity]] as const;
 return <div className="suite-widgets">{data.map(([key,value,Icon])=><div className="suite-widget cyan" key={key}><Icon size={20}/><span>{t(key)}</span><strong>{value}</strong><p>{t(key+'Hint' as any)}</p></div>)}</div>
}
