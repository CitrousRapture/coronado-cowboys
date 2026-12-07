// ============================================================
// STRAIT OF HORMUZ TACTICAL COMBAT, PROP & BOSS MILESTONE SYSTEM
// ============================================================
// Pure, zero-DOM simulation module powering Level 2 (Strait of Hormuz):
//  - Dual-altitude tactical risk/reward (Hard Deck radar masking + trench bonus
//    vs. Angels 20 rim-radar SAM locks & homing SA-2/SA-6 launches).
//  - Destructible corridor props (Hard Deck oil rigs with fireball/fuel/credit
//    rewards, and Angels 20 canyon-rim SAM radar batteries).
//  - Strict sequential Zone 1 -> 2 -> 3 -> 4 boss milestone triggering and
//    active zone-boss forward-scroll holdY resolution.
//  - Canyon-bounded S-weave fighter AI for Zones 1-3 air enemies.

import { sampleCorridorAt } from './corridorMapGen.js';

const DEFAULT_STAGE_BOSS_KILLS = Object.freeze({
  1: 12,
  2: 16,
  3: 20,
  4: 22
});

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function normalizeAngle(rad) {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Creates a fresh Hormuz dual-altitude tactical state object.
 */
export function createHormuzTacticsState() {
  return {
    radarMasked: false,
    trenchBonusActive: false,
    samLockProgress: 0,
    lockedRadarId: null,
    lockedRadarX: 0,
    lockedRadarY: 0,
    warnCd: 0,
    samFireCd: 0,
    lootMult: 1.0,
    abRechargeMult: 1.0
  };
}

/**
 * Advances dual-altitude Hormuz tactics:
 * - Hard Deck (plane 0): terrain-masks radar locks, grants +35% loot & +45% AB recharge.
 * - Angels 20 (plane 1, non-super): alive canyon-rim SAM radars within 980px acquire lock
 *   and launch homing SA-2/SA-6 missiles once lock reaches 1.0.
 * - Decays hitFlash timers on all corridor oilRigs and rimRadars.
 */
export function stepHormuzAltitudeTactics(
  tactics,
  {
    corridor,
    player,
    dt = 0.016,
    enemyBullets = null,
    onLockStart = null,
    onSamLaunch = null,
    onMaskBreak = null
  } = {}
) {
  if (!tactics || !corridor || !player) return tactics;
  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));

  tactics.warnCd = Math.max(0, (tactics.warnCd || 0) - safeDt);
  tactics.samFireCd = Math.max(0, (tactics.samFireCd || 0) - safeDt);

  // Decay hitFlash on all destructible corridor props
  if (Array.isArray(corridor.oilRigs)) {
    for (let i = 0; i < corridor.oilRigs.length; i++) {
      const rig = corridor.oilRigs[i];
      if (rig && rig.hitFlash > 0) {
        rig.hitFlash = Math.max(0, rig.hitFlash - safeDt);
      }
    }
  }
  if (Array.isArray(corridor.rimRadars)) {
    for (let i = 0; i < corridor.rimRadars.length; i++) {
      const rad = corridor.rimRadars[i];
      if (rad && rad.hitFlash > 0) {
        rad.hitFlash = Math.max(0, rad.hitFlash - safeDt);
      }
    }
  }
  if (Array.isArray(corridor.islandFortifications)) {
    for (let i = 0; i < corridor.islandFortifications.length; i++) {
      const fort = corridor.islandFortifications[i];
      if (!fort) continue;
      if (fort.hitFlash > 0) {
        fort.hitFlash = Math.max(0, fort.hitFlash - safeDt);
      }
      if (fort.alive !== false && Math.hypot(player.x - fort.x, player.y - fort.y) < 1200) {
        const desired = Math.atan2(player.y - fort.y, player.x - fort.x);
        const cur = Number.isFinite(fort.turretAngle) ? fort.turretAngle : desired;
        fort.turretAngle = cur + clamp(normalizeAngle(desired - cur), -2.4 * safeDt, 2.4 * safeDt);
      }
    }
  }

  if (player.plane === 0) {
    // Hard Deck (500 FT): Canyon walls mask SAM radar lock and activate Trench Run bonus
    const hadActiveLock = !tactics.radarMasked && (tactics.samLockProgress || 0) > 0.25;
    if (hadActiveLock && typeof onMaskBreak === 'function') {
      onMaskBreak();
    }
    tactics.radarMasked = true;
    tactics.trenchBonusActive = true;
    tactics.samLockProgress = Math.max(0, (tactics.samLockProgress || 0) - safeDt * 2.8);
    tactics.lockedRadarId = null;
    tactics.lootMult = 1.35;
    tactics.abRechargeMult = 1.45;
    return tactics;
  }

  // High altitude (Angels 20 / Super)
  tactics.radarMasked = false;
  tactics.trenchBonusActive = false;
  tactics.lootMult = 1.0;
  tactics.abRechargeMult = 1.0;

  if (player.superActive) {
    tactics.samLockProgress = Math.max(0, (tactics.samLockProgress || 0) - safeDt * 2.2);
    tactics.lockedRadarId = null;
    return tactics;
  }

  // Angels 20: find nearest alive rimRadar within 980px (preferring ahead/beside player)
  const radars = Array.isArray(corridor.rimRadars) ? corridor.rimRadars : [];
  let bestRadar = null;
  let bestScore = Infinity;
  for (let i = 0; i < radars.length; i++) {
    const rad = radars[i];
    if (!rad || rad.alive === false || (rad.hp !== undefined && rad.hp <= 0)) continue;
    const dx = rad.x - player.x;
    const dy = rad.y - player.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 980) continue;
    // Prefer radars ahead (north, rad.y <= player.y) or beside (+180px south) over trailing radars
    const aheadPenalty = rad.y > player.y + 180 ? 240 : 0;
    const score = dist + aheadPenalty;
    if (score < bestScore) {
      bestScore = score;
      bestRadar = rad;
    }
  }

  if (bestRadar) {
    const sector = bestRadar.sectorIdx || 1;
    const prevLock = tactics.samLockProgress || 0;
    const lockRate = 0.44 + sector * 0.06;
    tactics.samLockProgress = prevLock + lockRate * safeDt;
    tactics.lockedRadarId = bestRadar.id;
    tactics.lockedRadarX = bestRadar.x;
    tactics.lockedRadarY = bestRadar.y;
    bestRadar.lockTimer = tactics.samLockProgress;

    if (tactics.samLockProgress >= 0.35 && (tactics.warnCd || 0) <= 0) {
      tactics.warnCd = 3.2;
      if (typeof onLockStart === 'function') {
        onLockStart(bestRadar);
      }
    }

    if (tactics.samLockProgress >= 1.0) {
      tactics.samLockProgress = 0.28;
      tactics.samFireCd = 0.65;
      const toPx = player.x - bestRadar.x;
      const toPy = player.y - bestRadar.y;
      const dist = Math.hypot(toPx, toPy) || 1;
      const samSpeed = 340 + sector * 24;
      const sam = {
        x: bestRadar.x,
        y: bestRadar.y,
        vx: (toPx / dist) * samSpeed,
        vy: (toPy / dist) * samSpeed,
        plane: 1,
        r: 6.5,
        dmg: 14,
        color: '#f43f5e',
        life: 4.2,
        fromBoss: false,
        ordnanceKind: 'sam',
        homing: true,
        turnRate: 1.35
      };
      if (Array.isArray(enemyBullets)) {
        enemyBullets.push(sam);
      }
      if (typeof onSamLaunch === 'function') {
        onSamLaunch(bestRadar, sam);
      }
    }
  } else {
    tactics.samLockProgress = Math.max(0, (tactics.samLockProgress || 0) - safeDt * 1.4);
    tactics.lockedRadarId = null;
  }

  return tactics;
}

/**
 * Resolves a player projectile or explosion hit against destructible Hormuz props:
 * - Hard Deck (plane 0 or hitsAllPlanes): offshore oilRigs (fireball + fuel/credits/XP).
 * - Angels 20 (plane 1 or hitsAllPlanes): canyon-rim SAM rimRadars (silences SAM lock + credits/XP).
 */
export function resolveHormuzPropHit(
  corridor,
  {
    hitX,
    hitY,
    hitRadius = 18,
    dmg = 10,
    plane = 0,
    hitsAllPlanes = false
  } = {}
) {
  if (!corridor || !Number.isFinite(hitX) || !Number.isFinite(hitY)) {
    return { hit: false };
  }

  const damage = Math.max(0, Number.isFinite(dmg) ? dmg : 10);
  const radPad = Math.max(0, Number.isFinite(hitRadius) ? hitRadius : 18);

  if ((plane === 0 || hitsAllPlanes) && Array.isArray(corridor.oilRigs)) {
    for (let i = 0; i < corridor.oilRigs.length; i++) {
      const rig = corridor.oilRigs[i];
      if (!rig || rig.alive === false) continue;
      const curHp = Number.isFinite(rig.hp) ? rig.hp : 260;
      if (curHp <= 0) continue;
      const rSum = (rig.r || 74) + radPad;
      const dx = hitX - rig.x;
      const dy = hitY - rig.y;
      if (dx * dx + dy * dy <= rSum * rSum) {
        rig.hp = Math.max(0, curHp - damage);
        rig.hitFlash = 0.16;
        if (rig.hp <= 0) {
          rig.alive = false;
          return {
            hit: true,
            destroyed: true,
            kind: 'oilRig',
            prop: rig,
            blastRadius: 235,
            blastDmg: 175,
            fuelReward: 28,
            creditReward: 95,
            xpReward: 55
          };
        }
        return {
          hit: true,
          destroyed: false,
          kind: 'oilRig',
          prop: rig
        };
      }
    }
  }

  if ((plane === 1 || hitsAllPlanes) && Array.isArray(corridor.rimRadars)) {
    for (let i = 0; i < corridor.rimRadars.length; i++) {
      const rad = corridor.rimRadars[i];
      if (!rad || rad.alive === false) continue;
      const curHp = Number.isFinite(rad.hp) ? rad.hp : 180;
      if (curHp <= 0) continue;
      const rSum = (rad.r || 44) + radPad;
      const dx = hitX - rad.x;
      const dy = hitY - rad.y;
      if (dx * dx + dy * dy <= rSum * rSum) {
        rad.hp = Math.max(0, curHp - damage);
        rad.hitFlash = 0.16;
        if (rad.hp <= 0) {
          rad.alive = false;
          rad.lockTimer = 0;
          return {
            hit: true,
            destroyed: true,
            kind: 'rimRadar',
            prop: rad,
            blastRadius: 115,
            blastDmg: 40,
            fuelReward: 0,
            creditReward: 65,
            xpReward: 48
          };
        }
        return {
          hit: true,
          destroyed: false,
          kind: 'rimRadar',
          prop: rad
        };
      }
    }
  }

  if ((plane === 1 || hitsAllPlanes) && Array.isArray(corridor.islandFortifications)) {
    for (let i = 0; i < corridor.islandFortifications.length; i++) {
      const fort = corridor.islandFortifications[i];
      if (!fort || fort.alive === false) continue;
      const curHp = Number.isFinite(fort.hp) ? fort.hp : 160;
      if (curHp <= 0) continue;
      const rSum = (fort.r || 34) + radPad;
      const dx = hitX - fort.x;
      const dy = hitY - fort.y;
      if (dx * dx + dy * dy <= rSum * rSum) {
        fort.hp = Math.max(0, curHp - damage);
        fort.hitFlash = 0.16;
        if (fort.hp <= 0) {
          fort.alive = false;
          return {
            hit: true,
            destroyed: true,
            kind: 'islandTurret',
            prop: fort,
            blastRadius: 110,
            blastDmg: 45,
            fuelReward: 0,
            creditReward: 75,
            xpReward: 50
          };
        }
        return {
          hit: true,
          destroyed: false,
          kind: 'islandTurret',
          prop: fort
        };
      }
    }
  }

  return { hit: false };
}

/**
 * Checks Zones 1..4 in strict ascending order for the next Hormuz zone boss spawn milestone.
 * Never skips an undefeated earlier zone, ensuring clean 1 -> 2 -> 3 -> 4 boss progression.
 */
export function checkHormuzBossMilestone({
  corridor,
  player,
  zoneKills = {},
  bossSpawnedStages = {},
  bossDefeatedStages = {},
  hasActiveBoss = false,
  stageBossKillsMap = DEFAULT_STAGE_BOSS_KILLS
} = {}) {
  if (!corridor || !player || hasActiveBoss) return null;
  const gates = corridor.zoneBossGates || {};
  const killsMap = stageBossKillsMap || DEFAULT_STAGE_BOSS_KILLS;

  for (let z = 1; z <= 4; z++) {
    const defeated = Boolean(bossDefeatedStages && bossDefeatedStages[z]);
    if (defeated) continue;

    const spawned = Boolean(bossSpawnedStages && bossSpawnedStages[z]);
    if (spawned) {
      // Earlier zone boss was spawned and is not yet marked defeated; never skip ahead
      return null;
    }

    const gate = gates[z];
    const gateHit = Boolean(gate && Number.isFinite(gate.triggerY) && player.y <= gate.triggerY);
    const neededKills = Number.isFinite(killsMap[z]) ? killsMap[z] : DEFAULT_STAGE_BOSS_KILLS[z];
    const currentKills = (zoneKills && zoneKills[z]) || 0;
    const killsHit = currentKills >= neededKills;

    if (gateHit) {
      return { stageLvl: z, reason: 'gate' };
    }
    if (killsHit) {
      return { stageLvl: z, reason: 'kills' };
    }

    // Stop checking later zones so bosses always trigger strictly 1 -> 2 -> 3 -> 4
    return null;
  }

  return null;
}

/**
 * Returns the northward holdY coordinate for the currently active Zones 1-3 Hormuz boss,
 * or null if no active Zones 1-3 Hormuz boss is alive.
 */
export function computeHormuzActiveBossHoldY(corridor, enemies) {
  if (!corridor || !corridor.zoneBossGates || !Array.isArray(enemies)) return null;
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (
      e &&
      e.isHormuzBoss &&
      e.hp > 0 &&
      e.bossStageLvl >= 1 &&
      e.bossStageLvl <= 3
    ) {
      const gate = corridor.zoneBossGates[e.bossStageLvl];
      if (gate && Number.isFinite(gate.holdY)) {
        return gate.holdY;
      }
    }
  }
  return null;
}

/**
 * Guides normal (non-boss, non-surface) air enemies smoothly southward through Zones 1-3
 * in crisp canyon-bounded S-weaves so fighters stay inside the gorge instead of flying into cliffs.
 * Returns true if handled, or false in Zone 4 Breakout Basin (where 360-degree AI takes over).
 */
export function stepHormuzCanyonEnemyAI(enemy, corridor, player, dt = 0.016) {
  if (!enemy || !corridor || !player) return false;
  if (enemy.type === 'boss' || enemy.isHormuzBoss || enemy.isSurface || enemy.plane === 0) {
    return false;
  }

  const pSample = sampleCorridorAt(corridor, player.x, player.y);
  const eSample = sampleCorridorAt(corridor, enemy.x, enemy.y);
  if (pSample.inBreakoutBasin || eSample.inBreakoutBasin || eSample.sectorIdx >= 4) {
    return false;
  }

  const safeDt = Math.max(0, Math.min(0.1, Number.isFinite(dt) ? dt : 0.016));
  enemy._canyonWeaveT = (enemy._canyonWeaveT || 0) + safeDt;

  // Look ahead southward along the canyon gorge
  const lookAheadY = enemy.y + 180;
  const sp = sampleCorridorAt(corridor, enemy.x, lookAheadY);
  const minX = sp.leftX + 64;
  const maxX = sp.rightX - 64;

  let targetX = sp.cx;
  if (minX <= maxX) {
    const usableHalf = Math.max(40, (maxX - minX) * 0.5);
    const weaveAmp = Math.min(usableHalf * 0.72, 220);
    const weaveFreq = 2.15;
    const seedPhase = ((enemy.id || 0) * 7.3) + ((enemy.turnSign || 1) > 0 ? 0 : Math.PI);
    const weaveOff = Math.sin(enemy._canyonWeaveT * weaveFreq + seedPhase) * weaveAmp;
    const playerLaneX = clamp(player.x, minX, maxX);
    const anchorX = sp.cx * 0.55 + playerLaneX * 0.45;
    targetX = clamp(anchorX + weaveOff, minX, maxX);
  }

  const targetY = enemy.y + 240;
  const desiredAngle = Math.atan2(targetY - enemy.y, targetX - enemy.x);

  const curAngle = Number.isFinite(enemy.angle) ? enemy.angle : Math.PI * 0.5;
  const aDiff = normalizeAngle(desiredAngle - curAngle);
  const maxTurn = (enemy.type === 'bomber' ? 2.2 : 4.2) * safeDt;
  enemy.angle = curAngle + clamp(aDiff, -maxTurn, maxTurn);

  const spd = Math.max(80, Number.isFinite(enemy.speed) ? enemy.speed : 190);
  enemy.x += Math.cos(enemy.angle) * spd * safeDt;
  enemy.y += Math.sin(enemy.angle) * spd * safeDt;

  // Keep fighter cleanly inside canyon walls after moving
  const nowSp = sampleCorridorAt(corridor, enemy.x, enemy.y);
  const nowMinX = nowSp.leftX + 64;
  const nowMaxX = nowSp.rightX - 64;
  if (nowMinX <= nowMaxX) {
    if (enemy.x < nowMinX) {
      enemy.x = nowMinX;
      if (Math.cos(enemy.angle) < 0) {
        enemy.angle = Math.atan2(Math.max(0.45, Math.sin(enemy.angle)), Math.abs(Math.cos(enemy.angle)) * 0.4);
      }
    } else if (enemy.x > nowMaxX) {
      enemy.x = nowMaxX;
      if (Math.cos(enemy.angle) > 0) {
        enemy.angle = Math.atan2(Math.max(0.45, Math.sin(enemy.angle)), -Math.abs(Math.cos(enemy.angle)) * 0.4);
      }
    }
  }

  return true;
}
