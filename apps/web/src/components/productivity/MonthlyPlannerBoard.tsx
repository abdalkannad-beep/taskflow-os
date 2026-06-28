import { addDays, endOfMonth, format, startOfMonth } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useTaskStore } from '../../store/taskStore';

export function MonthlyPlannerBoard() {
  const tasks = useTaskStore((state) => state.tasks);
  const start = startOfMonth(new Date());
  const end = endOfMonth(new Date());
  const days = [];
  for (let day = start; day <= end; day = addDays(day, 1)) days.push(day);
  return <section className="pro-card suite-card"><div className="section-title"><div><p className="eyebrow">المخطط الشهري</p><h2>{format(new Date(), 'MMMM yyyy', { locale: ar })}</h2></div></div><div className="month-board">{days.map((day) => { const key = format(day, 'yyyy-MM-dd'); const count = tasks.filter((task) => task.dueAt.startsWith(key)).length; return <div className={`month-cell ${count ? 'has-work' : ''}`} key={key}><span>{format(day, 'd')}</span>{count ? <small>{count}</small> : null}</div>; })}</div></section>;
}
