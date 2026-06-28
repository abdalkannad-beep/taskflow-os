from datetime import datetime, timezone
from fastapi import APIRouter
from pydantic import BaseModel, EmailStr
from typing import Literal
router = APIRouter(prefix='/collaboration', tags=['collaboration'])

class InviteIn(BaseModel):
    project_id: str
    email: EmailStr
    role: Literal['admin','editor','viewer'] = 'editor'

class CommentIn(BaseModel):
    task_id: str
    body: str

MEMBERS = [
    {'id':'member-you','name':'You','email':'you@taskflow.local','avatar':'Y','role':'owner','online':True,'lastSeen':datetime.now(timezone.utc).isoformat()},
    {'id':'member-nora','name':'Nora Ali','email':'nora@example.com','avatar':'N','role':'editor','online':True,'lastSeen':datetime.now(timezone.utc).isoformat()},
]
INVITES=[]
COMMENTS=[]
EVENTS=[]

@router.get('/snapshot')
def snapshot():
    return {'members':MEMBERS,'invites':INVITES,'comments':COMMENTS,'events':EVENTS}

@router.post('/invite')
def invite(payload: InviteIn):
    item={'id':f'invite-{len(INVITES)+1}','projectId':payload.project_id,'email':payload.email,'role':payload.role,'status':'pending','createdAt':datetime.now(timezone.utc).isoformat()}
    INVITES.insert(0,item)
    EVENTS.insert(0,{'id':f'event-{len(EVENTS)+1}','type':'invite','title':'Invitation created','body':f'{payload.email} invited as {payload.role}','createdAt':datetime.now(timezone.utc).isoformat(),'actorId':'member-you','projectId':payload.project_id})
    return item

@router.post('/comment')
def comment(payload: CommentIn):
    item={'id':f'comment-{len(COMMENTS)+1}','taskId':payload.task_id,'memberId':'member-you','body':payload.body,'mentions':[w[1:].lower() for w in payload.body.split() if w.startswith('@')],'createdAt':datetime.now(timezone.utc).isoformat()}
    COMMENTS.insert(0,item)
    EVENTS.insert(0,{'id':f'event-{len(EVENTS)+1}','type':'comment','title':'Comment added','body':payload.body,'createdAt':datetime.now(timezone.utc).isoformat(),'actorId':'member-you','taskId':payload.task_id})
    return item
