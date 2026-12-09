// Coronado Cowboys — Modular Enemy Projectile Fire System & Density Budget
// Extracted from gameEngine.js so enemy salvo density, caps, and firing cadences can be tuned cleanly.

export const ENEMY_FIRE_CONFIG = Object.freeze({
  maxEnemyBullets: 96,
  nonBossSoftCap: 64,
  nonBossCooldownMult: 1.58,
  bossCooldownMult: 1.24,
  bossSalvoScale: 0.85,
  bulletLifeMult: 0.92,
  bulletSpeedMult: 0.72
});

export function getEffectiveEnemyFireCooldown(enemy, config = ENEMY_FIRE_CONFIG) {
  const base = Math.max(0.05, Number(enemy && enemy.fireRate) || 1.0);
  const mult = enemy && enemy.type === 'boss'
    ? (config.bossCooldownMult || 1.24)
    : (config.nonBossCooldownMult || 1.58);
  return base * mult;
}

export function scaleBossSalvoCount(count, minCount = 1, config = ENEMY_FIRE_CONFIG) {
  const scale = Number.isFinite(config.bossSalvoScale) ? config.bossSalvoScale : 0.85;
  return Math.max(minCount, Math.round(count * scale));
}

export function scaleBossHalfSpread(half, minHalf = 1, config = ENEMY_FIRE_CONFIG) {
  if (half <= minHalf) return half;
  const scale = Number.isFinite(config.bossSalvoScale) ? config.bossSalvoScale : 0.85;
  return Math.max(minHalf, Math.round(half * scale));
}

/**
 * Emits an enemy projectile while enforcing the global and non-boss projectile screen budgets.
 * Boss shots remain prioritized up to maxEnemyBullets; regular enemies yield above nonBossSoftCap.
 */
export function pushEnemyBullet(enemyBullets, bullet, isBoss = false, config = ENEMY_FIRE_CONFIG) {
  if (!Array.isArray(enemyBullets) || !bullet) return false;
  const maxCap = Math.max(20, Number(config.maxEnemyBullets) || 96);
  const nonBossCap = Math.max(10, Math.min(maxCap, Number(config.nonBossSoftCap) || 64));

  if (!isBoss && enemyBullets.length >= nonBossCap) {
    return false;
  }
  if (enemyBullets.length >= maxCap) {
    return false;
  }

  const lifeMult = Number.isFinite(config.bulletLifeMult) ? config.bulletLifeMult : 0.92;
  const spdMult = Number.isFinite(config.bulletSpeedMult) ? config.bulletSpeedMult : 0.72;
  const scaledBullet = {
    ...bullet,
    vx: (Number(bullet.vx) || 0) * spdMult,
    vy: (Number(bullet.vy) || 0) * spdMult,
    life: Math.max(0.8, (Number(bullet.life) || 3.5) * lifeMult)
  };
  enemyBullets.push(scaledBullet);
  return true;
}

/**
 * Executes a single firing cycle for an enemy or boss, returning the number of projectiles emitted.
 */
export function fireEnemyWeapon({
  enemy: e,
  player: p,
  state,
  dx,
  dy,
  dist,
  threat,
  currentMapId = 'indian_ocean',
  rng = Math.random,
  config = ENEMY_FIRE_CONFIG
}) {
  if (!e || !p || !state || !Array.isArray(state.enemyBullets)) return 0;

  const isBoss = e.type === 'boss';
  const bullets = state.enemyBullets;
  let spawned = 0;
  const emit = (b) => {
    if (pushEnemyBullet(bullets, b, isBoss, config)) spawned++;
  };

  e.fireTimer = getEffectiveEnemyFireCooldown(e, config);

  if (isBoss) {
    const bk = e.bossKey || 'bear';
    const ph = e.bossPhase || 1;
    e.attackSeq = (e.attackSeq || 0) + 1;
    const baseAng = Math.atan2(dy, dx);

    if (e.isSurface) {
      const rawSpread = ((bk === 'redOctober' || bk === 'kremlin86') ? 4 : ((bk === 'kirov' || bk === 'mamont') ? 3 : 2)) + (ph >= 3 ? 2 : (ph === 2 ? 1 : 0));
      const spreadN = scaleBossHalfSpread(rawSpread, 2, config);
      const bSpd = (e.isNaval ? 235 : 225) + ph * 16;
      const bCol = e.isNaval ? '#38bdf8' : '#fb923c';
      for (let k = -spreadN; k <= spreadN; k++) {
        const a = baseAng + k * 0.20;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * bSpd, vy: Math.sin(a) * bSpd, plane: 0, r: 6, color: bCol, life: 4.5 });
      }
      if (ph >= 2 && e.attackSeq % 2 === 0) {
        for (let k = -1; k <= 1; k++) {
          const a = baseAng + k * 0.24;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * (bSpd + 35), vy: Math.sin(a) * (bSpd + 35), plane: 1, r: 6.2, color: '#facc15', life: 4.2 });
        }
      }
      if (ph >= 3 && e.attackSeq % 3 === 0) {
        const ringN = scaleBossSalvoCount(10, 6, config);
        for (let k = 0; k < ringN; k++) {
          const a = e.phaseTimer + (k / ringN) * Math.PI * 2;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 195, vy: Math.sin(a) * 195, plane: k % 2, r: 5.8, color: '#f43f5e', life: 4.4 });
        }
      }
    } else if (bk === 'kosmos') {
      const spokes = scaleBossSalvoCount(ph >= 3 ? 16 : (ph === 2 ? 12 : 10), 8, config);
      const spd = 215 + ph * 22;
      for (let k = 0; k < spokes; k++) {
        const a = (e.spinAngle || 0) + (k / spokes) * Math.PI * 2;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: k % 2, r: 6.5, color: k % 2 === 0 ? '#f43f5e' : '#38bdf8', life: 4.8 });
      }
    } else if (bk === 'buran') {
      if (ph >= 2 && e.attackSeq % 2 === 0) {
        const cnt = scaleBossSalvoCount(ph >= 3 ? 14 : 10, 8, config);
        for (let k = 0; k < cnt; k++) {
          const a = e.phaseTimer * 1.4 + (k / cnt) * Math.PI * 2;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, plane: e.plane, r: 6, color: '#c084fc', life: 4.4 });
        }
      } else {
        const half = scaleBossHalfSpread(ph >= 3 ? 5 : 3, 2, config);
        for (let k = -half; k <= half; k++) {
          const a = baseAng + k * 0.17;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * (265 + ph * 18), vy: Math.sin(a) * (265 + ph * 18), plane: e.plane, r: 6, color: '#22d3ee', life: 4.2 });
        }
      }
    } else if (bk === 'zetaPrime' || bk === 'overlordCore' || bk === 'pleiadian' || bk === 'dreadTriangle' || bk === 'fooPrime') {
      const rawSpokes = (bk === 'zetaPrime' || bk === 'overlordCore') ? (12 + ph * 4) : (8 + ph * 3);
      const spokes = scaleBossSalvoCount(rawSpokes, 8, config);
      const spd = 225 + ph * 22;
      for (let k = 0; k < spokes; k++) {
        const a = e.phaseTimer * 1.55 + (k / spokes) * Math.PI * 2;
        const col = k % 2 === 0 ? '#34d399' : '#e879f9';
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: k % 2, r: 6.4, color: col, life: 4.8 });
      }
    } else if (bk === 'tu2000' || bk === 'felon' || bk === 'spiral50' || bk === 'mig41' || bk === 'checkmate' || bk === 'buranOmega') {
      const half = scaleBossHalfSpread(ph >= 3 ? 4 : (ph === 2 ? 3 : 2), 2, config);
      const spd = (bk === 'tu2000' ? 350 : 320) + ph * 26;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * 0.14;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 6.2, color: bk === 'tu2000' ? '#22d3ee' : '#e879f9', life: 4.2 });
      }
      if (e.attackSeq % 2 === 0) {
        const cnt = scaleBossSalvoCount(ph >= 3 ? 12 : 8, 6, config);
        for (let k = 0; k < cnt; k++) {
          const a = e.phaseTimer * 1.4 + (k / cnt) * Math.PI * 2;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, plane: k % 2, r: 5.8, color: '#f43f5e', life: 4.0 });
        }
      }
    } else if (bk === 'firefox') {
      const half = scaleBossHalfSpread(ph >= 3 ? 4 : (ph === 2 ? 3 : 2), 2, config);
      const spd = 335 + ph * 28;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * 0.14;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 6.0, color: '#f43f5e', life: 4.0 });
      }
      if (e.attackSeq % 2 === 0) {
        const altP = e.plane === 0 ? 1 : 0;
        for (let k = -1; k <= 1; k++) {
          const a = baseAng + k * 0.21;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 280, vy: Math.sin(a) * 280, plane: altP, r: 5.8, color: '#fb7185', life: 3.8 });
        }
      }
    } else if (bk === 'mriya' || bk === 'halo' || bk === 'candid') {
      const half = scaleBossHalfSpread((bk === 'mriya' ? 4 : 3) + (ph >= 3 ? 1 : 0), 2, config);
      const spd = 210 + ph * 18;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * 0.19;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 6.4, color: bk === 'mriya' ? '#f43f5e' : '#fbbf24', life: 4.5 });
      }
      if (ph >= 2 && e.attackSeq % 2 === 0) {
        const cnt = scaleBossSalvoCount(bk === 'mriya' ? 12 : 8, 6, config);
        for (let k = 0; k < cnt; k++) {
          const a = e.phaseTimer * 1.2 + (k / cnt) * Math.PI * 2;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, plane: k % 2 === 0 ? e.plane : (e.plane ? 0 : 1), r: 6.0, color: '#fb923c', life: 4.3 });
        }
      }
    } else if (bk === 'ferret') {
      const half = scaleBossHalfSpread(ph >= 3 ? 4 : (ph === 2 ? 3 : 2), 2, config);
      const spd = 310 + ph * 26;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * 0.15;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 5.8, color: '#f43f5e', life: 4.0 });
      }
      if (e.attackSeq % 2 === 0) {
        const altP = e.plane === 0 ? 1 : 0;
        for (let k = -1; k <= 1; k++) {
          const a = baseAng + k * 0.22;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 265, vy: Math.sin(a) * 265, plane: altP, r: 5.8, color: '#c084fc', life: 3.8 });
        }
      }
    } else if (bk === 'mainstay') {
      const spokes = scaleBossSalvoCount(ph >= 3 ? 14 : (ph === 2 ? 10 : 8), 6, config);
      const spd = 205 + ph * 18;
      for (let k = 0; k < spokes; k++) {
        const a = e.phaseTimer * 1.15 + (k / spokes) * Math.PI * 2;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: k % 2 === 0 ? e.plane : (ph >= 2 ? (e.plane ? 0 : 1) : e.plane), r: 6.0, color: '#38bdf8', life: 4.4 });
      }
    } else if (bk === 'backfire' || bk === 'blackjackBoss') {
      const half = scaleBossHalfSpread((bk === 'blackjackBoss' ? 3 : 2) + (ph >= 3 ? 2 : (ph === 2 ? 1 : 0)), 2, config);
      const spd = (bk === 'blackjackBoss' ? 245 : 215) + ph * 18;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * 0.18;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 6.2, color: bk === 'blackjackBoss' ? '#e2e8f0' : '#fb923c', life: 4.3 });
      }
      if (ph >= 2 && e.attackSeq % 2 === 0) {
        for (const off of [-0.45, 0, 0.45]) {
          emit({ x: e.x, y: e.y, vx: Math.cos(baseAng + off) * 165, vy: Math.sin(baseAng + off) * 165, plane: e.plane, r: 8.2, color: '#facc15', life: 5.2 });
        }
      }
    } else if (bk === 'foxbat') {
      const half = scaleBossHalfSpread(ph >= 3 ? 3 : 2, 2, config);
      const spd = 315 + ph * 25;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * 0.14;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 5.6, color: ph >= 3 ? '#f43f5e' : '#fb923c', life: 3.8 });
      }
      if (ph >= 2 && e.attackSeq % 2 === 0) {
        for (const off of [-0.28, 0.28]) {
          emit({ x: e.x, y: e.y, vx: Math.cos(baseAng + off) * 255, vy: Math.sin(baseAng + off) * 255, plane: e.plane === 0 ? 1 : 0, r: 5.5, color: '#38bdf8', life: 3.6 });
        }
      }
    } else if (bk === 'bear') {
      let relAng = baseAng - e.angle;
      while (relAng > Math.PI) relAng -= Math.PI * 2;
      while (relAng < -Math.PI) relAng += Math.PI * 2;
      const onSix = Math.abs(relAng) > 2.05;
      const tailX = e.x - Math.cos(e.angle) * 56;
      const tailY = e.y - Math.sin(e.angle) * 56;

      if (onSix) {
        const halfT = scaleBossHalfSpread(ph >= 3 ? 3 : (ph === 2 ? 2 : 1), 1, config);
        const tSpd = 245 + ph * 22;
        for (let k = -halfT; k <= halfT; k++) {
          const a = baseAng + k * 0.15;
          emit({ x: tailX, y: tailY, vx: Math.cos(a) * tSpd, vy: Math.sin(a) * tSpd, plane: e.plane, r: 5.6, color: '#fde047', life: 3.8 });
        }
        if (e.attackSeq % 2 === 0) {
          const fAng = e.angle + Math.PI + (rng() - 0.5) * 0.9;
          emit({ x: tailX, y: tailY, vx: Math.cos(fAng) * 70, vy: Math.sin(fAng) * 70, plane: e.plane, r: 8.2, color: '#fb923c', life: 5.5 });
        }
      } else {
        const half = scaleBossHalfSpread(ph >= 3 ? 3 : 2, 2, config);
        const gap = ph === 1 ? 0.25 : 0.21;
        const spd = 185 + ph * 18;
        for (let k = -half; k <= half; k++) {
          const a = baseAng + k * gap;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 6.2, color: '#facc15', life: 4.5 });
        }
      }
      if (ph >= 2 && e.attackSeq % 3 === 0) {
        const perp = e.angle + Math.PI / 2;
        for (const side of [-1, 1]) {
          const px = e.x + Math.cos(perp) * (46 * side);
          const py = e.y + Math.sin(perp) * (46 * side);
          const launchAng = baseAng + side * 0.18;
          emit({ x: px, y: py, vx: Math.cos(launchAng) * (205 + ph * 16), vy: Math.sin(launchAng) * (205 + ph * 16), plane: e.plane, r: 7.4, color: '#f97316', life: 4.8 });
        }
      }
    } else {
      const half = scaleBossHalfSpread(ph >= 3 ? 4 : (ph === 2 ? 3 : 2), 2, config);
      const gap = ph === 1 ? 0.26 : 0.22;
      const spd = 175 + ph * 16;
      for (let k = -half; k <= half; k++) {
        const a = baseAng + k * gap;
        emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: e.plane, r: 6.2, color: '#facc15', life: 4.5 });
      }
      if (e.attackSeq % 2 === 0) {
        const mAng = baseAng + (rng() - 0.5) * 1.4;
        emit({ x: e.x, y: e.y, vx: Math.cos(mAng) * 65, vy: Math.sin(mAng) * 65, plane: e.plane, r: 8.2, color: '#fb923c', life: 6.0 });
      }
      if (ph >= 2 && e.attackSeq % 3 === 0) {
        const ringN = scaleBossSalvoCount(8, 6, config);
        for (let k = 0; k < ringN; k++) {
          const a = e.phaseTimer + (k / ringN) * Math.PI * 2;
          emit({ x: e.x, y: e.y, vx: Math.cos(a) * 175, vy: Math.sin(a) * 175, plane: e.plane, r: 5.8, color: '#f97316', life: 4.2 });
        }
      }
    }
  } else if (e.type === 'ufo_scout' || e.type === 'ufo_heavy') {
    const isH = e.type === 'ufo_heavy';
    const col = isH ? '#e879f9' : '#34d399';
    const half = isH ? 1 : 0;
    for (let k = -half; k <= half; k++) {
      const a = Math.atan2(dy, dx) + k * 0.20;
      emit({ x: e.x, y: e.y, vx: Math.cos(a) * (isH ? 290 : 265), vy: Math.sin(a) * (isH ? 290 : 265), plane: isH && k === 0 ? p.plane : e.plane, r: isH ? 6.0 : 5.4, color: col, life: 4.0 });
    }
  } else if (e.type === 'mig144' || e.type === 'su34') {
    const col = e.type === 'mig144' ? '#e879f9' : '#fbbf24';
    const spd = e.type === 'mig144' ? 295 : 265;
    for (let k = -1; k <= 1; k++) {
      const a = Math.atan2(dy, dx) + k * 0.18;
      emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: k === 0 ? p.plane : e.plane, r: 5.5, color: col, life: 3.8 });
    }
  } else if (e.type === 'ka50') {
    // Zone 4 Hard Deck Elite — Ka-50 Black Shark: 6-way dual-plane turret burst (4 wide Hard Deck flak + 2 aimed cross-plane Vikhr darts)
    const baseA = Math.atan2(dy, dx);
    for (const off of [-0.48, -0.18, 0.18, 0.48]) {
      emit({ x: e.x, y: e.y, vx: Math.cos(baseA + off) * 235, vy: Math.sin(baseA + off) * 235, plane: 0, r: 5.8, color: '#fbbf24', life: 3.7 });
    }
    for (const off of [-0.12, 0.12]) {
      emit({ x: e.x, y: e.y, vx: Math.cos(baseA + off) * 295, vy: Math.sin(baseA + off) * 295, plane: p.plane, r: 5.4, color: '#f43f5e', life: 3.6 });
    }
  } else if (e.type === 'berkut') {
    // Zone 4 Air Elite — Su-47 Berkut: 5-shot forward-swept cross-plane X-slash (3 fast Angels 20 core + 2 outer player-plane flankers)
    const baseA = Math.atan2(dy, dx);
    for (let k = -2; k <= 2; k++) {
      const a = baseA + k * 0.16;
      const isOuter = Math.abs(k) === 2;
      const spd = isOuter ? 280 : 315;
      emit({ x: e.x, y: e.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, plane: isOuter ? p.plane : e.plane, r: isOuter ? 5.6 : 5.2, color: isOuter ? '#c084fc' : '#f43f5e', life: 3.7 });
    }
  } else if (e.type === 'blackjack') {
    const baseA = Math.atan2(dy, dx);
    for (const off of [-0.16, 0.16]) {
      emit({ x: e.x, y: e.y, vx: Math.cos(baseA + off) * 275, vy: Math.sin(baseA + off) * 275, plane: e.plane, r: 5.2, color: '#e2e8f0', life: 3.6 });
    }
  } else if (e.type === 'ekranoplan') {
    // Zone 3 Hard Deck Specialist — KM Ekranoplan: wide 4-missile Moskit broadside wall across the waves
    const baseA = Math.atan2(dy, dx);
    for (const off of [-0.33, -0.11, 0.11, 0.33]) {
      const a = baseA + off;
      emit({ x: e.x, y: e.y, vx: Math.cos(a) * 245, vy: Math.sin(a) * 245, plane: 0, r: 6.0, color: '#38bdf8', life: 3.8 });
    }
  } else if (e.type === 'foxhound') {
    // Zone 3 Air Specialist — MiG-31 Foxhound: Mach-3 R-33 sniper spearhead (blistering center dart + tight wing darts)
    const baseA = Math.atan2(dy, dx);
    emit({ x: e.x, y: e.y, vx: Math.cos(baseA) * 375, vy: Math.sin(baseA) * 375, plane: e.plane, r: 5.2, color: '#e879f9', life: 3.5 });
    for (const off of [-0.075, 0.075]) {
      emit({ x: e.x, y: e.y, vx: Math.cos(baseA + off) * 305, vy: Math.sin(baseA + off) * 305, plane: e.plane, r: 4.6, color: '#a855f7', life: 3.3 });
    }
  } else if (e.type === 'hind') {
    // Zone 2 Hard Deck Flanker — Mi-24 Hind: 3-rocket S-5 pod fan across Hard Deck
    const baseA = Math.atan2(dy, dx);
    for (let k = -1; k <= 1; k++) {
      const a = baseA + k * 0.22;
      emit({ x: e.x, y: e.y, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, plane: 0, r: 5.0, color: '#a3e635', life: 3.5 });
    }
  } else if (e.type === 'flanker') {
    // Zone 2 Air Flanker — Su-27 Flanker: Twin-Rail staggered lead burst (1 direct + 1 leading player heading)
    const baseA = Math.atan2(dy, dx);
    const leadX = p.x + Math.cos(p.heading || 0) * 85 - e.x;
    const leadY = p.y + Math.sin(p.heading || 0) * 85 - e.y;
    const leadA = Math.atan2(leadY, leadX);
    emit({ x: e.x, y: e.y, vx: Math.cos(baseA) * 275, vy: Math.sin(baseA) * 275, plane: e.plane, r: 4.8, color: '#38bdf8', life: 3.4 });
    emit({ x: e.x, y: e.y, vx: Math.cos(leadA) * 245, vy: Math.sin(leadA) * 245, plane: e.plane, r: 4.6, color: '#7dd3fc', life: 3.5 });
  } else if (e.type === 'frigate') {
    // Zone 1 Hard Deck Swarm — Krivak Frigate: single slow, bright orange anti-ship flak shell
    const bEase = (currentMapId === 'indian_ocean' && threat.lvl <= 1 && state.kills < 20) ? 0.88 : 1.0;
    const spd = 185 * bEase;
    emit({ x: e.x, y: e.y, vx: (dx / dist) * spd, vy: (dy / dist) * spd, plane: 0, r: 6.2, color: '#fb923c', life: 3.6 });
  } else if (e.type === 'freestyle' || e.type === 'frogfoot') {
    const baseA = Math.atan2(dy, dx);
    const col = e.type === 'frogfoot' ? '#fb923c' : '#facc15';
    for (const off of [-0.11, 0.11]) {
      const a = baseA + off;
      emit({ x: e.x, y: e.y, vx: Math.cos(a) * 235, vy: Math.sin(a) * 235, plane: e.plane, r: 5, color: col, life: 3.5 });
    }
  } else if (e.type === 'bomber') {
    const bEase = (currentMapId === 'indian_ocean' && threat.lvl <= 1 && state.kills < 20) ? 0.85 : 1.0;
    const spd = 220 * bEase;
    emit({ x: e.x, y: e.y, vx: (dx / dist) * spd, vy: (dy / dist) * spd, plane: e.plane, r: 4.8, color: '#fb923c', life: 3.5 });
  } else if (e.type === 'tank') {
    const a = Math.atan2(dy, dx);
    emit({ x: e.x, y: e.y, vx: Math.cos(a) * 245, vy: Math.sin(a) * 245, plane: 0, r: 6, color: '#fb923c', life: 3.8 });
  } else {
    // Zone 1 Air Swarm — MiG-28 (& default): crisp single red tracer shot
    const bEase = (currentMapId === 'indian_ocean' && threat.lvl <= 1 && state.kills < 20) ? 0.85 : 1.0;
    const spd = (e.type === 'ace' ? 315 : 215) * bEase;
    emit({ x: e.x, y: e.y, vx: (dx / dist) * spd, vy: (dy / dist) * spd, plane: e.plane, r: 4.5, color: e.type === 'ace' ? '#facc15' : '#f43f5e', life: 3.4 });
  }

  return spawned;
}
