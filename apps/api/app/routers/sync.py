from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
router = APIRouter(prefix="/sync", tags=["sync"])
class SyncPayload(BaseModel):
    provider: str = "local"
    payload: dict
@router.post("/push")
def push_sync(data: SyncPayload):
    return {"status":"success", "provider":data.provider, "changed":1, "at":datetime.utcnow().isoformat()+"Z"}
@router.get("/health")
def sync_health():
    return {"sync":"ready"}
