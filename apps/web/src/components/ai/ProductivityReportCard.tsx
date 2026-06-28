import { useState } from 'react';
import { BrainCircuit } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useTaskStore } from '../../store/taskStore';
import { useAiStore } from '../../store/aiStore';
import { requestReport } from '../../services/aiCoreService';
export function ProductivityReportCard(){
 const {locale}=useI18n(); const tasks=useTaskStore(s=>s.tasks); const report=useAiStore(s=>s.lastReport); const setReport=useAiStore(s=>s.setReport); const [loading,setLoading]=useState(false);
 async function run(){ setLoading(true); setReport(await requestReport(tasks, locale)); setLoading(false); }
 return <div className="card ai-card"><div className="section-title"><h2><BrainCircuit size={18}/> {locale==='ar'?'تقرير الإنتاجية':'Productivity report'}</h2><button className="btn" onClick={run}>{loading?'...':locale==='ar'?'تحليل':'Analyze'}</button></div>{report ? <><div className="score-ring"><span>{report.score}</span><small>/100</small></div><h3>{report.profile}</h3><p className="muted">{report.summary}</p><div className="signal-grid">{report.signals.map(s=><span key={s}>{s}</span>)}</div>{report.next_actions.map(a=><p className="recommendation" key={a}>→ {a}</p>)}</> : <p className="muted">{locale==='ar'?'احصل على تحليل مختصر لمستوى إنجازك.':'Get a compact analysis of your productivity.'}</p>}</div>
}
