import type { TimeScene } from '../types/settings';

export function getTimeScene(date = new Date()): TimeScene {
  const h = date.getHours();
  if (h < 4) return 'midnight';
  if (h < 6) return 'dawn';
  if (h < 8) return 'sunrise';
  if (h < 11) return 'morning';
  if (h < 14) return 'noon';
  if (h < 17) return 'afternoon';
  if (h < 19) return 'sunset';
  if (h < 23) return 'night';
  return 'midnight';
}

export function sceneGradient(scene: TimeScene): [string, string, string] {
  const map: Record<TimeScene, [string, string, string]> = {
    midnight: ['#020617', '#111827', '#312e81'],
    night: ['#020617', '#0f172a', '#1e3a8a'],
    dawn: ['#1e1b4b', '#7c3aed', '#f9a8d4'],
    sunrise: ['#7c2d12', '#fb923c', '#fef3c7'],
    morning: ['#075985', '#38bdf8', '#ecfeff'],
    noon: ['#0369a1', '#60a5fa', '#f8fafc'],
    afternoon: ['#0f766e', '#f59e0b', '#fef9c3'],
    sunset: ['#7f1d1d', '#f97316', '#a855f7'],
    rain: ['#0f172a', '#334155', '#64748b'],
    snow: ['#1e3a8a', '#bfdbfe', '#ffffff']
  };
  return map[scene];
}
