from fastapi import APIRouter
from app.ai_core.schemas import NaturalTaskRequest, NaturalTaskResponse, PlanRequest, PlanResponse, CommandRequest, CommandResponse, AIContext, ProductivityReport
from app.ai_core.natural_language import parse_natural_task
from app.ai_core.planner import build_daily_plan
from app.ai_core.commands import handle_command
from app.ai_core.productivity import build_report

router = APIRouter(prefix='/ai', tags=['AI Core'])

@router.post('/parse-task', response_model=NaturalTaskResponse)
def parse_task(payload: NaturalTaskRequest):
    return parse_natural_task(payload.text, payload.locale)

@router.post('/plan', response_model=PlanResponse)
def plan(payload: PlanRequest):
    return build_daily_plan(payload.tasks, payload.locale, payload.focus_minutes)

@router.post('/command', response_model=CommandResponse)
def command(payload: CommandRequest):
    return handle_command(payload.command, payload.tasks, payload.locale)

@router.post('/report', response_model=ProductivityReport)
def report(payload: AIContext):
    return build_report(payload.tasks, payload.locale)
