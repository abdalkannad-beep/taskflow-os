from datetime import datetime

def _score(task: dict) -> int:
    weights = {'urgent': 100, 'high': 70, 'medium': 40, 'low': 10}
    score = weights.get(task.get('priority'), 20)
    try:
        due = datetime.fromisoformat(str(task.get('dueAt')).replace('Z',''))
        minutes = (due - datetime.now()).total_seconds() / 60
        if minutes < 0: score += 120
        elif minutes < 60: score += 80
        elif minutes < 240: score += 40
    except Exception:
        pass
    score += min(50, int(task.get('estimatedMinutes') or 30) // 3)
    return score

def analyze_tasks(message: str, tasks: list[dict], locale: str = 'en') -> dict:
    open_tasks = [t for t in tasks if t.get('status') != 'done']
    overdue = []
    for t in open_tasks:
        try:
            if datetime.fromisoformat(str(t.get('dueAt')).replace('Z','')) < datetime.now(): overdue.append(t)
        except Exception: pass
    best = sorted(open_tasks, key=_score, reverse=True)[0] if open_tasks else None
    if locale == 'ar':
        text = f"لديك {len(open_tasks)} مهام مفتوحة، منها {len(overdue)} متأخرة."
        if best: text += f" أنصحك بالبدء بمهمة: {best.get('title')} لأنها الأعلى أهمية الآن."
        else: text += " يومك خفيف ولا توجد مهام عاجلة."
    else:
        text = f"You have {len(open_tasks)} open tasks, including {len(overdue)} overdue."
        if best: text += f" Start with: {best.get('title')}. It has the strongest current priority score."
        else: text += " Your day is clear. No urgent task is detected."
    return {"answer": text, "suggested_task_id": best.get('id') if best else None}
