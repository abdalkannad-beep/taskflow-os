import { addDays, format, startOfWeek } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useTaskStore } from '../../store/taskStore';

export function WeeklyPlannerBoard() {
  const tasks = useTaskStore((state) => state.tasks);
  const start = startOfWeek(new Date(), { weekStartsOn: 6 });
  const days = Array.from({ length: 7 }, (_, index) => addDays(start, index));
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">المخطط الأسبوعي</p><h2>خريطة عبء سبعة أيام</h2></div></div><div className="week-board">{days.map((day) => { const key = format(day, 'yyyy-MM-dd'); const dayTasks = tasks.filter((task) => task.dueAt.startsWith(key)); return <div className="week-day" key={key}><strong>{format(day, 'EEE', { locale: ar })}</strong><span>{format(day, 'd MMM', { locale: ar })}</span><div>{dayTasks.slice(0,4).map((task)=><p key={task.id}>{task.title}</p>)}</div><small>{dayTasks.length} مهام</small></div>; })}</div></section>;
}
