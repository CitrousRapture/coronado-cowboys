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
  unitDistanceBetweenHexes
} from './pitBossHex.js';
import {
  FLIR_RADAR_SWEEP_RPS,
  computeFlirSweepNorm,
  computeTargetBearingNorm,
  didRadarSweepCross,
  computePhosphorDecay
} from '../vfx/flirRadarReturns.js';

const TAU = Math.PI * 2;
const _spriteCache = new Map();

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
 * Creates persistent P7/P39 CRT phosphor radar return state for the player-side
 * 1986 USS Enterprise CIC Plotting Board (offset-center carrier PPI scope).
 */
export function createCicPhosphorState() {
  return {
    initialized: false,
    lastTime: 0,
    lastSweepNorm: 0,
    returns: [], // { key, ux, uy, prevUx, prevUy, hasPrev, rcs, isHostile, isPainted, age, maxAge }
    lastPaintByKey: new Map()
  };
}

export function resetCicPhosphorState(st) {
  if (!st) return;
  st.initialized = false;
  st.lastTime = 0;
  st.lastSweepNorm = 0;
  st.returns.length = 0;
  st.lastPaintByKey.clear();
}

/**
 * Computes responsive board geometry so the full 15 x 11 CIC hex table sits
 * centered inside any canvas viewport with crisp padding for HUD rails.
 */
export function computeBoardLayout(W, H, cols = PIT_BOSS_GRID.cols, rows = PIT_BOSS_GRID.rows) {
  const isCompact = W < 540 || H < 330;
  const padX = isCompact ? Math.max(8, W * 0.025) : Math.max(26, Math.min(48, W * 0.04));
  const padY = isCompact ? Math.max(8, H * 0.04) : Math.max(22, Math.min(40, H * 0.045));
  const availW = Math.max(100, W - padX * 2);
  const availH = Math.max(80, H - padY * 2);

  // Total board width = (cols + 0.5) * sqrt(3) * hexSize
  // Total board height = (rows * 1.5 + 0.5) * hexSize
  const sizeByW = availW / ((cols + 0.5) * SQRT3);
  const sizeByH = availH / (rows * 1.5 + 0.5);
  const hexSize = Math.max(6.0, Math.min(40, Math.min(sizeByW, sizeByH)));

  const spacing = SQRT3 * hexSize;
  const boardW = (cols - 0.5) * spacing + spacing;
  const boardH = (rows - 1) * (1.5 * hexSize) + 2 * hexSize;

  const originX = (W - boardW) * 0.5 + spacing * 0.5;
  const originY = (H - boardH) * 0.5 + hexSize;

  return { hexSize, spacing, originX, originY, boardW, boardH, cols, rows, isCompact };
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
  const carriers = (map && Array.isArray(map.carriers)) ? map.carriers : [];
  const ownCarrier = carriers.find((c) => c.side === playerSide) || carriers[0];
  if (ownCarrier) return hexToUnitPos(ownCarrier.col, ownCarrier.row);
  return hexToUnitPos(playerSide === 'p2' ? 14 : 0, 5);
}

function drawNauticalBackdrop(ctx, W, H, layout, map, time, ui) {
  // Deep 1986 USS Enterprise CIC backlit P39 CRT phosphor plotting glass
  const bg = ctx.createRadialGradient(W * 0.5, H * 0.48, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.72);
  if (map.theme === 'hormuz') {
    bg.addColorStop(0, '#082028');
    bg.addColorStop(0.55, '#061520');
    bg.addColorStop(1, '#030a12');
  } else {
    bg.addColorStop(0, '#082132');
    bg.addColorStop(0.58, '#051524');
    bg.addColorStop(1, '#020912');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const playerSide = (ui && ui.playerSide) || 'p1';
  const radarU = getPlayerRadarOriginUnit(map, playerSide);
  const radarPx = unitPosToPixel(radarU.x, radarU.y, layout);
  const phosphorOn = !(ui && ui.cicPhosphorEnabled === false);

  // Authentic offset-center AN/SPS-48E / NTDS PPI range rings radiating from own carrier!
  ctx.save();
  const bx = layout.originX - layout.spacing * 0.62;
  const by = layout.originY - layout.hexSize * 1.18;
  const bw = layout.boardW + layout.spacing * 0.24;
  const bh = layout.boardH + layout.hexSize * 0.36;

  // Clip radar rings and sweep wedge cleanly inside the CIC brass bezel
  ctx.save();
  ctx.beginPath();
  ctx.rect(bx, by, bw, bh);
  ctx.clip();

  const ringHexSteps = [3, 6, 9, 12, 15];
  // Real 1986 AN/SPS-48E CRT range rings are crisp continuous phosphor hairlines (also much faster than 1500 dashed arc segments!)
  ctx.strokeStyle = phosphorOn ? 'rgba(52, 211, 153, 0.14)' : 'rgba(56, 189, 248, 0.08)';
  ctx.lineWidth = 1;
  for (const hs of ringHexSteps) {
    const rr = hs * layout.spacing;
    ctx.beginPath();
    ctx.arc(radarPx.x, radarPx.y, rr, 0, TAU);
    ctx.stroke();
    if (!layout.isCompact && hs <= 12) {
      const labelX = radarPx.x + (playerSide === 'p2' ? -rr : rr);
      ctx.fillStyle = phosphorOn ? 'rgba(110, 231, 183, 0.46)' : 'rgba(148, 163, 184, 0.32)';
      ctx.font = '700 7.5px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`${hs * 2} NM`, labelX, radarPx.y - 4);
    }
  }

  // Subtle 30-degree bearing radial rays from own-ship PPI origin
  ctx.strokeStyle = phosphorOn ? 'rgba(52, 211, 153, 0.055)' : 'rgba(56, 189, 248, 0.04)';
  ctx.lineWidth = 0.85;
  const maxSweepR = Math.hypot(bw, bh) * 1.05;
  for (let deg = 0; deg < 360; deg += 30) {
    const a = (deg * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(radarPx.x, radarPx.y);
    ctx.lineTo(radarPx.x + Math.cos(a) * maxSweepR, radarPx.y + Math.sin(a) * maxSweepR);
    ctx.stroke();
  }

  // Luminous clockwise P39 CRT phosphor sweep arm + velvety zero-band persistence wedge!
  const sweepNorm = computeFlirSweepNorm(time, FLIR_RADAR_SWEEP_RPS);
  const sweepAng = sweepNorm * TAU;
  const tailSpan = phosphorOn ? 0.72 : 0.34;
  if (typeof ctx.createConicGradient === 'function') {
    const cg = ctx.createConicGradient(sweepAng - tailSpan, radarPx.x, radarPx.y);
    const spanFrac = tailSpan / TAU;
    const peakA = phosphorOn ? 0.16 : 0.048;
    cg.addColorStop(0, 'rgba(16, 185, 129, 0)');
    cg.addColorStop(spanFrac * 0.45, `rgba(34, 211, 138, ${(peakA * 0.24).toFixed(4)})`);
    cg.addColorStop(spanFrac * 0.82, `rgba(52, 235, 145, ${(peakA * 0.65).toFixed(4)})`);
    cg.addColorStop(spanFrac, `rgba(110, 255, 185, ${peakA.toFixed(4)})`);
    cg.addColorStop(Math.min(1, spanFrac + 0.002), 'rgba(16, 185, 129, 0)');
    cg.addColorStop(1, 'rgba(16, 185, 129, 0)');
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
      const alpha = (phosphorOn ? 0.145 : 0.045) * decay;
      ctx.fillStyle = `rgba(52, 235, 145, ${alpha.toFixed(4)})`;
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
  beamGrad.addColorStop(0, phosphorOn ? 'rgba(220, 255, 236, 0.72)' : 'rgba(134, 239, 172, 0.25)');
  beamGrad.addColorStop(0.25, phosphorOn ? 'rgba(74, 255, 158, 0.56)' : 'rgba(52, 211, 153, 0.18)');
  beamGrad.addColorStop(1, 'rgba(16, 185, 129, 0.08)');
  ctx.strokeStyle = beamGrad;
  ctx.lineWidth = phosphorOn ? 2.0 : 1.1;
  ctx.beginPath();
  ctx.moveTo(radarPx.x, radarPx.y);
  ctx.lineTo(radarPx.x + Math.cos(sweepAng) * maxSweepR, radarPx.y + Math.sin(sweepAng) * maxSweepR);
  ctx.stroke();

  ctx.restore(); // end bezel clip

  // Board perimeter brass bezel frame
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.28)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx, by, bw, bh);

  // Chart title stamp in upper-left bezel (full CIC table view)
  if (!layout.isCompact) {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.58)';
    ctx.font = '700 9px Orbitron, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(map.title || 'CIC CHART 86-A', bx + 8, by - 6);
    ctx.textAlign = 'right';
    ctx.fillText(phosphorOn ? 'AN/SPS-48E P39 PHOSPHOR PPI • 1 HEX = 2.0 NM' : '1 HEX = 2.0 NM • 6-WAY VECTOR GRID', bx + bw - 8, by - 6);
  }
  ctx.restore();
}

/**
 * Steps and draws real P7/P39 CRT phosphor radar returns whenever the clockwise
 * CIC sweep beam crosses hostile units, carriers, or sea platforms.
 */
function stepAndDrawCicPhosphorReturns(ctx, layout, state, ui, poseByUnit, time) {
  const st = ui && ui.cicPhosphorState;
  if (!st || (ui && ui.cicPhosphorEnabled === false)) return;

  const playerSide = (ui && ui.playerSide) || 'p1';
  const radarU = getPlayerRadarOriginUnit(state.map, playerSide);
  const radarPx = unitPosToPixel(radarU.x, radarU.y, layout);

  const currSweepNorm = computeFlirSweepNorm(time, FLIR_RADAR_SWEEP_RPS);
  const dt = st.initialized ? Math.max(0, Math.min(0.15, time - st.lastTime)) : 0.016;
  const isFirst = !st.initialized || (time - st.lastTime) < -0.02 || (time - st.lastTime) > 1.8;
  const deltaTurns = isFirst ? 0 : Math.max(0, (time - st.lastTime) * FLIR_RADAR_SWEEP_RPS);

  // 1. Age & prune expired phosphor returns
  for (let i = st.returns.length - 1; i >= 0; i--) {
    st.returns[i].age += dt;
    if (st.returns[i].age >= st.returns[i].maxAge) {
      st.returns.splice(i, 1);
    }
  }

  const evalContact = (key, ux, uy, { rcs, isHostile, isPainted, maxAge }) => {
    const dx = ux - radarU.x;
    const dy = uy - radarU.y;
    const bearingNorm = computeTargetBearingNorm(dx, dy);
    let initialAge = -1;
    if (isFirst) {
      const lag = (currSweepNorm - bearingNorm + 1) % 1;
      if (lag <= 0.48) initialAge = lag / FLIR_RADAR_SWEEP_RPS;
    } else {
      const lag = didRadarSweepCross(st.lastSweepNorm, currSweepNorm, bearingNorm, deltaTurns);
      if (lag >= 0) initialAge = lag / FLIR_RADAR_SWEEP_RPS;
    }
    if (initialAge < 0 || initialAge >= maxAge) return;

    const prev = st.lastPaintByKey.get(key);
    if (prev && (time - prev.time) < 0.55) return;

    let hasPrev = false;
    let prevUx = ux;
    let prevUy = uy;
    if (prev && (time - prev.time) <= maxAge * 2.0) {
      const moved = Math.hypot(ux - prev.ux, uy - prev.uy);
      if (moved >= 0.25) {
        hasPrev = true;
        prevUx = prev.ux;
        prevUy = prev.uy;
      }
    }
    st.lastPaintByKey.set(key, { ux, uy, time });
    st.returns.push({
      key,
      ux,
      uy,
      prevUx,
      prevUy,
      hasPrev,
      rcs,
      isHostile,
      isPainted,
      age: initialAge,
      maxAge
    });
    if (st.returns.length > 64) st.returns.shift();
  };

  // Evaluate all alive aircraft (hostiles get bold P39 curved PPI echoes; friendlies get subtle IFF chirp!)
  for (const u of state.units) {
    const pose = poseByUnit.get(u.id);
    if (!pose || !pose.alive) continue;
    const up = pixelToUnitPos(pose.x, pose.y, layout);
    const isHostile = u.side !== playerSide;
    const isHeavy = u.sheet.aircraftId === 'ac130' || u.sheet.aircraftId === 'a6' || u.sheet.aircraftId === 'e2c';
    evalContact(`u:${u.id}`, up.x, up.y, {
      rcs: isHeavy ? 'heavy' : 'fighter',
      isHostile,
      isPainted: Boolean(u.statuses && u.statuses.painted > 0),
      maxAge: isHostile ? 3.35 : 1.65
    });
  }

  // Evaluate hostile Carrier Task Force as high-RCS surface return!
  for (const car of (state.map.carriers || [])) {
    if (car.side === playerSide) continue;
    const cu = hexToUnitPos(car.col, car.row);
    evalContact(`car:${car.col},${car.row}`, cu.x, cu.y, {
      rcs: 'carrier',
      isHostile: true,
      isPainted: false,
      maxAge: 3.50
    });
  }

  st.initialized = true;
  st.lastTime = time;
  st.lastSweepNorm = currSweepNorm;

  // 2. Render luminous P7/P39 CRT phosphor returns with additive blending!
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

    // Subtle prior-sweep history track vector when a hostile moved between turns!
    if (ret.hasPrev && ret.isHostile && persist > 0.14) {
      const prevPt = unitPosToPixel(ret.prevUx, ret.prevUy, layout);
      ctx.save();
      ctx.strokeStyle = `rgba(52, 211, 153, ${(0.28 * persist).toFixed(3)})`;
      ctx.lineWidth = 1.2 * rScale;
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      ctx.moveTo(prevPt.x, prevPt.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    }

    // Soft CRT phosphor radial glass bloom
    const baseR = (ret.rcs === 'carrier' ? 28 : (ret.rcs === 'heavy' ? 21 : 17)) * rScale;
    const bloomR = baseR * (ret.isHostile ? (1.55 + flash * 0.95) : (1.1 + flash * 0.55));
    const g = ctx.createRadialGradient(pt.x, pt.y, 1, pt.x, pt.y, bloomR);
    const boost = ret.isHostile ? (ret.isPainted ? 1.15 : 1.0) : 0.42;
    const cCore = Math.min(0.75, (0.28 * persist + 0.46 * flash) * boost);
    const cMid = Math.min(0.55, (0.24 * persist + 0.26 * flash) * boost);
    g.addColorStop(0, ret.isHostile ? `rgba(195, 255, 222, ${cCore.toFixed(3)})` : `rgba(186, 230, 253, ${cCore.toFixed(3)})`);
    g.addColorStop(0.36, ret.isHostile ? `rgba(48, 255, 148, ${cMid.toFixed(3)})` : `rgba(56, 189, 248, ${cMid.toFixed(3)})`);
    g.addColorStop(1, 'rgba(16, 185, 118, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, bloomR, 0, TAU);
    ctx.fill();

    // Authentic curved PPI beamwidth echo arc concentric with CVN-65 radar origin!
    if (ret.isHostile && rangePx >= 24) {
      const arcLen = (ret.rcs === 'carrier' ? 40 : (ret.rcs === 'heavy' ? 30 : 24)) * rScale;
      const halfArc = Math.min(0.28, Math.max(0.036, (arcLen * 0.5) / rangePx));
      const a0 = bearingRad - halfArc;
      const a1 = bearingRad + halfArc;
      const thick = (ret.rcs === 'carrier' ? 5.4 : 4.2) * rScale * (1 + flash * 0.35);
      const bodyA = Math.min(0.90, (0.64 * persist + 0.36 * flash) * boost);
      const coreA = Math.min(0.95, (0.40 * persist + 0.56 * flash) * boost);

      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(64, 245, 142, ${bodyA.toFixed(3)})`;
      ctx.lineWidth = thick;
      ctx.beginPath();
      ctx.arc(radarPx.x, radarPx.y, rangePx, a0, a1);
      ctx.stroke();

      ctx.strokeStyle = `rgba(226, 255, 240, ${coreA.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, thick * 0.38);
      ctx.beginPath();
      ctx.arc(radarPx.x, radarPx.y, rangePx, a0 + halfArc * 0.16, a1 - halfArc * 0.16);
      ctx.stroke();

      // Carrier high-RCS dual range-harmonic echo
      if (ret.rcs === 'carrier') {
        ctx.strokeStyle = `rgba(48, 240, 148, ${(0.32 * persist + 0.20 * flash).toFixed(3)})`;
        ctx.lineWidth = 1.6 * rScale;
        ctx.beginPath();
        ctx.arc(radarPx.x, radarPx.y, rangePx + 6 * rScale, a0 + halfArc * 0.12, a1 - halfArc * 0.12);
        ctx.stroke();
      }
    }

    // Electron-beam ignition ping ripple + cross-glint during first 320ms!
    if (ret.age < 0.32) {
      const u = ret.age / 0.32;
      const inv = 1 - u;
      const ringR = baseR * 0.45 + u * (baseR * 1.45);
      ctx.strokeStyle = ret.isHostile
        ? `rgba(167, 243, 208, ${(inv * inv * 0.75).toFixed(3)})`
        : `rgba(186, 230, 253, ${(inv * inv * 0.48).toFixed(3)})`;
      ctx.lineWidth = (0.8 + inv * 1.6) * rScale;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, ringR, 0, TAU);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawHexTerrainAndGrid(ctx, layout, map, napalmHexes, time) {
  const islandSet = new Set((map.islands || []).map((h) => hexKey(h.col, h.row)));
  const cloudSet = new Set((map.clouds || []).map((h) => hexKey(h.col, h.row)));
  const carrierByKey = new Map((map.carriers || []).map((c) => [hexKey(c.col, c.row), c]));
  const napalmByKey = new Map((napalmHexes || []).map((n) => [hexKey(n.col, n.row), n]));

  const r = layout.hexSize;

  for (let row = 0; row < layout.rows; row++) {
    for (let col = 0; col < layout.cols; col++) {
      const p = hexToPixel(col, row, r, layout.originX, layout.originY);
      const k = hexKey(col, row);
      const isIsland = islandSet.has(k);
      const isCloud = cloudSet.has(k);
      const carrier = carrierByKey.get(k);
      const napalm = napalmByKey.get(k);

      traceHexPath(ctx, p.x, p.y, r - 0.8);

      if (isIsland) {
        ctx.fillStyle = map.theme === 'hormuz' ? 'rgba(120, 74, 42, 0.54)' : 'rgba(30, 82, 76, 0.48)';
        ctx.fill();
        ctx.strokeStyle = map.theme === 'hormuz' ? 'rgba(245, 158, 11, 0.48)' : 'rgba(52, 211, 153, 0.40)';
        ctx.lineWidth = 1.25;
        ctx.stroke();

        // Inner topographic contour ring
        traceHexPath(ctx, p.x, p.y, r * 0.56);
        ctx.strokeStyle = map.theme === 'hormuz' ? 'rgba(251, 191, 36, 0.35)' : 'rgba(110, 231, 183, 0.30)';
        ctx.lineWidth = 1;
        ctx.stroke();

        if (r >= 19) {
          ctx.fillStyle = 'rgba(253, 230, 138, 0.62)';
          ctx.font = `700 ${Math.max(7, Math.round(r * 0.24))}px Orbitron, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('DECK +1', p.x, p.y);
        }
      } else {
        ctx.fillStyle = carrier
          ? (carrier.side === 'p1' ? 'rgba(14, 116, 144, 0.22)' : 'rgba(159, 18, 57, 0.22)')
          : 'rgba(15, 23, 42, 0.22)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      if (carrier) {
        const carImg = getCachedSprite('assets/sprite_carrier.png');
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(carrier.side === 'p1' ? Math.PI * 0.5 : -Math.PI * 0.5);
        ctx.globalAlpha = 0.55;
        if (carImg) {
          const cw = r * 0.85;
          const ch = r * 1.45;
          ctx.drawImage(carImg, -cw * 0.5, -ch * 0.5, cw, ch);
        } else {
          ctx.fillStyle = carrier.side === 'p1' ? '#38bdf8' : '#fb7185';
          ctx.fillRect(-r * 0.2, -r * 0.45, r * 0.4, r * 0.9);
        }
        ctx.restore();
      }

      if (isCloud) {
        ctx.save();
        const drift = Math.sin(time * 0.9 + col + row) * 2.2;
        const cg = ctx.createRadialGradient(p.x + drift, p.y, 2, p.x + drift, p.y, r * 0.85);
        cg.addColorStop(0, 'rgba(224, 242, 254, 0.26)');
        cg.addColorStop(0.65, 'rgba(148, 163, 184, 0.14)');
        cg.addColorStop(1, 'rgba(148, 163, 184, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(p.x + drift, p.y, r * 0.85, 0, Math.PI * 2);
        ctx.fill();

        if (r >= 19) {
          ctx.fillStyle = 'rgba(224, 242, 254, 0.58)';
          ctx.font = `700 ${Math.max(7, Math.round(r * 0.22))}px Orbitron, sans-serif`;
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
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = `900 ${Math.max(7, Math.round(r * 0.24))}px Orbitron, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🔥 ${napalm.turnsLeft}T`, p.x, p.y);
      }

      // Faint CIC hex coordinate micro-label on alternate hexes
      if ((col + row) % 3 === 0 && !isIsland && !carrier && !napalm && r >= 22) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.19)';
        ctx.font = '600 7px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(`${String(col).padStart(2, '0')}${String(row).padStart(2, '0')}`, p.x, p.y + r * 0.78);
      }
    }
  }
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

      // Ghost arrival silhouette + heading arrow at destination hex
      const end = ord.path[ord.path.length - 1];
      const ep = hexToPixel(end.col, end.row, r, layout.originX, layout.originY);
      const endRad = facingToRad(ord.destFacing !== undefined ? ord.destFacing : end.facing);
      ctx.translate(ep.x, ep.y);
      ctx.rotate(endRad);
      ctx.fillStyle = isSel ? 'rgba(52, 211, 153, 0.85)' : 'rgba(56, 189, 248, 0.55)';
      ctx.beginPath();
      ctx.moveTo(r * 0.44, 0);
      ctx.lineTo(-r * 0.24, -r * 0.24);
      ctx.lineTo(-r * 0.10, 0);
      ctx.lineTo(-r * 0.24, r * 0.24);
      ctx.closePath();
      ctx.fill();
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

  // Altitude badge (top-right) & status pips (top-left) — shown in full CIC view
  if (r >= 19) {
    const altTxt = altitude === 1 ? 'A20' : 'DCK';
    ctx.font = `900 ${Math.max(7, Math.round(r * 0.24))}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
    ctx.beginPath();
    ctx.roundRect(r * 0.22, -r * 0.78, 22, 11, 3);
    ctx.fill();
    ctx.fillStyle = altitude === 1 ? '#7dd3fc' : '#fbbf24';
    ctx.fillText(altTxt, r * 0.22 + 11, -r * 0.78 + 5.8);

    if (unit.statuses.painted > 0 || unit.statuses.jammed > 0 || unit.crits.starboardFlameout) {
      const stTxt = unit.statuses.jammed > 0 ? 'JAM' : (unit.statuses.painted > 0 ? 'PNT' : 'SMK');
      const stCol = unit.statuses.jammed > 0 ? '#c084fc' : (unit.statuses.painted > 0 ? '#34d399' : '#f97316');
      ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
      ctx.beginPath();
      ctx.roundRect(-r * 0.78, -r * 0.78, 23, 11, 3);
      ctx.fill();
      ctx.fillStyle = stCol;
      ctx.fillText(stTxt, -r * 0.78 + 11.5, -r * 0.78 + 5.8);
    }
  }

  // Callsign + Hull bar underneath token
  const bw = Math.max(r < 19 ? 18 : 30, r * 1.25);
  const bh = r < 19 ? 3 : 4;
  const by = r * 0.68;
  const hpRatio = Math.max(0, Math.min(1, hull / Math.max(1, maxHull)));
  ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
  ctx.fillRect(-bw * 0.5, by, bw, bh);
  ctx.fillStyle = hpRatio > 0.5 ? '#34d399' : (hpRatio > 0.25 ? '#fbbf24' : '#f43f5e');
  ctx.fillRect(-bw * 0.5, by, bw * hpRatio, bh);

  if (r >= 19) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = `800 ${Math.max(7.5, Math.round(r * 0.24))}px Orbitron, sans-serif`;
    ctx.fillText(unit.sheet.callsign.slice(0, 8), 0, by + 11);
  }

  ctx.restore();
}

/**
 * Main render pass for the Pit Boss CIC Plotting Board Canvas.
 * Handles both live Order Plotting (with flight envelope + interactive Brass Free-Ruler)
 * and Beat-by-Beat Animated WEGO Replay Playback.
 */
export function renderPitBossBoard(ctx, W, H, state, ui, time = 0) {
  if (!ctx || !state || !state.map) return null;
  const layout = computeBoardLayout(W, H, state.map.cols, state.map.rows);

  drawNauticalBackdrop(ctx, W, H, layout, state.map, time, ui);
  drawHexTerrainAndGrid(ctx, layout, state.map, state.napalmHexes, time);
  drawFlightEnvelopeAndPaths(ctx, layout, state, ui, time);

  // Active interactive Free-Ruler Preview (when plotting a special ability)
  if (ui.mode !== 'replay' && ui.activeRulerPreview) {
    drawFreeRulerOverlay(ctx, layout, state, ui.activeRulerPreview, time, true);
  }

  // Also show locked-in ruler preview for any unit whose order already uses its ruler special
  if (ui.mode !== 'replay' && ui.draftOrders && !ui.activeRulerPreview) {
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

    if (ev.type === 'move' && Array.isArray(ev.path) && ev.path.length >= 2) {
      ctx.save();
      ctx.strokeStyle = ev.useAfterburner ? 'rgba(251, 191, 36, 0.80)' : 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = ev.useAfterburner ? 3.2 : 2.0;
      ctx.beginPath();
      ev.path.forEach((pt, idx) => {
        const pp = hexToPixel(pt.col, pt.row, layout.hexSize, layout.originX, layout.originY);
        if (idx === 0) ctx.moveTo(pp.x, pp.y);
        else ctx.lineTo(pp.x, pp.y);
      });
      ctx.stroke();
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

  // Draw luminous P7/P39 CRT phosphor radar returns excited by the rotating sweep beam!
  stepAndDrawCicPhosphorReturns(ctx, layout, state, ui, poseByUnit, time);

  // Draw all alive aircraft tokens
  for (const unit of state.units) {
    const pose = poseByUnit.get(unit.id);
    if (!pose || !pose.alive) continue;
    const isSel = ui.mode !== 'replay' && unit.id === ui.selectedUnitId;
    const isTgt = ui.mode !== 'replay' && ui.selectedTargetUnitId === unit.id;
    const isHov = ui.hoverHex && unit.col === ui.hoverHex.col && unit.row === ui.hoverHex.row;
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
  }

  return layout;
}
