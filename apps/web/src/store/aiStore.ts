import { create } from 'zustand';
import type { CommandResponse, NaturalTaskResponse, PlanResponse, ProductivityReport } from '../types/aiCore';
interface AiState { lastNaturalTask?: NaturalTaskResponse; lastPlan?: PlanResponse; lastCommand?: CommandResponse; lastReport?: ProductivityReport; setNaturalTask:(v:NaturalTaskResponse)=>void; setPlan:(v:PlanResponse)=>void; setCommand:(v:CommandResponse)=>void; setReport:(v:ProductivityReport)=>void; }
export const useAiStore = create<AiState>((set)=>({ setNaturalTask:(lastNaturalTask)=>set({lastNaturalTask}), setPlan:(lastPlan)=>set({lastPlan}), setCommand:(lastCommand)=>set({lastCommand}), setReport:(lastReport)=>set({lastReport}) }));
