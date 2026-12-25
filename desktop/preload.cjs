const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zoomies', { quit: () => ipcRenderer.send('quit'), fullscreen: (on) => ipcRenderer.send('fullscreen', !!on), picture: (name, bytes) => ipcRenderer.invoke('picture', name, bytes) });
