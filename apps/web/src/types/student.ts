import type { TaskCategory } from './task';

export type StudentMode = 'study' | 'exam' | 'institute' | 'work' | 'reading' | 'coding' | 'personal';

export interface StudentSubject {
  id: string;
  name: string;
  mode: StudentMode;
  category: TaskCategory;
  icon: string;
  color: string;
  targetMinutes: number;
  examAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentProgress {
  points: number;
  streak: number;
  lastCheckIn?: string;
  completedSessions: number;
}
