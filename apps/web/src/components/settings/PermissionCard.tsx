import { Bell, Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useSettingsStore } from '../../store/settingsStore';
import { requestNotifications } from '../../services/notificationService';
import { unlockSound } from '../../services/soundService';

export function PermissionCard() {
  const { t } = useI18n();
  const settings = useSettingsStore((s) => s.settings);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  const setSoundEnabled = useSettingsStore((s) => s.setSoundEnabled);
  if (settings.notificationsEnabled && settings.soundEnabled) return null;
  return <div className="card enable-card">
    <div className="section-title"><h2>{t('permissionReady')}</h2></div>
    <div className="actions">
      {!settings.notificationsEnabled && <button className="btn" onClick={async()=>setNotificationsEnabled(await requestNotifications())}><Bell size={16}/>{t('enableNotifications')}</button>}
      {!settings.soundEnabled && <button className="btn" onClick={async()=>setSoundEnabled(await unlockSound())}><Volume2 size={16}/>{t('enableSound')}</button>}
    </div>
  </div>;
}
