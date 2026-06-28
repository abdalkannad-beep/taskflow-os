from datetime import datetime

def analyze_payload(payload: dict) -> dict:
    tasks = payload.get('tasks', []) or []
    habits = payload.get('habits', []) or []
    open_tasks = [t for t in tasks if t.get('status') != 'done']
    urgent = [t for t in open_tasks if t.get('priority') == 'urgent']
    overdue = []
    now = datetime.now()
    for t in open_tasks:
        try:
            if datetime.fromisoformat(str(t.get('dueAt')).replace('Z','+00:00')).replace(tzinfo=None) < now:
                overdue.append(t)
        except Exception:
            pass
    best = sorted(open_tasks, key=lambda t: ({'urgent':4,'high':3,'medium':2,'low':1}.get(t.get('priority'),1), -int(t.get('estimatedMinutes',30) or 30)), reverse=True)
    suggestions = []
    if urgent: suggestions.append(f"Start with {urgent[0].get('title')} because it is urgent.")
    if overdue: suggestions.append(f"You have {len(overdue)} overdue task(s). Reschedule or finish the smallest one first.")
    if habits: suggestions.append(f"You track {len(habits)} habit(s). Complete one habit before opening social apps.")
    if best and not suggestions: suggestions.append(f"Best next task: {best[0].get('title')}.")
    if not suggestions: suggestions.append("Your plan is clear. Add one meaningful task for today.")
    return {"summary": {"open": len(open_tasks), "urgent": len(urgent), "overdue": len(overdue), "habits": len(habits)}, "suggestions": suggestions}
