import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CollaborationEvent, MemberRole, ProjectInvite, TaskComment, WorkspaceMember } from '../types/collaboration';
import { createId } from '../utils/id';
import { extractMentions } from '../utils/mentions';

const now = new Date().toISOString();
const seedMembers: WorkspaceMember[] = [
  { id:'member-you', name:'أنت', email:'you@taskflow.local', avatar:'أ', role:'owner', online:true, lastSeen:now },
  { id:'member-nora', name:'نورة علي', email:'nora@example.com', avatar:'ن', role:'editor', online:true, lastSeen:now },
  { id:'member-omar', name:'عمر حسن', email:'omar@example.com', avatar:'ع', role:'viewer', online:false, lastSeen:new Date(Date.now()-36*60*1000).toISOString() }
];

interface CollaborationState {
  members: WorkspaceMember[];
  invites: ProjectInvite[];
  comments: TaskComment[];
  events: CollaborationEvent[];
  selectedProjectId: string;
  setSelectedProject: (projectId:string)=>void;
  inviteMember: (projectId:string, email:string, role:MemberRole)=>void;
  acceptInvite: (inviteId:string)=>void;
  updateRole: (memberId:string, role:MemberRole)=>void;
  removeMember: (memberId:string)=>void;
  addComment: (taskId:string, memberId:string, body:string, projectId?:string)=>void;
  addEvent: (event: Omit<CollaborationEvent,'id'|'createdAt'>)=>void;
  setPresence: (memberId:string, online:boolean)=>void;
}

export const useCollaborationStore = create<CollaborationState>()(persist((set,get)=>({
  members: seedMembers,
  invites: [],
  comments: [{id:createId('comment'), taskId:'task-demo', memberId:'member-nora', body:'@you يرجى مراجعة الأولوية قبل المرحلة القادمة.', mentions:['you'], createdAt:now}],
  events: [
    {id:createId('event'), type:'presence', title:'نورة انضمت إلى مساحة العمل', body:'نورة متصلة وجاهزة للتعاون.', createdAt:now, actorId:'member-nora'},
    {id:createId('event'), type:'comment', title:'تعليق جديد على مهمة', body:'نورة ذكرتك في مهمة من المرحلة الحالية.', createdAt:now, actorId:'member-nora', taskId:'task-demo'}
  ],
  selectedProjectId:'project-product',
  setSelectedProject:(selectedProjectId)=>set({selectedProjectId}),
  inviteMember:(projectId,email,role)=>set((s)=>({
    invites:[{id:createId('invite'), projectId, email, role, status:'pending', createdAt:new Date().toISOString()}, ...s.invites],
    events:[{id:createId('event'), type:'invite', title:'تم إنشاء دعوة', body:`تمت دعوة ${email} بدور ${role}.`, createdAt:new Date().toISOString(), actorId:'member-you', projectId}, ...s.events]
  })),
  acceptInvite:(inviteId)=>set((s)=>({invites:s.invites.map(i=>i.id===inviteId?{...i,status:'accepted'}:i)})),
  updateRole:(memberId,role)=>set((s)=>({members:s.members.map(m=>m.id===memberId?{...m,role}:m), events:[{id:createId('event'), type:'role', title:'تم تحديث الدور', body:`تم تغيير دور العضو إلى ${role}.`, createdAt:new Date().toISOString(), actorId:'member-you'}, ...s.events]})),
  removeMember:(memberId)=>set((s)=>({members:s.members.filter(m=>m.id!==memberId), events:[{id:createId('event'), type:'handoff', title:'تم حذف عضو', body:'تم حذف عضو من مساحة التعاون.', createdAt:new Date().toISOString(), actorId:'member-you'}, ...s.events]})),
  addComment:(taskId,memberId,body,projectId)=>set((s)=>{
    const mentions=extractMentions(body);
    return {comments:[{id:createId('comment'), taskId, memberId, body, mentions, createdAt:new Date().toISOString()}, ...s.comments], events:[{id:createId('event'), type:mentions.length?'mention':'comment', title:mentions.length?'تم إنشاء إشارة':'تمت إضافة تعليق', body, createdAt:new Date().toISOString(), actorId:memberId, projectId, taskId}, ...s.events]};
  }),
  addEvent:(event)=>set((s)=>({events:[{...event,id:createId('event'),createdAt:new Date().toISOString()},...s.events]})),
  setPresence:(memberId,online)=>set((s)=>({members:s.members.map(m=>m.id===memberId?{...m,online,lastSeen:new Date().toISOString()}:m)}))
}),{name:'taskflow-os-collaboration-v2-ar'}));
