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

async function bootstrap() {
  const saveService = createSaveService();
  const platformBridge = createPlatformBridge();
  setupMobileLandscapeFirst(platformBridge);

  const fxCanvas = document.getElementById('pixiFxCanvas');
  const pixiVfx = fxCanvas ? new PixiWeaponRenderer(fxCanvas) : null;

  if (pixiVfx) {
    await pixiVfx.init();
  }

  window.__CC_VFX__ = pixiVfx;
  window.CoronadoPlatform = {
    platform: platformBridge,
    save: saveService
  };
  startCoronadoGame(pixiVfx, { saveService, platformBridge });
}

bootstrap();
