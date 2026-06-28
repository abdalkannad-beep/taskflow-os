import type { Task } from './task';

export type AnalyticsRange = 'week' | 'month' | 'quarter' | 'year';

export interface AnalyticsPoint {
  date: string;
  completed: number;
  created: number;
  overdue: number;
  focusMinutes: number;
  score: number;
}

export interface ProductivityInsight {
  id: string;
  title: string;
  detail: string;
  tone: 'positive' | 'warning' | 'info' | 'danger';
  scoreImpact: number;
}

export interface CategoryBreakdownItem {
  label: string;
  total: number;
  completed: number;
  completionRate: number;
}

export interface AnalyticsSummary {
  productivityScore: number;
  completionRate: number;
  completedTasks: number;
  totalTasks: number;
  overdueTasks: number;
  focusMinutes: number;
  bestDay: string;
  riskLevel: 'low' | 'medium' | 'high';
  trend: number;
}

export interface AnalyticsReport {
  summary: AnalyticsSummary;
  series: AnalyticsPoint[];
  heatmap: AnalyticsPoint[];
  categoryBreakdown: CategoryBreakdownItem[];
  insights: ProductivityInsight[];
}

export interface AnalyticsInput {
  tasks: Task[];
  range: AnalyticsRange;
}
