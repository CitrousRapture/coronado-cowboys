// ============================================================
// SEEDED PROCEDURAL LINEAR CORRIDOR / CANYON MAP GENERATOR
// ============================================================
// Generates a deterministic South-to-North winding maritime canyon / strait
// corridor from a staging basin (y = 0) to a northern breakout arena.
// Supports dual-altitude gameplay:
//  - Hard Deck (500 FT): Steep canyon walls & mid-channel rock islands require
//    tight low-altitude flying; wall strikes deal heavy hull damage (~3 strikes
//    = wraps) and deflect the jet back into the channel with a brief scrape CD.
//  - Angels 20 (20,000 FT): Fly cleanly OVER the canyon lips (+280px overhang)
//    to cut corners, with gentle forced bank-back beyond the outer sky rim.

export const DEFAULT_HORMUZ_SEED = 19860516;

function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function rand() {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function generateLinearCorridor(seed = DEFAULT_HORMUZ_SEED, options = {}) {
  const rng = mulberry32(seed);
  const stepY = options.stepY || 80;
  const startY = options.startY !== undefined ? options.startY : 1280;
  const endY = options.endY !== undefined ? options.endY : -15200;
  const totalLen = Math.max(stepY * 10, startY - endY);
  const count = Math.floor(totalLen / stepY) + 1;

  // Seeded smooth harmonic S-curves so the canyon winds dramatically South -> North
  const p1 = rng() * Math.PI * 2;
  const p2 = rng() * Math.PI * 2;
  const p3 = rng() * Math.PI * 2;
  const amp1 = 620 + rng() * 280;
  const amp2 = 340 + rng() * 190;
  const amp3 = 150 + rng() * 110;
  const sign1 = rng() < 0.5 ? 1 : -1;

  const spine = [];
  for (let i = 0; i < count; i++) {
    const y = startY - i * stepY;
    // Linear progress u = 0 at Carrier (y=0), u = 1 at northern Breakout (endY)
    const u = clamp(-y / Math.max(1, -endY), 0, 1);

    // Keep Carrier staging basin cleanly centered near x = 0 until y < -450
    const bendEnv = clamp((-y - 320) / 1400, 0, 1);
    const rawCx = sign1 * (
      Math.sin(u * Math.PI * 3.2 + p1) * amp1 +
      Math.sin(u * Math.PI * 6.4 + p2) * amp2 +
      Math.cos(u * Math.PI * 10.5 + p3) * amp3
    );
    // Offset so cx is exactly 0 at bendEnv === 0
    const baseZero = sign1 * (Math.sin(p1) * amp1 + Math.sin(p2) * amp2 + Math.cos(p3) * amp3);
    const cx = (rawCx - baseZero) * bendEnv;

    // Dramatic sector-shaped channel half-width:
    //  - Staging Basin (y >= -520): wide 1020px open water around USS Nimitz
    //  - Sector 1 Oil Rig Approach (u 0.04..0.28): 680 -> 480px
    //  - Sector 2 Canyon Narrows (u 0.28..0.56): tight 350..460px canyon trench!
    //  - Sector 3 Gorge S-Turn (u 0.56..0.82): 390..540px with mid-gorge widening
    //  - Sector 4 Northern Breakout Basin (u > 0.82): flares out to 1120px boss arena
    let halfWidth = 440;
    let sectorIdx = 0;
    if (y > -520) {
      sectorIdx = 0;
      halfWidth = 1020;
    } else if (u < 0.28) {
      sectorIdx = 1;
      const t = (u - 0.034) / 0.246;
      halfWidth = lerp(860, 480, clamp(t, 0, 1)) + Math.sin(u * 26 + p2) * 48;
    } else if (u < 0.56) {
      sectorIdx = 2;
      const t = (u - 0.28) / 0.28;
      // Widen slightly around the mid-canyon split island (u ~ 0.42) so both sub-channels stay flyable!
      const islandWiden = Math.exp(-Math.pow((t - 0.50) / 0.16, 2)) * 210;
      halfWidth = 370 + Math.sin(u * 30 + p1) * 45 + islandWiden;
    } else if (u < 0.82) {
      sectorIdx = 3;
      const t = (u - 0.56) / 0.26;
      const midBasin = Math.exp(-Math.pow((t - 0.55) / 0.18, 2)) * 280;
      halfWidth = 410 + Math.cos(u * 28 + p3) * 52 + midBasin;
    } else {
      sectorIdx = 4;
      const t = (u - 0.82) / 0.18;
      halfWidth = lerp(520, 1140, clamp(t * 1.4, 0, 1));
    }

    // Subtle organic sandstone rock-face cragging along canyon walls
    const cragL = (Math.sin(i * 0.72 + p1) * 14 + Math.cos(i * 1.55 + p2) * 8) * bendEnv;
    const cragR = (Math.cos(i * 0.68 + p3) * 14 + Math.sin(i * 1.48 + p1) * 8) * bendEnv;

    // Mid-canyon split rock pillar island in Sector 2 (u in 0.37..0.47)
    let islandHalfW = 0;
    let islandOffsetX = 0;
    if (u > 0.365 && u < 0.475) {
      const iu = (u - 0.365) / 0.11;
      islandHalfW = Math.sin(iu * Math.PI) * 145;
      islandOffsetX = Math.sin(iu * Math.PI * 1.4) * 32;
    }

    spine.push({
      y,
      u,
      cx,
      halfWidth,
      leftX: cx - halfWidth - cragL,
      rightX: cx + halfWidth + cragR,
      sectorIdx,
      islandHalfW,
      islandX: cx + islandOffsetX
    });
  }

  // Place procedural offshore oil rigs in wider pockets & cliff-top radar domes along mesa rims
  const oilRigs = [];
  const rimRadars = [];
  const rigUs = [0.11, 0.21, 0.69, 0.88];
  for (let r = 0; r < rigUs.length; r++) {
    const targetY = -rigUs[r] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = (r % 2 === 0 ? 1 : -1);
    const offX = side * Math.min(nd.halfWidth * 0.48, 250);
    oilRigs.push({
      id: `hormuz_rig_${r + 1}`,
      x: nd.cx + offX,
      y: nd.y,
      r: 70,
      flareSide: side
    });
  }

  const radarUs = [0.16, 0.33, 0.51, 0.64, 0.78];
  for (let r = 0; r < radarUs.length; r++) {
    const targetY = -radarUs[r] * (-endY);
    const idx = clamp(Math.round((startY - targetY) / stepY), 0, spine.length - 1);
    const nd = spine[idx];
    const side = (r % 2 === 0 ? -1 : 1);
    rimRadars.push({
      id: `hormuz_radar_${r + 1}`,
      x: nd.cx + side * (nd.halfWidth + 135),
      y: nd.y,
      side
    });
  }

  return {
    seed,
    theme: 'hormuz',
    stepY,
    startY,
    endY,
    angelsRimAllowancePx: 290,
    angelsSoftBufferPx: 140,
    hardDeckStrikeDmgRatio: 0.30, // ~3-4 solid wall strikes = wraps
    hardDeckScrapeCdSec: 0.82,
    spine,
    oilRigs,
    rimRadars
  };
}

export function sampleCorridorAt(corridor, x, y) {
  if (!corridor || !corridor.spine || corridor.spine.length < 2) {
    return {
      cx: 0, halfWidth: 1200, leftX: -1200, rightX: 1200,
      signedOffset: x, absOffset: Math.abs(x),
      wallClearance: 1200 - Math.abs(x), pushDirX: x >= 0 ? -1 : 1,
      rimOverhang: 0, inIsland: false, sectorIdx: 0, progress: 0
    };
  }
  const { spine, startY, stepY } = corridor;
  const fIdx = clamp((startY - y) / stepY, 0, spine.length - 1);
  const i0 = Math.min(spine.length - 2, Math.floor(fIdx));
  const frac = fIdx - i0;
  const a = spine[i0];
  const b = spine[i0 + 1];

  const cx = lerp(a.cx, b.cx, frac);
  const leftX = lerp(a.leftX, b.leftX, frac);
  const rightX = lerp(a.rightX, b.rightX, frac);
  const halfWidth = (rightX - leftX) * 0.5;
  const midX = (leftX + rightX) * 0.5;
  const islandHalfW = lerp(a.islandHalfW, b.islandHalfW, frac);
  const islandX = lerp(a.islandX, b.islandX, frac);
  const progress = lerp(a.u, b.u, frac);
  const sectorIdx = frac < 0.5 ? a.sectorIdx : b.sectorIdx;

  const signedOffset = x - midX;
  const absOffset = Math.abs(signedOffset);
  const distLeft = x - leftX;
  const distRight = rightX - x;
  let wallClearance = Math.min(distLeft, distRight);
  let pushDirX = distLeft <= distRight ? 1 : -1;
  let inIsland = false;

  if (islandHalfW > 12) {
    const islDx = x - islandX;
    const islClear = Math.abs(islDx) - islandHalfW;
    if (islClear < wallClearance) {
      wallClearance = islClear;
      pushDirX = islDx >= 0 ? 1 : -1;
      inIsland = islClear <= 0;
    }
  }

  return {
    cx,
    halfWidth,
    leftX,
    rightX,
    signedOffset,
    absOffset,
    wallClearance,
    pushDirX,
    rimOverhang: Math.max(0, -Math.min(distLeft, distRight)),
    inIsland,
    islandHalfW,
    islandX,
    sectorIdx,
    progress
  };
}

export function isCorridorWaterAt(corridor, x, y) {
  if (!corridor) return true;
  if (y > corridor.startY - 120 || y < corridor.endY + 120) return false;
  const s = sampleCorridorAt(corridor, x, y);
  return s.wallClearance > 0;
}

/**
 * Hard Deck (500 FT) Canyon Wall Collision & Multi-Strike Deflection:
 * - Grazing within 55px triggers proximity warning.
 * - Hitting a canyon cliff face or island rock bounces the jet cleanly back
 *   into the open water trench, bends heading smoothly along the wall tangent,
 *   and applies heavy wall-strike damage (~30% maxHp, 0.82s scrape cooldown).
 */
export function resolveHardDeckCanyonWall(corridor, player, dt = 0.016) {
  const out = {
    nearWall: false,
    wallHit: false,
    damage: 0,
    impactX: player ? player.x : 0,
    impactY: player ? player.y : 0,
    sample: null
  };
  if (!corridor || !player || player.plane !== 0) return out;

  if ((player.canyonScrapeCd || 0) > 0) {
    player.canyonScrapeCd = Math.max(0, player.canyonScrapeCd - dt);
  }

  const s = sampleCorridorAt(corridor, player.x, player.y);
  out.sample = s;
  const jetR = Math.max(18, player.r || 20);

  if (s.wallClearance < jetR + 55) {
    out.nearWall = true;
  }

  // Clamp southern/northern canyon terminal walls gently
  if (player.y > corridor.startY - 260) {
    player.y = corridor.startY - 260;
    if (Math.sin(player.heading) > 0) player.heading = -Math.PI * 0.5;
  } else if (player.y < corridor.endY + 260) {
    player.y = corridor.endY + 260;
    if (Math.sin(player.heading) < 0) player.heading = Math.PI * 0.5;
  }

  if (s.wallClearance < jetR) {
    const pen = jetR - s.wallClearance;
    out.impactX = player.x - s.pushDirX * (jetR * 0.6);
    out.impactY = player.y;

    // Push jet cleanly back into navigable channel + brief safety cushion
    player.x += s.pushDirX * (pen + 10);

    // Smoothly deflect heading inward along the canyon wall tangent so pilot never gets pinned
    const vx = Math.cos(player.heading || 0);
    const vy = Math.sin(player.heading || 0);
    const outwardDot = vx * (-s.pushDirX);
    if (outwardDot > -0.15) {
      const reflectedVx = s.pushDirX * Math.max(0.38, Math.abs(vx) * 0.65);
      const keepVy = Math.abs(vy) < 0.25 ? -0.75 : vy;
      player.heading = Math.atan2(keepVy, reflectedVx);
    }

    if ((player.canyonScrapeCd || 0) <= 0) {
      player.canyonScrapeCd = corridor.hardDeckScrapeCdSec || 0.82;
      out.wallHit = true;
      out.damage = Math.max(18, Math.round((player.maxHp || 100) * (corridor.hardDeckStrikeDmgRatio || 0.30)));
    }
  }

  return out;
}

/**
 * Angels 20 (20,000 FT) High-Altitude Rim Skimming & Gentle Forced Pushback:
 * - Allows flying up to +290px OVER the canyon lips to cut corners cleanly.
 * - Beyond halfWidth + 290px (or past north/south corridor caps), gently banks
 *   the Tomcat back toward the canyon centerline just like Level 1's soft zone edge!
 */
export function stepAngels20CorridorPushback(corridor, player, dt = 0.016) {
  const out = { active: false, overRim: false, sample: null };
  if (!corridor || !player || player.plane !== 1) return out;

  const s = sampleCorridorAt(corridor, player.x, player.y);
  out.sample = s;
  out.overRim = s.rimOverhang > 0;

  const maxHighHalfW = s.halfWidth + (corridor.angelsRimAllowancePx || 290);
  const lateralExcess = s.absOffset - maxHighHalfW;
  const southExcess = player.y - (corridor.startY - 120);
  const northExcess = (corridor.endY + 120) - player.y;

  if (lateralExcess > 0 || southExcess > 0 || northExcess > 0) {
    out.active = true;
    const targetX = s.cx;
    const targetY = clamp(player.y, corridor.endY + 600, corridor.startY - 600);
    const backAng = Math.atan2(targetY - player.y, targetX - player.x);
    const diff = normalizeAngle(backAng - (player.heading || 0));
    const bankRate = 3.2 * dt;
    player.heading = (player.heading || 0) + clamp(diff, -bankRate, bankRate);

    // Gentle inward restoring drift so sustained afterburner cannot escape off-map
    if (lateralExcess > 24) {
      player.x += (s.signedOffset >= 0 ? -1 : 1) * Math.min(260, lateralExcess * 1.45) * dt;
    }
    if (southExcess > 24) player.y -= Math.min(260, southExcess * 1.45) * dt;
    if (northExcess > 24) player.y += Math.min(260, northExcess * 1.45) * dt;
  }

  return out;
}
