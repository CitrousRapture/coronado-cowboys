// Coronado Cowboys - Electron Desktop & Steam Deck Shell
// Targets built Vite dist/index.html offline, defaults to fullscreen 1280x800 on Steam Deck,
// and wires secure IPC bridges for Quit, Fullscreen, Steam Cloud, and Steam Achievements.

const path = require('node:path');
const { app, BrowserWindow, ipcMain } = require('electron');
const { createSteamworksBridge } = require('./steamworksBridge.cjs');

const IS_STEAM_DECK =
  process.env.SteamDeck === '1' ||
  process.env.STEAM_DECK === '1' ||
  process.env.SteamGamepadUI === '1';

const STEAM_APP_ID = Number(process.env.CORONADO_STEAM_APP_ID || 480);

let mainWindow = null;
let steamBridge = null;

function createMainWindow() {
  const startFullscreen = IS_STEAM_DECK || process.env.CORONADO_FULLSCREEN === '1';

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 540,
    backgroundColor: '#041630',
    title: 'Coronado Cowboys',
    fullscreen: startFullscreen,
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false
    }
  });

  mainWindow.removeMenu();

  // Keep desktop app strictly offline-contained (block accidental external popups/navigations)
  mainWindow.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const devUrl = process.env.CORONADO_DEV_URL;
    if (devUrl && url.startsWith(devUrl)) return;
    if (url.startsWith('file://')) return;
    event.preventDefault();
  });

  mainWindow.once('ready-to-show', () => {
    if (mainWindow) mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const devUrl = process.env.CORONADO_DEV_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

function registerIpcHandlers() {
  ipcMain.on('coronado:quit', () => {
    app.quit();
  });

  ipcMain.handle('coronado:toggle-fullscreen', () => {
    if (!mainWindow) return false;
    const next = !mainWindow.isFullScreen();
    mainWindow.setFullScreen(next);
    return next;
  });

  ipcMain.on('coronado:is-fullscreen-sync', (event) => {
    event.returnValue = Boolean(mainWindow && mainWindow.isFullScreen());
  });

  ipcMain.on('coronado:desktop-meta-sync', (event) => {
    event.returnValue = {
      isSteamDeck: IS_STEAM_DECK,
      platform: process.platform,
      appVersion: app.getVersion(),
      steamAvailable: Boolean(steamBridge && steamBridge.isSteamAvailable)
    };
  });

  // Synchronous Steam Cloud IPC mirrors SaveService's sync storage driver contract
  ipcMain.on('coronado:cloud-read', (event, filename) => {
    event.returnValue = steamBridge ? steamBridge.cloud.readFile(filename) : null;
  });

  ipcMain.on('coronado:cloud-write', (event, filename, data) => {
    event.returnValue = steamBridge ? steamBridge.cloud.writeFile(filename, data) : false;
  });

  ipcMain.on('coronado:cloud-delete', (event, filename) => {
    event.returnValue = steamBridge ? steamBridge.cloud.deleteFile(filename) : false;
  });

  ipcMain.on('coronado:achievement-unlock', (event, id) => {
    event.returnValue = steamBridge ? steamBridge.achievements.unlock(id) : false;
  });

  ipcMain.on('coronado:achievement-check', (event, id) => {
    event.returnValue = steamBridge ? steamBridge.achievements.isUnlocked(id) : false;
  });
}

// Required for smooth WebGL + Steam Overlay compatibility on Linux/Steam Deck
app.commandLine.appendSwitch('in-process-gpu');
app.commandLine.appendSwitch('enable-webgl');
app.commandLine.appendSwitch('ignore-gpu-blocklist');

app.whenReady().then(() => {
  steamBridge = createSteamworksBridge({
    appId: STEAM_APP_ID,
    fallbackDir: path.join(app.getPath('userData'), 'steam-cloud')
  });
  registerIpcHandlers();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
