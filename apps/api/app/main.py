from fastapi import FastAPI
from .routers import files, sync, ai, productivity, collaboration, device, analytics, release
from fastapi.middleware.cors import CORSMiddleware
from app.db.session import Base, engine
from app.api.auth import router as auth_router
from app.api.sync import router as sync_router
from app.api.realtime import router as realtime_router
from .schemas import AssistantRequest, AssistantResponse
from .ai_engine import analyze_tasks
Base.metadata.create_all(bind=engine)
app = FastAPI(title='TaskFlow OS Real API', version='1.0.0-rc.1')
app.add_middleware(CORSMiddleware, allow_origins=['*'], allow_credentials=True, allow_methods=['*'], allow_headers=['*'])
app.include_router(auth_router)
app.include_router(sync_router)
app.include_router(realtime_router)
@app.get('/health')
def health(): return {'ok': True, 'service': 'taskflow-os-real-api', 'version': '1.0.0-rc.1'}
@app.post('/assistant/analyze', response_model=AssistantResponse)
def assistant_analyze(payload: AssistantRequest): return analyze_tasks(payload.message, payload.tasks, payload.locale)

app.include_router(files.router)
app.include_router(sync.router)

app.include_router(ai.router)
app.include_router(productivity.router)
app.include_router(collaboration.router)
app.include_router(device.router)
app.include_router(analytics.router)

app.include_router(release.router)
