from datetime import datetime, timedelta
from .schemas import PlanResponse, PlanBlock
from .scoring import sorted_open_tasks, parse_dt

def build_daily_plan(tasks: list[dict], locale: str = 'en', focus_minutes: int = 240) -> PlanResponse:
    now = datetime.now().replace(second=0, microsecond=0)
    remaining = max(60, min(600, focus_minutes))
    cursor = now
    blocks: list[PlanBlock] = []
    risks: list[str] = []
    recommendations: list[str] = []
    for i, task in enumerate(sorted_open_tasks(tasks, now)):
        if remaining <= 0: break
        est = int(task.get('estimatedMinutes') or 30)
        duration = max(10, min(est, remaining, 90))
        end = cursor + timedelta(minutes=duration)
        reason = 'الأعلى أولوية الآن حسب الموعد والأهمية.' if locale == 'ar' else 'Highest priority now based on due time and importance.'
        blocks.append(PlanBlock(task_id=task.get('id'), title=task.get('title','Task'), start=cursor.isoformat(timespec='minutes'), end=end.isoformat(timespec='minutes'), reason=reason))
        remaining -= duration
        cursor = end
        if i % 2 == 1 and remaining >= 10:
            break_end = cursor + timedelta(minutes=10)
            blocks.append(PlanBlock(title='استراحة قصيرة' if locale=='ar' else 'Short break', start=cursor.isoformat(timespec='minutes'), end=break_end.isoformat(timespec='minutes'), reason='لتقليل الإرهاق والحفاظ على التركيز.' if locale=='ar' else 'Protect focus and reduce fatigue.', kind='break'))
            cursor = break_end
            remaining -= 10
    overdue = [t for t in tasks if parse_dt(t.get('dueAt')) and parse_dt(t.get('dueAt')) < now and t.get('status') != 'done']
    if overdue:
        risks.append(('لديك مهام متأخرة تحتاج قرارًا سريعًا.' if locale=='ar' else 'You have overdue tasks that need a quick decision.'))
    if len([t for t in tasks if t.get('status') != 'done']) > 8:
        recommendations.append(('قلل عدد مهام اليوم أو انقل بعضها للغد.' if locale=='ar' else 'Reduce today’s scope or move some tasks to tomorrow.'))
    recommendations.append(('ابدأ بمهمة واحدة فقط ثم انتقل للتالية.' if locale=='ar' else 'Start with one task only, then move to the next.'))
    summary = (f'تم بناء خطة من {len(blocks)} فترات عمل وراحة.' if locale=='ar' else f'Built a plan with {len(blocks)} work/break blocks.')
    return PlanResponse(summary=summary, blocks=blocks, risks=risks, recommendations=recommendations)
