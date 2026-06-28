import type { EnvironmentScene } from '../types/environment';

export function sceneFromClock(date = new Date()): EnvironmentScene {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h < 3.75) return 'midnight';
  if (h < 5.75) return 'dawn';
  if (h < 7.5) return 'sunrise';
  if (h < 11) return 'morning';
  if (h < 14) return 'noon';
  if (h < 17.25) return 'afternoon';
  if (h < 19.25) return 'sunset';
  if (h < 23.25) return 'night';
  return 'midnight';
}

export function sceneFromWeather(condition: string | undefined, fallback: EnvironmentScene): EnvironmentScene {
  if (!condition) return fallback;
  if (condition === 'storm') return 'storm';
  if (condition === 'rain') return 'rain';
  if (condition === 'snow') return 'snow';
  if (condition === 'fog') return 'fog';
  return fallback;
}

export function formatSceneClock(date = new Date()) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
