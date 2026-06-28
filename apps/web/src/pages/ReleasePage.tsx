
import { ShieldCheck, Rocket, ServerCog, FileCheck2, Gauge, LockKeyhole, TestTube2, Boxes, GitBranch, CloudCog } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import { releaseChecklist, releaseMetrics, securityItems } from '../release/releaseChecklist';
import { validateRuntimeHealth } from '../release/runtimeHealth';

export function ReleasePage() {
  const { t, locale } = useI18n();
  const runtime = validateRuntimeHealth();
  const title = locale === 'ar' ? 'إصدار v1.0 المرشح' : 'v1.0 Release Candidate';
  const intro = locale === 'ar'
    ? 'هذه الصفحة تجمع حالة الجاهزية للإنتاج: الأمان، الأداء، الاختبارات، التوثيق، البنية، وخطة النشر.'
    : 'This page brings production readiness into one place: security, performance, testing, documentation, architecture and deployment.';
  return <section className="page release-page">
    <div className="page-header hero">
      <div>
        <p className="eyebrow">TaskFlow OS</p>
        <h1>{title}</h1>
        <p className="smart-line">{intro}</p>
      </div>
      <div className="release-badge"><Rocket size={22}/><strong>1.0.0-rc.1</strong><span>{t('releaseCandidate')}</span></div>
    </div>

    <div className="release-grid">
      {releaseMetrics.map((m) => <div className="pro-card release-metric" key={m.key}>
        <m.icon size={22}/><span>{locale === 'ar' ? m.labelAr : m.labelEn}</span><strong>{m.value}</strong><small>{locale === 'ar' ? m.hintAr : m.hintEn}</small>
      </div>)}
    </div>

    <div className="two-col release-layout">
      <div className="pro-card release-card">
        <h2><FileCheck2 size={20}/>{t('releaseChecklist')}</h2>
        <div className="release-list">
          {releaseChecklist.map((item)=><div className="release-row" key={item.id}>
            <span className={item.status}>{item.status === 'done' ? '✓' : item.status === 'warning' ? '!' : '•'}</span>
            <div><strong>{locale === 'ar' ? item.titleAr : item.titleEn}</strong><p>{locale === 'ar' ? item.descriptionAr : item.descriptionEn}</p></div>
          </div>)}
        </div>
      </div>

      <div className="pro-card release-card">
        <h2><LockKeyhole size={20}/>{t('securityCenter')}</h2>
        <div className="release-list">
          {securityItems.map((item)=><div className="security-row" key={item.id}>
            <ShieldCheck size={18}/><div><strong>{locale === 'ar' ? item.titleAr : item.titleEn}</strong><p>{locale === 'ar' ? item.descriptionAr : item.descriptionEn}</p></div>
          </div>)}
        </div>
      </div>
    </div>

    <div className="two-col release-layout">
      <div className="pro-card release-card">
        <h2><ServerCog size={20}/>{t('runtimeHealth')}</h2>
        <div className="runtime-grid">
          {runtime.map((r)=><div className="runtime-item" key={r.name}><span className={r.ok?'ok':'bad'}>{r.ok ? (locale === 'ar' ? 'جاهز' : 'Ready') : (locale === 'ar' ? 'تحقق' : 'Check')}</span><strong>{r.name}</strong><p>{r.message}</p></div>)}
        </div>
      </div>
      <div className="pro-card release-card">
        <h2><CloudCog size={20}/>{t('deploymentPlan')}</h2>
        <div className="deployment-steps">
          <div><GitBranch size={18}/><strong>{locale === 'ar' ? 'الفحص الآلي' : 'Automated checks'}</strong><p>{locale==='ar'?'فحص النوع، الاختبارات، والبناء قبل الدمج.':'Typecheck, tests and build before merge.'}</p></div>
          <div><Boxes size={18}/><strong>{locale === 'ar' ? 'دوكر' : 'Docker'}</strong><p>{locale==='ar'?'صور منفصلة للواجهة وواجهة Python API.':'Separate images for web and Python API.'}</p></div>
          <div><Gauge size={18}/><strong>{locale === 'ar' ? 'الأداء' : 'Performance'}</strong><p>{locale==='ar'?'قياس التحميل، الكاش، وتقليل الحزم الثقيلة.':'Load checks, caching and heavy bundle reduction.'}</p></div>
          <div><TestTube2 size={18}/><strong>{locale === 'ar' ? 'الجودة' : 'Quality'}</strong><p>{locale==='ar'?'قائمة اختبار قبول قبل الإصدار النهائي.':'Acceptance checklist before final release.'}</p></div>
        </div>
      </div>
    </div>
  </section>;
}
