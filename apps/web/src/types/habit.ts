export type HabitTone = 'health' | 'mind' | 'study' | 'work' | 'life';
export interface HabitLog { date: string; value: boolean; }
export interface Habit {
  id: string;
  title: string;
  tone: HabitTone;
  targetPerWeek: number;
  logs: HabitLog[];
  createdAt: string;
}
