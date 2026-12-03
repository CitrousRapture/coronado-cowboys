/**
 * Airframe Collision Physics: Glancing Deflection, Wake-Shove,
 * Burner Shoulder-Check, Hormuz Wall-Slam, and Giant-Boss Jetwash.
 *
 * Pure, deterministic, Node-safe ES module (zero DOM or canvas globals).
 */

export const COLLISION_PHYSICS_CFG = Object.freeze({
  playerHitRadius: 16,
  contactCooldownSec: 0.35,
  playerKnockDamping: 8.5,
  enemyKnockDamping: 5.5,
  knockCutoffSpeed: 10,
  headOnDotThreshold: 0.62,
  headOnHitstopSec: 0.04,
  shoulderCheckHitstopSec: 0.036,
  wallSlamArmSec: 0.72,
  wallSlamBonusDamage: 180,
  // Small boss / elite tuning
  smallBossGlancePlayerImpulse: 310,
  smallBossGlanceEnemyImpulse: 210,
  smallBossHeadOnPlayerImpulse: 440,
  smallBossHeadOnEnemyImpulse: 250,
  smallBossCheckPlayerImpulse: 140,
  smallBossCheckEnemyImpulse: 540,
  smallBossGlanceDamage: 10,
  smallBossHeadOnDamage: 16,
  smallBossCheckSelfDamage: 5,
  smallBossCheckEnemyDamage: 68,
  smallBossStaggerSec: 1.15,
  // Light grunt tuning
  lightPlayerImpulse: 95,
  lightEnemyImpulse: 380,
  lightCheckEnemyImpulse: 520,
  lightNormalDamage: 16,
  lightCheckSelfDamage: 6,
  lightNormalEnemyDamage: 32,
  lightCheckEnemyDamage: 52,
  lightStaggerSec: 0.6,
  // Ramming prow relic
  rammingProwDamage: 240,
  // Giant stage boss (no solid bounce; fly over freely for turret strafing)
  giantBossContactDamage: 24
});

export const SMALL_BOSS_TYPES = new Set([
  'ace',
  'berkut',
  'blackjack',
  'ekranoplan',
  'tarantul',
  'ufo_heavy',
  'tanker',
  'corvette',
  'frigate',
  'cruiser'
]);

/**
 * Classify an enemy into one of three airframe collision weight tiers:
 * - 'giant_boss': multi-part stage bosses & Hormuz mega-bosses (no bounce, fly over freely)
 * - 'small_boss': elites / mini-bosses (solid glancing deflection + Burner Shoulder-Check)
 * - 'light': standard grunts (micro-jolt on player, wake-shove on enemy)
 */
export function classifyEnemyCollisionWeight(enemy) {
  if (!enemy) return 'light';
  if (enemy.type === 'boss') return 'giant_boss';
  if (
    enemy.isElite ||
    enemy.isMiniBoss ||
    SMALL_BOSS_TYPES.has(enemy.type) ||
    (enemy.maxHp || 0) >= 280
  ) {
    return 'small_boss';
  }
  return 'light';
}

/**
 * Integrate exponentially damped knockback velocity on a player or enemy
 * and tick down any active contact immunity / wall-slam timers.
 *
 * Returns `{ movedX, movedY, speed }` for optional VFX or wall checks.
 */
export function stepCollisionKnockback(entity, dt, dampingRate = COLLISION_PHYSICS_CFG.playerKnockDamping) {
  if (!entity || !(dt > 0) || !Number.isFinite(dt)) return { movedX: 0, movedY: 0, speed: 0 };

  if (entity._contactCd > 0) {
    entity._contactCd = Math.max(0, entity._contactCd - dt);
  }
  if (entity._wallSlamArmedTimer > 0) {
    entity._wallSlamArmedTimer = Math.max(0, entity._wallSlamArmedTimer - dt);
  }

  const vx = Number.isFinite(entity._knockVx) ? entity._knockVx : 0;
  const vy = Number.isFinite(entity._knockVy) ? entity._knockVy : 0;
  const speed = Math.hypot(vx, vy);
  if (!Number.isFinite(speed) || speed < COLLISION_PHYSICS_CFG.knockCutoffSpeed) {
    entity._knockVx = 0;
    entity._knockVy = 0;
    return { movedX: 0, movedY: 0, speed: 0 };
  }

  const movedX = vx * dt;
  const movedY = vy * dt;
  if (Number.isFinite(entity.x) && Number.isFinite(entity.y)) {
    entity.x += movedX;
    entity.y += movedY;
  }

  const decay = Math.exp(-dampingRate * dt);
  entity._knockVx = vx * decay;
  entity._knockVy = vy * decay;
  if (Math.hypot(entity._knockVx, entity._knockVy) < COLLISION_PHYSICS_CFG.knockCutoffSpeed) {
    entity._knockVx = 0;
    entity._knockVy = 0;
  }

  return { movedX, movedY, speed };
}

/**
 * Resolve same-altitude airframe contact between the player jet and an enemy.
 *
 * Mutates positions (overlap separation), `_knockVx`/`_knockVy`, `player.bank`,
 * `enemy._contactCd`, `enemy._wallSlamArmedTimer`, and `enemy.fireTimer` stagger.
 * Does NOT apply HP damage directly — returns an explicit outcome descriptor so
 * the engine can invoke `damagePlayer`, `damageEnemy`, VFX, audio, and hitstop.
 */
export function resolveAirframeContact(player, enemy, opts = {}) {
  const noHit = { collided: false, weight: 'light' };
  if (!player || !enemy || player.superActive || (enemy.hp || 0) <= 0) return noHit;
  if (enemy.plane !== player.plane) return noHit;
  if (
    !Number.isFinite(player.x) || !Number.isFinite(player.y) ||
    !Number.isFinite(enemy.x) || !Number.isFinite(enemy.y)
  ) {
    return noHit;
  }

  const playerR = opts.playerHitRadius ?? COLLISION_PHYSICS_CFG.playerHitRadius;
  const enemyR = Number.isFinite(enemy.r) ? enemy.r : 18;
  const minDist = enemyR + playerR;

  const dx = player.x - enemy.x;
  const dy = player.y - enemy.y;
  const dist = Math.hypot(dx, dy);
  if (!Number.isFinite(dist) || dist >= minDist) return noHit;

  const weight = classifyEnemyCollisionWeight(enemy);
  const heading = Number.isFinite(player.heading) ? player.heading : -Math.PI * 0.5;
  const fx = Math.cos(heading);
  const fy = Math.sin(heading);

  // Unit normal pointing from enemy -> player (fallback to perpendicular if centered)
  let nx, ny;
  if (dist > 0.001) {
    nx = dx / dist;
    ny = dy / dist;
  } else {
    nx = -fy;
    ny = fx;
  }

  const impactX = enemy.x + nx * Math.min(enemyR, dist * 0.5 + enemyR * 0.5);
  const impactY = enemy.y + ny * Math.min(enemyR, dist * 0.5 + enemyR * 0.5);

  // Giant stage bosses: zero bounce so the player can fly over decks to strafe turrets freely.
  if (weight === 'giant_boss') {
    return {
      collided: true,
      weight,
      kind: 'giant_boss',
      bounce: false,
      jetwash: true,
      onCooldown: false,
      playerDamage: COLLISION_PHYSICS_CFG.giantBossContactDamage,
      enemyDamage: 0,
      hitstopSec: 0,
      screenShake: 3.5,
      sparkCount: 0,
      ringColor: null,
      callout: null,
      impactX,
      impactY,
      nx,
      ny
    };
  }

  const rammingProw = Boolean(opts.rammingProw);
  const burnerActive = Boolean(player.abActive || (player.overdriveTimer || 0) > 0);
  const shoulderCheck = rammingProw || burnerActive;
  const overlap = Math.max(0, minDist - dist);

  // If this enemy is already inside its brief post-bounce immunity window, gently
  // separate overlapping hulls without re-triggering damage, hitstop, or pinballing.
  if ((enemy._contactCd || 0) > 0) {
    if (overlap > 0.5) {
      const pShare = weight === 'small_boss' ? (shoulderCheck ? 0.25 : 0.55) : 0.15;
      player.x += nx * overlap * pShare;
      player.y += ny * overlap * pShare;
      enemy.x -= nx * overlap * (1 - pShare);
      enemy.y -= ny * overlap * (1 - pShare);
    }
    return {
      collided: true,
      weight,
      kind: 'separated_cooldown',
      bounce: false,
      jetwash: false,
      onCooldown: true,
      playerDamage: 0,
      enemyDamage: 0,
      hitstopSec: 0,
      screenShake: 0,
      sparkCount: 0,
      ringColor: null,
      callout: null,
      impactX,
      impactY,
      nx,
      ny
    };
  }

  // Head-on alignment: 1.0 = flying straight into enemy center, 0.0 = parallel / grazing side-swipe
  const headOnDot = Math.max(0, Math.min(1, -(fx * nx + fy * ny)));
  const isHeadOn = headOnDot >= COLLISION_PHYSICS_CFG.headOnDotThreshold;

  // Tangent vector aligned with player forward motion for smooth glancing slide
  const dotN = fx * nx + fy * ny;
  let tx = fx - dotN * nx;
  let ty = fy - dotN * ny;
  const tLen = Math.hypot(tx, ty);
  if (tLen > 0.001) {
    tx /= tLen;
    ty /= tLen;
  } else {
    tx = -ny;
    ty = nx;
  }

  // Cross-product sign for directional jet bank/roll kick
  const bankSign = (fx * ny - fy * nx) >= 0 ? 1 : -1;

  // Set contact cooldown so both airframes clear cleanly
  enemy._contactCd = COLLISION_PHYSICS_CFG.contactCooldownSec;

  if (weight === 'small_boss') {
    if (shoulderCheck) {
      // Aggressive Burner / Ramming-Prow Shoulder-Check: slam the elite sideways!
      const pShare = 0.2;
      const push = overlap + 4;
      player.x += nx * push * pShare;
      player.y += ny * push * pShare;
      enemy.x -= nx * push * (1 - pShare);
      enemy.y -= ny * push * (1 - pShare);

      const pImp = COLLISION_PHYSICS_CFG.smallBossCheckPlayerImpulse;
      const eImp = COLLISION_PHYSICS_CFG.smallBossCheckEnemyImpulse;
      player._knockVx = (player._knockVx || 0) * 0.25 + (nx * 0.7 + tx * 0.3) * pImp;
      player._knockVy = (player._knockVy || 0) * 0.25 + (ny * 0.7 + ty * 0.3) * pImp;
      enemy._knockVx = (enemy._knockVx || 0) * 0.2 - nx * eImp + tx * (eImp * 0.25);
      enemy._knockVy = (enemy._knockVy || 0) * 0.2 - ny * eImp + ty * (eImp * 0.25);
      enemy._wallSlamArmedTimer = COLLISION_PHYSICS_CFG.wallSlamArmSec;

      // Interrupt elite firing volley briefly
      enemy.fireTimer = Math.max(enemy.fireTimer || 0, COLLISION_PHYSICS_CFG.smallBossStaggerSec);
      player.bank = Math.max(-1.15, Math.min(1.15, (player.bank || 0) + bankSign * 0.7));

      return {
        collided: true,
        weight,
        kind: rammingProw ? 'ramming_prow' : 'burner_check',
        bounce: true,
        jetwash: false,
        onCooldown: false,
        isHeadOn,
        playerDamage: rammingProw ? 0 : COLLISION_PHYSICS_CFG.smallBossCheckSelfDamage,
        enemyDamage: rammingProw ? COLLISION_PHYSICS_CFG.rammingProwDamage : COLLISION_PHYSICS_CFG.smallBossCheckEnemyDamage,
        hitstopSec: COLLISION_PHYSICS_CFG.shoulderCheckHitstopSec,
        screenShake: 9.5,
        sparkCount: 16,
        ringColor: rammingProw ? '#34d399' : '#38bdf8',
        callout: rammingProw ? 'RAMMED 240!' : '★ BURNER CHECK! ★',
        calloutColor: rammingProw ? '#34d399' : '#7dd3fc',
        impactX,
        impactY,
        nx,
        ny
      };
    }

    // Standard small-boss deflection: Glancing Wing-Clip vs Head-On Rebound
    const pShare = 0.62;
    const push = overlap + 5;
    player.x += nx * push * pShare;
    player.y += ny * push * pShare;
    enemy.x -= nx * push * (1 - pShare);
    enemy.y -= ny * push * (1 - pShare);

    const pImp = isHeadOn
      ? COLLISION_PHYSICS_CFG.smallBossHeadOnPlayerImpulse
      : COLLISION_PHYSICS_CFG.smallBossGlancePlayerImpulse;
    const eImp = isHeadOn
      ? COLLISION_PHYSICS_CFG.smallBossHeadOnEnemyImpulse
      : COLLISION_PHYSICS_CFG.smallBossGlanceEnemyImpulse;

    // Glancing blows preserve forward tangent momentum; head-on rebounds sharply along normal
    const normBlend = isHeadOn ? 0.92 : 0.74;
    const tanBlend = isHeadOn ? 0.14 : 0.42;
    player._knockVx = (player._knockVx || 0) * 0.2 + (nx * normBlend + tx * tanBlend) * pImp;
    player._knockVy = (player._knockVy || 0) * 0.2 + (ny * normBlend + ty * tanBlend) * pImp;
    enemy._knockVx = (enemy._knockVx || 0) * 0.2 - nx * eImp;
    enemy._knockVy = (enemy._knockVy || 0) * 0.2 - ny * eImp;
    enemy.fireTimer = Math.max(enemy.fireTimer || 0, 0.45);
    player.bank = Math.max(-1.25, Math.min(1.25, (player.bank || 0) + bankSign * (isHeadOn ? 1.05 : 0.8)));

    return {
      collided: true,
      weight,
      kind: isHeadOn ? 'head_on_bounce' : 'glancing_bounce',
      bounce: true,
      jetwash: false,
      onCooldown: false,
      isHeadOn,
      playerDamage: isHeadOn ? COLLISION_PHYSICS_CFG.smallBossHeadOnDamage : COLLISION_PHYSICS_CFG.smallBossGlanceDamage,
      enemyDamage: 32,
      hitstopSec: isHeadOn ? COLLISION_PHYSICS_CFG.headOnHitstopSec : 0,
      screenShake: isHeadOn ? 11.5 : 6.5,
      sparkCount: isHeadOn ? 16 : 10,
      ringColor: isHeadOn ? '#fb923c' : '#fde047',
      callout: isHeadOn ? '⚠ WATCH THE PAINT!' : 'WING CLIP!',
      calloutColor: isHeadOn ? '#fda4af' : '#fde047',
      impactX,
      impactY,
      nx,
      ny
    };
  }

  // Light grunt: keep player largely on course (tiny tactile jolt) and wake-shove grunt sideways!
  const pShare = 0.15;
  const push = overlap + 3;
  player.x += nx * push * pShare;
  player.y += ny * push * pShare;
  enemy.x -= nx * push * (1 - pShare);
  enemy.y -= ny * push * (1 - pShare);

  const pImp = shoulderCheck ? 55 : COLLISION_PHYSICS_CFG.lightPlayerImpulse;
  const eImp = shoulderCheck
    ? COLLISION_PHYSICS_CFG.lightCheckEnemyImpulse
    : COLLISION_PHYSICS_CFG.lightEnemyImpulse;

  player._knockVx = (player._knockVx || 0) * 0.3 + nx * pImp;
  player._knockVy = (player._knockVy || 0) * 0.3 + ny * pImp;
  enemy._knockVx = (enemy._knockVx || 0) * 0.2 - nx * eImp + tx * (eImp * 0.3);
  enemy._knockVy = (enemy._knockVy || 0) * 0.2 - ny * eImp + ty * (eImp * 0.3);
  enemy.fireTimer = Math.max(enemy.fireTimer || 0, COLLISION_PHYSICS_CFG.lightStaggerSec);
  if (shoulderCheck) {
    enemy._wallSlamArmedTimer = COLLISION_PHYSICS_CFG.wallSlamArmSec;
  }
  player.bank = Math.max(-1.05, Math.min(1.05, (player.bank || 0) + bankSign * 0.38));

  return {
    collided: true,
    weight,
    kind: rammingProw ? 'ramming_prow' : (burnerActive ? 'burner_cleave' : 'light_shove'),
    bounce: true,
    jetwash: false,
    onCooldown: false,
    isHeadOn,
    playerDamage: rammingProw ? 0 : (burnerActive ? COLLISION_PHYSICS_CFG.lightCheckSelfDamage : COLLISION_PHYSICS_CFG.lightNormalDamage),
    enemyDamage: rammingProw ? COLLISION_PHYSICS_CFG.rammingProwDamage : (burnerActive ? COLLISION_PHYSICS_CFG.lightCheckEnemyDamage : COLLISION_PHYSICS_CFG.lightNormalEnemyDamage),
    hitstopSec: 0,
    screenShake: shoulderCheck ? 5.5 : 3.5,
    sparkCount: shoulderCheck ? 11 : 7,
    ringColor: rammingProw ? '#34d399' : (burnerActive ? '#38bdf8' : '#fde047'),
    callout: rammingProw ? 'RAMMED 240!' : (burnerActive ? 'WAKE SHOVE!' : null),
    calloutColor: rammingProw ? '#34d399' : '#7dd3fc',
    impactX,
    impactY,
    nx,
    ny
  };
}

/**
 * Checks whether an enemy shoved by a Burner Shoulder-Check or wake-shove has
 * slammed into a Strait of Hormuz Hard Deck canyon wall or braided rock island.
 */
export function checkCorridorEnemyWallSlam(corridor, enemy, isCorridorWaterFn) {
  if (!corridor || !enemy || typeof isCorridorWaterFn !== 'function') return null;
  if (enemy.plane !== 0 || enemy.type === 'boss' || (enemy.hp || 0) <= 0) return null;
  if (!((enemy._wallSlamArmedTimer || 0) > 0)) return null;
  if (enemy.y <= corridor.breakoutY) return null;

  const insideWater = isCorridorWaterFn(corridor, enemy.x, enemy.y);
  if (insideWater) return null;

  enemy._wallSlamArmedTimer = 0;
  enemy._knockVx = -(enemy._knockVx || 0) * 0.35;
  enemy._knockVy = -(enemy._knockVy || 0) * 0.35;

  return {
    slammed: true,
    damage: COLLISION_PHYSICS_CFG.wallSlamBonusDamage,
    x: enemy.x,
    y: enemy.y,
    callout: `★ CANYON SLAM! +${COLLISION_PHYSICS_CFG.wallSlamBonusDamage} ★`
  };
}
