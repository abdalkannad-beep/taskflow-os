import { api } from './httpClient';
export async function cloudBackup(payload: unknown) { return api<{ok:boolean; backup_id:string}>('/sync/backup', { method:'POST', body: JSON.stringify(payload) }); }
export async function cloudRestore() { return api<{ok:boolean; payload:any}>('/sync/latest'); }
