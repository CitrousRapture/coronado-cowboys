// ============================================================
// PIT BOSS: 1986 USS ENTERPRISE CIC PLOTTING TABLE RENDERER
// ============================================================
// Renders the 15 x 11 naval sea-chart hex grid, topographical islands, storm
// clouds, Carrier Task Force anchors, crisp aircraft tokens with facing &
// altitude pips, interactive flight envelopes, gleaming brass Free-Ruler
// overlays (line, cone, splash circle, warp blink) with live intersected-hex
// highlights, and smooth animated beat-by-beat WEGO tactical replays.

import {
  PIT_BOSS_GRID,
  SQRT3,
  HEX_FACING_DIRS,
  facingToRad,
  hexKey,
  hexToUnitPos,
  hexToPixel,
  pixelToHex,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes,
  resolveRulerBlinkHex,
  unitDistanceBetweenHexes,
  getDeploymentZoneBounds
} from './pitBossHex.js';
import {
  FLIR_RADAR_SWEEP_RPS,
  computeFlirSweepNorm,
  computeTargetBearingNorm,
  didRadarSweepCross,
  computePhosphorDecay
} from '../vfx/flirRadarReturns.js';
import {
  createCicRadarSettings,
  resolveSps67Dynamics,
  formatNtdsTrackNumber,
  classifyNtdsTrack,
  drawNtdsTrackSymbol,
  drawPassiveEsmStrobe
} from './pitBossRadarSymbology.js';
import {
  HEX_EDGE_TYPES,
  computeSideFormations,
  getWorldEdgeColor,
  previewCandidateFormationLinks,
  isValidHexEdgesArray
} from './pitBossFormations.js';
import {
  getUnitSensorSpec,
  getShipSensorSpec,
  getContactVisibility,
  evaluateSideSensors
} from './pitBossCampaign.js';

const TAU = Math.PI * 2;
const _spriteCache = new Map();
const CRT_NOISE_SZ = 256;
const _crtStaticFrames = { amber: null, green: null, dim: null };
let _fowMaskCanvas = null;
let _fowMaskCtx = null;

function getCrtStaticFrames(mode = 'amber') {
  if (typeof document === 'undefined') return null;
  const key = mode === 'green' ? 'green' : (mode === 'dim' ? 'dim' : 'amber');
  if (_crtStaticFrames[key]) return _crtStaticFrames[key];
  const palette = key === 'amber'
    ? { core: [255, 250, 148], mid: [255, 168, 0], glow: [255, 86, 0] }
    : (key === 'green'
      ? { core: [224, 255, 184], mid: [46, 255, 82], glow: [0, 255, 42] }
      : { core: [200, 232, 255], mid: [82, 168, 224], glow: [36, 112, 180] });

  let seed = key === 'amber' ? 0x19860516 : (key === 'green' ? 0x19860911 : 0x19861124);
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const frames = [];
  for (let f = 0; f < 12; f++) {
    const c = document.createElement('canvas');
    c.width = CRT_NOISE_SZ;
    c.height = CRT_NOISE_SZ;
    const nctx = c.getContext('2d');
    if (!nctx) continue;
    const img = nctx.createImageData(CRT_NOISE_SZ, CRT_NOISE_SZ);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = rand();
      if (v > 0.972) {
        d[i] = palette.core[0];
        d[i + 1] = palette.core[1];
        d[i + 2] = palette.core[2];
        d[i + 3] = Math.round(135 + (v - 0.972) * 4200);
      } else if (v > 0.84) {
        d[i] = palette.mid[0];
        d[i + 1] = palette.mid[1];
        d[i + 2] = palette.mid[2];
        d[i + 3] = Math.round(28 + (v - 0.84) * 340);
      } else if (v > 0.54) {
        d[i] = palette.glow[0];
        d[i + 1] = palette.glow[1];
        d[i + 2] = palette.glow[2];
        d[i + 3] = 16;
      } else {
        d[i + 3] = 0;
      }
    }
    nctx.putImageData(img, 0, 0);
    frames.push(c);
  }
  _crtStaticFrames[key] = frames;
  return frames;
}

function getFowMaskLayer(w, h) {
  if (typeof document === 'undefined') return null;
  if (!_fowMaskCanvas) {
    _fowMaskCanvas = document.createElement('canvas');
    _fowMaskCtx = _fowMaskCanvas.getContext('2d');
  }
  const rw = Math.max(1, Math.round(w));
  const rh = Math.max(1, Math.round(h));
  if (_fowMaskCanvas.width !== rw || _fowMaskCanvas.height !== rh) {
    _fowMaskCanvas.width = rw;
    _fowMaskCanvas.height = rh;
  }
  return { canvas: _fowMaskCanvas, ctx: _fowMaskCtx };
}

function getCachedSprite(path) {
  if (!path || typeof Image === 'undefined') return null;
  let rec = _spriteCache.get(path);
  if (!rec) {
    const img = new Image();
    rec = { img, loaded: false };
    img.onload = () => { rec.loaded = true; };
    img.src = path;
    _spriteCache.set(path, rec);
  }
  return rec.loaded ? rec.img : null;
}

/**
 * Creates persistent AN/SPS-67(V)1 CRT phosphor radar return state for the
 * player-side 1986 USS Enterprise CIC Console (offset-center carrier PPI scope).
 */
export function createCicPhosphorState() {
  return {
    initialized: false,
    lastTime: 0,
    sweepPhase: 0,
    lastSweepNorm: 0,
    currSweepNorm: 0,
    lastDeltaTurns: 0,
    lastDt: 0.016,
    isFirstFrame: true,
    returns: [],
    lastPaintByKey: new Map(),
    historyByKey: new Map() // up to 4 historical decayed sweep positions per track!
  };
}

export function resetCicPhosphorState(st) {
  if (!st) return;
  st.initialized = false;
  st.lastTime = 0;
  st.sweepPhase = 0;
  st.lastSweepNorm = 0;
  st.currSweepNorm = 0;
  st.lastDeltaTurns = 0;
  st.lastDt = 0.016;
  st.isFirstFrame = true;
  st.returns.length = 0;
  st.lastPaintByKey.clear();
  st.historyByKey.clear();
}

/**
 * Computes responsive board geometry so the full 28 x 19 CIC hex table sits
 * centered inside any canvas viewport at zoom=1.0, and pans/zooms smoothly
 * inside the clipped CRT glass when zoomed in.
 */
export function computeBoardLayout(W, H, cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows, viewport = null) {
  const isCompact = W < 540 || H < 330;
  // Fixed CRT glass bezel spans the full radar canvas container with zero dead letterbox bars!
  const bezelPadX = isCompact ? 4 : 8;
  const bezelTop = isCompact ? 4 : 18;
  const bezelBot = isCompact ? 4 : 8;
  const bezel = {
    x: bezelPadX,
    y: bezelTop,
    w: Math.max(80, W - bezelPadX * 2),
    h: Math.max(60, H - bezelTop - bezelBot)
  };

  const innerPadX = isCompact ? 3 : 10;
  const innerPadY = isCompact ? 3 : 8;
  const availW = Math.max(70, bezel.w - innerPadX * 2);
  const availH = Math.max(50, bezel.h - innerPadY * 2);

  // Total board width = (cols + 0.5) * sqrt(3) * hexSize
  // Total board height = (rows * 1.5 + 0.5) * hexSize
  const sizeByW = availW / ((cols + 0.5) * SQRT3);
  const sizeByH = availH / (rows * 1.5 + 0.5);
  const minHex = isCompact ? 3.0 : 5.5;
  const baseHexSize = Math.max(minHex, Math.min(56, Math.min(sizeByW, sizeByH)));
  const baseSpacing = SQRT3 * baseHexSize;
  const baseBoardW = (cols - 0.5) * baseSpacing + baseSpacing;
  const baseBoardH = (rows - 1) * (1.5 * baseHexSize) + 2 * baseHexSize;

  const zoom = (!isCompact && viewport && Number.isFinite(viewport.zoom))
    ? Math.max(1.0, Math.min(3.2, viewport.zoom))
    : 1.0;

  const hexSize = baseHexSize * zoom;
  const spacing = SQRT3 * hexSize;
  const boardW = (cols - 0.5) * spacing + spacing;
  const boardH = (rows - 1) * (1.5 * hexSize) + 2 * hexSize;

  // Clamp pan cleanly so the board stays reachable inside the full-viewport CRT bezel
  const maxPanX = Math.max(0, (boardW - bezel.w) * 0.5 + spacing * 0.8);
  const maxPanY = Math.max(0, (boardH - bezel.h) * 0.5 + hexSize * 1.2);
  const rawPanX = (!isCompact && viewport && Number.isFinite(viewport.panX)) ? viewport.panX : 0;
  const rawPanY = (!isCompact && viewport && Number.isFinite(viewport.panY)) ? viewport.panY : 0;
  const panX = zoom > 1.001 ? Math.max(-maxPanX, Math.min(maxPanX, rawPanX)) : 0;
  const panY = zoom > 1.001 ? Math.max(-maxPanY, Math.min(maxPanY, rawPanY)) : 0;

  const bezelCenterX = bezel.x + bezel.w * 0.5;
  const bezelCenterY = bezel.y + bezel.h * 0.5;
  const originX = bezelCenterX - boardW * 0.5 + spacing * 0.5 + panX;
  const originY = bezelCenterY - boardH * 0.5 + hexSize + panY;

  return {
    hexSize,
    baseHexSize,
    spacing,
    originX,
    originY,
    boardW,
    boardH,
    cols,
    rows,
    isCompact,
    zoom,
    panX,
    panY,
    bezel
  };
}

export function unitPosToPixel(ux, uy, layout) {
  return {
    x: layout.originX + ux * layout.spacing,
    y: layout.originY + uy * layout.spacing
  };
}

export function pixelToUnitPos(px, py, layout) {
  return {
    x: (px - layout.originX) / layout.spacing,
    y: (py - layout.originY) / layout.spacing
  };
}

export function pickHexAtPixel(px, py, layout) {
  const h = pixelToHex(px, py, layout.hexSize, layout.originX, layout.originY);
  if (h.col < 0 || h.col >= layout.cols || h.row < 0 || h.row >= layout.rows) return null;
  return h;
}

function traceHexPath(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 30);
    const vx = cx + Math.cos(a) * r;
    const vy = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
}

function getPlayerRadarOriginUnit(map, playerSide = 'p1') {
  const ships = (map && Array.isArray(map.ships)) ? map.ships : [];
  const carriers = (map && Array.isArray(map.carriers)) ? map.carriers : [];
  const ownHub = ships.find((s) => s.side === playerSide && (s.radarHub || s.shipClass === 'carrier'))
    || carriers.find((c) => c.side === playerSide)
    || ships[0]
    || carriers[0];
  if (ownHub) return hexToUnitPos(ownHub.col, ownHub.row);
  const cols = (map && map.cols) || PIT_BOSS_GRID.cols;
  const rows = (map && map.rows) || PIT_BOSS_GRID.rows;
  return hexToUnitPos(playerSide === 'p2' ? cols - 3 : 2, Math.floor(rows / 2));
}

function getResolvedRadarSettings(ui) {
  if (ui && ui.cicRadarSettings) return ui.cicRadarSettings;
  const phosphorMode = (ui && ui.cicRadarMode)
    || ((ui && ui.cicPhosphorEnabled === false) ? 'dim' : 'green');
  return createCicRadarSettings({ phosphorMode });
}

function advanceCicSweepPhase(st, time, dyn) {
  if (!st) {
    const curr = dyn.isEmcon ? 0 : computeFlirSweepNorm(time, dyn.rps || FLIR_RADAR_SWEEP_RPS);
    return { currSweepNorm: curr, lastSweepNorm: curr, deltaTurns: 0, dt: 0.016, isFirst: true };
  }
  const dt = st.initialized ? Math.max(0, Math.min(0.15, time - st.lastTime)) : 0.016;
  const isFirst = !st.initialized || (time - st.lastTime) < -0.02 || (time - st.lastTime) > 1.8;
  const deltaTurns = isFirst ? 0 : Math.max(0, dt * dyn.rps);
  const prevNorm = st.initialized ? st.currSweepNorm : computeFlirSweepNorm(time, dyn.rps || FLIR_RADAR_SWEEP_RPS);

  if (isFirst) {
    st.sweepPhase = computeFlirSweepNorm(time, dyn.rps || FLIR_RADAR_SWEEP_RPS);
  } else {
    st.sweepPhase = (st.sweepPhase + deltaTurns) % 1;
  }

  st.lastSweepNorm = prevNorm;
  st.currSweepNorm = st.sweepPhase;
  st.lastDeltaTurns = deltaTurns;
  st.lastDt = dt;
  st.isFirstFrame = isFirst;
  st.lastTime = time;
  st.initialized = true;

  return {
    currSweepNorm: st.currSweepNorm,
    lastSweepNorm: st.lastSweepNorm,
    deltaTurns,
    dt,
    isFirst
  };
}

function resolveCicRadarTheme(ui) {
  const settings = getResolvedRadarSettings(ui);
  const mode = settings.phosphorMode || 'green';
  const gridMode = settings.hexGridMode || 'faint';
  const hexAlpha = gridMode === 'off' ? 0 : (gridMode === 'on' ? 0.16 : 0.045);

  if (mode === 'amber') {
    return {
      mode: 'amber',
      isLit: true,
      hexGridMode: gridMode,
      hexAlpha,
      label: 'SPA-25G // P19 AMBER TUBE',
      decayLabel: 'P19 AMBER',
      glass0: '#421700',
      glass1: '#200a00',
      glass2: '#090200',
      fowTint: 'rgba(10, 3, 0, 0.72)',
      glowRgb: '255, 86, 0',
      rgb: '255, 168, 0',
      brightRgb: '255, 232, 74',
      coreRgb: '255, 248, 128',
      hexStroke: `rgba(255, 168, 0, ${hexAlpha})`,
      hexFill: 'rgba(16, 5, 0, 0.06)',
      ringGlow: 'rgba(255, 84, 0, 0.42)',
      ringStroke: 'rgba(255, 228, 48, 0.80)',
      rayStroke: 'rgba(255, 134, 0, 0.14)',
      sensorEdge: 'rgba(255, 206, 28, 0.44)',
      textDim: 'rgba(255, 192, 64, 0.74)',
      textBright: 'rgba(255, 242, 118, 0.94)',
      bezelBorder: 'rgba(255, 118, 18, 0.56)',
      islandFill: 'rgba(138, 56, 8, 0.42)',
      islandStroke: 'rgba(255, 166, 28, 0.58)'
    };
  }
  if (mode === 'dim') {
    return {
      mode: 'dim',
      isLit: false,
      hexGridMode: gridMode,
      hexAlpha,
      label: 'AN/SPS-67(V)1 // NIGHT WATCH DIM',
      decayLabel: 'VIDEO DIM',
      glass0: '#061524',
      glass1: '#040e19',
      glass2: '#02070e',
      fowTint: 'rgba(2, 6, 14, 0.74)',
      glowRgb: '56, 189, 248',
      rgb: '74, 222, 128',
      brightRgb: '167, 243, 208',
      coreRgb: '220, 252, 231',
      hexStroke: `rgba(56, 189, 248, ${hexAlpha})`,
      hexFill: 'rgba(10, 18, 34, 0.10)',
      ringGlow: 'rgba(56, 189, 248, 0.14)',
      ringStroke: 'rgba(56, 189, 248, 0.24)',
      rayStroke: 'rgba(56, 189, 248, 0.06)',
      sensorEdge: 'rgba(125, 211, 252, 0.34)',
      textDim: 'rgba(148, 163, 184, 0.56)',
      textBright: 'rgba(186, 230, 253, 0.80)',
      bezelBorder: 'rgba(255, 90, 31, 0.34)',
      islandFill: 'rgba(30, 82, 76, 0.46)',
      islandStroke: 'rgba(52, 211, 153, 0.38)'
    };
  }
  // Max-saturation P39 Phosphor Green AN/SPS-67 / SPA-25G tube glass
  return {
    mode: 'green',
    isLit: true,
    hexGridMode: gridMode,
    hexAlpha,
    label: 'SPA-25G // P39 GREEN TUBE',
    decayLabel: 'P39 GREEN',
    glass0: '#063210',
    glass1: '#031a08',
    glass2: '#000702',
    fowTint: 'rgba(1, 6, 2, 0.76)',
    glowRgb: '0, 255, 42',
    rgb: '46, 255, 82',
    brightRgb: '148, 255, 134',
    coreRgb: '216, 255, 156',
    hexStroke: `rgba(48, 255, 88, ${hexAlpha})`,
    hexFill: 'rgba(2, 12, 4, 0.06)',
    ringGlow: 'rgba(0, 255, 48, 0.36)',
    ringStroke: 'rgba(124, 255, 116, 0.78)',
    rayStroke: 'rgba(24, 255, 72, 0.13)',
    sensorEdge: 'rgba(108, 255, 128, 0.40)',
    textDim: 'rgba(92, 255, 132, 0.72)',
    textBright: 'rgba(202, 255, 174, 0.94)',
    bezelBorder: 'rgba(42, 255, 92, 0.48)',
    islandFill: 'rgba(10, 74, 28, 0.44)',
    islandStroke: 'rgba(64, 255, 118, 0.56)'
  };
}

function seededSpsNoise(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function radToCompassDeg(rad) {
  // Standard naval true bearing: 000° = North (-Y), 090° = East (+X), clockwise
  const deg = ((rad * 180) / Math.PI + 90 + 360) % 360;
  return Math.round(deg) % 360;
}

function drawNauticalBackdrop(ctx, W, H, layout, map, time, ui, state, sweepInfo) {
  const settings = getResolvedRadarSettings(ui);
  const dyn = resolveSps67Dynamics(settings);
  const theme = resolveCicRadarTheme(ui);

  // Matte black-steel Navy CIC console surround bathed in subtle dark-cobalt room light
  ctx.fillStyle = '#03060c';
  ctx.fillRect(0, 0, W, H);

  const playerSide = (ui && ui.playerSide) || 'p1';
  const radarU = getPlayerRadarOriginUnit(map, playerSide);
  const radarPx = unitPosToPixel(radarU.x, radarU.y, layout);

  ctx.save();
  const bx = layout.bezel ? layout.bezel.x : (layout.originX - layout.spacing * 0.62);
  const by = layout.bezel ? layout.bezel.y : (layout.originY - layout.hexSize * 1.18);
  const bw = layout.bezel ? layout.bezel.w : (layout.boardW + layout.spacing * 0.24);
  const bh = layout.bezel ? layout.bezel.h : (layout.boardH + layout.hexSize * 0.36);

  // Deep curved CRT phosphor glass tube interior!
  const glassGrad = ctx.createRadialGradient(
    radarPx.x + (playerSide === 'p2' ? -bw * 0.32 : bw * 0.32),
    H * 0.5,
    24,
    W * 0.5,
    H * 0.5,
    Math.max(bw, bh) * 0.78
  );
  glassGrad.addColorStop(0, theme.glass0);
  glassGrad.addColorStop(0.58, theme.glass1);
  glassGrad.addColorStop(1, theme.glass2);
  ctx.fillStyle = glassGrad;
  ctx.fillRect(bx, by, bw, bh);

  // Clip all AN/SPS-67 scope rings, clutter video, EBL vectors & sweep cleanly inside CRT glass bezel
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx, by, bw, bh);
  ctx.clip();

  const sweepNorm = sweepInfo ? sweepInfo.currSweepNorm : computeFlirSweepNorm(time, dyn.rps || FLIR_RADAR_SWEEP_RPS);
  const sweepAng = sweepNorm * TAU;
  const maxSweepR = Math.hypot(Math.max(bw, layout.boardW), Math.max(bh, layout.boardH)) * 1.1;
  const activeRps = dyn.rps || FLIR_RADAR_SWEEP_RPS;

  // 1. Blazing double-pass SPA-25G concentric range rings with molten halation bloom!
  const ringHexSteps = layout.cols >= 40 ? [5, 10, 15, 20, 30, 40] : [3, 6, 9, 12, 15, 18, 21, 24, 27];
  const lblAng = -34 * (Math.PI / 180);
  ctx.save();
  if (theme.isLit) ctx.globalCompositeOperation = 'lighter';
  for (const hs of ringHexSteps) {
    const rr = hs * layout.spacing;
    if (theme.isLit && theme.ringGlow) {
      ctx.strokeStyle = theme.ringGlow;
      ctx.lineWidth = layout.isCompact ? 2.4 : 4.0;
      ctx.beginPath();
      ctx.arc(radarPx.x, radarPx.y, rr, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = theme.ringStroke;
    ctx.lineWidth = theme.isLit ? 1.25 : 0.95;
    ctx.beginPath();
    ctx.arc(radarPx.x, radarPx.y, rr, 0, TAU);
    ctx.stroke();

    if (!layout.isCompact && theme.isLit && (layout.cols >= 40 ? hs <= 30 : (hs % 6 === 0 && hs <= 24))) {
      ctx.strokeStyle = `rgba(${theme.rgb}, 0.28)`;
      ctx.lineWidth = 0.85;
      for (let deg = 0; deg < 360; deg += 5) {
        const a = ((deg - 90) * Math.PI) / 180;
        const isMajor = deg % 30 === 0;
        const isMid = deg % 10 === 0;
        const tickLen = isMajor ? 6.5 : (isMid ? 4.0 : 2.0);
        ctx.beginPath();
        ctx.moveTo(radarPx.x + Math.cos(a) * (rr - tickLen), radarPx.y + Math.sin(a) * (rr - tickLen));
        ctx.lineTo(radarPx.x + Math.cos(a) * rr, radarPx.y + Math.sin(a) * rr);
        ctx.stroke();
      }
    }

    if (!layout.isCompact && (layout.cols >= 40 || (hs <= 24 && hs % 6 === 0))) {
      const lx = radarPx.x + Math.cos(playerSide === 'p2' ? (Math.PI - lblAng) : lblAng) * rr;
      const ly = radarPx.y + Math.sin(lblAng) * rr;
      if (lx > bx + 18 && lx < bx + bw - 36 && ly > by + 18 && ly < by + bh - 18) {
        ctx.fillStyle = theme.textBright;
        ctx.font = '700 8px Orbitron, monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${hs * 2} NM`, lx + 4, ly - 2);
      }
    }
  }
  ctx.restore();

  // 2. Crisp 30-degree radial bearing spokes + true naval azimuth stamps (000..330)
  ctx.strokeStyle = theme.rayStroke;
  ctx.lineWidth = 0.85;
  for (let deg = 0; deg < 360; deg += 30) {
    const a = ((deg - 90) * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(radarPx.x, radarPx.y);
    ctx.lineTo(radarPx.x + Math.cos(a) * maxSweepR, radarPx.y + Math.sin(a) * maxSweepR);
    ctx.stroke();
    if (!layout.isCompact && theme.isLit) {
      const lblR = (layout.cols >= 40 ? 10 : 9) * layout.spacing + 14;
      const lx = radarPx.x + Math.cos(a) * lblR;
      const ly = radarPx.y + Math.sin(a) * lblR;
      if (lx > bx + 26 && lx < bx + bw - 26 && ly > by + 16 && ly < by + bh - 14) {
        ctx.fillStyle = `rgba(${theme.rgb}, 0.46)`;
        ctx.font = '700 7px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(deg).padStart(3, '0'), lx, ly);
      }
    }
  }

  // 3. Own-ship Heading Flasher (thin luminous forward line along own carrier bow heading)
  const headAng = playerSide === 'p2' ? Math.PI : 0;
  ctx.strokeStyle = `rgba(${theme.brightRgb}, ${theme.isLit ? 0.30 : 0.14})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(radarPx.x, radarPx.y);
  ctx.lineTo(radarPx.x + Math.cos(headAng) * maxSweepR, radarPx.y + Math.sin(headAng) * maxSweepR);
  ctx.stroke();

  // 4. Raw AN/SPS-67 Phosphor Radar Video Returns (Islands, Storm Squalls w/ FTC, & Molten STC Sea Clutter!)
  if (theme.isLit && !dyn.isEmcon) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rScale = Math.max(0.50, layout.hexSize / 24);
    const ftcOn = Boolean(settings.ftcOn);

    // 4a. Grainy raw phosphor land-mass video speckles painted on islands/atolls as beam passes!
    for (const isl of (map.islands || [])) {
      const iu = hexToUnitPos(isl.col, isl.row);
      const bNorm = computeTargetBearingNorm(iu.x - radarU.x, iu.y - radarU.y);
      const lag = (sweepNorm - bNorm + 1) % 1;
      const ageSec = lag / activeRps;
      const { flash, persist } = computePhosphorDecay(ageSec, 3.2 * dyn.persistScale);
      if (persist <= 0.04 && flash <= 0.04) continue;
      const ip = unitPosToPixel(iu.x, iu.y, layout);
      const seed = isl.col * 41 + isl.row * 97;
      const baseCount = layout.isCompact ? 6 : Math.round(14 * Math.min(1.5, 0.65 + dyn.clutterMult * 0.45));
      for (let k = 0; k < baseCount; k++) {
        const ang = seededSpsNoise(seed + k * 2.7) * TAU;
        const dist = (0.12 + 0.72 * seededSpsNoise(seed + k * 5.3)) * layout.hexSize;
        const sx = ip.x + Math.cos(ang) * dist;
        const sy = ip.y + Math.sin(ang) * dist;
        const sz = (1.6 + 2.4 * seededSpsNoise(seed + k * 9.1)) * rScale;
        const a = Math.min(0.92, (0.28 * persist + 0.56 * flash) * (0.65 + 0.35 * seededSpsNoise(seed + k)) * Math.min(1.35, 0.75 + dyn.clutterMult * 0.3));
        ctx.fillStyle = k % 4 === 0
          ? `rgba(${theme.coreRgb}, ${a.toFixed(3)})`
          : `rgba(${theme.rgb}, ${a.toFixed(3)})`;
        ctx.fillRect(sx - sz * 0.5, sy - sz * 0.5, sz * 1.4, sz);
      }
    }

    // 4b. Granular glowing storm-squall return banks (FTC filters out solid interior into leading edges!)
    if (!layout.isCompact) {
      for (const cld of (map.clouds || [])) {
        const cu = hexToUnitPos(cld.col, cld.row);
        const bNorm = computeTargetBearingNorm(cu.x - radarU.x, cu.y - radarU.y);
        const lag = (sweepNorm - bNorm + 1) % 1;
        const ageSec = lag / activeRps;
        const { flash, persist } = computePhosphorDecay(ageSec, 2.8 * dyn.persistScale);
        if (persist <= 0.05 && flash <= 0.05) continue;
        const cp = unitPosToPixel(cu.x, cu.y, layout);
        if (!ftcOn && theme.glowRgb) {
          const hazeR = layout.hexSize * 1.35;
          const sg = ctx.createRadialGradient(cp.x, cp.y, 1, cp.x, cp.y, hazeR);
          sg.addColorStop(0, `rgba(${theme.glowRgb}, ${(0.22 * (0.4 + 0.6 * persist)).toFixed(3)})`);
          sg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(cp.x, cp.y, hazeR, 0, TAU);
          ctx.fill();
        }
        const seed = cld.col * 73 + cld.row * 29;
        const drops = Math.round((ftcOn ? 6 : 16) * Math.max(0.65, dyn.clutterMult));
        for (let k = 0; k < drops; k++) {
          const ang = seededSpsNoise(seed + k * 4.3) * TAU;
          const radFrac = ftcOn ? (0.72 + 0.25 * seededSpsNoise(seed + k * 6.7)) : (0.10 + 0.88 * seededSpsNoise(seed + k * 6.7));
          const dist = radFrac * layout.hexSize * 1.1;
          const sx = cp.x + Math.cos(ang) * dist;
          const sy = cp.y + Math.sin(ang) * dist;
          const crackle = 0.45 + 0.55 * seededSpsNoise(seed + k * 11.3 + Math.floor(time * 24));
          const a = Math.min(0.68, (0.20 * persist + 0.34 * flash) * crackle * Math.max(0.7, dyn.clutterMult));
          ctx.fillStyle = (k % 5 === 0 && !ftcOn)
            ? `rgba(${theme.coreRgb}, ${a.toFixed(3)})`
            : `rgba(${theme.rgb}, ${a.toFixed(3)})`;
          ctx.fillRect(sx, sy, 2.2 * rScale, 1.8 * rScale);
        }
      }
    }

    // 4c. Authentic AN/SPS-67 molten close-range sea-clutter return bloom governed by STC gain!
    if (!layout.isCompact) {
      const seaRadius = (layout.cols >= 40 ? dyn.clutterRadiusHex * 1.65 : dyn.clutterRadiusHex) * layout.spacing;
      if (theme.glowRgb && dyn.clutterMult > 0.35) {
        const coreHaze = ctx.createRadialGradient(radarPx.x, radarPx.y, 2, radarPx.x, radarPx.y, seaRadius * 0.75);
        coreHaze.addColorStop(0, `rgba(${theme.glowRgb}, ${(0.34 * Math.min(1.2, dyn.clutterMult)).toFixed(3)})`);
        coreHaze.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = coreHaze;
        ctx.beginPath();
        ctx.arc(radarPx.x, radarPx.y, seaRadius * 0.75, 0, TAU);
        ctx.fill();
      }
      const seaCount = Math.round(dyn.clutterSpecks * 2.2);
      for (let k = 0; k < seaCount; k++) {
        const ang = seededSpsNoise(1986 + k * 3.9) * TAU;
        const distFrac = Math.pow(seededSpsNoise(4201 + k * 7.1), 1.65);
        const rr = (0.25 * layout.spacing) + distFrac * seaRadius;
        const bNorm = computeTargetBearingNorm(Math.cos(ang), Math.sin(ang));
        const lag = (sweepNorm - bNorm + 1) % 1;
        const ageSec = lag / activeRps;
        const { flash, persist } = computePhosphorDecay(ageSec, 2.1 * dyn.persistScale);
        if (persist <= 0.05 && flash <= 0.05) continue;
        const sx = radarPx.x + Math.cos(ang) * rr;
        const sy = radarPx.y + Math.sin(ang) * rr;
        const crackle = 0.4 + 0.6 * seededSpsNoise(9100 + k * 13.7 + Math.floor(time * 24));
        const a = Math.min(0.84, (0.22 * persist + 0.38 * flash) * crackle * dyn.clutterMult * Math.max(0.20, 1 - distFrac * 0.85));
        ctx.fillStyle = distFrac < 0.28 && k % 3 === 0
          ? `rgba(${theme.coreRgb}, ${a.toFixed(3)})`
          : `rgba(${theme.rgb}, ${a.toFixed(3)})`;
        ctx.fillRect(sx, sy, 2.2 * rScale, 1.7 * rScale);
      }
    }
    ctx.restore();
  }

  // 4d. EMCON Silent Mode: AN/SLQ-32 Passive ESM Electronic Intercept Bearing Strobes!
  if (dyn.isEmcon && state && Array.isArray(state.units)) {
    for (const u of state.units) {
      if (!u.alive || u.side === playerSide) continue;
      const up = hexToUnitPos(u.col, u.row);
      const tp = unitPosToPixel(up.x, up.y, layout);
      const isJam = u.sheet.aircraftId === 'ea6b' || (u.statuses && u.statuses.jammed > 0);
      drawPassiveEsmStrobe(ctx, {
        originX: radarPx.x,
        originY: radarPx.y,
        targetX: tp.x,
        targetY: tp.y,
        maxRadius: maxSweepR,
        time,
        seed: u.col * 13 + u.row * 7,
        isJammer: isJam
      });
    }
  } else if (state && Array.isArray(state.units)) {
    // Even in active search, an active hostile EA-6B jammer throws electronic jamming strobes across our bearing!
    for (const u of state.units) {
      if (!u.alive || u.side === playerSide) continue;
      if (u.sheet.aircraftId === 'ea6b' && state.units.some((f) => f.alive && f.side === playerSide && f.statuses && f.statuses.jammed > 0)) {
        const up = hexToUnitPos(u.col, u.row);
        const tp = unitPosToPixel(up.x, up.y, layout);
        drawPassiveEsmStrobe(ctx, {
          originX: radarPx.x,
          originY: radarPx.y,
          targetX: tp.x,
          targetY: tp.y,
          maxRadius: maxSweepR,
          time,
          seed: u.col * 17 + u.row * 11,
          isJammer: true
        });
      }
    }
  }

  // 5. Live Electronic Bearing Line (EBL) & Variable Range Marker (VRM) to hovered hex or locked hostile!
  let cursorTargetU = null;
  if (!layout.isCompact && ui && ui.mode !== 'replay') {
    if (ui.hoverHex) {
      cursorTargetU = hexToUnitPos(ui.hoverHex.col, ui.hoverHex.row);
    } else if (ui.selectedTargetUnitId && state && Array.isArray(state.units)) {
      const tgt = state.units.find((u) => u.id === ui.selectedTargetUnitId && u.alive);
      if (tgt) cursorTargetU = hexToUnitPos(tgt.col, tgt.row);
    }
  }
  let cursorBrgDeg = null;
  let cursorRngNm = null;
  if (cursorTargetU) {
    const tPx = unitPosToPixel(cursorTargetU.x, cursorTargetU.y, layout);
    const dxU = cursorTargetU.x - radarU.x;
    const dyU = cursorTargetU.y - radarU.y;
    const distU = Math.hypot(dxU, dyU);
    if (distU > 0.25) {
      const eblAng = Math.atan2(tPx.y - radarPx.y, tPx.x - radarPx.x);
      const vrmR = Math.hypot(tPx.x - radarPx.x, tPx.y - radarPx.y);
      cursorBrgDeg = radToCompassDeg(eblAng);
      cursorRngNm = (distU * PIT_BOSS_GRID.nmPerHex).toFixed(1);

      ctx.strokeStyle = `rgba(${theme.brightRgb}, ${theme.isLit ? 0.36 : 0.18})`;
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(radarPx.x, radarPx.y);
      ctx.lineTo(radarPx.x + Math.cos(eblAng) * maxSweepR, radarPx.y + Math.sin(eblAng) * maxSweepR);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${theme.brightRgb}, ${theme.isLit ? 0.26 : 0.14})`;
      ctx.lineWidth = 0.9;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(radarPx.x, radarPx.y, vrmR, eblAng - 0.18, eblAng + 0.18);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // 6. Luminous clockwise AN/SPS-67 CRT phosphor sweep arm + velvety conic persistence wedge (hidden in EMCON!)
  if (!dyn.isEmcon) {
    const tailSpan = theme.isLit ? dyn.tailSpanRad : 0.34;
    if (typeof ctx.createConicGradient === 'function') {
      const cg = ctx.createConicGradient(sweepAng - tailSpan, radarPx.x, radarPx.y);
      const spanFrac = Math.min(0.95, tailSpan / TAU);
      const peakA = theme.isLit ? 0.21 : 0.048;
      cg.addColorStop(0, `rgba(${theme.rgb}, 0)`);
      cg.addColorStop(spanFrac * 0.42, `rgba(${theme.rgb}, ${(peakA * 0.24).toFixed(4)})`);
      cg.addColorStop(spanFrac * 0.80, `rgba(${theme.rgb}, ${(peakA * 0.66).toFixed(4)})`);
      cg.addColorStop(spanFrac, `rgba(${theme.brightRgb}, ${peakA.toFixed(4)})`);
      cg.addColorStop(Math.min(1, spanFrac + 0.002), `rgba(${theme.rgb}, 0)`);
      cg.addColorStop(1, `rgba(${theme.rgb}, 0)`);
      ctx.fillStyle = cg;
      ctx.fillRect(bx, by, bw, bh);
    } else {
      const tailSteps = 4;
      for (let s = 0; s < tailSteps; s++) {
        const f0 = s / tailSteps;
        const f1 = (s + 1) / tailSteps;
        const a0 = sweepAng - f1 * tailSpan;
        const a1 = sweepAng - f0 * tailSpan;
        const decay = Math.pow(1 - f0, 2.0);
        const alpha = (theme.isLit ? 0.16 : 0.045) * decay;
        ctx.fillStyle = `rgba(${theme.rgb}, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        ctx.moveTo(radarPx.x, radarPx.y);
        ctx.arc(radarPx.x, radarPx.y, maxSweepR, a0, a1);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Hot leading electron-beam sweep trace line
    const beamGrad = ctx.createLinearGradient(
      radarPx.x,
      radarPx.y,
      radarPx.x + Math.cos(sweepAng) * maxSweepR,
      radarPx.y + Math.sin(sweepAng) * maxSweepR
    );
    beamGrad.addColorStop(0, `rgba(${theme.coreRgb}, ${theme.isLit ? 0.90 : 0.25})`);
    beamGrad.addColorStop(0.28, `rgba(${theme.rgb}, ${theme.isLit ? 0.70 : 0.18})`);
    beamGrad.addColorStop(1, `rgba(${theme.rgb}, 0.10)`);
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = theme.isLit ? (settings.emissionMode === '30rpm' ? 1.65 : 2.15) : 1.1;
    ctx.beginPath();
    ctx.moveTo(radarPx.x, radarPx.y);
    ctx.lineTo(radarPx.x + Math.cos(sweepAng) * maxSweepR, radarPx.y + Math.sin(sweepAng) * maxSweepR);
    ctx.stroke();
  }

  // 7. Authentic SPA-25G / AN/SPS-67 CRT Glass Corner Telemetry Columns (matching image.png!)
  if (!layout.isCompact) {
    ctx.font = '700 7.5px Orbitron, monospace';
    ctx.textBaseline = 'top';
    ctx.textAlign = 'left';
    ctx.fillStyle = dyn.isEmcon ? 'rgba(255, 138, 72, 0.92)' : theme.textBright;
    ctx.fillText(
      dyn.isEmcon ? 'AN/SLQ-32 // EMCON PASSIVE ESM' : 'AN/SPS-67(V)1 // RADAR VIDEO',
      bx + 9,
      by + 7
    );
    ctx.fillStyle = theme.textDim;
    ctx.fillText(`OWNSHIP: ${playerSide === 'p2' ? 'TASK FORCE RED' : 'CVN-65 ENTERPRISE'}`, bx + 9, by + 18);
    ctx.fillText(
      `ANT: ${dyn.rpmLabel}  •  DECAY: ${dyn.persistLabel}  •  STC: ${settings.clutterGain.toUpperCase()}`,
      bx + 9,
      by + 29
    );

    ctx.textAlign = 'right';
    const hostileCount = (state && Array.isArray(state.units))
      ? state.units.filter((u) => u.alive && u.side !== playerSide).length
      : 0;
    ctx.fillStyle = theme.textBright;
    ctx.fillText(
      cursorBrgDeg !== null
        ? `EBL ${String(cursorBrgDeg).padStart(3, '0')}°T  •  VRM ${cursorRngNm} NM`
        : `EBL ${String(radToCompassDeg(sweepAng)).padStart(3, '0')}°T  •  SCALE 2.0 NM`,
      bx + bw - 9,
      by + 7
    );
    ctx.fillStyle = theme.textDim;
    ctx.fillText(`TRACKS: ${hostileCount} HOSTILE  •  SYM: ${settings.symbologyMode.toUpperCase()}`, bx + bw - 9, by + 18);
    ctx.fillText(`NTDS LINK 11  •  ${(map.title || '86-A').toUpperCase()}`, bx + bw - 9, by + 29);
  }

  // Subtle CRT glass inner shadow vignette + hairline cathode-ray raster texture
  const tubeVig = ctx.createRadialGradient(
    bx + bw * 0.5,
    by + bh * 0.5,
    Math.min(bw, bh) * 0.42,
    bx + bw * 0.5,
    by + bh * 0.5,
    Math.max(bw, bh) * 0.72
  );
  tubeVig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  tubeVig.addColorStop(1, 'rgba(0, 0, 0, 0.50)');
  ctx.fillStyle = tubeVig;
  ctx.fillRect(bx, by, bw, bh);

  if (!layout.isCompact && theme.isLit) {
    ctx.fillStyle = `rgba(${theme.rgb}, 0.025)`;
    for (let y = Math.floor(by); y < by + bh; y += 4) {
      ctx.fillRect(bx, y, bw, 1);
    }
  }

  ctx.restore(); // end bezel clip

  // Matte steel Navy console bezel frame with subtle backlit red-orange corner lamps (image.png / plot_board.png!)
  ctx.strokeStyle = theme.bezelBorder;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(bx, by, bw, bh);

  if (!layout.isCompact) {
    const corners = [
      [bx + 4, by - 8],
      [bx + bw - 10, by - 8]
    ];
    ctx.fillStyle = dyn.isEmcon ? '#ff941a' : '#ff4b1f';
    for (const [cx, cy] of corners) {
      ctx.fillRect(cx, cy, 5, 3);
    }

    ctx.fillStyle = 'rgba(255, 134, 72, 0.80)';
    ctx.font = '700 8.5px Orbitron, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(`SPA-25G CONSOLE  •  ${map.title || 'CIC CHART 86-A'}`, bx + 14, by - 5);
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.textDim;
    ctx.fillText(`${theme.label}  •  1 HEX = 2.0 NM`, bx + bw - 14, by - 5);
  }
  ctx.restore();
}

/**
 * Steps and draws real AN/SPS-67 P39 / Amber CRT phosphor radar returns,
 * multi-sweep historical breadcrumb pips, and MIL-STD-2525 / NTDS Link 11
 * track symbology whenever the clockwise CIC sweep beam crosses contacts.
 */
function stepAndDrawCicPhosphorReturns(ctx, layout, state, ui, poseByUnit, time, sweepInfo) {
  const st = ui && ui.cicPhosphorState;
  const settings = getResolvedRadarSettings(ui);
  const dyn = resolveSps67Dynamics(settings);
  const theme = resolveCicRadarTheme(ui);
  if (!st || (!theme.isLit && settings.symbologyMode !== 'raw')) return;

  const playerSide = (ui && ui.playerSide) || 'p1';
  const radarU = getPlayerRadarOriginUnit(state.map, playerSide);
  const radarPx = unitPosToPixel(radarU.x, radarU.y, layout);

  const currSweepNorm = sweepInfo ? sweepInfo.currSweepNorm : st.currSweepNorm;
  const lastSweepNorm = sweepInfo ? sweepInfo.lastSweepNorm : st.lastSweepNorm;
  const deltaTurns = sweepInfo ? sweepInfo.deltaTurns : st.lastDeltaTurns;
  const dt = sweepInfo ? sweepInfo.dt : st.lastDt;
  const isFirst = sweepInfo ? sweepInfo.isFirst : st.isFirstFrame;
  const activeRps = dyn.rps || FLIR_RADAR_SWEEP_RPS;

  // 1. Age & prune expired phosphor returns
  for (let i = st.returns.length - 1; i >= 0; i--) {
    st.returns[i].age += dt;
    if (st.returns[i].age >= st.returns[i].maxAge) {
      st.returns.splice(i, 1);
    }
  }

  const evalContact = (key, ux, uy, { rcs, isHostile, isPainted, facingRad, maxAge }) => {
    if (dyn.isEmcon) return; // EMCON silent: no new active radar paints!
    const dx = ux - radarU.x;
    const dy = uy - radarU.y;
    const bearingNorm = computeTargetBearingNorm(dx, dy);
    let initialAge = -1;
    if (isFirst) {
      const lag = (currSweepNorm - bearingNorm + 1) % 1;
      if (lag <= 0.85) initialAge = lag / activeRps;
    } else {
      const lag = didRadarSweepCross(lastSweepNorm, currSweepNorm, bearingNorm, deltaTurns);
      if (lag >= 0) initialAge = lag / activeRps;
    }
    const scaledMaxAge = maxAge * dyn.persistScale;
    if (initialAge < 0 || initialAge >= scaledMaxAge) return;

    const minCooldown = settings.emissionMode === '30rpm' ? 0.30 : 0.55;
    const prev = st.lastPaintByKey.get(key);
    if (prev && (time - prev.time) < minCooldown) return;

    // Maintain up to 4 historical breadcrumb sweep positions per moving contact!
    let trail = st.historyByKey.get(key) || [];
    if (prev && Math.hypot(ux - prev.ux, uy - prev.uy) >= 0.22) {
      trail = [{ ux: prev.ux, uy: prev.uy }, ...trail].slice(0, 4);
      st.historyByKey.set(key, trail);
    }
    st.lastPaintByKey.set(key, { ux, uy, time });

    st.returns.push({
      key,
      ux,
      uy,
      trail,
      rcs,
      isHostile,
      isPainted,
      facingRad: Number.isFinite(facingRad) ? facingRad : 0,
      age: initialAge,
      maxAge: scaledMaxAge
    });
    if (st.returns.length > 72) st.returns.shift();
  };

  // Evaluate all alive aircraft (skipping hostile aircraft hidden inside Fog of War!)
  for (const u of state.units) {
    const pose = poseByUnit.get(u.id);
    if (!pose || !pose.alive) continue;
    const isHostile = u.side !== playerSide;
    if (isHostile && ui.mode !== 'replay') {
      const vis = getContactVisibility(state, u, playerSide, settings);
      if (!vis.detected) continue;
    }
    const up = pixelToUnitPos(pose.x, pose.y, layout);
    const isHeavy = u.sheet.aircraftId === 'ac130' || u.sheet.aircraftId === 'a6' || u.sheet.aircraftId === 'e2c' || (u.sheet.rcs && u.sheet.rcs >= 1.4);
    evalContact(`u:${u.id}`, up.x, up.y, {
      rcs: isHeavy ? 'heavy' : 'fighter',
      isHostile,
      isPainted: Boolean(u.statuses && u.statuses.painted > 0),
      facingRad: pose.facingRad,
      maxAge: isHostile ? 3.45 : 1.75
    });
  }

  // Evaluate all hostile naval vessels (Carrier Flagship + Cruiser + Frigate) as high-RCS surface returns!
  const allShips = Array.isArray(state.map.ships) ? state.map.ships : (state.map.carriers || []);
  for (const ship of allShips) {
    if (ship.side === playerSide) continue;
    const cu = hexToUnitPos(ship.col, ship.row);
    const isCar = (ship.shipClass || 'carrier') === 'carrier';
    evalContact(`ship:${ship.id || `${ship.col},${ship.row}`}`, cu.x, cu.y, {
      rcs: isCar ? 'carrier' : 'heavy',
      isHostile: true,
      isPainted: false,
      facingRad: Number.isFinite(ship.facing) ? facingToRad(ship.facing) : (ship.side === 'p2' ? Math.PI : 0),
      maxAge: isCar ? 3.65 : 3.25
    });
  }

  // 2. Render luminous P39 / Amber CRT phosphor returns with additive blending!
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const rScale = Math.max(0.45, layout.hexSize / 28);

  for (const ret of st.returns) {
    const { flash, persist } = computePhosphorDecay(ret.age, ret.maxAge);
    if (persist <= 0.01 && flash <= 0.01) continue;

    const pt = unitPosToPixel(ret.ux, ret.uy, layout);
    const dx = pt.x - radarPx.x;
    const dy = pt.y - radarPx.y;
    const rangePx = Math.hypot(dx, dy);
    const bearingRad = Math.atan2(dy, dx);

    // Authentic multi-sweep decaying phosphor history breadcrumbs (up to 4 prior blips!)
    if (ret.trail && ret.trail.length > 0 && ret.isHostile && persist > 0.12) {
      for (let ti = 0; ti < ret.trail.length; ti++) {
        const bp = unitPosToPixel(ret.trail[ti].ux, ret.trail[ti].uy, layout);
        const fade = persist * Math.pow(0.62, ti + 1);
        if (fade <= 0.03) continue;
        ctx.fillStyle = `rgba(${theme.rgb}, ${(fade * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, Math.max(1.8, (4.2 - ti * 0.6) * rScale), 0, TAU);
        ctx.fill();
      }
    }

    // Soft CRT phosphor radial glass bloom
    const baseR = (ret.rcs === 'carrier' ? 28 : (ret.rcs === 'heavy' ? 21 : 17)) * rScale;
    const bloomR = baseR * (ret.isHostile ? (1.60 + flash * 0.95) : (1.08 + flash * 0.55));
    const g = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, bloomR);
    const boost = ret.isHostile ? (ret.isPainted ? 1.18 : 1.05) : 0.42;
    const cCore = Math.min(0.80, (0.30 * persist + 0.50 * flash) * boost);
    const cMid = Math.min(0.60, (0.25 * persist + 0.30 * flash) * boost);
    g.addColorStop(0, ret.isHostile ? `rgba(${theme.coreRgb}, ${cCore.toFixed(3)})` : `rgba(186, 230, 253, ${cCore.toFixed(3)})`);
    g.addColorStop(0.36, ret.isHostile ? `rgba(${theme.rgb}, ${cMid.toFixed(3)})` : `rgba(56, 189, 248, ${cMid.toFixed(3)})`);
    g.addColorStop(1, `rgba(${theme.rgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, bloomR, 0, TAU);
    ctx.fill();

    // Authentic curved PPI beamwidth echo arc concentric with own-ship AN/SPS-67 origin!
    if (ret.isHostile && rangePx >= 24) {
      const pulseSharp = settings.emissionMode === '30rpm' ? 0.82 : 1.0;
      const arcLen = (ret.rcs === 'carrier' ? 42 : (ret.rcs === 'heavy' ? 30 : 25)) * rScale * pulseSharp;
      const halfArc = Math.min(0.28, Math.max(0.036, (arcLen * 0.5) / rangePx));
      const a0 = bearingRad - halfArc;
      const a1 = bearingRad + halfArc;
      const thick = (ret.rcs === 'carrier' ? 5.4 : 4.2) * rScale * pulseSharp * (1 + flash * 0.35);
      const bodyA = Math.min(0.94, (0.68 * persist + 0.36 * flash) * boost);
      const coreA = Math.min(0.98, (0.44 * persist + 0.56 * flash) * boost);

      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(${theme.rgb}, ${bodyA.toFixed(3)})`;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.arc(radarPx.x, radarPx.y, rangePx, a0, a1);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${theme.coreRgb}, ${coreA.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, thick * 0.38);
      ctx.beginPath();
      ctx.arc(radarPx.x, radarPx.y, rangePx, a0 + halfArc * 0.16, a1 - halfArc * 0.16);
      ctx.stroke();

      // Carrier high-RCS dual range-harmonic echo
      if (ret.rcs === 'carrier') {
        ctx.strokeStyle = `rgba(${theme.rgb}, ${(0.34 * persist + 0.22 * flash).toFixed(3)})`;
        ctx.lineWidth = 1.6 * rScale;
        ctx.beginPath();
        ctx.arc(radarPx.x, radarPx.y, rangePx + 6 * rScale, a0 + halfArc * 0.12, a1 - halfArc * 0.12);
        ctx.stroke();
      }
    }

    // Electron-beam ignition ping ripple during first 320ms!
    if (ret.age < 0.32) {
      const u = ret.age / 0.32;
      const inv = 1 - u;
      const ringR = baseR * 0.45 + u * (baseR * 1.45);
      ctx.strokeStyle = ret.isHostile
        ? `rgba(${theme.brightRgb}, ${(inv * inv * 0.78).toFixed(3)})`
        : `rgba(186, 230, 253, ${(inv * inv * 0.48).toFixed(3)})`;
      ctx.lineWidth = (0.8 + inv * 1.6) * rScale;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ringR, 0, TAU);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawHexTerrainAndGrid(ctx, layout, map, napalmHexes, time, ui) {
  const settings = getResolvedRadarSettings(ui);
  const symMode = settings.symbologyMode || 'hybrid';
  const playerSide = (ui && ui.playerSide) || 'p1';
  const theme = resolveCicRadarTheme(ui);
  const islandSet = new Set((map.islands || []).map((h) => hexKey(h.col, h.row)));
  const cloudSet = new Set((map.clouds || []).map((h) => hexKey(h.col, h.row)));
  const allShips = Array.isArray(map.ships) ? map.ships : (map.carriers || []);
  const shipByKey = new Map(allShips.map((s) => [hexKey(s.col, s.row), s]));
  const napalmByKey = new Map((napalmHexes || []).map((n) => [hexKey(n.col, n.row), n]));

  const r = layout.hexSize;

  for (let row = 0; row < layout.rows; row++) {
    for (let col = 0; col < layout.cols; col++) {
      const p = hexToPixel(col, row, r, layout.originX, layout.originY);
      const k = hexKey(col, row);
      const isIsland = islandSet.has(k);
      const isCloud = cloudSet.has(k);
      const ship = shipByKey.get(k);
      const napalm = napalmByKey.get(k);

      traceHexPath(ctx, p.x, p.y, r - 0.65);

      if (isIsland) {
        ctx.fillStyle = map.theme === 'hormuz' ? 'rgba(120, 74, 42, 0.48)' : theme.islandFill;
        ctx.fill();
        ctx.strokeStyle = map.theme === 'hormuz' ? 'rgba(245, 158, 11, 0.48)' : theme.islandStroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // Inner topographic contour ring
        traceHexPath(ctx, p.x, p.y, r * 0.56);
        ctx.strokeStyle = map.theme === 'hormuz' ? 'rgba(251, 191, 36, 0.35)' : `rgba(${theme.brightRgb}, 0.28)`;
        ctx.lineWidth = 0.85;
        ctx.stroke();

        if (r >= 15.5) {
          ctx.fillStyle = theme.textBright;
          ctx.font = `700 ${Math.max(6, Math.round(r * 0.27))}px Orbitron, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(r >= 20 ? 'DECK +1' : 'SHOAL', p.x, p.y);
        }
      } else {
        const showShipTint = ship && symMode !== 'ntds' && !(symMode === 'raw' && ship.side !== playerSide);
        if (showShipTint) {
          ctx.fillStyle = ship.side === 'p1' ? 'rgba(14, 116, 144, 0.22)' : 'rgba(159, 18, 57, 0.22)';
          ctx.fill();
        } else if (theme.hexAlpha > 0) {
          ctx.fillStyle = theme.hexFill;
          ctx.fill();
        }
        if (theme.hexAlpha > 0) {
          ctx.strokeStyle = theme.hexStroke;
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }

      if (ship && symMode !== 'ntds' && !(symMode === 'raw' && ship.side !== playerSide)) {
        const isCar = (ship.shipClass || 'carrier') === 'carrier';
        const shipImg = getCachedSprite(isCar ? 'assets/sprite_carrier.png' : 'assets/sprite_escort.png');
        const headingRad = Number.isFinite(ship.facing) ? facingToRad(ship.facing) : (ship.side === 'p1' ? 0 : Math.PI);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(headingRad + Math.PI * 0.5);
        ctx.globalAlpha = isCar ? 0.68 : 0.72;
        if (shipImg) {
          const cw = r * (isCar ? 0.92 : (ship.shipClass === 'cruiser' ? 0.68 : 0.56));
          const ch = r * (isCar ? 1.56 : (ship.shipClass === 'cruiser' ? 1.32 : 1.12));
          ctx.drawImage(shipImg, -cw * 0.5, -ch * 0.5, cw, ch);
        } else {
          ctx.fillStyle = ship.side === 'p1' ? '#38bdf8' : '#fb7185';
          const w = r * (isCar ? 0.40 : 0.28);
          const h = r * (isCar ? 0.92 : 0.72);
          ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
        }
        ctx.restore();
      }

      if (isCloud && !theme.isLit) {
        ctx.save();
        const drift = Math.sin(time * 0.9 + col + row) * 2.0;
        const cg = ctx.createRadialGradient(p.x + drift, p.y, 1.5, p.x + drift, p.y, r * 0.85);
        cg.addColorStop(0, 'rgba(224, 242, 254, 0.25)');
        cg.addColorStop(0.65, 'rgba(148, 163, 184, 0.13)');
        cg.addColorStop(1, 'rgba(148, 163, 184, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(p.x + drift, p.y, r * 0.85, 0, Math.PI * 2);
        ctx.fill();

        if (r >= 19) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.58)';
          ctx.font = `700 ${Math.max(6.5, Math.round(r * 0.24))}px Orbitron, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('ANG20 +1', p.x, p.y + r * 0.35);
        }
        ctx.restore();
      }

      if (napalm) {
        const pulse = 0.65 + 0.35 * Math.sin(time * 7 + col * 1.7 + row);
        traceHexPath(ctx, p.x, p.y, r * 0.86);
        ctx.fillStyle = `rgba(249, 115, 22, ${(0.24 * pulse).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(251, 191, 36, ${(0.68 * pulse).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = `900 ${Math.max(6.5, Math.round(r * 0.26))}px Orbitron, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🔥 ${napalm.turnsLeft}T`, p.x, p.y);
      }

      // Faint CIC hex coordinate micro-label when zoomed in
      if ((col + row) % 3 === 0 && !isIsland && !ship && !napalm && r >= 22) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.19)';
        ctx.font = '600 7px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${String(col).padStart(2, '0')}${String(row).padStart(2, '0')}`, p.x, p.y + r * 0.78);
      }
    }
  }
}

function drawPlacementZoneOverlay(ctx, layout, state, ui, time) {
  if (!ui || ui.mode !== 'placement') return;
  const playerSide = ui.playerSide || 'p1';
  const zone = getDeploymentZoneBounds(state.map, playerSide);
  const r = layout.hexSize;
  const islandSet = new Set((state.map.islands || []).map((h) => hexKey(h.col, h.row)));
  const selPiece = ui.selectedPlacementPiece || null;
  const isShipSelected = Boolean(selPiece && selPiece.kind === 'ship');
  const pulse = 0.65 + 0.35 * Math.sin(time * 4.2);

  ctx.save();
  for (let row = zone.minRow; row <= zone.maxRow; row++) {
    for (let col = zone.minCol; col <= zone.maxCol; col++) {
      const p = hexToPixel(col, row, r, layout.originX, layout.originY);
      const isIsland = islandSet.has(hexKey(col, row));
      traceHexPath(ctx, p.x, p.y, r - 0.9);
      if (isShipSelected && isIsland) {
        ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.55)';
        ctx.lineWidth = 1.0;
        ctx.stroke();
      } else {
        ctx.fillStyle = `rgba(54, 255, 112, ${(0.048 + 0.018 * pulse).toFixed(4)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.18 + 0.06 * pulse).toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }
  }

  // Glowing dashed deployment frontier boundary line
  const borderCol = playerSide === 'p2' ? zone.minCol - 0.25 : zone.maxCol + 0.75;
  const topPx = unitPosToPixel(borderCol, -0.45, layout);
  const botPx = unitPosToPixel(borderCol, layout.rows * (SQRT3 * 0.5) + 0.1, layout);
  ctx.strokeStyle = `rgba(54, 255, 112, ${(0.62 + 0.25 * pulse).toFixed(3)})`;
  ctx.lineWidth = 2.0;
  ctx.setLineDash([8, 5]);
  ctx.beginPath();
  ctx.moveTo(topPx.x, topPx.y);
  ctx.lineTo(botPx.x, botPx.y);
  ctx.stroke();
  ctx.setLineDash([]);

  // Hover drop preview inside deployment zone
  if (ui.hoverHex && selPiece) {
    const hc = ui.hoverHex.col;
    const hr = ui.hoverHex.row;
    const inZone = hc >= zone.minCol && hc <= zone.maxCol && hr >= zone.minRow && hr <= zone.maxRow;
    const blocked = !inZone || (isShipSelected && islandSet.has(hexKey(hc, hr)));
    const hp = hexToPixel(hc, hr, r, layout.originX, layout.originY);
    traceHexPath(ctx, hp.x, hp.y, r * 0.92);
    ctx.fillStyle = blocked ? 'rgba(239, 68, 68, 0.24)' : 'rgba(54, 255, 112, 0.22)';
    ctx.fill();
    ctx.strokeStyle = blocked ? '#f87171' : '#54ff88';
    ctx.lineWidth = 2.0;
    ctx.stroke();
  }

  // Highlight selected Ship with a crisp glowing beacon ring during placement
  if (isShipSelected && Array.isArray(state.map.ships)) {
    const sh = state.map.ships.find((s) => s.id === selPiece.id);
    if (sh) {
      const sp = hexToPixel(sh.col, sh.row, r, layout.originX, layout.originY);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, r * 0.92, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = `rgba(253, 224, 71, ${(0.38 * pulse).toFixed(3)})`;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, r * 1.12, 0, TAU);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Draws the 6 directional hex-edge synergy coupler bars around a hex center (cx, cy),
 * aligned 1-to-1 with `facing` (0=E..5=NE) so Edge 0 = NOSE faces the aircraft nose.
 */
function drawColoredHexEdges(ctx, cx, cy, r, hexEdges, facing, {
  alpha = 0.94,
  lineWidth = 2.6,
  inset = 0.89,
  highlightDirs = null,
  pulse = 1
} = {}) {
  if (!isValidHexEdgesArray(hexEdges)) return;
  const rad = r * inset;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = ((60 * i - 30) * Math.PI) / 180;
    pts.push({ x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad });
  }

  ctx.save();
  ctx.lineCap = 'round';
  for (let worldDir = 0; worldDir < 6; worldDir++) {
    const colId = getWorldEdgeColor(hexEdges, facing, worldDir);
    const meta = HEX_EDGE_TYPES[colId] || HEX_EDGE_TYPES.dead;
    const isDead = colId === 'dead';
    const isHi = Boolean(highlightDirs && highlightDirs.has(worldDir));

    const v0 = pts[worldDir];
    const v1 = pts[(worldDir + 1) % 6];
    // Inset endpoints along each edge so the 6 directional bars read distinctly
    const x0 = v0.x + (v1.x - v0.x) * 0.13;
    const y0 = v0.y + (v1.y - v0.y) * 0.13;
    const x1 = v0.x + (v1.x - v0.x) * 0.87;
    const y1 = v0.y + (v1.y - v0.y) * 0.87;

    if (isDead) {
      ctx.strokeStyle = `rgba(100, 116, 139, ${(alpha * 0.34).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.1, lineWidth * 0.45);
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      continue;
    }

    // Soft phosphor halo under active colored edge
    ctx.strokeStyle = `rgba(${meta.rgb}, ${(alpha * (isHi ? 0.56 : 0.30) * pulse).toFixed(3)})`;
    ctx.lineWidth = lineWidth * (isHi ? 2.8 : 2.1);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();

    // Crisp illuminated colored edge bar
    ctx.strokeStyle = meta.color;
    ctx.globalAlpha = Math.min(1, alpha * (isHi ? 1.0 : 0.92));
    ctx.lineWidth = isHi ? lineWidth * 1.25 : lineWidth;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

/**
 * Draws a glowing formation energy bridge across two matched touching aircraft hexes.
 */
function drawFormationLinkConduit(ctx, xA, yA, xB, yB, colorId, r, time, { isPreview = false } = {}) {
  const meta = HEX_EDGE_TYPES[colorId] || HEX_EDGE_TYPES.cyan;
  const pulse = 0.78 + 0.22 * Math.sin(time * (isPreview ? 9.5 : 4.5));
  const mx = (xA + xB) * 0.5;
  const my = (yA + yB) * 0.5;

  ctx.save();
  ctx.lineCap = 'round';
  if (isPreview) ctx.setLineDash([5, 4]);

  // Outer phosphor bloom
  ctx.strokeStyle = `rgba(${meta.rgb}, ${((isPreview ? 0.46 : 0.36) * pulse).toFixed(3)})`;
  ctx.lineWidth = Math.max(4.5, r * 0.25);
  ctx.beginPath();
  ctx.moveTo(xA, yA);
  ctx.lineTo(xB, yB);
  ctx.stroke();

  // Inner bright conduit core
  ctx.strokeStyle = meta.color;
  ctx.globalAlpha = isPreview ? 0.95 : 0.88;
  ctx.lineWidth = Math.max(1.8, r * (isPreview ? 0.11 : 0.085));
  ctx.beginPath();
  ctx.moveTo(xA, yA);
  ctx.lineTo(xB, yB);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Glowing coupler diamond right at the shared hex edge midpoint
  const dR = Math.max(3.2, r * (isPreview ? 0.20 : 0.16)) * (0.92 + 0.12 * pulse);
  ctx.fillStyle = '#040b08';
  ctx.strokeStyle = meta.color;
  ctx.lineWidth = Math.max(1.4, r * 0.065);
  ctx.beginPath();
  ctx.moveTo(mx, my - dR);
  ctx.lineTo(mx + dR, my);
  ctx.lineTo(mx, my + dR);
  ctx.lineTo(mx - dR, my);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isPreview && r >= 14) {
    ctx.font = `900 ${Math.max(7, Math.round(r * 0.26))}px Orbitron, monospace`;
    ctx.fillStyle = meta.color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText(`⚡ ${meta.shortLabel}`, mx, my - dR - 3);
  }
  ctx.restore();
}

/**
 * Renders always-on Formation Link conduits between joined friendly aircraft,
 * plus contextual 6-edge colored Hex Key rings ONLY on the selected aircraft
 * and nearby friendly snap candidates (preserving crisp P39 AN/SPS-67 clarity).
 */
function drawFormationLinksAndEdges(ctx, layout, state, ui, poseByUnit, time, selUnitId) {
  const settings = getResolvedRadarSettings(ui);
  const playerSide = (ui && ui.playerSide) || 'p1';
  const fowActive = Boolean(state.fogOfWarEnabled && settings.fogOfWar !== false && ui.mode !== 'replay');
  const visibleUnits = fowActive
    ? state.units.filter((u) => u.side === playerSide || getContactVisibility(state, u, playerSide, settings).identified)
    : state.units;
  const formations = computeSideFormations(visibleUnits);
  const r = layout.hexSize;
  const pulse = 0.82 + 0.18 * Math.sin(time * 5.2);

  // 1. Always render glowing Formation Link conduits between actively joined friendly aircraft
  for (const link of formations.links) {
    const pA = poseByUnit.get(link.aId);
    const pB = poseByUnit.get(link.bId);
    if (!pA || !pB || !pA.alive || !pB.alive) continue;
    drawFormationLinkConduit(ctx, pA.x, pA.y, pB.x, pB.y, link.color, r, time, { isPreview: false });
  }

  // 2. Contextual 6-edge colored rings ONLY in Placement or Combat Plot mode (never cluttering replay)
  if (!selUnitId || ui.mode === 'replay') return formations;
  const selUnit = (state.units || []).find((u) => u.id === selUnitId && u.alive);
  if (!selUnit || !selUnit.sheet || !isValidHexEdgesArray(selUnit.sheet.hexEdges)) return formations;

  const selPose = poseByUnit.get(selUnit.id);
  const edgeWidth = Math.max(2.0, r * 0.115);

  // Highlight active linked dirs on selected jet
  const selBonus = formations.byUnitId.get(selUnit.id);
  const selLinkedDirs = new Set((selBonus && selBonus.links ? selBonus.links : []).map((l) => l.worldDir));

  // Draw colored 6-edge ring on selected jet at its live hex
  if (selPose && selPose.alive) {
    drawColoredHexEdges(ctx, selPose.x, selPose.y, r, selUnit.sheet.hexEdges, selUnit.facing, {
      alpha: 0.96,
      lineWidth: edgeWidth,
      inset: 0.91,
      highlightDirs: selLinkedDirs,
      pulse
    });
  }

  // Draw colored 6-edge rings on nearby friendly snap candidates (same side & altitude)
  const hoverRef = ui.hoverHex || null;
  for (const other of state.units) {
    if (!other.alive || other.id === selUnit.id || other.side !== selUnit.side) continue;
    if (other.altitude !== selUnit.altitude) continue;
    if (!other.sheet || !isValidHexEdgesArray(other.sheet.hexEdges)) continue;
    const distFromSel = unitDistanceBetweenHexes(selUnit, other);
    const distFromHover = hoverRef ? unitDistanceBetweenHexes(hoverRef, other) : 99;
    if (distFromSel > 4.6 && distFromHover > 2.6) continue;
    const oPose = poseByUnit.get(other.id);
    if (!oPose || !oPose.alive) continue;
    const oBonus = formations.byUnitId.get(other.id);
    const oLinkedDirs = new Set((oBonus && oBonus.links ? oBonus.links : []).map((l) => l.worldDir));
    drawColoredHexEdges(ctx, oPose.x, oPose.y, r, other.sheet.hexEdges, other.facing, {
      alpha: distFromSel <= 1.6 || distFromHover <= 1.6 ? 0.88 : 0.62,
      lineWidth: edgeWidth * 0.86,
      inset: 0.88,
      highlightDirs: oLinkedDirs,
      pulse
    });
  }

  // 3. Live Edge-Snap Preview when hovering a candidate hex in Placement Mode OR plotting a move!
  let candCol = null;
  let candRow = null;
  let candFacing = selUnit.facing;
  let candAlt = selUnit.altitude;

  if (ui.mode === 'placement' && ui.hoverHex) {
    const zone = getDeploymentZoneBounds(state.map, selUnit.side);
    if (
      ui.hoverHex.col >= zone.minCol &&
      ui.hoverHex.col <= zone.maxCol &&
      ui.hoverHex.row >= zone.minRow &&
      ui.hoverHex.row <= zone.maxRow &&
      (ui.hoverHex.col !== selUnit.col || ui.hoverHex.row !== selUnit.row)
    ) {
      candCol = ui.hoverHex.col;
      candRow = ui.hoverHex.row;
    }
  } else if (ui.mode === 'plot' && ui.draftOrders && ui.draftOrders[selUnit.id]) {
    const ord = ui.draftOrders[selUnit.id];
    if (Number.isInteger(ord.destCol) && Number.isInteger(ord.destRow)) {
      candCol = ord.destCol;
      candRow = ord.destRow;
      candFacing = ord.destFacing !== undefined ? ord.destFacing : selUnit.facing;
      candAlt = ord.altitude !== undefined ? ord.altitude : selUnit.altitude;
    }
  }

  if (candCol !== null && candRow !== null) {
    const candPx = hexToPixel(candCol, candRow, r, layout.originX, layout.originY);
    const snapMatches = previewCandidateFormationLinks(selUnit, candCol, candRow, candFacing, candAlt, state.units);
    const snapDirs = new Set(snapMatches.map((m) => m.worldDir));

    // Ghosted 6-edge ring at candidate placement/destination hex
    drawColoredHexEdges(ctx, candPx.x, candPx.y, r, selUnit.sheet.hexEdges, candFacing, {
      alpha: snapMatches.length > 0 ? 0.92 : 0.56,
      lineWidth: edgeWidth * 0.92,
      inset: 0.88,
      highlightDirs: snapDirs,
      pulse
    });

    for (const m of snapMatches) {
      const pPartner = poseByUnit.get(m.partner.id);
      if (!pPartner || !pPartner.alive) continue;
      drawFormationLinkConduit(ctx, candPx.x, candPx.y, pPartner.x, pPartner.y, m.color, r, time, { isPreview: true });
    }
  }

  return formations;
}

/**
 * Draws crisp compact CIC Formation Shape pills (PAIR / VIC / ECHELON / DIAMOND)
 * floating cleanly above actively linked aircraft packs.
 */
function drawFormationPackBadges(ctx, layout, formations, poseByUnit) {
  if (!formations || !Array.isArray(formations.packs) || formations.packs.length === 0 || layout.isCompact) return;
  const r = layout.hexSize;
  if (r < 11) return;

  ctx.save();
  for (const pack of formations.packs) {
    if (!pack.shape || pack.members.length < 2) continue;
    let sumX = 0;
    let minY = Infinity;
    let count = 0;
    for (const m of pack.members) {
      const p = poseByUnit.get(m.id);
      if (!p || !p.alive) continue;
      sumX += p.x;
      if (p.y < minY) minY = p.y;
      count += 1;
    }
    if (count < 2) continue;
    const cx = sumX / count;
    const cy = minY - r * 1.18;
    const isBlue = pack.side === 'p1';
    const label = `⬡ ${pack.shape.shortLabel} ×${count}`;

    ctx.font = `900 ${Math.max(7.5, Math.round(r * 0.28))}px Orbitron, monospace`;
    const bw = ctx.measureText(label).width + 12;
    const bh = Math.max(14, Math.round(r * 0.48));

    ctx.fillStyle = isBlue ? 'rgba(3, 20, 12, 0.92)' : 'rgba(32, 8, 12, 0.92)';
    ctx.strokeStyle = isBlue ? '#54ff88' : '#fb7185';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isBlue ? '#b4ffc8' : '#fecdd3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, cy + 0.5);
  }
  ctx.restore();
}

function drawFlightEnvelopeAndPaths(ctx, layout, state, ui, time) {
  const r = layout.hexSize;

  // 1. Highlight reachable destination hexes for currently selected unit
  if (ui.selectedEnvelope && ui.mode !== 'replay') {
    const pulse = 0.72 + 0.28 * Math.sin(time * 5.0);
    for (const [hKey, list] of ui.selectedEnvelope.byHex.entries()) {
      const dest = list[0];
      const p = hexToPixel(dest.col, dest.row, r, layout.originX, layout.originY);
      const isHover = ui.hoverHex && ui.hoverHex.col === dest.col && ui.hoverHex.row === dest.row;
      traceHexPath(ctx, p.x, p.y, r - 2.2);
      ctx.fillStyle = isHover
        ? 'rgba(52, 211, 153, 0.34)'
        : `rgba(56, 189, 248, ${(0.12 * pulse).toFixed(3)})`;
      ctx.fill();
      ctx.strokeStyle = isHover
        ? 'rgba(110, 231, 183, 0.92)'
        : 'rgba(56, 189, 248, 0.42)';
      ctx.lineWidth = isHover ? 2.1 : 1.1;
      ctx.stroke();
    }
  }

  // 2. Draw committed / drafted flight paths for player's units
  if (ui.draftOrders && ui.mode !== 'replay') {
    for (const unit of state.units) {
      if (!unit.alive || unit.side !== ui.playerSide) continue;
      const ord = ui.draftOrders[unit.id];
      if (!ord || !Array.isArray(ord.path) || ord.path.length < 2) continue;

      const isSel = unit.id === ui.selectedUnitId;
      ctx.save();
      ctx.strokeStyle = ord.useAfterburner
        ? (isSel ? 'rgba(251, 191, 36, 0.95)' : 'rgba(251, 191, 36, 0.55)')
        : (isSel ? 'rgba(52, 211, 153, 0.92)' : 'rgba(56, 189, 248, 0.50)');
      ctx.lineWidth = isSel ? 3.0 : 2.0;
      ctx.setLineDash(ord.useAfterburner ? [10, 4] : [6, 5]);
      ctx.lineDashOffset = -time * 28;
      ctx.beginPath();
      ord.path.forEach((pt, idx) => {
        const px = hexToPixel(pt.col, pt.row, r, layout.originX, layout.originY);
        if (idx === 0) ctx.moveTo(px.x, px.y);
        else ctx.lineTo(px.x, px.y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      // Ghost arrival silhouette + crisp heading chevron + live firing-arc cone for selected unit!
      const end = ord.path[ord.path.length - 1];
      const ep = hexToPixel(end.col, end.row, r, layout.originX, layout.originY);
      const endRad = facingToRad(ord.destFacing !== undefined ? ord.destFacing : end.facing);
      ctx.translate(ep.x, ep.y);
      ctx.rotate(endRad);

      if (isSel && !layout.isCompact) {
        const armedWep = (unit.weapons || []).find((w) => w.id === ord.weaponId) || (unit.weapons && unit.weapons[0]);
        const wepArc = (armedWep && armedWep.arc) || 'forward_cone';
        const wepRangeHex = (armedWep && armedWep.longR) ? Math.min(10, armedWep.longR) : 4.5;
        const arcPx = wepRangeHex * layout.spacing;
        const halfArcRad = wepArc === 'nose' ? (Math.PI / 6) : (wepArc === 'port_broadside' ? (Math.PI / 4) : (Math.PI / 3));
        const arcCenter = wepArc === 'port_broadside' ? -Math.PI * 0.5 : 0;

        // Soft translucent firing-arc wedge extending from pivoted arrival nose
        ctx.fillStyle = ord.useAfterburner ? 'rgba(255, 196, 48, 0.08)' : 'rgba(255, 224, 92, 0.09)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, arcPx, arcCenter - halfArcRad, arcCenter + halfArcRad);
        ctx.closePath();
        ctx.fill();

        // Crisp dashed firing-arc boundary lines + nose boresight vector
        ctx.strokeStyle = ord.useAfterburner ? 'rgba(255, 196, 48, 0.50)' : 'rgba(255, 232, 108, 0.52)';
        ctx.lineWidth = 1.1;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(arcCenter - halfArcRad) * arcPx, Math.sin(arcCenter - halfArcRad) * arcPx);
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(arcCenter + halfArcRad) * arcPx, Math.sin(arcCenter + halfArcRad) * arcPx);
        ctx.stroke();
        ctx.setLineDash([]);

        // Bright nose boresight tick
        ctx.strokeStyle = 'rgba(255, 248, 156, 0.85)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(Math.max(9, r * 0.55), 0);
        ctx.lineTo(Math.max(22, r * 1.45), 0);
        ctx.stroke();
      }

      const chev = Math.max(isSel ? 10.5 : 7.5, r * (isSel ? 0.58 : 0.44));
      ctx.fillStyle = isSel ? 'rgba(255, 242, 118, 0.94)' : 'rgba(56, 189, 248, 0.55)';
      ctx.strokeStyle = isSel ? 'rgba(255, 118, 0, 0.90)' : 'rgba(14, 116, 144, 0.70)';
      ctx.lineWidth = isSel ? 1.4 : 1.0;
      ctx.beginPath();
      ctx.moveTo(chev, 0);
      ctx.lineTo(-chev * 0.58, -chev * 0.58);
      ctx.lineTo(-chev * 0.24, 0);
      ctx.lineTo(-chev * 0.58, chev * 0.58);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * Draws the signature gleaming Brass Free-Ruler / Cone / Splash Circle / Blink
 * template overlaid continuously over the hex board, lighting up every intersected hex!
 */
function drawFreeRulerOverlay(ctx, layout, state, rulerSpec, time, isLivePreview = true) {
  if (!rulerSpec) return;
  const r = layout.hexSize;
  const { originCol, originRow, kind, angleRad, distUnits, rangeUnits, halfWidthUnits, halfAngleDeg, radiusUnits, specialId, label } = rulerSpec;
  const origPx = hexToPixel(originCol, originRow, r, layout.originX, layout.originY);
  const origU = hexToUnitPos(originCol, originRow);

  let hitHexes = [];
  if (kind === 'line') {
    hitHexes = intersectRulerLineHexes({
      originCol,
      originRow,
      angleRad,
      rangeUnits: rangeUnits || 4.6,
      halfWidthUnits: halfWidthUnits || 0.34,
      cols: layout.cols,
      rows: layout.rows
    });
  } else if (kind === 'cone') {
    hitHexes = intersectRulerConeHexes({
      originCol,
      originRow,
      angleRad,
      rangeUnits: rangeUnits || 7.0,
      halfAngleDeg: halfAngleDeg || 28,
      cols: layout.cols,
      rows: layout.rows
    });
  } else if (kind === 'circle') {
    const clampedD = Math.min(rangeUnits || 5.0, Math.max(0.8, distUnits || 3.0));
    const cx = origU.x + Math.cos(angleRad) * clampedD;
    const cy = origU.y + Math.sin(angleRad) * clampedD;
    hitHexes = intersectRulerCircleHexes({
      centerX: cx,
      centerY: cy,
      radiusUnits: radiusUnits || 1.35,
      cols: layout.cols,
      rows: layout.rows
    });
  } else if (kind === 'blink') {
    const dest = resolveRulerBlinkHex({
      originCol,
      originRow,
      angleRad,
      distUnits: Math.min(rangeUnits || 4.5, Math.max(1.0, distUnits || 3.5)),
      cols: layout.cols,
      rows: layout.rows
    });
    hitHexes = [{ col: dest.col, row: dest.row, distUnits: Number(unitDistanceBetweenHexes({ col: originCol, row: originRow }, dest).toFixed(2)) }];
  }

  const isAwacs = specialId === 'aps138_paint_cone';
  const isEcm = specialId === 'alq99_jam_cone';
  const isBlink = kind === 'blink';
  const accentStroke = isAwacs ? '#34d399' : (isEcm ? '#c084fc' : (isBlink ? '#6ee7b7' : '#fbbf24'));
  const accentFill = isAwacs
    ? 'rgba(52, 211, 153, 0.22)'
    : (isEcm ? 'rgba(192, 132, 252, 0.22)' : (isBlink ? 'rgba(52, 211, 153, 0.26)' : 'rgba(245, 158, 11, 0.25)'));

  ctx.save();

  // 1. Light up every intersected hex cell live!
  const pulse = 0.78 + 0.22 * Math.sin(time * 9.0);
  for (const h of hitHexes) {
    const hp = hexToPixel(h.col, h.row, r, layout.originX, layout.originY);
    traceHexPath(ctx, hp.x, hp.y, r - 1.8);
    ctx.fillStyle = accentFill;
    ctx.fill();
    ctx.strokeStyle = accentStroke;
    ctx.globalAlpha = 0.72 * pulse;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // 2. Draw the continuous brass caliper / grease-pencil overlay geometry
  const rangePx = (rangeUnits || 5.0) * layout.spacing;
  if (kind === 'line') {
    const endX = origPx.x + Math.cos(angleRad) * rangePx;
    const endY = origPx.y + Math.sin(angleRad) * rangePx;
    const bandW = (halfWidthUnits || 0.34) * layout.spacing * 2;

    // Translucent brass ruler body
    ctx.save();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.lineWidth = bandW;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Crisp centerline + NM tick marks along the brass ruler
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    const nx = -Math.sin(angleRad);
    const ny = Math.cos(angleRad);
    const tickCount = Math.floor(rangeUnits || 4.5);
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.lineWidth = 1.25;
    for (let t = 1; t <= tickCount; t++) {
      const tx = origPx.x + Math.cos(angleRad) * (t * layout.spacing);
      const ty = origPx.y + Math.sin(angleRad) * (t * layout.spacing);
      ctx.beginPath();
      ctx.moveTo(tx - nx * 6, ty - ny * 6);
      ctx.lineTo(tx + nx * 6, ty + ny * 6);
      ctx.stroke();
    }
    ctx.restore();
  } else if (kind === 'cone') {
    const halfRad = ((halfAngleDeg || 26) * Math.PI) / 180;
    const grad = ctx.createRadialGradient(origPx.x, origPx.y, 4, origPx.x, origPx.y, rangePx);
    grad.addColorStop(0, isAwacs ? 'rgba(52, 211, 153, 0.34)' : (isEcm ? 'rgba(192, 132, 252, 0.34)' : 'rgba(251, 191, 36, 0.34)'));
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.arc(origPx.x, origPx.y, rangePx, angleRad - halfRad, angleRad + halfRad);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = accentStroke;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.arc(origPx.x, origPx.y, rangePx, angleRad - halfRad, angleRad + halfRad);
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (kind === 'circle') {
    const clampedD = Math.min(rangeUnits || 5.0, Math.max(0.8, distUnits || 3.0));
    const cxPx = origPx.x + Math.cos(angleRad) * clampedD * layout.spacing;
    const cyPx = origPx.y + Math.sin(angleRad) * clampedD * layout.spacing;
    const radPx = (radiusUnits || 1.35) * layout.spacing;

    // Brass range caliper arm from jet to splash center
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(cxPx, cyPx);
    ctx.stroke();
    ctx.setLineDash([]);

    // Splash blast ring
    const sg = ctx.createRadialGradient(cxPx, cyPx, 2, cxPx, cyPx, radPx);
    sg.addColorStop(0, 'rgba(249, 115, 22, 0.42)');
    sg.addColorStop(0.75, 'rgba(245, 158, 11, 0.16)');
    sg.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(cxPx, cyPx, radPx, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#fb923c';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(cxPx, cyPx, radPx, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'blink') {
    const clampedD = Math.min(rangeUnits || 4.5, Math.max(1.0, distUnits || 3.5));
    const ex = origPx.x + Math.cos(angleRad) * clampedD * layout.spacing;
    const ey = origPx.y + Math.sin(angleRad) * clampedD * layout.spacing;
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.moveTo(origPx.x, origPx.y);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 3. Brass readout badge floating near tip showing NM + intersected hex count (hidden in tiny corner radar minimap)
  if (isLivePreview && r >= 12) {
    const badgeD = kind === 'circle' || kind === 'blink'
      ? Math.min(rangeUnits || 4.5, Math.max(0.8, distUnits || 3.0))
      : (rangeUnits || 4.5) * 0.62;
    const rawBx = origPx.x + Math.cos(angleRad) * badgeD * layout.spacing;
    const rawBy = origPx.y + Math.sin(angleRad) * badgeD * layout.spacing - 18;
    const nmVal = (badgeD * PIT_BOSS_GRID.nmPerHex).toFixed(1);
    const txt = `${label || 'FREE RULER'} • ${nmVal} NM • ${hitHexes.length} HEX`;
    ctx.font = layout.isCompact ? '800 8px Orbitron, sans-serif' : '800 9.5px Orbitron, sans-serif';
    const tw = ctx.measureText(txt).width + 14;
    const minBx = tw * 0.5 + 6;
    const maxBx = Math.max(minBx, layout.originX + layout.boardW - tw * 0.5 - 4);
    const bx = Math.max(minBx, Math.min(maxBx, rawBx));
    const by = Math.max(14, rawBy);
    ctx.fillStyle = 'rgba(9, 13, 26, 0.92)';
    ctx.strokeStyle = accentStroke;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.roundRect(bx - tw * 0.5, by - 10, tw, 19, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, bx, by);
  }

  ctx.restore();
}

function drawAircraftToken(ctx, layout, unit, {
  px,
  py,
  facingRad,
  altitude,
  hull,
  maxHull,
  isSelected = false,
  isHovered = false,
  isTargeted = false,
  time = 0
}) {
  const r = layout.hexSize;
  const isBlue = unit.side === 'p1';
  const mainCol = isBlue ? '#38bdf8' : '#fb7185';
  const ringCol = isSelected ? '#fde047' : (isTargeted ? '#f97316' : mainCol);
  const altScale = altitude === 1 ? 1.0 : 0.84;

  ctx.save();
  ctx.translate(px, py);

  // Subtle shadow offset for Angels 20 vs Hard Deck
  ctx.fillStyle = 'rgba(2, 6, 23, 0.52)';
  ctx.beginPath();
  ctx.arc(altitude === 1 ? 4 : 1.5, altitude === 1 ? 6 : 2, r * 0.52 * altScale, 0, Math.PI * 2);
  ctx.fill();

  // Outer brass / faction tactical medallion ring
  ctx.strokeStyle = ringCol;
  ctx.lineWidth = isSelected ? 2.6 : (isHovered || isTargeted ? 2.2 : 1.5);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.64, 0, Math.PI * 2);
  ctx.stroke();

  if (isSelected) {
    const selPulse = 0.6 + 0.4 * Math.sin(time * 6);
    ctx.strokeStyle = `rgba(253, 224, 71, ${(0.45 * selPulse).toFixed(3)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Forward facing chevron indicator outside the token rim
  ctx.save();
  ctx.rotate(facingRad);
  ctx.fillStyle = ringCol;
  ctx.beginPath();
  ctx.moveTo(r * 0.82, 0);
  ctx.lineTo(r * 0.63, -4.5);
  ctx.lineTo(r * 0.63, 4.5);
  ctx.closePath();
  ctx.fill();

  // Crisp pixel-art aircraft sprite (rotated so nose points along facingRad)
  const spr = getCachedSprite(unit.sheet.spriteAsset);
  const spSize = r * 1.18 * altScale;
  if (spr) {
    ctx.rotate(Math.PI * 0.5);
    ctx.drawImage(spr, -spSize * 0.5, -spSize * 0.5, spSize, spSize);
  } else {
    ctx.fillStyle = isBlue ? '#bae6fd' : '#fecdd3';
    ctx.beginPath();
    ctx.moveTo(spSize * 0.42, 0);
    ctx.lineTo(-spSize * 0.34, -spSize * 0.32);
    ctx.lineTo(-spSize * 0.20, 0);
    ctx.lineTo(-spSize * 0.34, spSize * 0.32);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Altitude badge (top-right) & status pips (top-left) — shown cleanly at 28x19 overview and zoomed views
  if (r >= 13.5) {
    const altTxt = altitude === 1 ? 'A20' : 'DCK';
    const badgeW = r >= 19 ? 22 : 18;
    const badgeH = r >= 19 ? 11 : 9.5;
    ctx.font = `900 ${Math.max(6.5, Math.round(r * 0.28))}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(r * 0.20, -r * 0.82, badgeW, badgeH, 2.5);
    ctx.fill();
    ctx.fillStyle = altitude === 1 ? '#7dd3fc' : '#fbbf24';
    ctx.fillText(altTxt, r * 0.20 + badgeW * 0.5, -r * 0.82 + badgeH * 0.53);

    if (unit.statuses.painted > 0 || unit.statuses.jammed > 0 || unit.crits.starboardFlameout) {
      const stTxt = unit.statuses.jammed > 0 ? 'JAM' : (unit.statuses.painted > 0 ? 'PNT' : 'SMK');
      const stCol = unit.statuses.jammed > 0 ? '#c084fc' : (unit.statuses.painted > 0 ? '#34d399' : '#f97316');
      ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
      ctx.beginPath();
      ctx.roundRect(-r * 0.82, -r * 0.82, badgeW + 1, badgeH, 2.5);
      ctx.fill();
      ctx.fillStyle = stCol;
      ctx.fillText(stTxt, -r * 0.82 + (badgeW + 1) * 0.5, -r * 0.82 + badgeH * 0.53);
    }
  }

  // Callsign + Hull bar underneath token
  const bw = Math.max(r < 14 ? 16 : 24, r * 1.28);
  const bh = r < 14 ? 2.5 : 3.5;
  const by = r * 0.68;
  const hpRatio = Math.max(0, Math.min(1, hull / Math.max(1, maxHull)));
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fillRect(-bw * 0.5, by, bw, bh);
  ctx.fillStyle = hpRatio > 0.5 ? '#34d399' : (hpRatio > 0.25 ? '#fbbf24' : '#f43f5e');
  ctx.fillRect(-bw * 0.5, by, bw * hpRatio, bh);

  if (r >= 13.5) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.max(6.8, Math.round(r * 0.30))}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(unit.sheet.callsign.slice(0, 9), 0, by + (r >= 19 ? 10 : 8.5));
  }

  ctx.restore();
}

function drawNtdsUnitHullBar(ctx, x, y, r, hull, maxHull, rgb) {
  const bw = Math.max(18, r * 1.15);
  const bh = 3;
  const by = y + r * 0.96;
  const hpRatio = Math.max(0, Math.min(1, hull / Math.max(1, maxHull)));
  ctx.save();
  ctx.fillStyle = 'rgba(2, 8, 4, 0.85)';
  ctx.fillRect(x - bw * 0.5, by, bw, bh);
  ctx.fillStyle = hpRatio > 0.5 ? `rgba(${rgb}, 0.88)` : (hpRatio > 0.25 ? '#fbbf24' : '#ff5533');
  ctx.fillRect(x - bw * 0.5, by, bw * hpRatio, bh);
  ctx.restore();
}

function drawHybridNtdsTag(ctx, layout, unit, {
  px,
  py,
  facingRad,
  trackClass,
  trackNumber,
  theme,
  isHostile,
  isSelected,
  isTargeted
}) {
  const r = layout.hexSize;
  const rgb = isHostile
    ? (theme.mode === 'amber' ? '255, 132, 32' : '255, 118, 72')
    : theme.rgb;
  const brightRgb = isHostile
    ? (theme.mode === 'amber' ? '255, 224, 156' : '255, 204, 178')
    : theme.brightRgb;

  // Lightweight NTDS tactical symbol framing the aircraft token + velocity vector
  drawNtdsTrackSymbol(ctx, {
    x: px,
    y: py,
    trackClass,
    trackNumber,
    facingRad,
    speedScale: (unit.sheet.maxMove || 4) / 4.5,
    altitude: unit.altitude,
    radius: Math.max(10, r * 0.78),
    rgb,
    brightRgb,
    alpha: isSelected || isTargeted ? 0.78 : 0.48,
    isHooked: isSelected,
    isLocked: isTargeted,
    isPainted: Boolean(unit.statuses && unit.statuses.painted > 0),
    showLabels: false
  });

  // Crisp 4-digit octal Link 11 Track Number stamped neatly beside medallion
  if (!layout.isCompact && r >= 13.5) {
    const flipLeft = unit.col >= layout.cols - 3;
    ctx.save();
    ctx.font = `700 ${Math.max(6.5, Math.round(r * 0.28))}px Orbitron, monospace`;
    ctx.textBaseline = 'middle';
    const tag = `TN ${trackNumber}`;
    const tw = ctx.measureText(tag).width + 5;
    const ly = py + r * 0.14;
    if (flipLeft) {
      const lx = px - r * 0.78 - tw;
      ctx.fillStyle = 'rgba(2, 8, 6, 0.82)';
      ctx.beginPath();
      ctx.roundRect(lx, ly - 5, tw, 10, 2.5);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = `rgba(${brightRgb}, 0.92)`;
      ctx.fillText(tag, lx + 2.5, ly + 0.5);
    } else {
      const lx = px + r * 0.76;
      ctx.fillStyle = 'rgba(2, 8, 6, 0.82)';
      ctx.beginPath();
      ctx.roundRect(lx - 2, ly - 5, tw, 10, 2.5);
      ctx.fill();
      ctx.textAlign = 'left';
      ctx.fillStyle = `rgba(${brightRgb}, 0.92)`;
      ctx.fillText(tag, lx + 0.5, ly + 0.5);
    }
    ctx.restore();
  }
}

/**
 * Main render pass for the Pit Boss CIC Plotting Board Canvas.
 * Handles Pre-Match Placement Mode, live Order Plotting (with flight envelope +
 * interactive Brass Free-Ruler + pan/zoom), and Beat-by-Beat Animated WEGO Replays.
 */
export function renderPitBossBoard(ctx, W, H, state, ui, time = 0) {
  if (!ctx || !state || !state.map) return null;
  const layout = computeBoardLayout(W, H, state.map.cols, state.map.rows, ui && ui.cicViewport);
  const settings = getResolvedRadarSettings(ui);
  const dyn = resolveSps67Dynamics(settings);
  const theme = resolveCicRadarTheme(ui);
  const symMode = settings.symbologyMode || 'hybrid';
  const playerSide = (ui && ui.playerSide) || 'p1';
  const sweepInfo = advanceCicSweepPhase(ui && ui.cicPhosphorState, time, dyn);

  drawNauticalBackdrop(ctx, W, H, layout, state.map, time, ui, state, sweepInfo);

  // Clip all tactical hexes, ships, aircraft, rulers & placement overlays strictly inside CRT glass bezel!
  ctx.save();
  if (layout.bezel) {
    ctx.beginPath();
    ctx.rect(layout.bezel.x, layout.bezel.y, layout.bezel.w, layout.bezel.h);
    ctx.clip();
  }

  drawHexTerrainAndGrid(ctx, layout, state.map, state.napalmHexes, time, ui);

  if (ui.mode === 'placement') {
    drawPlacementZoneOverlay(ctx, layout, state, ui, time);
  } else {
    drawFlightEnvelopeAndPaths(ctx, layout, state, ui, time);
  }

  // Active interactive Free-Ruler Preview (when plotting a special ability)
  if (ui.mode === 'plot' && ui.activeRulerPreview) {
    drawFreeRulerOverlay(ctx, layout, state, ui.activeRulerPreview, time, true);
  }

  // Also show locked-in ruler preview for any unit whose order already uses its ruler special
  if (ui.mode === 'plot' && ui.draftOrders && !ui.activeRulerPreview) {
    const selUnit = state.units.find((u) => u.id === ui.selectedUnitId && u.alive);
    const selOrd = selUnit && ui.draftOrders[selUnit.id];
    if (selOrd && selOrd.useRulerSpecial && selUnit.sheet.rulerSpecial) {
      const sp = selUnit.sheet.rulerSpecial;
      const isBeat0 = sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone';
      drawFreeRulerOverlay(ctx, layout, state, {
        originCol: isBeat0 ? selUnit.col : selOrd.destCol,
        originRow: isBeat0 ? selUnit.row : selOrd.destRow,
        kind: sp.kind,
        specialId: sp.id,
        label: sp.name,
        angleRad: selOrd.rulerAngleRad,
        distUnits: selOrd.rulerDistUnits,
        rangeUnits: sp.rangeUnits,
        halfWidthUnits: sp.halfWidthUnits,
        halfAngleDeg: sp.halfAngleDeg,
        radiusUnits: sp.radiusUnits
      }, time, true);
    }
  }

  // Compute unit display poses (live state OR interpolated replay event poses!)
  const poseByUnit = new Map();
  if (ui.mode === 'replay' && ui.replayPoseNormByUnit) {
    for (const [id, np] of ui.replayPoseNormByUnit.entries()) {
      poseByUnit.set(id, {
        x: layout.originX + np.ux * layout.spacing,
        y: layout.originY + np.uy * layout.spacing,
        facingRad: np.facingRad,
        altitude: np.altitude,
        hull: np.hull,
        alive: np.alive
      });
    }
  } else if (ui.mode === 'replay' && ui.replayPoseByUnit) {
    for (const [id, pose] of ui.replayPoseByUnit.entries()) {
      poseByUnit.set(id, pose);
    }
  } else {
    for (const u of state.units) {
      const px = hexToPixel(u.col, u.row, layout.hexSize, layout.originX, layout.originY);
      poseByUnit.set(u.id, {
        x: px.x,
        y: px.y,
        facingRad: facingToRad(u.facing),
        altitude: u.altitude,
        hull: u.hull,
        alive: u.alive
      });
    }
  }

  // Draw Replay active event visuals (sweeping Beat 0 cones, Free-Ruler flashes, tracer/missile arcs, 2D6 dice callout)
  if (ui.mode === 'replay' && ui.activeReplayEvent) {
    const ev = ui.activeReplayEvent;
    const prog = Math.max(0, Math.min(1, ui.replayEventProgress || 0));

    if (ev.type === 'ruler_cone' || ev.type === 'ruler_line' || ev.type === 'ruler_circle') {
      drawFreeRulerOverlay(ctx, layout, state, {
        originCol: ev.origin.col,
        originRow: ev.origin.row,
        kind: ev.type.replace('ruler_', ''),
        specialId: ev.specialId,
        label: ev.label,
        angleRad: ev.angleRad,
        distUnits: ev.distUnits,
        rangeUnits: ev.rangeUnits,
        halfWidthUnits: ev.halfWidthUnits,
        halfAngleDeg: ev.halfAngleDeg,
        radiusUnits: ev.radiusUnits
      }, time, false);
    }

    if (ev.type === 'move') {
      const moveList = Array.isArray(ev.flightMoves) && ev.flightMoves.length > 0 ? ev.flightMoves : [ev];
      ctx.save();
      for (const mv of moveList) {
        if (!Array.isArray(mv.path) || mv.path.length < 2) continue;
        ctx.strokeStyle = mv.useAfterburner ? 'rgba(251, 191, 36, 0.80)' : 'rgba(125, 211, 252, 0.55)';
        ctx.lineWidth = mv.useAfterburner ? 3.2 : 2.0;
        ctx.beginPath();
        mv.path.forEach((pt, idx) => {
          const pp = hexToPixel(pt.col, pt.row, layout.hexSize, layout.originX, layout.originY);
          if (idx === 0) ctx.moveTo(pp.x, pp.y);
          else ctx.lineTo(pp.x, pp.y);
        });
        ctx.stroke();
      }
      ctx.restore();
    }

    if (ev.type === 'attack' && ev.from && ev.to) {
      const pA = hexToPixel(ev.from.col, ev.from.row, layout.hexSize, layout.originX, layout.originY);
      const pB = hexToPixel(ev.to.col, ev.to.row, layout.hexSize, layout.originX, layout.originY);
      const tFly = Math.min(1, prog * 1.45);
      const cx = pA.x + (pB.x - pA.x) * tFly;
      const cy = pA.y + (pB.y - pA.y) * tFly;

      ctx.save();
      ctx.strokeStyle = ev.weaponKind === 'gun' ? '#fde047' : '#38bdf8';
      ctx.lineWidth = ev.weaponKind === 'gun' ? 2.2 : 2.8;
      ctx.beginPath();
      ctx.moveTo(pA.x, pA.y);
      ctx.lineTo(cx, cy);
      ctx.stroke();

      // Impact ring or flare burst at target
      if (tFly >= 0.85) {
        const boomR = 6 + (prog - 0.55) * 34;
        ctx.strokeStyle = ev.flareSaved ? '#fde047' : (ev.hit ? '#fb7185' : '#94a3b8');
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pB.x, pB.y, Math.max(4, boomR), 0, Math.PI * 2);
        ctx.stroke();

        // Floating brass 2D6 dice popup right over target!
        const badge = ev.flareSaved
          ? `FLARED! [${ev.flareRoll.d1}+${ev.flareRoll.d2}]`
          : `2D6 [${ev.roll.d1}+${ev.roll.d2}=${ev.roll.total}] vs ${ev.targetTN} • ${ev.hit ? `-${ev.damage} HP` : 'MISS'}`;
        ctx.font = '900 10px Orbitron, sans-serif';
        const bw = ctx.measureText(badge).width + 16;
        ctx.fillStyle = 'rgba(9, 13, 26, 0.94)';
        ctx.strokeStyle = ev.flareSaved ? '#fde047' : (ev.hit ? '#f43f5e' : '#64748b');
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(pB.x - bw * 0.5, pB.y - 36, bw, 20, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = ev.flareSaved ? '#fef08a' : (ev.hit ? '#fecdd3' : '#cbd5e1');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badge, pB.x, pB.y - 26);
      }
      ctx.restore();
    }
  }

  // 6b. Live Visual + Radar Fog of War Veil, Sensor Perimeters & Decaying LKP Ghosts
  const fowActive = Boolean(state.fogOfWarEnabled && settings.fogOfWar !== false && ui.mode !== 'replay');
  const nmToPx = layout.spacing / PIT_BOSS_GRID.nmPerHex;
  const allShips = Array.isArray(state.map.ships) ? state.map.ships : (state.map.carriers || []);

  if (fowActive && layout.bezel) {
    const bx = layout.bezel.x;
    const by = layout.bezel.y;
    const bw = layout.bezel.w;
    const bh = layout.bezel.h;
    const mask = getFowMaskLayer(bw, bh);
    const isEmcon = Boolean(dyn.isEmcon);
    if (mask && mask.ctx) {
      const fctx = mask.ctx;
      fctx.globalCompositeOperation = 'source-over';
      fctx.clearRect(0, 0, mask.canvas.width, mask.canvas.height);
      fctx.fillStyle = theme.fowTint || 'rgba(10, 3, 0, 0.72)';
      fctx.fillRect(0, 0, mask.canvas.width, mask.canvas.height);

      fctx.globalCompositeOperation = 'destination-out';
      const punchCircle = (cx, cy, rPx) => {
        if (rPx <= 2) return;
        const g = fctx.createRadialGradient(cx, cy, rPx * 0.68, cx, cy, rPx);
        g.addColorStop(0, 'rgba(0,0,0,1)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        fctx.fillStyle = g;
        fctx.beginPath();
        fctx.arc(cx, cy, rPx, 0, TAU);
        fctx.fill();
      };

      for (const s of allShips) {
        if (s.side !== playerSide) continue;
        const sp = hexToPixel(s.col, s.row, layout.hexSize, layout.originX, layout.originY);
        const spec = getShipSensorSpec(s);
        punchCircle(sp.x - bx, sp.y - by, spec.visNm * nmToPx);
        if (!isEmcon) punchCircle(sp.x - bx, sp.y - by, spec.radarNm * nmToPx);
      }

      for (const u of state.units) {
        if (!u.alive || u.side !== playerSide) continue;
        const pose = poseByUnit.get(u.id);
        if (!pose) continue;
        const spec = getUnitSensorSpec(u);
        const ux = pose.x - bx;
        const uy = pose.y - by;
        punchCircle(ux, uy, spec.visNm * nmToPx);
        const radarOk = !isEmcon && !(u.statuses && u.statuses.jammed > 0) && !(u.crits && u.crits.radarLoss > 0);
        if (!radarOk) continue;
        const rPx = spec.radarNm * nmToPx;
        if (spec.coneDeg >= 360) {
          punchCircle(ux, uy, rPx);
        } else {
          const halfRad = (spec.coneDeg * 0.5) * (Math.PI / 180);
          const g = fctx.createRadialGradient(ux, uy, rPx * 0.52, ux, uy, rPx);
          g.addColorStop(0, 'rgba(0,0,0,1)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          fctx.fillStyle = g;
          fctx.beginPath();
          fctx.moveTo(ux, uy);
          fctx.arc(ux, uy, rPx, pose.facingRad - halfRad, pose.facingRad + halfRad);
          fctx.closePath();
          fctx.fill();
        }
      }

      ctx.drawImage(mask.canvas, bx, by, bw, bh);
    }

    // Crisp dashed electron-beam sensor coverage perimeters for AWACS & fighter nose cones
    if (!layout.isCompact && !isEmcon) {
      ctx.save();
      if (theme.isLit) ctx.globalCompositeOperation = 'lighter';
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 0.9;
      ctx.strokeStyle = theme.sensorEdge || `rgba(${theme.rgb}, 0.36)`;
      for (const u of state.units) {
        if (!u.alive || u.side !== playerSide) continue;
        const pose = poseByUnit.get(u.id);
        if (!pose) continue;
        const spec = getUnitSensorSpec(u);
        const rPx = spec.radarNm * nmToPx;
        if (spec.coneDeg >= 360) {
          ctx.beginPath();
          ctx.arc(pose.x, pose.y, rPx, 0, TAU);
          ctx.stroke();
        } else {
          const halfRad = (spec.coneDeg * 0.5) * (Math.PI / 180);
          ctx.beginPath();
          ctx.moveTo(pose.x, pose.y);
          ctx.arc(pose.x, pose.y, rPx, pose.facingRad - halfRad, pose.facingRad + halfRad);
          ctx.closePath();
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Decaying LKP (Last Known Position) dashed markers for enemy aircraft that slipped into Fog of War
    const sideIntel = (state.fogOfWar && state.fogOfWar[playerSide]) || evaluateSideSensors(state, playerSide, { radarSettings: settings });
    if (sideIntel && sideIntel.lkpByUnitId && symMode !== 'raw') {
      ctx.save();
      for (const [uid, lkp] of Object.entries(sideIntel.lkpByUnitId)) {
        const contact = sideIntel.contacts && sideIntel.contacts[uid];
        if (contact && contact.detected) continue;
        const unitAlive = state.units.some((u) => u.id === uid && u.alive);
        if (!unitAlive) continue;
        const turnAge = Math.max(0, (state.turn || 1) - (lkp.turnSeen || 1));
        const alpha = Math.max(0.22, 0.62 - turnAge * 0.14);
        const lp = hexToPixel(lkp.col, lkp.row, layout.hexSize, layout.originX, layout.originY);
        ctx.strokeStyle = `rgba(${theme.rgb}, ${alpha.toFixed(3)})`;
        ctx.fillStyle = `rgba(${theme.brightRgb}, ${alpha.toFixed(3)})`;
        ctx.setLineDash([2, 2]);
        ctx.lineWidth = 1.1;
        ctx.strokeRect(lp.x - 5, lp.y - 5, 10, 10);
        ctx.setLineDash([]);
        if (!layout.isCompact) {
          ctx.font = '700 8px Orbitron, monospace';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'middle';
          ctx.fillText(lkp.callsign ? `LKP ${lkp.callsign}` : 'LKP', lp.x + 8, lp.y);
        }
      }
      ctx.restore();
    }
  }

  // Draw luminous P19 Amber / P39 Green CRT phosphor radar returns + 4-pip breadcrumb trails excited by the sweep!
  stepAndDrawCicPhosphorReturns(ctx, layout, state, ui, poseByUnit, time, sweepInfo);

  // Draw NTDS Link 11 Surface Symbols for ALL naval vessels (huge RCS -> ALWAYS visible on radar!)
  const selShipId = (ui.mode === 'placement' && ui.selectedPlacementPiece && ui.selectedPlacementPiece.kind === 'ship')
    ? ui.selectedPlacementPiece.id
    : null;
  if (symMode !== 'raw' && allShips.length > 0) {
    for (const ship of allShips) {
      const sp = hexToPixel(ship.col, ship.row, layout.hexSize, layout.originX, layout.originY);
      const isHostileShip = ship.side !== playerSide;
      const isCar = (ship.shipClass || 'carrier') === 'carrier';
      const isShipSel = ship.id && ship.id === selShipId;
      const isShipHov = Boolean(ui.hoverHex && ship.col === ui.hoverHex.col && ship.row === ui.hoverHex.row);
      const shipRgb = symMode === 'ntds' || theme.mode === 'amber'
        ? theme.rgb
        : (isHostileShip ? '255, 118, 72' : theme.rgb);
      const shipBright = symMode === 'ntds' || theme.mode === 'amber'
        ? theme.brightRgb
        : (isHostileShip ? '255, 204, 178' : theme.brightRgb);
      drawNtdsTrackSymbol(ctx, {
        x: sp.x,
        y: sp.y,
        trackClass: classifyNtdsTrack(ship, playerSide),
        trackNumber: formatNtdsTrackNumber(ship, playerSide),
        facingRad: Number.isFinite(ship.facing) ? facingToRad(ship.facing) : (ship.side === 'p2' ? Math.PI : 0),
        speedScale: isCar ? 0.45 : 0.60,
        altitude: 0,
        radius: Math.max(layout.isCompact ? 7 : 10.5, layout.hexSize * (symMode === 'ntds' ? (isCar ? 0.64 : 0.54) : (isCar ? 0.50 : 0.42))),
        rgb: shipRgb,
        brightRgb: shipBright,
        alpha: symMode === 'ntds' ? 0.96 : (isShipSel ? 0.96 : 0.88),
        isHooked: isShipSel || isShipHov,
        showLabels: !layout.isCompact && layout.hexSize >= 7.5,
        callsign: ship.shortName || (ship.side === playerSide ? 'CVN-65' : 'RED CTF'),
        labelSide: ship.col >= layout.cols - 6 ? 'left' : 'right'
      });
    }
  }

  // Draw all alive aircraft according to Fog of War status & operator Symbology Mode ('hybrid' | 'ntds' | 'raw')
  const selUnitIdForHighlight = ui.mode === 'placement'
    ? (ui.selectedPlacementPiece && ui.selectedPlacementPiece.kind === 'unit' ? ui.selectedPlacementPiece.id : null)
    : (ui.mode !== 'replay' ? ui.selectedUnitId : null);

  // Draw glowing Formation Link conduits & contextual 6-edge colored Hex Key rings (only for visible units!)
  const activeFormations = drawFormationLinksAndEdges(ctx, layout, state, ui, poseByUnit, time, selUnitIdForHighlight);

  for (const unit of state.units) {
    const pose = poseByUnit.get(unit.id);
    if (!pose || !pose.alive) continue;
    const isSel = Boolean(selUnitIdForHighlight && unit.id === selUnitIdForHighlight);
    const isTgt = ui.mode === 'plot' && ui.selectedTargetUnitId === unit.id;
    const isHov = Boolean(ui.hoverHex && unit.col === ui.hoverHex.col && unit.row === ui.hoverHex.row);
    const isHostile = unit.side !== playerSide;

    // Visual + Radar Fog of War visibility gate for hostile aircraft
    const vis = (isHostile && fowActive)
      ? getContactVisibility(state, unit, playerSide, settings)
      : { status: isHostile ? 'identified' : 'friendly', detected: true, identified: true };
    if (isHostile && fowActive && !vis.detected) continue;

    const isBogey = Boolean(isHostile && fowActive && !vis.identified);
    const trackClass = isBogey ? 'unknown_jammed' : classifyNtdsTrack(unit, playerSide);
    const trackNumber = formatNtdsTrackNumber(unit, playerSide);
    const displayCallsign = isBogey ? `BOGEY ${trackNumber.slice(-3)}` : unit.sheet.callsign;

    if (symMode === 'ntds' || isBogey) {
      // Pure 1986 NTDS / Link 11 CRT vector symbology (and ALWAYS used for unidentified Radar Bogeys!)
      const symRgb = theme.rgb;
      const symBright = theme.brightRgb;
      const symR = Math.max(layout.isCompact ? 7 : 10.5, layout.hexSize * 0.62);

      if (isSel) {
        const selPulse = 0.55 + 0.45 * Math.sin(time * 6);
        ctx.save();
        ctx.strokeStyle = `rgba(${theme.brightRgb}, ${(0.45 * selPulse).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(pose.x, pose.y, symR * 1.48, 0, TAU);
        ctx.stroke();
        ctx.restore();
      }

      drawNtdsTrackSymbol(ctx, {
        x: pose.x,
        y: pose.y,
        trackClass,
        trackNumber,
        facingRad: pose.facingRad,
        speedScale: (unit.sheet.maxMove || 4) / 4.5,
        altitude: pose.altitude,
        radius: symR,
        rgb: symRgb,
        brightRgb: symBright,
        alpha: isSel || isTgt ? 0.98 : (isBogey ? 0.84 : 0.92),
        isHooked: isSel || isHov,
        isLocked: isTgt,
        isPainted: Boolean(unit.statuses && unit.statuses.painted > 0),
        showLabels: !layout.isCompact,
        callsign: displayCallsign,
        labelSide: unit.col >= layout.cols - 5 ? 'left' : 'right'
      });

      if (!layout.isCompact && !isBogey) {
        drawNtdsUnitHullBar(ctx, pose.x, pose.y, symR, pose.hull, unit.maxHull, symRgb);
      }
      continue;
    }

    if (symMode === 'raw' && isHostile) {
      // Pure RAW AN/SPS-67 Radar Video on hostiles: hide sprites & NTDS tags!
      if (isTgt || isHov) {
        ctx.save();
        const hr = Math.max(10, layout.hexSize * 0.60);
        ctx.strokeStyle = isTgt
          ? `rgba(255, 118, 56, 0.85)`
          : `rgba(${theme.brightRgb}, 0.45)`;
        ctx.lineWidth = 1.25;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(pose.x, pose.y, hr, 0, TAU);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      }
      continue;
    }

    // Default 'hybrid' mode (and friendly own-force tokens in 'raw' mode):
    drawAircraftToken(ctx, layout, unit, {
      px: pose.x,
      py: pose.y,
      facingRad: pose.facingRad,
      altitude: pose.altitude,
      hull: pose.hull,
      maxHull: unit.maxHull,
      isSelected: isSel,
      isHovered: isHov,
      isTargeted: isTgt,
      time
    });

    if (symMode === 'hybrid') {
      drawHybridNtdsTag(ctx, layout, unit, {
        px: pose.x,
        py: pose.y,
        facingRad: pose.facingRad,
        trackClass,
        trackNumber,
        theme,
        isHostile,
        isSelected: isSel,
        isTargeted: isTgt
      });
    }
  }

  // Float crisp Formation Shape badges (PAIR / VIC / ECHELON / DIAMOND) cleanly over joined packs
  drawFormationPackBadges(ctx, layout, activeFormations, poseByUnit);

  // 7. TRUE 60Hz RANDOM WHITE-NOISE CRT STATIC & RADIAL RF NOISE FLECKS (zero scrolling pattern!)
  if (theme.isLit && layout.bezel) {
    const bx = layout.bezel.x;
    const by = layout.bezel.y;
    const bw = layout.bezel.w;
    const bh = layout.bezel.h;
    const frames = getCrtStaticFrames(theme.mode);
    if (frames && frames.length > 0) {
      const frameImg = frames[Math.floor(Math.random() * frames.length)];
      const rx = Math.floor(Math.random() * CRT_NOISE_SZ);
      const ry = Math.floor(Math.random() * CRT_NOISE_SZ);
      const flipX = Math.random() < 0.5 ? 1 : -1;
      const flipY = Math.random() < 0.5 ? 1 : -1;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = layout.isCompact ? 0.24 : 0.36;
      ctx.translate(flipX < 0 ? (bx + bw) : bx, flipY < 0 ? (by + bh) : by);
      ctx.scale(flipX, flipY);
      for (let gx = -rx; gx < bw; gx += CRT_NOISE_SZ) {
        for (let gy = -ry; gy < bh; gy += CRT_NOISE_SZ) {
          ctx.drawImage(frameImg, gx, gy);
        }
      }
      ctx.restore();
    }

    // Spontaneous tangential RF static flecks crackling across the PPI glass
    if (!layout.isCompact) {
      const radarU = getPlayerRadarOriginUnit(state.map, playerSide);
      const radarPx = unitPosToPixel(radarU.x, radarU.y, layout);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(${theme.coreRgb}, 0.34)`;
      ctx.lineWidth = 1.0;
      for (let b = 0; b < 30; b++) {
        const rr = 22 + Math.random() * (bw * 0.92);
        const aa = (Math.random() - 0.5) * Math.PI * 1.1;
        const arcLen = 0.004 + Math.random() * 0.011;
        ctx.beginPath();
        ctx.arc(radarPx.x, radarPx.y, rr, aa, aa + arcLen);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Subtle translucent top-center CRT guidance pill during Pre-Match Placement Mode
  if (ui.mode === 'placement' && !layout.isCompact && layout.bezel) {
    const pill = 'PRE-SORTIE DEPLOYMENT • CLICK SHIP OR AIRCRAFT THEN CLICK ZONE HEX • Q/E ROTATE';
    ctx.save();
    ctx.font = '800 8.5px Orbitron, monospace';
    const pw = ctx.measureText(pill).width + 20;
    const px = layout.bezel.x + layout.bezel.w * 0.5;
    const py = layout.bezel.y + 18;
    ctx.fillStyle = 'rgba(20, 7, 0, 0.90)';
    ctx.strokeStyle = theme.bezelBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px - pw * 0.5, py - 9, pw, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = theme.textBright;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pill, px, py + 0.5);
    ctx.restore();
  }

  ctx.restore(); // end bezel clip

  return layout;
}
