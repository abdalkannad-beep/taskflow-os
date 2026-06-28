import type { Task, TaskDraft } from '../types/task';
import { env } from '../config/env';
import type { CommandResponse, NaturalTaskResponse, PlanResponse, ProductivityReport } from '../types/aiCore';
async function post<T>(path: string, body: unknown, fallback: () => T): Promise<T> {
  try {
    const res = await fetch(`${env.apiBaseUrl}${path}`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    if (res.ok) return await res.json();
  } catch {}
  return fallback();
}
function localPriority(text: string): TaskDraft['priority'] { const s=text.toLowerCase(); if(/urgent|عاجل|عاجلة/.test(s)) return 'urgent'; if(/important|high|مهم|عالي/.test(s)) return 'high'; if(/low|منخفض/.test(s)) return 'low'; return 'medium'; }
function localCategory(text: string): TaskDraft['category'] { const s=text.toLowerCase(); if(/institute|class|course|training|معهد|حصة|دورة|تدريب/.test(s)) return 'institute'; if(/study|exam|دراسة|اختبار|واجب|مذاكرة/.test(s)) return 'study'; if(/meeting|work|report|job|عمل|اجتماع|تقرير|دوام/.test(s)) return 'work'; if(/gym|health|walk|صحة|رياضة|مشي/.test(s)) return 'health'; return 'other'; }
function tomorrowAtSix(){ const d=new Date(); d.setDate(d.getDate()+1); d.setHours(18,0,0,0); return d.toISOString().slice(0,16); }
export function parseNaturalTask(text: string, locale:'ar'|'en', tasks:Task[]) {
  return post<NaturalTaskResponse>('/ai/parse-task', {text, locale, tasks}, () => ({ task:{ title:text.replace(/^(add|create|أضف|انشئ|ذكرني)/i,'').trim() || text, dueAt: tomorrowAtSix(), estimatedMinutes:30, priority: localPriority(text), category: localCategory(text), tags:[locale==='ar'?'منشأة-بالذكاء':'ai-created'], reminderMinutesBefore:10, recurrence:'none', soundId:'crystal' }, confidence:0.55, explanation: locale==='ar'?'تم إنشاء المهمة محليًا بدون تشغيل الخادم.':'Created locally without the API server.' }));
}
export function requestPlan(tasks: Task[], locale:'ar'|'en', focus_minutes=240) {
  return post<PlanResponse>('/ai/plan', {tasks, locale, focus_minutes}, () => ({ summary: locale==='ar'?'خطة محلية: ابدأ بالعاجل ثم الأقرب موعدًا.':'Local plan: start urgent, then closest due time.', blocks: tasks.filter(t=>t.status!=='done').slice(0,5).map(t=>({task_id:t.id,title:t.title,start:t.dueAt,end:t.dueAt,reason:locale==='ar'?'مهمة مفتوحة تحتاج إنجازًا.':'Open task that needs progress.',kind:'task'})), risks:[], recommendations:[locale==='ar'?'استخدم جلسات تركيز قصيرة.':'Use short focus sessions.'] }));
}
export function sendSmartCommand(command: string, tasks: Task[], locale:'ar'|'en') {
  return post<CommandResponse>('/ai/command', {command, tasks, locale}, () => ({ intent: locale==='ar'?'مساعدة محلية':'help', answer: locale==='ar'?'الخادم غير متصل. أستطيع محليًا إنشاء مهمة أو عرض خطة بسيطة.':'API offline. Locally I can create tasks or show a simple plan.', actions:[] }));
}
export function requestReport(tasks: Task[], locale:'ar'|'en') {
  const done=tasks.filter(t=>t.status==='done').length; const total=tasks.length; const score=total?Math.round(done/total*100):100;
  return post<ProductivityReport>('/ai/report', {tasks, locale}, () => ({score, profile: locale==='ar'?'تحليل محلي':'Local profile', summary: locale==='ar'?`أنجزت ${done} من ${total}.`:`Completed ${done} of ${total}.`, signals: locale==='ar'?[`المهام: ${total}`,`المكتملة: ${done}`]:[`Tasks: ${total}`,`Done: ${done}`], next_actions:[locale==='ar'?'ابدأ بأقرب مهمة.':'Start with the closest task.']}));
}
