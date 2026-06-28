import type { DeviceMode, DeviceSnapshot } from '../types/device';
const getMode = (width:number): DeviceMode => width < 720 ? 'mobile' : width < 1100 ? 'tablet' : 'desktop';
function isStandalone() {
  try {
    return typeof window.matchMedia === 'function' ? window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone === true : false;
  } catch { return false; }
}
export const deviceService = {
  snapshot(): DeviceSnapshot {
    const width = window.innerWidth || 1280;
    const height = window.innerHeight || 800;
    return { width, height, mode:getMode(width), touch:(navigator.maxTouchPoints || 0) > 0, standalone: isStandalone(), online:navigator.onLine ?? true };
  },
  subscribe(callback:(snapshot:DeviceSnapshot)=>void){
    const update=()=>callback(this.snapshot());
    window.addEventListener('resize', update); window.addEventListener('online', update); window.addEventListener('offline', update);
    update();
    return ()=>{ window.removeEventListener('resize', update); window.removeEventListener('online', update); window.removeEventListener('offline', update); };
  }
};
