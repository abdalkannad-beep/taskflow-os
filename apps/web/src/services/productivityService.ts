import type { Task } from '../types/task';
import type { PlannerBlock, ProductivitySuggestion } from '../types/productivity';
import { buildProductivitySuggestions, buildSmartDailyPlan } from '../engines/productivitySuiteEngine';
import { api } from './httpClient';

export interface ProductivityPlanResponse { blocks: PlannerBlock[]; suggestions: ProductivitySuggestion[]; }

export async function requestProductivityPlan(tasks: Task[], date: string): Promise<ProductivityPlanResponse> {
  try {
    return await api<ProductivityPlanResponse>('/productivity/plan', { method: 'POST', body: JSON.stringify({ tasks, date }) });
  } catch {
    return { blocks: buildSmartDailyPlan(tasks, date), suggestions: buildProductivitySuggestions(tasks) };
  }
}
