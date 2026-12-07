// Coronado Cowboys — Settings & System Console View
// Wires Master/Music/SFX audio mixer, display & flight-feel toggles,
// fullscreen/quit platform hooks, JSON save export/import, and guarded progress wipe.

export function createSettingsView({
  saveService,
  audioFX,
  platformBridge,
  getProfileStore,
  onSettingsChanged = null,
  onSaveImported = null,
  onRequestReset = null,
  onClose = null
} = {}) {
  let activeSettings = saveService ? saveService.loadSettings() : {
    masterVolume: 1.0,
    musicVolume: 0.72,
    sfxVolume: 1.0,
    muted: false,
    allowLiveOverpass: false,
    scanlines: true,
    screenShake: true,
    haptics: true,
    touchSensitivity: 1.0,
    keyboardSteerMode: 'cardinal',
    keyboardYawSens: 1.0,
    graphicsQuality: 'high',
    gamepadAimMode: 'directional',
    gamepadSteerMode: 'cardinal'
  };

  const QUALITY_DESCRIPTIONS = {
    high: 'MAX DPR • FULL BLOOM',
    balanced: 'STEAM DECK / 1.5× DPR',
    eco: 'BATTERY SAVER • 1.0× DPR'
  };

  const OPTICS_DESCRIPTIONS = {
    panavision: 'GOD-RAYS • ANAMORPHIC • 35MM',
    flir: 'TCS PHOSPHOR • RADAR SWEEP',
    vhs: 'ANALOG TRACKING • VCR CHROMA',
    crisp: 'CLEAN CLARITY • NO GRAIN'
  };

  const OPTICS_LABELS = {
    panavision: '1986 PANAVISION',
    flir: 'FLIR GUN-CAM',
    vhs: '1986 VHS TAPE',
    crisp: 'CRISP MODERN'
  };

  // User-facing menu optics modes (80s 'vhs' shader stays stashed in PixiPostShaders/cockpitFlavorVfx for future use)
  const OPTICS_ORDER = ['panavision', 'flir', 'crisp'];
  const ALL_OPTICS_MODES = ['panavision', 'flir', 'vhs', 'crisp'];
  if (!OPTICS_ORDER.includes(activeSettings.shaderOptics)) {
    activeSettings.shaderOptics = 'panavision';
  }

  const GAMEPAD_AIM_DESCRIPTIONS = {
    directional: 'DIRECTIONAL CONE • NO PIPPER',
    pipper: 'FULL LCOS PIPPER • STICK CURSOR'
  };

  const GAMEPAD_STEER_DESCRIPTIONS = {
    cardinal: 'STICK POINTS HEADING',
    relative: 'ANALOG BANK • UP/DN THROTTLE'
  };

  const KB_STEER_DESCRIPTIONS = {
    cardinal: '8-WAY WASD • DIRECT HEADING',
    relative: 'A/D BANK YAW • W THRUST • S AIRBRAKE'
  };

  let returnFocusEl = null;

  function applySettingsToDom(settings) {
    if (typeof document === 'undefined' || !settings) return;
    document.body.classList.toggle('no-scanlines', !settings.scanlines);
    if (typeof onSettingsChanged === 'function') {
      onSettingsChanged({ ...settings });
    }
  }

  function updateControlsUI() {
    if (typeof document === 'undefined') return;
    const setSlider = (id, labelId, value, formatter) => {
      const el = document.getElementById(id);
      const lbl = document.getElementById(labelId);
      if (el) el.value = String(value);
      if (lbl) lbl.textContent = formatter(value);
    };

    const pct = (v) => `${Math.round(v * 100)}%`;
    setSlider('settingsMasterSlider', 'settingsMasterVal', Math.round(activeSettings.masterVolume * 100), (v) => `${v}%`);
    setSlider('settingsMusicSlider', 'settingsMusicVal', Math.round(activeSettings.musicVolume * 100), (v) => `${v}%`);
    setSlider('settingsSfxSlider', 'settingsSfxVal', Math.round(activeSettings.sfxVolume * 100), (v) => `${v}%`);
    setSlider('settingsTouchSensSlider', 'settingsTouchSensVal', Math.round(activeSettings.touchSensitivity * 100), (v) => `${(v / 100).toFixed(2)}×`);
    setSlider('settingsKbYawSensSlider', 'settingsKbYawSensVal', Math.round((activeSettings.keyboardYawSens || 1.0) * 100), (v) => `${(v / 100).toFixed(2)}×`);

    const setToggleBtn = (id, isOn, onText = 'ON', offText = 'OFF') => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.setAttribute('aria-pressed', String(Boolean(isOn)));
      btn.textContent = isOn ? onText : offText;
      btn.className = `px-3 py-1 rounded-md font-arcade text-[10px] font-black tracking-wider border transition cursor-pointer min-w-[68px] text-center ${
        isOn
          ? 'bg-emerald-500/25 border-emerald-400/80 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.22)]'
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:border-slate-500'
      }`;
    };

    setToggleBtn('settingsMuteToggleBtn', !activeSettings.muted, 'LIVE', 'MUTED');
    setToggleBtn('settingsScanlinesToggleBtn', activeSettings.scanlines, 'ON', 'OFF');
    setToggleBtn('settingsShakeToggleBtn', activeSettings.screenShake, 'ON', 'OFF');
    setToggleBtn('settingsHapticsToggleBtn', activeSettings.haptics, 'ON', 'OFF');

    const curQuality = activeSettings.graphicsQuality || 'high';
    const qDesc = document.getElementById('settingsQualityDesc');
    if (qDesc) qDesc.textContent = QUALITY_DESCRIPTIONS[curQuality] || QUALITY_DESCRIPTIONS.high;
    document.querySelectorAll('[data-quality-preset]').forEach((btn) => {
      const qKey = btn.getAttribute('data-quality-preset');
      const isAct = qKey === curQuality;
      btn.setAttribute('aria-pressed', String(isAct));
      btn.className = `py-1.5 rounded-md font-arcade text-[9.5px] font-black tracking-wider border transition cursor-pointer ${
        isAct
          ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]'
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:border-sky-400/60 hover:text-slate-200'
      }`;
    });

    const curOptics = OPTICS_ORDER.includes(activeSettings.shaderOptics) ? activeSettings.shaderOptics : 'panavision';
    const optDesc = document.getElementById('settingsOpticsDesc');
    if (optDesc) optDesc.textContent = OPTICS_DESCRIPTIONS[curOptics] || OPTICS_DESCRIPTIONS.panavision;
    const pauseOptTxt = document.getElementById('pauseOpticsStateText');
    if (pauseOptTxt) pauseOptTxt.textContent = OPTICS_LABELS[curOptics] || OPTICS_LABELS.panavision;
    document.querySelectorAll('[data-shader-optics]').forEach((btn) => {
      const oKey = btn.getAttribute('data-shader-optics');
      const isAct = oKey === curOptics;
      btn.setAttribute('aria-pressed', String(isAct));
      btn.className = `py-1.5 rounded-md font-arcade text-[8.5px] font-black tracking-wider border transition cursor-pointer ${
        isAct
          ? (oKey === 'flir'
              ? 'bg-emerald-500/25 border-emerald-300 text-emerald-200 shadow-[0_0_12px_rgba(16,185,129,0.24)]'
              : (oKey === 'vhs'
                  ? 'bg-rose-500/20 border-rose-300 text-rose-200 shadow-[0_0_12px_rgba(244,63,94,0.22)]'
                  : 'bg-amber-400/20 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.2)]'))
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:border-sky-400/60 hover:text-slate-200'
      }`;
    });

    const curAimMode = activeSettings.gamepadAimMode === 'pipper' ? 'pipper' : 'directional';
    const aimDesc = document.getElementById('settingsGamepadAimDesc');
    if (aimDesc) {
      aimDesc.textContent = GAMEPAD_AIM_DESCRIPTIONS[curAimMode] || GAMEPAD_AIM_DESCRIPTIONS.directional;
      aimDesc.className = `text-[8.5px] font-bold text-right ${curAimMode === 'pipper' ? 'text-amber-300' : 'text-cyan-300'}`;
    }
    document.querySelectorAll('[data-gamepad-aim-mode]').forEach((btn) => {
      const modeKey = btn.getAttribute('data-gamepad-aim-mode');
      const isAct = modeKey === curAimMode;
      btn.setAttribute('aria-pressed', String(isAct));
      btn.className = `py-1.5 px-2 rounded-md font-arcade text-[8.5px] font-black tracking-wider border transition cursor-pointer leading-tight ${
        isAct
          ? (modeKey === 'pipper'
              ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.22)]'
              : 'bg-cyan-500/20 border-cyan-300 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.22)]')
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:border-sky-400/60 hover:text-slate-200'
      }`;
    });

    const curGpSteer = activeSettings.gamepadSteerMode === 'relative' ? 'relative' : 'cardinal';
    const gpSteerDesc = document.getElementById('settingsGamepadSteerDesc');
    if (gpSteerDesc) {
      gpSteerDesc.textContent = GAMEPAD_STEER_DESCRIPTIONS[curGpSteer] || GAMEPAD_STEER_DESCRIPTIONS.cardinal;
      gpSteerDesc.className = `text-[8.5px] font-bold text-right ${curGpSteer === 'relative' ? 'text-amber-300' : 'text-cyan-300'}`;
    }
    document.querySelectorAll('[data-gamepad-steer-mode]').forEach((btn) => {
      const modeKey = btn.getAttribute('data-gamepad-steer-mode');
      const isAct = modeKey === curGpSteer;
      btn.setAttribute('aria-pressed', String(isAct));
      btn.className = `py-1.5 px-2 rounded-md font-arcade text-[8.5px] font-black tracking-wider border transition cursor-pointer leading-tight ${
        isAct
          ? (modeKey === 'relative'
              ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.22)]'
              : 'bg-cyan-500/20 border-cyan-300 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.22)]')
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:border-sky-400/60 hover:text-slate-200'
      }`;
    });

    const curKbMode = activeSettings.keyboardSteerMode === 'relative' ? 'relative' : 'cardinal';
    const kbDesc = document.getElementById('settingsKbSteerDesc');
    if (kbDesc) {
      kbDesc.textContent = KB_STEER_DESCRIPTIONS[curKbMode] || KB_STEER_DESCRIPTIONS.cardinal;
      kbDesc.className = `text-[8.5px] font-bold text-right ${curKbMode === 'relative' ? 'text-amber-300' : 'text-sky-300'}`;
    }
    const kbYawWrap = document.getElementById('settingsKbYawSensWrap');
    if (kbYawWrap) {
      const anyRelative = curKbMode === 'relative' || curGpSteer === 'relative';
      kbYawWrap.className = `mt-2 transition-opacity ${anyRelative ? 'opacity-100' : 'opacity-45'}`;
    }
    document.querySelectorAll('[data-kb-steer-mode]').forEach((btn) => {
      const modeKey = btn.getAttribute('data-kb-steer-mode');
      const isAct = modeKey === curKbMode;
      btn.setAttribute('aria-pressed', String(isAct));
      btn.className = `py-1.5 px-2 rounded-md font-arcade text-[8.5px] font-black tracking-wider border transition cursor-pointer leading-tight ${
        isAct
          ? (modeKey === 'relative'
              ? 'bg-amber-400/20 border-amber-300 text-amber-200 shadow-[0_0_12px_rgba(251,191,36,0.22)]'
              : 'bg-sky-500/20 border-sky-300 text-sky-200 shadow-[0_0_12px_rgba(56,189,248,0.22)]')
          : 'bg-slate-900/90 border-slate-700 text-slate-400 hover:border-sky-400/60 hover:text-slate-200'
      }`;
    });

    const fsBtn = document.getElementById('settingsFullscreenBtn');
    if (fsBtn && platformBridge) {
      const fs = platformBridge.isFullscreen();
      fsBtn.textContent = fs ? 'WINDOWED' : 'FULLSCREEN';
    }

    const driverBadge = document.getElementById('settingsStorageBadge');
    if (driverBadge && saveService) {
      const plat = platformBridge ? platformBridge.getPlatformInfo() : { runtime: 'web' };
      driverBadge.textContent = `${String(plat.runtime || 'web').toUpperCase()} • ${(saveService.driverName || 'LOCAL').toUpperCase()} • v${saveService.schemaVersion || 3}`;
    }

    const quitButtons = [
      document.getElementById('quitDesktopBtn'),
      document.getElementById('pauseQuitDesktopBtn'),
      document.getElementById('settingsQuitDesktopBtn')
    ];
    const canQuit = Boolean(platformBridge && platformBridge.canQuit());
    quitButtons.forEach((btn) => {
      if (btn) btn.classList.toggle('hidden', !canQuit);
    });
  }

  function setStatus(msg, isError = false) {
    const el = document.getElementById('settingsBackupStatus');
    if (!el) return;
    el.textContent = msg;
    el.className = `font-arcade text-[10px] font-bold tracking-wider mt-2 min-h-[16px] ${
      isError ? 'text-rose-300' : 'text-emerald-300'
    }`;
  }

  function persistPartial(partial) {
    activeSettings = saveService
      ? saveService.saveSettings(partial)
      : { ...activeSettings, ...partial };
    applySettingsToDom(activeSettings);
    updateControlsUI();
    return activeSettings;
  }

  function open(triggerEl = null) {
    if (typeof document === 'undefined') return;
    returnFocusEl = triggerEl || null;
    if (saveService) {
      activeSettings = saveService.loadSettings();
    }
    if (audioFX && typeof audioFX.isMuted === 'function') {
      activeSettings.muted = audioFX.isMuted();
    }
    updateControlsUI();
    setStatus('');
    const ov = document.getElementById('settingsOverlay');
    if (ov) {
      ov.classList.remove('hidden');
      ov.classList.add('flex');
    }
  }

  function close() {
    if (typeof document === 'undefined') return;
    const ov = document.getElementById('settingsOverlay');
    if (ov) {
      ov.classList.add('hidden');
      ov.classList.remove('flex');
    }
    if (typeof onClose === 'function') onClose(returnFocusEl);
    returnFocusEl = null;
  }

  function bindEvents() {
    if (typeof document === 'undefined') return;

    const bindSlider = (id, onValue) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        onValue(Number(el.value));
      });
    };

    bindSlider('settingsMasterSlider', (pct) => {
      const v = Math.max(0, Math.min(1, pct / 100));
      if (audioFX && typeof audioFX.setMasterVolume === 'function') audioFX.setMasterVolume(v);
      persistPartial({ masterVolume: v });
    });

    bindSlider('settingsMusicSlider', (pct) => {
      const v = Math.max(0, Math.min(1, pct / 100));
      if (audioFX && typeof audioFX.setMusicVolume === 'function') audioFX.setMusicVolume(v);
      persistPartial({ musicVolume: v });
    });

    bindSlider('settingsSfxSlider', (pct) => {
      const v = Math.max(0, Math.min(1, pct / 100));
      if (audioFX && typeof audioFX.setSfxVolume === 'function') audioFX.setSfxVolume(v);
      persistPartial({ sfxVolume: v });
    });

    bindSlider('settingsTouchSensSlider', (pct) => {
      const v = Math.max(0.5, Math.min(2.0, pct / 100));
      persistPartial({ touchSensitivity: v });
    });

    bindSlider('settingsKbYawSensSlider', (pct) => {
      const v = Math.max(0.4, Math.min(1.8, pct / 100));
      persistPartial({ keyboardYawSens: v });
    });

    const muteBtn = document.getElementById('settingsMuteToggleBtn');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        const nextMuted = !activeSettings.muted;
        if (audioFX && typeof audioFX.setMuted === 'function') audioFX.setMuted(nextMuted);
        persistPartial({ muted: nextMuted });
      });
    }

    const scanBtn = document.getElementById('settingsScanlinesToggleBtn');
    if (scanBtn) {
      scanBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        persistPartial({ scanlines: !activeSettings.scanlines });
      });
    }

    const shakeBtn = document.getElementById('settingsShakeToggleBtn');
    if (shakeBtn) {
      shakeBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        persistPartial({ screenShake: !activeSettings.screenShake });
      });
    }

    const hapticBtn = document.getElementById('settingsHapticsToggleBtn');
    if (hapticBtn) {
      hapticBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        const next = !activeSettings.haptics;
        persistPartial({ haptics: next });
        if (next && platformBridge) platformBridge.haptic('light', true);
      });
    }

    document.querySelectorAll('[data-quality-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        const nextQuality = btn.getAttribute('data-quality-preset') || 'high';
        persistPartial({ graphicsQuality: nextQuality });
      });
    });

    document.querySelectorAll('[data-shader-optics]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        const raw = btn.getAttribute('data-shader-optics') || 'panavision';
        const nextOptics = OPTICS_ORDER.includes(raw) ? raw : 'panavision';
        persistPartial({ shaderOptics: nextOptics });
      });
    });

    const pauseOptBtn = document.getElementById('pauseOpticsToggleBtn');
    if (pauseOptBtn) {
      pauseOptBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        cycleOpticsMode();
      });
    }

    document.querySelectorAll('[data-gamepad-aim-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        const nextMode = btn.getAttribute('data-gamepad-aim-mode') === 'pipper' ? 'pipper' : 'directional';
        persistPartial({ gamepadAimMode: nextMode });
      });
    });

    document.querySelectorAll('[data-gamepad-steer-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        const nextMode = btn.getAttribute('data-gamepad-steer-mode') === 'relative' ? 'relative' : 'cardinal';
        persistPartial({ gamepadSteerMode: nextMode });
      });
    });

    document.querySelectorAll('[data-kb-steer-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        const nextMode = btn.getAttribute('data-kb-steer-mode') === 'relative' ? 'relative' : 'cardinal';
        persistPartial({ keyboardSteerMode: nextMode });
      });
    });

    const fsBtn = document.getElementById('settingsFullscreenBtn');
    if (fsBtn && platformBridge) {
      fsBtn.addEventListener('click', async () => {
        if (audioFX) audioFX.click();
        await platformBridge.toggleFullscreen();
        updateControlsUI();
      });
    }

    const exportBtn = document.getElementById('settingsExportSaveBtn');
    if (exportBtn && saveService) {
      exportBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        try {
          const store = typeof getProfileStore === 'function' ? getProfileStore() : null;
          const jsonText = saveService.exportSaveBundle(store);
          const blob = new Blob([jsonText], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const stamp = new Date().toISOString().slice(0, 10);
          a.href = url;
          a.download = `coronado-cowboys-save-${stamp}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          setStatus('BACKUP EXPORTED TO JSON FILE ✓');
        } catch (err) {
          setStatus(`EXPORT FAILED: ${err && err.message ? err.message : 'UNKNOWN ERROR'}`, true);
        }
      });
    }

    const importBtn = document.getElementById('settingsImportSaveBtn');
    const importInput = document.getElementById('settingsImportFileInput');
    if (importBtn && importInput && saveService) {
      importBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        importInput.value = '';
        importInput.click();
      });
      importInput.addEventListener('change', async () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        try {
          const text = await file.text();
          if (typeof onSaveImported === 'function') {
            const res = onSaveImported(text);
            if (res && res.ok) {
              activeSettings = saveService.loadSettings();
              applySettingsToDom(activeSettings);
              updateControlsUI();
              setStatus('BACKUP RESTORED ✓ PROFILE & SETTINGS SYNCED');
            } else {
              setStatus(`IMPORT ERROR: ${(res && res.error) || 'INVALID BACKUP'}`, true);
            }
          }
        } catch (_) {
          setStatus('UNABLE TO READ SELECTED FILE', true);
        }
      });
    }

    const closeBtn = document.getElementById('closeSettingsBtn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (audioFX) audioFX.click();
        close();
      });
    }

    const ov = document.getElementById('settingsOverlay');
    if (ov) {
      ov.addEventListener('click', (e) => {
        if (e.target === ov) {
          if (audioFX) audioFX.click();
          close();
        }
      });
    }

    const resetBtn = document.getElementById('openResetConfirmBtn');
    if (resetBtn && typeof onRequestReset === 'function') {
      resetBtn.addEventListener('click', () => {
        onRequestReset();
      });
    }

    ['quitDesktopBtn', 'pauseQuitDesktopBtn', 'settingsQuitDesktopBtn'].forEach((id) => {
      const btn = document.getElementById(id);
      if (btn && platformBridge) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (audioFX) audioFX.click();
          platformBridge.quitToDesktop();
        });
      }
    });

    if (typeof document !== 'undefined') {
      document.addEventListener('fullscreenchange', updateControlsUI);
    }
  }

  function setOpticsMode(mode) {
    const key = typeof mode === 'string' ? mode.trim().toLowerCase() : '';
    const next = ALL_OPTICS_MODES.includes(key) ? key : 'panavision';
    persistPartial({ shaderOptics: next });
    return next;
  }

  function cycleOpticsMode() {
    const cur = OPTICS_ORDER.includes(activeSettings.shaderOptics) ? activeSettings.shaderOptics : 'panavision';
    const next = OPTICS_ORDER[(OPTICS_ORDER.indexOf(cur) + 1) % OPTICS_ORDER.length];
    persistPartial({ shaderOptics: next });
    return next;
  }

  applySettingsToDom(activeSettings);
  bindEvents();
  updateControlsUI();

  return {
    open,
    close,
    setOpticsMode,
    cycleOpticsMode,
    getSettings: () => ({ ...activeSettings }),
    refresh: () => {
      if (saveService) activeSettings = saveService.loadSettings();
      if (audioFX && typeof audioFX.isMuted === 'function') activeSettings.muted = audioFX.isMuted();
      applySettingsToDom(activeSettings);
      updateControlsUI();
    }
  };
}
