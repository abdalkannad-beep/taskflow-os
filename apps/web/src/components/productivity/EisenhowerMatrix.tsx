import { useMemo } from 'react';
import { mapTaskToMatrix } from '../../engines/productivitySuiteEngine';
import { useTaskStore } from '../../store/taskStore';

const labels = {
  urgentImportant: ['نفّذ الآن', 'عاجل + مهم'],
  importantNotUrgent: ['جدولها', 'مهمة وليست عاجلة'],
  urgentNotImportant: ['فوّضها', 'عاجلة وأقل أهمية'],
  notUrgentNotImportant: ['لاحقًا / حذف', 'أولوية منخفضة']
} as const;

export function EisenhowerMatrix() {
  const allTasks = useTaskStore((state) => state.tasks);
  const tasks = useMemo(() => allTasks.filter((task) => task.status !== 'done'), [allTasks]);
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">مصفوفة آيزنهاور</p><h2>قرارات الأولوية</h2></div></div><div className="matrix-grid">{Object.entries(labels).map(([key, [title, subtitle]]) => { const items = tasks.filter((task) => mapTaskToMatrix(task) === key); return <div className={`matrix-cell ${key}`} key={key}><strong>{title}</strong><span>{subtitle}</span>{items.slice(0,5).map((task)=><p key={task.id}>{task.title}</p>)}</div>; })}</div></section>;
}
