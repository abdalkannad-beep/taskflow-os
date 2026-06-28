import type { ActivityEvent, ActivityKind } from '../types/activity';
const KEY='taskflow.activity.v1';
function read(): ActivityEvent[] { try { return JSON.parse(localStorage.getItem(KEY)||'[]'); } catch { return []; } }
function write(v:ActivityEvent[]){ localStorage.setItem(KEY, JSON.stringify(v.slice(0,400))); }
export const activityService = {
  list: () => read(),
  push(kind: ActivityKind, title:string, description?:string, entityId?:string, meta?:Record<string,unknown>) { const event: ActivityEvent={id:crypto.randomUUID(), kind, title, description, entityId, meta, createdAt:new Date().toISOString()}; write([event,...read()]); return event; },
  clear(){ write([]); },
  replace(items: ActivityEvent[]){ write(Array.isArray(items) ? items : []); }
};
