from fastapi import APIRouter
from pydantic import BaseModel
from datetime import datetime
router = APIRouter(prefix='/device', tags=['device'])
class DeviceEvent(BaseModel):
    mode: str
    platform: str = 'web'
    online: bool = True
    standalone: bool = False
@router.post('/heartbeat')
def heartbeat(event: DeviceEvent):
    return {'ok': True, 'received': event.model_dump(), 'serverTime': datetime.utcnow().isoformat()}
@router.get('/capabilities')
def capabilities():
    return {'pwa': True, 'electron': True, 'nativeNotifications': True, 'offline': True, 'tray': True, 'autoUpdatePlanned': True}
