import { Award, Flame, Target, Trophy } from 'lucide-react';
import { useTaskStore } from '../../store/taskStore';
import { useHabitStore } from '../../store/habitStore';
import { useFocusStore } from '../../store/focusStore';
import { levelFromXp, productivitySummary, totalXp } from '../../engines/productivityEngine';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

export function AchievementGrid() {
  const { locale } = useI18n();
  const tasks = useTaskStore((s) => s.tasks);
  const habits = useHabitStore((s) => s.habits);
  const sessions = useFocusStore((s) => s.sessions);
  const xp = totalXp(tasks, sessions);
  const lvl = levelFromXp(xp);
  const summary = productivitySummary(tasks, habits);
  const cards = [
    { icon: Trophy, title: `${pick(locale, 'المستوى', 'Level')} ${lvl.level}`, desc: `${xp} ${pick(locale, 'نقطة خبرة مكتسبة', 'XP earned')}`, progress: lvl.percent },
    { icon: Flame, title: pick(locale, 'نتيجة اليوم', 'Today score'), desc: `${summary.score}% ${pick(locale, 'إنتاجية', 'productivity')}`, progress: summary.score },
    { icon: Target, title: pick(locale, 'المهام المنجزة', 'Completed tasks'), desc: `${tasks.filter((t) => t.status === 'done').length} ${pick(locale, 'مكتملة', 'done')}`, progress: Math.min(100, tasks.filter((t) => t.status === 'done').length * 10) },
    { icon: Award, title: pick(locale, 'خبير التركيز', 'Focus expert'), desc: `${sessions.length} ${pick(locale, 'جلسات تركيز', 'focus sessions')}`, progress: Math.min(100, sessions.length * 12) }
  ];
  return <div className="achievement-grid">{cards.map(({ icon: Icon, title, desc, progress }) => <div className="card achievement" key={title}><Icon size={28}/><h3>{title}</h3><p>{desc}</p><div className="progress"><span style={{ width: `${progress}%` }}/></div></div>)}</div>;
}
