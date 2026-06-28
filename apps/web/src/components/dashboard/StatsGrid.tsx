import { useTaskStore } from '../../store/taskStore';
import { isToday, isOverdue } from '../../utils/date';
import { useI18n } from '../../i18n/useI18n';

export function StatsGrid() {
  const tasks = useTaskStore((s) => s.tasks);
  const { t } = useI18n();
  const stats = [
    [t('total'), tasks.length],
    [t('today'), tasks.filter((x) => isToday(x.dueAt)).length],
    [t('study'), tasks.filter((x) => x.category === 'study').length],
    [t('institute'), tasks.filter((x) => x.category === 'institute').length],
    [t('work'), tasks.filter((x) => x.category === 'work').length],
    [t('completed'), tasks.filter((x) => x.status === 'done').length],
    [t('overdue'), tasks.filter((x) => x.status !== 'done' && isOverdue(x.dueAt)).length]
  ];
  return <div className="grid stats stats-contexts">{stats.map(([label, value]) => <div className="card" key={label}><div className="stat-label">{label}</div><div className="stat-value">{value}</div></div>)}</div>;
}
