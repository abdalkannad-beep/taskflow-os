import { create } from 'zustand';
import type { ActivityEvent } from '../types/activity';
import { activityService } from '../services/activityService';
interface ActivityState { events:ActivityEvent[]; refresh:()=>void; clear:()=>void; }
export const useActivityStore=create<ActivityState>((set)=>({ events:activityService.list(), refresh:()=>set({events:activityService.list()}), clear:()=>{activityService.clear(); set({events:[]});} }));
