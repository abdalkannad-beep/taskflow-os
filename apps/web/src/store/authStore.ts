import { create } from 'zustand';
import * as auth from '../services/authService';
type User = { name:string; email:string } | null;
type AuthState = { user: User; loading: boolean; error: string; login:(e:string,p:string)=>Promise<void>; register:(n:string,e:string,p:string)=>Promise<void>; demoLogin:()=>void; logout:()=>void };
export const useAuthStore = create<AuthState>((set)=>({
  user: auth.getUser(), loading:false, error:'',
  login: async(email,password)=>{ set({loading:true,error:''}); try{ const u=await auth.login(email,password); set({user:{name:u.name,email:u.email},loading:false}); }catch(e:any){ set({error:e?.message || 'فشل تسجيل الدخول. شغّل خادم API أو استخدم النسخة التجريبية.',loading:false}); }},
  register: async(name,email,password)=>{ set({loading:true,error:''}); try{ const u=await auth.register(name,email,password); set({user:{name:u.name,email:u.email},loading:false}); }catch(e:any){ set({error:e?.message || 'فشل إنشاء الحساب. شغّل خادم API أو استخدم النسخة التجريبية.',loading:false}); }},
  demoLogin: ()=>{ const u=auth.startDemoSession(); set({user:{name:u.name,email:u.email},loading:false,error:''}); },
  logout: ()=>{ auth.logout(); set({user:null}); }
}));
