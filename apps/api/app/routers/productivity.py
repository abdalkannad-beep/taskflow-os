from typing import Any, Dict, List
from fastapi import APIRouter
from pydantic import BaseModel
from app.productivity.planner import build_productivity_plan

router = APIRouter(prefix='/productivity', tags=['Productivity Suite'])

class ProductivityPlanRequest(BaseModel):
    tasks: List[Dict[str, Any]]
    date: str

@router.post('/plan')
def productivity_plan(payload: ProductivityPlanRequest):
    return build_productivity_plan(payload.tasks, payload.date)
