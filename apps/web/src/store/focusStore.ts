import { create } from 'zustand';
import type { FocusSession } from '../types/focus';
import { uid } from '../utils/id';
const key='taskflow-os-focus-v1';
function load(): FocusSession[] { try { return JSON.parse(localStorage.getItem(key)||'[]') } catch { return [] } }
function save(sessions: FocusSession[]) { localStorage.setItem(key, JSON.stringify(sessions)); }
interface FocusState {
  minutes:number; running:boolean; remaining:number; sessions:FocusSession[];
  setMinutes:(m:number)=>void; setRunning:(v:boolean)=>void; tick:()=>void; reset:()=>void; complete:(taskId?:string)=>void;
}
export const useFocusStore=create<FocusState>((set,get)=>({
  minutes:25,running:false,remaining:25*60,sessions:load(),
  setMinutes:(minutes)=>set({minutes,remaining:minutes*60,running:false}),
  setRunning:(running)=>set({running}),
  tick:()=>set(s=>s.running&&s.remaining>0?{remaining:s.remaining-1}:{}),
  reset:()=>set(s=>({running:false,remaining:s.minutes*60})),
  complete:(taskId)=>set(s=>{const sessions=[{id:uid('focus'),taskId,minutes:s.minutes,completed:true,createdAt:new Date().toISOString()},...s.sessions]; save(sessions); return {sessions,running:false,remaining:s.minutes*60};})
}));
