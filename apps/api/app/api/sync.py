from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from uuid import uuid4
import json
from app.db.session import get_db
from app.db.models import Backup, User
from app.api.deps import current_user
router = APIRouter(prefix='/sync', tags=['sync'])
@router.post('/backup')
def backup(payload: dict, user: User = Depends(current_user), db: Session = Depends(get_db)):
    item = Backup(id=str(uuid4()), user_id=user.id, payload=json.dumps(payload, ensure_ascii=False))
    db.add(item); db.commit()
    return {'ok': True, 'backup_id': item.id}
@router.get('/latest')
def latest(user: User = Depends(current_user), db: Session = Depends(get_db)):
    item = db.query(Backup).filter(Backup.user_id == user.id).order_by(Backup.created_at.desc()).first()
    return {'ok': True, 'payload': json.loads(item.payload) if item else None}
