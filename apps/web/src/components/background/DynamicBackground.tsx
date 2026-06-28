import { useEffect, useMemo, useRef, useState } from 'react';
import { BackgroundCanvasEngine } from '../../engines/backgroundCanvas';
import { sceneFromClock, sceneFromWeather } from '../../engines/solarTime';
import { ambientSoundService } from '../../services/ambientSoundService';
import { getWeatherSnapshot } from '../../services/weatherService';
import { useSettingsStore } from '../../store/settingsStore';
import type { EnvironmentScene, WeatherSnapshot } from '../../types/environment';

export function DynamicBackground() {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<BackgroundCanvasEngine | null>(null);
  const env = useSettingsStore((s) => s.settings.environment);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);

  useEffect(() => {
    let alive = true;
    async function loadWeather() {
      if (!env.weatherEnabled) return;
      const snapshot = await getWeatherSnapshot(env.weatherCity);
      if (alive) setWeather(snapshot);
    }
    loadWeather();
    const id = window.setInterval(loadWeather, 1000 * 60 * 20);
    return () => { alive = false; window.clearInterval(id); };
  }, [env.weatherCity, env.weatherEnabled]);

  const scene = useMemo<EnvironmentScene>(() => {
    const base = env.sceneMode === 'auto' ? sceneFromClock() : env.sceneMode;
    return env.weatherEnabled ? sceneFromWeather(weather?.condition, base) : base;
  }, [env.sceneMode, env.weatherEnabled, weather?.condition]);

  useEffect(() => {
    if (!ref.current) return;
    const engine = new BackgroundCanvasEngine(ref.current, { scene, intensity: env.intensity, motionEnabled: env.motionEnabled });
    engineRef.current = engine;
    engine.start();
    return () => engine.stop();
  }, []);

  useEffect(() => {
    engineRef.current?.update({ scene, intensity: env.intensity, motionEnabled: env.motionEnabled });
    if (env.ambientSoundEnabled) ambientSoundService.play(scene); else ambientSoundService.disable();
  }, [scene, env.intensity, env.motionEnabled, env.ambientSoundEnabled]);

  return <canvas ref={ref} className="dynamic-canvas" aria-hidden="true" data-scene={scene} />;
}
