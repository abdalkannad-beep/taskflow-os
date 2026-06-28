import { DailyPlannerBoard } from '../components/productivity/DailyPlannerBoard';
import { DailyReviewPanel } from '../components/productivity/DailyReviewPanel';
import { EisenhowerMatrix } from '../components/productivity/EisenhowerMatrix';
import { GoalTracker } from '../components/productivity/GoalTracker';
import { MonthlyPlannerBoard } from '../components/productivity/MonthlyPlannerBoard';
import { RoutineBuilder } from '../components/productivity/RoutineBuilder';
import { SmartSuggestionsPanel } from '../components/productivity/SmartSuggestionsPanel';
import { SmartWidgetsGrid } from '../components/productivity/SmartWidgetsGrid';
import { Timeline3D } from '../components/productivity/Timeline3D';
import { WeeklyPlannerBoard } from '../components/productivity/WeeklyPlannerBoard';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function ProductivityPage() {
  const { locale } = useI18n();
  return <div className="page productivity-page"><header className="page-header"><div className="hero"><p className="eyebrow">{pick(locale, 'مجموعة الإنتاجية', 'Productivity suite')}</p><h1>{pick(locale, 'التخطيط، الأهداف، الروتين، والمراجعات', 'Planning, goals, routines, and reviews')}</h1><p>{pick(locale, 'تضم TaskFlow OS مجموعة إنتاجية حقيقية: تخطيط يومي، عبء أسبوعي، رؤية شهرية، أهداف ذكية، مصفوفة الأولويات، الروتين، المراجعة اليومية، وخط زمني بصري.', 'TaskFlow OS includes a real productivity suite: daily planning, weekly load, monthly view, SMART goals, priority matrix, routines, daily review, and a visual timeline.')}</p></div></header><SmartWidgetsGrid/><div className="suite-layout"><div className="suite-main"><DailyPlannerBoard/><Timeline3D/><WeeklyPlannerBoard/><MonthlyPlannerBoard/><EisenhowerMatrix/></div><aside className="suite-aside"><SmartSuggestionsPanel/><GoalTracker/><RoutineBuilder/><DailyReviewPanel/></aside></div></div>;
}
