import { BookOpenCheck, Brain, BriefcaseBusiness, Building2, Code2, Coffee, Home, Lightbulb, Users, Play, RefreshCw, ScrollText, Volume2, VolumeX, Waves, Languages, Presentation, WalletCards, Plane, HeartPulse, MoonStar, LibraryBig, Focus } from 'lucide-react';
import { ENVIRONMENT_PROFILES } from '../../engines/environmentProfiles';
import { formatSceneClock } from '../../engines/solarTime';
import { ambientSoundService } from '../../services/ambientSoundService';
import { getWeatherSnapshot } from '../../services/weatherService';
import { useI18n } from '../../i18n/useI18n';
import { useSettingsStore } from '../../store/settingsStore';
import type { EnvironmentScene, WorkspaceContext } from '../../types/environment';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { pick } from '../../utils/i18nHelpers';

const scenes = Object.keys(ENVIRONMENT_PROFILES) as EnvironmentScene[];
const contextModes: WorkspaceContext[] = ['auto','study','exam','institute','work','meeting','deepWork','research','language','presentation','creative','reading','coding','nightStudy','financeFocus','travelPrep','health','family','relax','personal'];

const contextConfig: Record<WorkspaceContext, { sceneMode: 'auto' | EnvironmentScene; intensity: 'low' | 'medium' | 'high'; icon: ReactNode; ar: string; en: string; hintAr: string; hintEn: string }> = {
  auto: { sceneMode: 'auto', intensity: 'medium', icon: <RefreshCw size={18}/>, ar: 'تلقائي', en: 'Auto', hintAr: 'يتغير حسب الوقت والطقس.', hintEn: 'Changes by time and weather.' },
  study: { sceneMode: 'morning', intensity: 'high', icon: <BookOpenCheck size={18}/>, ar: 'دراسة', en: 'Study', hintAr: 'ألوان صباحية واضحة وتركيز أعلى.', hintEn: 'Clear morning colors and stronger focus.' },
  exam: { sceneMode: 'sunrise', intensity: 'high', icon: <Brain size={18}/>, ar: 'اختبار', en: 'Exam', hintAr: 'بيئة تركيز قوية للمراجعة النهائية والاختبارات.', hintEn: 'High-focus mode for final review and exams.' },
  institute: { sceneMode: 'afternoon', intensity: 'medium', icon: <Building2 size={18}/>, ar: 'معهد', en: 'Institute', hintAr: 'بيئة منظمة للحصص والحضور.', hintEn: 'Structured mode for classes and attendance.' },
  work: { sceneMode: 'noon', intensity: 'high', icon: <BriefcaseBusiness size={18}/>, ar: 'عمل', en: 'Work', hintAr: 'إضاءة قوية للإنجاز والتسليم.', hintEn: 'Bright mode for delivery and execution.' },
  meeting: { sceneMode: 'morning', intensity: 'medium', icon: <Users size={18}/>, ar: 'اجتماع', en: 'Meeting', hintAr: 'هدوء واضح للمواعيد والنقاشات.', hintEn: 'Clear calm mode for meetings and discussions.' },
  creative: { sceneMode: 'sunset', intensity: 'medium', icon: <Lightbulb size={18}/>, ar: 'إبداع', en: 'Creative', hintAr: 'ألوان دافئة للعصف الذهني والتصميم.', hintEn: 'Warm colors for brainstorming and design.' },
  reading: { sceneMode: 'dawn', intensity: 'low', icon: <ScrollText size={18}/>, ar: 'قراءة', en: 'Reading', hintAr: 'إضاءة هادئة للقراءة الطويلة والتلخيص.', hintEn: 'Soft light for long reading and summarizing.' },
  coding: { sceneMode: 'midnight', intensity: 'medium', icon: <Code2 size={18}/>, ar: 'برمجة', en: 'Coding', hintAr: 'خلفية ليلية هادئة للتركيز التقني.', hintEn: 'Calm night mode for technical focus.' },
  relax: { sceneMode: 'rain', intensity: 'low', icon: <Coffee size={18}/>, ar: 'استراحة', en: 'Relax', hintAr: 'مطر خفيف وطاقة منخفضة للراحة.', hintEn: 'Light rain and low intensity for recovery.' },
  personal: { sceneMode: 'sunset', intensity: 'low', icon: <Home size={18}/>, ar: 'شخصي', en: 'Personal', hintAr: 'هدوء للحياة الشخصية والاستراحة.', hintEn: 'Calm mode for personal tasks and recovery.' },
  research: { sceneMode: 'dawn', intensity: 'high', icon: <LibraryBig size={18}/>, ar: 'بحث', en: 'Research', hintAr: 'هدوء وتحليل للمراجع والكتابة الطويلة.', hintEn: 'Calm analytical mode for sources and long writing.' },
  language: { sceneMode: 'morning', intensity: 'medium', icon: <Languages size={18}/>, ar: 'لغة', en: 'Language', hintAr: 'مراجعة كلمات، استماع، وتدريب نطق.', hintEn: 'Vocabulary, listening, and speaking practice.' },
  presentation: { sceneMode: 'sunrise', intensity: 'high', icon: <Presentation size={18}/>, ar: 'عرض تقديمي', en: 'Presentation', hintAr: 'طاقة واضحة للبروفات وتجهيز الشرائح.', hintEn: 'Clear energy for rehearsals and slides.' },
  financeFocus: { sceneMode: 'noon', intensity: 'medium', icon: <WalletCards size={18}/>, ar: 'مالية', en: 'Finance', hintAr: 'متابعة مصاريف، فواتير، وميزانية.', hintEn: 'Expenses, invoices, and budgeting.' },
  travelPrep: { sceneMode: 'afternoon', intensity: 'medium', icon: <Plane size={18}/>, ar: 'سفر', en: 'Travel prep', hintAr: 'قوائم سفر، مواعيد، وتجهيزات.', hintEn: 'Travel lists, dates, and preparation.' },
  health: { sceneMode: 'morning', intensity: 'low', icon: <HeartPulse size={18}/>, ar: 'صحة', en: 'Health', hintAr: 'عادات صحية ومشي واستراحة للعين.', hintEn: 'Healthy habits, walking, and eye breaks.' },
  family: { sceneMode: 'sunset', intensity: 'low', icon: <Users size={18}/>, ar: 'أسرة', en: 'Family', hintAr: 'مهام عائلية ووقت هادئ.', hintEn: 'Family tasks and calm time.' },
  nightStudy: { sceneMode: 'night', intensity: 'medium', icon: <MoonStar size={18}/>, ar: 'مذاكرة ليلية', en: 'Night study', hintAr: 'إضاءة ليلية هادئة للمراجعة.', hintEn: 'Quiet night light for review.' },
  deepWork: { sceneMode: 'midnight', intensity: 'high', icon: <Focus size={18}/>, ar: 'تركيز عميق', en: 'Deep work', hintAr: 'أقل مشتتات وأعلى تركيز.', hintEn: 'Minimal distractions and maximum focus.' }
};

export function EnvironmentControlPanel() {
  const { t, locale } = useI18n();
  const env = useSettingsStore(s=>s.settings.environment);
  const setEnvironment = useSettingsStore(s=>s.setEnvironment);
  const [status, setStatus] = useState('');

  async function enableAmbient() {
    await ambientSoundService.enable();
    setEnvironment({ ambientSoundEnabled: true });
  }

  async function testWeather() {
    setStatus(t('envUpdatingWeather'));
    const snap = await getWeatherSnapshot(env.weatherCity);
    setStatus(`${snap.city} • ${snap.temperatureC}°C • ${t(`weather${snap.condition[0].toUpperCase()+snap.condition.slice(1)}` as any)}`);
  }

  function applyContext(context: WorkspaceContext) {
    const config = contextConfig[context];
    setEnvironment({ workspaceContext: context, sceneMode: config.sceneMode, intensity: config.intensity, motionEnabled: true });
    setStatus(pick(locale, `تم تفعيل بيئة ${config.ar}.`, `${config.en} environment activated.`));
  }

  return <div className="environment-panel grid">
    <div className="card environment-hero-card">
      <div className="section-title"><h2>{t('environmentEngine')}</h2><span className="badge">{formatSceneClock()}</span></div>
      <p className="muted">{t('environmentEngineDesc')}</p>
      <div className="context-mode-grid">
        {contextModes.map((context) => {
          const config = contextConfig[context];
          return <button type="button" key={context} className={`context-mode-card ${env.workspaceContext === context ? 'active' : ''}`} onClick={() => applyContext(context)}>
            {config.icon}
            <strong>{locale === 'ar' ? config.ar : config.en}</strong>
            <small>{locale === 'ar' ? config.hintAr : config.hintEn}</small>
          </button>;
        })}
      </div>
      <div className="environment-switches">
        <label className="switch-row"><input type="checkbox" checked={env.motionEnabled} onChange={e=>setEnvironment({motionEnabled:e.target.checked})}/> {t('envMotion')}</label>
        <label className="switch-row"><input type="checkbox" checked={env.weatherEnabled} onChange={e=>setEnvironment({weatherEnabled:e.target.checked})}/> {t('envWeather')}</label>
        <label className="switch-row"><input type="checkbox" checked={env.ambientSoundEnabled} onChange={e=> e.target.checked ? enableAmbient() : setEnvironment({ambientSoundEnabled:false})}/> {env.ambientSoundEnabled ? <Volume2 size={16}/> : <VolumeX size={16}/>} {t('envAmbientSound')}</label>
      </div>
      <div className="form-grid environment-grid">
        <select className="field" value={env.workspaceContext} onChange={e=>applyContext(e.target.value as WorkspaceContext)}>
          {contextModes.map((context) => <option value={context} key={context}>{locale === 'ar' ? contextConfig[context].ar : contextConfig[context].en}</option>)}
        </select>
        <select className="field" value={env.sceneMode} onChange={e=>setEnvironment({sceneMode:e.target.value as any, workspaceContext: 'auto'})}>
          <option value="auto">{t('envAuto')}</option>
          {scenes.map(scene=><option key={scene} value={scene}>{t(ENVIRONMENT_PROFILES[scene].labelKey as any)}</option>)}
        </select>
        <select className="field" value={env.intensity} onChange={e=>setEnvironment({intensity:e.target.value as any})}>
          <option value="low">{t('envLow')}</option><option value="medium">{t('envMedium')}</option><option value="high">{t('envHigh')}</option>
        </select>
        <input className="field" value={env.weatherCity} onChange={e=>setEnvironment({weatherCity:e.target.value})} placeholder={locale === 'ar' ? 'الدوحة' : 'Doha'} />
        <button className="btn" onClick={testWeather}><RefreshCw size={16}/>{t('envTestWeather')}</button>
      </div>
      {status && <p className="smart-line">{status}</p>}
    </div>
    <div className="environment-scene-grid">
      {scenes.map(scene => <button key={scene} className={`scene-card ${env.sceneMode===scene?'active':''}`} onClick={()=>setEnvironment({sceneMode:scene, workspaceContext:'auto'})} style={{'--scene-accent': ENVIRONMENT_PROFILES[scene].accent} as any}>
        <span className="scene-icon">{sceneIcon(scene)}</span>
        <strong>{t(ENVIRONMENT_PROFILES[scene].labelKey as any)}</strong>
        <small>{t(ENVIRONMENT_PROFILES[scene].descriptionKey as any)}</small>
      </button>)}
    </div>
    <div className="card">
      <div className="section-title"><h2>{t('ambientLab')}</h2><button className="btn" onClick={enableAmbient}><Play size={16}/>{t('enableSound')}</button></div>
      <p className="muted">{t('ambientLabDesc')}</p>
      <div className="signal-grid"><span><Waves size={14}/> {t('soundRain')}</span><span>{t('soundBirds')}</span><span>{t('soundNight')}</span><span>{t('soundWind')}</span></div>
    </div>
  </div>
}
function sceneIcon(scene: EnvironmentScene) {
  return ({midnight:'🌌',night:'🌙',dawn:'🌄',sunrise:'🌅',morning:'🌤️',noon:'☀️',afternoon:'🌞',sunset:'🌇',rain:'🌧️',snow:'❄️',fog:'🌫️',storm:'⛈️'} as Record<EnvironmentScene,string>)[scene];
}
