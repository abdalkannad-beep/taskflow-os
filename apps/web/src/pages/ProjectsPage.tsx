import { useState } from 'react';
import { useProjectStore } from '../store/projectStore';
import { useTaskStore } from '../store/taskStore';
import { useUiStore } from '../store/uiStore';
import type { ProjectColor } from '../types/project';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

const colors: ProjectColor[] = ['violet', 'sky', 'emerald', 'amber', 'rose', 'slate'];
const colorLabels: Record<ProjectColor, { ar: string; en: string }> = {
  violet: { ar: 'بنفسجي', en: 'Violet' },
  sky: { ar: 'سماوي', en: 'Sky' },
  emerald: { ar: 'أخضر', en: 'Emerald' },
  amber: { ar: 'ذهبي', en: 'Amber' },
  rose: { ar: 'وردي', en: 'Rose' },
  slate: { ar: 'رمادي', en: 'Slate' }
};

export function ProjectsPage() {
  const { t, locale } = useI18n();
  const projects = useProjectStore((s) => s.projects);
  const addProject = useProjectStore((s) => s.addProject);
  const tasks = useTaskStore((s) => s.tasks);
  const setFilters = useTaskStore((s) => s.setFilters);
  const setView = useUiStore((s) => s.setView);
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📁');
  const [color, setColor] = useState<ProjectColor>('violet');
  const submit = (e: React.FormEvent) => { e.preventDefault(); if (!name.trim()) return; addProject({ name, icon, color }); setName(''); };

  return (
    <section className="page">
      <header className="page-header"><div><p className="eyebrow">{pick(locale, 'مساحات العمل', 'Workspaces')}</p><h1>{t('projects')}</h1></div></header>
      <form className="pro-card project-form" onSubmit={submit}>
        <input className="input" value={icon} onChange={(e) => setIcon(e.target.value)}/>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('projectName')}/>
        <select className="input" value={color} onChange={(e) => setColor(e.target.value as ProjectColor)}>{colors.map((c) => <option key={c} value={c}>{pick(locale, colorLabels[c].ar, colorLabels[c].en)}</option>)}</select>
        <button className="primary-btn">{t('addProject')}</button>
      </form>
      <div className="project-grid">
        {projects.filter((p) => !p.archived).map((p) => {
          const count = tasks.filter((task) => task.projectId === p.id).length;
          const done = tasks.filter((task) => task.projectId === p.id && task.status === 'done').length;
          return <article className={`project-card color-${p.color}`} key={p.id}><div className="project-icon">{p.icon}</div><h3>{p.name}</h3><p className="muted">{p.description || t('projectDescription')}</p><div className="progress"><span style={{ width: `${count ? Math.round((done / count) * 100) : 0}%` }}/></div><p className="muted">{done}/{count} {t('done')}</p><button className="ghost-btn" onClick={() => { setFilters({ projectId: p.id }); setView('tasks'); }}>{t('openTasks')}</button></article>;
        })}
      </div>
    </section>
  );
}
