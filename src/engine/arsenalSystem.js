// ============================================================
// CORONADO COWBOYS — ARSENAL & WEAPON SYSTEMS
// ============================================================
// Extracted from src/game/gameEngine.js (lines 5076-6425) with
// explicit dependency injection. Preserves all weapon timings,
// targeting, super modes, primary guns, secondary ordnance,
// wingmen, chaff/flares, VFX, audio, and combat math verbatim.

import {
  getViewportWorldBounds,
  rayToViewportEdge,
  resolveManualGunTargets
} from '../input/manualAimController.js';
import {
  getAirframeMunitionPlanePolicy,
  canMunitionTargetEnemy,
  computeSecondarySalvoPlan
} from './secondaryOrdnanceSystem.js';
import {
  swapRemove,
  selectNearestEnemies,
  clearBulletsInRadius
} from './entityUtils.js';
import { findClosestLivingBearTurret } from './bearBossSystem.js';
import { findNearestAliveSokolTurret } from './sokolBossSystem.js';
import { findNearestAliveVlastitelSubsystem } from './vlastitelBossSystem.js';
import { findNearestAliveZubrSubsystem } from './zubrBossSystem.js';
import { findNearestAliveEkranoplanSubsystem } from './ekranoplanBossSystem.js';
import { findNearestAliveZone4Subsystem } from './zone4BossSystem.js';
import {
  evaluateWeakspotGlintShot,
  triggerWeakspotGlintPop
} from './weakspotGlint.js';
import {
  findHormuzSubsystemAt,
  resolveHormuzBossHit
} from './hormuzBossSystem.js';
import { resolveHormuzPropHit } from './hormuzCombatSystem.js';
import {
  getPlayerGlassCannonSpeedDmgMult,
  formatSpeedDmgBadge
} from './speedDamageScaling.js';

export function createArsenalSystem({
  getState,
  getView,
  getProfile,
  getGpFrame,
  getWeakspotGlint,
  weakspotGlint: weakspotGlintRef,
  getSelectedAircraftCfg,
  getSelectedPilotCfg,
  getSelectedPilotData,
  getAircraftTreeBonuses,
  getPilotTalentBonuses,
  getStoryProgress,
  hasRelicOpt,
  getActiveCorridor,
  manualAim,
  gamepadManager,
  AudioFX,
  hasPixi,
  pixiVfx,
  emitShellCasing,
  pushParticle,
  pushTracer,
  spawnExplosion,
  spawnRing,
  addFloatingText,
  showBanner,
  gainXP,
  damageEnemy,
  applyDamageToBearAt,
  applyDamageToSokolAt,
  applyDamageToVlastitelAt,
  applyDamageToZubrAt,
  applyDamageToEkranoplanAt,
  applyDamageToZone4BossAt,
  triggerVlastitelGasMineHit,
  triggerZubrSeaMineHit,
  triggerEkranoplanCryoMineHit,
  abFill,
  abPct,
  afterburnerBtn,
  setHudWidth,
  setHudText,
  setHudShadow
} = {}) {
  function getCombatRadii() {
    const { W, H } = getView();
    // Inner circle = 1/3 of screen combat area (r = R * sqrt(1/3) ≈ 0.5774 * R); Outer ring = 2/3 area (MISSILES)
    const outerR = Math.max(240, Math.min(W, H) * 0.46);
    const gunR = outerR * 0.5774;
    return { gunR, outerR };
  }

  function handleHormuzPropHitFx(propRes) {
    if (!propRes || !propRes.hit || !propRes.prop) return;
    const state = getState();
    const pr = propRes.prop;
    const p = state.player;
    if (!propRes.destroyed) {
      spawnRing(pr.x, pr.y, propRes.kind === 'oilRig' ? '#fb923c' : '#38bdf8', 5, 38, pr.plane || 0);
      return;
    }
    AudioFX.explode(true);
    state.screenShake = Math.max(state.screenShake || 0, propRes.kind === 'oilRig' ? 16 : 11);
    spawnExplosion(pr.x, pr.y, pr.plane || 0, propRes.kind === 'oilRig' ? '#f97316' : '#38bdf8', propRes.kind === 'oilRig' ? 30 : 20, true);
    spawnRing(pr.x, pr.y, propRes.kind === 'oilRig' ? '#fde047' : '#38bdf8', 16, propRes.blastRadius || 160, pr.plane || 0);
    if (propRes.kind === 'oilRig') {
      addFloatingText(pr.x, pr.y - 34, '🛢 OIL RIG DETONATED! +FUEL & CR', '#fde047', 13);
      if (p && propRes.fuelReward) p.fuel = Math.min(p.maxFuel, p.fuel + propRes.fuelReward);
      // Chain-reaction fireball scorches nearby surface & air enemies!
      const bRSq = (propRes.blastRadius || 235) * (propRes.blastRadius || 235);
      for (let ei = state.enemies.length - 1; ei >= 0; ei--) {
        const en = state.enemies[ei];
        if (!en || en.hp <= 0) continue;
        const edx = en.x - pr.x, edy = en.y - pr.y;
        if (edx * edx + edy * edy <= bRSq) {
          damageEnemy(en, propRes.blastDmg || 175, true, 'missile');
        }
      }
    } else {
      addFloatingText(pr.x, pr.y - 34, '📡 SAM RADAR SILENCED! +XP', '#7dd3fc', 12);
      if (state.hormuzTactics && state.hormuzTactics.lockedRadarId === pr.id) {
        state.hormuzTactics.samLockProgress = 0;
        state.hormuzTactics.lockedRadarId = null;
      }
    }
    if (propRes.creditReward) {
      state.pickups.push({ kind: 'credit', x: pr.x, y: pr.y, plane: p ? p.plane : 0, val: propRes.creditReward, r: 10, life: 35 });
    }
    if (propRes.xpReward) gainXP(propRes.xpReward);
  }

  function findTarget(x, y, plane, mode = 'same', minDist = 0, maxDist = Infinity) {
    const state = getState();
    let best = null, bestDistSq = Infinity;
    const minSq = minDist * minDist;
    const maxSq = maxDist === Infinity ? Infinity : maxDist * maxDist;
    const enemies = state.enemies;
    for (let i = 0, n = enemies.length; i < n; i++) {
      const e = enemies[i];
      if (e.hp <= 0) continue;
      if (mode === 'same' && !e.dualPlaneTarget && e.plane !== plane) continue;
      if (mode === 'other' && !e.dualPlaneTarget && e.plane === plane) continue;
      const dx = e.x - x, dy = e.y - y;
      const dSq = dx * dx + dy * dy;
      if (dSq < minSq || dSq > maxSq) continue;
      if (dSq < bestDistSq) { bestDistSq = dSq; best = e; }
    }
    if (state.discoveries && state.discoveries.length) {
      for (let i = 0; i < state.discoveries.length; i++) {
        const d = state.discoveries[i];
        if (d.kind !== 'trawler' || d.hp <= 0) continue;
        const dx = d.x - x, dy = d.y - y;
        const dSq = dx * dx + dy * dy;
        if (dSq < minSq || dSq > maxSq) continue;
        if (dSq < bestDistSq) { bestDistSq = dSq; best = d; }
      }
    }
    return best;
  }

  const _gunScratch = [];
  const _mslScratch = [];
  const _superTargetScratch = [];

  function updateWeapons(dt) {
    const state = getState();
    const { W, H } = getView();
    const profile = getProfile();
    const weakspotGlint = typeof getWeakspotGlint === 'function' ? getWeakspotGlint() : weakspotGlintRef;
    const gpFrame = typeof getGpFrame === 'function' ? getGpFrame() : null;
    const p = state.player;
    const w = p.weapons;
    const t = p.timers;
    const _curAc = getSelectedAircraftCfg();
    const _pc = getSelectedPilotCfg();
    const _pd = getSelectedPilotData();
    const _tb = getAircraftTreeBonuses(_curAc.id);
    if (p.gunFrenzyTimer > 0) {
      p.gunFrenzyTimer -= dt;
      if (p.gunFrenzyTimer <= 0) p.gunFrenzyStacks = 0;
    }
    if ((p.postRollRofTimer || 0) > 0) p.postRollRofTimer = Math.max(0, p.postRollRofTimer - dt);
    if ((p.killOverclockTimer || 0) > 0) p.killOverclockTimer = Math.max(0, p.killOverclockTimer - dt);
    if ((p.guardianAutoFlareCd || 0) > 0) p.guardianAutoFlareCd = Math.max(0, p.guardianAutoFlareCd - dt);
    const _cmWep = p.cardMods || null;
    const _pt = getPilotTalentBonuses(_pc, _pd);
    const vaultPayrollBonus = (_pt.vaultDmgRank > 0 && (profile.credits || 0) >= 200)
      ? Math.min(0.35 * _pt.vaultDmgRank, Math.floor((profile.credits || 0) / 40) * 0.01)
      : (_pt.vaultDmgRank > 0 ? Math.min(0.10 * _pt.vaultDmgRank, Math.floor((profile.credits || 0) / 40) * 0.01) : 0);
    const snowballDmgBonus = _pt.creditSnowball ? Math.floor((state.cargo.credits || 0) / 100) * 0.05 : 0;
    const lowHpDmg = (p.hp < p.maxHp * 0.50) ? _pt.lowHpDmgMult : 1.0;
    const tempDmgBuff = (p.overdriveTimer > 0 ? 1.35 : 1.0) * (p.retaliateTimer > 0 ? 1.25 : 1.0);
    const _relAllDmg = (hasRelicOpt('twin_core') ? 0.22 : 0) + (hasRelicOpt('caterpillar_bounty') ? 0.25 : 0) + (hasRelicOpt('ascendant_protocol') ? 0.50 : 0);
    const baseDmgMult = (1 + profile.upgrades.vulcanCore * 0.18 + Math.max(0, (_pd.level || 1) - 1) * 0.03) * (_pc.dmgMult || 1) * (_pt.allDmgMult + vaultPayrollBonus + snowballDmgBonus + _relAllDmg) * lowHpDmg * tempDmgBuff;
    const frenzyDmgMult = 1 + (p.gunFrenzyStacks || 0) * 0.06;
    const abBoostActive = p.abActive || p.overdriveTimer > 0;
    const _bearRelicRof = (hasRelicOpt('swing_wing_fury') ? (p.abActive || p.plane === 1 ? 0.55 : 0.20) : 0) + (hasRelicOpt('cooldown_warp') ? 0.45 : 0);
    const _cardRofBonus = _cmWep ? ((_cmWep.gunRofBonus || 0) + (p.killOverclockTimer > 0 ? (_cmWep.killOverclockRof || 0) : 0) + (p.postRollRofTimer > 0 ? (_cmWep.postRollRofBonus || 0) : 0)) : 0;
    const frenzyRofMult = Math.max(0.65, (1 + (p.gunFrenzyStacks || 0) * 0.05 + (_tb.hasGunOverclock && abBoostActive ? 0.25 : 0) + (abBoostActive ? _pt.abRofBonus : 0) + (p.lvlOverchargeTimer > 0 ? 0.40 : 0) + _bearRelicRof + _cardRofBonus) * _pt.rofMult);
    let gunDmgMult = baseDmgMult * _tb.gunDmgMult * _pt.gunDmgMult * frenzyDmgMult * (1 + (_cmWep ? (_cmWep.gunDmgBonus || 0) : 0));
    let mslDmgMult = baseDmgMult * _tb.missileDmgMult * _pt.missileDmgMult * (1 + (_cmWep ? (_cmWep.munitionDmgBonus || 0) : 0)) * (hasRelicOpt('sniper_pierce') ? 1.40 : 1.0);
    const _storyProg = typeof getStoryProgress === 'function' ? getStoryProgress() : null;
    const _tgTrophyDmg = (_storyProg && _storyProg.campaignCleared && !(state && state.storyMode && state.storyMode.active)) ? 1.12 : 1.0;
    gunDmgMult *= _tgTrophyDmg; mslDmgMult *= _tgTrophyDmg;
    const dmgMult = Math.max(gunDmgMult, mslDmgMult);

    const _gcSpdMult = getPlayerGlassCannonSpeedDmgMult(_curAc, p);
    if (abFill && abPct) {
      setHudWidth(abFill, p.abFuel.toFixed(1) + '%');
      const _kinTag = (_gcSpdMult >= 1.15) ? ` • ${formatSpeedDmgBadge(_gcSpdMult)} DMG` : '';
      setHudText(abPct, p.abActive ? `ENGAGED!${_kinTag}` : (p.abFuel >= 99 ? `100% READY${_kinTag}` : `${Math.floor(p.abFuel)}% RECHARGE`));
      if (afterburnerBtn) {
        setHudShadow(afterburnerBtn, p.abActive ? '0 0 18px rgba(56,189,248,0.9)' : 'none');
      }
    }

    if (p.superActive) {
      const ac = _curAc;
      if (ac.superType === 'amraam') {
        // F/A-18C HORNET: ★ ALPHA STRIKE (mixed dual-altitude AMRAAM + AGM-88/Mk-83 strike salvo across BOTH planes!)
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.24;
          const airTgts = state.enemies.filter((en) => en.hp > 0 && en.plane === 1);
          const gndTgts = state.enemies.filter((en) => en.hp > 0 && en.plane === 0);
          const allSorted = selectNearestEnemies(state.enemies, p.x, p.y, 4, _superTargetScratch);
          for (let k = 0; k < 4; k++) {
            const isAgm = k % 2 === 1;
            const preferredPool = isAgm ? gndTgts : airTgts;
            const target = preferredPool.length
              ? preferredPool[Math.floor(k / 2) % preferredPool.length]
              : (allSorted.length ? allSorted[k % allSorted.length] : null);
            const spread = (k - 1.5) * 0.36;
            const ang = p.heading + spread;
            state.bullets.push({
              kind: isAgm ? 'phoenix' : 'sparrow',
              isMissile: true,
              groundBonusMult: isAgm ? 1.28 : 1.0,
              trailColor: isAgm ? '#f97316' : '#38bdf8',
              x: p.x + Math.cos(ang) * 16, y: p.y + Math.sin(ang) * 16,
              vx: Math.cos(ang) * (isAgm ? 340 : 410), vy: Math.sin(ang) * (isAgm ? 340 : 410),
              plane: target ? target.plane : (isAgm ? 0 : 1), hitsAllPlanes: true, target,
              dmg: ((isAgm ? 48 : 42) + p.level * 5) * dmgMult,
              blastR: isAgm ? 96 : 78, splashDmgRatio: isAgm ? 0.72 : 0.65,
              ringColor: isAgm ? '#f97316' : '#38bdf8',
              burstColor: isAgm ? '#f97316' : '#38bdf8',
              burstColor2: isAgm ? '#fde047' : '#bae6fd',
              r: isAgm ? 8 : 7, color: isAgm ? '#f97316' : '#38bdf8', life: 2.4
            });
          }
          AudioFX.sparrow();
        }
        t.superBoom -= dt;
        if (t.superBoom <= 0) {
          t.superBoom = 0.65;
          spawnRing(p.x, p.y, '#38bdf8', 20, 230, 1);
          spawnRing(p.x, p.y, '#f97316', 16, 210, 0);
          if (Math.random() < 0.45) {
            const quips = ['ALPHA STRIKE! FOX THREE + MAGNUM!', 'AMRAAM + AGM AWAY!', 'HORNET STING!'];
            addFloatingText(p.x, p.y - 34, quips[Math.floor(Math.random() * quips.length)], '#7dd3fc', 11);
          }
        }
        return;
      }

      if (ac.superType === 'alphaStrike') {
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.24;
          const tgts = selectNearestEnemies(state.enemies, p.x, p.y, 5, _superTargetScratch);
          for (let k = 0; k < 5; k++) {
            const target = tgts.length ? tgts[(k + Math.floor(state.time * 7)) % tgts.length] : null;
            const ang = target ? Math.atan2(target.y - p.y, target.x - p.x) : (p.heading + (k - 2) * 0.4);
            state.bullets.push({
              kind: 'superPhoenix', isMissile: true,
              x: p.x + Math.cos(ang + 0.4) * 24, y: p.y + Math.sin(ang + 0.4) * 24,
              vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
              plane: target ? target.plane : p.plane, hitsAllPlanes: true, target,
              dmg: (56 + p.level * 6) * dmgMult, r: 8, color: '#38bdf8', life: 2.2
            });
          }
          AudioFX.sparrow();
        }
        t.superBoom -= dt;
        if (t.superBoom <= 0) {
          t.superBoom = 0.7;
          spawnRing(p.x, p.y, '#22d3ee', 22, 280, 2);
        }
        return;
      }

      if (ac.superType === 'madBoom') {
        for (let i = 0, n = state.enemies.length; i < n; i++) {
          const e = state.enemies[i];
          if (e.hp <= 0 || e.type === 'boss') continue;
          const dx = p.x - e.x, dy = p.y - e.y, dSq = dx * dx + dy * dy;
          if (dSq > 4225 && dSq < 129600) {
            const d = Math.sqrt(dSq);
            e.x += (dx / d) * 145 * dt;
            e.y += (dy / d) * 145 * dt;
          }
        }
        t.superBoom -= dt;
        if (t.superBoom <= 0) {
          t.superBoom = 0.34;
          spawnRing(p.x, p.y, '#38bdf8', 18, 255, 2);
          spawnRing(p.x, p.y, '#fde047', 12, 185, 0);
          for (let i = 0, n = state.enemies.length; i < n; i++) {
            const e = state.enemies[i];
            if (e.hp > 0) {
              const dx = e.x - p.x, dy = e.y - p.y;
              if (dx * dx + dy * dy < 67600) {
                damageEnemy(e, (68 + p.level * 7) * dmgMult * (e.isSurface ? 1.4 : 1.0));
              }
            }
          }
          AudioFX.explode(false);
        }
        return;
      }

      if (ac.superType === 'unstableMach') {
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.14;
          const tgts = selectNearestEnemies(state.enemies, p.x, p.y, 3, _superTargetScratch);
          for (let k = 0; k < tgts.length; k++) {
            const tgt = tgts[k];
            damageEnemy(tgt, (44 + p.level * 5) * dmgMult);
            pushTracer({ x1: p.x, y1: p.y, x2: tgt.x, y2: tgt.y, color: '#fb7185', width: 3.4, plane: p.plane, life: 0.22, maxLife: 0.22, vfxStyle: 'x29_snap' });
          }
          AudioFX.vulcan();
        }
        t.superBoom -= dt;
        if (t.superBoom <= 0) {
          t.superBoom = 0.42;
          spawnRing(p.x, p.y, '#fb7185', 16, 210, 2);
        }
        return;
      }

      if (ac.superType === 'angelOfDeath') {
        state.enemyBullets.length = 0;
        t.superBoom -= dt;
        if (t.superBoom <= 0) {
          t.superBoom = 0.28;
          for (let s = -1; s <= 1; s += 2) {
            const ang = p.heading + s * 1.95;
            for (let f = 0; f < 4; f++) {
              pushParticle({
                x: p.x + Math.cos(ang) * (20 + f * 16), y: p.y + Math.sin(ang) * (20 + f * 16), plane: p.plane,
                vx: Math.cos(ang) * (150 + f * 35), vy: Math.sin(ang) * (150 + f * 35),
                life: 0.55, maxLife: 0.55, size: 5.5, color: '#fde047'
              });
            }
          }
          if (hasPixi()) {
            pixiVfx.spawnBurst({ kind: 'chaff', x: p.x, y: p.y, plane: p.plane, radius: 95, life: 0.42 });
          }
          const tgt = findTarget(p.x, p.y, p.plane, 'any', 0, 520);
          if (tgt) {
            pushTracer({ x1: p.x, y1: p.y, x2: tgt.x, y2: tgt.y, color: '#fbbf24', width: 4.2, plane: tgt.plane, life: 0.2, maxLife: 0.2, vfxStyle: 'howitzer_broadside' });
            spawnExplosion(tgt.x, tgt.y, tgt.plane, '#fbbf24', 18, true);
            spawnRing(tgt.x, tgt.y, '#fbbf24', 12, 130, tgt.plane);
            for (const e of state.enemies) {
              if (e.hp > 0 && Math.hypot(e.x - tgt.x, e.y - tgt.y) < 135) {
                damageEnemy(e, (92 + p.level * 9) * dmgMult);
              }
            }
            AudioFX.explode(true);
          }
        }
        return;
      }

      if (ac.superType === 'empBlackout') {
        // EA-6B PROWLER: ★ TOTAL BLACKOUT — clears bullets, freezes enemy fire for 5s, chains EMP lightning across BOTH planes!
        state.enemyBullets.length = 0;
        state.empJamTimer = Math.max(state.empJamTimer || 0, 1.5);
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.34;
          spawnRing(p.x, p.y, '#a78bfa', 18, 280, p.plane);
          let hitCnt = 0;
          for (const en of state.enemies) {
            if (en.hp > 0 && hitCnt < 6 && ((en.x - p.x) * (en.x - p.x) + (en.y - p.y) * (en.y - p.y)) < 211600) {
              hitCnt++;
              damageEnemy(en, (48 + p.level * 7) * dmgMult, true, 'missile');
              pushTracer({ x1: p.x, y1: p.y, x2: en.x, y2: en.y, plane: en.plane, color: '#a78bfa', width: 2.8, life: 0.18, maxLife: 0.18, vfxStyle: 'emp_tesla' });
              spawnExplosion(en.x, en.y, en.plane, '#38bdf8', 5, false);
            }
          }
          AudioFX.sparrow();
        }
      } else if (ac.superType === 'sonicBoom') {
        // SR-71A BLACKBIRD: ★ MACH 3.5 SONIC BOOM — plasma wake + Orbital Recon Laser Strikes on up to 3 targets!
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.36;
          spawnRing(p.x, p.y, '#38bdf8', 16, 210, p.plane);
          let _srHits = 0;
          for (let si = 0; si < state.enemies.length && _srHits < 3; si++) {
            const tg = state.enemies[si];
            if (tg.hp <= 0 || ((tg.x - p.x) * (tg.x - p.x) + (tg.y - p.y) * (tg.y - p.y)) >= 270400) continue;
            _srHits++;
            damageEnemy(tg, (68 + p.level * 9) * dmgMult, false, 'missile');
            pushTracer({ x1: tg.x, y1: tg.y - 360, x2: tg.x, y2: tg.y, plane: tg.plane, color: '#e0f2fe', width: 3.4, life: 0.28, maxLife: 0.28, vfxStyle: 'orbital_strike' });
            spawnRing(tg.x, tg.y, '#38bdf8', 10, 86, tg.plane);
            spawnExplosion(tg.x, tg.y, tg.plane, '#38bdf8', 12, true);
          }
          AudioFX.phoenix();
        }
      } else if (ac.superType === 'singularity') {
        // ★ S-4 SPORT MODEL ELEMENT-115 SINGULARITY: Gravity well pulls enemies, erases bullets & fires 16-spoke cosmic tachyon storm!
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.12;
          const singR = 470;
          const spokes = 16;
          const rot = state.time * 5.2;
          for (let s = 0; s < spokes; s++) {
            const a = rot + (s / spokes) * Math.PI * 2;
            pushTracer({
              x1: p.x + Math.cos(a) * 16, y1: p.y + Math.sin(a) * 16,
              x2: p.x + Math.cos(a) * singR, y2: p.y + Math.sin(a) * singR,
              plane: s % 2, color: s % 2 === 0 ? '#34d399' : '#c084fc', width: 3.6, glow: 0.78, life: 0.14, maxLife: 0.14, vfxStyle: 'singularity_spoke'
            });
          }
          if (hasPixi()) {
            pixiVfx.spawnBurst({ kind: 'singularity', x: p.x, y: p.y, plane: p.plane, color: '#a855f7', color2: '#34d399', radius: 145, life: 0.26 });
          }
          spawnRing(p.x, p.y, '#34d399', 22, singR * 0.9, p.plane);
          const sRSq = singR * singR;
          const tickDmg = (34 + p.level * 5) * dmgMult;
          for (let i = state.enemies.length - 1; i >= 0; i--) {
            const e = state.enemies[i];
            if (e.hp <= 0) continue;
            const dx = p.x - e.x, dy = p.y - e.y;
            const dSq = dx * dx + dy * dy;
            if (dSq <= sRSq) {
              if (e.type !== 'boss' && dSq > 110 * 110) {
                const d = Math.sqrt(dSq) || 1;
                e.x += (dx / d) * 38; e.y += (dy / d) * 38;
              }
              damageEnemy(e, tickDmg, true, 'heavyMissile');
            }
          }
          for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
            const b = state.enemyBullets[i];
            const dx = b.x - p.x, dy = b.y - p.y;
            if (dx * dx + dy * dy <= 340 * 340) swapRemove(state.enemyBullets, i);
          }
          AudioFX.phoenix();
        }
        return;
      }
      if (ac.superType === 'raptorApex') {
        // ★ F-22A RAPTOR SUPERCRUISE: Blistering 6-target simultaneous stealth JATM + AIM-9X alpha barrages across BOTH planes!
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.18;
          const alive = selectNearestEnemies(state.enemies, p.x, p.y, 6, _superTargetScratch);
          for (let k = 0; k < 6; k++) {
            const target = alive.length ? alive[k % alive.length] : null;
            const ang = p.heading + (k - 2.5) * 0.24;
            state.bullets.push({
              kind: k % 2 === 0 ? 'superPhoenix' : 'sparrow', isMissile: true,
              speedMult: 1.45, trailColor: '#e879f9', vfxTier: 5, vfxStyle: 'tachyon_lance',
              x: p.x + Math.cos(ang) * 16, y: p.y + Math.sin(ang) * 16,
              vx: Math.cos(ang) * 480, vy: Math.sin(ang) * 480,
              plane: target ? target.plane : p.plane, hitsAllPlanes: true, target,
              dmg: (56 + p.level * 6) * dmgMult, blastR: 82, r: 7.5, color: '#e879f9', life: 2.4
            });
          }
          AudioFX.sparrow();
        }
        return;
      }
      if (ac.superType === 'vtolBlossom') {
        // ★ F-35B VTOL DEATH BLOSSOM: 360° omnidirectional AE laser storm hitting EVERY direction across BOTH planes!
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.11;
          const blossomR = 440;
          const spokes = 12;
          const baseRot = state.time * 4.6;
          for (let s = 0; s < spokes; s++) {
            const a = baseRot + (s / spokes) * Math.PI * 2;
            const col = s % 2 === 0 ? '#22d3ee' : '#e879f9';
            pushTracer({
              x1: p.x + Math.cos(a) * 14, y1: p.y + Math.sin(a) * 14,
              x2: p.x + Math.cos(a) * blossomR, y2: p.y + Math.sin(a) * blossomR,
              plane: s % 2, color: col, width: 3.4, glow: 0.72, life: 0.13, maxLife: 0.13, vfxStyle: 'vtol_blossom'
            });
          }
          spawnRing(p.x, p.y, '#22d3ee', 26, blossomR * 0.92, p.plane);
          // Vaporize nearby enemy bullets & scorch ALL enemies in 360° radius on BOTH planes!
          const bRSq = blossomR * blossomR;
          const tickDmg = (26 + p.level * 4) * dmgMult;
          for (let i = state.enemies.length - 1; i >= 0; i--) {
            const e = state.enemies[i];
            if (e.hp <= 0) continue;
            const dx = e.x - p.x, dy = e.y - p.y;
            if (dx * dx + dy * dy <= bRSq) {
              damageEnemy(e, tickDmg, true, 'missile');
              if (Math.random() < 0.35) spawnRing(e.x, e.y, '#e879f9', 6, 36, e.plane);
            }
          }
          for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
            const b = state.enemyBullets[i];
            const dx = b.x - p.x, dy = b.y - p.y;
            if (dx * dx + dy * dy <= 280 * 280) swapRemove(state.enemyBullets, i);
          }
          AudioFX.sparrow();
        }
        return;
      }
      if (ac.superType === 'carpetBomb') {
        // A-6E INTRUDER: IRON HAND CARPET BOMB & AGM-65 MAVERICK SATURATION RUN!
        t.superPhoenix -= dt;
        if (t.superPhoenix <= 0) {
          t.superPhoenix = 0.24;
          // Drop twin staggered heavy Mk-82 carpet bomb blasts behind/under the Intruder!
          const perp = p.heading + Math.PI / 2;
          for (const side of [-1, 1]) {
            const bx = p.x - Math.cos(p.heading) * 26 + Math.cos(perp) * (side * (24 + Math.random() * 24));
            const by = p.y - Math.sin(p.heading) * 26 + Math.sin(perp) * (side * (24 + Math.random() * 24));
            spawnExplosion(bx, by, 0, '#f97316', 14, true);
            spawnRing(bx, by, '#fb923c', 12, 138, 0);
            for (const e of state.enemies) {
              if (e.hp > 0 && Math.hypot(e.x - bx, e.y - by) < 142) {
                const groundMult = (e.plane === 0 || e.isSurface) ? 1.35 : 0.8;
                damageEnemy(e, (52 + p.level * 6) * dmgMult * groundMult, true);
              }
            }
          }
          // Plus fire an AGM-65 Maverick at the nearest surface/boss target!
          const surfTgt = findTarget(p.x, p.y, 0, 'same') || findTarget(p.x, p.y, 1, 'any');
          if (surfTgt) {
            state.bullets.push({
              kind: 'phoenix',
              x: p.x, y: p.y,
              vx: Math.cos(p.heading) * 320, vy: Math.sin(p.heading) * 320,
              plane: surfTgt.plane, hitsAllPlanes: true, target: surfTgt,
              dmg: (62 + p.level * 6) * dmgMult, r: 9, blastR: 96, life: 2.4
            });
          }
          AudioFX.explode(true);
        }
        t.superBoom -= dt;
        if (t.superBoom <= 0) {
          t.superBoom = 0.72;
          if (Math.random() < 0.5) {
            const quips = ['BOMBS AWAY!', 'SHACK! DIRECT HIT!', 'IRON HAND RUN!'];
            addFloatingText(p.x, p.y - 34, quips[Math.floor(Math.random() * quips.length)], '#fdba74', 11);
          }
        }
        return;
      }

      // F-14A TOMCAT: ★ INVERTED MODE (4G Negative Dive — Angels 20 Air-to-Air ONLY!)
      t.superPhoenix -= dt;
      if (t.superPhoenix <= 0) {
        t.superPhoenix = 0.13;
        const airEnemies = state.enemies.filter((en) => en.hp > 0 && en.plane === 1);
        if (airEnemies.length > 0) {
          for (let side = -1; side <= 1; side += 2) {
            const target = airEnemies[Math.floor(Math.random() * airEnemies.length)];
            const perp = p.heading + (Math.PI / 2) * side;
            state.bullets.push({
              kind: 'superPhoenix', isMissile: true, airOnly: true,
              x: p.x + Math.cos(perp) * 18, y: p.y + Math.sin(perp) * 18,
              vx: Math.cos(p.heading) * 340 + Math.cos(perp) * 120,
              vy: Math.sin(p.heading) * 340 + Math.sin(perp) * 120,
              plane: 1, hitsAllPlanes: false, target,
              dmg: (54 + p.level * 6) * dmgMult, r: 9, life: 2.4
            });
          }
          AudioFX.phoenix();
        }
      }
      t.superBoom -= dt;
      if (t.superBoom <= 0) {
        t.superBoom = 0.52;
        spawnRing(p.x, p.y, '#fde047', 22, 245, 1);
        spawnRing(p.x, p.y, '#38bdf8', 14, 185, 1);
        let stuntedAny = false;
        for (const e of state.enemies) {
          if (e.plane !== 1) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) < 255) {
            damageEnemy(e, (40 + p.level * 4) * dmgMult);
            stuntedAny = true;
          }
        }
        if (stuntedAny && Math.random() < 0.45) {
          const quips = ['📸 POLAROID! +150', 'KEEPING UP FOREIGN RELATIONS!', 'INVERTED STUNT!', '4G NEGATIVE!'];
          state.score += 150;
          addFloatingText(p.x, p.y - 36, quips[Math.floor(Math.random() * quips.length)], '#fef08a', 11);
        }
      }
      return;
    }

    const { gunR: baseGunR, outerR } = getCombatRadii();
    const gunR = baseGunR * _tb.gunRangeMult;
    const missileMaxR = Math.max(outerR * 1.45, 560) * _tb.missileRangeMult;

    const _acPass = getSelectedAircraftCfg();
    if (_acPass.hasSonobuoyMines && !p.superActive) {
      p._mineTimer = (p._mineTimer || 0) - dt;
      if (p._mineTimer <= 0) {
        p._mineTimer = 1.65;
        if (!state.sonobuoys) state.sonobuoys = [];
        if (state.sonobuoys.length < 7) {
          state.sonobuoys.push({ x: p.x - Math.cos(p.heading) * 26, y: p.y - Math.sin(p.heading) * 26, life: 9.0, r: 95 });
        }
      }
      if (state.sonobuoys && state.sonobuoys.length) {
        for (let mi = state.sonobuoys.length - 1; mi >= 0; mi--) {
          const m = state.sonobuoys[mi];
          m.life -= dt;
          let det = false;
          for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
            const e = state.enemies[ei];
            if (e.hp > 0) {
              const sdx = e.x - m.x, sdy = e.y - m.y;
              if (sdx * sdx + sdy * sdy < 7744) { det = true; break; }
            }
          }
          if (det) {
            spawnRing(m.x, m.y, '#38bdf8', 10, 125, 0);
            for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
              const e = state.enemies[ei];
              if (e.hp > 0) {
                const sdx = e.x - m.x, sdy = e.y - m.y;
                if (sdx * sdx + sdy * sdy < 16384) {
                  damageEnemy(e, (52 + p.level * 5) * dmgMult * (e.isSurface ? 1.45 : 1.0));
                }
              }
            }
            AudioFX.explode(false);
            swapRemove(state.sonobuoys, mi);
          } else if (m.life <= 0) {
            swapRemove(state.sonobuoys, mi);
          }
        }
      }
    }
    const _aimW = manualAim.getState();
    let _vpBounds = null;
    let _manualRes = null;
    if (_aimW.active && !p.superActive) {
      _vpBounds = getViewportWorldBounds(state.camX, state.camY, W, H, 14);
      const _mOrigX = p.x + Math.cos(p.heading) * 10 + Math.cos(_aimW.angle) * 10;
      const _mOrigY = p.y + Math.sin(p.heading) * 10 + Math.sin(_aimW.angle) * 10;
      _manualRes = resolveManualGunTargets({
        originX: _mOrigX,
        originY: _mOrigY,
        aimWorldX: _aimW.worldX,
        aimWorldY: _aimW.worldY,
        aimAngle: _aimW.angle,
        bounds: _vpBounds,
        enemies: state.enemies,
        discoveries: state.discoveries,
        playerPlane: p.plane,
        gunRangeMult: _tb.gunRangeMult,
        directionalOnly: _aimW.aimStyle === 'directional'
      });
      _aimW.lockedTarget = _manualRes.lockedTarget;
      _aimW.altMismatchTarget = _manualRes.altMismatchTarget;
    }

    if (_acPass.hasBroadsideGuns && !p.superActive) {
      p._broadTimer = (p._broadTimer || 0) - dt;
      if (p._broadTimer <= 0) {
        let bTgt = null;
        let isDryBroadside = false;
        if (_aimW.active) {
          bTgt = _aimW.lockedTarget || _aimW.altMismatchTarget || null;
          if (!bTgt && _aimW.firing) {
            bTgt = { x: _aimW.worldX, y: _aimW.worldY, plane: p.plane };
            isDryBroadside = true;
          }
        } else {
          bTgt = findTarget(p.x, p.y, p.plane, 'any', 0, 390);
        }
        if (bTgt) {
          p._broadTimer = 0.62;
          const portX = p.x - Math.sin(p.heading) * 18;
          const portY = p.y + Math.cos(p.heading) * 18;
          const bPlane = bTgt.plane ?? p.plane;
          pushTracer({
            x1: portX, y1: portY, x2: bTgt.x, y2: bTgt.y,
            color: '#fbbf24', width: 3.6, glow: 0.55,
            plane: bPlane, life: 0.22, maxLife: 0.22,
            vfxStyle: 'howitzer_broadside'
          });
          if (!isDryBroadside) {
            spawnRing(bTgt.x, bTgt.y, '#f59e0b', 6, 72, bPlane);
            for (const e of state.enemies) {
              if (e.hp <= 0) continue;
              if (_aimW.active && _vpBounds && (e.x < _vpBounds.minX - (e.r || 18) || e.x > _vpBounds.maxX + (e.r || 18) || e.y < _vpBounds.minY - (e.r || 18) || e.y > _vpBounds.maxY + (e.r || 18))) continue;
              if (Math.hypot(e.x - bTgt.x, e.y - bTgt.y) < 76) {
                damageEnemy(e, (46 + p.level * 4.5) * dmgMult);
              }
            }
            AudioFX.explode(false);
          } else {
            AudioFX.vulcan();
          }
        }
      }
    }

    // 1. PRIMARY GUNS ZONE (Auto-Guns use stock gunR; Manual Control unlocks full visible screen!)
    t.vulcan -= dt;
    if (t.vulcan <= 0) {
      let samePlane = _gunScratch;
      const isManualFire = Boolean(_aimW.active && _manualRes);

      if (isManualFire) {
        samePlane = _manualRes.targets;
      } else {
        _gunScratch.length = 0;
        const _enList = state.enemies;
        for (let i = 0, n = _enList.length; i < n; i++) {
          const e = _enList[i];
          if (e.hp <= 0 || (!e.dualPlaneTarget && e.plane !== p.plane)) continue;
          const dx = e.x - p.x, dy = e.y - p.y;
          const lim = gunR + e.r;
          let dSq = dx * dx + dy * dy;
          let inRange = dSq <= lim * lim;
          if (!inRange && e.isHormuzBoss && e.hzSys && e.hzSys.subsystems) {
            for (let si = 0; si < e.hzSys.subsystems.length; si++) {
              const sub = e.hzSys.subsystems[si];
              if (!sub.alive) continue;
              const sdx = sub.wx - p.x, sdy = sub.wy - p.y;
              const sLim = gunR + sub.r + 18;
              const sdSq = sdx * sdx + sdy * sdy;
              if (sdSq <= sLim * sLim) { inRange = true; dSq = Math.min(dSq, sdSq); break; }
            }
          }
          if (inRange) { e._tmpDistSq = dSq; _gunScratch.push(e); }
        }
        const _gunCor = getActiveCorridor();
        if (_gunCor) {
          const propLists = p.plane === 0 ? [_gunCor.oilRigs] : [_gunCor.rimRadars];
          for (let pl = 0; pl < propLists.length; pl++) {
            const plist = propLists[pl];
            if (!plist) continue;
            for (let pi = 0; pi < plist.length; pi++) {
              const pr = plist[pi];
              if (!pr || pr.alive === false || (pr.hp || 0) <= 0) continue;
              const dx = pr.x - p.x, dy = pr.y - p.y;
              const lim = gunR + (pr.r || 48) + 22;
              const dSq = dx * dx + dy * dy;
              if (dSq <= lim * lim) {
                _gunScratch.push({ _isHormuzProp: true, prop: pr, x: pr.x, y: pr.y, r: pr.r || 48, hp: pr.hp, plane: pr.plane, _tmpDistSq: dSq });
              }
            }
          }
        }
        if (state.discoveries && state.discoveries.length) {
          for (let i = 0; i < state.discoveries.length; i++) {
            const d = state.discoveries[i];
            if (d.kind !== 'trawler' || d.hp <= 0) continue;
            const dx = d.x - p.x, dy = d.y - p.y;
            const lim = gunR + (d.r || 42) + 24;
            const dSq = dx * dx + dy * dy;
            if (dSq <= lim * lim) { d._tmpDistSq = dSq; _gunScratch.push(d); }
          }
        }
        if (_gunScratch.length > 1) _gunScratch.sort((a, b) => a._tmpDistSq - b._tmpDistSq);
        samePlane = _gunScratch;
      }

      const shouldFireTargets = samePlane.length > 0 && (!isManualFire || _aimW.firing || _aimW.autoFireOnLock);
      const shouldDryFire = isManualFire && samePlane.length === 0 && _aimW.firing;

      if (shouldFireTargets || shouldDryFire) {
        // Meek stock 0.33s rhythm -> accelerates dramatically with rank, 6,000 RPM Drive & TF30 Overclock!
        const rawCd = Math.max(0.068, 0.33 * Math.pow(0.89, w.vulcan - 1));
        t.vulcan = Math.max(0.052, rawCd / (_tb.gunRofMult * frenzyRofMult));
        const shots = Math.min(7, 1 + Math.floor((w.vulcan - 1) / 2) + _tb.extraGunBeams);
        const frenzyRatio = Math.min(1, (p.gunFrenzyStacks || 0) / 12);
        const gunVfxTier = Math.min(5, Math.floor((w.vulcan - 1) / 2) + _tb.gunTierCount);
        const _acIdGun = _acPass.id || 'f14';

        if (shouldDryFire) {
          // Empty-sky manual fire: emit live full-screen tracers without triggering on-hit splash/chain procs
          const col = frenzyRatio >= 0.5 ? '#fbbf24'
            : (gunVfxTier <= 0 ? '#cbd5e1' : (gunVfxTier <= 2 ? (p.plane === 0 ? '#fde047' : '#7dd3fc') : '#38bdf8'));
          const trWidth = 1.35 + Math.min(2.4, gunVfxTier * 0.36 + frenzyRatio * 0.9);
          const trGlow = 0.18 + Math.min(0.42, gunVfxTier * 0.065 + frenzyRatio * 0.16);
          const _gunStyle = frenzyRatio >= 0.45 ? 'vulcan_overclock'
            : (_acIdGun === 'ea6b' ? 'emp_tesla'
            : (_acIdGun === 'sr71' ? 'sr71_rail'
            : (_acIdGun === 's4' ? 'grav_beam'
            : (_acIdGun === 'ac130' ? 'howitzer_broadside'
            : (_acIdGun === 'x29' ? 'x29_snap'
            : (_acIdGun === 'e2c' ? 'awacs_link'
            : (_tb.hasSapheiSplash || _acIdGun === 'a6' ? 'saphei_flak' : 'vulcan_rotary')))))));

          const dryCount = Math.min(3, shots);
          const baseEnd = (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad')
            ? rayToViewportEdge(_manualRes.startX, _manualRes.startY, _manualRes.ux, _manualRes.uy, _vpBounds)
            : { x: _aimW.worldX, y: _aimW.worldY, dist: Math.hypot(_aimW.worldX - _manualRes.startX, _aimW.worldY - _manualRes.startY) };
          const baseAng = Math.atan2(baseEnd.y - _manualRes.startY, baseEnd.x - _manualRes.startX);
          const baseDist = Math.max(60, baseEnd.dist);

          for (let i = 0; i < dryCount; i++) {
            const fan = dryCount === 1 ? 0 : ((i / (dryCount - 1)) - 0.5) * 0.065;
            const a = baseAng + fan + (Math.random() - 0.5) * 0.015;
            pushTracer({
              x1: _manualRes.startX,
              y1: _manualRes.startY,
              x2: _manualRes.startX + Math.cos(a) * baseDist,
              y2: _manualRes.startY + Math.sin(a) * baseDist,
              plane: p.plane,
              color: col,
              width: trWidth,
              glow: trGlow,
              life: 0.095,
              maxLife: 0.095,
              vfxStyle: _gunStyle
            });
          }
          manualAim.notifyFired();
          AudioFX.vulcan();
          if (typeof emitShellCasing === 'function') {
            emitShellCasing({ x: p.x, y: p.y, angle: p.heading, plane: p.plane, jetVx: p.vx || 0, jetVy: p.vy || 0 });
          }
        } else {
          p.gunBurstCount = (p.gunBurstCount || 0) + 1;
          if (typeof emitShellCasing === 'function') {
            emitShellCasing({ x: p.x, y: p.y, angle: p.heading, plane: p.plane, jetVx: p.vx || 0, jetVy: p.vy || 0 });
          }
          const isTcsCrit = _tb.hasTcsCrit && (p.gunBurstCount % 4 === 0);
          const baseShotDmg = (9.5 + w.vulcan * 3.3) * gunDmgMult * (isTcsCrit ? 2.2 : 1.0);
          const _isAnvil = !!(p.capstones && p.capstones.guns === 'devils_anvil');
          // Visual progression: meek pale steel -> crisp sky/amber -> blazing gold -> white-hot plasma overdrive!
          const col = (isTcsCrit || _isAnvil) ? '#fde047'
            : (frenzyRatio >= 0.5 ? '#fbbf24'
            : (gunVfxTier <= 0 ? '#cbd5e1' : (gunVfxTier <= 2 ? (p.plane === 0 ? '#fde047' : '#7dd3fc') : '#38bdf8')));
          const trWidth = isTcsCrit ? 3.8 : ((_isAnvil ? 2.5 : 1.35) + Math.min(2.4, gunVfxTier * 0.36 + frenzyRatio * 0.9));
          const trGlow = isTcsCrit ? 0.62 : ((_isAnvil ? 0.45 : 0.18) + Math.min(0.42, gunVfxTier * 0.065 + frenzyRatio * 0.16));

          const muzX = isManualFire ? _manualRes.startX : (p.x + Math.cos(p.heading) * 18);
          const muzY = isManualFire ? _manualRes.startY : (p.y + Math.sin(p.heading) * 18);

          if (frenzyRatio >= 0.5 || isTcsCrit) {
            spawnRing(muzX, muzY, isTcsCrit ? '#fde047' : '#38bdf8', 3, 18 + frenzyRatio * 12, p.plane);
          }

          let landedAny = false;
          for (let i = 0; i < shots; i++) {
            const tgt = samePlane[i % samePlane.length];
            if (!tgt || tgt.hp <= 0) continue;
            landedAny = true;
            const jx = (Math.random() - 0.5) * 10;
            const jy = (Math.random() - 0.5) * 10;
            const startX = muzX;
            const startY = muzY;
            let endX = tgt.x + jx;
            let endY = tgt.y + jy;

            const shotDmg = baseShotDmg * (_tb.hasSapheiSplash && tgt.type === 'boss' ? 1.35 : 1.0);
            const preHp = tgt.hp;
            const isGlintHit = evaluateWeakspotGlintShot(weakspotGlint, {
              target: tgt,
              isManualFire,
              aimStyle: _aimW ? _aimW.aimStyle : 'directional',
              aimWorldX: _aimW ? _aimW.worldX : 0,
              aimWorldY: _aimW ? _aimW.worldY : 0,
              playerX: p.x,
              playerY: p.y,
              playerHeading: p.heading
            });
            const glintPop = isGlintHit
              ? triggerWeakspotGlintPop(weakspotGlint, state.enemies, {
                  baseCritDmg: Math.max(220, baseShotDmg * 14),
                  camX: state.camX,
                  viewW: W
                })
              : null;
            const totalShotDmg = glintPop ? (shotDmg + glintPop.originDmg) : shotDmg;
            const glintTurretInstakill = Boolean(glintPop && glintPop.instakillTurret && glintPop.subsystem);
            const glintSub = glintTurretInstakill ? glintPop.subsystem : null;
            const bossSubDmg = glintTurretInstakill ? glintPop.turretKillDmg : totalShotDmg;
            if (tgt.isMultiPartBear && tgt.bearSys && !tgt.bearSys.enraged) {
              let aimedTurret = glintSub;
              if (!aimedTurret) {
                if (isManualFire) {
                  if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                    // Directional cone: lock closest living turret to player
                    aimedTurret = findClosestLivingBearTurret(tgt, p.x, p.y, Infinity);
                  } else {
                    // Mouse / Cracked Drone pipper: hit turret under pipper, or ricochet if aiming at armored hull
                    aimedTurret = findClosestLivingBearTurret(tgt, _aimW.worldX, _aimW.worldY, 44);
                  }
                } else {
                  // Auto-guns: target closest living turret
                  aimedTurret = findClosestLivingBearTurret(tgt, p.x, p.y, gunR + 60);
                }
              }
              if (aimedTurret) {
                endX = aimedTurret.wx + jx * 0.45;
                endY = aimedTurret.wy + jy * 0.45;
                applyDamageToBearAt(tgt, bossSubDmg, endX, endY, 22, 'gun', aimedTurret);
              } else {
                const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                endX = rx; endY = ry;
                applyDamageToBearAt(tgt, totalShotDmg, rx, ry, 10, 'gun', null);
              }
            } else if (tgt.isMultiPartSokol && tgt.sokolSys && !tgt.sokolSys.enraged) {
              let aimedTurret = glintSub;
              if (!aimedTurret) {
                if (isManualFire) {
                  if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                    aimedTurret = findNearestAliveSokolTurret(tgt, p.x, p.y, Infinity);
                  } else {
                    aimedTurret = findNearestAliveSokolTurret(tgt, _aimW.worldX, _aimW.worldY, 44);
                  }
                } else {
                  aimedTurret = findNearestAliveSokolTurret(tgt, p.x, p.y, gunR + 70);
                }
              }
              if (aimedTurret) {
                endX = aimedTurret.wx + jx * 0.45;
                endY = aimedTurret.wy + jy * 0.45;
                applyDamageToSokolAt(tgt, bossSubDmg, endX, endY, 22, 'gun', aimedTurret);
              } else {
                const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                endX = rx; endY = ry;
                applyDamageToSokolAt(tgt, totalShotDmg, rx, ry, 10, 'gun', null);
              }
            } else if (tgt.isMultiPartVlastitel && tgt.vlastitelSys && !tgt.vlastitelSys.enraged) {
              let aimedSub = glintSub;
              if (!aimedSub) {
                if (isManualFire) {
                  if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                    aimedSub = findNearestAliveVlastitelSubsystem(tgt, p.x, p.y, Infinity);
                  } else {
                    aimedSub = findNearestAliveVlastitelSubsystem(tgt, _aimW.worldX, _aimW.worldY, 52);
                  }
                } else {
                  aimedSub = findNearestAliveVlastitelSubsystem(tgt, p.x, p.y, gunR + 90);
                }
              }
              if (aimedSub) {
                endX = aimedSub.wx + jx * 0.45;
                endY = aimedSub.wy + jy * 0.45;
                applyDamageToVlastitelAt(tgt, bossSubDmg, endX, endY, 24, 'gun', aimedSub);
              } else {
                const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                endX = rx; endY = ry;
                applyDamageToVlastitelAt(tgt, totalShotDmg, rx, ry, 12, 'gun', null);
              }
            } else if (tgt.isMultiPartZubr && tgt.zubrSys && !tgt.zubrSys.enraged) {
              let aimedSub = glintSub;
              if (!aimedSub) {
                if (isManualFire) {
                  if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                    aimedSub = findNearestAliveZubrSubsystem(tgt, p.x, p.y, Infinity);
                  } else {
                    aimedSub = findNearestAliveZubrSubsystem(tgt, _aimW.worldX, _aimW.worldY, 56);
                  }
                } else {
                  aimedSub = findNearestAliveZubrSubsystem(tgt, p.x, p.y, gunR + 95);
                }
              }
              if (aimedSub) {
                endX = aimedSub.wx + jx * 0.45;
                endY = aimedSub.wy + jy * 0.45;
                applyDamageToZubrAt(tgt, bossSubDmg, endX, endY, 26, 'gun', aimedSub);
              } else {
                const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                endX = rx; endY = ry;
                applyDamageToZubrAt(tgt, totalShotDmg, rx, ry, 12, 'gun', null);
              }
            } else if (tgt.isMultiPartEkranoplan && tgt.ekSys && !tgt.ekSys.enraged) {
              let aimedSub = glintSub;
              if (!aimedSub) {
                if (isManualFire) {
                  if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                    aimedSub = findNearestAliveEkranoplanSubsystem(tgt, p.x, p.y, Infinity);
                  } else {
                    aimedSub = findNearestAliveEkranoplanSubsystem(tgt, _aimW.worldX, _aimW.worldY, 64);
                  }
                } else {
                  aimedSub = findNearestAliveEkranoplanSubsystem(tgt, p.x, p.y, gunR + 115);
                }
              }
              if (aimedSub) {
                endX = aimedSub.wx + jx * 0.45;
                endY = aimedSub.wy + jy * 0.45;
                applyDamageToEkranoplanAt(tgt, bossSubDmg, endX, endY, 28, 'gun', aimedSub);
              } else {
                const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                endX = rx; endY = ry;
                applyDamageToEkranoplanAt(tgt, totalShotDmg, rx, ry, 14, 'gun', null);
              }
            } else if (tgt.isMultiPartZone4 && tgt.z4Sys && !tgt.z4Sys.enraged) {
              let aimedSub = glintSub;
              if (!aimedSub) {
                if (isManualFire) {
                  if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                    aimedSub = findNearestAliveZone4Subsystem(tgt, p.x, p.y, Infinity);
                  } else {
                    aimedSub = findNearestAliveZone4Subsystem(tgt, _aimW.worldX, _aimW.worldY, 68);
                  }
                } else {
                  aimedSub = findNearestAliveZone4Subsystem(tgt, p.x, p.y, gunR + 130);
                }
              }
              if (aimedSub) {
                endX = aimedSub.wx + jx * 0.45;
                endY = aimedSub.wy + jy * 0.45;
                applyDamageToZone4BossAt(tgt, bossSubDmg, endX, endY, 30, 'gun', aimedSub);
              } else {
                const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                endX = rx; endY = ry;
                applyDamageToZone4BossAt(tgt, totalShotDmg, rx, ry, 16, 'gun', null);
              }
            } else if (tgt._isHormuzProp && tgt.prop) {
              const _pCor = getActiveCorridor();
              if (_pCor) {
                const prHit = resolveHormuzPropHit(_pCor, {
                  hitX: tgt.prop.x,
                  hitY: tgt.prop.y,
                  hitRadius: (tgt.prop.r || 48) + 8,
                  dmg: totalShotDmg * _gcSpdMult,
                  plane: p.plane,
                  hitsAllPlanes: !!p.superActive
                });
                handleHormuzPropHitFx(prHit);
                tgt.hp = tgt.prop.alive === false ? 0 : (tgt.prop.hp || 0);
              }
            } else if (tgt.isHormuzBoss && tgt.hzSys) {
              let aimedSub = glintSub;
              if (!aimedSub) {
                if (isManualFire && _aimW && _aimW.aimStyle === 'pipper') {
                  aimedSub = findHormuzSubsystemAt(tgt, _aimW.worldX, _aimW.worldY, 64, p.plane);
                } else {
                  aimedSub = findHormuzSubsystemAt(tgt, p.x, p.y, gunR + 180, p.plane);
                }
              }
              const hitX = aimedSub ? (aimedSub.wx + jx * 0.4) : (isManualFire && _aimW && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX);
              const hitY = aimedSub ? (aimedSub.wy + jy * 0.4) : (isManualFire && _aimW && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY);
              endX = hitX;
              endY = hitY;
              const hzRes = resolveHormuzBossHit(tgt, {
                hitX,
                hitY,
                hitRadius: aimedSub ? 32 : 20,
                dmg: glintTurretInstakill ? totalShotDmg : totalShotDmg * _gcSpdMult,
                playerPlane: p.plane,
                explicitSubsystem: glintSub,
                instakillSubsystem: glintTurretInstakill
              });
              if (hzRes.destroyedSubsystem) {
                spawnExplosion(hzRes.destroyedSubsystem.wx, hzRes.destroyedSubsystem.wy, 0, '#f97316', 24, true);
                spawnRing(hzRes.destroyedSubsystem.wx, hzRes.destroyedSubsystem.wy, '#fde047', 14, 150, 0);
                AudioFX.explode(true);
                state.screenShake = Math.max(state.screenShake || 0, 14);
                addFloatingText(hzRes.destroyedSubsystem.wx, hzRes.destroyedSubsystem.wy - 26, `★ ${hzRes.destroyedSubsystem.label} DESTROYED!`, '#fde047', 12);
              }
              if (hzRes.triggeredEnrage) {
                AudioFX.explode(true);
                state.screenShake = Math.max(state.screenShake || 0, 18);
                spawnRing(tgt.x, tgt.y, '#f97316', 24, 240, 0);
                if (hasPixi()) {
                  if (typeof pixiVfx.triggerShockwave === 'function') {
                    pixiVfx.triggerShockwave({ worldX: tgt.x, worldY: tgt.y, strength: 1.15, maxRadius: 0.56, speed: 1.3 });
                  }
                  if (typeof pixiVfx.triggerSplashFlare === 'function') {
                    pixiVfx.triggerSplashFlare({ worldX: tgt.x, worldY: tgt.y, intensity: 0.95 });
                  }
                }
                showBanner(tgt.hzSys.cfg.enrageBanner, 'border-rose-400 text-amber-200');
              }
              if (hzRes.triggeredPhase3) {
                AudioFX.explode(true);
                state.screenShake = Math.max(state.screenShake || 0, 22);
                spawnRing(tgt.x, tgt.y, '#38bdf8', 26, 360, 0);
                if (hasPixi()) {
                  if (typeof pixiVfx.triggerShockwave === 'function') {
                    pixiVfx.triggerShockwave({ worldX: tgt.x, worldY: tgt.y, strength: 1.25, maxRadius: 0.64, speed: 1.35 });
                  }
                  if (typeof pixiVfx.triggerSplashFlare === 'function') {
                    pixiVfx.triggerSplashFlare({ worldX: tgt.x, worldY: tgt.y, intensity: 1.0 });
                  }
                }
                showBanner(tgt.hzSys.cfg.phase3Banner, 'border-cyan-300 text-amber-200');
              } else if (hzRes.shockwave && hasPixi() && typeof pixiVfx.triggerShockwave === 'function') {
                pixiVfx.triggerShockwave({
                  worldX: hzRes.shockwave.x,
                  worldY: hzRes.shockwave.y,
                  strength: hzRes.shockwave.strength,
                  maxRadius: hzRes.shockwave.maxRadius,
                  speed: hzRes.shockwave.speed
                });
              }
              if (tgt.hp <= 0) {
                tgt.hp = 1;
                damageEnemy(tgt, 2, false, 'gun');
              }
            } else {
              let hitMine = null;
              let hitMineKind = null;
              const aimX = (isManualFire && _aimW && _aimW.aimStyle === 'pipper') ? _aimW.worldX : endX;
              const aimY = (isManualFire && _aimW && _aimW.aimStyle === 'pipper') ? _aimW.worldY : endY;
              if (tgt.isMultiPartVlastitel && tgt.vlastitelSys && tgt.vlastitelSys.gasMines && tgt.vlastitelSys.gasMines.length > 0) {
                for (let mi = 0; mi < tgt.vlastitelSys.gasMines.length; mi++) {
                  const gm = tgt.vlastitelSys.gasMines[mi];
                  if (Math.hypot(gm.x - aimX, gm.y - aimY) <= gm.r + 36) { hitMine = gm; hitMineKind = 'vlastitel'; break; }
                }
              } else if (tgt.isMultiPartZubr && tgt.zubrSys && tgt.zubrSys.seaMines && tgt.zubrSys.seaMines.length > 0) {
                for (let mi = 0; mi < tgt.zubrSys.seaMines.length; mi++) {
                  const sm = tgt.zubrSys.seaMines[mi];
                  if (Math.hypot(sm.x - aimX, sm.y - aimY) <= sm.r + 36) { hitMine = sm; hitMineKind = 'zubr'; break; }
                }
              } else if (tgt.isMultiPartEkranoplan && tgt.ekSys && tgt.ekSys.cryoMines && tgt.ekSys.cryoMines.length > 0) {
                for (let mi = 0; mi < tgt.ekSys.cryoMines.length; mi++) {
                  const cm = tgt.ekSys.cryoMines[mi];
                  if (Math.hypot(cm.x - aimX, cm.y - aimY) <= cm.r + 38) { hitMine = cm; hitMineKind = 'ekranoplan'; break; }
                }
              }
              if (hitMine && hitMineKind === 'vlastitel') {
                endX = hitMine.x;
                endY = hitMine.y;
                triggerVlastitelGasMineHit(tgt, hitMine, totalShotDmg);
              } else if (hitMine && hitMineKind === 'zubr') {
                endX = hitMine.x;
                endY = hitMine.y;
                triggerZubrSeaMineHit(tgt, hitMine, totalShotDmg);
              } else if (hitMine && hitMineKind === 'ekranoplan') {
                endX = hitMine.x;
                endY = hitMine.y;
                triggerEkranoplanCryoMineHit(tgt, hitMine, totalShotDmg);
              } else {
                damageEnemy(tgt, totalShotDmg);
              }
            }
            if (glintPop) {
              AudioFX.glintDetonate(0, glintPop.pan);
              state.screenShake = Math.max(state.screenShake, glintTurretInstakill ? 15 : 11);
              spawnRing(glintPop.originX, glintPop.originY, '#fef08a', 10, glintTurretInstakill ? 155 : 125, glintPop.plane);
              addFloatingText(glintPop.originX, glintPop.originY - 26, glintTurretInstakill ? '★ TURRET INSTAKILL! ★' : '★ GLINT CRIT! ★', '#fef08a', 13);
              for (let gp = 0; gp < 14; gp++) {
                const ga = (Math.PI * 2 * gp) / 14 + Math.random() * 0.25;
                const gs = 140 + Math.random() * 210;
                pushParticle({
                  x: glintPop.originX, y: glintPop.originY, plane: glintPop.plane,
                  vx: Math.cos(ga) * gs, vy: Math.sin(ga) * gs,
                  life: 0.34, maxLife: 0.34, size: 4.2,
                  color: gp % 2 === 0 ? '#fef08a' : '#38bdf8'
                });
              }
              if (hasPixi()) {
                pixiVfx.spawnBurst({ kind: 'flash', x: glintPop.originX, y: glintPop.originY, plane: glintPop.plane, color: '#fef08a', radius: glintTurretInstakill ? 120 : 95, life: 0.30 });
              }
            }
            if (preHp > 0 && tgt.hp <= 0 && _tb.hasGunOverclock) {
              p.gunFrenzyStacks = Math.min(12, (p.gunFrenzyStacks || 0) + 1);
              p.gunFrenzyTimer = 5.5;
              if (_tb.fuelPerGunKill > 0) p.fuel = Math.min(p.maxFuel, p.fuel + _tb.fuelPerGunKill);
              if (p.gunFrenzyStacks % 4 === 0) {
                addFloatingText(p.x, p.y - 28, _tb.fuelPerGunKill > 0 ? `STINGER ×${p.gunFrenzyStacks} +FUEL!` : `OVERCLOCK ×${p.gunFrenzyStacks}!`, _tb.fuelPerGunKill > 0 ? '#34d399' : '#fbbf24', 10);
              }
            }
            if (isTcsCrit && i === 0) {
              spawnRing(tgt.x, tgt.y, '#fde047', 6, 36, p.plane);
              addFloatingText(tgt.x, tgt.y - 18, 'TCS CRIT!', '#fde047', 10);
              if (hasPixi()) {
                pixiVfx.spawnBurst({ kind: 'flash', x: tgt.x, y: tgt.y, plane: p.plane, color: '#fde047', radius: 48, life: 0.24 });
              }
            }
            // F/A-18C AN/AAS-38 NITE Hawk FLIR Cross-Plane Laser Strike (every 3rd burst!)
            if (_tb.hasFlirCrossPlane && i === 0 && (p.gunBurstCount % 3 === 0)) {
              let flirTgt = null;
              if (isManualFire && _vpBounds) {
                if (_aimW.altMismatchTarget && _aimW.altMismatchTarget.hp > 0) {
                  flirTgt = _aimW.altMismatchTarget;
                } else {
                  let bestSq = Infinity;
                  for (let fi = 0; fi < state.enemies.length; fi++) {
                    const fe = state.enemies[fi];
                    if (fe.hp <= 0 || fe.plane === p.plane) continue;
                    const fer = fe.r || 18;
                    if (fe.x < _vpBounds.minX - fer || fe.x > _vpBounds.maxX + fer || fe.y < _vpBounds.minY - fer || fe.y > _vpBounds.maxY + fer) continue;
                    const fdx = fe.x - _aimW.worldX, fdy = fe.y - _aimW.worldY;
                    const fSq = fdx * fdx + fdy * fdy;
                    if (fSq < bestSq) { bestSq = fSq; flirTgt = fe; }
                  }
                }
              } else {
                flirTgt = findTarget(p.x, p.y, p.plane, 'other', 0, gunR * 1.35);
              }
              if (flirTgt) {
                damageEnemy(flirTgt, shotDmg * 1.45, true);
                pushTracer({ x1: startX, y1: startY, x2: flirTgt.x, y2: flirTgt.y, plane: flirTgt.plane, color: '#4ade80', width: 2.8, glow: 0.55, life: 0.14, maxLife: 0.14, vfxStyle: 'flir_laser' });
                spawnRing(flirTgt.x, flirTgt.y, '#4ade80', 5, 30, flirTgt.plane);
                addFloatingText(flirTgt.x, flirTgt.y - 18, 'FLIR LOCK!', '#4ade80', 9);
              }
            }
            // Devil's Anvil Guns Grail: ignite hit targets for molten-gold burn DPS!
            const _cmGunHit = p.cardMods || null;
            if (_cmGunHit && _cmGunHit.gunBurnDps > 0 && tgt.hp > 0) {
              tgt.burnTimer = Math.max(tgt.burnTimer || 0, 3.0);
              tgt.burnDps = Math.max(tgt.burnDps || 0, _cmGunHit.gunBurnDps);
            }
            // PGU-28/B SAPHEI (Tree or In-Flight Card) / Mk-20 Rockeye / Devil's Anvil 20mm Explosive Shrapnel Splash
            const _cardSplashR = (_cmGunHit && _cmGunHit.gunSplashR) || 0;
            if (_tb.hasSapheiSplash || _cardSplashR > 0) {
              const spRad = Math.max(_tb.hasSapheiSplash ? (_tb.splashRadius || 46) : 0, _cardSplashR);
              const spRatio = Math.max(_tb.hasSapheiSplash ? 0.45 : 0, (_cmGunHit && _cmGunHit.gunSplashRatio) || 0.30);
              const spCol = (p.capstones && p.capstones.guns === 'devils_anvil') ? '#fde047' : (_tb.groundBonusMult > 1 ? '#2dd4bf' : '#fb923c');
              spawnRing(endX, endY, spCol, 5, spRad, p.plane);
              if (hasPixi()) {
                pixiVfx.spawnBurst({ kind: 'flak', x: endX, y: endY, plane: p.plane, color: spCol, color2: '#fde047', radius: spRad * 0.9, life: 0.24 });
              }
              const spRadSq = spRad * spRad;
              for (const other of state.enemies) {
                if (other !== tgt && other.hp > 0 && (other.plane === p.plane || _tb.groundBonusMult > 1)) {
                  const odx = other.x - endX, ody = other.y - endY;
                  if (odx * odx + ody * ody <= spRadSq) {
                    const gMult = (other.plane === 0 || other.isSurface) ? (_tb.groundBonusMult || 1) : 1;
                    damageEnemy(other, shotDmg * spRatio * gMult, true);
                  }
                }
              }
            }
            // AN/AVG-12 Lead HUD or F/A-18C JHMCS Off-Boresight Multi-Chain Sweep
            if (_tb.hasHudChain) {
              const maxChains = _tb.chainCount || 1;
              const hitSet = new Set([tgt]);
              let srcObj = tgt;
              for (let ch = 0; ch < maxChains; ch++) {
                let bestChain = null, bestD = 175;
                for (const other of state.enemies) {
                  if (!hitSet.has(other) && other.hp > 0 && other.plane === p.plane) {
                    const cd = Math.hypot(other.x - srcObj.x, other.y - srcObj.y);
                    if (cd < bestD) { bestD = cd; bestChain = other; }
                  }
                }
                if (!bestChain) break;
                hitSet.add(bestChain);
                damageEnemy(bestChain, shotDmg * 0.65, true);
                pushTracer({ x1: srcObj.x, y1: srcObj.y, x2: bestChain.x, y2: bestChain.y, plane: p.plane, color: maxChains > 1 ? '#34d399' : '#22d3ee', width: 2.3, glow: 0.55, life: 0.12, maxLife: 0.12, vfxStyle: 'chain_lightning' });
                spawnRing(bestChain.x, bestChain.y, maxChains > 1 ? '#34d399' : '#22d3ee', 4, 22, p.plane);
                srcObj = bestChain;
              }
            }

            const _gunStyle = isTcsCrit ? 'tcs_optical_crit'
              : (frenzyRatio >= 0.45 ? 'vulcan_overclock'
              : (_acIdGun === 'ea6b' ? 'emp_tesla'
              : (_acIdGun === 'sr71' ? 'sr71_rail'
              : (_acIdGun === 's4' ? 'grav_beam'
              : (_acIdGun === 'ac130' ? 'howitzer_broadside'
              : (_acIdGun === 'x29' ? 'x29_snap'
              : (_acIdGun === 'e2c' ? 'awacs_link'
              : (_tb.hasSapheiSplash || _acIdGun === 'a6' ? 'saphei_flak' : 'vulcan_rotary'))))))));
            pushTracer({
              x1: startX, y1: startY, x2: endX, y2: endY,
              plane: p.plane, color: col, width: trWidth, glow: trGlow,
              life: isTcsCrit ? 0.13 : 0.095, maxLife: isTcsCrit ? 0.13 : 0.095,
              vfxStyle: _gunStyle
            });
            const sparkCount = gunVfxTier <= 0 ? 2 : (isTcsCrit ? 7 : Math.min(6, 2 + Math.floor(gunVfxTier / 2)));
            for (let sp = 0; sp < sparkCount; sp++) {
              const sa = Math.random() * Math.PI * 2;
              pushParticle({
                kind: 'spark',
                x: endX, y: endY, plane: p.plane,
                vx: Math.cos(sa) * (95 + Math.random() * 135),
                vy: Math.sin(sa) * (95 + Math.random() * 135),
                life: 0.16, maxLife: 0.16, size: isTcsCrit ? 3.2 : (1.8 + gunVfxTier * 0.24),
                color: isTcsCrit ? '#fde047' : (gunVfxTier <= 0 ? '#fbbf24' : '#fef9c3')
              });
            }
          }
          if (isManualFire) {
            manualAim.notifyFired();
            if (landedAny) manualAim.notifyHit(isTcsCrit);
            if (isTcsCrit && gpFrame && gpFrame.connected && gamepadManager) gamepadManager.rumble(0.28, 60);
          }
          AudioFX.vulcan();
        }
      }
    }

    if ((p._rioRippleCd || 0) > 0) p._rioRippleCd = Math.max(0, p._rioRippleCd - dt);

    const _munitionPolicy = getAirframeMunitionPlanePolicy(_acPass.id);
    const _airOnlyMunitions = _munitionPolicy.airOnly;

    // 2. PASSIVE SECONDARY SLOT 1 — FRAGMENTATION HEAT-SEEKER (low frequency, crisp AoE pocket-clear)
    const _cmMun = p.cardMods || null;
    const _munExtraVolley = (_cmMun && _cmMun.munitionBonusVolley) || 0;
    const _munBlastMult = 1 + ((_cmMun && _cmMun.munitionBlastBonus) || 0);
    const _munCdMult = Math.max(0.45, 1 - ((_cmMun && _cmMun.munitionCdReduction) || 0));
    if (w.sidewinder > 0) {
      t.sidewinder -= dt;
      if (t.sidewinder <= 0) {
        const swPlane = _airOnlyMunitions ? 1 : p.plane;
        const firstTgt = findTarget(p.x, p.y, swPlane, 'same', baseGunR * 0.85, missileMaxR);
        if (firstTgt) {
          const salvo = computeSecondarySalvoPlan({
            slot: 'sidewinder',
            level: w.sidewinder,
            treeBonuses: _tb,
            mslDmgMult,
            aircraftId: _acPass.id
          });
          const swCount = salvo.count + _munExtraVolley;
          const swBlastR = Math.round(salvo.blastR * _munBlastMult);
          t.sidewinder = salvo.cooldownSec * _munCdMult;
          const mslTrailCol = _tb.hasSixShooter ? '#fde047' : '#fb923c';
          const _swStyle = _acPass.id === 's4' ? 'foo_orb' : (_acPass.id === 'a6' ? 'zuni_rocket' : 'sidewinder');
          for (let i = 0; i < swCount; i++) {
            const target = i === 0 ? firstTgt : findTarget(p.x, p.y, swPlane, 'same', baseGunR * 0.85, missileMaxR);
            if (!target) break;
            if (_tb.extraTwsSalvo > 0) spawnRing(target.x, target.y, '#4ade80', 18, 6, target.plane);
            const side = i % 2 === 0 ? -1 : 1;
            const perp = p.heading + (Math.PI / 2) * side;
            state.bullets.push({
              kind: 'sidewinder', isMissile: true, airOnly: _airOnlyMunitions, groundBonusMult: salvo.groundBonusMult, speedMult: _tb.missileSpeedMult,
              trailColor: mslTrailCol, vfxTier: _tb.missileTierCount, vfxStyle: _swStyle,
              x: p.x + Math.cos(perp) * 16, y: p.y + Math.sin(perp) * 16,
              vx: Math.cos(p.heading) * 240 + Math.cos(perp) * 110,
              vy: Math.sin(p.heading) * 240 + Math.sin(perp) * 110,
              plane: _airOnlyMunitions ? 1 : p.plane, target, dmg: salvo.directDmg,
              blastR: swBlastR, splashDmgRatio: salvo.splashDmgRatio,
              ringColor: salvo.ringColor, burstColor: salvo.burstColor,
              burstColor2: salvo.burstColor2, burstKind: salvo.burstKind,
              screenPulse: salvo.screenPulse,
              r: 5.8, color: '#fb923c', life: 3.1
            });
          }
          AudioFX.foxTwo();
        }
      }
    }

    // 3. PASSIVE SECONDARY SLOT 2 — RADAR SHOCKWAVE (Angels 20 ONLY on F-14, cross-plane on hybrid/attack airframes)
    if (w.sparrow > 0) {
      t.sparrow -= dt;
      if (t.sparrow <= 0) {
        const pickSparrowTgt = () => _airOnlyMunitions
          ? findTarget(p.x, p.y, 1, 'same', baseGunR * 0.85, missileMaxR)
          : (findTarget(p.x, p.y, p.plane, 'other', baseGunR * 0.85, missileMaxR) || findTarget(p.x, p.y, p.plane, 'same', baseGunR * 0.85, missileMaxR));
        const firstTgt = pickSparrowTgt();
        if (firstTgt) {
          const salvo = computeSecondarySalvoPlan({
            slot: 'sparrow',
            level: w.sparrow,
            treeBonuses: _tb,
            mslDmgMult,
            aircraftId: _acPass.id
          });
          const spCount = salvo.count + _munExtraVolley;
          const spBlastR = Math.round(salvo.blastR * _munBlastMult);
          t.sparrow = salvo.cooldownSec * _munCdMult;
          const otherPlane = _airOnlyMunitions ? 1 : (p.plane === 0 ? 1 : 0);
          const spTrailCol = _tb.hasSixShooter ? '#fde047' : '#38bdf8';
          const _spStyle = _acPass.id === 's4' ? 'tachyon_lance' : 'sparrow';
          for (let i = 0; i < spCount; i++) {
            const target = i === 0 ? firstTgt : pickSparrowTgt();
            if (!target) break;
            if (_tb.extraTwsSalvo > 0) spawnRing(target.x, target.y, '#38bdf8', 20, 6, target.plane);
            state.bullets.push({
              kind: 'sparrow', isMissile: true, airOnly: _airOnlyMunitions, groundBonusMult: salvo.groundBonusMult, speedMult: _tb.missileSpeedMult,
              trailColor: spTrailCol, vfxTier: _tb.missileTierCount, vfxStyle: _spStyle,
              x: p.x, y: p.y,
              vx: Math.cos(p.heading) * 280, vy: Math.sin(p.heading) * 280,
              plane: _airOnlyMunitions ? 1 : target.plane, target, dmg: salvo.directDmg,
              blastR: spBlastR, splashDmgRatio: salvo.splashDmgRatio,
              ringColor: salvo.ringColor, burstColor: salvo.burstColor,
              burstColor2: salvo.burstColor2, burstKind: salvo.burstKind,
              screenPulse: salvo.screenPulse,
              r: 6.4, color: otherPlane === 1 ? '#38bdf8' : '#f59e0b', life: 3.3
            });
          }
          AudioFX.foxTwo();
        }
      }
    }

    // 4. PASSIVE SECONDARY SLOT 3 — HEAVY THERMOBARIC PHOENIX / AGM STRIKE (Angels 20 ONLY on F-14)
    if (w.phoenix > 0) {
      t.phoenix -= dt;
      if (t.phoenix <= 0) {
        const salvo = computeSecondarySalvoPlan({
          slot: 'phoenix',
          level: w.phoenix,
          treeBonuses: _tb,
          mslDmgMult,
          aircraftId: _acPass.id
        });
        const phCount = salvo.count + _munExtraVolley;
        const phBlastR = Math.round(salvo.blastR * _munBlastMult);
        _mslScratch.length = 0;
        const _minMSq = (baseGunR * 0.75) * (baseGunR * 0.75);
        const _maxMSq = (missileMaxR * 1.2) * (missileMaxR * 1.2);
        for (let i = 0, n = state.enemies.length; i < n; i++) {
          const e = state.enemies[i];
          if (e.hp <= 0) continue;
          if (_airOnlyMunitions && !canMunitionTargetEnemy(_acPass.id, e.plane)) continue;
          const dx = e.x - p.x, dy = e.y - p.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > _minMSq && dSq <= _maxMSq) _mslScratch.push(e);
        }
        for (let i = Math.min(phCount, _mslScratch.length) - 1; i >= 0; i--) {
          const j = i + Math.floor(Math.random() * (_mslScratch.length - i));
          const tmp = _mslScratch[i]; _mslScratch[i] = _mslScratch[j]; _mslScratch[j] = tmp;
        }
        const targets = _mslScratch.slice(0, phCount);
        if (targets.length > 0) {
          t.phoenix = salvo.cooldownSec * _munCdMult;
          const _phStyle = _acPass.id === 's4' ? 'foo_orb' : (_acPass.id === 'x29' ? 'tachyon_lance' : 'phoenix');
          targets.forEach((target) => {
            spawnRing(target.x, target.y, '#facc15', 24, 8, target.plane);
            state.bullets.push({
              kind: 'phoenix', isMissile: true, airOnly: _airOnlyMunitions, groundBonusMult: salvo.groundBonusMult, speedMult: _tb.missileSpeedMult,
              trailColor: _tb.hasSixPallet ? '#facc15' : '#fb923c', vfxTier: Math.max(2, _tb.missileTierCount),
              vfxStyle: _phStyle,
              spawnSubs: salvo.spawnSubs,
              subSeekerCount: salvo.subSeekerCount,
              x: p.x, y: p.y,
              vx: Math.cos(p.heading) * 230, vy: Math.sin(p.heading) * 230,
              plane: _airOnlyMunitions ? 1 : target.plane, target, dmg: salvo.directDmg,
              blastR: phBlastR, splashDmgRatio: salvo.splashDmgRatio,
              ringColor: salvo.ringColor, burstColor: salvo.burstColor,
              burstColor2: salvo.burstColor2, burstKind: salvo.burstKind,
              screenPulse: salvo.screenPulse,
              r: 8.0, color: '#facc15', life: 3.4
            });
          });
          AudioFX.phoenix();
        }
      }
    }

    // 5. VF-1 TOMCAT WINGMEN
    if (w.wingman > 0) {
      p.wingAngle += dt * 1.9;
      t.wingman -= dt;
      if (t.wingman <= 0) {
        t.wingman = Math.max(0.26, 0.58 - w.wingman * 0.08);
        const perp = p.heading + Math.PI / 2;
        for (let i = 0; i < w.wingman; i++) {
          const side = i % 2 === 0 ? -1 : 1;
          const tier = Math.floor(i / 2) + 1;
          const wx = p.x + Math.cos(perp) * (50 * tier * side) - Math.cos(p.heading) * (20 * tier);
          const wy = p.y + Math.sin(perp) * (50 * tier * side) - Math.sin(p.heading) * (20 * tier);
          const wTgt = findTarget(wx, wy, p.plane, 'same');
          if (wTgt && Math.hypot(wTgt.x - wx, wTgt.y - wy) < 480) {
            damageEnemy(wTgt, (11 + w.wingman * 3) * dmgMult);
            pushTracer({ x1: wx, y1: wy, x2: wTgt.x, y2: wTgt.y, plane: p.plane, color: '#7dd3fc', width: 1.9, life: 0.09, maxLife: 0.09, vfxStyle: 'wingman_tracer' });
          }
        }
      }
    }

    // 6. GOOSE CHAFF & FLARES
    if (w.flares > 0) {
      t.flares -= dt;
      if (t.flares <= 0) {
        t.flares = Math.max(1.4, 3.4 - w.flares * 0.4);
        const radius = 115 + w.flares * 24;
        spawnRing(p.x, p.y, '#fbbf24', 18, radius, p.plane);
        if (hasPixi()) {
          pixiVfx.spawnBurst({ kind: 'chaff', x: p.x, y: p.y, plane: p.plane, radius: radius * 0.92, life: 0.56 });
        }
        AudioFX.chaff();
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * Math.PI * 2;
          pushParticle({ kind: 'spark', x: p.x, y: p.y, plane: p.plane, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: 0.45, maxLife: 0.45, size: 3.4, color: '#fef08a' });
        }
        const radiusSq = radius * radius;
        const flareDmg = (26 + w.flares * 10) * dmgMult;
        for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
          const e = state.enemies[ei];
          if (e.hp > 0 && e.plane === p.plane) {
            const fdx = e.x - p.x, fdy = e.y - p.y;
            if (fdx * fdx + fdy * fdy <= radiusSq) damageEnemy(e, flareDmg);
          }
        }
        clearBulletsInRadius(state.enemyBullets, p.x, p.y, radius, p.plane);
      }
    }
  }

  return {
    getCombatRadii,
    handleHormuzPropHitFx,
    findTarget,
    updateWeapons
  };
}
