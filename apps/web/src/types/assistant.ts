import type { Task } from './task';

export interface AssistantRequest {
  message: string;
  tasks: Task[];
  locale: 'ar' | 'en';
}

export interface AssistantResponse {
  answer: string;
  actions: Array<{ type: string; payload?: unknown }>;
  confidence: number;
}
