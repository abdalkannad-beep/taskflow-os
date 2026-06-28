import type { Task } from '../types/task';
import type { Project } from '../types/project';
import type { TaskFilters } from '../store/taskStore';

export function isToday(dateText: string) { const d = new Date(dateText); const n = new Date(); return d.getFullYear()===n.getFullYear() && d.getMonth()===n.getMonth() && d.getDate()===n.getDate(); }
export function isOverdue(task: Task) { return task.status !== 'done' && new Date(task.dueAt).getTime() < Date.now(); }
export function isUpcoming(task: Task) { return task.status !== 'done' && new Date(task.dueAt).getTime() >= Date.now(); }
export function filterTasks(tasks: Task[], filters: TaskFilters) {
  const q = filters.query.trim().toLowerCase();
  return tasks.filter(t => {
    if (q && ![t.title,t.notes,...t.tags].join(' ').toLowerCase().includes(q)) return false;
    if (filters.status !== 'all' && t.status !== filters.status) return false;
    if (filters.priority !== 'all' && t.priority !== filters.priority) return false;
    if (filters.category !== 'all' && t.category !== filters.category) return false;
    if (filters.projectId !== 'all' && t.projectId !== filters.projectId) return false;
    if (filters.date === 'today' && !isToday(t.dueAt)) return false;
    if (filters.date === 'upcoming' && !isUpcoming(t)) return false;
    if (filters.date === 'overdue' && !isOverdue(t)) return false;
    return true;
  });
}
export function taskScore(t: Task) { const priority = {urgent:100, high:70, medium:40, low:10}[t.priority]; const urgency = Math.max(0, 100 - Math.floor((new Date(t.dueAt).getTime() - Date.now())/60000)); return priority + urgency + Math.min(80, t.estimatedMinutes); }
export function getProject(projects: Project[], id?: string) { return projects.find(p=>p.id===id); }
export const statusColumns = ['todo','doing','review','paused','done'] as const;

export function scoreTask(t: Task) { return taskScore(t); }
