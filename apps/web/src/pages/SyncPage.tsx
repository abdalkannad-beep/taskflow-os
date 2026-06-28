import { Cloud, Database, DownloadCloud, RefreshCw, UploadCloud } from 'lucide-react';
import { useSyncStore } from '../store/syncStore';
import { useAuthStore } from '../store/authStore';
import { useI18n } from '../i18n/useI18n';
import { formatLocalDate, pick } from '../utils/i18nHelpers';

const statusLabels: Record<string, { ar: string; en: string }> = {
  idle: { ar: 'جاهز', en: 'Ready' },
  syncing: { ar: 'جاري المزامنة', en: 'Syncing' },
  success: { ar: 'ناجح', en: 'Success' },
  error: { ar: 'خطأ', en: 'Error' },
  offline: { ar: 'غير متصل', en: 'Offline' }
};

export function SyncPage() {
  const { locale } = useI18n();
  const user = useAuthStore((s) => s.user);
  const targets = useSyncStore((s) => s.targets);
  const reports = useSyncStore((s) => s.reports);
  const run = useSyncStore((s) => s.run);
  const restore = useSyncStore((s) => s.restore);
  const toggle = useSyncStore((s) => s.toggle);
  const databaseReady = Boolean(user && user.email !== 'demo@taskflow.local');
  return <section className="page">
    <div className="page-head">
      <div>
        <p className="eyebrow">{pick(locale, 'السحابة وقاعدة البيانات', 'Cloud & Database')}</p>
        <h1>{pick(locale, 'مركز المزامنة', 'Sync center')}</h1>
        <p className="muted">{pick(locale, 'احفظ نسخة كاملة من المهام، مركز الطالب، الملفات النصية، الإعدادات والنشاط في قاعدة بيانات الموقع.', 'Save a full copy of tasks, Student Center, text files, settings, and activity in the site database.')}</p>
      </div>
    </div>

    <article className="card hero-card">
      <div className="card-top">
        <strong><Database size={18}/> {pick(locale, 'قاعدة بيانات الموقع', 'Site database')}</strong>
        <span className={`pill ${databaseReady ? 'success' : 'warning'}`}>{databaseReady ? pick(locale, 'حساب حقيقي متصل', 'Real account connected') : pick(locale, 'تحتاج حساب حقيقي', 'Real account needed')}</span>
      </div>
      <p className="muted">{pick(locale, 'للمزامنة الحقيقية على Netlify: أنشئ حسابًا من صفحة الدخول، ولا تستخدم الوضع التجريبي. ثم اضغط مزامنة الآن.', 'For real Netlify sync: create an account from the login page, do not use demo mode, then press Sync now.')}</p>
      <div className="quick-actions">
        <button className="btn primary" onClick={() => run('database')}><UploadCloud size={16}/> {pick(locale, 'حفظ في قاعدة البيانات', 'Save to database')}</button>
        <button className="btn" onClick={() => restore('database')}><DownloadCloud size={16}/> {pick(locale, 'استرجاع آخر نسخة', 'Restore latest')}</button>
      </div>
    </article>

    <div className="grid cards-grid">{targets.map((target) => <article className="card" key={target.id}>
      <div className="card-top"><strong><Cloud size={16}/> {target.label}</strong><span className={`pill ${target.status}`}>{statusLabels[target.status] ? pick(locale, statusLabels[target.status].ar, statusLabels[target.status].en) : target.status}</span></div>
      <p className="muted">{pick(locale, 'المزود:', 'Provider:')} {target.provider}</p>
      <label className="switch-row"><input type="checkbox" checked={target.enabled} onChange={() => toggle(target.id)}/> {pick(locale, 'مفعّل', 'Enabled')}</label>
      <div className="quick-actions">
        <button className="btn primary" onClick={() => run(target.id)}><RefreshCw size={16}/> {pick(locale, 'مزامنة الآن', 'Sync now')}</button>
        {target.provider === 'database' ? <button className="btn" onClick={() => restore(target.id)}><DownloadCloud size={16}/> {pick(locale, 'استرجاع', 'Restore')}</button> : null}
      </div>
      {target.lastSyncAt ? <p className="muted">{pick(locale, 'آخر مزامنة:', 'Last sync:')} {formatLocalDate(target.lastSyncAt, locale)}</p> : null}
    </article>)}</div>
    <h2>{pick(locale, 'آخر التقارير', 'Latest reports')}</h2>
    <div className="stack">{reports.length ? reports.map((report, i) => <div className="list-row" key={i}><strong>{report.provider}</strong><span>{report.message}</span><small>{formatLocalDate(report.at, locale)}</small></div>) : <div className="list-row"><strong>{pick(locale, 'لا توجد تقارير بعد', 'No reports yet')}</strong><span>{pick(locale, 'ابدأ بالمزامنة أو الاسترجاع.', 'Start by syncing or restoring.')}</span></div>}</div>
  </section>;
}
