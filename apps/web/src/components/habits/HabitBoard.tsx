import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useHabitStore } from '../../store/habitStore';
import { habitStreak } from '../../engines/productivityEngine';
import { todayKey } from '../../utils/date';
import type { HabitTone } from '../../types/habit';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

const toneLabels: Record<HabitTone, { ar: string; en: string }> = {
  health: { ar: 'صحة', en: 'Health' },
  mind: { ar: 'ذهن', en: 'Mind' },
  study: { ar: 'دراسة', en: 'Study' },
  work: { ar: 'عمل', en: 'Work' },
  life: { ar: 'حياة', en: 'Life' }
};

export function HabitBoard() {
  const { locale } = useI18n();
  const habits = useHabitStore((state) => state.habits);
  const addHabit = useHabitStore((state) => state.addHabit);
  const toggleToday = useHabitStore((state) => state.toggleToday);
  const deleteHabit = useHabitStore((state) => state.deleteHabit);
  const [title, setTitle] = useState('');
  const [tone, setTone] = useState<HabitTone>('health');
  const today = todayKey();
  return <div className="card"><div className="section-title"><h2>{pick(locale, 'متتبع العادات', 'Habit tracker')}</h2><span>{habits.length} {pick(locale, 'عادات', 'habits')}</span></div><div className="habit-form"><input placeholder={pick(locale, 'عادة جديدة', 'New habit')} value={title} onChange={(e) => setTitle(e.target.value)}/><select value={tone} onChange={(e) => setTone(e.target.value as HabitTone)}>{Object.entries(toneLabels).map(([key, label]) => <option key={key} value={key}>{pick(locale, label.ar, label.en)}</option>)}</select><button className="btn primary" onClick={() => { if (title.trim()) { addHabit(title.trim(), tone, 5); setTitle(''); } }}><Plus size={16}/> {pick(locale, 'إضافة', 'Add')}</button></div><div className="habit-list">{habits.map((habit) => { const done = habit.logs.some((log) => log.date === today && log.value); return <div className={`habit-item tone-${habit.tone}`} key={habit.id}><button className={done ? 'check active' : 'check'} onClick={() => toggleToday(habit.id)}>{done ? '✓' : ''}</button><div><strong>{habit.title}</strong><p>{pick(locale, 'السلسلة:', 'Streak:')} {habitStreak(habit)} {pick(locale, 'أيام', 'days')} • {pick(locale, 'الهدف', 'Goal')} {habit.targetPerWeek}/{pick(locale, 'أسبوع', 'week')} • {pick(locale, toneLabels[habit.tone].ar, toneLabels[habit.tone].en)}</p></div><button className="icon-btn" onClick={() => deleteHabit(habit.id)}><Trash2 size={16}/></button></div>; })}</div></div>;
}
