from datetime import datetime, timedelta
from .schemas import ProductivityReport
from .scoring import parse_dt

def build_report(tasks: list[dict], locale: str = 'en') -> ProductivityReport:
    now = datetime.now()
    total = len(tasks)
    done = len([t for t in tasks if t.get('status') == 'done'])
    overdue = len([t for t in tasks if parse_dt(t.get('dueAt')) and parse_dt(t.get('dueAt')) < now and t.get('status') != 'done'])
    urgent = len([t for t in tasks if t.get('priority') == 'urgent' and t.get('status') != 'done'])
    completion = int((done / total) * 100) if total else 100
    score = max(0, min(100, completion - overdue * 8 - urgent * 4 + 15))
    if score >= 80:
        profile = 'منتج ومنظم' if locale=='ar' else 'Focused operator'
    elif score >= 55:
        profile = 'بحاجة إلى ترتيب بسيط' if locale=='ar' else 'Needs light planning'
    else:
        profile = 'ضغط مرتفع يحتاج تبسيط' if locale=='ar' else 'High pressure, simplify scope'
    if locale == 'ar':
        summary = f'نسبة الإنجاز {completion}%، وعدد المهام المتأخرة {overdue}.'
        signals = [f'إجمالي المهام: {total}', f'المكتمل: {done}', f'العاجل المفتوح: {urgent}']
        next_actions = ['ابدأ بأعلى مهمة عاجلة.', 'اجعل كل جلسة تركيز بين 25 و50 دقيقة.', 'أجل المهام منخفضة القيمة.']
    else:
        summary = f'Completion rate is {completion}%, with {overdue} overdue tasks.'
        signals = [f'Total tasks: {total}', f'Completed: {done}', f'Open urgent: {urgent}']
        next_actions = ['Start with the top urgent task.', 'Use 25–50 minute focus sessions.', 'Postpone low-value tasks.']
    return ProductivityReport(score=score, profile=profile, summary=summary, signals=signals, next_actions=next_actions)
