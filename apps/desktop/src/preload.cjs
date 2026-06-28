const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('taskflowDesktop', {
  platform: process.platform,
  notify: (title, body) => ipcRenderer.send('notify', { title, body }),
  exportBackup: (payload) => ipcRenderer.invoke('export-backup', payload),
  setLaunchOnStartup: (enabled) => ipcRenderer.invoke('set-launch-on-startup', enabled),
  showTrayMessage: (title, body) => ipcRenderer.send('tray-message', { title, body }),
  onCommand: (callback) => ipcRenderer.on('desktop-command', (_event, command) => callback(command))
});
