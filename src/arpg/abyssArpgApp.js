/**
 * Live Playable 3D GLB Abyss Marine ARPG Entry Point
 * Boots preloadArpgGlbBestiary() (25 sculpted Tripo v3 .glb models),
 * initializes createArpg3dRenderer() with Gothic-to-Lava-Pit 5-floor architecture,
 * Hardware T&L Wispy shaders, Dual-Plane SkinnedMesh Chainsaw Bisection, and Kill-Cam.
 */

import {
  createArpgState,
  jumpToArpgStage,
  suitUpInArmory,
  stepArpg,
  performChainsawCleave,
  startChainsawWhirlwind,
  castRangedSkill,
  pickupNearbyLoot,
  createGearItem,
  equipGearItem,
  descendToNextFloor,
  revivePlayer,
  getPlayerComputedStats,
  FLOOR_THEMES,
} from './abyssArpgEngine.js';
import { createArpg3dRenderer } from './abyssArpg3dRenderer.js';
import { preloadArpgGlbBestiary } from './abyssArpgGlbLoader.js';

async function bootLiveArpg() {
  const canvas = document.getElementById('arpgCanvas');
  const loadOverlay = document.getElementById('loadingOverlay');
  const loadStatus = document.getElementById('loadStatus');
  const loadBarFill = document.getElementById('loadBarFill');

  const floorTitleEl = document.getElementById('floorTitle');
  const floorStatsEl = document.getElementById('floorStats');
  const topCenterHud = document.getElementById('topCenterHud');
  const bossNameEl = document.getElementById('bossName');
  const bossBarFill = document.getElementById('bossBarFill');
  const hpFill = document.getElementById('hpFill');
  const hpVal = document.getElementById('hpVal');
  const enFill = document.getElementById('enFill');
  const enVal = document.getElementById('enVal');
  const slowMoPill = document.getElementById('slowMoPill');
  const bannerToast = document.getElementById('bannerToast');
  const bannerTitle = document.getElementById('bannerTitle');
  const bannerSub = document.getElementById('bannerSub');
  const btnRenderMode = document.getElementById('btnRenderMode');
  const btnKillCam = document.getElementById('btnKillCam');
  const btnZoom = document.getElementById('btnZoom');
  const btnRelicGear = document.getElementById('btnRelicGear');
  const slotWhirlwind = document.getElementById('slotWhirlwind');

  // 1) Preload all 25 sculpted Tripo v3 .glb models BEFORE creating renderer rigs
  const preloadStats = await preloadArpgGlbBestiary({
    onProgress: ({ id, loaded, total }) => {
      const pct = Math.round((loaded / Math.max(1, total)) * 100);
      if (loadBarFill) loadBarFill.style.width = `${Math.max(8, pct)}%`;
      if (loadStatus) loadStatus.textContent = `Loaded ${loaded}/${total} GLB rigs (${id})...`;
    },
  });

  if (loadBarFill) loadBarFill.style.width = '100%';
  if (loadStatus) {
    loadStatus.textContent = `Ready: ${preloadStats.loadedIds.length} GLB character rigs & ${preloadStats.loadedWeapons.length} weapons active!`;
  }

  // 2) Initialize pure-JS ARPG state & Three.js 3D Isometric Renderer
  const state = createArpgState(1986);
  suitUpInArmory(state);
  jumpToArpgStage(state, 'dungeon', 1);

  const renderer3d = createArpg3dRenderer(canvas, {
    width: window.innerWidth,
    height: window.innerHeight,
    renderMode: 'pbr',
  });

  setTimeout(() => {
    if (loadOverlay) loadOverlay.classList.add('hidden');
  }, 180);

  // 3) Input & Controls State
  const keys = new Set();
  let selectedRangedSlot = 0;
  let pointerWorld = { x: state.player.x + 1, y: state.player.y };
  let manualZoom = 1.0;
  let relicEquipped = false;

  const updateZoomUi = () => {
    renderer3d.setManualZoom(manualZoom);
    btnZoom.textContent = `Zoom: ${manualZoom.toFixed(1)}x [Z]`;
    btnZoom.classList.toggle('active', manualZoom > 1.15);
  };

  const equipTier4RelicSet = () => {
    const floor = state.dungeon?.floorNum || 1;
    const armor = createGearItem('armor', 4, state, floor, 1.35);
    const saw = createGearItem('chainsaw', 4, state, floor, 1.35);
    const ranged = createGearItem('ranged', 4, state, floor, 1.35);
    state.player.inventory.push(armor, saw, ranged);
    equipGearItem(state, armor.id);
    equipGearItem(state, saw.id);
    equipGearItem(state, ranged.id);
    const stats = getPlayerComputedStats(state.player);
    state.player.hp = stats.maxHp;
    state.player.energy = stats.maxEnergy;
    relicEquipped = true;
    btnRelicGear.classList.add('active');
    btnRelicGear.textContent = 'Mk-IV Relic Active';
  };

  const jumpFloor = (floorNum) => {
    jumpToArpgStage(state, 'dungeon', floorNum);
    document.querySelectorAll('[data-floor]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.floor) === floorNum);
    });
  };

  document.querySelectorAll('[data-floor]').forEach((btn) => {
    btn.addEventListener('click', () => jumpFloor(Number(btn.dataset.floor)));
  });

  btnRenderMode.addEventListener('click', () => {
    const next = renderer3d.getRenderMode() === 'pbr' ? 'd2_retro' : 'pbr';
    renderer3d.setRenderMode(next);
    btnRenderMode.textContent = next === 'd2_retro' ? 'D2 Retro [T]' : 'PBR Smooth [T]';
    btnRenderMode.classList.toggle('active', next === 'd2_retro');
  });

  btnKillCam.addEventListener('click', () => {
    const on = renderer3d.toggleKillCam();
    btnKillCam.textContent = on ? 'Kill-Cam: ON' : 'Kill-Cam: OFF';
    btnKillCam.classList.toggle('gore', on);
  });

  btnZoom.addEventListener('click', () => {
    manualZoom = manualZoom > 1.25 ? 1.0 : 1.6;
    updateZoomUi();
  });

  btnRelicGear.addEventListener('click', () => {
    equipTier4RelicSet();
  });

  document.querySelectorAll('.skill-slot').forEach((slotEl) => {
    slotEl.addEventListener('click', () => {
      const s = slotEl.dataset.skill;
      if (s === 'chainsaw') {
        const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
        performChainsawCleave(state, ang);
      } else if (s === 'whirlwind') {
        const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
        startChainsawWhirlwind(state, ang);
      } else {
        selectedRangedSlot = Number(s);
        document.querySelectorAll('.skill-slot').forEach((el) => el.classList.remove('selected'));
        slotEl.classList.add('selected');
        castRangedSkill(state, selectedRangedSlot, pointerWorld.x, pointerWorld.y);
      }
    });
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    keys.add(k);
    if (k === '1' || k === '2' || k === '3' || k === '4') {
      selectedRangedSlot = Number(k) - 1;
      castRangedSkill(state, selectedRangedSlot, pointerWorld.x, pointerWorld.y);
    } else if (k === 'q' || k === 'shift') {
      const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
      startChainsawWhirlwind(state, ang);
    } else if (k === 'z') {
      manualZoom = manualZoom > 1.25 ? 1.0 : 1.6;
      updateZoomUi();
    } else if (k === 't') {
      btnRenderMode.click();
    } else if (k === 'g') {
      pickupNearbyLoot(state, 4.0);
    } else if (k === 'e') {
      descendToNextFloor(state);
    } else if (k === 'r' && !state.player.alive) {
      revivePlayer(state);
    } else if (k === ' ') {
      const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
      performChainsawCleave(state, ang);
    }
  });
  window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

  canvas.addEventListener('mousemove', (e) => {
    const w = renderer3d.screenToWorld(e.clientX, e.clientY);
    if (w) pointerWorld = w;
  });

  canvas.addEventListener('mousedown', (e) => {
    const w = renderer3d.screenToWorld(e.clientX, e.clientY);
    if (w) pointerWorld = w;
    if (e.button === 0) {
      // If clicking near an enemy, chainsaw cleave; otherwise walk toward click
      const nearest = (state.dungeon?.enemies || []).find(
        (en) => en.alive && Math.hypot(en.x - pointerWorld.x, en.y - pointerWorld.y) < 1.8
      );
      const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
      if (nearest && Math.hypot(nearest.x - state.player.x, nearest.y - state.player.y) < 3.4) {
        performChainsawCleave(state, ang);
      } else {
        state.player.moveTarget = { x: pointerWorld.x, y: pointerWorld.y };
      }
    } else if (e.button === 2) {
      castRangedSkill(state, selectedRangedSlot, pointerWorld.x, pointerWorld.y);
    }
  });

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      manualZoom = Math.max(0.75, Math.min(1.85, manualZoom + (e.deltaY < 0 ? 0.12 : -0.12)));
      updateZoomUi();
    },
    { passive: false }
  );

  window.addEventListener('resize', () => {
    renderer3d.resize(window.innerWidth, window.innerHeight);
  });

  // 4) Main Game + Render Loop (synchronized with Kill-Cam slow-mo dilation)
  let lastTs = performance.now();
  function syncHud() {
    const floorNum = state.dungeon?.floorNum || 1;
    const theme = FLOOR_THEMES[floorNum - 1] || FLOOR_THEMES[0];
    const aliveDemons = (state.dungeon?.enemies || []).filter((e) => e.alive).length;
    floorTitleEl.textContent = theme.name;
    floorStatsEl.textContent =
      `Demons: ${aliveDemons} | Slain: ${state.metrics.kills} | GLB Rigs: ${preloadStats.loadedIds.length} | Weapons: ${preloadStats.loadedWeapons.length}`;

    const stats = getPlayerComputedStats(state.player);
    const hpPct = Math.max(0, Math.min(100, (state.player.hp / Math.max(1, stats.maxHp)) * 100));
    const enPct = Math.max(0, Math.min(100, (state.player.energy / Math.max(1, stats.maxEnergy)) * 100));
    hpFill.style.height = `${hpPct}%`;
    enFill.style.height = `${enPct}%`;
    hpVal.textContent = `${Math.ceil(state.player.hp)}/${stats.maxHp}`;
    enVal.textContent = `${Math.ceil(state.player.energy)}/${stats.maxEnergy}`;

    if (slotWhirlwind) {
      slotWhirlwind.classList.toggle('whirlwind-active', Boolean(state.player.whirlwindActive));
    }

    const boss = (state.dungeon?.enemies || []).find((e) => e.isBoss && e.alive);
    if (boss) {
      topCenterHud.style.display = 'block';
      bossNameEl.textContent = `${boss.name} (${Math.ceil(boss.hp)} / ${boss.maxHp})`;
      bossBarFill.style.width = `${Math.max(0, (boss.hp / Math.max(1, boss.maxHp)) * 100)}%`;
    } else {
      topCenterHud.style.display = 'none';
    }

    const gore = renderer3d.getGoreTelemetry();
    slowMoPill.style.display = gore.killCamActive ? 'block' : 'none';

    if (state.banner && state.banner.timer > 0) {
      bannerToast.style.display = 'block';
      bannerTitle.textContent = state.banner.text;
      bannerSub.textContent = state.banner.subtext || '';
    } else {
      bannerToast.style.display = 'none';
    }
  }

  function frame(now) {
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    const moveX = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    const moveY = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    const holdingWhirlwind = keys.has('q') || keys.has('shift');

    const kcScale = renderer3d.dismemberSystem?.killCam?.timeScale ?? 1.0;
    const simDt = rawDt * kcScale;
    if (simDt > 0) {
      stepArpg(
        state,
        {
          moveX,
          moveY,
          aimX: pointerWorld.x,
          aimY: pointerWorld.y,
          whirlwind: holdingWhirlwind,
          whirlwindMoveTowardAim: holdingWhirlwind,
        },
        simDt
      );
    }

    renderer3d.render(state, rawDt);
    syncHud();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 5) QA & Showcase Inspection API
  window.__liveArpg = {
    state,
    renderer3d,
    preloadStats,
    jumpFloor,
    equipTier4RelicSet,
    setRenderMode: (m) => {
      renderer3d.setRenderMode(m);
      btnRenderMode.textContent = m === 'd2_retro' ? 'D2 Retro [T]' : 'PBR Smooth [T]';
      btnRenderMode.classList.toggle('active', m === 'd2_retro');
    },
    setZoom: (z) => {
      manualZoom = z;
      updateZoomUi();
    },
    showcaseWhirlwind: (floorNum = 1, opts = {}) => {
      jumpFloor(floorNum);
      state.banner = null;
      if (opts.relic) equipTier4RelicSet();
      const enemies = (state.dungeon?.enemies || []).filter((e) => e.alive);
      if (enemies.length > 0) {
        const anchor = enemies.find((e) => !e.isBoss) || enemies[0];
        state.player.x = anchor.x;
        state.player.y = anchor.y;
        // Pack 4 demons around the Marine inside the whirlwind blender radius
        let packed = 0;
        for (const en of enemies) {
          if (packed >= 4) break;
          const a = packed * (Math.PI * 0.5) + 0.35;
          const r = packed < 3 ? 1.55 : 2.15;
          en.x = state.player.x + Math.cos(a) * r;
          en.y = state.player.y + Math.sin(a) * r;
          en.facing = Math.atan2(state.player.y - en.y, state.player.x - en.x);
          if (packed < 3) en.hp = 1; // Ensure immediate 3-demon simultaneous chainsaw bisection!
          packed++;
        }
        startChainsawWhirlwind(state, 0.45);
      }
      if (opts.zoom) {
        manualZoom = opts.zoom;
        updateZoomUi();
      }
      if (opts.mode) {
        renderer3d.setRenderMode(opts.mode);
      }
      return {
        floorNum,
        whirlwindActive: state.player.whirlwindActive,
        whirlwindKills: state.player.whirlwindKills,
        gore: renderer3d.getGoreTelemetry(),
      };
    },
    showcaseFloorFight: (floorNum, opts = {}) => {
      jumpFloor(floorNum);
      state.banner = null;
      if (opts.relic) equipTier4RelicSet();
      const enemies = (state.dungeon?.enemies || []).filter((e) => e.alive);
      if (enemies.length > 0) {
        const anchor = enemies.find((e) => e.isBoss) || enemies[0];
        state.player.x = anchor.x - 1.65;
        state.player.y = anchor.y + 0.65;
        state.player.facing = Math.atan2(anchor.y - state.player.y, anchor.x - state.player.x);
        // Pull a couple nearby demons into view around the anchor for rich combat composition
        let pulled = 0;
        for (const en of enemies) {
          if (en === anchor || pulled >= 3) continue;
          const a = pulled * 1.45 + 0.45;
          en.x = anchor.x + Math.cos(a) * 2.1;
          en.y = anchor.y + Math.sin(a) * 1.9;
          en.facing = Math.atan2(state.player.y - en.y, state.player.x - en.x);
          pulled++;
        }
        if (opts.bisect) {
          const target = enemies.find((e) => !e.isBoss) || anchor;
          target.hp = 1;
          target.x = state.player.x + Math.cos(state.player.facing) * 1.45;
          target.y = state.player.y + Math.sin(state.player.facing) * 1.45;
          performChainsawCleave(state, state.player.facing);
        }
      }
      if (opts.zoom) {
        manualZoom = opts.zoom;
        updateZoomUi();
      }
      if (opts.mode) {
        renderer3d.setRenderMode(opts.mode);
      }
      return {
        floorNum,
        loadedHeroes: preloadStats.loadedHeroes,
        loadedIds: preloadStats.loadedIds.length,
        loadedWeapons: preloadStats.loadedWeapons.length,
        gore: renderer3d.getGoreTelemetry(),
      };
    },
  };
}

bootLiveArpg();
