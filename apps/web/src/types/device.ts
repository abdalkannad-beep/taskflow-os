export type DeviceMode = 'desktop' | 'tablet' | 'mobile';
export type InstallState = 'unsupported' | 'ready' | 'installed' | 'dismissed';
export interface DeviceSnapshot { width: number; height: number; mode: DeviceMode; touch: boolean; standalone: boolean; online: boolean; }
export interface ShortcutAction { id: string; keys: string; titleKey: string; descriptionKey: string; command: string; }
export interface NativeCapability { id: string; titleKey: string; status: 'ready' | 'needsPermission' | 'desktopOnly' | 'unsupported'; }
