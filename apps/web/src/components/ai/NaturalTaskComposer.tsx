import { useState } from 'react';
import { Wand2, Plus } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { parseNaturalTask } from '../../services/aiCoreService';
import { useTaskStore } from '../../store/taskStore';
import { useAiStore } from '../../store/aiStore';
export function NaturalTaskComposer(){
 const {locale}=useI18n(); const tasks=useTaskStore(s=>s.tasks); const addTask=useTaskStore(s=>s.addTask); const last=useAiStore(s=>s.lastNaturalTask); const setLast=useAiStore(s=>s.setNaturalTask);
 const [text,setText]=useState(locale==='ar'?'أضف مهمة تقرير عاجل غداً الساعة 9':'add urgent report tomorrow at 9'); const [loading,setLoading]=useState(false);
 async function parse(){ setLoading(true); setLast(await parseNaturalTask(text, locale, tasks)); setLoading(false); }
 function add(){ if(last){ addTask(last.task); setText(''); } }
 return <div className="card ai-card"><div className="section-title"><h2><Wand2 size={18}/> {locale==='ar'?'إنشاء مهمة باللغة الطبيعية':'Natural language task'}</h2></div><textarea className="input assistant-input" value={text} onChange={e=>setText(e.target.value)} /><div className="row-actions"><button className="primary-btn" onClick={parse}>{loading?'...':locale==='ar'?'فهم النص':'Parse'}</button>{last && <button className="btn" onClick={add}><Plus size={16}/>{locale==='ar'?'إضافة المهمة':'Add task'}</button>}</div>{last && <div className="ai-result"><b>{last.task.title}</b><span>{last.explanation} · {Math.round(last.confidence*100)}%</span><small>{last.task.dueAt} · {last.task.priority} · {last.task.category}</small></div>}</div>
}
