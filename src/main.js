import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/orbitron/600.css';
import '@fontsource/orbitron/800.css';
import '@fontsource/orbitron/900.css';
import '@fontsource/black-ops-one/400.css';
import './styles/main.css';

import { PixiWeaponRenderer } from './vfx/PixiWeaponRenderer.js';
import { createSaveService } from './platform/saveService.js';
import { createPlatformBridge } from './platform/platformBridge.js';
import { startCoronadoGame } from './game/gameEngine.js';

function setupMobileLandscapeFirst(platformBridge) {
  const dismissBtn = document.getElementById('dismissRotateBtn');
  if (dismissBtn) {
    dismissBtn.addEventListener('click', () => {
      document.documentElement.classList.add('allow-portrait');
    });
  }

  // Hide native mobile status bar & gently request landscape orientation where supported (Android / iOS Capacitor / PWA)
  platformBridge.hideStatusBar().catch(() => {});
  const tryLockLandscape = () => {
    platformBridge.lockLandscape().catch(() => {});
    platformBridge.hideStatusBar().catch(() => {});
  };
  window.addEventListener('pointerdown', tryLockLandscape, { once: true, passive: true });
}

function setBootSplashProgress(pct, label) {
  const fill = document.getElementById('bootSplashBarFill');
  const txt = document.getElementById('bootSplashStatusText');
  if (fill) fill.style.width = `${Math.max(0, Math.min(100, pct))}%`;
  if (txt && label) txt.textContent = label;
}

function dismissBootSplash() {
  const el = document.getElementById('bootSplashOverlay');
  if (!el || el.dataset.dismissed === '1') return;
  el.dataset.dismissed = '1';
  setBootSplashProgress(100, 'FLIGHT DECK READY • CLEARED FOR LAUNCH');
  setTimeout(() => {
    el.classList.add('is-dismissing');
    setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('flex');
    }, 340);
  }, 180);
}

async function bootstrap() {
  setBootSplashProgress(28, 'LOADING NAVAL AVIONICS & SQUADRON VAULT...');
  const saveService = createSaveService();
  const platformBridge = createPlatformBridge();
  setupMobileLandscapeFirst(platformBridge);

  setBootSplashProgress(56, 'INITIALIZING WEAPON VFX PIPELINE...');
  const fxCanvas = document.getElementById('pixiFxCanvas');
  const pixiVfx = fxCanvas ? new PixiWeaponRenderer(fxCanvas) : null;

  if (pixiVfx) {
    await pixiVfx.init();
  }

  setBootSplashProgress(84, 'MOUNTING FLIGHT DECK & PIT READY VAULT...');
  window.__CC_VFX__ = pixiVfx;
  window.CoronadoPlatform = {
    platform: platformBridge,
    save: saveService,
    showBootSplash: () => {
      const el = document.getElementById('bootSplashOverlay');
      if (!el) return;
      el.dataset.dismissed = '0';
      el.classList.remove('hidden', 'is-dismissing');
      el.classList.add('flex');
      setBootSplashProgress(74, 'ARMING CATAPULT 1 & PIT READY VAULT...');
    },
    dismissBootSplash
  };
  startCoronadoGame(pixiVfx, { saveService, platformBridge });
  dismissBootSplash();
}

bootstrap();
