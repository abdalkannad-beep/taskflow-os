import { CheckCircle2, Plus } from 'lucide-react';
import { useState } from 'react';
import { useProductivityStore } from '../../store/productivityStore';
import { todayKey } from '../../utils/date';

const periodLabel: Record<string,string> = { morning:'صباحي', evening:'مسائي' };
export function RoutineBuilder() {
  const routines = useProductivityStore((state) => state.routines);
  const addRoutineStep = useProductivityStore((state) => state.addRoutineStep);
  const toggleRoutineStepToday = useProductivityStore((state) => state.toggleRoutineStepToday);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const today = todayKey(new Date());
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">الروتين</p><h2>أنظمة صباحية ومسائية</h2></div></div><div className="routine-grid">{routines.map((routine)=><article className="routine-card" key={routine.id}><h3>{routine.title}</h3><span className="badge">{periodLabel[routine.period] || routine.period}</span>{routine.steps.map((step)=>{ const done = step.doneDates.includes(today); return <button className={`routine-step ${done?'done':''}`} key={step.id} onClick={()=>toggleRoutineStepToday(routine.id, step.id)}><CheckCircle2 size={16}/><span>{step.title}</span><small>{step.minutes}د</small></button>; })}<div className="routine-add"><input className="input" value={drafts[routine.id] || ''} onChange={(e)=>setDrafts({...drafts, [routine.id]: e.target.value})} placeholder="خطوة جديدة"/><button className="btn" onClick={()=>{ const text=drafts[routine.id]?.trim(); if(text){ addRoutineStep(routine.id,text,5); setDrafts({...drafts,[routine.id]:''}); }}}><Plus size={16}/></button></div></article>)}</div></section>;
}
