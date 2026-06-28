import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useTaskStore } from '../../store/taskStore';
import { useAiStore } from '../../store/aiStore';
import { requestPlan } from '../../services/aiCoreService';
export function SmartPlanner(){
 const {locale}=useI18n(); const tasks=useTaskStore(s=>s.tasks); const plan=useAiStore(s=>s.lastPlan); const setPlan=useAiStore(s=>s.setPlan); const [loading,setLoading]=useState(false);
 async function run(){ setLoading(true); setPlan(await requestPlan(tasks, locale, 240)); setLoading(false); }
 return <div className="card ai-card"><div className="section-title"><h2><CalendarClock size={18}/> {locale==='ar'?'مخطط اليوم الذكي':'Smart day planner'}</h2><button className="primary-btn" onClick={run}>{loading?'...':locale==='ar'?'رتب يومي':'Plan my day'}</button></div>{plan ? <><p className="muted">{plan.summary}</p><div className="plan-list">{plan.blocks.map((b,i)=><div className={`plan-block ${b.kind}`} key={i}><b>{b.title}</b><span>{b.start?.slice(11,16)} → {b.end?.slice(11,16)}</span><small>{b.reason}</small></div>)}</div>{plan.recommendations.map((r,i)=><p className="recommendation" key={i}>✓ {r}</p>)}</> : <p className="muted">{locale==='ar'?'اضغط الزر لبناء خطة عمل ذكية من مهامك الحالية.':'Click the button to build a smart work plan from your tasks.'}</p>}</div>
}
