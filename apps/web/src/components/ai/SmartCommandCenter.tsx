import { useState } from 'react';
import { TerminalSquare } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useTaskStore } from '../../store/taskStore';
import { useAiStore } from '../../store/aiStore';
import { sendSmartCommand } from '../../services/aiCoreService';
export function SmartCommandCenter(){
 const {locale}=useI18n(); const tasks=useTaskStore(s=>s.tasks); const addTask=useTaskStore(s=>s.addTask); const cmd=useAiStore(s=>s.lastCommand); const setCmd=useAiStore(s=>s.setCommand); const [text,setText]=useState(locale==='ar'?'رتب يومي':'plan my day'); const [loading,setLoading]=useState(false);
 async function run(){ setLoading(true); const res=await sendSmartCommand(text,tasks,locale); setCmd(res); if(res.actions[0]?.type==='create_task') addTask(res.actions[0].payload); setLoading(false); }
 return <div className="card ai-card wide"><div className="section-title"><h2><TerminalSquare size={18}/> {locale==='ar'?'مركز الأوامر الذكي':'Smart command center'}</h2></div><div className="command-line"><input className="input" value={text} onChange={e=>setText(e.target.value)} placeholder={locale==='ar'?'مثال: أضف اجتماعًا غدًا الساعة 10':'Example: add meeting tomorrow at 10'} /><button className="primary-btn" onClick={run}>{loading?'...':locale==='ar'?'تنفيذ':'Run'}</button></div>{cmd && <div className="ai-result"><b>{cmd.intent}</b><span>{cmd.answer}</span><small>{locale==='ar'?`${cmd.actions.length} إجراءات`:`${cmd.actions.length} action(s)`}</small></div>}</div>
}
