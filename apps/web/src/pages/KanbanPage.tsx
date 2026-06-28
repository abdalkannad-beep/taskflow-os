import { useTaskStore } from '../store/taskStore';
import { statusColumns } from '../utils/taskSelectors';
import { useI18n } from '../i18n/useI18n';
import { formatLocalDate, pick } from '../utils/i18nHelpers';

export function KanbanPage() {
  const { t, locale } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const moveTask = useTaskStore((s) => s.moveTask);
  return (
    <section className="page">
      <header className="page-header"><div><p className="eyebrow">{pick(locale, 'سير عمل بصري', 'Visual workflow')}</p><h1>{t('kanban')}</h1></div></header>
      <div className="kanban-board">
        {statusColumns.map((status) => <div className="kanban-column" key={status} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const id = e.dataTransfer.getData('text/task-id'); if (id) moveTask(id, status); }}><h3>{t(status)}</h3>{tasks.filter((task) => task.status === status).map((task) => <div className={`kanban-card priority-${task.priority}`} key={task.id} draggable onDragStart={(e) => e.dataTransfer.setData('text/task-id', task.id)}><strong>{task.title}</strong><p>{formatLocalDate(task.dueAt, locale)}</p><span className="badge">{t(task.priority)}</span></div>)}</div>)}
      </div>
    </section>
  );
}
