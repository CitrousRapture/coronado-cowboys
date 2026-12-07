// ============================================================
// FLIR GUN-CAM PHOSPHOR RADAR SWEEP RETURNS (P7/P39 CRT SCOPE)
// ============================================================
// Phase-locked to the clockwise WebGL2 FLIR radar sweep beam in PixiPostShaders.js:
// - As the sweep arm crosses each enemy (fighters, ships, bosses, boss turrets,
//   and Hormuz radar/bunker sites), it excites a glowing green CRT phosphor return.
// - Authentic dual-stage P7/P39 phosphor decay: fast mint-white electron-beam
//   ignition flash (~250ms) + long velvety emerald persistence (~3.35s, nearly a
//   full 3.57s sweep revolution) so old pings fade into dim ghosts right before
//   the next revolution repaints the target's new position.
// - Curved PPI range-arc beamwidth echoes, soft CRT glass bloom, subtle motion
//   track vectors from the prior sweep, and clear same-plane vs off-plane distinction.

import { getLivingBossSubsystems } from '../engine/weakspotGlint.js';

export const FLIR_RADAR_SWEEP_RPS = 0.28; // Clockwise revolutions per second (~3.571s/rev)

export const FLIR_RADAR_CFG = Object.freeze({
  maxReturns: 96,
  persistSec: 3.35,
  bossPersistSec: 3.55,
  subPersistSec: 2.85,
  sitePersistSec: 3.2,
  pingRippleSec: 0.32,
  rePaintGuardSec: 0.45,
  seedTrailFrac: 0.34,
  viewportMarginPx: 95
});

const TAU = Math.PI * 2;
const INV_TAU = 1 / TAU;

function wrap01(v) {
  const f = v - Math.floor(v);
  return f < 0 ? f + 1 : f;
}

/**
 * Returns the normalized [0, 1) clockwise sweep angle for `time`, matching
 * GLSL `fract(time * 0.28 - (atan(y, x) * 0.15915494)) == 0`.
 * 0.0 = East (3 o'clock), 0.25 = South (6 o'clock), 0.5 = West, 0.75 = North.
 */
export function computeFlirSweepNorm(time, rps = FLIR_RADAR_SWEEP_RPS) {
  const t = Number.isFinite(time) ? time : 0;
  const r = Number.isFinite(rps) && rps > 0 ? rps : FLIR_RADAR_SWEEP_RPS;
  return wrap01(t * r);
}

/**
 * Returns the normalized [0, 1) clockwise bearing of vector (dx, dy) from scope center.
 */
export function computeTargetBearingNorm(dx, dy) {
  return wrap01(Math.atan2(dy, dx) * INV_TAU);
}

/**
 * Checks whether a clockwise radar sweep advancing by `deltaTurns` to `currNorm`
 * crossed `targetNorm` during the step. Returns the lag in turns [0..deltaTurns]
 * since the leading edge passed the target, or -1 if not crossed.
 */
export function didRadarSweepCross(prevNorm, currNorm, targetNorm, deltaTurns) {
  const d = Number(deltaTurns);
  if (!Number.isFinite(d) || d <= 0) return -1;
  if (d >= 1) return 0;
  const lag = wrap01(currNorm - targetNorm);
  return lag <= d + 1e-6 ? lag : -1;
}

/**
 * Dual-stage P7 / P39 military radar CRT phosphor decay curve:
 * - `flash`: sharp mint-white electron-beam excitation (~0.25s)
 * - `persist`: long velvety emerald-green CRT afterglow over `maxAge`
 */
export function computePhosphorDecay(age, maxAge = FLIR_RADAR_CFG.persistSec) {
  const a = Math.max(0, Number(age) || 0);
  const m = Math.max(0.2, Number(maxAge) || FLIR_RADAR_CFG.persistSec);
  if (a >= m) return { flash: 0, persist: 0, total: 0 };
  const flash = Math.exp(-a * 7.2);
  const persist = Math.pow(Math.max(0, 1 - a / m), 1.55);
  return {
    flash,
    persist,
    total: Math.min(1.0, persist * 0.78 + flash * 0.62)
  };
}

export function createFlirRadarState() {
  return {
    initialized: false,
    lastTime: 0,
    lastSweepNorm: 0,
    returns: [],
    lastPaintByRef: new WeakMap(),
    stats: { painted: 0, activeCount: 0 }
  };
}

export function resetFlirRadarState(st) {
  if (!st) return;
  st.initialized = false;
  st.lastTime = 0;
  st.lastSweepNorm = 0;
  st.returns.length = 0;
  st.lastPaintByRef = new WeakMap();
  st.stats.activeCount = 0;
}

function classifyEnemyRcs(e) {
  if (!e) return { rcs: 'fighter', baseR: 16, maxAge: FLIR_RADAR_CFG.persistSec };
  if (e.type === 'boss') {
    return {
      rcs: 'boss',
      baseR: Math.max(38, Math.min(72, (Number(e.r) || 64) * 0.64)),
      maxAge: FLIR_RADAR_CFG.bossPersistSec
    };
  }
  const rad = Number(e.r) || 18;
  if (rad >= 28 || e.type === 'ship' || e.type === 'cruiser' || e.type === 'bomber' || e.type === 'heavy') {
    return {
      rcs: 'heavy',
      baseR: Math.max(22, Math.min(36, rad * 0.82)),
      maxAge: FLIR_RADAR_CFG.persistSec
    };
  }
  return {
    rcs: 'fighter',
    baseR: Math.max(13, Math.min(22, rad * 0.85)),
    maxAge: FLIR_RADAR_CFG.persistSec
  };
}

function pushReturnPing(st, entry) {
  if (st.returns.length >= FLIR_RADAR_CFG.maxReturns) {
    // Evict oldest non-boss return first to preserve boss signatures in massive swarms
    let evictIdx = 0;
    let oldestAge = -1;
    for (let i = 0; i < st.returns.length; i++) {
      const r = st.returns[i];
      const score = r.age + (r.rcs === 'boss' ? -1.5 : 0);
      if (score > oldestAge) {
        oldestAge = score;
        evictIdx = i;
      }
    }
    st.returns.splice(evictIdx, 1);
  }
  st.returns.push(entry);
  st.stats.painted++;
}

/**
 * Advances active FLIR phosphor returns and paints fresh returns whenever the
 * clockwise radar sweep beam crosses an on-screen enemy, boss turret, or radar site.
 * Returns the number of newly painted contacts this frame.
 */
export function stepFlirRadarReturns(st, {
  active = false,
  time = 0,
  dt = 0.016,
  enemies = [],
  corridor = null,
  camX = 0,
  camY = 0,
  W = 1280,
  H = 720,
  playerPlane = 1,
  isSuper = false
} = {}) {
  if (!st) return 0;
  if (!active) {
    if (st.initialized || st.returns.length > 0) {
      resetFlirRadarState(st);
    }
    return 0;
  }

  const nowTime = Number.isFinite(time) ? time : 0;
  const stepDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));

  // 1. Age and prune expired CRT phosphor returns in-place
  for (let i = st.returns.length - 1; i >= 0; i--) {
    const r = st.returns[i];
    r.age += stepDt;
    if (r.age >= r.maxAge) {
      st.returns.splice(i, 1);
    }
  }

  const currSweepNorm = computeFlirSweepNorm(nowTime);
  const deltaTime = nowTime - st.lastTime;
  const isFirstOrReset = !st.initialized || deltaTime < -0.02 || deltaTime > 1.8;
  const deltaTurns = isFirstOrReset ? 0 : Math.max(0, deltaTime * FLIR_RADAR_SWEEP_RPS);

  const halfW = (Number(W) || 1280) * 0.5 + FLIR_RADAR_CFG.viewportMarginPx;
  const halfH = (Number(H) || 720) * 0.5 + FLIR_RADAR_CFG.viewportMarginPx;

  let paintedThisFrame = 0;

  const evalContact = (refObj, wx, wy, { rcs, baseR, maxAge, samePlane }) => {
    const dx = wx - camX;
    const dy = wy - camY;
    if (Math.abs(dx) > halfW || Math.abs(dy) > halfH) return;

    const rangePx = Math.hypot(dx, dy);
    const bearingRad = Math.atan2(dy, dx);
    const bearingNorm = wrap01(bearingRad * INV_TAU);

    let initialAge = -1;
    if (isFirstOrReset) {
      // Seed contacts already sitting inside the glowing trailing sweep wedge so FLIR wakes up alive!
      const trailLag = wrap01(currSweepNorm - bearingNorm);
      if (trailLag <= FLIR_RADAR_CFG.seedTrailFrac) {
        initialAge = trailLag / FLIR_RADAR_SWEEP_RPS;
      }
    } else {
      const lagTurns = didRadarSweepCross(st.lastSweepNorm, currSweepNorm, bearingNorm, deltaTurns);
      if (lagTurns >= 0) {
        initialAge = lagTurns / FLIR_RADAR_SWEEP_RPS;
      }
    }

    if (initialAge < 0 || initialAge >= maxAge) return;

    // Prevent rapid double-paints from numerical boundary jitter or fast retrograde orbits
    const prevRec = refObj ? st.lastPaintByRef.get(refObj) : null;
    if (prevRec && (nowTime - prevRec.time) < FLIR_RADAR_CFG.rePaintGuardSec) {
      return;
    }

    let hasPrev = false;
    let prevX = wx;
    let prevY = wy;
    if (prevRec && (nowTime - prevRec.time) <= maxAge * 1.35) {
      const moved = Math.hypot(wx - prevRec.x, wy - prevRec.y);
      if (moved >= 10 && moved <= 340) {
        hasPrev = true;
        prevX = prevRec.x;
        prevY = prevRec.y;
      }
    }

    if (refObj) {
      st.lastPaintByRef.set(refObj, { x: wx, y: wy, time: nowTime });
    }

    pushReturnPing(st, {
      paintX: wx,
      paintY: wy,
      prevX,
      prevY,
      hasPrev,
      bearingRad,
      rangePx,
      rcs,
      baseR,
      samePlane,
      age: initialAge,
      maxAge
    });
    paintedThisFrame++;
  };

  // 2. Scan all living enemies + alive multi-part boss turrets/subsystems
  if (Array.isArray(enemies)) {
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.hp <= 0) continue;
      const samePlane = Boolean(isSuper || e.dualPlaneTarget || e.plane === playerPlane);
      const spec = classifyEnemyRcs(e);
      evalContact(e, e.x, e.y, { ...spec, samePlane });

      // Multi-part bosses also excite distinct smaller phosphor hits on each living turret!
      if (e.type === 'boss') {
        const subs = getLivingBossSubsystems(e, { playerPlane, isSuper: true });
        for (let j = 0; j < subs.length; j++) {
          const sub = subs[j];
          if (!sub || !Number.isFinite(sub.wx) || !Number.isFinite(sub.wy)) continue;
          const subSamePlane = Boolean(
            isSuper ||
            e.dualPlaneTarget ||
            (Number.isFinite(sub.plane) ? sub.plane === playerPlane : e.plane === playerPlane)
          );
          evalContact(sub, sub.wx, sub.wy, {
            rcs: 'subsystem',
            baseR: 13,
            maxAge: FLIR_RADAR_CFG.subPersistSec,
            samePlane: subSamePlane
          });
        }
      }
    }
  }

  // 3. Optional Level 2 Strait of Hormuz hostile rim radars & AA bunkers
  if (corridor) {
    const rimRadars = corridor.rimRadars;
    if (Array.isArray(rimRadars)) {
      for (let i = 0; i < rimRadars.length; i++) {
        const rad = rimRadars[i];
        if (!rad || rad.alive === false) continue;
        evalContact(rad, rad.x, rad.y, {
          rcs: 'site',
          baseR: 19,
          maxAge: FLIR_RADAR_CFG.sitePersistSec,
          samePlane: Boolean(isSuper || playerPlane === 0)
        });
      }
    }
    const forts = corridor.fortifications;
    if (Array.isArray(forts)) {
      for (let i = 0; i < forts.length; i++) {
        const ft = forts[i];
        if (!ft || ft.alive === false) continue;
        evalContact(ft, ft.x, ft.y, {
          rcs: 'site',
          baseR: 17,
          maxAge: FLIR_RADAR_CFG.sitePersistSec,
          samePlane: Boolean(isSuper || playerPlane === 0)
        });
      }
    }
  }

  st.initialized = true;
  st.lastTime = nowTime;
  st.lastSweepNorm = currSweepNorm;
  st.stats.activeCount = st.returns.length;
  return paintedThisFrame;
}

/**
 * Renders glowing green P7/P39 CRT phosphor radar returns in world space.
 * Uses additive ('lighter') blending so swept targets ignite with authentic
 * mint-white fluorescence fading smoothly into persistent emerald phosphor glow.
 */
export function drawFlirRadarReturns(ctx, st, {
  time = 0,
  camX = 0,
  camY = 0,
  W = 1280,
  H = 720,
  fallbackSweep = false
} = {}) {
  if (!ctx || !st || !st.initialized) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Optional Canvas 2D fallback sweep trace ONLY when WebGL2 post-shader is unavailable
  if (fallbackSweep) {
    const sweepAng = computeFlirSweepNorm(time) * TAU;
    const sweepLen = Math.hypot(W, H) * 0.62;
    ctx.save();
    ctx.translate(camX, camY);
    const beamGrad = ctx.createLinearGradient(0, 0, Math.cos(sweepAng) * sweepLen, Math.sin(sweepAng) * sweepLen);
    beamGrad.addColorStop(0, 'rgba(134, 239, 172, 0.04)');
    beamGrad.addColorStop(0.15, 'rgba(134, 239, 172, 0.34)');
    beamGrad.addColorStop(1, 'rgba(52, 211, 153, 0.16)');
    ctx.strokeStyle = beamGrad;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sweepAng) * 26, Math.sin(sweepAng) * 26);
    ctx.lineTo(Math.cos(sweepAng) * sweepLen, Math.sin(sweepAng) * sweepLen);
    ctx.stroke();
    ctx.restore();
  }

  const list = st.returns;
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    const { flash, persist } = computePhosphorDecay(r.age, r.maxAge);
    if (persist <= 0.01 && flash <= 0.01) continue;

    const planeScale = (r.samePlane ? 1.0 : 0.56) * (r.rcs === 'subsystem' ? 0.72 : 1.0);
    const x = r.paintX;
    const y = r.paintY;
    const baseR = r.baseR;

    // 1. Faint CRT previous-sweep track vector for moving enemies
    if (r.hasPrev && persist > 0.12) {
      ctx.save();
      ctx.strokeStyle = `rgba(34, 211, 128, ${(0.22 * persist * planeScale).toFixed(3)})`;
      ctx.lineWidth = r.rcs === 'boss' ? 1.6 : 1.15;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(r.prevX, r.prevY);
      ctx.lineTo(x, y);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Soft CRT glass phosphor radial bloom (rich P39 emerald-green glow without white blowout)
    const bloomMult = r.rcs === 'boss' ? 1.55 : (r.rcs === 'subsystem' ? 1.45 : 1.95);
    const bloomR = baseR * (bloomMult + flash * 1.05);
    const bloomGrad = ctx.createRadialGradient(x, y, 1, x, y, bloomR);
    const bossTame = r.rcs === 'boss' ? 0.78 : 1.0;
    const cCore = Math.min(0.76, (0.28 * persist + 0.44 * flash) * planeScale * bossTame);
    const cMid = Math.min(0.58, (0.24 * persist + 0.28 * flash) * planeScale * bossTame);
    const cOut = Math.min(0.28, (0.10 * persist + 0.09 * flash) * planeScale * bossTame);
    bloomGrad.addColorStop(0, `rgba(187, 255, 216, ${cCore.toFixed(3)})`);
    bloomGrad.addColorStop(0.30, r.samePlane
      ? `rgba(48, 255, 148, ${cMid.toFixed(3)})`
      : `rgba(45, 212, 191, ${cMid.toFixed(3)})`);
    bloomGrad.addColorStop(0.70, `rgba(16, 185, 118, ${cOut.toFixed(3)})`);
    bloomGrad.addColorStop(1, 'rgba(16, 185, 118, 0)');
    ctx.fillStyle = bloomGrad;
    ctx.beginPath();
    ctx.arc(x, y, bloomR, 0, TAU);
    ctx.fill();

    // 3. Curved PPI radar beamwidth echo arc concentric with scope range ring
    const arcThick = (r.rcs === 'boss' ? 6.8 : (r.rcs === 'heavy' ? 5.8 : (r.rcs === 'subsystem' ? 3.5 : 5.0))) *
      (1 + flash * 0.38);
    const bodyAlpha = Math.min(0.92, (0.66 * persist + 0.38 * flash) * planeScale);
    const coreAlpha = Math.min(0.95, (0.42 * persist + 0.56 * flash) * planeScale * bossTame);

    ctx.lineCap = 'round';
    if (r.rangePx >= 42) {
      const originX = x - Math.cos(r.bearingRad) * r.rangePx;
      const originY = y - Math.sin(r.bearingRad) * r.rangePx;
      const desiredArcLen = r.rcs === 'boss'
        ? Math.min(90, baseR * 1.42)
        : (r.rcs === 'heavy' ? 34 : (r.rcs === 'subsystem' ? 14 : 24));
      const halfArcRad = Math.min(0.34, Math.max(0.035, (desiredArcLen * 0.5) / r.rangePx));
      const a0 = r.bearingRad - halfArcRad;
      const a1 = r.bearingRad + halfArcRad;

      // Wide glowing P39 emerald phosphor echo body
      if (!r.samePlane) {
        ctx.save();
        ctx.setLineDash([5, 4]);
      }
      ctx.strokeStyle = r.samePlane
        ? `rgba(64, 245, 142, ${bodyAlpha.toFixed(3)})`
        : `rgba(45, 212, 191, ${bodyAlpha.toFixed(3)})`;
      ctx.lineWidth = arcThick;
      ctx.beginPath();
      ctx.arc(originX, originY, r.rangePx, a0, a1);
      ctx.stroke();

      // Hot mint-white inner phosphor filament
      ctx.strokeStyle = `rgba(220, 255, 236, ${coreAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.4, arcThick * 0.38);
      ctx.beginPath();
      ctx.arc(originX, originY, r.rangePx, a0 + halfArcRad * 0.16, a1 - halfArcRad * 0.16);
      ctx.stroke();
      if (!r.samePlane) {
        ctx.restore();
      }

      // Boss high-RCS dual range-harmonic echo arcs
      if (r.rcs === 'boss') {
        const harmAlpha = Math.min(0.48, (0.30 * persist + 0.22 * flash) * planeScale);
        ctx.strokeStyle = `rgba(48, 240, 148, ${harmAlpha.toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(originX, originY, r.rangePx + 11, a0 + halfArcRad * 0.1, a1 - halfArcRad * 0.1);
        ctx.stroke();
        if (r.rangePx > 56) {
          ctx.beginPath();
          ctx.arc(originX, originY, r.rangePx - 9, a0 + halfArcRad * 0.2, a1 - halfArcRad * 0.2);
          ctx.stroke();
        }
      }
    } else {
      // Very close-in target near center: crisp luminous phosphor dot
      ctx.fillStyle = `rgba(74, 222, 128, ${bodyAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, arcThick * 0.85, 0, TAU);
      ctx.fill();
      ctx.fillStyle = `rgba(236, 253, 245, ${coreAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, arcThick * 0.42, 0, TAU);
      ctx.fill();
    }

    // 4. Crisp contact ignition ping ripple & cross-glint during the first ~320ms of beam strike!
    if (r.age < FLIR_RADAR_CFG.pingRippleSec) {
      const u = Math.max(0, Math.min(1, r.age / FLIR_RADAR_CFG.pingRippleSec));
      const inv = 1 - u;
      const ringR = baseR * 0.42 + u * (baseR * 1.45 + 18);
      const ringA = inv * inv * 0.72 * planeScale;
      ctx.strokeStyle = `rgba(167, 243, 208, ${ringA.toFixed(3)})`;
      ctx.lineWidth = 0.8 + inv * 1.8;
      ctx.beginPath();
      ctx.arc(x, y, ringR, 0, TAU);
      ctx.stroke();

      // Quick electron-beam sparkle flash right at contact center (first ~160ms)
      if (u < 0.52) {
        const sparkEnv = (1 - u / 0.52) * planeScale;
        const spLen = (r.rcs === 'boss' ? 24 : 13) * (0.65 + 0.55 * sparkEnv);
        ctx.strokeStyle = `rgba(236, 253, 245, ${(0.88 * sparkEnv).toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x - spLen, y); ctx.lineTo(x + spLen, y);
        ctx.moveTo(x, y - spLen * 0.75); ctx.lineTo(x, y + spLen * 0.75);
        ctx.stroke();
      }
    }

    // 5. Crisp tactical phosphor micro-pip (solid bright dot for same-plane, hollow diamond for bosses/off-plane)
    if (persist > 0.16) {
      const pipA = Math.min(0.85, (0.48 * persist + 0.35 * flash) * planeScale);
      if (r.rcs === 'boss') {
        const d = 8.5;
        ctx.strokeStyle = `rgba(187, 247, 208, ${pipA.toFixed(3)})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(x, y - d);
        ctx.lineTo(x + d, y);
        ctx.lineTo(x, y + d);
        ctx.lineTo(x - d, y);
        ctx.closePath();
        ctx.stroke();
      } else if (r.samePlane && r.rcs !== 'subsystem') {
        ctx.fillStyle = `rgba(236, 253, 245, ${pipA.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.3 + flash * 1.4, 0, TAU);
        ctx.fill();
      } else if (!r.samePlane && r.rcs !== 'subsystem') {
        ctx.strokeStyle = `rgba(94, 234, 212, ${(pipA * 0.85).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(x, y, 4.2, 0, TAU);
        ctx.stroke();
      }
    }
  }

  ctx.restore();
}
