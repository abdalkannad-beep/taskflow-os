from .schemas import CommandResponse
from .natural_language import parse_natural_task
from .planner import build_daily_plan
from .productivity import build_report

def handle_command(command: str, tasks: list[dict], locale: str = 'en') -> CommandResponse:
    lower = command.lower().strip()
    if any(x in lower for x in ['add ', 'create ', 'remind', 'أضف', 'انشئ', 'ذكرني']):
        parsed = parse_natural_task(command, locale)
        answer = 'وجدت مهمة جاهزة للإضافة.' if locale == 'ar' else 'I prepared a task for you to add.'
        return CommandResponse(intent='create_task', answer=answer, actions=[{'type':'create_task','payload':parsed.task}])
    if any(x in lower for x in ['plan', 'رتب', 'خطة', 'schedule']):
        plan = build_daily_plan(tasks, locale)
        return CommandResponse(intent='plan_day', answer=plan.summary, actions=[{'type':'show_plan','payload':plan.model_dump()}])
    if any(x in lower for x in ['report', 'analyze', 'تحليل', 'تقرير']):
        report = build_report(tasks, locale)
        return CommandResponse(intent='productivity_report', answer=report.summary, actions=[{'type':'show_report','payload':report.model_dump()}])
    answer = 'أستطيع إنشاء مهمة، ترتيب يومك، أو تحليل إنتاجيتك. جرّب: أضف مهمة اجتماع غداً الساعة 9.' if locale == 'ar' else 'I can create tasks, plan your day, or analyze productivity. Try: add meeting tomorrow at 9.'
    return CommandResponse(intent='help', answer=answer, actions=[])
