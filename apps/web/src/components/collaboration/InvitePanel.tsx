import { useState } from 'react';
import { MailPlus } from 'lucide-react';
import { useCollaborationStore } from '../../store/collaborationStore';
import type { MemberRole } from '../../types/collaboration';
import { useI18n } from '../../i18n/useI18n';
export function InvitePanel(){
  const {t}=useI18n(); const [email,setEmail]=useState(''); const [role,setRole]=useState<MemberRole>('editor'); const selectedProjectId=useCollaborationStore(s=>s.selectedProjectId); const invite=useCollaborationStore(s=>s.inviteMember); const invites=useCollaborationStore(s=>s.invites);
  function submit(){ if(!email.includes('@')) return; invite(selectedProjectId,email,role); setEmail(''); }
  return <section className="pro-card collab-card"><div className="section-title"><h2>{t('invitePeople')}</h2><MailPlus size={20}/></div><div className="invite-form"><input className="input" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/><select className="input compact" value={role} onChange={e=>setRole(e.target.value as MemberRole)}><option value="admin">{t('admin')}</option><option value="editor">{t('editor')}</option><option value="viewer">{t('viewer')}</option></select><button className="primary-btn" onClick={submit}>{t('sendInvite')}</button></div><div className="invite-list">{invites.slice(0,5).map(i=><div className="invite-row" key={i.id}><span>{i.email}</span><small>{t(i.role)} · {t(i.status)}</small></div>)}</div></section>
}
