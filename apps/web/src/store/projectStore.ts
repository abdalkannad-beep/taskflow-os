import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, ProjectColor } from '../types/project';
import { createId } from '../utils/id';

interface ProjectState { projects: Project[]; addProject:(input:{name:string;description?:string;color:ProjectColor;icon:string})=>string; updateProject:(id:string,patch:Partial<Project>)=>void; archiveProject:(id:string)=>void; removeProject:(id:string)=>void; importProjects:(projects:Project[])=>void; }
const t = new Date().toISOString();
const seed: Project[] = [
  {id:'project-study', name:'الدراسة', description:'المقررات والواجبات والاختبارات والمذاكرة اليومية.', color:'sky', icon:'📚', createdAt:t, updatedAt:t},
  {id:'project-institute', name:'المعهد', description:'الحصص، الحضور، التدريب، والملفات الخاصة بالمعهد.', color:'violet', icon:'🏫', createdAt:t, updatedAt:t},
  {id:'project-work', name:'العمل', description:'مهام العمل والتسليمات والاجتماعات.', color:'amber', icon:'💼', createdAt:t, updatedAt:t},
  {id:'project-life', name:'الحياة الشخصية', description:'الصحة والمنزل والعادات اليومية.', color:'emerald', icon:'🌿', createdAt:t, updatedAt:t},
  {id:'project-product', name:'TaskFlow OS', description:'بناء نظام إنتاجية متكامل.', color:'violet', icon:'🚀', createdAt:t, updatedAt:t}
];

function repairProjects(projects: unknown): Project[] {
  if (!Array.isArray(projects)) return seed;
  const byId = new Map<string, Project>();
  [...seed, ...(projects as Project[])].forEach((project) => {
    if (project?.id && project?.name) byId.set(project.id, { ...project, createdAt: project.createdAt || t, updatedAt: project.updatedAt || t });
  });
  return [...byId.values()];
}

export const useProjectStore = create<ProjectState>()(persist((set)=>({
  projects: seed,
  addProject: (input)=>{const now=new Date().toISOString(); const project:Project={id:createId('project'), name:input.name, description:input.description, color:input.color, icon:input.icon, createdAt:now, updatedAt:now}; set(s=>({projects:[project,...repairProjects(s.projects)]})); return project.id;},
  updateProject:(id,patch)=>set(s=>({projects:repairProjects(s.projects).map(p=>p.id===id?{...p,...patch,updatedAt:new Date().toISOString()}:p)})),
  archiveProject:(id)=>set(s=>({projects:repairProjects(s.projects).map(p=>p.id===id?{...p,archived:true,updatedAt:new Date().toISOString()}:p)})),
  removeProject:(id)=>set(s=>({projects:repairProjects(s.projects).filter(p=>p.id!==id)})),
  importProjects:(projects)=>set({projects: repairProjects(projects)})
}), {
  name:'taskflow-os-real-projects-v4-contexts',
  version: 4,
  merge: (persisted, current) => {
    const state = persisted as Partial<ProjectState> | undefined;
    return { ...current, ...state, projects: repairProjects(state?.projects) } as ProjectState;
  }
}));
