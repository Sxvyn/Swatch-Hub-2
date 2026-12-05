const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('hub', {
  getConfig: () => ipcRenderer.invoke('config:get'),
  setConfig: patch => ipcRenderer.invoke('config:set', patch),
  getLibrary: () => ipcRenderer.invoke('library:get'),
  launch: game => ipcRenderer.invoke('game:launch', game),
  override: (id, patch) => ipcRenderer.invoke('game:override', id, patch),
  setCover: id => ipcRenderer.invoke('game:setCover', id),
  icon: p => ipcRenderer.invoke('game:icon', p),
  pickFile: opts => ipcRenderer.invoke('pick:file', opts),
  pickFolder: () => ipcRenderer.invoke('pick:folder'),
  openPath: p => ipcRenderer.invoke('open:path', p),
  openScreenshots: () => ipcRenderer.invoke('open:screenshots'),
  toggleFullscreen: () => ipcRenderer.invoke('win:fullscreen'),
  minimize: () => ipcRenderer.invoke('win:minimize'),
  quit: () => ipcRenderer.invoke('app:quit'),
  onFocus: cb => ipcRenderer.on('hub:focus', cb),
  getRunning: () => ipcRenderer.invoke('game:running'),
  closeGame: () => ipcRenderer.invoke('game:close'),
  resume: () => ipcRenderer.invoke('hub:resume'),
  home: () => ipcRenderer.invoke('hub:home'),
  onRunning: cb => ipcRenderer.on('game:running', (_e, r) => cb(r)),
  onShown: cb => ipcRenderer.on('hub:shown', (_e, info) => cb(info)),
  onHidden: cb => ipcRenderer.on('hub:hidden', () => cb()),
  onPadBtn: cb => ipcRenderer.on('pad:btn', (_e, a) => cb(a)),
  onLibraryChanged: cb => ipcRenderer.on('library:changed', (_e, info) => cb(info))
});
