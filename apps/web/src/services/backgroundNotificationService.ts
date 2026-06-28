import { notificationService } from './notificationService';
import { useTaskStore } from '../store/taskStore';

const fired = new Set<string>();
function getReminderTime(task: { dueAt: string; reminderAt?: string; reminderMinutesBefore?: number }) {
  const exact = task.reminderAt ? new Date(task.reminderAt).getTime() : NaN;
  if (Number.isFinite(exact)) return exact;
  const due = new Date(task.dueAt).getTime();
  return Number.isFinite(due) ? due - Math.max(0, task.reminderMinutesBefore ?? 0) * 60_000 : NaN;
}

export const backgroundNotificationService = {
  started: false,
  start(){ if (this.started) return; this.started = true; window.setInterval(()=>this.tick(), 30_000); this.tick(); },
  tick(){
    const now=Date.now();
    const due=useTaskStore.getState().tasks.filter(t=>t.status!=='done').filter((task)=>{
      const reminderAt = getReminderTime(task);
      const key = `${task.id}:${task.dueAt}:${task.reminderAt || task.reminderMinutesBefore}`;
      if (!Number.isFinite(reminderAt) || fired.has(key)) return false;
      const ready = now >= reminderAt && now <= reminderAt + 90_000;
      if (ready) fired.add(key);
      return ready;
    });
    for(const task of due){ notificationService.notify('TaskFlow OS', `Reminder: ${task.title}`); }
  }
};
