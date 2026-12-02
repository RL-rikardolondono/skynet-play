const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('SkyNetApp', {
  // Devuelve una promesa con [estado, texto]
  pedirP: (url, auth) => ipcRenderer.invoke('pedir', String(url), String(auth || '')),
  pantalla: (on) => ipcRenderer.send('pantalla', !!on),
  windows: true
});
