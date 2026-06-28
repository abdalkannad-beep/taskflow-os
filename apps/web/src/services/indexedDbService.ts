const DB_NAME = 'taskflow-os-real-db';
const DB_VERSION = 1;
const STORE = 'snapshots';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath:'key' }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
export async function saveSnapshot(key: string, value: unknown) {
  const db = await openDb();
  return new Promise<void>((resolve, reject)=>{ const tx=db.transaction(STORE,'readwrite'); tx.objectStore(STORE).put({key,value,updatedAt:new Date().toISOString()}); tx.oncomplete=()=>resolve(); tx.onerror=()=>reject(tx.error); });
}
export async function loadSnapshot<T>(key: string): Promise<T | undefined> {
  const db = await openDb();
  return new Promise((resolve, reject)=>{ const tx=db.transaction(STORE,'readonly'); const req=tx.objectStore(STORE).get(key); req.onsuccess=()=>resolve(req.result?.value as T | undefined); req.onerror=()=>reject(req.error); });
}
export async function exportAll() { return { version:2, exportedAt:new Date().toISOString(), localStorage:{...localStorage} }; }
export function downloadJson(name: string, data: unknown) { const blob=new Blob([JSON.stringify(data,null,2)], {type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=name; a.click(); URL.revokeObjectURL(url); }
