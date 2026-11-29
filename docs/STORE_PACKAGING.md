# Coronado Cowboys: Steam & Mobile Store Packaging Guide

This repository builds a single offline-first Vite bundle in `dist/` that runs on Web, Steam (Windows, macOS, Linux, and Steam Deck via Electron), and iOS/Android App Stores (via Capacitor).

## 1. Steam Desktop & Steam Deck (Electron + steamworks.js)

Pre-configured shell files live in `electron/`:
- `electron/main.cjs`: Offline window shell, auto-fullscreen on Steam Deck (`1280x800`), strict `contextIsolation` + `sandbox`, and IPC handlers for Quit, Fullscreen, Steam Cloud, and Steam Achievements.
- `electron/preload.cjs`: Exposes `window.coronadoDesktop` and `window.steamworks`.
- `electron/steamworksBridge.cjs`: Optional `steamworks.js` loader with automatic local fallback in `userData/steam-cloud/`.
- `electron/electron-builder.yml`: Packaging manifest for Windows (NSIS/zip), macOS (universal DMG), and Linux/Steam Deck (AppImage/tar.gz).

### Build Steps (when ready to package desktop binaries)
```bash
npm install --save-dev electron electron-builder
npm install steamworks.js
# Set your Steam App ID before packaging:
CORONADO_STEAM_APP_ID=<YOUR_APP_ID> npm run desktop:start
npm run desktop:pack
```

### Steam Achievements Hooked in Engine
- `ACH_FIRST_SORTIE`: Complete any scored sortie.
- `ACH_CARRIER_TRAP`: Land safely on the carrier deck.
- `ACH_ACE_FIVE_SPLASHES`: Record 5 or more splashes in one sortie.
- `ACH_DEEP_STRIKE_20NM`: Reach 20 NM or further from base.
- `ACH_TOWER_BUZZ`: Complete a Tower Buzz celebration pass.
- `ACH_THEATER_CLEAR`: Clear all bosses in a theater.

## 2. iOS & Android App Stores (Capacitor)

Pre-configured mobile wrapper config lives in `capacitor.config.ts` (`webDir: 'dist'`, landscape default, hidden dark status bar, dark navy splash screen).

### Build Steps (when ready to open Xcode / Android Studio)
```bash
npm install @capacitor/core @capacitor/app @capacitor/haptics @capacitor/status-bar @capacitor/screen-orientation @capacitor/preferences
npm install --save-dev @capacitor/cli @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
npm run mobile:ios
npm run mobile:android
```

## 3. Pre-Submission Store Checklist
- Optional mobile size trim: `public/assets/` currently contains ~55 MB of MP3 tracks; re-encoding music to 128 kbps M4A/OGG cuts mobile download size roughly in half.
- Final IP/trademark pass (scheduled last before store submission): replace temporary Top Gun inspired callsigns, names, and track filenames with original 1986 Naval Aviation titles.
