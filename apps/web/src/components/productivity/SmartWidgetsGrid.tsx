import { buildSmartWidgets } from '../../engines/productivitySuiteEngine';
import { useHabitStore } from '../../store/habitStore';
import { useTaskStore } from '../../store/taskStore';
import { todayKey } from '../../utils/date';

export function SmartWidgetsGrid() {
  const tasks = useTaskStore((state) => state.tasks);
  const habits = useHabitStore((state) => state.habits);
  const today = todayKey(new Date());
  const completedHabits = habits.reduce((count, habit) => count + habit.logs.filter((log) => log.date === today).length, 0);
  const widgets = buildSmartWidgets(tasks, completedHabits);
  return <div className="suite-widgets">{widgets.map((widget)=><article className={`suite-widget ${widget.tone}`} key={widget.id}><span>{widget.title}</span><strong>{widget.value}</strong><p>{widget.detail}</p></article>)}</div>;
}
