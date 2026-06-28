export type EnvironmentMode = 'midnight'|'night'|'dawn'|'sunrise'|'morning'|'noon'|'afternoon'|'sunset'|'rain'|'snow';
export function getTimeMode(date=new Date()): EnvironmentMode {
  const h=date.getHours();
  if(h<4) return 'midnight'; if(h<6) return 'dawn'; if(h<8) return 'sunrise'; if(h<11) return 'morning'; if(h<14) return 'noon'; if(h<17) return 'afternoon'; if(h<19) return 'sunset'; return 'night';
}
export function modeGradient(mode:EnvironmentMode){
  return {
    midnight:['#020617','#111827','#312e81'], night:['#06111f','#172554','#020617'], dawn:['#1e1b4b','#7c3aed','#fda4af'], sunrise:['#312e81','#f97316','#fde68a'], morning:['#075985','#38bdf8','#dcfce7'], noon:['#0369a1','#7dd3fc','#fef9c3'], afternoon:['#0f766e','#f59e0b','#fed7aa'], sunset:['#7c2d12','#fb7185','#f97316'], rain:['#0f172a','#334155','#64748b'], snow:['#e0f2fe','#f8fafc','#bae6fd']
  }[mode];
}
