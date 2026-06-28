import { BellRing, Clock, Volume2 } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

export function AutomationPage() {
  const { locale } = useI18n();
  const rules = locale === 'ar'
    ? [['قبل موعد المهمة', '5 أو 10 أو 30 أو 60 دقيقة'], ['تكرار حتى الإنجاز', 'كل 5 دقائق'], ['تنبيه صوتي', 'قراءة عنوان التذكير بصوت واضح']]
    : [['Before task time', '5, 10, 30, or 60 minutes'], ['Repeat until done', 'Every 5 minutes'], ['Sound alert', 'Read the reminder title clearly']];
  return <section className="page"><div className="page-head"><div><p className="eyebrow">{pick(locale, 'الأتمتة', 'Automation')}</p><h1>{pick(locale, 'أتمتة التذكيرات', 'Reminder automation')}</h1><p className="muted">{pick(locale, 'بنية تذكيرات أقوى مع مجدول يعمل في الخلفية أثناء فتح التطبيق.', 'A stronger reminder system with a scheduler that runs while the app is open.')}</p></div></div><div className="grid cards-grid">{rules.map(([a, b]) => <article className="card" key={a}><BellRing/><h3>{a}</h3><p className="muted">{b}</p></article>)}<article className="card"><Clock/><h3>{pick(locale, 'فحص دوري', 'Periodic check')}</h3><p className="muted">{pick(locale, 'يفحص المهام المستحقة كل 30 ثانية أثناء فتح التطبيق.', 'Checks due tasks every 30 seconds while the app is open.')}</p></article><article className="card"><Volume2/><h3>{pick(locale, 'إدارة الأصوات', 'Sound management')}</h3><p className="muted">{pick(locale, 'جاهز لتخصيص صوت لكل تصنيف أو مهمة.', 'Ready to customize sounds for each category or task.')}</p></article></div></section>;
}
