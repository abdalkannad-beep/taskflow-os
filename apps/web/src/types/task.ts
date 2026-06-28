export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'doing' | 'review' | 'done' | 'paused';
export type TaskCategory = 'work' | 'study' | 'institute' | 'health' | 'home' | 'finance' | 'personal' | 'project' | 'meeting' | 'travel' | 'other';

export interface ChecklistItem { id: string; text: string; done: boolean; }

export interface Task {
  id: string;
  title: string;
  notes?: string;
  dueAt: string;
  /** Exact local datetime when the app should remind the user. */
  reminderAt?: string;
  startAt?: string;
  estimatedMinutes: number;
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory;
  projectId?: string;
  tags: string[];
  checklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  reminderMinutesBefore: number;
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  soundId: string;
  xp: number;
}

export interface TaskDraft {
  title: string;
  notes?: string;
  dueAt: string;
  reminderAt?: string;
  estimatedMinutes: number;
  priority: TaskPriority;
  status?: TaskStatus;
  category: TaskCategory;
  projectId?: string;
  tags?: string[];
  reminderMinutesBefore?: number;
  recurrence?: Task['recurrence'];
  soundId?: string;
}
