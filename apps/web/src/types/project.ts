export type ProjectColor = 'violet' | 'sky' | 'emerald' | 'amber' | 'rose' | 'slate';
export interface Project {
  id: string;
  name: string;
  description?: string;
  color: ProjectColor;
  icon: string;
  createdAt: string;
  updatedAt: string;
  archived?: boolean;
}
