from pydantic import BaseModel
from typing import Any, List, Literal
class TaskPayload(BaseModel):
    id: str
    title: str
    dueAt: str
    priority: str
    status: str
    category: str | None = None
    estimatedMinutes: int | None = 30
class AssistantRequest(BaseModel):
    message: str
    locale: Literal['ar','en'] = 'en'
    tasks: List[dict[str, Any]] = []
class AssistantResponse(BaseModel):
    answer: str
    suggested_task_id: str | None = None
