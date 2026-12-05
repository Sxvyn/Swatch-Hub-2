const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('pad', {
  home: () => ipcRenderer.send('pad:home'),
  btn: action => ipcRenderer.send('pad:btn', action),
  getConfig: () => ipcRenderer.invoke('pad:config'),
  onConfig: cb => ipcRenderer.on('pad:config', (_e, c) => cb(c))
});
