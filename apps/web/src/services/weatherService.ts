import type { WeatherSnapshot } from '../types/environment';

type CityPreset = { lat: number; lon: number; tz: string; name: string };
const PRESETS: Record<string, CityPreset> = {
  doha: { name: 'Doha', lat: 25.2854, lon: 51.5310, tz: 'Asia/Qatar' },
  riyadh: { name: 'Riyadh', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh' },
  dubai: { name: 'Dubai', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai' },
  sanaa: { name: 'Sanaa', lat: 15.3694, lon: 44.1910, tz: 'Asia/Aden' },
  london: { name: 'London', lat: 51.5072, lon: -0.1276, tz: 'Europe/London' }
};

function codeToCondition(code: number): WeatherSnapshot['condition'] {
  if ([95, 96, 99].includes(code)) return 'storm';
  if ([45, 48].includes(code)) return 'fog';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'rain';
  if ([1, 2, 3].includes(code)) return 'cloudy';
  return 'clear';
}

function fallback(city: string): WeatherSnapshot {
  const now = new Date();
  const hour = now.getHours();
  const rainy = city.toLowerCase().includes('london');
  const cold = city.toLowerCase().includes('snow');
  return {
    city,
    temperatureC: cold ? 1 : rainy ? 13 : hour > 11 && hour < 17 ? 34 : 27,
    humidity: rainy ? 79 : 48,
    windKph: rainy ? 21 : 9,
    cloudCover: rainy ? 88 : 22,
    condition: cold ? 'snow' : rainy ? 'rain' : 'clear',
    sunrise: '05:10',
    sunset: '18:25',
    updatedAt: now.toISOString(),
    source: 'local-simulation'
  };
}

export async function getWeatherSnapshot(city: string): Promise<WeatherSnapshot> {
  const key = city.trim().toLowerCase();
  const preset = PRESETS[key] || PRESETS.doha;
  try {
    const params = new URLSearchParams({
      latitude: String(preset.lat),
      longitude: String(preset.lon),
      current: 'temperature_2m,relative_humidity_2m,weather_code,cloud_cover,wind_speed_10m',
      daily: 'sunrise,sunset',
      timezone: preset.tz
    });
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('weather failed');
    const data = await response.json();
    const sunrise = String(data.daily?.sunrise?.[0] || '').split('T')[1]?.slice(0,5) || '05:10';
    const sunset = String(data.daily?.sunset?.[0] || '').split('T')[1]?.slice(0,5) || '18:25';
    return {
      city: preset.name,
      temperatureC: Math.round(data.current?.temperature_2m ?? 28),
      humidity: Math.round(data.current?.relative_humidity_2m ?? 50),
      windKph: Math.round(data.current?.wind_speed_10m ?? 8),
      cloudCover: Math.round(data.current?.cloud_cover ?? 20),
      condition: codeToCondition(Number(data.current?.weather_code ?? 0)),
      sunrise,
      sunset,
      updatedAt: new Date().toISOString(),
      source: 'api'
    };
  } catch {
    return fallback(preset.name || city || 'Doha');
  }
}
