// Coronado Cowboys - Secure Electron Preload Bridge
// Exposes window.coronadoDesktop and window.steamworks to the Vite web bundle
// via contextBridge without enabling nodeIntegration.

const { contextBridge, ipcRenderer } = require('electron');

const meta = ipcRenderer.sendSync('coronado:desktop-meta-sync') || {
  isSteamDeck: false,
  platform: process.platform,
  appVersion: '1.0.0',
  steamAvailable: false
};

contextBridge.exposeInMainWorld('coronadoDesktop', Object.freeze({
  isSteamDeck: Boolean(meta.isSteamDeck),
  platform: meta.platform,
  appVersion: meta.appVersion,
  quit: () => ipcRenderer.send('coronado:quit'),
  toggleFullscreen: () => ipcRenderer.invoke('coronado:toggle-fullscreen'),
  isFullscreen: () => Boolean(ipcRenderer.sendSync('coronado:is-fullscreen-sync'))
}));

contextBridge.exposeInMainWorld('steamworks', Object.freeze({
  isAvailable: Boolean(meta.steamAvailable),
  cloud: Object.freeze({
    readFile: (name) => ipcRenderer.sendSync('coronado:cloud-read', name),
    writeFile: (name, value) => Boolean(ipcRenderer.sendSync('coronado:cloud-write', name, value)),
    deleteFile: (name) => Boolean(ipcRenderer.sendSync('coronado:cloud-delete', name))
  }),
  achievements: Object.freeze({
    unlock: (id) => Boolean(ipcRenderer.sendSync('coronado:achievement-unlock', id)),
    isUnlocked: (id) => Boolean(ipcRenderer.sendSync('coronado:achievement-check', id))
  })
}));
