// ============================================================
// WEAKSPOT GLINT CRIT & RIPPLING DOMINO AoE DEATH WAVE
// ============================================================
// Rare, high-contrast precision combat event:
// - Spawns only on a same-plane enemy when a cluster (3+) or boss is on-screen
// - Two-stage timing: 130ms rising audio pre-alert -> 750ms blazing star glint -> 180ms grace fade
// - Popped ONLY by intentional precision: manual aim (mouse, pipper, gunpad, directional)
//   or tight nose-lineup for keyboard pilots; auto-aim never accidentally steals it
// - Triggers a crisp 45ms impact hitstop + staggered domino AoE chain detonation across nearby enemies
// - Clean hook reserved for future Ace Pilot / Aircraft reflexive slow-mo + camera punch-in

export const WEAKSPOT_GLINT_CFG = Object.freeze({
  initialDelaySec: 5.5,
  minCooldownSec: 9.5,
  maxCooldownSec: 15.0,
  minClusterEnemies: 3,
  windupSec: 0.13,
  preHitGraceSec: 0.06,
  peakSec: 0.75,
  graceAfterSec: 0.18,
  pipperHitRadiusPx: 62,
  touchTapRadiusPx: 74,
  noseConeRad: 0.18,
  hitstopSec: 0.045,
  chainMaxHops: 7,
  chainStepDelaySec: 0.068,
  chainHopRadiusPx: 295,
  splashDamageRadiusPx: 120
});

function normAngleDiff(target, current) {
  let d = target - current;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

export function computeScreenStereoPan(worldX, camX, viewW) {
  const halfW = Math.max(120, (Number(viewW) || 1280) * 0.5);
  return Math.max(-0.85, Math.min(0.85, (worldX - camX) / halfW));
}

export function createWeakspotGlintState() {
  return {
    cooldown: WEAKSPOT_GLINT_CFG.initialDelaySec,
    active: null,       // { target, plane, elapsed, windupSec, peakSec, graceAfterSec, totalSec, pan, x, y }
    hitstopTimer: 0,    // 45ms crisp impact freeze-frame
    pendingHops: [],    // Staggered domino chain blasts: { timer, target, fromX, fromY, x, y, plane, hopIdx, totalHops, baseDmg }
    rippleVfx: [],      // Expanding shockwaves & lightning arcs rendered in world space
    stats: { spawned: 0, popped: 0, chainKills: 0 }
  };
}

/**
 * Picks a high-value same-plane enemy on screen to host the next rare Weakspot Glint.
 * Prefers enemies sitting inside a tight cluster (or a boss) so popping it yields a juicy domino wave!
 */
export function selectWeakspotGlintTarget(enemies, {
  playerX = 0,
  playerY = 0,
  playerPlane = 1,
  camX = 0,
  camY = 0,
  viewW = 1280,
  viewH = 720,
  isSuper = false
} = {}) {
  if (!Array.isArray(enemies) || enemies.length === 0) return null;
  const halfW = Math.max(180, viewW * 0.45);
  const halfH = Math.max(140, viewH * 0.43);

  const candidates = [];
  let hasBoss = false;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || e.hp <= 0) continue;
    const samePlane = isSuper || e.plane === playerPlane;
    if (!samePlane) continue;
    if (Math.abs(e.x - camX) > halfW || Math.abs(e.y - camY) > halfH) continue;
    // Avoid spawning right on top of the player's nose (< 75px) so you have room to snap cleanly
    const distP = Math.hypot(e.x - playerX, e.y - playerY);
    if (distP < 75 && e.type !== 'boss') continue;
    if (e.type === 'boss') hasBoss = true;
    candidates.push(e);
  }

  if (candidates.length < WEAKSPOT_GLINT_CFG.minClusterEnemies && !hasBoss) return null;

  let best = null;
  let bestScore = -Infinity;
  const radSq = WEAKSPOT_GLINT_CFG.chainHopRadiusPx * WEAKSPOT_GLINT_CFG.chainHopRadiusPx;
  for (let i = 0; i < candidates.length; i++) {
    const c = candidates[i];
    let neighbors = 0;
    for (let j = 0; j < candidates.length; j++) {
      if (i === j) continue;
      const dx = candidates[j].x - c.x;
      const dy = candidates[j].y - c.y;
      if (dx * dx + dy * dy <= radSq) neighbors++;
    }
    const distP = Math.hypot(c.x - playerX, c.y - playerY);
    // Sweet-spot mid-range distance (180..420px) + strong cluster density bonus + boss priority
    const distScore = 1 - Math.min(1, Math.abs(distP - 280) / 360);
    const bossBonus = c.type === 'boss' ? 2.5 : (c.isElite ? 1.0 : 0);
    const score = neighbors * 1.65 + distScore * 1.2 + bossBonus;
    if (score > bestScore) {
      bestScore = score;
      best = c;
    }
  }
  return best;
}

/**
 * Returns whether the active glint is currently inside its hittable window
 * (final 60ms of wind-up + full 750ms peak + 180ms grace fade).
 */
export function isWeakspotGlintHittable(glintState) {
  const act = glintState && glintState.active;
  if (!act || !act.target || act.target.hp <= 0) return false;
  const openAt = Math.max(0, act.windupSec - WEAKSPOT_GLINT_CFG.preHitGraceSec);
  return act.elapsed >= openAt && act.elapsed <= act.totalSec;
}

/**
 * Checks whether a player gun shot legitimately qualifies to pop the active Weakspot Glint:
 * - Manual aim (mouse/pipper): target matches glint AND pipper is within pipperHitRadiusPx (or directional/gunpad locked it)
 * - Keyboard/auto-aim: ONLY qualifies if the player's nose is pointed cleanly within ~10 deg of the glint target!
 * Auto-aim firing off-axis NEVER accidentally steals the glint.
 */
export function evaluateWeakspotGlintShot(glintState, {
  target = null,
  isManualFire = false,
  aimStyle = 'directional',
  aimWorldX = 0,
  aimWorldY = 0,
  playerX = 0,
  playerY = 0,
  playerHeading = 0
} = {}) {
  if (!isWeakspotGlintHittable(glintState)) return false;
  const act = glintState.active;
  if (!target || target !== act.target) return false;

  if (isManualFire) {
    if (aimStyle === 'pipper') {
      const d = Math.hypot(aimWorldX - target.x, aimWorldY - target.y);
      return d <= WEAKSPOT_GLINT_CFG.pipperHitRadiusPx + (target.radius || 16);
    }
    // Directional gamepad / mobile gunpad manual cone already required deliberate aim
    return true;
  }

  // Non-manual keyboard pilot: require tight intentional nose-lineup onto the glint!
  const angToTarget = Math.atan2(target.y - playerY, target.x - playerX);
  const diff = Math.abs(normAngleDiff(angToTarget, playerHeading));
  return diff <= WEAKSPOT_GLINT_CFG.noseConeRad;
}

/**
 * Evaluates whether a mobile/touch tap directly struck the active Weakspot Glint
 * during its open hittable window (using generous touch-friendly screen/world hit radius).
 */
export function evaluateWeakspotGlintTouchTap(glintState, {
  tapWorldX = 0,
  tapWorldY = 0,
  camZoom = 1,
  angelsVis = 1
} = {}) {
  if (!isWeakspotGlintHittable(glintState)) return false;
  const act = glintState.active;
  if (!act || !act.target || act.target.hp <= 0) return false;
  // Never allow tapping an Angels 20 glint that is fully occluded while down at Hard Deck
  if (act.plane === 1 && angelsVis <= 0.01) return false;
  const safeZoom = Math.max(0.35, Number(camZoom) || 1);
  const hitRadiusWorld = (WEAKSPOT_GLINT_CFG.touchTapRadiusPx / safeZoom) + (act.target.r || act.target.radius || 18);
  return Math.hypot(tapWorldX - act.target.x, tapWorldY - act.target.y) <= hitRadiusWorld;
}

/**
 * Builds the staggered domino chain sequence fanning outward from the popped glint target!
 * Pops the glint, arms the 45ms hitstop freeze, and schedules up to chainMaxHops cascading blasts.
 */
export function triggerWeakspotGlintPop(glintState, enemies, {
  baseCritDmg = 260,
  camX = 0,
  viewW = 1280
} = {}) {
  const act = glintState && glintState.active;
  if (!act || !act.target) return null;
  const origin = act.target;
  const plane = origin.plane;
  const originX = origin.x;
  const originY = origin.y;

  // Clear active glint & start cooldown for the next rare event
  glintState.active = null;
  glintState.cooldown = WEAKSPOT_GLINT_CFG.minCooldownSec +
    Math.random() * (WEAKSPOT_GLINT_CFG.maxCooldownSec - WEAKSPOT_GLINT_CFG.minCooldownSec);
  glintState.hitstopTimer = WEAKSPOT_GLINT_CFG.hitstopSec;
  glintState.stats.popped++;

  // Build greedy nearest-neighbor domino chain across living same-plane enemies
  const visited = new Set([origin]);
  const hops = [];
  let curX = originX;
  let curY = originY;
  const maxHopDist = WEAKSPOT_GLINT_CFG.chainHopRadiusPx;

  for (let h = 1; h <= WEAKSPOT_GLINT_CFG.chainMaxHops; h++) {
    let bestNext = null;
    let bestDist = maxHopDist;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.hp <= 0 || visited.has(e)) continue;
      if (e.plane !== plane) continue;
      const d = Math.hypot(e.x - curX, e.y - curY);
      if (d <= bestDist) {
        bestDist = d;
        bestNext = e;
      }
    }
    if (!bestNext) break;
    visited.add(bestNext);
    hops.push({
      timer: h * WEAKSPOT_GLINT_CFG.chainStepDelaySec,
      target: bestNext,
      fromX: curX,
      fromY: curY,
      x: bestNext.x,
      y: bestNext.y,
      plane,
      hopIdx: h,
      baseDmg: Math.round(baseCritDmg * Math.max(0.65, 1.0 - (h - 1) * 0.04))
    });
    curX = bestNext.x;
    curY = bestNext.y;
  }

  for (let i = 0; i < hops.length; i++) {
    glintState.pendingHops.push(hops[i]);
  }

  // Origin shockwave VFX
  glintState.rippleVfx.push({
    kind: 'ring',
    x: originX,
    y: originY,
    plane,
    r: 12,
    maxR: 155,
    life: 0.42,
    maxLife: 0.42,
    color: '#fde047'
  });

  return {
    origin,
    originX,
    originY,
    plane,
    originDmg: Math.round(baseCritDmg * 1.45),
    pan: computeScreenStereoPan(originX, camX, viewW),
    scheduledHops: hops.length
  };
}

/**
 * Advances Weakspot Glint spawning, active window phase, hitstop timer,
 * staggered domino AoE hops, and expanding ripple VFX.
 * Returns { spawnedGlint, firedHops, inHitstop, simDt }.
 */
export function stepWeakspotGlintState(glintState, dt, {
  enemies = [],
  playerX = 0,
  playerY = 0,
  playerPlane = 1,
  camX = 0,
  camY = 0,
  viewW = 1280,
  viewH = 720,
  isSuper = false,
  allowSpawn = true
} = {}) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));

  // Hitstop ticks on real wall-clock dt; while active, simulation pauses for razor-sharp impact punch!
  if (glintState.hitstopTimer > 0) {
    glintState.hitstopTimer = Math.max(0, glintState.hitstopTimer - safeDt);
    // Still fade ripple VFX slightly so impact flash breathes
    for (let i = glintState.rippleVfx.length - 1; i >= 0; i--) {
      const v = glintState.rippleVfx[i];
      v.life -= safeDt * 0.35;
      if (v.life <= 0) glintState.rippleVfx.splice(i, 1);
    }
    return { spawnedGlint: null, firedHops: [], inHitstop: true, simDt: 0 };
  }

  let spawnedGlint = null;

  // 1. Update active glint lifecycle
  if (glintState.active) {
    const act = glintState.active;
    const swappedPlaneEarly = !isSuper && act.target && act.target.hp > 0 && act.target.plane !== playerPlane && act.elapsed < (act.windupSec + 0.18);
    if (!act.target || act.target.hp <= 0 || (!isSuper && act.target.plane !== playerPlane)) {
      glintState.active = null;
      // Quietly refund cooldown if player swapped altitude right as the wind-up started!
      glintState.cooldown = swappedPlaneEarly ? 0.85 : Math.min(glintState.cooldown, 4.5);
    } else {
      act.elapsed += safeDt;
      act.x = act.target.x;
      act.y = act.target.y;
      act.pan = computeScreenStereoPan(act.x, camX, viewW);
      if (act.elapsed >= act.totalSec) {
        glintState.active = null;
        glintState.cooldown = WEAKSPOT_GLINT_CFG.minCooldownSec +
          Math.random() * (WEAKSPOT_GLINT_CFG.maxCooldownSec - WEAKSPOT_GLINT_CFG.minCooldownSec);
      }
    }
  } else if (allowSpawn) {
    glintState.cooldown -= safeDt;
    if (glintState.cooldown <= 0) {
      const target = selectWeakspotGlintTarget(enemies, {
        playerX, playerY, playerPlane, camX, camY, viewW, viewH, isSuper
      });
      if (target) {
        const windupSec = WEAKSPOT_GLINT_CFG.windupSec;
        const peakSec = WEAKSPOT_GLINT_CFG.peakSec;
        const graceAfterSec = WEAKSPOT_GLINT_CFG.graceAfterSec;
        const pan = computeScreenStereoPan(target.x, camX, viewW);
        glintState.active = {
          target,
          plane: target.plane,
          elapsed: 0,
          windupSec,
          peakSec,
          graceAfterSec,
          totalSec: windupSec + peakSec + graceAfterSec,
          pan,
          x: target.x,
          y: target.y
        };
        glintState.stats.spawned++;
        spawnedGlint = glintState.active;
      } else {
        // Retry shortly once a formation enters the screen
        glintState.cooldown = 1.2;
      }
    }
  }

  // 2. Advance staggered domino AoE hops
  const firedHops = [];
  for (let i = glintState.pendingHops.length - 1; i >= 0; i--) {
    const hop = glintState.pendingHops[i];
    hop.timer -= safeDt;
    if (hop.target && hop.target.hp > 0) {
      hop.x = hop.target.x;
      hop.y = hop.target.y;
    }
    if (hop.timer <= 0) {
      glintState.pendingHops.splice(i, 1);
      hop.pan = computeScreenStereoPan(hop.x, camX, viewW);
      firedHops.push(hop);
      glintState.rippleVfx.push({
        kind: 'arc',
        x1: hop.fromX,
        y1: hop.fromY,
        x2: hop.x,
        y2: hop.y,
        plane: hop.plane,
        life: 0.24,
        maxLife: 0.24,
        color: hop.hopIdx % 2 === 0 ? '#38bdf8' : '#fde047'
      });
      glintState.rippleVfx.push({
        kind: 'ring',
        x: hop.x,
        y: hop.y,
        plane: hop.plane,
        r: 10,
        maxR: 135,
        life: 0.36,
        maxLife: 0.36,
        color: hop.hopIdx % 2 === 0 ? '#7dd3fc' : '#fef08a'
      });
    }
  }

  // 3. Advance expanding ripple VFX
  for (let i = glintState.rippleVfx.length - 1; i >= 0; i--) {
    const v = glintState.rippleVfx[i];
    v.life -= safeDt;
    if (v.kind === 'ring') {
      const t = 1 - Math.max(0, v.life / v.maxLife);
      v.r = 10 + (v.maxR - 10) * (1 - Math.pow(1 - t, 2.4));
    }
    if (v.life <= 0) glintState.rippleVfx.splice(i, 1);
  }

  return { spawnedGlint, firedHops, inHitstop: false, simDt: safeDt };
}

/**
 * Draws the high-contrast Weakspot Glint star + contracting diamond lock gate
 * and the rippling domino AoE shockwaves + lightning arcs in world space.
 */
export function drawWeakspotGlintWorld(ctx, glintState, time = 0, angelsVis = 1.0, { isTouch = false } = {}) {
  if (!ctx || !glintState) return;

  // 1. Rippling AoE Shockwave Rings & Jagged Plasma Lightning Arcs
  for (let i = 0; i < glintState.rippleVfx.length; i++) {
    const v = glintState.rippleVfx[i];
    const planeVis = v.plane === 1 ? angelsVis : 1.0;
    if (planeVis <= 0.005) continue;
    const alpha = Math.max(0, v.life / Math.max(0.01, v.maxLife)) * planeVis;
    ctx.save();
    if (v.kind === 'ring') {
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = v.color || '#fde047';
      ctx.lineWidth = 2.2 + alpha * 4.2;
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.22;
      ctx.fillStyle = v.color || '#fde047';
      ctx.beginPath();
      ctx.arc(v.x, v.y, v.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    } else if (v.kind === 'arc') {
      const mx = (v.x1 + v.x2) * 0.5;
      const my = (v.y1 + v.y2) * 0.5;
      const dx = v.x2 - v.x1;
      const dy = v.y2 - v.y1;
      const len = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / len;
      const ny = dx / len;
      const jag = Math.sin(time * 55 + v.x1 * 0.1) * Math.min(28, len * 0.14);

      // Outer golden glow
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = v.color || '#fde047';
      ctx.lineWidth = 7 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(v.x1, v.y1);
      ctx.lineTo(mx + nx * jag, my + ny * jag);
      ctx.lineTo(v.x2, v.y2);
      ctx.stroke();

      // White-hot core lightning bolt
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4 * alpha;
      ctx.beginPath();
      ctx.moveTo(v.x1, v.y1);
      ctx.lineTo(mx + nx * jag, my + ny * jag);
      ctx.lineTo(v.x2, v.y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Active Weakspot Glint Star & Contracting Precision Gate
  const act = glintState.active;
  if (!act || !act.target || act.target.hp <= 0) return;
  if (act.plane === 1 && angelsVis <= 0.005) return;

  const gx = act.target.x;
  const gy = act.target.y;
  const el = act.elapsed;
  ctx.save();
  ctx.translate(gx, gy);

  if (el < act.windupSec) {
    // Stage 1: 130ms converging pre-alert ring right as the rising audio "shing" sweeps in!
    const u = Math.max(0, Math.min(1, el / Math.max(0.01, act.windupSec)));
    const ringR = 54 - u * 34;
    ctx.globalAlpha = 0.35 + u * 0.65;
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5 + u * 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Stage 2 (Peak) & Stage 3 (Grace Fade)
  const peakElapsed = el - act.windupSec;
  const inGrace = peakElapsed > act.peakSec;
  const remainFrac = inGrace
    ? Math.max(0, 1 - (peakElapsed - act.peakSec) / Math.max(0.01, act.graceAfterSec))
    : Math.max(0, 1 - peakElapsed / Math.max(0.01, act.peakSec));
  const bloom = Math.min(1, peakElapsed / 0.075);
  const alpha = inGrace ? remainFrac : 1.0;

  // Contracting golden diamond precision reticle (communicates remaining window intuitively)
  const diaR = inGrace ? (15 * remainFrac + 6) : (18 + remainFrac * 22);
  ctx.save();
  ctx.globalAlpha = alpha * 0.92;
  ctx.rotate(Math.PI * 0.25 + peakElapsed * 0.65);
  ctx.strokeStyle = inGrace ? '#38bdf8' : '#fde047';
  ctx.lineWidth = 2.4;
  ctx.strokeRect(-diaR * 0.72, -diaR * 0.72, diaR * 1.44, diaR * 1.44);
  ctx.restore();

  // Radiant halo disc behind the star flare for extreme contrast over clouds or bullets
  const haloR = (26 + Math.sin(time * 34) * 4) * bloom * (inGrace ? (0.5 + 0.5 * remainFrac) : 1);
  const haloGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, Math.max(4, haloR));
  haloGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * alpha).toFixed(2)})`);
  haloGrad.addColorStop(0.32, `rgba(254, 240, 138, ${(0.72 * alpha).toFixed(2)})`);
  haloGrad.addColorStop(0.68, `rgba(56, 189, 248, ${(0.34 * alpha).toFixed(2)})`);
  haloGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(4, haloR), 0, Math.PI * 2);
  ctx.fill();

  // Anisotropic 4-point blazing star flare (signature arcade weakspot glint!)
  const spikeLen = (34 + Math.sin(time * 42) * 5) * bloom * (inGrace ? remainFrac : 1);
  const spikeW = 4.4 * bloom;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffffff';
  for (let s = 0; s < 2; s++) {
    ctx.save();
    ctx.rotate(s * Math.PI * 0.5 + Math.sin(time * 12) * 0.06);
    ctx.beginPath();
    ctx.moveTo(0, -spikeLen);
    ctx.lineTo(spikeW, 0);
    ctx.lineTo(0, spikeLen);
    ctx.lineTo(-spikeW, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Diagonal cyan-gold prism sub-spikes
  const subLen = spikeLen * 0.52;
  ctx.fillStyle = '#fef08a';
  for (let s = 0; s < 2; s++) {
    ctx.save();
    ctx.rotate(Math.PI * 0.25 + s * Math.PI * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, -subLen);
    ctx.lineTo(2.4, 0);
    ctx.lineTo(0, subLen);
    ctx.lineTo(-2.4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Mobile touch affordance: subtle pulsing circular tap target around the blazing star
  if (isTouch) {
    const tapRingR = diaR + 13 + Math.sin(time * 18) * 3;
    ctx.save();
    ctx.globalAlpha = alpha * 0.78;
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.0;
    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -time * 28;
    ctx.beginPath();
    ctx.arc(0, 0, tapRingR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Crisp subtle micro-tag above peak glint
  if (!inGrace) {
    const tag = isTouch ? 'TAP CRIT' : 'CRIT';
    const tagY = isTouch ? (-diaR - 20) : (-diaR - 8);
    ctx.font = '900 8.5px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#090d1a';
    ctx.strokeText(tag, 0, tagY);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(tag, 0, tagY);
  }

  ctx.restore();
}
