import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

export function MoodCheckIn() {
  const { locale } = useI18n();
  const moods = locale === 'ar' ? ['😀 ممتاز', '🙂 جيد', '😐 عادي', '😓 متعب'] : ['😀 Great', '🙂 Good', '😐 Normal', '😓 Tired'];
  return <div className="card"><div className="section-title"><h2>{pick(locale, 'تسجيل المزاج', 'Mood check-in')}</h2></div><p className="muted">{pick(locale, 'كيف طاقتك الآن؟ اختر حالتك قبل ترتيب المهام.', 'How is your energy now? Choose your state before planning tasks.')}</p><div className="mood-row">{moods.map((m) => <button key={m}>{m}</button>)}</div></div>;
}
