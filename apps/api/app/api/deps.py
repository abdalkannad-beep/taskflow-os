from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.db.models import User
from app.core.security import decode_token
def current_user(authorization: str | None = Header(None), db: Session = Depends(get_db)) -> User:
    if not authorization or not authorization.lower().startswith('bearer '):
        raise HTTPException(status_code=401, detail='Missing token')
    user_id = decode_token(authorization.split(' ',1)[1])
    user = db.get(User, user_id) if user_id else None
    if not user: raise HTTPException(status_code=401, detail='Invalid token')
    return user
