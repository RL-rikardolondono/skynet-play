// SkyNet Play para Windows: abre skynetplaytv.com y le da a la página lo mismo que la app Android
// (pedir el catálogo de Pluto TV desde este PC y mantener la pantalla encendida).
const { app, BrowserWindow, ipcMain, shell, net, powerSaveBlocker, Menu } = require('electron');
const path = require('path');
const SITIO = 'https://skynetplaytv.com/';
let ventana, bloqueo = null;
if (!app.requestSingleInstanceLock()) app.quit();
app.on('second-instance', () => { if (ventana) { if (ventana.isMinimized()) ventana.restore(); ventana.focus(); } });
function crear() {
  Menu.setApplicationMenu(null);
  ventana = new BrowserWindow({
    width: 1280, height: 780, minWidth: 360, minHeight: 500, backgroundColor: '#000000', title: 'SkyNet Play',
    icon: path.join(__dirname, 'build', 'icon.png'), autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true }
  });
  ventana.webContents.setUserAgent(ventana.webContents.getUserAgent() + ' SkyNetPlayApp/1.5 Windows');
  ventana.loadURL(SITIO);
  // Enlaces a otros sitios se abren en el navegador normal
  ventana.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:\/\//i.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  ventana.webContents.on('will-navigate', (e, url) => { if (!/^https:\/\/(www\.)?skynetplaytv\.com\//.test(url)) { e.preventDefault(); if (/^https?:\/\//i.test(url)) shell.openExternal(url); } });
  // F11 pantalla completa, Alt+Izquierda / botón atrás del mouse = regresar
  ventana.webContents.on('before-input-event', (e, k) => {
    if (k.type !== 'keyDown') return;
    if (k.key === 'F11') { ventana.setFullScreen(!ventana.isFullScreen()); e.preventDefault(); }
    if (k.key === 'Escape' && ventana.isFullScreen()) { ventana.setFullScreen(false); }
    if (k.alt && k.key === 'ArrowLeft' && ventana.webContents.canGoBack()) { ventana.webContents.goBack(); e.preventDefault(); }
  });
  ventana.on('app-command', (e, cmd) => { if (cmd === 'browser-backward' && ventana.webContents.canGoBack()) ventana.webContents.goBack(); });
}
ipcMain.handle('pedir', async (e, url, auth) => {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !(u.hostname === 'pluto.tv' || u.hostname.endsWith('.pluto.tv'))) return [403, 'no permitido'];
    const h = { 'Accept': 'application/json' };
    if (auth) h['Authorization'] = auth;
    const r = await net.fetch(url, { headers: h });
    return [r.status, await r.text()];
  } catch (err) { return [599, String(err && err.message)]; }
});
ipcMain.on('pantalla', (e, on) => {
  if (on && bloqueo === null) bloqueo = powerSaveBlocker.start('prevent-display-sleep');
  if (!on && bloqueo !== null) { powerSaveBlocker.stop(bloqueo); bloqueo = null; }
});
app.whenReady().then(crear);
app.on('window-all-closed', () => app.quit());
