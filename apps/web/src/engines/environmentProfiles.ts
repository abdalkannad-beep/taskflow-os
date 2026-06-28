import type { EnvironmentScene } from '../types/environment';

export interface EnvironmentProfile {
  scene: EnvironmentScene;
  labelKey: string;
  descriptionKey: string;
  gradient: [string, string, string, string];
  accent: string;
  sun: { visible: boolean; x: number; y: number; radius: number; color: string; halo: string };
  moon: { visible: boolean; x: number; y: number; radius: number; color: string; halo: string };
  clouds: { count: number; alpha: number; speed: number; tint: string };
  stars: { count: number; alpha: number; twinkle: number };
  precipitation: { type: 'none' | 'rain' | 'snow'; count: number; speed: number; alpha: number };
  fog: { alpha: number; bands: number; speed: number };
  birds: { visible: boolean; count: number; speed: number };
  glow: number;
}

export const ENVIRONMENT_PROFILES: Record<EnvironmentScene, EnvironmentProfile> = {
  midnight: {
    scene: 'midnight', labelKey: 'envMidnight', descriptionKey: 'envMidnightDesc',
    gradient: ['#020617', '#111827', '#172554', '#312e81'], accent: '#818cf8',
    sun: { visible:false, x:.78, y:.22, radius:0, color:'#fff', halo:'rgba(255,255,255,0)' },
    moon: { visible:true, x:.76, y:.18, radius:42, color:'#f8fafc', halo:'rgba(199,210,254,.42)' },
    clouds: { count:4, alpha:.10, speed:.035, tint:'rgba(226,232,240,' }, stars: { count:160, alpha:.95, twinkle:.9 },
    precipitation:{type:'none', count:0, speed:0, alpha:0}, fog:{alpha:.08,bands:3,speed:.018}, birds:{visible:false,count:0,speed:0}, glow:.15
  },
  night: {
    scene: 'night', labelKey: 'envNight', descriptionKey: 'envNightDesc',
    gradient: ['#030712', '#0f172a', '#172554', '#082f49'], accent: '#38bdf8',
    sun:{visible:false,x:.75,y:.2,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'}, moon:{visible:true,x:.79,y:.23,radius:36,color:'#e0f2fe',halo:'rgba(56,189,248,.28)'},
    clouds:{count:5,alpha:.14,speed:.05,tint:'rgba(226,232,240,'}, stars:{count:115,alpha:.75,twinkle:.65}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.05,bands:2,speed:.014}, birds:{visible:false,count:0,speed:0}, glow:.2
  },
  dawn: {
    scene:'dawn', labelKey:'envDawn', descriptionKey:'envDawnDesc', gradient:['#111827','#312e81','#7c3aed','#fda4af'], accent:'#f0abfc',
    sun:{visible:false,x:.2,y:.72,radius:28,color:'#fde68a',halo:'rgba(253,230,138,.25)'}, moon:{visible:true,x:.72,y:.2,radius:26,color:'#e0e7ff',halo:'rgba(199,210,254,.22)'},
    clouds:{count:7,alpha:.20,speed:.06,tint:'rgba(255,255,255,'}, stars:{count:50,alpha:.35,twinkle:.45}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.18,bands:5,speed:.025}, birds:{visible:true,count:6,speed:.16}, glow:.32
  },
  sunrise: {
    scene:'sunrise', labelKey:'envSunrise', descriptionKey:'envSunriseDesc', gradient:['#312e81','#f97316','#fb7185','#fde68a'], accent:'#fb923c',
    sun:{visible:true,x:.18,y:.62,radius:50,color:'#fde047',halo:'rgba(251,146,60,.45)'}, moon:{visible:false,x:.8,y:.2,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:8,alpha:.27,speed:.085,tint:'rgba(255,255,255,'}, stars:{count:16,alpha:.18,twinkle:.3}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.10,bands:4,speed:.02}, birds:{visible:true,count:12,speed:.24}, glow:.52
  },
  morning: {
    scene:'morning', labelKey:'envMorning', descriptionKey:'envMorningDesc', gradient:['#075985','#0284c7','#38bdf8','#dcfce7'], accent:'#22d3ee',
    sun:{visible:true,x:.72,y:.20,radius:58,color:'#fef08a',halo:'rgba(254,240,138,.38)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:7,alpha:.28,speed:.09,tint:'rgba(255,255,255,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.03,bands:2,speed:.015}, birds:{visible:true,count:8,speed:.2}, glow:.45
  },
  noon: {
    scene:'noon', labelKey:'envNoon', descriptionKey:'envNoonDesc', gradient:['#0369a1','#0ea5e9','#7dd3fc','#fef9c3'], accent:'#facc15',
    sun:{visible:true,x:.52,y:.13,radius:68,color:'#fef08a',halo:'rgba(254,240,138,.55)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:5,alpha:.26,speed:.075,tint:'rgba(255,255,255,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:0,bands:0,speed:0}, birds:{visible:false,count:0,speed:0}, glow:.62
  },
  afternoon: {
    scene:'afternoon', labelKey:'envAfternoon', descriptionKey:'envAfternoonDesc', gradient:['#0f766e','#0891b2','#f59e0b','#fed7aa'], accent:'#f59e0b',
    sun:{visible:true,x:.72,y:.28,radius:62,color:'#fde68a',halo:'rgba(251,191,36,.42)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:8,alpha:.24,speed:.07,tint:'rgba(255,255,255,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.02,bands:1,speed:.012}, birds:{visible:false,count:0,speed:0}, glow:.48
  },
  sunset: {
    scene:'sunset', labelKey:'envSunset', descriptionKey:'envSunsetDesc', gradient:['#7c2d12','#c2410c','#fb7185','#312e81'], accent:'#fb7185',
    sun:{visible:true,x:.22,y:.62,radius:56,color:'#fb923c',halo:'rgba(251,113,133,.55)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:10,alpha:.22,speed:.06,tint:'rgba(255,237,213,'}, stars:{count:12,alpha:.18,twinkle:.2}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.04,bands:2,speed:.012}, birds:{visible:true,count:9,speed:.14}, glow:.58
  },
  rain: {
    scene:'rain', labelKey:'envRain', descriptionKey:'envRainDesc', gradient:['#020617','#0f172a','#334155','#64748b'], accent:'#60a5fa',
    sun:{visible:false,x:.72,y:.25,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'}, moon:{visible:false,x:.72,y:.2,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:14,alpha:.34,speed:.12,tint:'rgba(148,163,184,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'rain',count:340,speed:11,alpha:.55}, fog:{alpha:.11,bands:4,speed:.035}, birds:{visible:false,count:0,speed:0}, glow:.18
  },
  snow: {
    scene:'snow', labelKey:'envSnow', descriptionKey:'envSnowDesc', gradient:['#dbeafe','#f8fafc','#bae6fd','#e0f2fe'], accent:'#0284c7',
    sun:{visible:true,x:.70,y:.18,radius:42,color:'#fff7ed',halo:'rgba(255,255,255,.55)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:9,alpha:.32,speed:.055,tint:'rgba(255,255,255,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'snow',count:260,speed:1.25,alpha:.85}, fog:{alpha:.16,bands:5,speed:.018}, birds:{visible:false,count:0,speed:0}, glow:.38
  },
  fog: {
    scene:'fog', labelKey:'envFog', descriptionKey:'envFogDesc', gradient:['#0f172a','#334155','#64748b','#cbd5e1'], accent:'#94a3b8',
    sun:{visible:true,x:.64,y:.2,radius:38,color:'#f8fafc',halo:'rgba(255,255,255,.28)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:11,alpha:.28,speed:.035,tint:'rgba(226,232,240,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'none',count:0,speed:0,alpha:0}, fog:{alpha:.28,bands:9,speed:.035}, birds:{visible:false,count:0,speed:0}, glow:.23
  },
  storm: {
    scene:'storm', labelKey:'envStorm', descriptionKey:'envStormDesc', gradient:['#020617','#111827','#1e293b','#334155'], accent:'#a78bfa',
    sun:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'}, moon:{visible:false,x:0,y:0,radius:0,color:'#fff',halo:'rgba(255,255,255,0)'},
    clouds:{count:18,alpha:.40,speed:.16,tint:'rgba(71,85,105,'}, stars:{count:0,alpha:0,twinkle:0}, precipitation:{type:'rain',count:470,speed:15,alpha:.68}, fog:{alpha:.14,bands:5,speed:.04}, birds:{visible:false,count:0,speed:0}, glow:.1
  }
};
