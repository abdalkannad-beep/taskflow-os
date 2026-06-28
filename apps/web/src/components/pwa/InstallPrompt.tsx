import { useEffect, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { pwaInstallService } from '../../desktopMobile/pwaInstallService';
import { useI18n } from '../../i18n/useI18n';
import type { InstallState } from '../../types/device';
export function InstallPrompt(){ const {t}=useI18n(); const [state,setState]=useState<InstallState>(pwaInstallService.getState()); useEffect(()=>pwaInstallService.subscribe(setState),[]); if(state==='installed') return <div className="install-card ready"><Smartphone size={18}/><span>{t('pwaInstalled')}</span></div>; if(state!=='ready') return <div className="install-card muted"><Smartphone size={18}/><span>{t('pwaWaiting')}</span></div>; return <button className="install-card action" onClick={()=>pwaInstallService.install().then(setState)}><Download size={18}/><span>{t('installApp')}</span></button>; }
