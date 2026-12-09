// Coronado Cowboys - Enemy Spawning, Boss Encounters, Multi-Part Boss Damage & Death Cinematics
// Extracted from src/game/gameEngine.js (lines 3724-5071) with explicit dependency injection.

import { SAFE_ZONE_PX as DEFAULT_SAFE_ZONE_PX } from '../data/theaters.js';
import {
  BOSS_RELICS,
  STAGE_BOSSES,
  SURFACE_BOSSES_OCEAN,
  SURFACE_BOSSES_LAND,
  STAGE_BOSSES_L2,
  SURFACE_BOSSES_L2,
  STAGE_BOSSES_HORMUZ,
  STAGE_BOSSES_L3,
  SURFACE_BOSSES_L3,
  STAGE_BOSSES_L4,
  SURFACE_BOSSES_L4,
  STAGE_BOSSES_L5,
  SURFACE_BOSSES_L5,
  STAGE_BOSSES_L6,
  SURFACE_BOSSES_L6
} from '../data/bosses.js';
import { createSpawnedEnemy } from './enemySpawner.js';
import {
  FORMATIONS_ENABLED,
  rollFormationPlan,
  attachFormationGroup
} from './formationSystem.js';
import { clampBossSpawnPos } from './bossBounds.js';
import { recordDirectorKill } from './spawnDirector.js';
import { sampleCorridorAt } from './corridorMapGen.js';
import { initHormuzBossState } from './hormuzBossSystem.js';
import {
  BEAR_BOSS_CONFIG,
  initBearBossState,
  resolveBearHit,
  computeBearDeathPose,
  computeEnrageTransformState
} from './bearBossSystem.js';
import {
  SOKOL_BOSS_CONFIG,
  initSokolBossState,
  resolveSokolHit,
  computeSokolDeathPose
} from './sokolBossSystem.js';
import {
  VLASTITEL_BOSS_CONFIG,
  initVlastitelBossState,
  resolveVlastitelHit,
  damageVlastitelGasMine,
  computeVlastitelDeathPose
} from './vlastitelBossSystem.js';
import {
  ZUBR_BOSS_CONFIG,
  initZubrBossState,
  resolveZubrHit,
  damageZubrSeaMine,
  computeZubrDeathPose
} from './zubrBossSystem.js';
import {
  getEkranoplanConfig,
  initEkranoplanBossState,
  resolveEkranoplanHit,
  damageEkranoplanCryoMine,
  computeEkranoplanDeathPose
} from './ekranoplanBossSystem.js';
import {
  getZone4BossConfig,
  initZone4BossState,
  resolveZone4Hit,
  computeZone4DeathPose
} from './zone4BossSystem.js';
import { getPlayerGlassCannonSpeedDmgMult } from './speedDamageScaling.js';

export function createEnemySpawnAndBossSystem(deps = {}) {
  const {
    getState,
    getView,
    getSelectedMapIdx,
    getCurrentMap,
    getActiveCorridor,
    getEffectiveThreatInfo,
    getActiveRoeMaxPx,
    getSelectedAircraftCfg,
    sessionUnlocks,
    getSessionUnlocks,
    isOceanAt,
    AudioFX,
    pushParticle,
    spawnExplosion,
    spawnRing,
    addFloatingText,
    showBanner,
    damageEnemy,
    queueInstructorNote,
    addCareerXP,
    syncUnlockHud,
    checkZone1MunitionsUnlock,
    getStageBossCfg: getStageBossCfgDep,
    getSurfaceBossCfg: getSurfaceBossCfgDep,
    saveMidMissionCheckpoint,
    playTheaterBgm,
    SAFE_ZONE_PX = DEFAULT_SAFE_ZONE_PX
  } = deps;

  function scalePhase1TurretDmg(dmg, bossSys) {
    if (bossSys && bossSys.enraged) return dmg;
    const state = getState();
    const ac = typeof getSelectedAircraftCfg === 'function' ? getSelectedAircraftCfg() : null;
    if (!state || !state.player || !ac) return dmg;
    return dmg * getPlayerGlassCannonSpeedDmgMult(ac, state.player);
  }

  function readSessionUnlocks() {
    if (typeof getSessionUnlocks === 'function') return getSessionUnlocks();
    return sessionUnlocks || {};
  }

  function readView() {
    const v = typeof getView === 'function' ? getView() : null;
    if (!v) return { W: 1280, H: 720 };
    return {
      W: v.W ?? v.w ?? v.width ?? 1280,
      H: v.H ?? v.h ?? v.height ?? 720
    };
  }

  function defaultGetStageBossCfg(stageLvl) {
    const th = getCurrentMap().theme;
    if (th === 'area51') return STAGE_BOSSES_L6[stageLvl];
    if (th === 'chinalake') return STAGE_BOSSES_L5[stageLvl];
    if (th === 'pax') return STAGE_BOSSES_L4[stageLvl];
    if (th === 'miramar') return STAGE_BOSSES_L3[stageLvl];
    if (th === 'hormuz') return STAGE_BOSSES_HORMUZ[stageLvl];
    if (th === 'coronado') return STAGE_BOSSES_L2[stageLvl];
    return STAGE_BOSSES[stageLvl];
  }

  function defaultGetSurfaceBossCfg(stageLvl, x, y) {
    const th = getCurrentMap().theme;
    if (th === 'area51') return SURFACE_BOSSES_L6[stageLvl];
    if (th === 'chinalake') return SURFACE_BOSSES_L5[stageLvl];
    if (th === 'pax') return SURFACE_BOSSES_L4[stageLvl];
    if (th === 'miramar') return SURFACE_BOSSES_L3[stageLvl];
    if (th === 'coronado' || th === 'hormuz') return SURFACE_BOSSES_L2[stageLvl];
    return isOceanAt(x, y) ? SURFACE_BOSSES_OCEAN[stageLvl] : SURFACE_BOSSES_LAND[stageLvl];
  }

  const getStageBossCfg = typeof getStageBossCfgDep === 'function'
    ? getStageBossCfgDep
    : defaultGetStageBossCfg;

  const getSurfaceBossCfg = typeof getSurfaceBossCfgDep === 'function'
    ? getSurfaceBossCfgDep
    : defaultGetSurfaceBossCfg;

  // ============================================================
  // RADIAL DISTANCE-SCALED ENEMY SPAWNING (GNARLIER FURTHER OUT!)
  // ============================================================
  function spawnEnemy(typeOverride = null, planeOverride = null) {
    const state = getState();
    const { W, H } = readView();
    const selectedMapIdx = typeof getSelectedMapIdx === 'function' ? getSelectedMapIdx() : 0;
    const curMap = getCurrentMap();
    const isOceanScale = curMap && curMap.theme === 'ocean';
    const effSafeZonePx = typeof deps.getSafeZonePx === 'function'
      ? deps.getSafeZonePx()
      : (isOceanScale ? 3067 : SAFE_ZONE_PX);
    const effPxPerNm = typeof deps.getPxPerNm === 'function'
      ? deps.getPxPerNm()
      : (isOceanScale ? 6816 : 140);
    const enemy = createSpawnedEnemy({
      player: state.player,
      state,
      worldW: W,
      worldH: H,
      selectedMapIdx,
      currentMap: curMap,
      altitudeUnlocked: !!readSessionUnlocks().altitude,
      getThreatInfo: getEffectiveThreatInfo,
      isOceanAt,
      corridor: getActiveCorridor(),
      safeZonePx: effSafeZonePx,
      pxPerNm: effPxPerNm,
      getMinZoneRadiusPx: typeof deps.getMinZoneRadiusPx === 'function' ? deps.getMinZoneRadiusPx : null,
      typeOverride,
      planeOverride
    });
    if (enemy) state.enemies.push(enemy);
    return enemy || null;
  }

  function spawnEnemyGroup(maxCap = 18, threatLvl = 1, forcedPattern = null, forcedPlane = null) {
    const state = getState();
    const leader = spawnEnemy(null, forcedPlane);
    if (!leader) return 1.0;
    const remainingCap = Math.max(0, maxCap - state.enemies.length) + 1;
    const onOcean = isOceanAt(leader.x, leader.y);
    const plan = forcedPattern
      ? { isFormation: true, pattern: forcedPattern, count: forcedPattern.slots.length, cooldownMult: 1.0, wingmanType: forcedPattern.mixedWingmanType || null }
      : rollFormationPlan({
          plane: leader.plane,
          onOcean,
          threatLvl,
          remainingCap,
          leadType: leader.type,
          zone1Kills: (state.zoneKills && state.zoneKills[1]) || 0,
          enabled: FORMATIONS_ENABLED
        });
    if (!plan.isFormation || !plan.pattern || plan.count <= 1) return 1.0;

    const wingmen = [];
    const wingType = plan.wingmanType || leader.type;
    for (let k = 1; k < plan.count; k++) {
      const wm = spawnEnemy(wingType, leader.plane);
      if (wm) wingmen.push(wm);
    }
    if (wingmen.length > 0) {
      attachFormationGroup(plan.pattern, leader, wingmen);
    }
    return plan.cooldownMult || 1.0;
  }

  function clearArenaForBoss(bossMusicKey) {
    const state = getState();
    state.enemies = state.enemies.filter(en => en.type === 'boss' && en.hp > 0);
    state.enemyBullets.length = 0;
    state.screenShake = Math.max(state.screenShake, 16);
    if (bossMusicKey) AudioFX.playTrack(bossMusicKey, true, null);
  }

  function spawnBossBreakoffDebris(e, count = 8, col = '#94a3b8') {
    const state = getState();
    for (let d = 0; d < count; d++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 80 + Math.random() * 145;
      pushParticle({
        x: e.x + (Math.random() - 0.5) * e.r, y: e.y + (Math.random() - 0.5) * e.r,
        plane: e.plane, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        life: 1.15 + Math.random() * 0.55, maxLife: 1.7,
        size: 6 + Math.random() * 6, color: d % 2 === 0 ? col : '#f97316'
      });
    }
    spawnExplosion(e.x, e.y, e.plane, '#f97316', 28, true);
    spawnRing(e.x, e.y, '#ef4444', 20, e.r * 2.8, e.plane);
    state.screenShake = 18;
    AudioFX.explode(true);
  }

  function setCinematicHudVisible(visible) {
    if (typeof document === 'undefined') return;
    const hudEl = document.getElementById('hudLayer');
    const bossEl = document.getElementById('bossHudBar');
    const dpadEl = document.getElementById('mobileGunDpad');
    const bannerEl = document.getElementById('bannerToast');
    const vis = visible ? '' : 'hidden';
    if (hudEl) hudEl.style.visibility = vis;
    if (bossEl) bossEl.style.visibility = vis;
    if (dpadEl) dpadEl.style.visibility = vis;
    if (bannerEl) bannerEl.style.visibility = vis;
  }

  function applyDamageToBearAt(bear, dmg, hitX, hitY, hitRadius = 18, hitKind = 'gun', explicitTurret = null) {
    const state = getState();
    if (!bear || !bear.isMultiPartBear) {
      damageEnemy(bear, dmg, false, hitKind);
      return { ricochet: false };
    }
    const res = resolveBearHit(bear, { hitX, hitY, hitRadius, dmg: scalePhase1TurretDmg(dmg, bear.bearSys), explicitTurret });
    if (res.ricochet) {
      AudioFX.ricochet();
      const rx = hitX !== null && hitX !== undefined ? hitX : bear.x;
      const ry = hitY !== null && hitY !== undefined ? hitY : bear.y;
      for (let k = 0; k < 4; k++) {
        const sa = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 140;
        pushParticle({
          kind: 'spark',
          x: rx, y: ry, plane: bear.plane,
          vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
          life: 0.22, maxLife: 0.22, size: 2.2,
          color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
        });
      }
      if (bear.bearSys && bear.bearSys.ricochetCueCd <= 0) {
        bear.bearSys.ricochetCueCd = 1.65;
        addFloatingText(rx, ry - 20, 'ARMORED! HIT TURRETS', '#cbd5e1', 10);
      }
      return res;
    }
    if (res.target === 'turret' && res.turret) {
      const t = res.turret;
      AudioFX.hit(hitKind);
      for (let k = 0; k < 3; k++) {
        const sa = Math.random() * Math.PI * 2;
        pushParticle({
          kind: 'spark',
          x: t.wx, y: t.wy, plane: bear.plane,
          vx: Math.cos(sa) * 110, vy: Math.sin(sa) * 110,
          life: 0.18, maxLife: 0.18, size: 2.0, color: '#fde047'
        });
      }
      if (res.destroyedNow) {
        spawnExplosion(t.wx, t.wy, bear.plane, '#f97316', 26, true);
        spawnRing(t.wx, t.wy, '#fde047', 12, 95, bear.plane);
        AudioFX.explode(true);
        state.screenShake = Math.max(state.screenShake || 0, 14);
        addFloatingText(t.wx, t.wy - 26, `${t.label} DESTROYED!`, '#fde047', 12);
      }
      if (res.allTurretsDown) {
        // Brief 1.15s accelerating Normal <-> MAMA BEAR sprite flash pause before high-speed chase!
        bear.bossPhase = 3;
        startBossEnrageTransform(bear, 'bear');
      }
      return res;
    }
    // Enraged MAMA BEAR main hull hit
    damageEnemy(bear, res.appliedDmg, false, hitKind);
    return res;
  }

  function startBossEnrageTransform(boss, kind) {
    const state = getState();
    if (!state || !boss) return;
    const isEk = (kind === 'lun' || kind === 'be2500');
    const ekCfg = isEk ? getEkranoplanConfig(kind) : null;
    const isZ4 = (kind === 'vvp6' || kind === 'a57');
    const z4Cfg = isZ4 ? getZone4BossConfig(kind) : null;
    const dur = z4Cfg
      ? z4Cfg.enrageTransformDurationSec
      : (ekCfg
          ? ekCfg.enrageTransformDurationSec
          : (kind === 'sokol'
              ? SOKOL_BOSS_CONFIG.enrageTransformDurationSec
              : (kind === 'vlastitel'
                  ? VLASTITEL_BOSS_CONFIG.enrageTransformDurationSec
                  : (kind === 'zubr' ? ZUBR_BOSS_CONFIG.enrageTransformDurationSec : BEAR_BOSS_CONFIG.enrageTransformDurationSec))));
    state.enemyBullets.length = 0;
    state.mode = 'boss_enrage_transform';
    const initTf = computeEnrageTransformState(0, dur);
    boss._enrageTransform = initTf;
    state.bossEnrageSeq = {
      boss,
      kind,
      elapsed: 0,
      duration: dur,
      lastShowEnraged: initTf.showEnraged
    };
    AudioFX.bossPhaseHorn();
    if (kind === 'sokol') AudioFX.waterSplash();
    if (kind === 'vlastitel') AudioFX.vlastitelGeigerWarn();
    if (kind === 'zubr') AudioFX.zubrHoverDrift();
    if (kind === 'lun') AudioFX.ekranoplanDragonSweep();
    if (kind === 'be2500') AudioFX.ekranoplanBlizzardBlast();
    if (kind === 'vvp6') AudioFX.vvp6SaberSweep();
    if (kind === 'a57') AudioFX.a57SonicCone();
    state.screenShake = 20;
    const ringCol = kind === 'be2500' ? '#7dd3fc' : (kind === 'a57' ? '#fde047' : (kind === 'vlastitel' ? '#38bdf8' : (kind === 'zubr' || kind === 'lun' || kind === 'vvp6' ? '#fb923c' : '#ef4444')));
    spawnRing(boss.x, boss.y, ringCol, 26, 380, boss.plane);
    spawnRing(boss.x, boss.y, '#fde047', 16, 260, boss.plane);
    showBanner(
      z4Cfg
        ? z4Cfg.enrageBannerText
        : (ekCfg
            ? ekCfg.enrageBannerText
            : (kind === 'sokol'
                ? SOKOL_BOSS_CONFIG.enrageBannerText
                : (kind === 'vlastitel'
                    ? VLASTITEL_BOSS_CONFIG.enrageBannerText
                    : (kind === 'zubr' ? ZUBR_BOSS_CONFIG.enrageBannerText : BEAR_BOSS_CONFIG.enrageBannerText)))),
      kind === 'be2500' || kind === 'vlastitel'
        ? 'border-sky-400 text-sky-100'
        : (kind === 'zubr' || kind === 'lun' ? 'border-amber-400 text-amber-100' : 'border-rose-500 text-rose-200')
    );
    addFloatingText(
      boss.x,
      boss.y - 72,
      ekCfg
        ? ekCfg.enrageCallout
        : (kind === 'sokol'
            ? 'RA-RA-RASPUTIN!'
            : (kind === 'vlastitel'
                ? 'BABA YAGA AWAKENS!'
                : (kind === 'zubr' ? 'MATRYOSHKA WARLORD!' : 'MAMA BEAR ENRAGED!'))),
      kind === 'be2500' ? '#bae6fd' : (kind === 'vlastitel' ? '#38bdf8' : (kind === 'zubr' || kind === 'lun' ? '#fde047' : '#fb7185')),
      16
    );
  }

  function startBearDeathCinematic(bear) {
    const state = getState();
    if (!state || !bear) return;
    const p = state.player;
    if (p) p.flatSpin = null;
    state.mode = 'boss_death_cinematic';
    state.enemyBullets.length = 0;
    // Clear other enemies so the ditching sequence plays cleanly
    state.enemies.length = 0;
    state.bullets.length = 0;
    state.floatingTexts.length = 0;
    state.screenShake = 18;
    setCinematicHudVisible(false);
    AudioFX.explode(true);
    AudioFX.bossVictoryFanfare();
    state.bearDeathSeq = {
      elapsed: 0,
      duration: BEAR_BOSS_CONFIG.deathSequence.durationSec,
      startX: bear.x,
      startY: bear.y,
      startAngle: bear.angle || 0,
      drawSize: bear.drawSize || BEAR_BOSS_CONFIG.drawSize,
      bossCfg: bear.bossCfg,
      bossStageLvl: bear.bossStageLvl || 1,
      splashPlayed: false,
      expTimer: 0.05,
      smokeTimer: 0
    };
  }

  function finishBearDeathCinematic() {
    const state = getState();
    const seq = state && state.bearDeathSeq;
    if (!seq) return;
    const pose = computeBearDeathPose({ ...seq, elapsed: seq.duration });
    state.bearDeathSeq = null;
    state.mode = 'playing';
    setCinematicHudVisible(true);

    // Permanently place the bespoke Ditched Bear landmark on the sea surface (Hard Deck)
    if (!state.worldLandmarks) state.worldLandmarks = [];
    state.worldLandmarks.push({
      id: 'ditched_bear',
      kind: 'ditched_bear',
      x: pose.crashX,
      y: pose.crashY,
      plane: 0,
      drawSize: BEAR_BOSS_CONFIG.ditchedLandmark.drawSize,
      proximityRadius: BEAR_BOSS_CONFIG.ditchedLandmark.proximityRadius,
      eventHookReady: true,
      nearPlayer: false
    });

    // Mark Zone 1 Bear defeated and restore ocean patrol BGM
    state.bossDefeatedStages[1] = true;
    AudioFX.playTrack(getCurrentMap().theme, false, null);

    // Drop Bear-H rewards & Black-Box Transponder relic cleanly near the player
    const p = state.player;
    p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
    addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
    const cfg = seq.bossCfg || getStageBossCfg(1);
    const dropX = p.x + Math.cos(p.heading) * 60;
    const dropY = p.y + Math.sin(p.heading) * 60;
    addCareerXP(45);
    recordDirectorKill(state.spawnDirector, 3);
    state.score += (cfg && cfg.score) || 3600;
    state.kills += 1;
    state.zoneKills[1] = (state.zoneKills[1] || 0) + 1;
    if (cfg) {
      state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 240, r: 10, life: 45 });
      for (let k = 0; k < (cfg.intelDrop || 2); k++) {
        state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      for (let k = 0; k < (cfg.partDrop || 3); k++) {
        state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      const relicId = cfg.relicId;
      if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
        state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
      }
    }

    // Unlock Altitude Swap (Hard Deck) with Der Schnitzel cooldown warning; keep player Guns-Only and Going Ballistic bonuses disabled for now
    const unlocks = readSessionUnlocks();
    unlocks.altitude = true;
    unlocks.ballisticManeuver = false;
    syncUnlockHud();
    showBanner('★ ALTITUDE SWAP UNLOCKED! HARD DECK HOSTILES DETECTED! ★', 'border-amber-400 text-amber-200');
    queueInstructorNote(
      'iceman',
      'UHF 305.2 • LT "ICEMAN" — FLIGHT LEAD',
      `"Tally-Ho great work on the Bear, you really stuffed her good! We've got a whole new can of worms down low you'd better take a look at. Press E or tap ALT to drop to Hard Deck (slows the altitude you leave to near-stasis). Remember dude, you can't just be spamming this one... last time you yakked all over the VFDs and the entire cockpit smelled like Der Schnitzel for the rest of the hop."`,
      '★ UNLOCKED: HARD DECK / ALTITUDE SWAP (E / ALT BTN) ★',
      true
    );
    checkZone1MunitionsUnlock({ announce: true });
  }

  function applyDamageToSokolAt(sokol, dmg, hitX, hitY, hitRadius = 18, hitKind = 'gun', explicitTurret = null) {
    const state = getState();
    if (!sokol || !sokol.isMultiPartSokol) {
      damageEnemy(sokol, dmg, false, hitKind);
      return { ricochet: false };
    }
    const res = resolveSokolHit(sokol, { hitX, hitY, hitRadius, dmg: scalePhase1TurretDmg(dmg, sokol.sokolSys), explicitTurret });
    if (res.ricochet) {
      AudioFX.ricochet();
      const rx = hitX !== null && hitX !== undefined ? hitX : sokol.x;
      const ry = hitY !== null && hitY !== undefined ? hitY : sokol.y;
      for (let k = 0; k < 4; k++) {
        const sa = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 140;
        pushParticle({
          kind: 'spark',
          x: rx, y: ry, plane: 0,
          vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
          life: 0.22, maxLife: 0.22, size: 2.2,
          color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
        });
      }
      if (sokol.sokolSys && sokol.sokolSys.ricochetCueCd <= 0) {
        sokol.sokolSys.ricochetCueCd = 1.65;
        addFloatingText(rx, ry - 20, 'ARMORED HULL! HIT TURRETS', '#cbd5e1', 10);
      }
      return res;
    }
    if (res.target === 'turret' && res.turret) {
      const t = res.turret;
      AudioFX.hit(hitKind);
      for (let k = 0; k < 3; k++) {
        const sa = Math.random() * Math.PI * 2;
        pushParticle({
          kind: 'spark',
          x: t.wx, y: t.wy, plane: 0,
          vx: Math.cos(sa) * 110, vy: Math.sin(sa) * 110,
          life: 0.18, maxLife: 0.18, size: 2.0, color: '#fde047'
        });
      }
      if (res.destroyedNow) {
        spawnExplosion(t.wx, t.wy, 0, '#f97316', 26, true);
        spawnRing(t.wx, t.wy, '#fde047', 12, 95, 0);
        AudioFX.explode(true);
        state.screenShake = Math.max(state.screenShake || 0, 14);
        addFloatingText(t.wx, t.wy - 26, `${t.label} DESTROYED!`, '#fde047', 12);
      }
      if (res.allTurretsDown) {
        // Brief 1.15s accelerating Normal <-> RA-RA-RASPUTIN sprite flash pause before foil-orbit!
        sokol.bossPhase = 3;
        startBossEnrageTransform(sokol, 'sokol');
      }
      return res;
    }
    // Enraged RA-RA-RASPUTIN main hull hit
    damageEnemy(sokol, res.appliedDmg, false, hitKind);
    return res;
  }

  function startSokolDeathCinematic(sokol) {
    const state = getState();
    if (!state || !sokol) return;
    state.mode = 'boss_death_cinematic';
    state.enemyBullets.length = 0;
    if (state.sokolWaves) state.sokolWaves.length = 0;
    state.enemies.length = 0;
    state.bullets.length = 0;
    state.floatingTexts.length = 0;
    state.screenShake = 18;
    setCinematicHudVisible(false);
    AudioFX.setBgmSpeedMultiplier(1.0);
    AudioFX.explode(true);
    AudioFX.bossVictoryFanfare();
    state.sokolDeathSeq = {
      elapsed: 0,
      duration: SOKOL_BOSS_CONFIG.deathSequence.durationSec,
      startX: sokol.x,
      startY: sokol.y,
      startAngle: sokol.angle || 0,
      drawSize: sokol.drawSize || SOKOL_BOSS_CONFIG.drawSize,
      bossCfg: sokol.bossCfg,
      bossStageLvl: sokol.bossStageLvl || 1,
      splashPlayed: false,
      expTimer: 0.05,
      smokeTimer: 0
    };
  }

  function finishSokolDeathCinematic() {
    const state = getState();
    const seq = state && state.sokolDeathSeq;
    if (!seq) return;
    const pose = computeSokolDeathPose({ ...seq, elapsed: seq.duration });
    state.sokolDeathSeq = null;
    state.rasputinTintAlpha = 0;
    state.mode = 'playing';
    setCinematicHudVisible(true);

    if (!state.worldLandmarks) state.worldLandmarks = [];
    state.worldLandmarks.push({
      id: 'sunk_sokol',
      kind: 'sunk_sokol',
      x: pose.wreckX,
      y: pose.wreckY,
      angle: pose.angle,
      plane: 0,
      drawSize: SOKOL_BOSS_CONFIG.sunkLandmark.drawSize,
      proximityRadius: SOKOL_BOSS_CONFIG.sunkLandmark.proximityRadius,
      eventHookReady: true,
      nearPlayer: false
    });

    state.surfaceBossDefeatedStages[1] = true;
    AudioFX.playTrack(getCurrentMap().theme, false, null);

    const p = state.player;
    p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
    addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
    const cfg = seq.bossCfg || getSurfaceBossCfg(1, pose.wreckX, pose.wreckY);
    const dropX = p.x + Math.cos(p.heading) * 60;
    const dropY = p.y + Math.sin(p.heading) * 60;
    addCareerXP(45);
    recordDirectorKill(state.spawnDirector, 3);
    state.score += (cfg && cfg.score) || 3800;
    state.kills += 1;
    state.zoneKills[1] = (state.zoneKills[1] || 0) + 1;
    if (cfg) {
      state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 240, r: 10, life: 45 });
      for (let k = 0; k < (cfg.intelDrop || 2); k++) {
        state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      for (let k = 0; k < (cfg.partDrop || 3); k++) {
        state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      const relicId = cfg.relicId;
      if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
        state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
      }
    }
    showBanner('★ P-1141 SOKOL SUNK • RASPUTIN EXORCISED! ★', 'border-emerald-400 text-emerald-200');
    checkZone1MunitionsUnlock({ announce: true });
    const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
    if (clearedCount >= 8 && !state.allBossesCleared) {
      state.allBossesCleared = true;
      state.buzzPhase = 'buggedOut';
      state.buzzPhaseTimer = 2.8;
      state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
      state.enemyBullets.length = 0;
      AudioFX.levelUp();
      showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
    }
  }

  function triggerVlastitelGasMineHit(vlastitel, mine, dmg) {
    const state = getState();
    const out = damageVlastitelGasMine(vlastitel, mine, dmg);
    if (!out.detonated) {
      AudioFX.hit('gun');
      return out;
    }
    AudioFX.vlastitelMineDetonate();
    state.screenShake = Math.max(state.screenShake || 0, 15);
    for (let i = 0; i < out.blasts.length; i++) {
      const bl = out.blasts[i];
      spawnExplosion(bl.x, bl.y, 1, '#f97316', 24, true);
      spawnRing(bl.x, bl.y, '#fde047', 16, bl.radius, 1);
      spawnRing(bl.x, bl.y, '#38bdf8', 10, bl.radius * 0.72, 1);
      addFloatingText(bl.x, bl.y - 24, bl.hullDmg > 0 ? `GAS CHAIN! -${bl.hullDmg}` : 'GAS MINE BOOM!', '#fde047', 12);
      for (let ei = 0; ei < state.enemies.length; ei++) {
        const en = state.enemies[ei];
        if (!en || en === vlastitel || en.hp <= 0 || en.plane !== 1) continue;
        if (Math.hypot(en.x - bl.x, en.y - bl.y) <= bl.radius) {
          damageEnemy(en, 320, true, 'heavyMissile');
        }
      }
    }
    if (out.totalHullDmg > 0 && vlastitel && vlastitel.hp > 0) {
      damageEnemy(vlastitel, out.totalHullDmg, true, 'heavyMissile');
    }
    return out;
  }

  function applyDamageToVlastitelAt(vlastitel, dmg, hitX, hitY, hitRadius = 20, hitKind = 'gun', explicitSubsystem = null) {
    const state = getState();
    if (!vlastitel || !vlastitel.isMultiPartVlastitel) {
      damageEnemy(vlastitel, dmg, false, hitKind);
      return { ricochet: false };
    }
    const res = resolveVlastitelHit(vlastitel, { hitX, hitY, hitRadius, dmg: scalePhase1TurretDmg(dmg, vlastitel.vlastitelSys), explicitSubsystem });
    if (res.ricochet) {
      AudioFX.ricochet();
      const rx = hitX !== null && hitX !== undefined ? hitX : vlastitel.x;
      const ry = hitY !== null && hitY !== undefined ? hitY : vlastitel.y;
      for (let k = 0; k < 4; k++) {
        const sa = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 140;
        pushParticle({
          kind: 'spark',
          x: rx, y: ry, plane: 1,
          vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
          life: 0.22, maxLife: 0.22, size: 2.2,
          color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
        });
      }
      if (vlastitel.vlastitelSys && vlastitel.vlastitelSys.ricochetCueCd <= 0) {
        vlastitel.vlastitelSys.ricochetCueCd = 1.65;
        addFloatingText(rx, ry - 20, 'ARMORED ENVELOPE! HIT SUBSYSTEMS', '#cbd5e1', 10);
      }
      return res;
    }
    if (res.target === 'subsystem' && res.subsystem) {
      const s = res.subsystem;
      AudioFX.hit(hitKind);
      for (let k = 0; k < 3; k++) {
        const sa = Math.random() * Math.PI * 2;
        pushParticle({
          kind: 'spark',
          x: s.wx, y: s.wy, plane: 1,
          vx: Math.cos(sa) * 115, vy: Math.sin(sa) * 115,
          life: 0.18, maxLife: 0.18, size: 2.2, color: s.id === 'reactor' ? '#38bdf8' : '#fde047'
        });
      }
      if (res.destroyedNow) {
        spawnExplosion(s.wx, s.wy, 1, s.id === 'reactor' ? '#38bdf8' : '#f97316', 28, true);
        spawnRing(s.wx, s.wy, '#fde047', 12, 108, 1);
        AudioFX.explode(true);
        state.screenShake = Math.max(state.screenShake || 0, 14);
        addFloatingText(s.wx, s.wy - 26, `${s.label} DESTROYED!`, '#fde047', 12);
      }
      if (res.allSubsystemsDown) {
        vlastitel.bossPhase = 3;
        startBossEnrageTransform(vlastitel, 'vlastitel');
      }
      return res;
    }
    damageEnemy(vlastitel, res.appliedDmg, false, hitKind);
    return res;
  }

  function startVlastitelDeathCinematic(vlastitel) {
    const state = getState();
    if (!state || !vlastitel) return;
    state.mode = 'boss_death_cinematic';
    state.enemyBullets.length = 0;
    state.enemies.length = 0;
    state.bullets.length = 0;
    state.floatingTexts.length = 0;
    state.screenShake = 20;
    setCinematicHudVisible(false);
    AudioFX.explode(true);
    AudioFX.vlastitelShockwave();
    AudioFX.bossVictoryFanfare();
    state.vlastitelDeathSeq = {
      elapsed: 0,
      duration: VLASTITEL_BOSS_CONFIG.deathSequence.durationSec,
      startX: vlastitel.x,
      startY: vlastitel.y,
      startAngle: vlastitel.angle || 0,
      drawSize: vlastitel.drawSize || VLASTITEL_BOSS_CONFIG.drawSize,
      bossCfg: vlastitel.bossCfg,
      bossStageLvl: vlastitel.bossStageLvl || 2,
      splashPlayed: false,
      expTimer: 0.05,
      smokeTimer: 0
    };
  }

  function finishVlastitelDeathCinematic() {
    const state = getState();
    const seq = state && state.vlastitelDeathSeq;
    if (!seq) return;
    const pose = computeVlastitelDeathPose({ ...seq, elapsed: seq.duration });
    state.vlastitelDeathSeq = null;
    state.mode = 'playing';
    setCinematicHudVisible(true);

    if (!state.worldLandmarks) state.worldLandmarks = [];
    state.worldLandmarks.push({
      id: 'vlastitel_wreck',
      kind: 'vlastitel_wreck',
      x: pose.wreckX,
      y: pose.wreckY,
      angle: pose.angle,
      plane: 0,
      drawSize: VLASTITEL_BOSS_CONFIG.wreckLandmark.drawSize,
      proximityRadius: VLASTITEL_BOSS_CONFIG.wreckLandmark.proximityRadius,
      eventHookReady: true,
      nearPlayer: false
    });

    const stLvl = seq.bossStageLvl || 2;
    state.bossDefeatedStages[stLvl] = true;
    AudioFX.playTrack(getCurrentMap().theme, false, null);

    const p = state.player;
    p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
    addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
    const cfg = seq.bossCfg || getStageBossCfg(stLvl);
    const dropX = p.x + Math.cos(p.heading) * 60;
    const dropY = p.y + Math.sin(p.heading) * 60;
    addCareerXP(65);
    recordDirectorKill(state.spawnDirector, 4);
    state.score += (cfg && cfg.score) || 5800;
    state.kills += 1;
    state.zoneKills[stLvl] = (state.zoneKills[stLvl] || 0) + 1;
    if (cfg) {
      state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 340, r: 10, life: 45 });
      for (let k = 0; k < (cfg.intelDrop || 2); k++) {
        state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      for (let k = 0; k < (cfg.partDrop || 3); k++) {
        state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      const relicId = cfg.relicId;
      if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
        state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
      }
    }
    showBanner('★ BABA YAGA BANISHED • P-66 "VLASTITEL" DOWN! ★', 'border-sky-400 text-sky-100');
    if (stLvl === 2) {
      if (state.surfaceBossDefeatedStages[2]) {
        queueInstructorNote(
          'hollywood',
          'UHF 255.4 • LCDR "JESTER" • WEAPONS',
          `"Vlastitel is in the drink and Zone 2 is clear! Push past 36 NM into the Danger Zone, stay sharp."`,
          'NEXT SECTOR: ZONE 3 DANGER ZONE (36+ NM)'
        );
      } else {
        queueInstructorNote(
          'hollywood',
          'UHF 255.4 • LCDR "JESTER" • WEAPONS',
          `"Baba Yaga's atomic blimp is splashing down! That clears the skies over Zone 2. Drop to Hard Deck and sink the Zubr assault hovercraft to open Zone 3."`,
          'ZONE 2 OBJECTIVE: SINK P-12322 "ZUBR" ON HARD DECK'
        );
      }
    }
    const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
    if (clearedCount >= 8 && !state.allBossesCleared) {
      state.allBossesCleared = true;
      state.buzzPhase = 'buggedOut';
      state.buzzPhaseTimer = 2.8;
      state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
      state.enemyBullets.length = 0;
      AudioFX.levelUp();
      showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
    }
  }

  function triggerZubrSeaMineHit(zubr, mine, dmg) {
    const state = getState();
    const out = damageZubrSeaMine(zubr, mine, dmg);
    if (!out.detonated) {
      AudioFX.hit('gun');
      return out;
    }
    AudioFX.zubrMineDetonate();
    state.screenShake = Math.max(state.screenShake || 0, 15);
    for (let i = 0; i < out.blasts.length; i++) {
      const bl = out.blasts[i];
      spawnExplosion(bl.x, bl.y, 0, '#f97316', 24, true);
      spawnRing(bl.x, bl.y, '#fde047', 16, bl.radius, 0);
      spawnRing(bl.x, bl.y, '#e0f2fe', 10, bl.radius * 0.72, 0);
      addFloatingText(bl.x, bl.y - 24, bl.hullDmg > 0 ? `MINE CHAIN! -${bl.hullDmg}` : 'SEA MINE BOOM!', '#fde047', 12);
      for (let ei = 0; ei < state.enemies.length; ei++) {
        const en = state.enemies[ei];
        if (!en || en === zubr || en.hp <= 0 || en.plane !== 0) continue;
        if (Math.hypot(en.x - bl.x, en.y - bl.y) <= bl.radius) {
          damageEnemy(en, 300, true, 'heavyMissile');
        }
      }
    }
    if (out.totalHullDmg > 0 && zubr && zubr.hp > 0) {
      damageEnemy(zubr, out.totalHullDmg, true, 'heavyMissile');
    }
    return out;
  }

  function applyDamageToZubrAt(zubr, dmg, hitX, hitY, hitRadius = 22, hitKind = 'gun', explicitSubsystem = null) {
    const state = getState();
    if (!zubr || !zubr.isMultiPartZubr) {
      damageEnemy(zubr, dmg, false, hitKind);
      return { ricochet: false };
    }
    const res = resolveZubrHit(zubr, { hitX, hitY, hitRadius, dmg: scalePhase1TurretDmg(dmg, zubr.zubrSys), explicitSubsystem });
    if (res.ricochet) {
      AudioFX.ricochet();
      const rx = hitX !== null && hitX !== undefined ? hitX : zubr.x;
      const ry = hitY !== null && hitY !== undefined ? hitY : zubr.y;
      for (let k = 0; k < 4; k++) {
        const sa = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 140;
        pushParticle({
          kind: 'spark',
          x: rx, y: ry, plane: 0,
          vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
          life: 0.22, maxLife: 0.22, size: 2.2,
          color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
        });
      }
      if (zubr.zubrSys && zubr.zubrSys.ricochetCueCd <= 0) {
        zubr.zubrSys.ricochetCueCd = 1.65;
        addFloatingText(rx, ry - 20, 'ARMORED SKIRT! HIT DECK SYSTEMS', '#cbd5e1', 10);
      }
      return res;
    }
    if (res.target === 'subsystem' && res.subsystem) {
      const s = res.subsystem;
      AudioFX.hit(hitKind);
      for (let k = 0; k < 3; k++) {
        const sa = Math.random() * Math.PI * 2;
        pushParticle({
          kind: 'spark',
          x: s.wx, y: s.wy, plane: 0,
          vx: Math.cos(sa) * 115, vy: Math.sin(sa) * 115,
          life: 0.18, maxLife: 0.18, size: 2.2, color: '#fde047'
        });
      }
      if (res.destroyedNow) {
        spawnExplosion(s.wx, s.wy, 0, '#f97316', 28, true);
        spawnRing(s.wx, s.wy, '#fde047', 12, 108, 0);
        AudioFX.explode(true);
        state.screenShake = Math.max(state.screenShake || 0, 14);
        addFloatingText(s.wx, s.wy - 26, `${s.label} DESTROYED!`, '#fde047', 12);
      }
      if (res.allSubsystemsDown) {
        zubr.bossPhase = 3;
        startBossEnrageTransform(zubr, 'zubr');
      }
      return res;
    }
    damageEnemy(zubr, res.appliedDmg, false, hitKind);
    return res;
  }

  function startZubrDeathCinematic(zubr) {
    const state = getState();
    if (!state || !zubr) return;
    state.mode = 'boss_death_cinematic';
    state.enemyBullets.length = 0;
    state.enemies.length = 0;
    state.bullets.length = 0;
    state.floatingTexts.length = 0;
    state.screenShake = 20;
    setCinematicHudVisible(false);
    AudioFX.explode(true);
    AudioFX.zubrMineDetonate();
    AudioFX.bossVictoryFanfare();
    state.zubrDeathSeq = {
      elapsed: 0,
      duration: ZUBR_BOSS_CONFIG.deathSequence.durationSec,
      startX: zubr.x,
      startY: zubr.y,
      startAngle: zubr.angle || 0,
      drawSize: zubr.drawSize || ZUBR_BOSS_CONFIG.drawSize,
      bossCfg: zubr.bossCfg,
      bossStageLvl: zubr.bossStageLvl || 2,
      collapsePlayed: false,
      expTimer: 0.05,
      smokeTimer: 0
    };
  }

  function finishZubrDeathCinematic() {
    const state = getState();
    const seq = state && state.zubrDeathSeq;
    if (!seq) return;
    const pose = computeZubrDeathPose({ ...seq, elapsed: seq.duration });
    state.zubrDeathSeq = null;
    state.mode = 'playing';
    setCinematicHudVisible(true);

    if (!state.worldLandmarks) state.worldLandmarks = [];
    state.worldLandmarks.push({
      id: 'zubr_wreck',
      kind: 'zubr_wreck',
      x: pose.wreckX,
      y: pose.wreckY,
      angle: pose.angle,
      plane: 0,
      drawSize: ZUBR_BOSS_CONFIG.wreckLandmark.drawSize,
      proximityRadius: ZUBR_BOSS_CONFIG.wreckLandmark.proximityRadius,
      eventHookReady: true,
      nearPlayer: false
    });

    const stLvl = seq.bossStageLvl || 2;
    state.surfaceBossDefeatedStages[stLvl] = true;
    AudioFX.playTrack(getCurrentMap().theme, false, null);

    const p = state.player;
    p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
    addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
    const cfg = seq.bossCfg || getSurfaceBossCfg(stLvl, pose.wreckX, pose.wreckY);
    const dropX = p.x + Math.cos(p.heading) * 60;
    const dropY = p.y + Math.sin(p.heading) * 60;
    addCareerXP(68);
    recordDirectorKill(state.spawnDirector, 4);
    state.score += (cfg && cfg.score) || 6200;
    state.kills += 1;
    state.zoneKills[stLvl] = (state.zoneKills[stLvl] || 0) + 1;
    if (cfg) {
      state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 350, r: 10, life: 45 });
      for (let k = 0; k < (cfg.intelDrop || 2); k++) {
        state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      for (let k = 0; k < (cfg.partDrop || 3); k++) {
        state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      const relicId = cfg.relicId;
      if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
        state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
      }
    }
    showBanner('★ MATRYOSHKA WARLORD SUNK • P-12322 "ZUBR" CRUSHED! ★', 'border-amber-400 text-amber-100');
    if (stLvl === 2 && state.bossDefeatedStages[2] && state.surfaceBossDefeatedStages[2]) {
      queueInstructorNote(
        'hollywood',
        'UHF 255.4 • LCDR "JESTER" • WEAPONS',
        `"Matryoshka Warlord is under the waves and Zone 2 is clear! Airspace authorized past 36 NM into the Danger Zone, stay sharp."`,
        'NEXT SECTOR: ZONE 3 DANGER ZONE (36+ NM)'
      );
    }
    const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
    if (clearedCount >= 8 && !state.allBossesCleared) {
      state.allBossesCleared = true;
      state.buzzPhase = 'buggedOut';
      state.buzzPhaseTimer = 2.8;
      state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
      state.enemyBullets.length = 0;
      AudioFX.levelUp();
      showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
    }
  }

  function triggerEkranoplanCryoMineHit(boss, mine, dmg) {
    const state = getState();
    const out = damageEkranoplanCryoMine(boss, mine, dmg);
    if (!out.detonated) {
      AudioFX.hit('gun');
      return out;
    }
    AudioFX.ekranoplanBlizzardBlast();
    state.screenShake = Math.max(state.screenShake || 0, 15);
    for (let i = 0; i < out.blasts.length; i++) {
      const bl = out.blasts[i];
      spawnExplosion(bl.x, bl.y, 0, '#38bdf8', 24, true);
      spawnRing(bl.x, bl.y, '#bae6fd', 16, bl.radius, 0);
      spawnRing(bl.x, bl.y, '#ffffff', 10, bl.radius * 0.72, 0);
      addFloatingText(bl.x, bl.y - 24, bl.hullDmg > 0 ? `CRYO SHATTER! -${bl.hullDmg}` : 'ICE MINE SHATTER!', '#bae6fd', 12);
      for (let ei = 0; ei < state.enemies.length; ei++) {
        const en = state.enemies[ei];
        if (!en || en === boss || en.hp <= 0 || en.plane !== 0) continue;
        if (Math.hypot(en.x - bl.x, en.y - bl.y) <= bl.radius) {
          damageEnemy(en, 320, true, 'heavyMissile');
        }
      }
    }
    if (out.totalHullDmg > 0 && boss && boss.hp > 0) {
      damageEnemy(boss, out.totalHullDmg, true, 'heavyMissile');
    }
    return out;
  }

  function applyDamageToEkranoplanAt(boss, dmg, hitX, hitY, hitRadius = 24, hitKind = 'gun', explicitSubsystem = null) {
    const state = getState();
    if (!boss || !boss.isMultiPartEkranoplan) {
      damageEnemy(boss, dmg, false, hitKind);
      return { ricochet: false };
    }
    const res = resolveEkranoplanHit(boss, { hitX, hitY, hitRadius, dmg: scalePhase1TurretDmg(dmg, boss.ekSys), explicitSubsystem });
    if (res.ricochet) {
      AudioFX.ricochet();
      const rx = hitX !== null && hitX !== undefined ? hitX : boss.x;
      const ry = hitY !== null && hitY !== undefined ? hitY : boss.y;
      for (let k = 0; k < 4; k++) {
        const sa = Math.random() * Math.PI * 2;
        const spd = 120 + Math.random() * 140;
        pushParticle({
          kind: 'spark',
          x: rx, y: ry, plane: boss.plane,
          vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
          life: 0.22, maxLife: 0.22, size: 2.2,
          color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
        });
      }
      if (boss.ekSys && boss.ekSys.ricochetCueCd <= 0) {
        boss.ekSys.ricochetCueCd = 1.65;
        addFloatingText(rx, ry - 20, 'ARMORED WIG HULL! HIT SUBSYSTEMS', '#cbd5e1', 10);
      }
      return res;
    }
    if (res.target === 'subsystem' && res.subsystem) {
      const s = res.subsystem;
      AudioFX.hit(hitKind);
      for (let k = 0; k < 3; k++) {
        const sa = Math.random() * Math.PI * 2;
        pushParticle({
          kind: 'spark',
          x: s.wx, y: s.wy, plane: boss.plane,
          vx: Math.cos(sa) * 115, vy: Math.sin(sa) * 115,
          life: 0.18, maxLife: 0.18, size: 2.2, color: boss.ekranoplanVariant === 'be2500' ? '#7dd3fc' : '#fde047'
        });
      }
      if (res.destroyedNow) {
        spawnExplosion(s.wx, s.wy, boss.plane, boss.ekranoplanVariant === 'be2500' ? '#38bdf8' : '#f97316', 28, true);
        spawnRing(s.wx, s.wy, '#fde047', 12, 118, boss.plane);
        AudioFX.explode(true);
        state.screenShake = Math.max(state.screenShake || 0, 15);
        addFloatingText(s.wx, s.wy - 26, `${s.label} DESTROYED!`, '#fde047', 12);
      }
      if (res.allSubsystemsDown) {
        boss.bossPhase = 3;
        startBossEnrageTransform(boss, boss.ekranoplanVariant || 'lun');
      }
      return res;
    }
    damageEnemy(boss, res.appliedDmg, false, hitKind);
    return res;
  }

  function startEkranoplanDeathCinematic(boss) {
    const state = getState();
    if (!state || !boss) return;
    const variant = boss.ekranoplanVariant || 'lun';
    const ekCfg = getEkranoplanConfig(variant);
    state.mode = 'boss_death_cinematic';
    state.enemyBullets.length = 0;
    state.enemies.length = 0;
    state.bullets.length = 0;
    state.floatingTexts.length = 0;
    state.screenShake = 22;
    setCinematicHudVisible(false);
    AudioFX.explode(true);
    if (variant === 'be2500') AudioFX.ekranoplanBlizzardBlast();
    else AudioFX.ekranoplanDragonSweep();
    AudioFX.bossVictoryFanfare();
    state.ekranoplanDeathSeq = {
      variant,
      isSurfaceSlot: !!boss.isSurface,
      elapsed: 0,
      duration: ekCfg.deathSequence.durationSec,
      startX: boss.x,
      startY: boss.y,
      startAngle: boss.angle || 0,
      drawSize: boss.drawSize || ekCfg.drawSize,
      bossCfg: boss.bossCfg,
      bossStageLvl: boss.bossStageLvl || 3,
      splashPlayed: false,
      expTimer: 0.05,
      smokeTimer: 0
    };
  }

  function finishEkranoplanDeathCinematic() {
    const state = getState();
    const seq = state && state.ekranoplanDeathSeq;
    if (!seq) return;
    const variant = seq.variant || 'lun';
    const ekCfg = getEkranoplanConfig(variant);
    const pose = computeEkranoplanDeathPose({ ...seq, elapsed: seq.duration });
    state.ekranoplanDeathSeq = null;
    state.mode = 'playing';
    setCinematicHudVisible(true);

    if (!state.worldLandmarks) state.worldLandmarks = [];
    state.worldLandmarks.push({
      id: ekCfg.wreckLandmark.id,
      kind: ekCfg.wreckLandmark.kind,
      x: pose.wreckX,
      y: pose.wreckY,
      angle: pose.angle,
      plane: 0,
      drawSize: ekCfg.wreckLandmark.drawSize,
      proximityRadius: ekCfg.wreckLandmark.proximityRadius,
      eventHookReady: true,
      nearPlayer: false
    });

    const stLvl = seq.bossStageLvl || 3;
    if (seq.isSurfaceSlot) state.surfaceBossDefeatedStages[stLvl] = true;
    else state.bossDefeatedStages[stLvl] = true;
    AudioFX.playTrack(getCurrentMap().theme, false, null);

    const p = state.player;
    p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
    addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
    const cfg = seq.bossCfg || (seq.isSurfaceSlot ? getSurfaceBossCfg(stLvl, pose.wreckX, pose.wreckY) : getStageBossCfg(stLvl));
    const dropX = p.x + Math.cos(p.heading) * 60;
    const dropY = p.y + Math.sin(p.heading) * 60;
    addCareerXP(85);
    recordDirectorKill(state.spawnDirector, 5);
    state.score += (cfg && cfg.score) || 9600;
    state.kills += 1;
    state.zoneKills[stLvl] = (state.zoneKills[stLvl] || 0) + 1;
    if (cfg) {
      state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 450, r: 10, life: 45 });
      for (let k = 0; k < (cfg.intelDrop || 3); k++) {
        state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      for (let k = 0; k < (cfg.partDrop || 4); k++) {
        state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
      }
      const relicId = cfg.relicId;
      if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
        state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
      }
    }
    if (variant === 'lun') {
      showBanner('★ ZMEY GORYNYCH SLAIN • P-903 "LUN" CASPIAN MONSTER DOWN! ★', 'border-amber-400 text-amber-100');
      if (stLvl === 3 && !state.surfaceBossDefeatedStages[3]) {
        queueInstructorNote(
          'iceman',
          'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD',
          `"Caspian Sea Monster is scrap metal! Heads up, massive radar return inbound across BOTH altitudes: the Beriev Be-2500 Neptun is closing in!"`,
          'ZONE 3 APEX TITAN: BERIEV Be-2500 "NEPTUN"'
        );
      }
    } else {
      showBanner('★ FROST EMPRESS SHATTERED • BERIEV Be-2500 "NEPTUN" SUNK! ★', 'border-sky-300 text-sky-100');
      if (stLvl === 3 && state.bossDefeatedStages[3] && state.surfaceBossDefeatedStages[3]) {
        queueInstructorNote(
          'iceman',
          'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD',
          `"Both Zone 3 ekranoplan titans are down! Airspace cleared past 76 NM into Black-Ops territory for the final orbital threat."`,
          'FINAL SECTOR: ZONE 4 BLACK-OPS (76+ NM)'
        );
      }
    }
    const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
    if (clearedCount >= 8 && !state.allBossesCleared) {
      state.allBossesCleared = true;
      state.buzzPhase = 'buggedOut';
      state.buzzPhaseTimer = 2.8;
      state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
      state.enemyBullets.length = 0;
      AudioFX.levelUp();
      showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
    }
  }

  function applyDamageToZone4BossAt(boss, dmg, hitX, hitY, hitRadius = 26, hitKind = 'gun', explicitSubsystem = null) {
    const state = getState();
    if (!boss || !boss.isMultiPartZone4) {
      damageEnemy(boss, dmg, false, hitKind);
      return;
    }
    const res = resolveZone4Hit(boss, { hitX, hitY, hitRadius, dmg: scalePhase1TurretDmg(dmg, boss.z4Sys), explicitSubsystem });
    if (res.ricochet) {
      const z4Sys = boss.z4Sys;
      if (z4Sys && z4Sys.ricochetCueCd <= 0) {
        z4Sys.ricochetCueCd = 0.24;
        AudioFX.ricochet();
        addFloatingText(hitX, hitY - 14, 'ARMORED • HIT SYSTEMS!', '#cbd5e1', 9);
      }
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 70 + Math.random() * 120;
        pushParticle({
          x: hitX, y: hitY, plane: boss.plane,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          life: 0.16, maxLife: 0.16, size: 2.0, color: '#e2e8f0'
        });
      }
      return;
    }
    if (res.target === 'subsystem' && res.subsystem) {
      const s = res.subsystem;
      AudioFX.hit(hitKind);
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 110;
        pushParticle({
          x: hitX, y: hitY, plane: boss.plane,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          life: 0.18, maxLife: 0.18, size: 2.2, color: boss.zone4Variant === 'a57' ? '#7dd3fc' : '#fde047'
        });
      }
      if (res.destroyedNow) {
        spawnExplosion(s.wx, s.wy, boss.plane, boss.zone4Variant === 'a57' ? '#38bdf8' : '#f97316', 32, true);
        spawnRing(s.wx, s.wy, '#fef08a', 14, 150, boss.plane);
        AudioFX.explode(true);
        state.screenShake = Math.max(state.screenShake || 0, 14);
        addFloatingText(s.wx, s.wy - 22, `${s.label} DESTROYED!`, '#fde047', 12);
      }
      if (res.allSubsystemsDown) {
        startBossEnrageTransform(boss, boss.zone4Variant || 'vvp6');
      }
      return;
    }
    if (boss.hp <= 0) {
      startZone4DeathCinematic(boss);
    } else {
      AudioFX.hit(hitKind);
    }
  }

  function startZone4DeathCinematic(boss) {
    const state = getState();
    if (!state || !boss || state.mode === 'boss_death_cinematic') return;
    const variant = boss.zone4Variant || 'vvp6';
    const z4Cfg = getZone4BossConfig(variant);
    const idx = state.enemies.indexOf(boss);
    if (idx >= 0) state.enemies.splice(idx, 1);
    state.enemies = state.enemies.filter((en) => !en.isVvp6Yak38 && !en.isA57Tsybin);
    state.enemyBullets.length = 0;
    state.mode = 'boss_death_cinematic';
    state.screenShake = 24;
    AudioFX.explode(true);
    if (variant === 'a57') AudioFX.a57SonicCone();
    else AudioFX.vvp6SaberSweep();

    state.zone4DeathSeq = {
      boss,
      variant,
      isSurfaceSlot: !!boss.isSurface,
      startX: boss.x,
      startY: boss.y,
      angle: boss.angle || 0,
      drawSize: boss.drawSize || z4Cfg.drawSize,
      elapsed: 0,
      duration: z4Cfg.deathSequence.durationSec,
      expTimer: 0.08,
      smokeTimer: 0.04,
      splashPlayed: false
    };
    showBanner(
      variant === 'a57'
        ? '★ BARTINI A-57 CRITICAL FAILURE • SPUTNIK EMPRESS GOING DOWN! ★'
        : '★ YAKOVLEV VVP-6 ROTORS SHATTERED • RODINA-MAT GOING DOWN! ★',
      variant === 'a57' ? 'border-amber-300 text-amber-100' : 'border-rose-400 text-rose-100'
    );
  }

  function finishZone4DeathCinematic() {
    const state = getState();
    const seq = state && state.zone4DeathSeq;
    if (!seq) return;
    const variant = seq.variant || 'vvp6';
    const z4Cfg = getZone4BossConfig(variant);
    const pose = computeZone4DeathPose({ ...seq, elapsed: seq.duration });
    state.zone4DeathSeq = null;
    state.mode = 'playing';

    const b = seq.boss;
    const p = state.player;
    const mult = (p.superActive ? 2 : 1) * (b.lootMult || 1) * (state.isNightOps ? 1.35 : 1.0);
    state.score += Math.round((b.score || 15000) * mult);
    state.kills += 1;

    if (!state.worldLandmarks) state.worldLandmarks = [];
    const lmId = z4Cfg.wreckLandmark.id;
    if (!state.worldLandmarks.some((l) => l.id === lmId)) {
      state.worldLandmarks.push({
        id: lmId,
        kind: z4Cfg.wreckLandmark.kind,
        x: pose.wreckX,
        y: pose.wreckY,
        angle: pose.angle,
        drawSize: z4Cfg.wreckLandmark.drawSize
      });
    }

    const stLvl = b.bossStageLvl || 4;
    if (seq.isSurfaceSlot) state.surfaceBossDefeatedStages[stLvl] = true;
    else state.bossDefeatedStages[stLvl] = true;

    const crDrop = (b.bossCfg && b.bossCfg.crDrop) ? b.bossCfg.crDrop : 620;
    const intelDrop = (b.bossCfg && b.bossCfg.intelDrop) ? b.bossCfg.intelDrop : 4;
    const partDrop = (b.bossCfg && b.bossCfg.partDrop) ? b.bossCfg.partDrop : 5;
    const xpDrop = (b.xp || 480);
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      const dist = 36 + Math.random() * 58;
      const bx = pose.wreckX + Math.cos(ang) * dist;
      const by = pose.wreckY + Math.sin(ang) * dist;
      state.pickups.push({
        type: k < 4 ? 'cr' : (k < 7 ? 'xp' : (k < 9 ? 'part' : 'intel')),
        x: bx, y: by, plane: p.plane,
        val: k < 4 ? Math.round(crDrop / 4) : (k < 7 ? Math.round(xpDrop / 3) : (k < 9 ? Math.max(1, Math.round(partDrop / 2)) : intelDrop)),
        life: 45
      });
    }
    p.fuel = 100;
    p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.45));
    if (typeof saveMidMissionCheckpoint === 'function') saveMidMissionCheckpoint();
    if (typeof playTheaterBgm === 'function') playTheaterBgm(false);
    else AudioFX.playTrack(getCurrentMap().theme, false, null);

    if (variant === 'vvp6') {
      showBanner('★ RODINA-MAT DEFEATED • YAKOVLEV VVP-6 HELICARRIER SPLASHED! ★', 'border-rose-400 text-rose-100');
      if (stLvl === 4 && !state.surfaceBossDefeatedStages[4]) {
        queueInstructorNote(
          'iceman',
          'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD',
          `"Six-rotor helicarrier is in the drink! One final bogey left on the ocean deck: the colossal Bartini A-57 supersonic flying-boat bomber!"`,
          'FINAL BOSS: BARTINI A-57 "SPUTNIK EMPRESS"'
        );
      }
    } else {
      showBanner('★ SPUTNIK STAR EMPRESS VANQUISHED • BARTINI A-57 SUNK! ★', 'border-amber-300 text-amber-100');
    }
    const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
    if (clearedCount >= 8 && !state.allBossesCleared) {
      state.allBossesCleared = true;
      state.buzzPhase = 'buggedOut';
      state.buzzPhaseTimer = 2.8;
      state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
      state.enemyBullets.length = 0;
      AudioFX.levelUp();
      showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
    }
  }

  function spawnStageBoss(stageLvl) {
    const state = getState();
    const { W, H } = readView();
    const cfg = getStageBossCfg(stageLvl);
    if (!cfg) return;
    const bossTrack = cfg.key === 'bear'
      ? 'bear_boss'
      : (cfg.bossMusic || ('boss_air' + Math.min(4, Math.max(1, stageLvl))));
    clearArenaForBoss(bossTrack);
    const p = state.player;
    const ang = p.heading + (Math.random() - 0.5) * 0.5;
    const spawnR = Math.max(W, H) * 0.48 + 50;
    const clamped = clampBossSpawnPos(
      p.x + Math.cos(ang) * spawnR,
      p.y + Math.sin(ang) * spawnR,
      getActiveRoeMaxPx(),
      cfg.r || 42,
      SAFE_ZONE_PX + (cfg.r || 42) + 36
    );
    const x = clamped.x;
    const y = clamped.y;
    const plane = 1;

    const bossObj = {
      id: Math.random(),
      type: 'boss',
      isSurface: false, isNaval: false,
      bossKey: cfg.key,
      bossStageLvl: stageLvl,
      bossCfg: cfg,
      bossPhase: 1,
      attackSeq: 0,
      x, y, plane,
      hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed, r: cfg.r,
      score: cfg.score, xp: cfg.xp,
      fireRate: cfg.fireRate, fireTimer: 1.2,
      emblemDrop: 1.0, hitFlash: 0, phaseTimer: 0,
      angle: Math.atan2(p.y - y, p.x - x),
      spinAngle: 0,
      lootMult: 1 + stageLvl * 0.8
    };

    if (cfg.key === 'bear') {
      // Cruise perpendicular to radial vector so the Bear sweeps majestically instead of pointing straight at player
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initBearBossState(bossObj);
      // Unlock Afterburner right when the Tu-95 Bear shows up!
      const unlocks = readSessionUnlocks();
      if (!unlocks.afterburner) {
        unlocks.afterburner = true;
        syncUnlockHud();
        queueInstructorNote(
          'viper',
          'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
          `"I know she looks like a big fat slow ugly commie Bear, and it is, but rumors are she can really move when pissed off."`,
          getSelectedAircraftCfg().hasAfterburner
            ? '★ UNLOCKED: AFTERBURNER (HOLD SHIFT / BURNER BTN)'
            : '★ UNLOCKED: MIL-POWER OVERDRIVE (HOLD SHIFT / BTN)',
          true
        );
      }
    } else if (cfg.key === 'vlastitel') {
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initVlastitelBossState(bossObj);
    } else if (cfg.key === 'lunEkranoplan') {
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initEkranoplanBossState(bossObj, 'lun');
    } else if (cfg.key === 'vvp6Helicarrier') {
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initZone4BossState(bossObj, 'vvp6');
    } else if (typeof cfg.key === 'string' && cfg.key.startsWith('hormuz_')) {
      const cor = getActiveCorridor();
      bossObj.plane = 0; // Drawn cleanly on the canyon water / cliff span layer (engageable from BOTH planes!)
      if (cfg.key === 'hormuz_leviathan' && cor) {
        bossObj.x = cor.breakoutCenterX;
        bossObj.y = cor.breakoutCenterY;
      } else if (cor) {
        const leadY = Math.max(cor.breakoutEntryY + 460, p.y - 380);
        const sp = sampleCorridorAt(cor, p.x, leadY);
        bossObj.x = sp.cx;
        bossObj.y = leadY;
      }
      initHormuzBossState(bossObj, cfg.key, cor);
    }

    state.enemies.push(bossObj);

    AudioFX.armed();
    showBanner(cfg.banner || `⚠ BOSS ENCOUNTER • ${cfg.title || cfg.name} ⚠`, 'border-rose-500 text-rose-300');
  }

  function spawnSurfaceBoss(stageLvl) {
    const state = getState();
    const { W, H } = readView();
    const p = state.player;
    const ang = p.heading + (Math.random() - 0.5) * 0.6;
    const spawnR = Math.max(W, H) * 0.48 + 55;
    const spawnRadEst = stageLvl === 4 ? 210 : (stageLvl === 3 ? 168 : (stageLvl === 2 ? 128 : 52));
    const clamped = clampBossSpawnPos(
      p.x + Math.cos(ang) * spawnR,
      p.y + Math.sin(ang) * spawnR,
      getActiveRoeMaxPx(),
      spawnRadEst,
      SAFE_ZONE_PX + spawnRadEst + 36
    );
    const x = clamped.x;
    const y = clamped.y;
    const cfg = getSurfaceBossCfg(stageLvl, x, y);
    if (!cfg) return;
    clearArenaForBoss(cfg.bossMusic || ('boss_naval' + Math.min(4, Math.max(1, stageLvl))));

    const bossObj = {
      id: Math.random(),
      type: 'boss',
      isSurface: true,
      isNaval: !!cfg.isNaval,
      bossKey: cfg.key,
      bossStageLvl: stageLvl,
      bossCfg: cfg,
      bossPhase: 1,
      attackSeq: 0,
      x, y, plane: 0,
      hp: cfg.hp, maxHp: cfg.hp,
      speed: cfg.speed, r: cfg.r,
      score: cfg.score, xp: cfg.xp,
      fireRate: cfg.fireRate, fireTimer: 1.2,
      emblemDrop: 1.0, hitFlash: 0, phaseTimer: 0,
      angle: Math.atan2(p.y - y, p.x - x),
      spinAngle: 0,
      lootMult: 1 + stageLvl * 0.85
    };
    if (cfg.key === 'sokolHydrofoil') {
      initSokolBossState(bossObj);
    } else if (cfg.key === 'zubrHovercraft') {
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initZubrBossState(bossObj);
    } else if (cfg.key === 'be2500Neptun') {
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initEkranoplanBossState(bossObj, 'be2500');
    } else if (cfg.key === 'bartiniA57') {
      bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
      initZone4BossState(bossObj, 'a57');
    }
    state.enemies.push(bossObj);

    AudioFX.armed();
    showBanner(`⚠ BOSS ENCOUNTER • ${cfg.title} ⚠`, 'border-amber-500 text-amber-300');
  }

  return {
    getStageBossCfg,
    getSurfaceBossCfg,
    spawnEnemy,
    spawnEnemyGroup,
    clearArenaForBoss,
    spawnBossBreakoffDebris,
    setCinematicHudVisible,
    applyDamageToBearAt,
    startBossEnrageTransform,
    startBearDeathCinematic,
    finishBearDeathCinematic,
    applyDamageToSokolAt,
    startSokolDeathCinematic,
    finishSokolDeathCinematic,
    triggerVlastitelGasMineHit,
    applyDamageToVlastitelAt,
    startVlastitelDeathCinematic,
    finishVlastitelDeathCinematic,
    triggerZubrSeaMineHit,
    applyDamageToZubrAt,
    startZubrDeathCinematic,
    finishZubrDeathCinematic,
    triggerEkranoplanCryoMineHit,
    applyDamageToEkranoplanAt,
    startEkranoplanDeathCinematic,
    finishEkranoplanDeathCinematic,
    applyDamageToZone4BossAt,
    startZone4DeathCinematic,
    finishZone4DeathCinematic,
    spawnStageBoss,
    spawnSurfaceBoss
  };
}
