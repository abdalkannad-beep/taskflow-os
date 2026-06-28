from datetime import datetime
from typing import Any

PRIORITY_WEIGHT = {'urgent': 110, 'high': 80, 'medium': 45, 'low': 15}
STATUS_WEIGHT = {'todo': 10, 'doing': 25, 'review': 15, 'paused': -5, 'done': -1000}

def parse_dt(value: Any):
    if not value:
        return None
    try:
        return datetime.fromisoformat(str(value).replace('Z','').replace('T',' '))
    except Exception:
        try:
            return datetime.fromisoformat(str(value).replace('Z',''))
        except Exception:
            return None

def is_done(task: dict[str, Any]) -> bool:
    return str(task.get('status', '')).lower() == 'done'

def urgency_score(task: dict[str, Any], now: datetime | None = None) -> int:
    now = now or datetime.now()
    score = PRIORITY_WEIGHT.get(str(task.get('priority','medium')).lower(), 45)
    score += STATUS_WEIGHT.get(str(task.get('status','todo')).lower(), 0)
    due = parse_dt(task.get('dueAt'))
    if due:
        minutes = (due - now).total_seconds() / 60
        if minutes < 0:
            score += 160
        elif minutes <= 30:
            score += 120
        elif minutes <= 120:
            score += 80
        elif minutes <= 360:
            score += 45
        elif minutes <= 1440:
            score += 20
    estimate = int(task.get('estimatedMinutes') or 30)
    if estimate <= 15:
        score += 12
    elif estimate >= 90:
        score += 8
    tags = ' '.join(task.get('tags') or [])
    if any(word in tags.lower() for word in ['exam','deadline','meeting','urgent']):
        score += 20
    return score

def sorted_open_tasks(tasks: list[dict[str, Any]], now: datetime | None = None) -> list[dict[str, Any]]:
    return sorted([t for t in tasks if not is_done(t)], key=lambda t: urgency_score(t, now), reverse=True)
