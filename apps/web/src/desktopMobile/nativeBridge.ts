declare global { interface Window { taskflowDesktop?: { platform:string; notify:(title:string, body:string)=>void; exportBackup:(payload:string)=>Promise<string>; setLaunchOnStartup?:(enabled:boolean)=>Promise<boolean>; showTrayMessage?:(title:string, body:string)=>void; }; } }
export const nativeBridge = {
  isDesktop(){ return Boolean(window.taskflowDesktop); },
  platform(){ return window.taskflowDesktop?.platform ?? 'web'; },
  notify(title:string, body:string){ if(window.taskflowDesktop) window.taskflowDesktop.notify(title, body); else if('Notification' in window && Notification.permission === 'granted') new Notification(title, { body }); },
  async exportBackup(payload:string){ return window.taskflowDesktop?.exportBackup ? await window.taskflowDesktop.exportBackup(payload) : 'web-download'; },
  async setLaunchOnStartup(enabled:boolean){ return await window.taskflowDesktop?.setLaunchOnStartup?.(enabled) ?? false; },
  tray(title:string, body:string){ window.taskflowDesktop?.showTrayMessage?.(title, body); }
};
