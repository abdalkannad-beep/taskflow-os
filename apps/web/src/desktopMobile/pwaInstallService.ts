import type { InstallState } from '../types/device';
type BeforeInstallPromptEvent = Event & { prompt:()=>Promise<void>; userChoice:Promise<{outcome:'accepted'|'dismissed'}>; };
let deferred: BeforeInstallPromptEvent | null = null;
const listeners = new Set<(state:InstallState)=>void>();
function emit(state:InstallState){ listeners.forEach(fn=>fn(state)); }
function standalone(){ try { return typeof window.matchMedia === 'function' && window.matchMedia('(display-mode: standalone)').matches; } catch { return false; } }
window.addEventListener('beforeinstallprompt', (event)=>{ event.preventDefault(); deferred = event as BeforeInstallPromptEvent; emit('ready'); });
window.addEventListener('appinstalled', ()=>{ deferred = null; emit('installed'); });
export const pwaInstallService = {
  getState(): InstallState { if (standalone()) return 'installed'; return deferred ? 'ready' : 'unsupported'; },
  subscribe(callback:(state:InstallState)=>void){ listeners.add(callback); callback(this.getState()); return ()=>{ listeners.delete(callback); }; },
  async install(){ if(!deferred) return 'unsupported' as InstallState; await deferred.prompt(); const choice = await deferred.userChoice; deferred = null; const state = choice.outcome === 'accepted' ? 'installed' : 'dismissed'; emit(state); return state; }
};
