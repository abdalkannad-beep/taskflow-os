import { Languages } from 'lucide-react';
import { PermissionCard } from '../components/settings/PermissionCard';
import { useI18n } from '../i18n/useI18n';
import { useSettingsStore } from '../store/settingsStore';
import { exportAll, downloadJson } from '../services/indexedDbService';
import { pick } from '../utils/i18nHelpers';

export function SettingsPage() {
  const { t, locale } = useI18n();
  const setLocale = useSettingsStore((s) => s.setLocale);
  return (
    <section className="page">
      <header className="page-header"><div><p className="eyebrow">{pick(locale, 'النظام', 'System')}</p><h1>{t('settings')}</h1></div></header>
      <div className="pro-card settings-card">
        <h3><Languages size={18}/> {t('language')}</h3>
        <p className="muted">{pick(locale, 'غيّر اللغة وسيتم تعديل اتجاه الصفحة والقوائم مباشرة.', 'Change the language and the page direction and menus update instantly.')}</p>
        <div className="row actions">
          <button className={`btn ${locale === 'ar' ? 'primary' : ''}`} onClick={() => setLocale('ar')}>العربية</button>
          <button className={`btn ${locale === 'en' ? 'primary' : ''}`} onClick={() => setLocale('en')}>English</button>
        </div>
      </div>
      <PermissionCard/>
      <div className="pro-card"><h3>{t('backup')}</h3><p className="muted">{t('backupText')}</p><button className="primary-btn" onClick={async () => downloadJson('taskflow-os-backup.json', await exportAll())}>{t('exportJson')}</button></div>
    </section>
  );
}
