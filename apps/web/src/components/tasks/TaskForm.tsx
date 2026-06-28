import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Bell, BellRing, BriefcaseBusiness, Building2, GraduationCap, Volume2 } from 'lucide-react';
import { useTaskStore } from '../../store/taskStore';
import { useProjectStore } from '../../store/projectStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useI18n } from '../../i18n/useI18n';
import { toInputDateTime } from '../../utils/date';
import type { TaskCategory, TaskPriority } from '../../types/task';
import { pick } from '../../utils/i18nHelpers';
import { requestNotifications } from '../../services/notificationService';
import { unlockSound, playTone } from '../../services/soundService';

const cats: TaskCategory[] = ['study','institute','work','health','home','finance','personal','project','meeting','travel','other'];
const priorities: TaskPriority[] = ['low','medium','high','urgent'];
const reminderOptions = [0, 5, 10, 15, 30, 60, 120, 1440];

type ContextPreset = 'study' | 'institute' | 'work';

const presetConfig: Record<ContextPreset, { icon: ReactNode; category: TaskCategory; projectId: string; minutes: number; priority: TaskPriority; tagsAr: string; tagsEn: string; dueOffsetMinutes: number; reminderBefore: number }> = {
  study: { icon: <GraduationCap size={18}/>, category: 'study', projectId: 'project-study', minutes: 45, priority: 'high', tagsAr: 'دراسة, مراجعة', tagsEn: 'study, review', dueOffsetMinutes: 60, reminderBefore: 15 },
  institute: { icon: <Building2 size={18}/>, category: 'institute', projectId: 'project-institute', minutes: 90, priority: 'urgent', tagsAr: 'معهد, حصة', tagsEn: 'institute, class', dueOffsetMinutes: 120, reminderBefore: 30 },
  work: { icon: <BriefcaseBusiness size={18}/>, category: 'work', projectId: 'project-work', minutes: 60, priority: 'high', tagsAr: 'عمل, تسليم', tagsEn: 'work, delivery', dueOffsetMinutes: 180, reminderBefore: 20 }
};

function reminderBefore(dueAt: string, minutes: number) {
  const due = new Date(dueAt).getTime();
  if (!Number.isFinite(due)) return toInputDateTime(new Date(Date.now() + 50 * 60 * 1000));
  return toInputDateTime(new Date(due - minutes * 60 * 1000));
}

export function TaskForm() {
  const { t, locale } = useI18n();
  const addTask = useTaskStore((s) => s.addTask);
  const allProjects = useProjectStore((s) => s.projects);
  const projects = useMemo(() => allProjects.filter((p) => !p.archived), [allProjects]);
  const settings = useSettingsStore((s) => s.settings);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  const setEnvironment = useSettingsStore((s) => s.setEnvironment);
  const defaultDueAt = useMemo(() => toInputDateTime(new Date(Date.now() + 60 * 60 * 1000)), []);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [dueAt, setDueAt] = useState(defaultDueAt);
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(10);
  const [reminderAt, setReminderAt] = useState(reminderBefore(defaultDueAt, 10));
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('study');
  const [projectId, setProjectId] = useState('project-study');
  const [estimatedMinutes, setEstimatedMinutes] = useState(30);
  const [tags, setTags] = useState('');
  const [savedMessage, setSavedMessage] = useState('');

  const updateDueAt = (value: string) => {
    setDueAt(value);
    setReminderAt(reminderBefore(value, reminderMinutesBefore));
  };
  const updateReminderPreset = (minutes: number) => {
    setReminderMinutesBefore(minutes);
    setReminderAt(reminderBefore(dueAt, minutes));
  };
  const applyPreset = (preset: ContextPreset) => {
    const config = presetConfig[preset];
    const nextDue = toInputDateTime(new Date(Date.now() + config.dueOffsetMinutes * 60 * 1000));
    setCategory(config.category);
    setProjectId(projects.some((p) => p.id === config.projectId) ? config.projectId : '');
    setEstimatedMinutes(config.minutes);
    setPriority(config.priority);
    setDueAt(nextDue);
    setReminderMinutesBefore(config.reminderBefore);
    setReminderAt(reminderBefore(nextDue, config.reminderBefore));
    setTags(locale === 'ar' ? config.tagsAr : config.tagsEn);
    setEnvironment({ workspaceContext: preset, sceneMode: preset === 'work' ? 'noon' : preset === 'institute' ? 'afternoon' : 'morning', intensity: preset === 'institute' ? 'medium' : 'high' });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setSavedMessage(pick(locale, 'اكتب عنوان المهمة أولًا.', 'Write a task title first.'));
      return;
    }
    const id = addTask({
      title,
      notes,
      dueAt,
      reminderAt,
      reminderMinutesBefore,
      priority,
      category,
      projectId: projectId || undefined,
      estimatedMinutes,
      tags: tags.split(',').map((x) => x.trim().replace(/^#/, '')).filter(Boolean)
    });
    window.dispatchEvent(new CustomEvent('taskflow:toast', { detail: { title: pick(locale, 'تمت إضافة المهمة', 'Task added'), body: pick(locale, `سيتم تذكيرك: ${title}`, `Reminder saved for: ${title}`) } }));
    setSavedMessage(pick(locale, 'تم حفظ المهمة والتذكير بنجاح.', 'Task and reminder saved successfully.'));
    setTitle('');
    setNotes('');
    setTags('');
    setTimeout(() => setSavedMessage(''), 3000);
    setTimeout(() => {
      const element = document.querySelector(`[data-task-id="${id}"]`);
      element?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 50);
  };

  return <form className="task-form pro-card enhanced-task-form" onSubmit={submit}>
    <div className="task-form-head">
      <div>
        <h2>{pick(locale, 'إضافة مهمة جديدة', 'Add a new task')}</h2>
        <p className="muted">{pick(locale, 'حدد هل المهمة دراسة أو معهد أو عمل، ثم اختر وقت المهمة والتذكير.', 'Choose whether this is study, institute, or work, then set due time and reminder.')}</p>
      </div>
      <div className="actions">
        {!settings.notificationsEnabled && <button type="button" className="btn" onClick={async()=>setNotificationsEnabled(await requestNotifications())}><Bell size={16}/>{t('enableNotifications')}</button>}
        {!settings.soundEnabled && <button type="button" className="btn" onClick={async()=>setSoundEnabled(await unlockSound())}><Volume2 size={16}/>{t('enableSound')}</button>}
        <button type="button" className="btn" onClick={() => playTone(priority === 'urgent' ? 'urgent' : 'crystal')}><BellRing size={16}/>{pick(locale, 'اختبار الصوت', 'Test sound')}</button>
      </div>
    </div>

    <div className="context-presets" aria-label={pick(locale, 'أنواع المهام السريعة', 'Quick task contexts')}>
      {(['study','institute','work'] as ContextPreset[]).map((preset) => <button key={preset} type="button" className={`context-preset ${category === preset ? 'active' : ''}`} onClick={() => applyPreset(preset)}>
        {presetConfig[preset].icon}
        <strong>{t(preset)}</strong>
        <small>{pick(locale, preset === 'study' ? 'واجبات، مذاكرة، اختبار' : preset === 'institute' ? 'حصة، حضور، تدريب' : 'دوام، تسليم، اجتماع', preset === 'study' ? 'Homework, study, exam' : preset === 'institute' ? 'Class, attendance, training' : 'Shift, delivery, meeting')}</small>
      </button>)}
    </div>

    <div className="form-row main-row">
      <input className="input title-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('taskTitlePlaceholder')} aria-label={t('taskTitle')}/>
      <button type="submit" className="primary-btn">{t('addTask')}</button>
    </div>

    <textarea className="input task-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={pick(locale, 'ملاحظات المهمة اختياري', 'Task notes optional')} aria-label={pick(locale, 'ملاحظات المهمة', 'Task notes')}/>

    <div className="form-grid task-form-grid">
      <label className="field-label"><span>{pick(locale, 'وقت المهمة', 'Due time')}</span><input className="input" type="datetime-local" value={dueAt} onChange={(e) => updateDueAt(e.target.value)}/></label>
      <label className="field-label"><span>{pick(locale, 'ذكّرني قبل', 'Remind me before')}</span><select className="input" value={reminderMinutesBefore} onChange={(e) => updateReminderPreset(Number(e.target.value))}>{reminderOptions.map((minutes) => <option value={minutes} key={minutes}>{minutes === 0 ? pick(locale, 'في نفس الوقت', 'At due time') : minutes === 1440 ? pick(locale, 'قبل يوم', '1 day before') : pick(locale, `قبل ${minutes} دقيقة`, `${minutes} min before`)}</option>)}</select></label>
      <label className="field-label"><span>{pick(locale, 'وقت التذكير المحدد', 'Exact reminder time')}</span><input className="input" type="datetime-local" value={reminderAt} onChange={(e) => setReminderAt(e.target.value)}/></label>
      <label className="field-label"><span>{t('priority')}</span><select className="input" value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>{priorities.map((p) => <option value={p} key={p}>{t(p)}</option>)}</select></label>
      <label className="field-label"><span>{pick(locale, 'نوع المهمة', 'Task type')}</span><select className="input" value={category} onChange={(e) => setCategory(e.target.value as TaskCategory)}>{cats.map((c) => <option value={c} key={c}>{t(c)}</option>)}</select></label>
      <label className="field-label"><span>{t('projects')}</span><select className="input" value={projectId} onChange={(e) => setProjectId(e.target.value)}><option value="">{pick(locale, 'بدون مشروع', 'No project')}</option>{projects.map((p) => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}</select></label>
      <label className="field-label"><span>{pick(locale, 'المدة بالدقائق', 'Minutes')}</span><input className="input" type="number" min="5" max="480" value={estimatedMinutes} onChange={(e) => setEstimatedMinutes(Number(e.target.value))}/></label>
      <label className="field-label"><span>{pick(locale, 'وسوم', 'Tags')}</span><input className="input" value={tags} onChange={(e) => setTags(e.target.value)} placeholder={pick(locale, '#دراسة، #معهد، #عمل', '#study, #institute, #work')}/></label>
    </div>
    {savedMessage && <p className="success-text">{savedMessage}</p>}
    <p className="warning-text">{pick(locale, 'ملاحظة: التذكير يعمل عندما يكون الموقع مفتوحًا في المتصفح. فعّل إشعارات المتصفح والصوت من الأزرار أعلاه.', 'Note: reminders run while the website is open in the browser. Enable browser notifications and sound above.')}</p>
  </form>;
}
