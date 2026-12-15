// ============================================================
// TOWER BUZZ CARD MINTING CEREMONY:
// AIR BOSS COFFEE CUP BALANCE MINIGAME, SKIP-ROLL RNG,
// CUSTOMIZER PRESETS & EPIC REVEAL VFX
// ============================================================

export const MINT_GRADES = Object.freeze([
  Object.freeze({ grade: 0, id: 'spill',   label: 'SPILL ALERT',     shortLabel: 'G0 SPILL',   baseBonusPct: 4,  dustMult: 1.15, bonusFlares: 0, color: '#94a3b8', bg: 'rgba(30, 41, 59, 0.92)' }),
  Object.freeze({ grade: 1, id: 'steady',  label: 'STEADY MUG',      shortLabel: 'G1 STEADY',  baseBonusPct: 7,  dustMult: 1.28, bonusFlares: 0, color: '#38bdf8', bg: 'rgba(12, 74, 110, 0.90)' }),
  Object.freeze({ grade: 2, id: 'brew',    label: 'DECK BREW',       shortLabel: 'G2 BREW',    baseBonusPct: 10, dustMult: 1.42, bonusFlares: 0, color: '#34d399', bg: 'rgba(6, 78, 59, 0.90)' }),
  Object.freeze({ grade: 3, id: 'tower',   label: 'TOWER STEADY',    shortLabel: 'G3 TOWER',   baseBonusPct: 14, dustMult: 1.56, bonusFlares: 1, color: '#c084fc', bg: 'rgba(88, 28, 135, 0.90)' }),
  Object.freeze({ grade: 4, id: 'zerospill', label: '★ ZERO SPILL',  shortLabel: 'G4 ACE',     baseBonusPct: 18, dustMult: 1.72, bonusFlares: 1, color: '#fde047', bg: 'rgba(120, 53, 15, 0.94)' }),
  Object.freeze({ grade: 5, id: 'master',  label: '✦ MASTER BREW',   shortLabel: 'G5 MASTER',  baseBonusPct: 22, dustMult: 1.90, bonusFlares: 1, color: '#fda4af', bg: 'rgba(136, 19, 55, 0.94)' })
]);

export const MINT_PORTRAIT_CHOICES = Object.freeze([
  Object.freeze({ id: 'rookie',         label: 'ROOKIE',     asset: 'assets/pit_portrait_rookie.png' }),
  Object.freeze({ id: 'callahan',       label: 'CALLAHAN',   asset: 'assets/pit_portrait_tg_callahan.png' }),
  Object.freeze({ id: 'reyes',          label: 'REYES',      asset: 'assets/pit_portrait_tg_reyes.png' }),
  Object.freeze({ id: 'phantom',        label: 'PHANTOM',    asset: 'assets/pit_portrait_mythic_phantom.png' }),
  Object.freeze({ id: 'valkyrie',       label: 'VALKYRIE',   asset: 'assets/pit_portrait_mythic_valkyrie.png' }),
  Object.freeze({ id: 'specter',        label: 'SPECTER',    asset: 'assets/pit_portrait_mythic_specter.png' }),
  Object.freeze({ id: 'scrapper',       label: 'SCRAPPER',   asset: 'assets/pit/portrait_boneyard_scrapper.png' }),
  Object.freeze({ id: 'milspec_vet',    label: 'DECK VET',   asset: 'assets/pit/portrait_milspec_vet.png' }),
  Object.freeze({ id: 'classified_wso', label: 'COVERT WSO', asset: 'assets/pit/portrait_classified_wso.png' }),
  Object.freeze({ id: 'nightops_ace',   label: 'NIGHT OPS',  asset: 'assets/pit/portrait_nightops_ace.png' })
]);

export const MINT_FINISH_CHOICES = Object.freeze([
  Object.freeze({ id: 'standard',      label: 'NAVY MATTE',     swatch: '#38bdf8' }),
  Object.freeze({ id: 'holo_prism',    label: 'HOLO PRISM',     swatch: '#c084fc' }),
  Object.freeze({ id: 'gold_stamp',    label: 'GOLD FOIL',      swatch: '#fde047' }),
  Object.freeze({ id: 'midnight',      label: 'MIDNIGHT OPS',   swatch: '#6366f1' }),
  Object.freeze({ id: 'sunset_chrome', label: 'SUNSET CHROME',  swatch: '#fb7185' })
]);

export const MINT_MOTTO_CHOICES = Object.freeze([
  'DECK IS HOT',
  'AIR BOSS SPILLED',
  '3-WIRE LEGEND',
  'HARD DECK KING',
  'FIRST TO THE MERGE',
  'MACH 1 BREW',
  'CLEAN TRAP',
  'KILL BOX ACE'
]);

export function getMintGradeMeta(grade = 0) {
  const idx = Math.max(0, Math.min(MINT_GRADES.length - 1, Math.round(Number(grade) || 0)));
  return MINT_GRADES[idx];
}

/**
 * Escalating Card Dust cost for minting additional Trophy Cards from the same sortie build.
 * Roll #0 (first mint after Tower Buzz victory) is FREE (0 Dust).
 * Subsequent rolls escalate steeply (120 -> 220 -> 360 -> 540 -> 760...) and scale above
 * the build's max Grade-5 crush value (`baseTierDust * 1.90`) so infinite dust loops are impossible.
 */
export function getRemintDustCost(remintCount = 0, baseTierDust = 0) {
  const n = Math.max(0, Math.floor(Number(remintCount) || 0));
  if (n <= 0) return 0;
  const baseEscalation = 120 + (n - 1) * 100 + (n - 1) * Math.max(0, n - 2) * 20;
  const tierDust = Math.max(0, Number(baseTierDust) || 0);
  if (tierDust <= 0) return baseEscalation;
  const antiExploitFloor = Math.ceil((tierDust * (1.95 + (n - 1) * 0.75)) / 10) * 10;
  return Math.max(baseEscalation, antiExploitFloor);
}

const GUST_SCHEDULE = Object.freeze([
  { at: 1.15, dur: 0.55, force: 1.05, dir: 1,  label: 'JET WASH!' },
  { at: 2.85, dur: 0.62, force: 1.38, dir: -1, label: 'TOWER RATTLE!' },
  { at: 4.55, dur: 0.72, force: 1.68, dir: 1,  label: 'MACH 1 SHOCKWAVE!' }
]);

const EXTRA_GUST_LABELS = Object.freeze([
  'AFTERBURNER SHEAR!',
  'SONIC WHIPLASH!',
  'SUPERSONIC CROSSWIND!',
  'MACH 2 TURBULENCE!',
  'REDLINE SHOCKWAVE!'
]);

const DIFFICULTY_TIER_LABELS = Object.freeze([
  'STANDARD BUZZ',
  'TIER 2 • AFTERSHOCKS',
  'TIER 3 • MACH 1.5 SHEAR',
  'TIER 4 • CAT-5 JET WASH',
  'TIER 5+ • REDLINE OVERDRIVE'
]);

/**
 * Computes progressive Coffee Balance minigame parameters for a given remint difficulty tier (0 = first free mint).
 * Tier 0 matches the exact baseline tuning; each additional mint narrows the gold/safe bands,
 * lengthens the run, raises instability/tremor, and adds stronger rapid-fire shockwave gusts.
 */
export function getCoffeeDifficultyProfile(difficultyTier = 0) {
  const tier = Math.max(0, Math.floor(Number(difficultyTier) || 0));
  const capped = Math.min(tier, 6);
  const label = DIFFICULTY_TIER_LABELS[Math.min(tier, DIFFICULTY_TIER_LABELS.length - 1)];

  if (tier === 0) {
    return {
      tier: 0,
      label,
      durationSec: COFFEE_GAME_CFG.durationSec,
      goldBandRad: COFFEE_GAME_CFG.goldBandRad,
      safeBandRad: COFFEE_GAME_CFG.safeBandRad,
      rimBandRad: COFFEE_GAME_CFG.rimBandRad,
      instabilityGravity: COFFEE_GAME_CFG.instabilityGravity,
      tremorAmp: 1.0,
      tremorFreqMult: 1.0,
      gustForceMult: 1.0,
      spillPenaltyPerSpill: 7.5,
      gusts: GUST_SCHEDULE.map((g) => ({ ...g }))
    };
  }

  const durationSec = Math.round((COFFEE_GAME_CFG.durationSec + Math.min(4.0, capped * 0.85)) * 10) / 10;
  const goldBandRad = Math.max(0.072, COFFEE_GAME_CFG.goldBandRad - capped * 0.019);
  const safeBandRad = Math.max(0.19, COFFEE_GAME_CFG.safeBandRad - capped * 0.036);
  const rimBandRad = Math.max(0.46, COFFEE_GAME_CFG.rimBandRad - capped * 0.035);
  const instabilityGravity = COFFEE_GAME_CFG.instabilityGravity * (1 + capped * 0.21);
  const tremorAmp = 1 + capped * 0.30;
  const tremorFreqMult = 1 + capped * 0.16;
  const gustForceMult = 1 + capped * 0.22;
  const spillPenaltyPerSpill = 7.5 + capped * 1.6;

  // Build progressively denser alternating shockwave gust schedule
  const gustCount = Math.min(8, 3 + capped);
  const startAt = Math.max(0.65, 1.05 - capped * 0.08);
  const endAt = Math.max(startAt + 1.5, durationSec - 0.95);
  const span = endAt - startAt;
  const gusts = [];
  for (let i = 0; i < gustCount; i++) {
    const frac = gustCount > 1 ? i / (gustCount - 1) : 0;
    const baseForce = (1.12 + frac * 0.72) * gustForceMult;
    const dir = ((i + tier) % 2 === 0) ? 1 : -1;
    const gLabel = i < GUST_SCHEDULE.length
      ? GUST_SCHEDULE[i].label
      : EXTRA_GUST_LABELS[(i - GUST_SCHEDULE.length + tier) % EXTRA_GUST_LABELS.length];
    gusts.push({
      at: Math.round((startAt + frac * span) * 100) / 100,
      dur: Math.max(0.44, 0.56 + frac * 0.16 - capped * 0.015),
      force: Math.round(baseForce * 100) / 100,
      dir,
      label: gLabel
    });
  }

  return {
    tier,
    label,
    durationSec,
    goldBandRad,
    safeBandRad,
    rimBandRad,
    instabilityGravity,
    tremorAmp,
    tremorFreqMult,
    gustForceMult,
    spillPenaltyPerSpill,
    gusts
  };
}

/**
 * Unforgiving weighted RNG for players who skip the Coffee Balance minigame.
 * Rewards players who actually balance the Air Boss's mug with noticeably better odds!
 * Higher remint difficulty tiers push skip-roll odds even harsher.
 */
export function rollSkipMintGrade(rng = Math.random, difficultyTier = 0) {
  const raw = Math.max(0, Math.min(0.999999, typeof rng === 'function' ? rng() : Math.random()));
  const tier = Math.max(0, Math.floor(Number(difficultyTier) || 0));
  // Shift roll distribution downward on re-mints so skipping stays strictly worse than balancing
  const r = tier > 0 ? Math.max(0, raw - Math.min(0.24, tier * 0.06)) : raw;
  // Cumulative (tier 0): G0 25%, G1 36% (61), G2 22% (83), G3 11% (94), G4 4.5% (98.5), G5 1.5% (100)
  if (r < 0.25) return 0;
  if (r < 0.61) return 1;
  if (r < 0.83) return 2;
  if (r < 0.94) return 3;
  if (r < 0.985) return 4;
  return 5;
}

/**
 * Randomizes portrait, foil finish, motto, and callsign-themed title in one click.
 */
export function randomizeMintCustomization(snapshot = {}, loggedInCallsign = '', rng = Math.random) {
  const pick = (arr) => arr[Math.floor(rng() * arr.length) % arr.length];
  const portrait = pick(MINT_PORTRAIT_CHOICES);
  const finish = pick(MINT_FINISH_CHOICES);
  const motto = pick(MINT_MOTTO_CHOICES);
  const acShort = String(snapshot.aircraftName || 'F-14A').split(' ')[0].toUpperCase();
  const prefixes = ['SUPERSONIC', 'HARD DECK', 'IRON', 'GOLD', 'AFTERBURN', 'CORONADO', 'GHOST', 'MACH'];
  const baseTag = loggedInCallsign || snapshot.pilotCallsign || pick(prefixes);
  const title = `${baseTag} ${acShort}`.slice(0, 28);
  return {
    title,
    portraitAsset: portrait.asset,
    mintFinish: finish.id,
    mintMotto: motto
  };
}

// ============================================================
// AIR BOSS COFFEE CUP BALANCE MINIGAME PHYSICS & RENDERER
// ============================================================
export const COFFEE_GAME_CFG = Object.freeze({
  durationSec: 6.5,
  goldBandRad: 0.16,
  safeBandRad: 0.36,
  rimBandRad: 0.64,
  maxAngleRad: 0.88,
  playerTorque: 3.75,
  instabilityGravity: 2.35,
  damping: 1.55
});

export function createCoffeeBalanceState(difficultyTier = 0) {
  const prof = getCoffeeDifficultyProfile(difficultyTier);
  return {
    difficultyTier: prof.tier,
    difficultyLabel: prof.label,
    elapsed: 0,
    duration: prof.durationSec,
    goldBandRad: prof.goldBandRad,
    safeBandRad: prof.safeBandRad,
    rimBandRad: prof.rimBandRad,
    instabilityGravity: prof.instabilityGravity,
    tremorAmp: prof.tremorAmp,
    tremorFreqMult: prof.tremorFreqMult,
    spillPenaltyPerSpill: prof.spillPenaltyPerSpill,
    gustSchedule: prof.gusts,
    done: false,
    angle: 0.04 + Math.min(0.10, prof.tier * 0.025), // rad: 0 is dead-center upright, +-0.88 is rim spill
    angVel: 0,
    trayTilt: 0,        // visual tray counter-tilt
    slosh: 0,           // liquid slosh offset
    scoreAccum: 0,
    maxPossibleAccum: 0,
    spills: 0,
    spillCooldown: 0,
    gustActive: 0,
    gustLabel: '',
    gustSign: 1,
    nextGustIdx: 0,
    droplets: [],
    steamPhase: 0,
    finalScore: 0,
    finalGrade: 1
  };
}

export function computeCoffeeMintGrade(perfectionPct) {
  const p = Math.max(0, Math.min(100, Number(perfectionPct) || 0));
  if (p >= 90) return 5;
  if (p >= 78) return 4;
  if (p >= 63) return 3;
  if (p >= 46) return 2;
  if (p >= 26) return 1;
  return 0;
}

/**
 * Advances the Air Boss Coffee Cup balance minigame.
 * steerInput is in [-1, +1] (left/right counter-tilt).
 * Returns { done, spilledNow, gustStarted, perfectionPct, projectedGrade }.
 */
export function stepCoffeeBalance(cState, dt, steerInput = 0) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
  if (cState.done) {
    return {
      done: true,
      spilledNow: false,
      gustStarted: false,
      perfectionPct: cState.finalScore,
      projectedGrade: cState.finalGrade
    };
  }

  const schedule = Array.isArray(cState.gustSchedule) && cState.gustSchedule.length > 0
    ? cState.gustSchedule
    : GUST_SCHEDULE;
  const goldBand = Number.isFinite(cState.goldBandRad) ? cState.goldBandRad : COFFEE_GAME_CFG.goldBandRad;
  const safeBand = Number.isFinite(cState.safeBandRad) ? cState.safeBandRad : COFFEE_GAME_CFG.safeBandRad;
  const rimBand = Number.isFinite(cState.rimBandRad) ? cState.rimBandRad : COFFEE_GAME_CFG.rimBandRad;
  const grav = Number.isFinite(cState.instabilityGravity) ? cState.instabilityGravity : COFFEE_GAME_CFG.instabilityGravity;
  const tAmp = Number.isFinite(cState.tremorAmp) ? cState.tremorAmp : 1.0;
  const tFreq = Number.isFinite(cState.tremorFreqMult) ? cState.tremorFreqMult : 1.0;
  const spillPen = Number.isFinite(cState.spillPenaltyPerSpill) ? cState.spillPenaltyPerSpill : 7.5;

  cState.elapsed += safeDt;
  cState.steamPhase += safeDt * 3.2;
  if (cState.spillCooldown > 0) cState.spillCooldown = Math.max(0, cState.spillCooldown - safeDt);

  const clampedSteer = Math.max(-1, Math.min(1, Number(steerInput) || 0));
  cState.trayTilt += (clampedSteer * 0.34 - cState.trayTilt) * Math.min(1, safeDt * 12);

  // Trigger scheduled tower-buzz shockwave gusts!
  let gustStarted = false;
  if (cState.nextGustIdx < schedule.length && cState.elapsed >= schedule[cState.nextGustIdx].at) {
    const g = schedule[cState.nextGustIdx];
    cState.gustActive = g.dur;
    cState.gustSign = g.dir;
    cState.gustLabel = g.label;
    cState.nextGustIdx++;
    gustStarted = true;
  }

  let gustTorque = 0;
  if (cState.gustActive > 0) {
    const gCfg = schedule[Math.max(0, cState.nextGustIdx - 1)];
    gustTorque = gCfg.force * cState.gustSign * (0.75 + 0.25 * Math.sin(cState.elapsed * 22));
    cState.gustActive = Math.max(0, cState.gustActive - safeDt);
  } else {
    cState.gustLabel = '';
  }

  // Subtle tower vibration tremor so dead-center requires delicate active balance
  const tremor = (Math.sin(cState.elapsed * 5.7 * tFreq) * 0.42 + Math.cos(cState.elapsed * 9.3 * tFreq) * 0.28) * tAmp;
  // Soft inverted-pendulum pull + stabilizing outer rim cushion (hard to lose completely, hard to stay dead center!)
  const instability = Math.sin(cState.angle) * grav;
  const rimGuard = Math.abs(cState.angle) > 0.52
    ? -Math.sign(cState.angle) * Math.pow((Math.abs(cState.angle) - 0.52) * 3.2, 2) * 2.2
    : 0;
  const accel = instability + gustTorque + tremor + rimGuard + clampedSteer * COFFEE_GAME_CFG.playerTorque - cState.angVel * COFFEE_GAME_CFG.damping;

  cState.angVel += accel * safeDt;
  cState.angle += cState.angVel * safeDt;

  let spilledNow = false;
  if (Math.abs(cState.angle) >= COFFEE_GAME_CFG.maxAngleRad) {
    cState.angle = Math.sign(cState.angle) * COFFEE_GAME_CFG.maxAngleRad;
    cState.angVel *= -0.45;
    if (cState.spillCooldown <= 0) {
      spilledNow = true;
      cState.spills++;
      cState.spillCooldown = 0.48;
      // Spawn hot coffee splash droplets!
      const side = Math.sign(cState.angle) || 1;
      for (let i = 0; i < 9; i++) {
        cState.droplets.push({
          x: side * 26,
          y: -26,
          vx: side * (55 + Math.random() * 95),
          vy: -45 - Math.random() * 85,
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8,
          r: 2.5 + Math.random() * 3.2
        });
      }
    }
  }

  cState.slosh += (cState.angle * 1.15 + cState.angVel * 0.16 - cState.slosh) * Math.min(1, safeDt * 14);

  // Continuous scoring: Gold bullseye = 1.0, Safe = 0.74, Amber = 0.42, Rim = 0.14
  const absA = Math.abs(cState.angle);
  let frameRate = 0.14;
  if (absA <= goldBand) frameRate = 1.0;
  else if (absA <= safeBand) frameRate = 0.74;
  else if (absA <= rimBand) frameRate = 0.42;

  cState.scoreAccum += frameRate * safeDt;
  cState.maxPossibleAccum += safeDt;

  for (let i = cState.droplets.length - 1; i >= 0; i--) {
    const d = cState.droplets[i];
    d.x += d.vx * safeDt;
    d.y += d.vy * safeDt;
    d.vy += 290 * safeDt;
    d.life -= safeDt;
    if (d.life <= 0) cState.droplets.splice(i, 1);
  }

  const rawPct = cState.maxPossibleAccum > 0 ? (cState.scoreAccum / cState.maxPossibleAccum) * 100 : 100;
  const spillPenalty = Math.min(48, cState.spills * spillPen);
  const perfectionPct = Math.max(0, Math.min(100, Math.round(rawPct - spillPenalty)));
  const projectedGrade = computeCoffeeMintGrade(perfectionPct);

  if (cState.elapsed >= cState.duration) {
    cState.done = true;
    cState.finalScore = perfectionPct;
    cState.finalGrade = projectedGrade;
  }

  return {
    done: cState.done,
    spilledNow,
    gustStarted,
    perfectionPct,
    projectedGrade
  };
}

/**
 * Draws the Air Boss Coffee Cup Balance Minigame onto a canvas.
 */
export function drawCoffeeBalanceCanvas(ctx, W, H, cState) {
  if (!ctx || !cState) return;
  const cx = W * 0.5;
  const cy = H * 0.66;

  // 1. Tower control room backdrop with subtle shockwave rattle
  const rattle = cState.gustActive > 0 ? Math.sin(cState.elapsed * 65) * 3.5 : 0;
  ctx.save();
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0b162a');
  bg.addColorStop(1, '#111827');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Faint radar/glass horizon lines
  ctx.strokeStyle = cState.gustActive > 0 ? 'rgba(251, 113, 133, 0.24)' : 'rgba(56, 189, 248, 0.10)';
  ctx.lineWidth = 1;
  for (let y = 26; y < H; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y + rattle * 0.4);
    ctx.lineTo(W, y + rattle * 0.4);
    ctx.stroke();
  }

  // 2. Curved Balance Gauge Arc behind the mug (uses active difficulty tier band widths)
  const goldBand = Number.isFinite(cState.goldBandRad) ? cState.goldBandRad : COFFEE_GAME_CFG.goldBandRad;
  const safeBand = Number.isFinite(cState.safeBandRad) ? cState.safeBandRad : COFFEE_GAME_CFG.safeBandRad;
  const rimBand = Number.isFinite(cState.rimBandRad) ? cState.rimBandRad : COFFEE_GAME_CFG.rimBandRad;
  const arcR = Math.min(W * 0.34, H * 0.48);
  const drawZoneArc = (halfRad, color, lw) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(cx, cy, arcR, -Math.PI * 0.5 - halfRad, -Math.PI * 0.5 + halfRad);
    ctx.stroke();
  };
  drawZoneArc(COFFEE_GAME_CFG.maxAngleRad, 'rgba(244, 63, 94, 0.32)', 14);
  drawZoneArc(rimBand,  'rgba(245, 158, 11, 0.34)', 14);
  drawZoneArc(safeBand, 'rgba(52, 211, 153, 0.44)', 14);
  drawZoneArc(goldBand, 'rgba(253, 224, 71, 0.88)', 16);

  // Needle indicator along arc
  const needleAng = -Math.PI * 0.5 + cState.angle;
  const nx = cx + Math.cos(needleAng) * arcR;
  const ny = cy + Math.sin(needleAng) * arcR;
  ctx.fillStyle = Math.abs(cState.angle) <= goldBand ? '#fef08a' : '#ffffff';
  ctx.strokeStyle = '#090d1a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(nx, ny, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3. Console Pedestal + Tilting Steel Coaster Tray + AIR BOSS Coffee Mug
  ctx.save();
  ctx.translate(cx + rattle, cy + 16);

  // Pedestal base
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-26, 28);
  ctx.lineTo(26, 28);
  ctx.lineTo(14, 4);
  ctx.lineTo(-14, 4);
  ctx.closePath();
  ctx.fill();

  // Tilting tray
  ctx.save();
  ctx.rotate(cState.angle * 0.72 + cState.trayTilt * 0.35);
  ctx.fillStyle = '#64748b';
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-64, -5, 128, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Steaming Navy Coffee Mug sitting on tray
  ctx.translate(cState.angle * 18, -5);
  ctx.rotate(cState.angle * 0.35);

  // Mug handle
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(24, -26, 13, -Math.PI * 0.48, Math.PI * 0.48);
  ctx.stroke();

  // Mug body
  const mugGrad = ctx.createLinearGradient(-26, -54, 26, 0);
  mugGrad.addColorStop(0, '#f8fafc');
  mugGrad.addColorStop(0.55, '#e2e8f0');
  mugGrad.addColorStop(1, '#94a3b8');
  ctx.fillStyle = mugGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-26, -54, 52, 54, [4, 4, 8, 8]);
  ctx.fill();
  ctx.stroke();

  // Navy gold stripe + "AIR BOSS" print
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-25, -39, 50, 20);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '900 8px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AIR BOSS', 0, -26);

  // Sloshing hot coffee rim ellipse
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, -52, 23, 6.5, cState.slosh * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = '#451a03';
  ctx.fill();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Animated rising coffee steam wisps
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.48)';
  ctx.lineWidth = 2;
  for (let s = -1; s <= 1; s++) {
    const sx = s * 10;
    const wave = Math.sin(cState.steamPhase + s * 1.4) * 5;
    ctx.beginPath();
    ctx.moveTo(sx, -60);
    ctx.quadraticCurveTo(sx + wave, -74, sx - wave * 0.7, -88);
    ctx.stroke();
  }

  // Flying coffee splash droplets
  ctx.fillStyle = '#78350f';
  for (let i = 0; i < cState.droplets.length; i++) {
    const d = cState.droplets[i];
    ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();

  // 4. Gust Warning Banner when Tower Shockwave hits (or Re-Mint Turbulence Tier indicator)!
  if (cState.gustActive > 0 && cState.gustLabel) {
    ctx.save();
    const arrow = cState.gustSign > 0 ? '>>>' : '<<<';
    ctx.font = '900 12px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fda4af';
    ctx.fillText(`${arrow} ${cState.gustLabel} ${arrow}`, cx, 24);
    ctx.restore();
  } else if ((cState.difficultyTier || 0) > 0 && cState.difficultyLabel) {
    ctx.save();
    ctx.font = '800 9px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(251, 191, 36, 0.90)';
    ctx.fillText(`⚡ RE-MINT ${cState.difficultyLabel}`, cx, H - 22);
    ctx.restore();
  }

  // 5. Bottom Progress Bar
  const pct = Math.max(0, Math.min(1, cState.elapsed / Math.max(0.1, cState.duration)));
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(16, H - 14, W - 32, 6);
  ctx.fillStyle = (cState.difficultyTier || 0) > 0 ? '#fb7185' : '#fbbf24';
  ctx.fillRect(16, H - 14, (W - 32) * pct, 6);
  ctx.restore();
}

// ============================================================
// EPIC MINT REVEAL CONFETTI, VORTEX & STAMP SPOTLIGHT VFX
// ============================================================
export function createMintRevealFxState(accentColor = '#fde047') {
  const particles = [];
  const palette = [accentColor, '#fde047', '#38bdf8', '#fb7185', '#ffffff'];
  for (let i = 0; i < 76; i++) {
    const ang = (Math.PI * 2 * i) / 76 + (Math.random() - 0.5) * 0.22;
    const startR = 95 + Math.random() * 55;
    const spd = 110 + Math.random() * 220;
    particles.push({
      x: Math.cos(ang) * startR,
      y: Math.sin(ang) * startR,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 45,
      size: 3.5 + Math.random() * 5.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 12,
      color: palette[i % palette.length],
      life: 1.5 + Math.random() * 1.1,
      maxLife: 2.6,
      spawnDelay: 0.25 + Math.random() * 0.22
    });
  }
  return {
    elapsed: 0,
    stampSlammed: false,
    accentColor,
    particles
  };
}

export function stepMintRevealFx(fx, dt) {
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));
  fx.elapsed += safeDt;
  let stampImpactNow = false;
  if (!fx.stampSlammed && fx.elapsed >= 1.05) {
    fx.stampSlammed = true;
    stampImpactNow = true;
  }
  for (let i = 0; i < fx.particles.length; i++) {
    const p = fx.particles[i];
    if (fx.elapsed < p.spawnDelay) continue;
    p.x += p.vx * safeDt;
    p.y += p.vy * safeDt;
    p.vx *= Math.pow(0.28, safeDt);
    p.vy = p.vy * Math.pow(0.42, safeDt) + 90 * safeDt;
    p.rot += p.vrot * safeDt;
    p.life = Math.max(0, p.life - safeDt);
  }
  return { stampImpactNow };
}

export function drawMintRevealFxCanvas(ctx, W, H, fx) {
  if (!ctx || !fx) return;
  ctx.clearRect(0, 0, W, H);
  const cx = W * 0.5;
  const cy = H * 0.48;

  // Spinning golden/prism starburst rays behind the freshly minted card!
  ctx.save();
  ctx.translate(cx, cy);
  const rayFade = Math.min(1, fx.elapsed / 0.45);
  ctx.globalAlpha = 0.22 * rayFade;
  ctx.rotate(fx.elapsed * 0.42);
  const rays = 14;
  for (let i = 0; i < rays; i++) {
    ctx.rotate((Math.PI * 2) / rays);
    const rg = ctx.createLinearGradient(0, 0, Math.max(W, H) * 0.55, 0);
    rg.addColorStop(0, fx.accentColor || '#fde047');
    rg.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.max(W, H) * 0.55, -18);
    ctx.lineTo(Math.max(W, H) * 0.55, 18);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Converging / expanding mint shockwave rings
  if (fx.elapsed < 1.35) {
    const u = Math.min(1, fx.elapsed / 0.85);
    const r = 24 + u * Math.min(W, H) * 0.46;
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - u) * 0.85);
    ctx.strokeStyle = fx.accentColor || '#fde047';
    ctx.lineWidth = 4 + (1 - u) * 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Stamp-impact spotlight ring near bottom card provenance plaque!
  if (fx.elapsed >= 1.05 && fx.elapsed < 2.2) {
    const su = (fx.elapsed - 1.05) / 0.9;
    const sr = 18 + su * 150;
    ctx.save();
    ctx.globalAlpha = Math.max(0, (1 - su) * 0.9);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, H * 0.78, sr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Confetti foil burst
  for (let i = 0; i < fx.particles.length; i++) {
    const p = fx.particles[i];
    if (fx.elapsed < p.spawnDelay || p.life <= 0) continue;
    ctx.save();
    ctx.globalAlpha = Math.min(1, p.life / 0.45);
    ctx.translate(cx + p.x, cy + p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size * 0.6, -p.size * 0.32, p.size * 1.2, p.size * 0.64);
    ctx.restore();
  }
}
