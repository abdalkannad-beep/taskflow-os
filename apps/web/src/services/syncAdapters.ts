import type { SyncProvider, SyncReport } from '../types/sync';
import { cloudBackup, cloudRestore } from './syncService';
export interface SyncAdapter { provider:SyncProvider; label:string; connect():Promise<boolean>; push(payload:unknown):Promise<SyncReport>; pull():Promise<unknown>; }
const simulated=(provider:SyncProvider, changed=0):SyncReport=>({provider,status:'success',message:'اكتملت المحاكاة المحلية. فعّل قاعدة البيانات أو OAuth للمزامنة الحقيقية.',changed,at:new Date().toISOString()});
export const syncAdapters: Record<SyncProvider, SyncAdapter> = {
  local:{provider:'local',label:'نسخ احتياطي محلي',async connect(){return true},async push(){return simulated('local',1)},async pull(){return null}},
  database:{
    provider:'database',
    label:'قاعدة بيانات الموقع',
    async connect(){ return Boolean(localStorage.getItem('taskflow_token')); },
    async push(payload){
      await cloudBackup(payload);
      return {provider:'database',status:'success',message:'تم حفظ نسخة كاملة في قاعدة بيانات الموقع.',changed:1,at:new Date().toISOString()};
    },
    async pull(){
      const latest = await cloudRestore();
      return latest.payload;
    }
  },
  'google-drive':{provider:'google-drive',label:'Google Drive',async connect(){return false},async push(){return simulated('google-drive')},async pull(){return null}},
  onedrive:{provider:'onedrive',label:'OneDrive',async connect(){return false},async push(){return simulated('onedrive')},async pull(){return null}},
  dropbox:{provider:'dropbox',label:'Dropbox',async connect(){return false},async push(){return simulated('dropbox')},async pull(){return null}},
  'custom-webdav':{provider:'custom-webdav',label:'WebDAV',async connect(){return false},async push(){return simulated('custom-webdav')},async pull(){return null}}
};
