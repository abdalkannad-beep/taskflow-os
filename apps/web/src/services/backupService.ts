import { useTaskStore } from '../store/taskStore';
import { useProjectStore } from '../store/projectStore';
import { useSettingsStore } from '../store/settingsStore';
import { useStudentStore } from '../store/studentStore';
import { fileService } from './fileService';
import { activityService } from './activityService';
export interface FullBackup { version:string; exportedAt:string; tasks:unknown[]; projects:unknown[]; settings:unknown; files:unknown[]; activity:unknown[]; student?:unknown; }
export const backupService = {
  create(): FullBackup {
    const student = useStudentStore.getState();
    return {
      version:'1.0.0-student-pro-cloud-db',
      exportedAt:new Date().toISOString(),
      tasks:useTaskStore.getState().tasks,
      projects:useProjectStore.getState().projects,
      settings:useSettingsStore.getState().settings,
      files:fileService.list(),
      activity:activityService.list(),
      student:{ subjects: student.subjects, progress: student.progress }
    };
  },
  restore(input: Partial<FullBackup>) {
    if (Array.isArray(input.tasks)) useTaskStore.getState().importTasks(input.tasks as any);
    if (Array.isArray(input.projects)) useProjectStore.getState().importProjects(input.projects as any);
    if (input.settings && typeof input.settings === 'object') useSettingsStore.getState().importSettings(input.settings as any);
    if (Array.isArray(input.files)) fileService.replace(input.files as any);
    if (Array.isArray(input.activity)) activityService.replace(input.activity as any);
    if (input.student && typeof input.student === 'object') useStudentStore.getState().importStudent(input.student as any);
    activityService.push('sync.completed' as any, 'استرجاع نسخة احتياطية', 'تم استرجاع البيانات من قاعدة البيانات/النسخة الاحتياطية.');
  },
  download(){ const data=JSON.stringify(this.create(),null,2); const blob=new Blob([data],{type:'application/json'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`taskflow-backup-${Date.now()}.json`; a.click(); URL.revokeObjectURL(url); },
  async readFile(file:File): Promise<FullBackup>{ return JSON.parse(await file.text()); }
};
