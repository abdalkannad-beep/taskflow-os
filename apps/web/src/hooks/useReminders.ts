import { useEffect, useRef } from 'react';
import { useTaskStore } from '../store/taskStore';
import { useSettingsStore } from '../store/settingsStore';
import { sendReminder, showInAppReminder } from '../services/notificationService';
import { playTone } from '../services/soundService';
import { pick } from '../utils/i18nHelpers';

function reminderTimestamp(task: { dueAt: string; reminderAt?: string; reminderMinutesBefore?: number }) {
  const exact = task.reminderAt ? new Date(task.reminderAt).getTime() : NaN;
  if (Number.isFinite(exact)) return exact;
  const due = new Date(task.dueAt).getTime();
  if (!Number.isFinite(due)) return NaN;
  return due - Math.max(0, task.reminderMinutesBefore ?? 0) * 60_000;
}

export function useReminders() {
  const tasks = useTaskStore((s) => s.tasks);
  const settings = useSettingsStore((s) => s.settings);
  const fired = useRef(new Set<string>());

  useEffect(() => {
    const timer = window.setInterval(() => {
      const now = Date.now();
      for (const task of tasks) {
        if (task.status === 'done') continue;
        const reminderAt = reminderTimestamp(task);
        if (!Number.isFinite(reminderAt)) continue;
        const key = `${task.id}:${task.dueAt}:${task.reminderAt || task.reminderMinutesBefore}`;
        const inWindow = now >= reminderAt && now <= reminderAt + 75_000;
        if (inWindow && !fired.current.has(key)) {
          fired.current.add(key);
          const dueLabel = new Date(task.dueAt).toLocaleTimeString(settings.locale === 'ar' ? 'ar-QA' : 'en-US', { hour: '2-digit', minute: '2-digit' });
          const title = pick(settings.locale, 'تذكير بمهمة', 'Task reminder');
          const body = pick(settings.locale, `موعد: ${task.title} عند ${dueLabel}`, `${task.title} is due at ${dueLabel}`);
          showInAppReminder(title, body);
          if (settings.soundEnabled) playTone(task.priority === 'urgent' ? 'urgent' : task.soundId === 'soft' ? 'soft' : 'crystal');
          if (settings.notificationsEnabled) sendReminder(title, body);
          window.dispatchEvent(new CustomEvent('taskflow:reminder', { detail: task }));
        }
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [tasks, settings.soundEnabled, settings.notificationsEnabled, settings.locale]);
}
