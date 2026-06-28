import { HabitBoard } from '../components/habits/HabitBoard';
import { MoodCheckIn } from '../components/mood/MoodCheckIn';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function HabitsPage() {
  const { locale } = useI18n();
  return <section className="page"><div className="topbar"><div className="hero"><p className="eyebrow">{pick(locale, 'العادات والمزاج', 'Habits and mood')}</p><h1>{pick(locale, 'العادات والمزاج', 'Habits and mood')}</h1><p>{pick(locale, 'ابنِ روتينك اليومي واجعل المساعد يفهم مستوى طاقتك.', 'Build your daily routine and let the assistant understand your energy level.')}</p></div></div><div className="layout"><HabitBoard/><MoodCheckIn/></div></section>;
}
