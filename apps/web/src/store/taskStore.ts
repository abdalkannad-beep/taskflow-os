import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Task, TaskCategory, TaskDraft, TaskPriority, TaskStatus } from '../types/task';
import { createId } from '../utils/id';
import { toInputDateTime } from '../utils/date';
import { activityService } from '../services/activityService';

export interface TaskFilters { query: string; status: 'all' | TaskStatus; priority: 'all' | TaskPriority; category: 'all' | TaskCategory; projectId: 'all' | string; date: 'all' | 'today' | 'upcoming' | 'overdue'; }

interface TaskState {
  tasks: Task[];
  filters: TaskFilters;
  selectedTaskId?: string;
  addTask: (input: TaskDraft) => string;
  toggleDone: (id: string) => void;
  removeTask: (id: string) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  moveTask: (id: string, status: TaskStatus) => void;
  setFilters: (patch: Partial<TaskFilters>) => void;
  setSelectedTask: (id?: string) => void;
  clearCompleted: () => void;
  importTasks: (tasks: Task[]) => void;
  resetTasks: () => void;
}

const now = new Date();
const validCategories: TaskCategory[] = ['work','study','institute','health','home','finance','personal','project','meeting','travel','other'];

function reminderBefore(dueAt: string, minutes: number) {
  const due = new Date(dueAt).getTime();
  if (!Number.isFinite(due)) return toInputDateTime(new Date(Date.now() + 50 * 60 * 1000));
  return toInputDateTime(new Date(due - Math.max(0, minutes) * 60 * 1000));
}

function makeTask(input: Omit<Task, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }): Task {
  return { id: input.id || createId('task'), createdAt: now.toISOString(), updatedAt: now.toISOString(), ...input };
}

const seed: Task[] = [
  makeTask({ id:'task-study-demo', title: 'مذاكرة محاضرة الإحصاء', notes:'راجع الأمثلة وحل سؤالين قبل المحاضرة القادمة.', dueAt: toInputDateTime(new Date(now.getTime()+55*60*1000)), reminderAt: reminderBefore(toInputDateTime(new Date(now.getTime()+55*60*1000)), 15), estimatedMinutes:45, priority:'high', status:'todo', category:'study', projectId:'project-study', tags:['دراسة','مراجعة'], checklist:[{id:createId('check'), text:'قراءة الملخص', done:false},{id:createId('check'), text:'حل تمرينين', done:false}], reminderMinutesBefore:15, recurrence:'none', soundId:'crystal', xp:60 }),
  makeTask({ id:'task-institute-demo', title: 'حضور حصة المعهد', notes:'جهز الدفتر والملف قبل موعد الحصة.', dueAt: toInputDateTime(new Date(now.getTime()+2*60*60*1000)), reminderAt: reminderBefore(toInputDateTime(new Date(now.getTime()+2*60*60*1000)), 30), estimatedMinutes:90, priority:'urgent', status:'todo', category:'institute', projectId:'project-institute', tags:['معهد','حضور'], checklist:[], reminderMinutesBefore:30, recurrence:'weekly', soundId:'soft', xp:88 }),
  makeTask({ id:'task-work-demo', title: 'إنهاء مهمة العمل', notes:'رتب النقاط، ارفع الملف، ثم راجع التسليم.', dueAt: toInputDateTime(new Date(now.getTime()+4*60*60*1000)), reminderAt: reminderBefore(toInputDateTime(new Date(now.getTime()+4*60*60*1000)), 20), estimatedMinutes:70, priority:'high', status:'doing', category:'work', projectId:'project-work', tags:['عمل','تسليم'], checklist:[{id:createId('check'), text:'تجهيز الملف', done:false}], reminderMinutesBefore:20, recurrence:'none', soundId:'crystal', xp:64 }),
  makeTask({ id:'task-health-demo', title: 'استراحة ومشي قصير', dueAt: toInputDateTime(new Date(now.getTime()+5*60*60*1000)), reminderAt: reminderBefore(toInputDateTime(new Date(now.getTime()+5*60*60*1000)), 5), estimatedMinutes:25, priority:'medium', status:'todo', category:'health', projectId:'project-life', tags:['راحة'], checklist:[], reminderMinutesBefore:5, recurrence:'daily', soundId:'nature', xp:30 })
];

function xpFor(priority: TaskPriority, minutes: number) { const base = priority === 'urgent' ? 70 : priority === 'high' ? 50 : priority === 'medium' ? 30 : 15; return base + Math.min(60, Math.round(minutes/5)); }

function safeDateTime(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? value : fallback;
}

function normalize(input: TaskDraft): Task {
  const t = new Date().toISOString();
  const dueAt = safeDateTime(input.dueAt, toInputDateTime(new Date(Date.now() + 60 * 60 * 1000)));
  const reminderMinutesBefore = Math.max(0, input.reminderMinutesBefore ?? 10);
  const reminderAt = safeDateTime(input.reminderAt, reminderBefore(dueAt, reminderMinutesBefore));
  const estimatedMinutes = Math.max(5, Math.min(480, input.estimatedMinutes || 30));
  const category = validCategories.includes(input.category) ? input.category : 'other';
  return {
    id:createId('task'),
    title:input.title.trim(),
    notes:input.notes || '',
    dueAt,
    reminderAt,
    estimatedMinutes,
    priority:input.priority,
    status:input.status || 'todo',
    category,
    projectId:input.projectId,
    tags:input.tags || [],
    checklist:[],
    createdAt:t,
    updatedAt:t,
    reminderMinutesBefore,
    recurrence:input.recurrence || 'none',
    soundId:input.soundId || 'crystal',
    xp:xpFor(input.priority, estimatedMinutes)
  };
}

function repairTask(task: Partial<Task>): Task | null {
  if (!task || typeof task.title !== 'string' || !task.title.trim()) return null;
  const dueAt = safeDateTime(task.dueAt, toInputDateTime(new Date(Date.now() + 60 * 60 * 1000)));
  const reminderMinutesBefore = typeof task.reminderMinutesBefore === 'number' ? Math.max(0, task.reminderMinutesBefore) : 10;
  const reminderAt = safeDateTime(task.reminderAt, reminderBefore(dueAt, reminderMinutesBefore));
  const priority = ['low','medium','high','urgent'].includes(task.priority || '') ? task.priority as TaskPriority : 'medium';
  const status = ['todo','doing','review','done','paused'].includes(task.status || '') ? task.status as TaskStatus : 'todo';
  const category = validCategories.includes(task.category as TaskCategory) ? task.category as TaskCategory : 'other';
  const estimatedMinutes = Math.max(5, Math.min(480, Number(task.estimatedMinutes) || 30));
  return {
    id: task.id || createId('task'),
    title: task.title.trim(),
    notes: task.notes || '',
    dueAt,
    reminderAt,
    estimatedMinutes,
    priority,
    status,
    category,
    projectId: task.projectId,
    tags: Array.isArray(task.tags) ? task.tags : [],
    checklist: Array.isArray(task.checklist) ? task.checklist : [],
    createdAt: task.createdAt || new Date().toISOString(),
    updatedAt: task.updatedAt || new Date().toISOString(),
    completedAt: task.completedAt,
    reminderMinutesBefore,
    recurrence: task.recurrence || 'none',
    soundId: task.soundId || 'crystal',
    xp: Number(task.xp) || xpFor(priority, estimatedMinutes)
  };
}

function repairTasks(tasks: unknown): Task[] {
  if (!Array.isArray(tasks)) return seed;
  const fixed = tasks.map((task) => repairTask(task as Partial<Task>)).filter(Boolean) as Task[];
  return fixed.length ? fixed : seed;
}

export const defaultFilters: TaskFilters = { query:'', status:'all', priority:'all', category:'all', projectId:'all', date:'all' };

export const useTaskStore = create<TaskState>()(persist((set) => ({
  tasks: seed,
  filters: defaultFilters,
  addTask: (input) => {
    const task = normalize(input);
    set((s)=>({tasks:[task, ...repairTasks(s.tasks)]}));
    activityService.push('task.created', task.title, `Reminder: ${task.reminderAt || task.dueAt}`, task.id);
    return task.id;
  },
  toggleDone: (id) => set((s)=>({tasks:repairTasks(s.tasks).map(t=>t.id===id ? {...t, status:t.status==='done'?'todo':'done', completedAt:t.status==='done'?undefined:new Date().toISOString(), updatedAt:new Date().toISOString()} : t)})),
  removeTask: (id) => set((s)=>({tasks:repairTasks(s.tasks).filter(t=>t.id!==id)})),
  updateTask: (id, patch) => set((s)=>({tasks:repairTasks(s.tasks).map(t=>t.id===id ? repairTask({...t, ...patch, updatedAt:new Date().toISOString()})! : t)})),
  moveTask: (id, status) => set((s)=>({tasks:repairTasks(s.tasks).map(t=>t.id===id ? {...t, status, completedAt: status==='done'?new Date().toISOString():t.completedAt, updatedAt:new Date().toISOString()} : t)})),
  setFilters: (patch) => set((s)=>({filters:{...defaultFilters, ...s.filters, ...patch}})),
  setSelectedTask: (id) => set({selectedTaskId:id}),
  clearCompleted: () => set((s)=>({tasks:repairTasks(s.tasks).filter(t=>t.status!=='done')})),
  importTasks: (tasks) => set({tasks: repairTasks(tasks)}),
  resetTasks: () => set({tasks: seed, filters: defaultFilters})
}), {
  name:'taskflow-os-real-tasks-v5-contexts',
  version: 5,
  merge: (persisted, current) => {
    const state = persisted as Partial<TaskState> | undefined;
    return {
      ...current,
      ...state,
      tasks: repairTasks(state?.tasks),
      filters: { ...defaultFilters, ...state?.filters }
    } as TaskState;
  }
}));
