from datetime import datetime, timedelta
from typing import Any, Dict, List

PRIORITY_RANK = {'urgent': 0, 'high': 1, 'medium': 2, 'low': 3}


def _add_minutes(time_text: str, minutes: int) -> str:
    base = datetime.strptime(time_text, '%H:%M')
    return (base + timedelta(minutes=minutes)).strftime('%H:%M')


def build_productivity_plan(tasks: List[Dict[str, Any]], date: str) -> Dict[str, Any]:
    open_tasks = [task for task in tasks if task.get('status') != 'done']
    open_tasks.sort(key=lambda task: (PRIORITY_RANK.get(task.get('priority', 'medium'), 2), task.get('dueAt', '9999')))
    cursor = '08:30'
    blocks = [{
        'id': f'routine-{date}-morning', 'title': 'Morning planning', 'description': 'Review priorities and select the top result.',
        'date': date, 'startTime': '08:00', 'endTime': '08:20', 'type': 'routine', 'energy': 'medium', 'locked': True
    }]
    for task in open_tasks[:8]:
        duration = int(max(20, min(task.get('estimatedMinutes') or 30, 110)))
        end = _add_minutes(cursor, duration)
        priority = task.get('priority', 'medium')
        blocks.append({
            'id': f"block-{task.get('id', len(blocks))}", 'title': task.get('title', 'Untitled task'), 'description': task.get('notes') or '',
            'date': date, 'startTime': cursor, 'endTime': end, 'type': 'focus' if priority in ['urgent', 'high'] else 'task',
            'taskId': task.get('id'), 'energy': 'high' if priority in ['urgent', 'high'] else 'medium', 'locked': False
        })
        cursor = end
        if duration >= 50:
            break_end = _add_minutes(cursor, 10)
            blocks.append({'id': f"break-{task.get('id', len(blocks))}", 'title': 'Recovery break', 'description': 'Move, hydrate, reset attention.', 'date': date, 'startTime': cursor, 'endTime': break_end, 'type': 'break', 'energy': 'low', 'locked': True})
            cursor = break_end
    blocks.append({'id': f'review-{date}', 'title': 'Evening review', 'description': 'Capture wins, blockers and tomorrow focus.', 'date': date, 'startTime': '20:30', 'endTime': '20:45', 'type': 'review', 'energy': 'low', 'locked': True})
    overdue = [task for task in open_tasks if task.get('dueAt', '') < datetime.utcnow().isoformat()]
    urgent = [task for task in open_tasks if task.get('priority') == 'urgent']
    suggestions = []
    if urgent:
        suggestions.append({'id': 'urgent-first', 'title': 'Start with urgent work', 'description': f'{len(urgent)} urgent item(s) should be handled in the first focus block.', 'actionLabel': 'Open matrix', 'confidence': 92, 'category': 'priority'})
    if overdue:
        suggestions.append({'id': 'reschedule-overdue', 'title': 'Reschedule overdue tasks', 'description': f'{len(overdue)} overdue item(s) need realistic blocks.', 'actionLabel': 'Build plan', 'confidence': 88, 'category': 'schedule'})
    if not suggestions:
        suggestions.append({'id': 'balanced-plan', 'title': 'Protect the rhythm', 'description': 'Your workload is balanced. Keep recovery breaks after deep work.', 'actionLabel': 'Start focus', 'confidence': 76, 'category': 'health'})
    return {'blocks': blocks, 'suggestions': suggestions}
