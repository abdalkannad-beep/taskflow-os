import { create } from 'zustand';
import type { AnalyticsRange, AnalyticsReport } from '../types/analytics';
import { buildAnalyticsReport } from '../analytics/analyticsEngine';
import { useTaskStore } from './taskStore';
import { analyticsService } from '../services/analyticsService';

interface AnalyticsState {
  range: AnalyticsRange;
  report: AnalyticsReport;
  loading: boolean;
  setRange: (range: AnalyticsRange) => void;
  refresh: () => Promise<void>;
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  range: 'week',
  report: buildAnalyticsReport([], 'week'),
  loading: false,
  setRange: (range) => set({ range, report: buildAnalyticsReport(useTaskStore.getState().tasks, range) }),
  refresh: async () => {
    const { range } = get();
    set({ loading: true });
    const report = await analyticsService.report(useTaskStore.getState().tasks, range);
    set({ report, loading: false });
  },
}));
