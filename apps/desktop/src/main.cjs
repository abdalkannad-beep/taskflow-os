const { app, BrowserWindow, shell, Notification, ipcMain, dialog, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
let mainWindow; let tray;
function createWindow(){
  mainWindow = new BrowserWindow({ width: 1380, height: 900, minWidth: 980, minHeight: 680, title: 'TaskFlow OS', backgroundColor:'#070b14', show:false, webPreferences: { preload:path.join(__dirname,'preload.cjs'), nodeIntegration: false, contextIsolation: true } });
  const devUrl = process.env.TASKFLOW_DEV_URL || 'http://localhost:5173';
  mainWindow.loadURL(devUrl);
  mainWindow.once('ready-to-show',()=>mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({url})=>{ shell.openExternal(url); return { action:'deny' }; });
}
function createTray(){
  const icon = nativeImage.createEmpty();
  tray = new Tray(icon);
  tray.setToolTip('TaskFlow OS');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label:'Open TaskFlow OS', click:()=>{ if(!mainWindow) createWindow(); mainWindow.show(); } },
    { label:'Quick Focus', click:()=>mainWindow?.webContents.send('desktop-command','focus:open') },
    { label:'Quit', click:()=>app.quit() }
  ]));
}
app.whenReady().then(()=>{ createWindow(); createTray(); });
app.on('window-all-closed',()=>{ if(process.platform!=='darwin') app.quit(); });
app.on('activate',()=>{ if(BrowserWindow.getAllWindows().length===0) createWindow(); });
ipcMain.on('notify', (_event, { title, body }) => { if(Notification.isSupported()) new Notification({ title, body }).show(); });
ipcMain.handle('export-backup', async (_event, payload) => { const result = await dialog.showSaveDialog({ title:'Export TaskFlow Backup', defaultPath:'taskflow-backup.json', filters:[{name:'JSON', extensions:['json']}] }); if(result.canceled || !result.filePath) return 'cancelled'; require('fs').writeFileSync(result.filePath, payload, 'utf8'); return result.filePath; });
ipcMain.handle('set-launch-on-startup', (_event, enabled) => { app.setLoginItemSettings({ openAtLogin: Boolean(enabled) }); return app.getLoginItemSettings().openAtLogin; });
ipcMain.on('tray-message', (_event, {title, body}) => tray?.displayBalloon?.({ title, content: body }));
