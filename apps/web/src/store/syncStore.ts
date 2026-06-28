import { create } from 'zustand';
import type { SyncReport, SyncTarget } from '../types/sync';
import { backupService } from '../services/backupService';
import { syncAdapters } from '../services/syncAdapters';
const initial: SyncTarget[] = [
 {id:'database',provider:'database',label:'قاعدة بيانات الموقع',enabled:true,status:'idle'},
 {id:'local',provider:'local',label:'نسخ احتياطي محلي',enabled:true,status:'idle'},
 {id:'google-drive',provider:'google-drive',label:'Google Drive',enabled:false,status:'idle'},
 {id:'onedrive',provider:'onedrive',label:'OneDrive',enabled:false,status:'idle'},
 {id:'dropbox',provider:'dropbox',label:'Dropbox',enabled:false,status:'idle'},
];
interface SyncState { targets:SyncTarget[]; reports:SyncReport[]; run:(id:string)=>Promise<void>; restore:(id:string)=>Promise<void>; toggle:(id:string)=>void; }
export const useSyncStore=create<SyncState>((set,get)=>({
  targets:initial,
  reports:[],
  toggle:(id)=>set({targets:get().targets.map(t=>t.id===id?{...t,enabled:!t.enabled}:t)}),
  async run(id){
    const target=get().targets.find(t=>t.id===id); if(!target) return;
    set({targets:get().targets.map(t=>t.id===id?{...t,status:'syncing'}:t)});
    try {
      const report=await syncAdapters[target.provider].push(backupService.create());
      set({reports:[report,...get().reports], targets:get().targets.map(t=>t.id===id?{...t,status:report.status,lastSyncAt:report.at}:t)});
    } catch (error:any) {
      const message = target.provider === 'database' ? 'فشلت مزامنة قاعدة البيانات. تأكد من تسجيل الدخول وإعداد Supabase في Netlify.' : 'فشلت المزامنة';
      const report={provider:target.provider,status:'error' as const,message:error?.message || message,changed:0,at:new Date().toISOString()};
      set({reports:[report,...get().reports],targets:get().targets.map(t=>t.id===id?{...t,status:'error'}:t)});
    }
  },
  async restore(id){
    const target=get().targets.find(t=>t.id===id); if(!target) return;
    set({targets:get().targets.map(t=>t.id===id?{...t,status:'syncing'}:t)});
    try {
      const payload = await syncAdapters[target.provider].pull();
      if (!payload) throw new Error('لا توجد نسخة محفوظة للاسترجاع.');
      backupService.restore(payload as any);
      const report={provider:target.provider,status:'success' as const,message:'تم استرجاع البيانات من قاعدة البيانات. حدّث الصفحة إذا لم تظهر فورًا.',changed:1,at:new Date().toISOString()};
      set({reports:[report,...get().reports], targets:get().targets.map(t=>t.id===id?{...t,status:'success',lastSyncAt:report.at}:t)});
    } catch (error:any) {
      const report={provider:target.provider,status:'error' as const,message:error?.message || 'فشل الاسترجاع',changed:0,at:new Date().toISOString()};
      set({reports:[report,...get().reports],targets:get().targets.map(t=>t.id===id?{...t,status:'error'}:t)});
    }
  }
}));
