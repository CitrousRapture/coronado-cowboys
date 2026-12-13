// Coronado Cowboys: Secret Konami Code Developer / Test Mode Controller
// Classic Konami (Up Up Down Down Left Right Left Right B A) or WASD equivalent (W W S S A D A D B A)

export const KONAMI_SEQ = ['UP', 'UP', 'DOWN', 'DOWN', 'LEFT', 'RIGHT', 'LEFT', 'RIGHT', 'B', 'A'];

export function mapKonamiKey(e, expected = null) {
  if (!e) return null;
  const c = e.code || '';
  const k = (e.key || '').toLowerCase();
  if (expected) {
    if (expected === 'UP' && (c === 'ArrowUp' || k === 'w')) return 'UP';
    if (expected === 'DOWN' && (c === 'ArrowDown' || k === 's')) return 'DOWN';
    if (expected === 'LEFT' && (c === 'ArrowLeft' || k === 'a')) return 'LEFT';
    if (expected === 'RIGHT' && (c === 'ArrowRight' || k === 'd')) return 'RIGHT';
    if (expected === 'B' && (c === 'KeyB' || k === 'b')) return 'B';
    if (expected === 'A' && (c === 'KeyA' || k === 'a')) return 'A';
    if (c === 'ArrowUp' || k === 'w') return 'UP';
    return 'MISS';
  }
  if (c === 'ArrowUp' || k === 'w') return 'UP';
  if (c === 'ArrowDown' || k === 's') return 'DOWN';
  if (c === 'ArrowLeft' || k === 'a') return 'LEFT';
  if (c === 'ArrowRight' || k === 'd') return 'RIGHT';
  if (c === 'KeyB' || k === 'b') return 'B';
  if (c === 'KeyA' || k === 'a') return 'A';
  return null;
}

export const DEV_DEFAULT_FLAGS = {
  unlockAllLevels: true,
  unlockAllAircraft: true,
  unlockAllPilots: true,
  unlockAllSystems: true,
  godMode: false,
  infFuel: false,
  instantSuper: false,
  xp10x: false,
  noRoeWall: false,
  forceNightOps: false,
};

export const DEV_UNLOCK_TOGGLES = [
  { key: 'unlockAllLevels',   label: 'All 3 Theaters',   sub: 'Indian Ocean, Hormuz, Area 51' },
  { key: 'unlockAllAircraft', label: 'All 12 Aircraft',  sub: 'Includes S-4 & Bonus Airframes' },
  { key: 'unlockAllPilots',   label: 'All 8 Pilots',     sub: 'Cowboy through MAJ Spooky' },
  { key: 'unlockAllSystems',  label: 'All Systems Open', sub: 'Altitude, Missiles, AB, Super' }
];

export const DEV_COMBAT_TOGGLES = [
  { key: 'godMode',      label: 'God Mode',          sub: '0 Hull Damage taken' },
  { key: 'infFuel',      label: 'Infinite JP-5',     sub: 'Fuel never drains' },
  { key: 'instantSuper', label: 'Instant Super',     sub: 'Super State always ready' },
  { key: 'xp10x',        label: '10x XP Boost',      sub: '10x EGO & Career XP' },
  { key: 'noRoeWall',    label: 'No AWACS ROE Wall', sub: 'Fly straight to Zone 4' },
  { key: 'forceNightOps',label: 'Force Night Ops',   sub: 'Midnight Carrier Ops (+35%)' }
];

export const DEV_CHEAT_TOGGLES = DEV_COMBAT_TOGGLES;

export const DEV_MODE_LAUNCHERS = [
  {
    id: 'level1_indian_ocean',
    tag: 'LEVEL 1',
    label: 'Indian Ocean Arcade',
    sub: 'CVN-65 catapult launch & carrier ops',
    accent: 'sky',
    action: 'campaign_map',
    mapIdx: 0,
  },
  {
    id: 'level2_hormuz',
    tag: 'LEVEL 2',
    label: 'Strait of Hormuz',
    sub: 'Canyon sortie & sea-skim oil rigs',
    accent: 'amber',
    action: 'campaign_map',
    mapIdx: 1,
  },
  {
    id: 'level2_basin',
    tag: 'LEVEL 2B',
    label: 'Breakout Basin Strike',
    sub: 'Desert Strike iso gunship & silo portal',
    accent: 'orange',
    action: 'url',
    url: './modes/basin.html',
  },
  {
    id: 'area51_crossroads',
    tag: 'HUB',
    label: 'Area 51 Crossroads',
    sub: 'Silo arrival & Descend vs Ascend choice',
    accent: 'cyan',
    action: 'url',
    url: './modes/crossroads.html',
  },
  {
    id: 'level3_area51',
    domId: 'devLaunchArea51Btn',
    tag: 'DESCEND 1',
    label: 'Area 51: 3D S-4 Abyss',
    sub: 'Hangar 18 boarding & 5 subterranean strata',
    accent: 'emerald',
    action: 'area51',
    startPhase: 'boarding',
  },
  {
    id: 'arpg_landing',
    tag: 'DESCEND 2',
    label: 'Abyss ARPG (Landing)',
    sub: 'S-4 touchdown, cave armory & 5-floor GLB',
    accent: 'rose',
    action: 'url',
    url: './arpg.html?stage=landing&from=descent',
  },
  {
    id: 'arpg_dungeon',
    tag: 'DESCEND 2',
    label: 'Abyss ARPG (Floor 1)',
    sub: 'Instant combat, chainsaw whirlwind & gore',
    accent: 'red',
    action: 'url',
    url: './arpg.html?stage=dungeon&floor=1',
  },
  {
    id: 'ascend_matrix',
    tag: 'ASCEND 1',
    label: 'Matrix Cityscape 3D',
    sub: 'Star Fox shooter (Saucer/F-14/Arwing)',
    accent: 'lime',
    action: 'url',
    url: './modes/ascend.html',
  },
  {
    id: 'pit_hub',
    tag: 'SIDE MODE',
    label: 'The Pit Card Arena',
    sub: 'Deck binder, minting & 1v1 duels',
    accent: 'fuchsia',
    action: 'pit_hub',
  },
  {
    id: 'pit_boss',
    tag: 'SIDE MODE',
    label: 'Pit Boss Hex Tactical',
    sub: 'Hex naval formation & radar tactics',
    accent: 'indigo',
    action: 'pit_boss',
  },
];

const LAUNCHER_ACCENT_CLASSES = {
  sky:     'bg-sky-950/75 hover:bg-sky-900/90 border-sky-400/60 text-sky-100',
  amber:   'bg-amber-950/75 hover:bg-amber-900/90 border-amber-400/60 text-amber-100',
  orange:  'bg-orange-950/75 hover:bg-orange-900/90 border-orange-400/60 text-orange-100',
  cyan:    'bg-cyan-950/75 hover:bg-cyan-900/90 border-cyan-400/60 text-cyan-100',
  emerald: 'bg-emerald-950/80 hover:bg-emerald-900/95 border-emerald-400/75 text-emerald-100',
  rose:    'bg-rose-950/75 hover:bg-rose-900/90 border-rose-400/65 text-rose-100',
  red:     'bg-red-950/80 hover:bg-red-900/95 border-red-400/70 text-red-100',
  lime:    'bg-lime-950/75 hover:bg-lime-900/90 border-lime-400/65 text-lime-100',
  fuchsia: 'bg-fuchsia-950/70 hover:bg-fuchsia-900/90 border-fuchsia-400/55 text-fuchsia-100',
  indigo:  'bg-indigo-950/70 hover:bg-indigo-900/90 border-indigo-400/55 text-indigo-100',
};

export function createDevConsoleController(deps = {}) {
  const {
    profileStore: profileStoreRef,
    getProfileStore,
    getProfile,
    setProfile,
    saveProfile,
    AudioFX,
    getState,
    getCurrentMap,
    sessionUnlocks,
    BUILTIN_PILOTS = [],
    defaultPilotRecord,
    getSelectedMapIdx,
    setSelectedMapIdx,
    clampSelectedMapIdx,
    getMaxUnlockedMapIdx,
    openModeSelect,
    invalidateAircraftBonusCache,
    invalidatePilotTalentCache,
    refreshRecordLine,
    renderMapSelector,
    renderPilotSelector,
    renderAircraftBayUI,
    renderHangarUI,
    renderReadyRoomUI,
    updateReadyRoomBadges,
    syncUnlockHud,
    syncPlaytestWallUI,
    showBanner,
    launchCampaignMap,
    launchArea51Mode,
    openPitHub,
    openPitBoss,
    navigateToUrl,
    doc = typeof document !== 'undefined' ? document : null,
    win = typeof window !== 'undefined' ? window : null
  } = deps;

  const getEl = (id) => (doc && typeof doc.getElementById === 'function' ? doc.getElementById(id) : null);
  const resolveStore = () => (typeof getProfileStore === 'function' ? getProfileStore() : profileStoreRef);
  const resolveProfile = () => {
    if (typeof getProfile === 'function') return getProfile();
    const store = resolveStore();
    return store && store.profiles ? store.profiles[store.selectedPilot] : null;
  };
  const resolveState = () => (typeof getState === 'function' ? getState() : null);

  let konamiIdx = 0;
  let eventsBound = false;

  function playSecretUnlockChime() {
    try {
      if (AudioFX && typeof AudioFX.unlock === 'function') AudioFX.unlock();
      if (AudioFX && typeof AudioFX.levelUp === 'function') AudioFX.levelUp();
      setTimeout(() => {
        if (AudioFX && typeof AudioFX.superIgnite === 'function') AudioFX.superIgnite();
      }, 160);
    } catch (err) {}
  }

  function getDevFlags() {
    const store = resolveStore();
    if (!store || !store.devMode) return null;
    return store.devFlags || null;
  }

  function isDevModeActive() {
    const store = resolveStore();
    return Boolean(store && store.devMode);
  }

  function refreshDevConsoleBtn() {
    const show = isDevModeActive();
    const b = getEl('openDevConsoleTitleBtn');
    if (b) b.classList.toggle('hidden', !show);
    const mb = getEl('openDevConsoleModeBtn');
    if (mb) mb.classList.toggle('hidden', !show);
  }

  function refreshAllDevUI() {
    const store = resolveStore();
    if (typeof invalidateAircraftBonusCache === 'function') invalidateAircraftBonusCache();
    if (typeof invalidatePilotTalentCache === 'function') invalidatePilotTalentCache();

    if (
      typeof getSelectedMapIdx === 'function' &&
      typeof setSelectedMapIdx === 'function' &&
      typeof clampSelectedMapIdx === 'function' &&
      typeof getMaxUnlockedMapIdx === 'function'
    ) {
      const clampedIdx = clampSelectedMapIdx(getSelectedMapIdx(), store, getMaxUnlockedMapIdx());
      setSelectedMapIdx(clampedIdx);
      const profile = resolveProfile();
      if (profile) profile.currentCampaignIdx = clampedIdx;
    }

    if (typeof saveProfile === 'function') saveProfile();
    refreshDevConsoleBtn();
    if (typeof syncPlaytestWallUI === 'function') syncPlaytestWallUI();

    if (typeof refreshRecordLine === 'function') refreshRecordLine();
    if (typeof renderMapSelector === 'function') renderMapSelector();
    if (typeof renderPilotSelector === 'function') renderPilotSelector();
    if (typeof renderAircraftBayUI === 'function') renderAircraftBayUI();
    if (typeof renderHangarUI === 'function') renderHangarUI();
    if (typeof renderReadyRoomUI === 'function') renderReadyRoomUI();
    if (typeof updateReadyRoomBadges === 'function') updateReadyRoomBadges();
    if (typeof syncUnlockHud === 'function') syncUnlockHud();
  }

  function launchMode(modeId) {
    const spec = DEV_MODE_LAUNCHERS.find((m) => m.id === modeId);
    if (!spec) return false;
    if (AudioFX && typeof AudioFX.unlock === 'function') AudioFX.unlock();
    if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
    if (typeof saveProfile === 'function') saveProfile();
    closeDevConsole();

    if (spec.action === 'campaign_map') {
      if (typeof launchCampaignMap === 'function') {
        launchCampaignMap(spec.mapIdx);
        return true;
      }
      if (typeof setSelectedMapIdx === 'function') {
        setSelectedMapIdx(spec.mapIdx);
        const profile = resolveProfile();
        if (profile) profile.currentCampaignIdx = spec.mapIdx;
      }
      return true;
    }

    if (spec.action === 'area51') {
      if (typeof launchArea51Mode === 'function') {
        launchArea51Mode(spec.startPhase || 'boarding');
        return true;
      }
      return false;
    }

    if (spec.action === 'pit_hub') {
      if (typeof openPitHub === 'function') {
        openPitHub('binder');
        return true;
      }
      return false;
    }

    if (spec.action === 'pit_boss') {
      if (typeof openPitBoss === 'function') {
        openPitBoss();
        return true;
      }
      return false;
    }

    if (spec.action === 'url' && spec.url) {
      if (typeof navigateToUrl === 'function') {
        navigateToUrl(spec.url);
        return true;
      }
      if (win && win.location) {
        const resolved = typeof URL === 'function' && win.location.href
          ? new URL(spec.url, win.location.href).href
          : spec.url;
        win.location.href = resolved;
        return true;
      }
      return false;
    }
    return false;
  }

  function renderDevConsoleUI() {
    const store = resolveStore();
    if (!store) return;
    if (!store.devFlags) store.devFlags = { ...DEV_DEFAULT_FLAGS };
    const df = store.devFlags;
    const gateBox = getEl('devModeGateBox');
    const ctrlBox = getEl('devModeControlsBox');
    if (gateBox) gateBox.classList.toggle('hidden', !!store.devMode);
    if (ctrlBox) ctrlBox.classList.toggle('hidden', !store.devMode);
    if (!store.devMode) return;

    const launchersWrap = getEl('devModeLaunchers');
    if (launchersWrap && doc) {
      launchersWrap.innerHTML = '';
      DEV_MODE_LAUNCHERS.forEach((spec) => {
        const btn = doc.createElement('button');
        btn.type = 'button';
        if (spec.domId) btn.id = spec.domId;
        if (typeof btn.setAttribute === 'function') {
          btn.setAttribute('data-dev-mode', spec.id);
        } else if (btn.dataset) {
          btn.dataset.devMode = spec.id;
        }
        const accentCls = LAUNCHER_ACCENT_CLASSES[spec.accent] || LAUNCHER_ACCENT_CLASSES.emerald;
        btn.className = `rounded-xl p-2.5 text-left border transition cursor-pointer flex flex-col justify-between gap-1 shadow-sm ${accentCls}`;
        btn.innerHTML = `
          <div class="flex items-center justify-between gap-1.5">
            <span class="font-arcade text-[8px] font-black tracking-widest opacity-85">${spec.tag}</span>
            <span class="font-arcade text-[9px] font-black opacity-90">PLAY ▶</span>
          </div>
          <div class="font-arcade text-[10px] font-black leading-tight">${spec.label}</div>
          <div class="text-[9px] opacity-80 leading-snug">${spec.sub}</div>
        `;
        btn.addEventListener('click', () => launchMode(spec.id));
        launchersWrap.appendChild(btn);
      });
    }

    const buildGrid = (elId, items) => {
      const wrap = getEl(elId);
      if (!wrap || !doc) return;
      wrap.innerHTML = '';
      items.forEach((it) => {
        const on = !!df[it.key];
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = `rounded-xl p-2 text-left border transition cursor-pointer flex items-center justify-between gap-2 ${
          on
            ? 'bg-emerald-950/75 border-emerald-400/80 text-white'
            : 'bg-slate-900/85 border-slate-700 text-slate-400 hover:border-slate-500'
        }`;
        btn.innerHTML = `
              <div class="min-w-0">
                <div class="font-arcade text-[10px] font-black truncate">${it.label}</div>
                <div class="text-[9px] text-slate-300/85 truncate">${it.sub}</div>
              </div>
              <span class="px-2 py-0.5 rounded-full font-arcade text-[9px] font-black shrink-0 ${
                on ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
              }">${on ? 'ON' : 'OFF'}</span>
            `;
        btn.addEventListener('click', () => {
          if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
          df[it.key] = !df[it.key];
          const state = resolveState();
          if (it.key === 'forceNightOps' && state) {
            const curMap = typeof getCurrentMap === 'function' ? getCurrentMap() : null;
            state.isNightOps = !!df.forceNightOps && Boolean(curMap && curMap.id === 'indian_ocean');
            if (state.isNightOps && typeof showBanner === 'function') {
              showBanner('NIGHT OPS FORCED ON: MIDNIGHT CARRIER OPS ACTIVE!', 'border-cyan-300 text-cyan-200');
            }
          }
          if (it.key === 'unlockAllSystems' && df.unlockAllSystems) {
            if (sessionUnlocks) {
              sessionUnlocks.altitude = true;
              sessionUnlocks.missiles = true;
              sessionUnlocks.afterburner = true;
              sessionUnlocks.superState = true;
              sessionUnlocks.ballisticManeuver = true;
            }
            const profile = resolveProfile();
            if (profile) profile.missilesTreeUnlocked = true;
          }
          refreshAllDevUI();
          renderDevConsoleUI();
        });
        wrap.appendChild(btn);
      });
    };

    buildGrid('devUnlockToggles', DEV_UNLOCK_TOGGLES);
    buildGrid('devCombatToggles', DEV_CHEAT_TOGGLES);
  }

  function openDevConsole(withChime = true) {
    const ov = getEl('devModeOverlay');
    if (!ov) return;
    if (withChime) playSecretUnlockChime();
    renderDevConsoleUI();
    ov.classList.remove('hidden');
    ov.classList.add('flex');
  }

  function closeDevConsole() {
    const ov = getEl('devModeOverlay');
    if (!ov) return;
    ov.classList.add('hidden');
    ov.classList.remove('flex');
  }

  function activateDevMode() {
    const store = resolveStore();
    if (!store) return;
    store.devMode = true;
    store.devFlags = { ...DEV_DEFAULT_FLAGS };
    if (sessionUnlocks) {
      sessionUnlocks.altitude = true;
      sessionUnlocks.missiles = true;
      sessionUnlocks.afterburner = true;
      sessionUnlocks.superState = true;
      sessionUnlocks.ballisticManeuver = true;
    }
    if (!store.profiles) store.profiles = {};
    BUILTIN_PILOTS.forEach((pl) => {
      if (!store.profiles[pl.id] && typeof defaultPilotRecord === 'function') {
        store.profiles[pl.id] = defaultPilotRecord();
      }
      const pr = store.profiles[pl.id];
      if (!pr) return;
      pr.missilesTreeUnlocked = true;
      pr.credits = Math.max(pr.credits || 0, 5000);
      pr.parts = Math.max(pr.parts || 0, 50);
      pr.intel = Math.max(pr.intel || 0, 10);
      if ((pr.level || 1) < 8) pr.level = 8;
    });
    const nextProfile = store.profiles[store.selectedPilot] || resolveProfile();
    if (typeof setProfile === 'function' && nextProfile) {
      setProfile(nextProfile);
    }
    refreshAllDevUI();
    renderDevConsoleUI();
    playSecretUnlockChime();
    if (typeof showBanner === 'function') {
      showBanner('DEV / TEST MODE ENABLED: ALL MODE LAUNCHERS & QA TOGGLES READY!', 'border-emerald-400 text-emerald-200');
    }
  }

  function disableDevMode() {
    const store = resolveStore();
    if (!store) return;
    store.devMode = false;
    store.devFlags = null;
    refreshAllDevUI();
    closeDevConsole();
    if (typeof showBanner === 'function') {
      showBanner('DEV / TEST MODE DISABLED: STANDARD CAMPAIGN PROGRESSION RESTORED', 'border-slate-500 text-slate-200');
    }
  }

  function feedKonamiToken(token) {
    if (!token) return false;
    const state = resolveState();
    if (state && (state.mode === 'playing' || state.mode === 'catshot')) {
      konamiIdx = 0;
      return false;
    }
    const expected = KONAMI_SEQ[konamiIdx];
    if (token === expected) {
      konamiIdx++;
      if (konamiIdx >= KONAMI_SEQ.length) {
        konamiIdx = 0;
        openDevConsole();
        return true;
      }
    } else {
      konamiIdx = (token === 'UP') ? 1 : 0;
    }
    return false;
  }

  function bindDevConsoleEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const enableDevBtn = getEl('enableDevModeBtn');
    if (enableDevBtn) enableDevBtn.addEventListener('click', activateDevMode);

    const closeDevGateBtn = getEl('closeDevModeGateBtn');
    if (closeDevGateBtn) {
      closeDevGateBtn.addEventListener('click', () => {
        if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
        closeDevConsole();
      });
    }

    const closeDevBtn = getEl('closeDevModeBtn');
    if (closeDevBtn) {
      closeDevBtn.addEventListener('click', () => {
        if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
        closeDevConsole();
      });
    }

    const disableDevBtn = getEl('disableDevModeBtn');
    if (disableDevBtn) {
      disableDevBtn.addEventListener('click', () => {
        if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
        disableDevMode();
      });
    }

    const openDevTitleBtn = getEl('openDevConsoleTitleBtn');
    if (openDevTitleBtn) {
      openDevTitleBtn.addEventListener('click', () => {
        if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
        openDevConsole(false);
      });
    }

    const openDevModeBtn = getEl('openDevConsoleModeBtn');
    if (openDevModeBtn) {
      openDevModeBtn.addEventListener('click', () => {
        if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
        openDevConsole(false);
      });
    }

    const devLootBtn = getEl('devGrantLootBtn');
    if (devLootBtn) {
      devLootBtn.addEventListener('click', () => {
        const profile = resolveProfile();
        if (profile) {
          profile.credits = (profile.credits || 0) + 5000;
          profile.parts = (profile.parts || 0) + 50;
        }
        if (AudioFX && typeof AudioFX.levelUp === 'function') AudioFX.levelUp();
        refreshAllDevUI();
      });
    }

    const devLvlBtn = getEl('devGrantLvlBtn');
    if (devLvlBtn) {
      devLvlBtn.addEventListener('click', () => {
        const profile = resolveProfile();
        if (profile) {
          profile.level = (profile.level || 1) + 2;
        }
        if (AudioFX && typeof AudioFX.levelUp === 'function') AudioFX.levelUp();
        refreshAllDevUI();
      });
    }

    const devArea51Btn = getEl('devLaunchArea51Btn');
    if (devArea51Btn) {
      devArea51Btn.addEventListener('click', () => launchMode('level3_area51'));
    }

    refreshDevConsoleBtn();

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('keydown', (e) => {
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        const state = resolveState();
        if (state && (state.mode === 'playing' || state.mode === 'catshot')) {
          konamiIdx = 0;
          return;
        }
        const expected = KONAMI_SEQ[konamiIdx];
        const token = mapKonamiKey(e, expected);
        feedKonamiToken(token);
      });
    }
  }

  return {
    getDevFlags,
    isDevModeActive,
    refreshDevConsoleBtn,
    openDevConsole,
    closeDevConsole,
    renderDevConsoleUI,
    bindDevConsoleEvents,
    activateDevMode,
    disableDevMode,
    feedKonamiToken,
    refreshAllDevUI,
    playSecretUnlockChime,
    launchMode,
    // Compatibility aliases matching original gameEngine.js names
    openDevModeDialog: openDevConsole,
    closeDevModeDialog: closeDevConsole,
    renderDevTogglesUI: renderDevConsoleUI,
    activateDevTestMode: activateDevMode,
    disableDevTestMode: disableDevMode
  };
}
