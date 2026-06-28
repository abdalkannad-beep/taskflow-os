import { AchievementGrid } from '../components/achievements/AchievementGrid';
import { ProductivityHeatmap } from '../components/analytics/ProductivityHeatmap';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function AchievementsPage() {
  const { locale } = useI18n();
  return <section className="page"><div className="topbar"><div className="hero"><p className="eyebrow">{pick(locale, 'المرحلة 3', 'Sprint 3')}</p><h1>{pick(locale, 'الإنجازات', 'Achievements')}</h1><p>{pick(locale, 'نقاط الخبرة، المستويات، الشارات، والاستمرارية طويلة المدى.', 'XP, levels, badges, and long-term streaks.')}</p></div></div><AchievementGrid/><ProductivityHeatmap/></section>;
}
