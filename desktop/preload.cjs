// All that the page may ask of the program. If the game ever needs more than this to run at all, raise SHELL in update.cjs.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zoomies', {
  quit: () => ipcRenderer.send('quit'),
  fullscreen: (on) => ipcRenderer.send('fullscreen', !!on),
  picture: (name, bytes) => ipcRenderer.invoke('picture', name, bytes),
  alive: () => ipcRenderer.send('alive'),
  failed: () => ipcRenderer.send('failed'),
  updates: (what, on) => ipcRenderer.invoke('updates', what, on),
  onUpdates: (tell) => { ipcRenderer.on('updates', (_e, state) => tell(state)); },
});
