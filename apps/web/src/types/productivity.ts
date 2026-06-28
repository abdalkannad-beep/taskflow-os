export type PlannerBlockType = 'task' | 'break' | 'routine' | 'review' | 'focus';
export type MatrixQuadrant = 'urgentImportant' | 'importantNotUrgent' | 'urgentNotImportant' | 'notUrgentNotImportant';
export type GoalStatus = 'active' | 'paused' | 'completed';
export type ReviewMood = 'great' | 'good' | 'neutral' | 'tired' | 'stressed';

export interface PlannerBlock {
  id: string;
  title: string;
  description?: string;
  date: string;
  startTime: string;
  endTime: string;
  type: PlannerBlockType;
  taskId?: string;
  energy: 'low' | 'medium' | 'high';
  locked: boolean;
}

export interface SmartGoal {
  id: string;
  title: string;
  description?: string;
  targetValue: number;
  currentValue: number;
  unit: string;
  deadline?: string;
  status: GoalStatus;
  createdAt: string;
}

export interface RoutineStep {
  id: string;
  title: string;
  minutes: number;
  doneDates: string[];
}

export interface Routine {
  id: string;
  title: string;
  period: 'morning' | 'evening';
  steps: RoutineStep[];
  createdAt: string;
}

export interface DailyReview {
  id: string;
  date: string;
  mood: ReviewMood;
  wins: string;
  blockers: string;
  tomorrowFocus: string;
  score: number;
}

export interface SmartWidget {
  id: string;
  title: string;
  value: string;
  detail: string;
  tone: 'violet' | 'cyan' | 'green' | 'amber' | 'rose';
}

export interface ProductivitySuggestion {
  id: string;
  title: string;
  description: string;
  actionLabel: string;
  confidence: number;
  category: 'schedule' | 'focus' | 'habit' | 'health' | 'priority';
}
