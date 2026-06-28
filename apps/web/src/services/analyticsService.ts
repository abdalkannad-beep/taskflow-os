import type { AnalyticsRange, AnalyticsReport } from '../types/analytics';
import type { Task } from '../types/task';
import { buildAnalyticsReport } from '../analytics/analyticsEngine';
import { api } from './httpClient';

export const analyticsService = {
  async report(tasks: Task[], range: AnalyticsRange): Promise<AnalyticsReport> {
    try {
      return await api.post<AnalyticsReport>('/analytics/report', { tasks, range });
    } catch {
      return buildAnalyticsReport(tasks, range);
    }
  },
};
