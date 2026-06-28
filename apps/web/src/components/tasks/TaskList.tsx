import { BellRing, CheckCircle2, Circle, Clock, Layers3, Trash2 } from 'lucide-react';
import { useTaskStore } from '../../store/taskStore';
import { useProjectStore } from '../../store/projectStore';
import { filterTasks, getProject, isOverdue } from '../../utils/taskSelectors';
import { useI18n } from '../../i18n/useI18n';
import { formatLocalDate, pick } from '../../utils/i18nHelpers';

export function TaskList() {
  const { t, locale } = useI18n();
  const tasks = useTaskStore((state) => state.tasks);
  const filters = useTaskStore((state) => state.filters);
  const toggleDone = useTaskStore((state) => state.toggleDone);
  const removeTask = useTaskStore((state) => state.removeTask);
  const moveTask = useTaskStore((state) => state.moveTask);
  const resetTasks = useTaskStore((state) => state.resetTasks);
  const projects = useProjectStore((s) => s.projects);
  const shown = filterTasks(tasks, filters).sort((a, b) => new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime());
  return <div className="task-list">
    {shown.map((task) => {
      const project = getProject(projects, task.projectId);
      return <article className={`task-card priority-${task.priority} context-${task.category} ${task.status === 'done' ? 'done' : ''}`} key={task.id} data-task-id={task.id}>
        <button type="button" className="icon-btn" onClick={() => toggleDone(task.id)} aria-label={pick(locale, 'تبديل الحالة', 'Toggle status')}>{task.status === 'done' ? <CheckCircle2/> : <Circle/>}</button>
        <div className="task-main"><div className="task-title-row"><h3>{task.title}</h3><span className={`badge ${task.priority}`}>{t(task.priority)}</span><span className={`badge context-badge ${task.category}`}><Layers3 size={12}/>{t(task.category)}</span></div>
        <p className="muted">{project ? `${project.icon} ${project.name} · ` : ''}<Clock size={14}/> {formatLocalDate(task.dueAt, locale)} {isOverdue(task) ? ` · ${t('overdue')}` : ''}</p>
        <p className="muted reminder-line"><BellRing size={14}/> {pick(locale, 'التذكير:', 'Reminder:')} {formatLocalDate(task.reminderAt || task.dueAt, locale)}</p>
        {task.notes && <p>{task.notes}</p>}<div className="tag-row">{task.tags.map((tag) => <span className="tag" key={tag}>#{tag}</span>)}</div></div>
        <select className="input compact" value={task.status} onChange={(e) => moveTask(task.id, e.target.value as any)} aria-label={pick(locale, 'حالة المهمة', 'Task status')}><option value="todo">{t('todo')}</option><option value="doing">{t('doing')}</option><option value="review">{t('review')}</option><option value="paused">{t('paused')}</option><option value="done">{t('done')}</option></select>
        <button type="button" className="icon-btn danger" onClick={() => removeTask(task.id)} aria-label={t('delete')}><Trash2/></button>
      </article>;
    })}
    {!shown.length && <div className="empty-state"><p>{t('noTasks')}</p><button type="button" className="btn" onClick={resetTasks}>{pick(locale, 'استعادة مهام تجريبية', 'Restore demo tasks')}</button></div>}
  </div>;
}
