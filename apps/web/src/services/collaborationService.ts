import { api } from './httpClient';
import type { ProjectInvite, TaskComment, WorkspaceMember, CollaborationEvent } from '../types/collaboration';
export const collaborationService = {
  async snapshot(){
    return api.get<{members:WorkspaceMember[]; invites:ProjectInvite[]; comments:TaskComment[]; events:CollaborationEvent[]}>('/collaboration/snapshot');
  },
  async invite(projectId:string,email:string,role:string){ return api.post('/collaboration/invite',{project_id:projectId,email,role}); },
  async comment(taskId:string,body:string){ return api.post('/collaboration/comment',{task_id:taskId,body}); }
};
