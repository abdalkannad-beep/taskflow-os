import { BarChart3, CheckSquare, CalendarDays, Timer, Settings } from 'lucide-react';
import { useUiStore, type ViewKey } from '../../store/uiStore';
import { useI18n } from '../../i18n/useI18n';
const dock:[ViewKey, any][]=[['dashboard',BarChart3],['tasks',CheckSquare],['calendar',CalendarDays],['focus',Timer],['settings',Settings]];
export function MobileDock(){ const {t}=useI18n(); const view=useUiStore(s=>s.view); const setView=useUiStore(s=>s.setView); return <nav className="mobile-dock">{dock.map(([key,Icon])=><button key={key} className={view===key?'active':''} onClick={()=>setView(key)}><Icon size={18}/><span>{t(key)}</span></button>)}</nav>; }
