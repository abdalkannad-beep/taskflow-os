import { create } from 'zustand';
import type { Habit, HabitTone } from '../types/habit';
import { uid } from '../utils/id';
import { todayKey } from '../utils/date';
const key='taskflow-os-habits-v2-ar';
function load(): Habit[] { try { return JSON.parse(localStorage.getItem(key)||'[]') } catch { return [] } }
function save(habits: Habit[]) { localStorage.setItem(key, JSON.stringify(habits)); }
interface HabitState {
  habits: Habit[];
  addHabit:(title:string,tone:HabitTone,targetPerWeek:number)=>void;
  toggleToday:(id:string)=>void;
  deleteHabit:(id:string)=>void;
}
export const useHabitStore=create<HabitState>((set,get)=>({
  habits: load().length?load():[
    {id:uid('habit'),title:'شرب الماء',tone:'health',targetPerWeek:7,logs:[],createdAt:new Date().toISOString()},
    {id:uid('habit'),title:'عمل عميق',tone:'work',targetPerWeek:5,logs:[],createdAt:new Date().toISOString()}
  ],
  addHabit:(title,tone,targetPerWeek)=>set(s=>{const habits=[{id:uid('habit'),title,tone,targetPerWeek,logs:[],createdAt:new Date().toISOString()},...s.habits]; save(habits); return {habits};}),
  toggleToday:(id)=>set(s=>{const today=todayKey(new Date()); const habits=s.habits.map(h=>{ if(h.id!==id)return h; const exists=h.logs.some(l=>l.date===today); return {...h,logs: exists ? h.logs.filter(l=>l.date!==today):[...h.logs,{date:today,value:true}]};}); save(habits); return {habits};}),
  deleteHabit:(id)=>set(s=>{const habits=s.habits.filter(h=>h.id!==id); save(habits); return {habits};})
}));
