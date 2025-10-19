// preload.js - The secure bridge

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // --- This is the NEW function that the HTML will call ---
  verifyKey: (keyString) => ipcRenderer.invoke('verify-key', keyString),
  
  // This function is no longer needed on the frontend, but we'll keep it for now
  getMachineId: () => ipcRenderer.invoke('get-machine-id'),

  // Window control functions
  minimize: () => ipcRenderer.send('minimize-window'),
  maximize: () => ipcRenderer.send('maximize-window'),
  close: () => ipcRenderer.send('close-window'),
  onMaximizeChange: (callback) => ipcRenderer.on('window-maximized', callback),
  onUnmaximizeChange: (callback) => ipcRenderer.on('window-unmaximized', callback),
});

