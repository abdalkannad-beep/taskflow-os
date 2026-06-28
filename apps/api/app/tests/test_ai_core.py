from app.ai_core.natural_language import parse_natural_task
from app.ai_core.planner import build_daily_plan

def test_parse_natural_task():
    result = parse_natural_task('add urgent report tomorrow at 9', 'en')
    assert result.task['priority'] == 'urgent'
    assert 'report' in result.task['title'].lower()

def test_build_daily_plan():
    tasks = [{'id':'1','title':'Report','priority':'urgent','status':'todo','dueAt':'2099-01-01T09:00','estimatedMinutes':30}]
    plan = build_daily_plan(tasks, 'en')
    assert plan.blocks
    assert plan.blocks[0].task_id == '1'
