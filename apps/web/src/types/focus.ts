export interface FocusSession {
  id: string;
  taskId?: string;
  minutes: number;
  completed: boolean;
  createdAt: string;
}
