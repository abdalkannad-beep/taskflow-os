export type ActivityKind = 'task.created' | 'task.updated' | 'task.completed' | 'task.deleted' | 'project.created' | 'file.attached' | 'sync.completed' | 'sync.failed' | 'settings.changed' | 'assistant.action';
export interface ActivityEvent { id:string; kind:ActivityKind; title:string; description?:string; createdAt:string; entityId?:string; meta?:Record<string,unknown>; }
