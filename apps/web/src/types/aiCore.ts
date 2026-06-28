import type { Task, TaskDraft } from './task';
export interface AiContext { locale: 'ar' | 'en'; tasks: Task[]; mood?: string; now?: string; }
export interface NaturalTaskResponse { task: TaskDraft; confidence: number; explanation: string; }
export interface PlanBlock { task_id?: string; title: string; start?: string; end?: string; reason: string; kind: 'task' | 'break' | 'review'; }
export interface PlanResponse { summary: string; blocks: PlanBlock[]; risks: string[]; recommendations: string[]; }
export interface CommandAction { type: string; payload: any; }
export interface CommandResponse { intent: string; answer: string; actions: CommandAction[]; }
export interface ProductivityReport { score: number; profile: string; summary: string; signals: string[]; next_actions: string[]; }
