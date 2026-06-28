from pydantic import BaseModel, Field
from typing import Any, Literal

Locale = Literal['ar', 'en']

class AITask(BaseModel):
    id: str | None = None
    title: str
    notes: str | None = ''
    dueAt: str | None = None
    priority: str = 'medium'
    status: str = 'todo'
    category: str | None = 'other'
    projectId: str | None = None
    estimatedMinutes: int = 30
    tags: list[str] = Field(default_factory=list)

class AIContext(BaseModel):
    locale: Locale = 'en'
    tasks: list[dict[str, Any]] = Field(default_factory=list)
    habits: list[dict[str, Any]] = Field(default_factory=list)
    mood: str | None = None
    now: str | None = None

class NaturalTaskRequest(AIContext):
    text: str

class NaturalTaskResponse(BaseModel):
    task: dict[str, Any]
    confidence: float
    explanation: str

class PlanRequest(AIContext):
    focus_minutes: int = 240

class PlanBlock(BaseModel):
    task_id: str | None = None
    title: str
    start: str | None = None
    end: str | None = None
    reason: str
    kind: Literal['task', 'break', 'review'] = 'task'

class PlanResponse(BaseModel):
    summary: str
    blocks: list[PlanBlock]
    risks: list[str]
    recommendations: list[str]

class CommandRequest(AIContext):
    command: str

class CommandResponse(BaseModel):
    intent: str
    answer: str
    actions: list[dict[str, Any]] = Field(default_factory=list)

class ProductivityReport(BaseModel):
    score: int
    profile: str
    summary: str
    signals: list[str]
    next_actions: list[str]
