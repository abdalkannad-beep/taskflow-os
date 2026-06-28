import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useProductivityStore } from '../../store/productivityStore';

export function GoalTracker() {
  const goals = useProductivityStore((state) => state.goals);
  const addGoal = useProductivityStore((state) => state.addGoal);
  const updateGoalProgress = useProductivityStore((state) => state.updateGoalProgress);
  const [title, setTitle] = useState('');
  const [target, setTarget] = useState(10);
  const [unit, setUnit] = useState('ساعات');
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">الأهداف الذكية</p><h2>نتائج قابلة للقياس</h2></div></div><div className="goal-form"><input className="input" value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="عنوان الهدف"/><input className="input compact" type="number" value={target} onChange={(e)=>setTarget(Number(e.target.value))}/><input className="input compact" value={unit} onChange={(e)=>setUnit(e.target.value)}/><button className="primary-btn" onClick={()=>{ if(title.trim()){ addGoal(title,target,unit); setTitle(''); }}}><Plus size={16}/> إضافة</button></div><div className="goal-list">{goals.map((goal)=>{ const percent = Math.min(100, Math.round((goal.currentValue / goal.targetValue) * 100)); return <article className="goal-item" key={goal.id}><div><strong>{goal.title}</strong><p>{goal.currentValue}/{goal.targetValue} {goal.unit}</p><div className="progress"><span style={{width:`${percent}%`}}/></div></div><div className="goal-actions"><button className="btn" onClick={()=>updateGoalProgress(goal.id,1)}>+1</button><button className="btn" onClick={()=>updateGoalProgress(goal.id,-1)}>-1</button></div></article>; })}</div></section>;
}
