export type EnvironmentScene = 'midnight' | 'night' | 'dawn' | 'sunrise' | 'morning' | 'noon' | 'afternoon' | 'sunset' | 'rain' | 'snow' | 'fog' | 'storm';

export type EnvironmentIntensity = 'low' | 'medium' | 'high';
export type WorkspaceContext = 'auto' | 'study' | 'exam' | 'institute' | 'work' | 'meeting' | 'creative' | 'reading' | 'coding' | 'relax' | 'personal' | 'research' | 'language' | 'presentation' | 'financeFocus' | 'travelPrep' | 'health' | 'family' | 'nightStudy' | 'deepWork';

export interface WeatherSnapshot {
  city: string;
  temperatureC: number;
  humidity: number;
  windKph: number;
  cloudCover: number;
  condition: 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog' | 'storm';
  sunrise: string;
  sunset: string;
  updatedAt: string;
  source: 'local-simulation' | 'api';
}

export interface EnvironmentPreferences {
  sceneMode: 'auto' | EnvironmentScene;
  intensity: EnvironmentIntensity;
  workspaceContext: WorkspaceContext;
  motionEnabled: boolean;
  ambientSoundEnabled: boolean;
  weatherEnabled: boolean;
  weatherCity: string;
}

export interface EnvironmentSnapshot {
  scene: EnvironmentScene;
  labelKey: string;
  weather: WeatherSnapshot;
  accent: string;
  descriptionKey: string;
}
