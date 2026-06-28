import type { Task } from '../types/task';
import type { Habit } from '../types/habit';
import { isTodayKey, todayKey } from '../utils/date';
export function levelFromXp(xp:number){ const level=Math.floor(Math.sqrt(xp/80))+1; const current=(level-1)*(level-1)*80; const next=level*level*80; return {level,current,next,percent:Math.min(100,Math.round(((xp-current)/(next-current))*100))}; }
export function totalXp(tasks:Task[], focusSessions:{minutes:number}[]=[]){ return tasks.filter(t=>t.status==='done').reduce((a,t)=>a+(t.xp||10),0)+focusSessions.reduce((a,s)=>a+s.minutes*2,0); }
export function habitStreak(habit:Habit){ const dates=new Set(habit.logs.filter(l=>l.value).map(l=>l.date)); let streak=0; const d=new Date(); for(;;){ const k=todayKey(d); if(dates.has(k)){streak++; d.setDate(d.getDate()-1);} else break;} return streak; }
export function productivitySummary(tasks:Task[], habits:Habit[]){ const today=todayKey(new Date()); const todayTasks=tasks.filter(t=>isTodayKey(t.dueAt)); const done=todayTasks.filter(t=>t.status==='done').length; const habitDone=habits.filter(h=>h.logs.some(l=>l.date===today&&l.value)).length; const urgent=tasks.filter(t=>t.priority==='urgent'&&t.status!=='done').length; const score=Math.min(100, Math.round((done*18)+(habitDone*10)+(urgent?0:20))); return {todayTasks:todayTasks.length,done,habitDone,urgent,score}; }
