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
  getRoomAtPosition,
  FLOOR_THEMES,
  TILE_WALL,
  TILE_VENT,
  TILE_PILLAR,
  TILE_STAIRS,
  TILE_ENTRY,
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
  const btnMinimap = document.getElementById('btnMinimap');
  const btnRelicGear = document.getElementById('btnRelicGear');
  const slotWhirlwind = document.getElementById('slotWhirlwind');
  const bottomHud = document.getElementById('bottomHud');
  const cutsceneBar = document.getElementById('cutsceneBar');
  const cutsceneSubtitle = document.getElementById('cutsceneSubtitle');
  const btnSkipCutscene = document.getElementById('btnSkipCutscene');
  const minimapWrap = document.getElementById('minimapWrap');
  const minimapCanvas = document.getElementById('minimapCanvas');
  const minimapZoneEl = document.getElementById('minimapZone');
  const minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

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
    const texCount = preloadStats.loadedTextures?.length || 0;
    const propCount = preloadStats.loadedProps?.length || 0;
    loadStatus.textContent = `Ready: ${preloadStats.loadedIds.length} GLB rigs, ${preloadStats.loadedWeapons.length} weapons, ${texCount} PBR sets${propCount > 0 ? `, ${propCount} hero props` : ''} active!`;
  }

  // 2) Initialize pure-JS ARPG state & Three.js 3D Isometric Renderer
  const params = new URLSearchParams(window.location.search);
  const requestedStage = params.get('stage') || (params.get('from') === 'descent' ? 'landing' : 'dungeon');
  const requestedFloor = Math.max(1, Math.min(5, Number(params.get('floor')) || 1));

  const state = createArpgState(1986);
  if (requestedStage === 'landing' || requestedStage === 'cutscene_landing') {
    jumpToArpgStage(state, 'cutscene_landing');
  } else if (requestedStage === 'armory' || requestedStage === 'armory_hallway') {
    jumpToArpgStage(state, 'armory_hallway');
  } else {
    suitUpInArmory(state);
    jumpToArpgStage(state, 'dungeon', requestedFloor);
  }

  const renderer3d = createArpg3dRenderer(canvas, {
    width: window.innerWidth,
    height: window.innerHeight,
    renderMode: 'pbr',
  });
  if (typeof renderer3d.prewarmCombatShaders === 'function') {
    renderer3d.prewarmCombatShaders();
  }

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

  const syncStageButtons = () => {
    document.querySelectorAll('[data-stage]').forEach((b) => {
      b.classList.toggle('active', b.dataset.stage === state.stage);
    });
    document.querySelectorAll('[data-floor]').forEach((b) => {
      b.classList.toggle('active', state.stage === 'dungeon' && Number(b.dataset.floor) === (state.dungeon?.floorNum || state.floorNum));
    });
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
    syncStageButtons();
  };

  const jumpStage = (stageName) => {
    jumpToArpgStage(state, stageName);
    syncStageButtons();
  };

  syncStageButtons();

  const blurFocusedControl = () => {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
  };

  document.querySelectorAll('[data-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpStage(btn.dataset.stage);
      blurFocusedControl();
    });
  });

  document.querySelectorAll('[data-floor]').forEach((btn) => {
    btn.addEventListener('click', () => {
      jumpFloor(Number(btn.dataset.floor));
      blurFocusedControl();
    });
  });

  if (btnSkipCutscene) {
    btnSkipCutscene.addEventListener('click', () => {
      if (state.stage === 'cutscene_landing') {
        jumpStage('armory_hallway');
      }
      blurFocusedControl();
    });
  }

  btnRenderMode.addEventListener('click', () => {
    const next = renderer3d.getRenderMode() === 'pbr' ? 'd2_retro' : 'pbr';
    renderer3d.setRenderMode(next);
    btnRenderMode.textContent = next === 'd2_retro' ? 'D2 Retro [T]' : 'PBR Smooth [T]';
    btnRenderMode.classList.toggle('active', next === 'd2_retro');
    blurFocusedControl();
  });

  btnKillCam.addEventListener('click', () => {
    const on = renderer3d.toggleKillCam();
    btnKillCam.textContent = on ? 'Kill-Cam: ON' : 'Kill-Cam: OFF';
    btnKillCam.classList.toggle('gore', on);
    blurFocusedControl();
  });

  btnZoom.addEventListener('click', () => {
    manualZoom = manualZoom > 1.25 ? 1.0 : 1.6;
    updateZoomUi();
    blurFocusedControl();
  });

  let minimapVisible = true;
  const toggleMinimap = () => {
    minimapVisible = !minimapVisible;
    if (btnMinimap) btnMinimap.classList.toggle('active', minimapVisible);
    if (minimapWrap) minimapWrap.classList.toggle('hidden', !minimapVisible || state.stage !== 'dungeon');
  };
  if (btnMinimap) {
    btnMinimap.addEventListener('click', () => {
      toggleMinimap();
      blurFocusedControl();
    });
  }

  btnRelicGear.addEventListener('click', () => {
    equipTier4RelicSet();
    blurFocusedControl();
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
      blurFocusedControl();
    });
  });

  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (k === ' ' || k === 'tab' || k.startsWith('arrow')) {
      e.preventDefault();
    }
    keys.add(k);
    if (state.stage === 'cutscene_landing') {
      if (k === ' ' || k === 'enter' || k === 'escape') {
        jumpStage('armory_hallway');
      }
      return;
    }
    if (k === '1' || k === '2' || k === '3' || k === '4') {
      selectedRangedSlot = Number(k) - 1;
      castRangedSkill(state, selectedRangedSlot, pointerWorld.x, pointerWorld.y);
    } else if (k === 'q' || k === 'shift') {
      const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
      startChainsawWhirlwind(state, ang);
    } else if (k === 'm' || k === 'tab') {
      toggleMinimap();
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
      blurFocusedControl();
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
    blurFocusedControl();
    if (state.stage === 'cutscene_landing') {
      jumpStage('armory_hallway');
      return;
    }
    const w = renderer3d.screenToWorld(e.clientX, e.clientY);
    if (w) pointerWorld = w;
    if (e.button === 0) {
      // If clicking near an enemy (or holding Shift/Alt), chainsaw cleave; otherwise walk toward click
      const nearest = (state.dungeon?.enemies || []).find(
        (en) => en.alive && Math.hypot(en.x - pointerWorld.x, en.y - pointerWorld.y) < 2.4
      );
      const ang = Math.atan2(pointerWorld.y - state.player.y, pointerWorld.x - state.player.x);
      if (
        e.shiftKey ||
        e.altKey ||
        (nearest && Math.hypot(nearest.x - state.player.x, nearest.y - state.player.y) < 3.8)
      ) {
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
  let lastHudStage = '';
  // Offscreen-cached Fog-of-War Exploration Mask per generated dungeon instance (95% less CPU!)
  let exploredDungeonRef = null;
  let exploredMask = null;
  let lastMinimapTileX = -999;
  let lastMinimapTileY = -999;
  let lastMinimapDrawMs = 0;
  const minimapStaticCanvas =
    typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (minimapStaticCanvas && minimapCanvas) {
    minimapStaticCanvas.width = minimapCanvas.width;
    minimapStaticCanvas.height = minimapCanvas.height;
  }
  const minimapStaticCtx = minimapStaticCanvas ? minimapStaticCanvas.getContext('2d') : null;

  function renderMinimap(nowMs = 0, force = false) {
    if (!minimapWrap || !minimapCtx) return;
    if (state.stage !== 'dungeon' || !state.dungeon || !minimapVisible) {
      minimapWrap.classList.add('hidden');
      return;
    }
    minimapWrap.classList.remove('hidden');

    const d = state.dungeon;
    const w = d.width || d.tiles[0].length;
    const h = d.height || d.tiles.length;
    const cw = minimapCanvas.width;
    const ch = minimapCanvas.height;
    const scale = cw / Math.max(w, h);
    const tileDrawSize = Math.ceil(scale);

    const px = state.player.x;
    const py = state.player.y;
    const curTileX = Math.floor(px);
    const curTileY = Math.floor(py);

    let dungeonReset = false;
    if (exploredDungeonRef !== d || !exploredMask || exploredMask.length !== w * h) {
      exploredDungeonRef = d;
      exploredMask = new Uint8Array(w * h);
      lastMinimapTileX = -999;
      lastMinimapTileY = -999;
      if (minimapStaticCtx) minimapStaticCtx.clearRect(0, 0, cw, ch);
      dungeonReset = true;
    }

    // Incrementally paint ONLY newly revealed fog tiles onto static offscreen canvas when player changes tile
    if (dungeonReset || curTileX !== lastMinimapTileX || curTileY !== lastMinimapTileY) {
      lastMinimapTileX = curTileX;
      lastMinimapTileY = curTileY;
      const revealR = 11.5;
      const r2 = revealR * revealR;
      const minY = Math.max(0, Math.floor(py - revealR));
      const maxY = Math.min(h - 1, Math.ceil(py + revealR));
      const minX = Math.max(0, Math.floor(px - revealR));
      const maxX = Math.min(w - 1, Math.ceil(px + revealR));
      for (let gy = minY; gy <= maxY; gy++) {
        for (let gx = minX; gx <= maxX; gx++) {
          const idx = gy * w + gx;
          if (exploredMask[idx]) continue;
          if ((gx + 0.5 - px) ** 2 + (gy + 0.5 - py) ** 2 > r2) continue;
          exploredMask[idx] = 1;
          if (!minimapStaticCtx) continue;
          const tile = d.tiles[gy][gx];
          if (tile === TILE_WALL) {
            const touchesWalk =
              (d.tiles[gy - 1]?.[gx] !== undefined && d.tiles[gy - 1][gx] !== TILE_WALL) ||
              (d.tiles[gy + 1]?.[gx] !== undefined && d.tiles[gy + 1][gx] !== TILE_WALL) ||
              (d.tiles[gy]?.[gx - 1] !== undefined && d.tiles[gy][gx - 1] !== TILE_WALL) ||
              (d.tiles[gy]?.[gx + 1] !== undefined && d.tiles[gy][gx + 1] !== TILE_WALL);
            if (touchesWalk) {
              minimapStaticCtx.fillStyle = 'rgba(182, 152, 108, 0.52)';
              minimapStaticCtx.fillRect(gx * scale, gy * scale, tileDrawSize, tileDrawSize);
            }
            continue;
          }
          if (tile === TILE_PILLAR) {
            minimapStaticCtx.fillStyle = 'rgba(160, 140, 112, 0.65)';
          } else if (tile === TILE_VENT) {
            minimapStaticCtx.fillStyle = d.floorNum >= 2 ? 'rgba(249, 115, 22, 0.72)' : 'rgba(56, 189, 248, 0.65)';
          } else if (tile === TILE_STAIRS) {
            minimapStaticCtx.fillStyle = '#22c55e';
          } else if (tile === TILE_ENTRY) {
            minimapStaticCtx.fillStyle = '#38bdf8';
          } else {
            minimapStaticCtx.fillStyle = 'rgba(46, 42, 54, 0.72)';
          }
          minimapStaticCtx.fillRect(gx * scale, gy * scale, tileDrawSize, tileDrawSize);
        }
      }
      force = true;
    }

    if (!force && nowMs - lastMinimapDrawMs < 65) return;
    lastMinimapDrawMs = nowMs;

    minimapCtx.clearRect(0, 0, cw, ch);
    if (minimapStaticCanvas) {
      minimapCtx.drawImage(minimapStaticCanvas, 0, 0);
    }

    // Unopened chests (gold) & shrines (cyan) in explored fog
    for (const c of d.chests || []) {
      if (c.opened) continue;
      if (!exploredMask[Math.floor(c.y) * w + Math.floor(c.x)]) continue;
      minimapCtx.fillStyle = c.isRelicVault ? '#fde047' : '#d97706';
      minimapCtx.fillRect(c.x * scale - 2, c.y * scale - 2, 4, 4);
    }
    for (const s of d.shrines || []) {
      if (s.used) continue;
      if (!exploredMask[Math.floor(s.y) * w + Math.floor(s.x)]) continue;
      minimapCtx.fillStyle = '#38bdf8';
      minimapCtx.fillRect(s.x * scale - 2, s.y * scale - 2, 4, 4);
    }

    // Living demons in explored areas (and boss always softly pinged)
    for (const en of d.enemies || []) {
      if (!en.alive) continue;
      if (!exploredMask[Math.floor(en.y) * w + Math.floor(en.x)] && !en.isBoss) continue;
      minimapCtx.fillStyle = en.isBoss ? '#fbbf24' : '#ef4444';
      const r = en.isBoss ? 3.5 : 1.9;
      minimapCtx.beginPath();
      minimapCtx.arc(en.x * scale, en.y * scale, r, 0, Math.PI * 2);
      minimapCtx.fill();
    }

    // Player chevron + facing pointer
    const fx = Math.cos(state.player.facing || 0);
    const fy = Math.sin(state.player.facing || 0);
    minimapCtx.fillStyle = '#4ade80';
    minimapCtx.beginPath();
    minimapCtx.arc(px * scale, py * scale, 3.0, 0, Math.PI * 2);
    minimapCtx.fill();
    minimapCtx.strokeStyle = '#ecfdf5';
    minimapCtx.lineWidth = 1.5;
    minimapCtx.beginPath();
    minimapCtx.moveTo(px * scale, py * scale);
    minimapCtx.lineTo((px + fx * 1.9) * scale, (py + fy * 1.9) * scale);
    minimapCtx.stroke();

    if (minimapZoneEl) {
      const room = getRoomAtPosition(d, px, py);
      minimapZoneEl.textContent = room?.label ? room.label.toUpperCase() : 'GOTHIC CORRIDOR';
    }
  }

  let lastFloorTitle = '';
  let lastFloorStats = '';
  let lastHpText = '';
  let lastEnText = '';

  function syncHud(nowMs = 0) {
    if (lastHudStage !== `${state.stage}:${state.floorNum}`) {
      lastHudStage = `${state.stage}:${state.floorNum}`;
      syncStageButtons();
    }

    if (state.stage === 'cutscene_landing') {
      if (lastFloorTitle !== 'SECTOR 09 // VOLCANIC LANDING PAD') {
        lastFloorTitle = 'SECTOR 09 // VOLCANIC LANDING PAD';
        floorTitleEl.textContent = lastFloorTitle;
      }
      if (lastFloorStats !== 'S-4 Sport Model Touchdown Sequence | Click or Press SPACE to skip') {
        lastFloorStats = 'S-4 Sport Model Touchdown Sequence | Click or Press SPACE to skip';
        floorStatsEl.textContent = lastFloorStats;
      }
      if (cutsceneBar) cutsceneBar.style.display = 'flex';
      if (cutsceneSubtitle) cutsceneSubtitle.textContent = state.cutscene?.subtitle || '';
      if (bottomHud) bottomHud.style.display = 'none';
      if (minimapWrap) minimapWrap.classList.add('hidden');
      topCenterHud.style.display = 'none';
      slowMoPill.style.display = 'none';
      bannerToast.style.display = 'none';
      return;
    }

    if (cutsceneBar) cutsceneBar.style.display = 'none';
    if (bottomHud) bottomHud.style.display = 'flex';

    if (state.stage === 'armory_hallway') {
      const racks = state.armory?.racks || [];
      const collected = racks.filter((r) => r.collected).length;
      const title = 'S-4 SUBTERRANEAN ARMORY HALLWAY';
      const statsTxt =
        collected < racks.length
          ? `Gear Equipped: ${collected}/${racks.length} | Walk down hallway (WASD/Click) to put on Green Exosuit & Chainsaw`
          : `All Gear Equipped (${collected}/${racks.length})! Walk into the Glowing Gate to begin the Descent!`;
      if (lastFloorTitle !== title) { lastFloorTitle = title; floorTitleEl.textContent = title; }
      if (lastFloorStats !== statsTxt) { lastFloorStats = statsTxt; floorStatsEl.textContent = statsTxt; }
      if (minimapWrap) minimapWrap.classList.add('hidden');
    } else {
      const floorNum = state.dungeon?.floorNum || 1;
      const theme = FLOOR_THEMES[floorNum - 1] || FLOOR_THEMES[0];
      let aliveDemons = 0;
      const enemies = state.dungeon?.enemies || [];
      for (let i = 0; i < enemies.length; i++) if (enemies[i].alive) aliveDemons++;
      const room = getRoomAtPosition(state.dungeon, state.player.x, state.player.y);
      const zoneSuffix = room?.label ? ` | ${room.label}` : '';
      const statsTxt = `Demons: ${aliveDemons} | Slain: ${state.metrics.kills}${zoneSuffix}`;
      if (lastFloorTitle !== theme.name) { lastFloorTitle = theme.name; floorTitleEl.textContent = theme.name; }
      if (lastFloorStats !== statsTxt) { lastFloorStats = statsTxt; floorStatsEl.textContent = statsTxt; }
      renderMinimap(nowMs);
    }

    const stats = getPlayerComputedStats(state.player);
    const hpCur = Math.ceil(state.player.hp);
    const enCur = Math.ceil(state.player.energy);
    const hpTxt = `${hpCur}/${stats.maxHp}`;
    const enTxt = `${enCur}/${stats.maxEnergy}`;
    if (lastHpText !== hpTxt) {
      lastHpText = hpTxt;
      hpVal.textContent = hpTxt;
      hpFill.style.height = `${Math.max(0, Math.min(100, (state.player.hp / Math.max(1, stats.maxHp)) * 100))}%`;
    }
    if (lastEnText !== enTxt) {
      lastEnText = enTxt;
      enVal.textContent = enTxt;
      enFill.style.height = `${Math.max(0, Math.min(100, (state.player.energy / Math.max(1, stats.maxEnergy)) * 100))}%`;
    }

    if (slotWhirlwind) {
      slotWhirlwind.classList.toggle('whirlwind-active', Boolean(state.player.whirlwindActive));
    }

    const boss = (state.dungeon?.enemies || []).find((e) => e.isBoss && e.alive);
    if (state.stage === 'dungeon' && boss) {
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

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
  });

  function frame(now) {
    requestAnimationFrame(frame);
    const rawDt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;

    try {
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
      syncHud(now);
    } catch (err) {
      console.error('ARPG frame error:', err);
    }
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
