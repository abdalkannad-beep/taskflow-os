import { Activity, Award, BarChart3, BellRing, Bot, BrainCircuit, CalendarDays, CheckSquare, GraduationCap, Cloud, Columns3, Files, Flame, FolderKanban, Languages, Settings, Timer, CloudSun, LayoutDashboard, UsersRound, MonitorSmartphone, LineChart, Rocket } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { useSettingsStore } from '../../store/settingsStore';
import { useUiStore, type ViewKey } from '../../store/uiStore';
const items: [ViewKey, any][] = [['dashboard',BarChart3],['studentCenter',GraduationCap],['tasks',CheckSquare],['projects',FolderKanban],['calendar',CalendarDays],['kanban',Columns3],['focus',Timer],['habits',Flame],['achievements',Award],['assistant',Bot],['aiCore',BrainCircuit],['files',Files],['sync',Cloud],['activity',Activity],['automation',BellRing],['environment',CloudSun],['productivity',LayoutDashboard],['collaboration',UsersRound],['desktopMobile',MonitorSmartphone],['analytics',LineChart],['release',Rocket],['settings',Settings]];
export function Sidebar() {
  const { t, locale } = useI18n(); const setLocale = useSettingsStore(s=>s.setLocale); const view = useUiStore(s=>s.view); const setView = useUiStore(s=>s.setView);
  return <aside className="sidebar"><div className="brand"><div className="logo">✦</div><span>{t('appName')}</span></div><nav className="nav">{items.map(([key,Icon])=><button key={key} className={view===key?'active':''} onClick={()=>setView(key)}><Icon size={18}/><span>{t(key)}</span></button>)}</nav><div className="sidebar-footer"><button className="btn" onClick={()=>setLocale(locale==='ar'?'en':'ar')}><Languages size={16}/>{t('switchLanguage')}</button></div></aside>
}
