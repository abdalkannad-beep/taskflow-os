export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type InviteStatus = 'pending' | 'accepted' | 'expired';
export interface WorkspaceMember { id:string; name:string; email:string; avatar:string; role:MemberRole; online:boolean; lastSeen:string; }
export interface ProjectInvite { id:string; projectId:string; email:string; role:MemberRole; status:InviteStatus; createdAt:string; }
export interface TaskComment { id:string; taskId:string; memberId:string; body:string; mentions:string[]; createdAt:string; updatedAt?:string; }
export interface CollaborationEvent { id:string; type:'comment'|'invite'|'role'|'mention'|'presence'|'handoff'; title:string; body:string; createdAt:string; actorId:string; projectId?:string; taskId?:string; }
export interface TeamProject { id:string; name:string; color:string; members:string[]; shared:boolean; }
