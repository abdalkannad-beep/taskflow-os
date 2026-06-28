export type SyncProvider = 'local' | 'database' | 'google-drive' | 'onedrive' | 'dropbox' | 'custom-webdav';
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error' | 'offline';
export interface SyncTarget { id:string; provider:SyncProvider; label:string; enabled:boolean; lastSyncAt?:string; status:SyncStatus; endpoint?:string; }
export interface SyncReport { status:SyncStatus; provider:SyncProvider; message:string; changed:number; at:string; }
