import type { Task } from '../types/task';
import type { AnalyticsPoint, AnalyticsRange, AnalyticsReport, CategoryBreakdownItem, ProductivityInsight } from '../types/analytics';

const dayMs = 24 * 60 * 60 * 1000;

function dateKey(date: Date) { return date.toISOString().slice(0, 10); }
function safeDate(value?: string) { const d = value ? new Date(value) : new Date(); return Number.isNaN(d.getTime()) ? new Date() : d; }
function daysForRange(range: AnalyticsRange) { return range === 'week' ? 7 : range === 'month' ? 30 : range === 'quarter' ? 90 : 365; }
function isDone(task: Task) { return task.status === 'done' || Boolean(task.completedAt); }
function taskDate(task: Task) { return safeDate(task.dueAt || task.createdAt); }
const categoryAr: Record<string,string> = { work:'العمل', study:'الدراسة', institute:'المعهد', health:'الصحة', home:'المنزل', finance:'المالية', personal:'الشخصية', project:'المشاريع', meeting:'الاجتماعات', travel:'السفر', other:'أخرى' };

export function buildAnalyticsReport(tasks: Task[], range: AnalyticsRange = 'week'): AnalyticsReport {
  const days = daysForRange(range);
  const today = new Date();
  const start = new Date(today.getTime() - (days - 1) * dayMs);
  const series: AnalyticsPoint[] = Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getTime() + index * dayMs);
    return { date: dateKey(date), completed: 0, created: 0, overdue: 0, focusMinutes: 0, score: 0 };
  });
  const map = new Map(series.map((point) => [point.date, point]));
  const nowKey = dateKey(today);

  for (const task of tasks) {
    const key = dateKey(taskDate(task));
    const point = map.get(key);
    if (point) {
      point.created += 1;
      if (isDone(task)) point.completed += 1;
      const due = taskDate(task);
      if (!isDone(task) && dateKey(due) < nowKey) point.overdue += 1;
      point.focusMinutes += Number(task.estimatedMinutes || 0) && isDone(task) ? Number(task.estimatedMinutes || 0) : 0;
    }
  }

  for (const point of series) {
    const completion = point.created ? point.completed / point.created : 0;
    const overduePenalty = Math.min(0.35, point.overdue * 0.08);
    point.score = Math.round(Math.max(0, Math.min(100, completion * 100 - overduePenalty * 100 + Math.min(15, point.focusMinutes / 10))));
  }

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(isDone).length;
  const overdueTasks = tasks.filter((task) => !isDone(task) && dateKey(taskDate(task)) < nowKey).length;
  const focusMinutes = series.reduce((sum, p) => sum + p.focusMinutes, 0);
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const productivityScore = Math.round(Math.max(0, Math.min(100, completionRate - overdueTasks * 4 + Math.min(20, focusMinutes / 25))));
  const best = [...series].sort((a, b) => b.score - a.score)[0];
  const lastHalf = series.slice(Math.floor(series.length / 2));
  const firstHalf = series.slice(0, Math.floor(series.length / 2));
  const avg = (arr: AnalyticsPoint[]) => arr.length ? arr.reduce((sum, p) => sum + p.score, 0) / arr.length : 0;
  const trend = Math.round(avg(lastHalf) - avg(firstHalf));
  const riskLevel = overdueTasks > 6 || productivityScore < 45 ? 'high' : overdueTasks > 2 || productivityScore < 70 ? 'medium' : 'low';

  const categoryMap = new Map<string, CategoryBreakdownItem>();
  tasks.forEach((task) => {
    const label = task.category || 'other';
    const item = categoryMap.get(label) || { label, total: 0, completed: 0, completionRate: 0 };
    item.total += 1;
    if (isDone(task)) item.completed += 1;
    item.completionRate = Math.round((item.completed / item.total) * 100);
    categoryMap.set(label, item);
  });
  const categoryBreakdown = [...categoryMap.values()].sort((a, b) => b.total - a.total);
  const insights = buildInsights(productivityScore, completionRate, overdueTasks, trend, categoryBreakdown);

  return {
    summary: { productivityScore, completionRate, completedTasks, totalTasks, overdueTasks, focusMinutes, bestDay: best?.date || nowKey, riskLevel, trend },
    series,
    heatmap: series,
    categoryBreakdown,
    insights,
  };
}

function buildInsights(score: number, completionRate: number, overdue: number, trend: number, categories: CategoryBreakdownItem[]): ProductivityInsight[] {
  const insights: ProductivityInsight[] = [];
  if (score >= 80) insights.push({ id: 'score-high', title: 'إيقاع إنتاجية قوي', detail: 'درجتك العامة مرتفعة. حافظ على نفس نمط التخطيط واحمِ ساعات التركيز الأفضل.', tone: 'positive', scoreImpact: 12 });
  if (score < 55) insights.push({ id: 'score-low', title: 'تم رصد خطر إنتاجية', detail: 'يوجد ضعف في إيقاع الإنجاز. قلّل عدد المهام النشطة وابدأ بعنصر عاجل واحد.', tone: 'danger', scoreImpact: -15 });
  if (overdue > 0) insights.push({ id: 'overdue', title: 'عبء مهام متأخرة', detail: `${overdue} مهام متأخرة. أعد جدولتها أو أنجزها قبل إضافة عمل جديد.`, tone: overdue > 4 ? 'danger' : 'warning', scoreImpact: -overdue * 2 });
  if (trend > 8) insights.push({ id: 'trend-up', title: 'اتجاه إيجابي', detail: 'أيامك الأخيرة أفضل من بداية هذه الفترة.', tone: 'positive', scoreImpact: trend });
  if (trend < -8) insights.push({ id: 'trend-down', title: 'انخفاض في الاتجاه', detail: 'إنتاجيتك الأخيرة تتراجع. خطة يومية أخف قد تساعد.', tone: 'warning', scoreImpact: trend });
  const weak = categories.find((c) => c.total >= 2 && c.completionRate < 50);
  if (weak) insights.push({ id: 'weak-category', title: `إنجاز منخفض في ${categoryAr[weak.label] || weak.label}`, detail: `تم إنجاز ${weak.completionRate}% فقط من مهام هذا التصنيف. انقلها إلى وقت أكثر واقعية.`, tone: 'info', scoreImpact: -5 });
  if (completionRate >= 70 && overdue === 0) insights.push({ id: 'clean-week', title: 'تنفيذ نظيف', detail: 'إنجاز مرتفع دون مهام متأخرة. هذا نمط تخطيط صحي.', tone: 'positive', scoreImpact: 10 });
  return insights.slice(0, 6);
}
