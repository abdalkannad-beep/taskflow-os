from datetime import datetime, timedelta
from fastapi import APIRouter
from pydantic import BaseModel
from typing import Any, Literal

router = APIRouter(prefix='/analytics', tags=['analytics'])

class AnalyticsRequest(BaseModel):
    tasks: list[dict[str, Any]] = []
    range: Literal['week','month','quarter','year'] = 'week'

def is_done(task: dict[str, Any]) -> bool:
    return task.get('status') == 'done' or task.get('completed') is True

def parse_date(value: Any) -> datetime:
    if not value:
        return datetime.utcnow()
    try:
        return datetime.fromisoformat(str(value).replace('Z','+00:00')).replace(tzinfo=None)
    except Exception:
        return datetime.utcnow()

@router.post('/report')
def analytics_report(payload: AnalyticsRequest):
    days = {'week':7,'month':30,'quarter':90,'year':365}[payload.range]
    today = datetime.utcnow().date()
    start = today - timedelta(days=days-1)
    points = []
    by_date = {}
    for i in range(days):
        key = (start + timedelta(days=i)).isoformat()
        point = {'date': key, 'completed': 0, 'created': 0, 'overdue': 0, 'focusMinutes': 0, 'score': 0}
        by_date[key] = point
        points.append(point)
    for task in payload.tasks:
        d = parse_date(task.get('dueDate') or task.get('dueTime') or task.get('createdAt')).date().isoformat()
        if d in by_date:
            point = by_date[d]
            point['created'] += 1
            if is_done(task):
                point['completed'] += 1
                point['focusMinutes'] += int(task.get('estimatedMinutes') or 0)
            elif d < today.isoformat():
                point['overdue'] += 1
    for point in points:
        completion = point['completed'] / point['created'] if point['created'] else 0
        point['score'] = max(0, min(100, round(completion * 100 - min(35, point['overdue'] * 8) + min(15, point['focusMinutes'] / 10))))
    total = len(payload.tasks)
    completed = len([t for t in payload.tasks if is_done(t)])
    overdue = len([t for t in payload.tasks if not is_done(t) and parse_date(t.get('dueDate') or t.get('dueTime')).date() < today])
    focus = sum(p['focusMinutes'] for p in points)
    completion_rate = round((completed / total) * 100) if total else 0
    score = max(0, min(100, round(completion_rate - overdue * 4 + min(20, focus / 25))))
    categories: dict[str, dict[str, Any]] = {}
    for task in payload.tasks:
        label = task.get('category') or 'other'
        item = categories.setdefault(label, {'label': label, 'total': 0, 'completed': 0, 'completionRate': 0})
        item['total'] += 1
        if is_done(task): item['completed'] += 1
        item['completionRate'] = round((item['completed'] / item['total']) * 100)
    trend = 0
    if len(points) > 2:
        half = len(points)//2
        first = sum(p['score'] for p in points[:half]) / max(1, half)
        last = sum(p['score'] for p in points[half:]) / max(1, len(points)-half)
        trend = round(last - first)
    insights = []
    if score >= 80: insights.append({'id':'high','title':'Strong productivity rhythm','detail':'Your current completion rhythm is healthy. Keep protecting focus time.','tone':'positive','scoreImpact':12})
    if score < 55: insights.append({'id':'low','title':'Productivity risk detected','detail':'Reduce active tasks and start with one urgent item.','tone':'danger','scoreImpact':-15})
    if overdue: insights.append({'id':'overdue','title':'Overdue load','detail':f'{overdue} tasks are overdue. Reschedule them before adding more work.','tone':'warning','scoreImpact':-overdue*2})
    if trend > 8: insights.append({'id':'trend-up','title':'Positive trend','detail':'Your recent days are better than the earlier part of this period.','tone':'positive','scoreImpact':trend})
    if trend < -8: insights.append({'id':'trend-down','title':'Falling trend','detail':'Your recent productivity is dropping. Try a lighter plan tomorrow.','tone':'warning','scoreImpact':trend})
    best = max(points, key=lambda p: p['score']) if points else {'date': today.isoformat()}
    return {'summary': {'productivityScore': score, 'completionRate': completion_rate, 'completedTasks': completed, 'totalTasks': total, 'overdueTasks': overdue, 'focusMinutes': focus, 'bestDay': best['date'], 'riskLevel': 'high' if overdue > 6 or score < 45 else 'medium' if overdue > 2 or score < 70 else 'low', 'trend': trend}, 'series': points, 'heatmap': points, 'categoryBreakdown': sorted(categories.values(), key=lambda x: x['total'], reverse=True), 'insights': insights}
