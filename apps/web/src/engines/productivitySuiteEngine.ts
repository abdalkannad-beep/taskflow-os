import type { Task } from '../types/task';
import type { PlannerBlock, ProductivitySuggestion, SmartWidget, MatrixQuadrant } from '../types/productivity';
import { todayKey } from '../utils/date';

function minutesToTime(total: number) {
  const h = Math.floor(total / 60).toString().padStart(2, '0');
  const m = (total % 60).toString().padStart(2, '0');
  return `${h}:${m}`;
}

function addMinutes(time: string, minutes: number) {
  const [h, m] = time.split(':').map(Number);
  return minutesToTime(h * 60 + m + minutes);
}

export function buildSmartDailyPlan(tasks: Task[], date = todayKey(new Date())): PlannerBlock[] {
  const candidates = [...tasks]
    .filter((task) => task.status !== 'done')
    .sort((a, b) => {
      const rank = { urgent: 0, high: 1, medium: 2, low: 3 } as const;
      return rank[a.priority] - rank[b.priority] || new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
    })
    .slice(0, 8);

  let cursor = '08:30';
  const blocks: PlannerBlock[] = [
    { id: `routine-${date}-morning`, title: 'تخطيط الصباح', description: 'مراجعة الأولويات واختيار أهم نتيجة مطلوبة.', date, startTime: '08:00', endTime: '08:20', type: 'routine', energy: 'medium', locked: true }
  ];

  for (const task of candidates) {
    const duration = Math.max(20, Math.min(task.estimatedMinutes || 30, 110));
    blocks.push({
      id: `block-${task.id}`,
      title: task.title,
      description: task.notes,
      date,
      startTime: cursor,
      endTime: addMinutes(cursor, duration),
      type: task.priority === 'urgent' || task.priority === 'high' ? 'focus' : 'task',
      taskId: task.id,
      energy: task.priority === 'urgent' || task.priority === 'high' ? 'high' : 'medium',
      locked: false
    });
    cursor = addMinutes(cursor, duration);
    if (duration >= 50) {
      blocks.push({ id: `break-${task.id}`, title: 'استراحة استعادة', description: 'تحرك قليلًا، اشرب ماء، وتنفس بهدوء.', date, startTime: cursor, endTime: addMinutes(cursor, 10), type: 'break', energy: 'low', locked: true });
      cursor = addMinutes(cursor, 10);
    }
  }

  blocks.push({ id: `review-${date}`, title: 'مراجعة المساء', description: 'اكتب الإنجازات والعوائق وتركيز الغد.', date, startTime: '20:30', endTime: '20:45', type: 'review', energy: 'low', locked: true });
  return blocks;
}

export function mapTaskToMatrix(task: Task): MatrixQuadrant {
  const due = new Date(task.dueAt).getTime();
  const now = Date.now();
  const urgentSoon = due - now < 24 * 60 * 60 * 1000;
  const important = task.priority === 'urgent' || task.priority === 'high';
  if (urgentSoon && important) return 'urgentImportant';
  if (!urgentSoon && important) return 'importantNotUrgent';
  if (urgentSoon && !important) return 'urgentNotImportant';
  return 'notUrgentNotImportant';
}

export function buildSmartWidgets(tasks: Task[], habitsCompleted: number): SmartWidget[] {
  const open = tasks.filter((task) => task.status !== 'done');
  const completed = tasks.filter((task) => task.status === 'done');
  const overdue = open.filter((task) => new Date(task.dueAt).getTime() < Date.now());
  const focusMinutes = open.reduce((sum, task) => sum + (task.estimatedMinutes || 0), 0);
  const score = Math.max(0, Math.min(100, Math.round((completed.length / Math.max(tasks.length, 1)) * 70 + Math.min(habitsCompleted * 6, 30))));
  return [
    { id: 'score', title: 'درجة الإنتاجية', value: `${score}%`, detail: 'زخم المهام والعادات', tone: 'violet' },
    { id: 'focus', title: 'حمل التركيز', value: `${Math.round(focusMinutes / 60)}س`, detail: 'العمل المفتوح المتوقع', tone: 'cyan' },
    { id: 'overdue', title: 'عناصر الخطر', value: `${overdue.length}`, detail: 'تحتاج إعادة جدولة أو إجراء', tone: overdue.length ? 'rose' : 'green' },
    { id: 'habits', title: 'عادات اليوم', value: `${habitsCompleted}`, detail: 'إشارات روتين مكتملة', tone: 'green' }
  ];
}

export function buildProductivitySuggestions(tasks: Task[]): ProductivitySuggestion[] {
  const open = tasks.filter((task) => task.status !== 'done');
  const overdue = open.filter((task) => new Date(task.dueAt).getTime() < Date.now());
  const urgent = open.filter((task) => task.priority === 'urgent');
  const longTasks = open.filter((task) => task.estimatedMinutes >= 90);
  const suggestions: ProductivitySuggestion[] = [];

  if (urgent.length) suggestions.push({ id: 'urgent-first', title: 'ابدأ بالمهام العاجلة', description: `لديك ${urgent.length} عنصر عاجل. ضع عنصرًا واحدًا في جلسة التركيز القادمة.`, actionLabel: 'فتح مصفوفة الأولويات', confidence: 92, category: 'priority' });
  if (overdue.length) suggestions.push({ id: 'reschedule-overdue', title: 'أعد جدولة المهام المتأخرة', description: `${overdue.length} مهمة متأخرة. انقلها إلى مربعات واقعية اليوم.`, actionLabel: 'بناء خطة ذكية', confidence: 88, category: 'schedule' });
  if (longTasks.length) suggestions.push({ id: 'split-long', title: 'قسّم المهام الطويلة', description: 'المهام الكبيرة تقلل زخم الإنجاز. حوّلها إلى فترات من 45–60 دقيقة.', actionLabel: 'إنشاء مهام فرعية', confidence: 78, category: 'focus' });
  if (suggestions.length === 0) suggestions.push({ id: 'maintain', title: 'حافظ على الزخم', description: 'خطتك تبدو متوازنة. حافظ على استراحة استعادة بعد العمل العميق.', actionLabel: 'بدء وضع التركيز', confidence: 74, category: 'health' });
  return suggestions;
}
