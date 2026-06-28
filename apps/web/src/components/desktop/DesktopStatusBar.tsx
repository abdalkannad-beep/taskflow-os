import { MonitorSmartphone, Wifi, WifiOff } from 'lucide-react';
import { useDeviceSnapshot } from '../../hooks/useDeviceSnapshot';
import { useI18n } from '../../i18n/useI18n';
import { pick } from '../../utils/i18nHelpers';

const modeLabel: Record<string, { ar: string; en: string }> = {
  desktop: { ar: 'سطح مكتب', en: 'Desktop' },
  tablet: { ar: 'جهاز لوحي', en: 'Tablet' },
  mobile: { ar: 'جوال', en: 'Mobile' }
};

export function DesktopStatusBar() {
  const { locale } = useI18n();
  const device = useDeviceSnapshot();
  return <div className="desktop-status"><span><MonitorSmartphone size={16}/>{modeLabel[device.mode] ? pick(locale, modeLabel[device.mode].ar, modeLabel[device.mode].en) : device.mode}</span><span>{device.online ? <Wifi size={16}/> : <WifiOff size={16}/>} {device.online ? pick(locale, 'متصل', 'Online') : pick(locale, 'غير متصل', 'Offline')}</span></div>;
}
