import { useTaskStore } from '../../store/taskStore';
import { useProjectStore } from '../../store/projectStore';
import { useI18n } from '../../i18n/useI18n';
import type { TaskCategory } from '../../types/task';
const priorities = ['all','low','medium','high','urgent'] as const;
const statuses = ['all','todo','doing','review','paused','done'] as const;
const dates = ['all','today','upcoming','overdue'] as const;
const categories: ('all' | TaskCategory)[] = ['all','study','institute','work','health','home','finance','personal','project','meeting','travel','other'];
export function TaskFilters() {
  const { t } = useI18n();
  const filters = useTaskStore((state) => state.filters);
  const setFilters = useTaskStore((state) => state.setFilters);
  const projects = useProjectStore(s=>s.projects);
  return <div className="filters-panel filters-panel-extended">
    <input className="input search-input" value={filters.query} onChange={e=>setFilters({query:e.target.value})} placeholder={t('searchPlaceholder')} />
    <select className="input" value={filters.category} onChange={e=>setFilters({category:e.target.value as any})}>{categories.map(c=><option key={c} value={c}>{t(c)}</option>)}</select>
    <select className="input" value={filters.status} onChange={e=>setFilters({status:e.target.value as any})}>{statuses.map(s=><option key={s} value={s}>{t(s)}</option>)}</select>
    <select className="input" value={filters.priority} onChange={e=>setFilters({priority:e.target.value as any})}>{priorities.map(p=><option key={p} value={p}>{t(p)}</option>)}</select>
    <select className="input" value={filters.date} onChange={e=>setFilters({date:e.target.value as any})}>{dates.map(d=><option key={d} value={d}>{t(d)}</option>)}</select>
    <select className="input" value={filters.projectId} onChange={e=>setFilters({projectId:e.target.value})}><option value="all">{t('allProjects')}</option>{projects.map(p=><option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}</select>
  </div>
}
