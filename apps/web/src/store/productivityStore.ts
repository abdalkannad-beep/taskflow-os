import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DailyReview, PlannerBlock, Routine, SmartGoal } from '../types/productivity';
import { uid } from '../utils/id';
import { todayKey } from '../utils/date';

interface ProductivityState {
  plannerBlocks: PlannerBlock[];
  goals: SmartGoal[];
  routines: Routine[];
  reviews: DailyReview[];
  setPlannerBlocks: (blocks: PlannerBlock[]) => void;
  addPlannerBlock: (block: Omit<PlannerBlock, 'id'>) => void;
  updatePlannerBlock: (id: string, patch: Partial<PlannerBlock>) => void;
  removePlannerBlock: (id: string) => void;
  addGoal: (title: string, targetValue: number, unit: string, deadline?: string) => void;
  updateGoalProgress: (id: string, amount: number) => void;
  addRoutineStep: (routineId: string, title: string, minutes: number) => void;
  toggleRoutineStepToday: (routineId: string, stepId: string) => void;
  saveReview: (review: Omit<DailyReview, 'id' | 'date'>) => void;
}

const today = todayKey(new Date());
const seedRoutines: Routine[] = [
  { id: 'routine-morning', title: 'روتين الصباح', period: 'morning', createdAt: new Date().toISOString(), steps: [
    { id: uid('step'), title: 'مراجعة التقويم', minutes: 5, doneDates: [] },
    { id: uid('step'), title: 'اختيار أهم 3 مهام', minutes: 8, doneDates: [] },
    { id: uid('step'), title: 'تجهيز مساحة العمل', minutes: 5, doneDates: [] }
  ]},
  { id: 'routine-evening', title: 'روتين المساء', period: 'evening', createdAt: new Date().toISOString(), steps: [
    { id: uid('step'), title: 'تدوين إنجازات اليوم', minutes: 8, doneDates: [] },
    { id: uid('step'), title: 'تنظيف صندوق الوارد', minutes: 10, doneDates: [] },
    { id: uid('step'), title: 'تخطيط الغد', minutes: 7, doneDates: [] }
  ]}
];

export const useProductivityStore = create<ProductivityState>()(persist((set) => ({
  plannerBlocks: [],
  goals: [
    { id: uid('goal'), title: 'إكمال ساعات العمل العميق الأسبوعية', targetValue: 15, currentValue: 6, unit: 'ساعات', status: 'active', createdAt: new Date().toISOString() },
    { id: uid('goal'), title: 'الحفاظ على الروتين الصحي', targetValue: 5, currentValue: 2, unit: 'أيام', status: 'active', createdAt: new Date().toISOString() }
  ],
  routines: seedRoutines,
  reviews: [],
  setPlannerBlocks: (plannerBlocks) => set({ plannerBlocks }),
  addPlannerBlock: (block) => set((state) => ({ plannerBlocks: [{ ...block, id: uid('block') }, ...state.plannerBlocks] })),
  updatePlannerBlock: (id, patch) => set((state) => ({ plannerBlocks: state.plannerBlocks.map((block) => block.id === id ? { ...block, ...patch } : block) })),
  removePlannerBlock: (id) => set((state) => ({ plannerBlocks: state.plannerBlocks.filter((block) => block.id !== id) })),
  addGoal: (title, targetValue, unit, deadline) => set((state) => ({ goals: [{ id: uid('goal'), title, targetValue, currentValue: 0, unit, deadline, status: 'active', createdAt: new Date().toISOString() }, ...state.goals] })),
  updateGoalProgress: (id, amount) => set((state) => ({ goals: state.goals.map((goal) => goal.id === id ? { ...goal, currentValue: Math.max(0, goal.currentValue + amount), status: goal.currentValue + amount >= goal.targetValue ? 'completed' : goal.status } : goal) })),
  addRoutineStep: (routineId, title, minutes) => set((state) => ({ routines: state.routines.map((routine) => routine.id === routineId ? { ...routine, steps: [...routine.steps, { id: uid('step'), title, minutes, doneDates: [] }] } : routine) })),
  toggleRoutineStepToday: (routineId, stepId) => set((state) => ({ routines: state.routines.map((routine) => routine.id !== routineId ? routine : { ...routine, steps: routine.steps.map((step) => {
    if (step.id !== stepId) return step;
    const done = step.doneDates.includes(today);
    return { ...step, doneDates: done ? step.doneDates.filter((date) => date !== today) : [...step.doneDates, today] };
  }) }) })),
  saveReview: (review) => set((state) => {
    const full = { ...review, id: uid('review'), date: today };
    return { reviews: [full, ...state.reviews.filter((item) => item.date !== today)] };
  })
}), { name: 'taskflow-os-productivity-suite-v2-ar' }));
