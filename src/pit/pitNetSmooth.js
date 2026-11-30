// ============================================================
// THE PIT: LEAN WIRE SNAPSHOTS, 60 FPS INTERPOLATION & CLIENT PREDICTION
// ============================================================
// Pure shared netcode smoothing layer:
// - Server packs lean ~1.2 KB snapshots (85% smaller than full card JSON).
// - Client interpolates remote fighters & missiles smoothly at 60 FPS,
//   predicts local jet movement/turning/altitude swaps with gentle reconciliation,
//   and triggers authentic combat SFX by diffing authoritative server events.

const r1 = (n) => Math.round((Number(n) || 0) * 10) / 10;
const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let diff = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  return a + diff * t;
}

/**
 * Strips static card metadata from a Pit match state for ultra-light 30 Hz wire frames.
 */
export function buildLeanPitSnapshot(state) {
  const fighters = {};
  for (const pid of state.playerOrder || []) {
    const f = state.fighters[pid];
    if (!f) continue;
    fighters[pid] = {
      id: f.id,
      x: r1(f.x),
      y: r1(f.y),
      vx: r1(f.vx),
      vy: r1(f.vy),
      heading: r2(f.heading),
      plane: f.plane,
      hp: Math.ceil(f.hp),
      maxHp: f.maxHp,
      abFuel: r1(f.abFuel),
      abActive: Boolean(f.abActive),
      flares: f.flares,
      flareCd: r2(f.flareCd),
      swapCd: r2(f.swapCd),
      rollTimer: r2(f.rollTimer),
      invuln: r2(f.invuln),
      hitFlash: r2(f.hitFlash),
      kills: f.kills || 0,
      damageDealt: Math.round(f.damageDealt || 0),
      collectedCount: Array.isArray(f.collectedCards) ? f.collectedCards.length : (f.collectedCount || 0)
    };
  }

  return {
    lean: true,
    t: Date.now(),
    status: state.status,
    elapsed: r2(state.elapsed),
    playerOrder: state.playerOrder,
    storm: {
      phase: state.storm.phase,
      phaseLabel: state.storm.phaseLabel,
      radiusNM: r2(state.storm.radiusNM),
      radiusPx: r1(state.storm.radiusPx),
      openRadiusNM: state.storm.openRadiusNM,
      centerX: r1(state.storm.centerX),
      centerY: r1(state.storm.centerY)
    },
    fighters,
    pickups: (state.pickups || []).map((pk) => ({
      id: pk.id, x: r1(pk.x), y: r1(pk.y), r: pk.r, color: pk.color, short: pk.short
    })),
    projectiles: (state.projectiles || []).slice(-36).map((pr) => ({
      id: pr.id, owner: pr.owner, targetId: pr.targetId,
      x: r1(pr.x), y: r1(pr.y), vx: r1(pr.vx), vy: r1(pr.vy),
      color: pr.color, plane: pr.plane
    })),
    tracers: (state.tracers || []).slice(-28).map((tr) => ({
      x1: r1(tr.x1), y1: r1(tr.y1), x2: r1(tr.x2), y2: r1(tr.y2),
      color: tr.color, width: tr.width, life: r2(tr.life), maxLife: tr.maxLife
    })),
    rings: (state.rings || []).slice(-20).map((rg) => ({
      x: r1(rg.x), y: r1(rg.y), r: r1(rg.r), color: rg.color, life: r2(rg.life), maxLife: rg.maxLife
    })),
    particles: (state.particles || []).slice(-40).map((pt) => ({
      x: r1(pt.x), y: r1(pt.y), color: pt.color, size: r1(pt.size), life: r2(pt.life), maxLife: pt.maxLife
    })),
    floatingTexts: (state.floatingTexts || []).slice(-12),
    killFeed: (state.killFeed || []).slice(0, 5),
    screenShake: r1(state.screenShake || 0),
    bannerText: state.bannerText || '',
    bannerColor: state.bannerColor || '#fde047',
    bannerTimer: r2(state.bannerTimer || 0)
  };
}

/**
 * Merges a lean wire snapshot back into a full client match state (preserving static card/carrier data).
 */
export function hydrateLeanPitSnapshot(snap, baseMatch) {
  if (!snap) return baseMatch;
  if (!snap.lean) return snap;
  if (!baseMatch) return snap;

  const fighters = {};
  for (const pid of snap.playerOrder || baseMatch.playerOrder || []) {
    const prev = baseMatch.fighters && baseMatch.fighters[pid];
    const inc = snap.fighters && snap.fighters[pid];
    if (!inc) {
      if (prev) fighters[pid] = prev;
      continue;
    }
    fighters[pid] = {
      ...(prev || {}),
      ...inc,
      collectedCards: prev && Array.isArray(prev.collectedCards) ? prev.collectedCards : [],
      collectedCount: inc.collectedCount || 0
    };
  }

  return {
    ...baseMatch,
    status: snap.status,
    elapsed: snap.elapsed,
    playerOrder: snap.playerOrder || baseMatch.playerOrder,
    storm: { ...(baseMatch.storm || {}), ...(snap.storm || {}) },
    fighters,
    pickups: snap.pickups || [],
    projectiles: snap.projectiles || [],
    tracers: snap.tracers || [],
    rings: snap.rings || [],
    particles: snap.particles || [],
    floatingTexts: snap.floatingTexts || [],
    killFeed: snap.killFeed || [],
    screenShake: snap.screenShake || 0,
    bannerText: snap.bannerText || '',
    bannerColor: snap.bannerColor || '#fde047',
    bannerTimer: snap.bannerTimer || 0
  };
}

/**
 * Stateful 60 FPS netcode smoother for remote WebSocket clients:
 * - Buffers incoming snapshots and interpolates remote fighters + storm smoothly.
 * - Predicts local jet movement, turning, afterburner, and altitude swaps at 60 FPS.
 * - Emits combat SFX callbacks by diffing authoritative snapshot transitions.
 */
export function createPitNetSmoother({ interpDelayMs = 48 } = {}) {
  const buffer = [];
  let prevHydrated = null;
  let localPred = null;
  let lastRenderSnap = null;
  let lastTracerSfxTs = 0;

  function pushSnapshot(rawSnap, baseMatch, localId, sfxHooks = {}) {
    const now = performance.now ? performance.now() : Date.now();
    const hydrated = hydrateLeanPitSnapshot(rawSnap, baseMatch || prevHydrated);

    // Emit client-side combat SFX by diffing authoritative transitions
    if (prevHydrated && hydrated && sfxHooks) {
      const prevMe = prevHydrated.fighters && prevHydrated.fighters[localId];
      const nextMe = hydrated.fighters && hydrated.fighters[localId];

      if (prevMe && nextMe) {
        if (nextMe.hp < prevMe.hp && sfxHooks.onHit) sfxHooks.onHit('gun', nextMe);
        if (nextMe.flares < prevMe.flares && sfxHooks.onFlare) sfxHooks.onFlare(nextMe);
        if (nextMe.plane !== prevMe.plane && sfxHooks.onSwap) sfxHooks.onSwap(nextMe);
        if (nextMe.kills > prevMe.kills && sfxHooks.onSplash) sfxHooks.onSplash();
      }

      if ((hydrated.tracers || []).length > (prevHydrated.tracers || []).length && now - lastTracerSfxTs > 95) {
        lastTracerSfxTs = now;
        if (nextMe && nextMe.hp > 0 && sfxHooks.onGunFire) sfxHooks.onGunFire(nextMe);
      }

      const prevProjIds = new Set((prevHydrated.projectiles || []).map((p) => p.id));
      for (const pr of hydrated.projectiles || []) {
        if (pr.owner === localId && !prevProjIds.has(pr.id) && sfxHooks.onMissileFire) {
          sfxHooks.onMissileFire(nextMe || { id: localId });
          break;
        }
      }

      if (prevHydrated.storm && hydrated.storm && prevHydrated.storm.phase !== hydrated.storm.phase && sfxHooks.onKlaxon) {
        sfxHooks.onKlaxon();
      }
      if ((hydrated.pickups || []).length < (prevHydrated.pickups || []).length && sfxHooks.onPickup && nextMe) {
        sfxHooks.onPickup(null, nextMe);
      }
    }

    prevHydrated = hydrated;
    buffer.push({ recvMs: now, state: hydrated });
    while (buffer.length > 8) buffer.shift();

    // Gently initialize or reconcile local fighter prediction
    const srvMe = hydrated && hydrated.fighters && hydrated.fighters[localId];
    if (srvMe) {
      if (!localPred || srvMe.hp <= 0) {
        localPred = {
          x: srvMe.x, y: srvMe.y, vx: srvMe.vx, vy: srvMe.vy,
          heading: srvMe.heading, plane: srvMe.plane, rollTimer: srvMe.rollTimer
        };
      } else {
        const err = Math.hypot(srvMe.x - localPred.x, srvMe.y - localPred.y);
        if (err > 180) {
          localPred.x = srvMe.x;
          localPred.y = srvMe.y;
        } else {
          localPred.x = lerp(localPred.x, srvMe.x, 0.24);
          localPred.y = lerp(localPred.y, srvMe.y, 0.24);
        }
        localPred.vx = lerp(localPred.vx, srvMe.vx, 0.35);
        localPred.vy = lerp(localPred.vy, srvMe.vy, 0.35);
        localPred.heading = lerpAngle(localPred.heading, srvMe.heading, 0.30);
        localPred.plane = srvMe.plane;
        localPred.rollTimer = Math.max(localPred.rollTimer || 0, srvMe.rollTimer || 0);
      }
    }
    return hydrated;
  }

  /**
   * Produces a smooth 60 FPS interpolated + locally-predicted render frame.
   */
  function sampleRenderState(nowMs, dt, localId, localInput, fallbackMatch) {
    if (buffer.length === 0) return fallbackMatch;

    // Predict local jet responsiveness every 60 Hz animation frame
    const latest = buffer[buffer.length - 1].state;
    const srvMe = latest.fighters && latest.fighters[localId];
    if (localPred && srvMe && srvMe.hp > 0 && localInput) {
      const ix = Number(localInput.ix) || 0;
      const iy = Number(localInput.iy) || 0;
      const hasInput = Math.abs(ix) > 0.05 || Math.abs(iy) > 0.05;
      const baseSpeed = srvMe.baseSpeed || 295;
      const abOn = Boolean(localInput.ab) && (srvMe.abFuel > 4);
      const speed = baseSpeed * (abOn ? (srvMe.abSpeedMult || 1.72) : 1.0);
      if (hasInput) {
        const targetH = Math.atan2(iy, ix);
        localPred.heading = lerpAngle(localPred.heading, targetH, Math.min(1, (srvMe.turnRate || 9) * dt));
      }
      localPred.vx = Math.cos(localPred.heading) * speed;
      localPred.vy = Math.sin(localPred.heading) * speed;
      localPred.x += localPred.vx * dt;
      localPred.y += localPred.vy * dt;
      if (localPred.rollTimer > 0) localPred.rollTimer = Math.max(0, localPred.rollTimer - dt);
    }

    const renderTime = nowMs - interpDelayMs;
    let older = buffer[0];
    let newer = buffer[buffer.length - 1];
    for (let i = 0; i < buffer.length - 1; i++) {
      if (buffer[i].recvMs <= renderTime && buffer[i + 1].recvMs >= renderTime) {
        older = buffer[i];
        newer = buffer[i + 1];
        break;
      }
    }

    const span = Math.max(1, newer.recvMs - older.recvMs);
    const rawT = (renderTime - older.recvMs) / span;
    const alpha = Math.max(0, Math.min(1, rawT));
    const extrapSec = rawT > 1 ? Math.min(0.08, (renderTime - newer.recvMs) / 1000) : 0;

    const fighters = {};
    for (const pid of newer.state.playerOrder || []) {
      const fB = newer.state.fighters[pid];
      const fA = older.state.fighters[pid] || fB;
      if (!fB) continue;

      if (pid === localId && localPred && fB.hp > 0) {
        fighters[pid] = {
          ...fB,
          x: localPred.x,
          y: localPred.y,
          vx: localPred.vx,
          vy: localPred.vy,
          heading: localPred.heading,
          rollTimer: Math.max(fB.rollTimer || 0, localPred.rollTimer || 0)
        };
      } else {
        const ix = lerp(fA.x, fB.x, alpha) + (fB.vx || 0) * extrapSec;
        const iy = lerp(fA.y, fB.y, alpha) + (fB.vy || 0) * extrapSec;
        fighters[pid] = {
          ...fB,
          x: ix,
          y: iy,
          heading: lerpAngle(fA.heading || 0, fB.heading || 0, alpha)
        };
      }
    }

    // Smoothly extrapolate projectiles forward between ticks
    const projectiles = (newer.state.projectiles || []).map((pr) => ({
      ...pr,
      x: pr.x + (pr.vx || 0) * (extrapSec + (1 - alpha) * 0.016),
      y: pr.y + (pr.vy || 0) * (extrapSec + (1 - alpha) * 0.016)
    }));

    const stormA = older.state.storm || newer.state.storm;
    const stormB = newer.state.storm;
    const storm = {
      ...stormB,
      radiusPx: lerp(stormA.radiusPx, stormB.radiusPx, alpha),
      radiusNM: lerp(stormA.radiusNM, stormB.radiusNM, alpha),
      centerX: lerp(stormA.centerX, stormB.centerX, alpha),
      centerY: lerp(stormA.centerY, stormB.centerY, alpha)
    };

    lastRenderSnap = {
      ...newer.state,
      fighters,
      projectiles,
      storm
    };
    return lastRenderSnap;
  }

  return {
    pushSnapshot,
    sampleRenderState,
    reset() {
      buffer.length = 0;
      prevHydrated = null;
      localPred = null;
      lastRenderSnap = null;
    }
  };
}
