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
  unlockStoryMode: true,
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
  { key: 'unlockAllLevels',   label: 'All 6 Theaters',   sub: 'Indian Ocean → Area 51' },
  { key: 'unlockStoryMode',   label: 'Story Mode Hub',   sub: 'Unlock Story Campaign & Chapters' },
  { key: 'unlockAllAircraft', label: 'All 12 Aircraft',  sub: 'Includes 4 Secret Bonus Planes' },
  { key: 'unlockAllPilots',   label: 'All 8 Pilots',     sub: 'Maverick through MAJ Spooky' },
  { key: 'unlockAllSystems',  label: 'All Systems Open', sub: 'Altitude, Missiles, AB, Super' }
];

export const DEV_COMBAT_TOGGLES = [
  { key: 'godMode',      label: 'God Mode',         sub: '0 Hull Damage taken' },
  { key: 'infFuel',      label: 'Infinite JP-5',    sub: 'Fuel never drains' },
  { key: 'instantSuper', label: 'Instant Super',    sub: 'Super State always ready' },
  { key: 'xp10x',        label: '10× XP Boost',     sub: '10× EGO & Career XP' },
  { key: 'noRoeWall',    label: 'No AWACS ROE Wall',sub: 'Fly straight to Zone 4' },
  { key: 'forceNightOps',label: 'Force Night Ops',  sub: 'Midnight Carrier Ops (+35% & Night Trap)' }
];

export const DEV_CHEAT_TOGGLES = DEV_COMBAT_TOGGLES;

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
    isStoryModeUnlockedForPlayer,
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
    launchArea51Mode,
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

    if (typeof isStoryModeUnlockedForPlayer === 'function' && !isStoryModeUnlockedForPlayer(store)) {
      const sh = getEl('storyHubOverlay');
      if (sh && !sh.classList.contains('hidden') && typeof openModeSelect === 'function') {
        openModeSelect();
      }
    }

    if (typeof refreshRecordLine === 'function') refreshRecordLine();
    if (typeof renderMapSelector === 'function') renderMapSelector();
    if (typeof renderPilotSelector === 'function') renderPilotSelector();
    if (typeof renderAircraftBayUI === 'function') renderAircraftBayUI();
    if (typeof renderHangarUI === 'function') renderHangarUI();
    if (typeof renderReadyRoomUI === 'function') renderReadyRoomUI();
    if (typeof updateReadyRoomBadges === 'function') updateReadyRoomBadges();
    if (typeof syncUnlockHud === 'function') syncUnlockHud();
  }

  function renderDevConsoleUI() {
    const store = resolveStore();
    if (!store) return;
    if (!store.devFlags) store.devFlags = { ...DEV_DEFAULT_FLAGS };
    if (store.devFlags.unlockStoryMode === undefined) store.devFlags.unlockStoryMode = true;
    const df = store.devFlags;
    const gateBox = getEl('devModeGateBox');
    const ctrlBox = getEl('devModeControlsBox');
    if (gateBox) gateBox.classList.toggle('hidden', !!store.devMode);
    if (ctrlBox) ctrlBox.classList.toggle('hidden', !store.devMode);
    if (!store.devMode) return;

    const buildGrid = (elId, items) => {
      const wrap = getEl(elId);
      if (!wrap || !doc) return;
      wrap.innerHTML = '';
      items.forEach((it) => {
        const on = !!df[it.key];
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = `rounded-xl p-2.5 text-left border transition cursor-pointer flex items-center justify-between gap-2 ${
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
              showBanner('★ NIGHT OPS FORCED ON — MIDNIGHT CARRIER OPS ACTIVE! ★', 'border-cyan-300 text-cyan-200');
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
      showBanner('★ DEV / TEST MODE ENABLED — ALL UNLOCKS & QA TOGGLES READY! ★', 'border-emerald-400 text-emerald-200');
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
      showBanner('DEV / TEST MODE DISABLED — STANDARD CAMPAIGN PROGRESSION RESTORED', 'border-slate-500 text-slate-200');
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
      devArea51Btn.addEventListener('click', () => {
        if (AudioFX && typeof AudioFX.unlock === 'function') AudioFX.unlock();
        if (AudioFX && typeof AudioFX.click === 'function') AudioFX.click();
        closeDevConsole();
        if (typeof launchArea51Mode === 'function') {
          launchArea51Mode('boarding');
        }
      });
    }

    refreshDevConsoleBtn();

    if (win && typeof win.addEventListener === 'function') {
      win.addEventListener('keydown', (e) => {
        // Ignore if typing inside an input/textarea
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        // Allow Konami Code on start/menu screens (not while flying mid-combat)
        const state = resolveState();
        if (state && (state.mode === 'playing' || state.mode === 'catshot')) {
          konamiIdx = 0;
          return;
        }
        // Distinguish 'a' in LEFT position vs final 'A' position cleanly:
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
    // Compatibility aliases matching original gameEngine.js names
    openDevModeDialog: openDevConsole,
    closeDevModeDialog: closeDevConsole,
    renderDevTogglesUI: renderDevConsoleUI,
    activateDevTestMode: activateDevMode,
    disableDevTestMode: disableDevMode
  };
}
