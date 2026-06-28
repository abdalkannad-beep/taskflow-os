import { AssistantPanel } from '../components/assistant/AssistantPanel';
import { PermissionCard } from '../components/settings/PermissionCard';
import { StatsGrid } from '../components/dashboard/StatsGrid';
import { TaskList } from '../components/tasks/TaskList';
import { MoodCheckIn } from '../components/mood/MoodCheckIn';
import { ProductivityHeatmap } from '../components/analytics/ProductivityHeatmap';
import { useI18n } from '../i18n/useI18n';
import { useTaskStore } from '../store/taskStore';
import { useUiStore } from '../store/uiStore';
import { taskScore } from '../utils/taskSelectors';
import { pick } from '../utils/i18nHelpers';

export function DashboardPage() {
  const { t, locale } = useI18n();
  const hour = new Date().getHours();
  const tasks = useTaskStore((s) => s.tasks);
  const setFilters = useTaskStore((s) => s.setFilters);
  const setCommandOpen = useUiStore((s) => s.setCommandOpen);
  const next = [...tasks].filter((x) => x.status !== 'done').sort((a, b) => taskScore(b) - taskScore(a))[0];

  return (
    <section className="page">
      <div className="topbar">
        <div className="hero">
          <p className="eyebrow">{pick(locale, 'محرك التجربة', 'Experience engine')}</p>
          <h1>{hour < 12 ? t('goodMorning') : t('goodEvening')}</h1>
          <p>{t('tagLine')}</p>
          {next && <p className="smart-line">{pick(locale, 'أفضل مهمة الآن:', 'Best task now:')} <strong>{next.title}</strong></p>}
        </div>
        <div className="actions"><button className="btn" onClick={() => setCommandOpen(true)}>Ctrl K</button></div>
      </div>
      <StatsGrid/>
      <div className="quick-filters">
        <button onClick={() => setFilters({ date: 'today' })}>{t('today')}</button>
        <button onClick={() => setFilters({ date: 'overdue' })}>{t('overdue')}</button>
        <button onClick={() => setFilters({ priority: 'urgent' })}>{t('urgent')}</button>
        <button onClick={() => setFilters({ category: 'study' })}>{t('study')}</button>
        <button onClick={() => setFilters({ category: 'institute' })}>{t('institute')}</button>
        <button onClick={() => setFilters({ category: 'work' })}>{t('work')}</button>
      </div>
      <div className="layout">
        <div className="card"><div className="section-title"><h2>{t('todayOverview')}</h2></div><TaskList/></div>
        <div><AssistantPanel/><MoodCheckIn/><PermissionCard/></div>
      </div>
      <ProductivityHeatmap/>
    </section>
  );
}
