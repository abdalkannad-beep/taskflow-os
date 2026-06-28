import { BellRing, Laptop, MonitorSmartphone, Rocket, Smartphone, Zap } from 'lucide-react';
import { InstallPrompt } from '../components/pwa/InstallPrompt';
import { DesktopStatusBar } from '../components/desktop/DesktopStatusBar';
import { nativeBridge } from '../desktopMobile/nativeBridge';
import { shortcutRegistry } from '../desktopMobile/shortcutRegistry';
import { useDeviceSnapshot } from '../hooks/useDeviceSnapshot';
import { useI18n } from '../i18n/useI18n';
import { pick } from '../utils/i18nHelpers';

const modeLabel: Record<string, { ar: string; en: string }> = {
  desktop: { ar: 'سطح مكتب', en: 'Desktop' },
  tablet: { ar: 'جهاز لوحي', en: 'Tablet' },
  mobile: { ar: 'جوال', en: 'Mobile' }
};

export function DesktopMobilePage() {
  const { t, locale } = useI18n();
  const device = useDeviceSnapshot();
  const testNotification = () => nativeBridge.notify(pick(locale, 'تاسك فلو أو إس', 'TaskFlow OS'), t('nativeNotificationTestBody'));
  return <section className="page device-page"><div className="topbar hero"><div><p className="eyebrow">{pick(locale, 'المرحلة 10', 'Sprint 10')}</p><h1>{t('desktopMobileTitle')}</h1><p>{t('desktopMobileIntro')}</p></div><div className="actions"><InstallPrompt/><button className="btn primary" onClick={testNotification}><BellRing size={16}/>{t('testNativeNotification')}</button></div></div><DesktopStatusBar/><div className="device-hero-grid"><div className="card device-preview"><div className="device-frame"><div className="device-top"/><div className="device-screen"><div className="mini-sidebar"/><div className="mini-main"><span/><span/><span/><div/></div></div></div></div><div className="grid stats device-stats"><div className="card"><div className="stat-label">{t('deviceMode')}</div><div className="stat-value">{modeLabel[device.mode] ? pick(locale, modeLabel[device.mode].ar, modeLabel[device.mode].en) : device.mode}</div></div><div className="card"><div className="stat-label">{t('screenSize')}</div><div className="stat-value small">{device.width}×{device.height}</div></div><div className="card"><div className="stat-label">{t('touchSupport')}</div><div className="stat-value">{device.touch ? t('yes') : t('no')}</div></div><div className="card"><div className="stat-label">{t('standalone')}</div><div className="stat-value">{device.standalone ? t('yes') : t('no')}</div></div></div></div><div className="layout device-layout"><div className="card"><div className="section-title"><h2><MonitorSmartphone size={18}/> {t('platformCapabilities')}</h2></div><div className="capability-grid"><div><Laptop/><strong>{t('electronDesktop')}</strong><p>{t('electronDesktopDesc')}</p></div><div><Smartphone/><strong>{t('pwaMobile')}</strong><p>{t('pwaMobileDesc')}</p></div><div><Zap/><strong>{t('performanceMode')}</strong><p>{t('performanceModeDesc')}</p></div><div><Rocket/><strong>{t('productionReady')}</strong><p>{t('productionReadyDesc')}</p></div></div></div><div className="card"><div className="section-title"><h2>{t('keyboardShortcuts')}</h2></div><div className="shortcut-list">{shortcutRegistry.map((item) => <div className="shortcut-row" key={item.id}><div><strong>{t(item.titleKey as any)}</strong><p>{t(item.descriptionKey as any)}</p></div><kbd dir="ltr">{item.keys}</kbd></div>)}</div></div></div></section>;
}
