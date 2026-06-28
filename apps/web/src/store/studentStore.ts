import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StudentMode, StudentProgress, StudentSubject } from '../types/student';
import type { TaskCategory } from '../types/task';
import { createId } from '../utils/id';
import { todayKey } from '../utils/date';

interface StudentState {
  subjects: StudentSubject[];
  progress: StudentProgress;
  addSubject: (input: Omit<StudentSubject, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateSubject: (id: string, patch: Partial<StudentSubject>) => void;
  removeSubject: (id: string) => void;
  addPoints: (points: number) => void;
  checkIn: () => void;
  resetStudentDemo: () => void;
  importStudent: (input: Partial<Pick<StudentState, 'subjects' | 'progress'>>) => void;
}

const now = new Date().toISOString();
const validModes: StudentMode[] = ['study','exam','institute','work','reading','coding','personal'];
const validCategories: TaskCategory[] = ['work','study','institute','health','home','finance','personal','project','meeting','travel','other'];

const seedSubjects: StudentSubject[] = [
  { id: 'subject-statistics', name: 'الإحصاء', mode: 'study', category: 'study', icon: '📊', color: '#38bdf8', targetMinutes: 45, createdAt: now, updatedAt: now },
  { id: 'subject-institute', name: 'المعهد', mode: 'institute', category: 'institute', icon: '🏫', color: '#a78bfa', targetMinutes: 90, createdAt: now, updatedAt: now },
  { id: 'subject-work', name: 'العمل', mode: 'work', category: 'work', icon: '💼', color: '#f59e0b', targetMinutes: 60, createdAt: now, updatedAt: now },
  { id: 'subject-reading', name: 'قراءة ومراجعة', mode: 'reading', category: 'study', icon: '📖', color: '#34d399', targetMinutes: 30, createdAt: now, updatedAt: now }
];

const defaultProgress: StudentProgress = { points: 420, streak: 2, completedSessions: 3 };

function repairSubject(item: Partial<StudentSubject>): StudentSubject | null {
  if (!item || typeof item.name !== 'string' || !item.name.trim()) return null;
  const mode = validModes.includes(item.mode as StudentMode) ? item.mode as StudentMode : 'study';
  const category = validCategories.includes(item.category as TaskCategory) ? item.category as TaskCategory : mode === 'work' ? 'work' : mode === 'institute' ? 'institute' : 'study';
  return {
    id: item.id || createId('subject'),
    name: item.name.trim().slice(0, 60),
    mode,
    category,
    icon: item.icon || '📘',
    color: item.color || '#38bdf8',
    targetMinutes: Math.max(10, Math.min(240, Number(item.targetMinutes) || 45)),
    examAt: item.examAt,
    createdAt: item.createdAt || new Date().toISOString(),
    updatedAt: item.updatedAt || new Date().toISOString()
  };
}

function repairSubjects(value: unknown): StudentSubject[] {
  if (!Array.isArray(value)) return seedSubjects;
  const fixed = value.map((x) => repairSubject(x as Partial<StudentSubject>)).filter(Boolean) as StudentSubject[];
  return fixed.length ? fixed : seedSubjects;
}

function repairProgress(value?: Partial<StudentProgress>): StudentProgress {
  return {
    points: Math.max(0, Number(value?.points) || defaultProgress.points),
    streak: Math.max(0, Number(value?.streak) || defaultProgress.streak),
    lastCheckIn: value?.lastCheckIn,
    completedSessions: Math.max(0, Number(value?.completedSessions) || defaultProgress.completedSessions)
  };
}

export const useStudentStore = create<StudentState>()(
  persist(
    (set, get) => ({
      subjects: seedSubjects,
      progress: defaultProgress,
      addSubject: (input) => {
        const subject = repairSubject({ ...input, id: createId('subject'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() })!;
        set((state) => ({ subjects: [subject, ...repairSubjects(state.subjects)] }));
        return subject.id;
      },
      updateSubject: (id, patch) => set((state) => ({ subjects: repairSubjects(state.subjects).map((subject) => subject.id === id ? repairSubject({ ...subject, ...patch, updatedAt: new Date().toISOString() })! : subject) })),
      removeSubject: (id) => set((state) => ({ subjects: repairSubjects(state.subjects).filter((subject) => subject.id !== id) })),
      addPoints: (points) => set((state) => ({ progress: { ...repairProgress(state.progress), points: repairProgress(state.progress).points + Math.max(0, Math.round(points)), completedSessions: repairProgress(state.progress).completedSessions + 1 } })),
      checkIn: () => {
        const today = todayKey();
        const progress = repairProgress(get().progress);
        if (progress.lastCheckIn === today) return;
        set({ progress: { ...progress, lastCheckIn: today, streak: progress.streak + 1, points: progress.points + 15 } });
      },
      resetStudentDemo: () => set({ subjects: seedSubjects, progress: defaultProgress }),
      importStudent: (input) => set({ subjects: repairSubjects(input.subjects), progress: repairProgress(input.progress) })
    }),
    {
      name: 'taskflow-os-student-pro-v1',
      version: 1,
      merge: (persisted, current) => {
        const state = persisted as Partial<StudentState> | undefined;
        return { ...current, ...state, subjects: repairSubjects(state?.subjects), progress: repairProgress(state?.progress) } as StudentState;
      }
    }
  )
);
