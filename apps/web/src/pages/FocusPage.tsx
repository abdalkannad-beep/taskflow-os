import { PomodoroCard } from '../components/focus/PomodoroCard';
import { TaskList } from '../components/tasks/TaskList';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function FocusPage() {
  const { locale } = useI18n();
  return <section className="page"><div className="topbar"><div className="hero"><p className="eyebrow">{pick(locale, 'وضع التركيز', 'Focus mode')}</p><h1>{pick(locale, 'وضع التركيز', 'Focus mode')}</h1><p>{pick(locale, 'قلّل المشتتات وأنهِ مهمة واحدة مهمة بوضوح.', 'Reduce distractions and finish one important task clearly.')}</p></div></div><div className="layout"><PomodoroCard/><div className="card"><div className="section-title"><h2>{pick(locale, 'اختر مهمة للتركيز', 'Choose a task to focus on')}</h2></div><TaskList/></div></div></section>;
}
