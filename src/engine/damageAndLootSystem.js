// Coronado Cowboys — Damage, Splashes, Distance-Scaled Salvage Loot, In-Flight Upgrades, Boss Relics, CSAR & Game Over
// Extracted from src/game/gameEngine.js (lines 6427-7456) with explicit dependency injection.

import { BOSS_RELICS } from '../data/bosses.js';
import { UPGRADE_POOL } from '../data/theaters.js';
import { AIRCRAFT, AIRCRAFT_SYSTEM_SKINS } from '../data/aircraft.js';
import { UI_ICONS, getRelicIconSvg } from '../data/icons.js';
import { SPRITE_URLS } from '../data/spriteAtlas.js';
import {
  CARD_RARITIES,
  GRAIL_CAPSTONES,
  getCardRerollStatus,
  consumeCardReroll,
  dealInflightCardHand,
  applyInflightCardChoice
} from './inflightCardsSystem.js';
import { recordDirectorKill } from './spawnDirector.js';
import { selectZoneBossToSpawn } from './bossBounds.js';
import { renderGreenieBoardHTML } from './carrierOps.js';
import { swapRemove } from './entityUtils.js';
import { isDemoModeActive, grantNextDemoAircraft } from './playtestWall.js';
import { getAliveBearTurrets } from './bearBossSystem.js';
import { getAliveSokolTurrets } from './sokolBossSystem.js';
import { getAliveVlastitelSubsystems } from './vlastitelBossSystem.js';
import { getAliveZubrSubsystems } from './zubrBossSystem.js';
import { getPlayerGlassCannonSpeedDmgMult } from './speedDamageScaling.js';
import { getAliveEkranoplanSubsystems } from './ekranoplanBossSystem.js';
import { getAliveZone4Subsystems } from './zone4BossSystem.js';
import { createHormuzPlatformWreck } from './hormuzBossSystem.js';

function getRelicOptCfg(relicId, optKey) {
  const rel = BOSS_RELICS[relicId];
  if (!rel || !rel.options) return null;
  return rel.options.find(o => o.key === optKey) || null;
}

export function createDamageAndLootSystem(deps) {
  const {
    // Dynamic runtime state & profile getters/mutators
    getState,
    getProfile,
    getProfileStore,
    saveProfile,
    getSessionUnlocks,
    incrementSessionSplashes,
    resetSessionStats,
    resetLoopClock,
    getViewportSize,
    getDevFlags,

    // Aircraft, pilot, theater & boss lookups
    getSelectedAircraftCfg,
    getSelectedPilotData,
    getAircraftTreeBonuses,
    getAircraftTreeOwned,
    hasFittedMissileTree,
    invalidateAircraftBonusCache,
    getPilotTalentBonuses,
    getPilotAircraftSynergy,
    getCurrentMap,
    getActiveCorridor,
    getEffectiveThreatInfo,
    getStageBossCfg,
    getSurfaceBossCfg,
    isOceanAt,
    getActiveGlyphs,

    // Relic hooks
    hasRelicOpt,
    createRelicFxState,
    triggerRelicOnHit,
    triggerRelicOnKill,
    fireRelicHomingBolt,

    // Progression, unlock, story & boss spawn callbacks
    checkSessionUnlocks,
    checkZone1MunitionsUnlock,
    checkSuperArmed,
    applySessionUnlockHUD,
    addCareerXP,
    flushPendingCareerXP,
    recordLeaderboardRun,
    refreshRecordLine,
    updateReadyRoomBadges,
    spawnStageBoss,
    spawnSurfaceBoss,
    handleStoryKill,
    failStoryMission,

    // Boss death cinematics & debris
    spawnBossBreakoffDebris,
    startBearDeathCinematic,
    startSokolDeathCinematic,
    startVlastitelDeathCinematic,
    startZubrDeathCinematic,
    startEkranoplanDeathCinematic,
    startZone4DeathCinematic,

    // Audio, VFX, HUD & UI feedback
    AudioFX,
    spawnExplosion,
    spawnRing,
    addFloatingText,
    showBanner,
    queueInstructorNote,
    updateWeaponsHud,
    updateRelicsHudStrip,
    onDamageFlash,
    onSplashFlare,

    // Input & DOM references
    manualAim,
    canvas,
    upgradeOverlay,
    upgradeCards,
    gameOverOverlay
  } = deps;

  const isSoloBossTheater = typeof deps.isSoloBossTheater === 'function'
    ? deps.isSoloBossTheater
    : () => getCurrentMap().theme === 'hormuz';

  function getUiIcon(key) {
    if (typeof deps.getUiIcon === 'function') return deps.getUiIcon(key);
    if (key === 'wingman') {
      try {
        const _acI = (typeof getSelectedAircraftCfg === 'function') ? getSelectedAircraftCfg() : null;
        if (_acI && _acI.id === 's4') {
          return '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none"><defs><radialGradient id="s4OrbG" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#34d399"/><stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#s4OrbG)"/><circle cx="12" cy="12" r="6.2" stroke="#6ee7b7" stroke-width="1.3" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="3.4" fill="#ecfdf5"/></svg>';
        }
        const _spKey = _acI && (_acI.spriteKey || _acI.sprite || _acI.id);
        const _spUrl = (_spKey && SPRITE_URLS[_spKey]) ? SPRITE_URLS[_spKey] : null;
        if (_spUrl) {
          return `<img src="${_spUrl}" alt="${_acI.name || 'Wingman'}" class="w-5 h-5 object-contain inline-block" style="image-rendering:pixelated">`;
        }
      } catch (_) {}
    }
    return UI_ICONS[key] || UI_ICONS.vulcan;
  }

  function getAircraftSystemSkin(acId = null) {
    if (typeof deps.getAircraftSystemSkin === 'function') return deps.getAircraftSystemSkin(acId);
    const id = acId || getSelectedAircraftCfg().id;
    return AIRCRAFT_SYSTEM_SKINS[id] || AIRCRAFT_SYSTEM_SKINS.f14;
  }

  // ============================================================
  // DAMAGE, SPLASHES & DISTANCE-SCALED SALVAGE LOOT
  // ============================================================
  function damageEnemy(e, amount, isSplash = false, hitKind = 'gun') {
    const state = getState();
    if (e && e.kind === 'trawler') {
      if (e.hp <= 0) return;
      e.hp -= amount;
      triggerRelicOnHit(e, amount, false, isSplash, hitKind);
      e.hitFlash = 0.14;
      if (e.hp <= 0) {
        spawnExplosion(e.x, e.y, 0, true);
        state.cargo.intel += 2;
        state.cargo.credits += 110;
        state.score += 350;
        gainXP(55);
        AudioFX.explode(true);
        addFloatingText(e.x, e.y - 32, 'SPY TRAWLER SUNK! +2 INTEL +110 CR', '#fde047', 13);
        showBanner('SOVIET AGI SPY TRAWLER DESTROYED — +2 INTEL & +110 CR SALVAGED!', 'border-amber-400 text-amber-200');
        if (state.discoveries) {
          const idx = state.discoveries.indexOf(e);
          if (idx >= 0) state.discoveries.splice(idx, 1);
        }
      }
      return;
    }
    if (e.hp <= 0) return;
    if (e.isMultiPartBear && e.bearSys && e.bearSys.hullProtected && getAliveBearTurrets(e).length > 0) {
      AudioFX.ricochet();
      return;
    }
    if (e.isMultiPartSokol && e.sokolSys && e.sokolSys.hullProtected && getAliveSokolTurrets(e).length > 0) {
      AudioFX.ricochet();
      return;
    }
    if (e.isMultiPartVlastitel && e.vlastitelSys && e.vlastitelSys.hullProtected && getAliveVlastitelSubsystems(e).length > 0) {
      AudioFX.ricochet();
      return;
    }
    if (e.isMultiPartZubr && e.zubrSys && e.zubrSys.hullProtected && getAliveZubrSubsystems(e).length > 0) {
      AudioFX.ricochet();
      return;
    }
    if (e.isMultiPartEkranoplan && e.ekSys && e.ekSys.hullProtected && getAliveEkranoplanSubsystems(e).length > 0) {
      AudioFX.ricochet();
      return;
    }
    if (e.isMultiPartZone4 && e.z4Sys && e.z4Sys.hullProtected && getAliveZone4Subsystems(e).length > 0) {
      AudioFX.ricochet();
      return;
    }
    const ac = getSelectedAircraftCfg();
    const syn = getPilotAircraftSynergy();
    const pt = getPilotTalentBonuses();
    const isSurf = (e.plane === 0 || e.isSurface);
    const synMult = syn ? (isSurf ? syn.groundDmg : syn.airDmg) : 1;
    const ptRoleMult = isSurf ? pt.groundDmgMult : pt.airDmgMult;
    const isBossOrElite = (e.type === 'boss' || e.type === 'ace' || e.type === 'berkut' || e.type === 'blackjack' || e.type === 'ekranoplan' || e.type === 'tarantul' || e.type === 'ufo_heavy');
    const _cmDmg = (state && state.player && state.player.cardMods) || null;
    const _bearRelicBoss = (isBossOrElite && hasRelicOpt('lock_execute') && e.hp <= e.maxHp * 0.40) ? 1.40 : 1.0;
    const _bearRelicCrit = (hasRelicOpt('ricochet_rounds') ? 0.15 : 0) + (hasRelicOpt('crit_cascade') ? 0.22 : 0) + (hasRelicOpt('chain_freeze') ? 0.20 : 0);
    const bossMult = (isBossOrElite ? (pt.bossDmgMult * (1 + (_cmDmg ? _cmDmg.bossDmgBonus : 0))) : 1.0) * _bearRelicBoss;
    let openerMult = 1.0;
    if (pt.openerBonus && e.maxHp > 0) {
      const frac = e.hp / e.maxHp;
      if (frac > 0.75) openerMult = 1.50;
      else if (frac < 0.35) openerMult = 0.85;
    }
    let critMult = 1.0;
    let wasCrit = false;
    if (!isSplash && state && state.player) {
      const pl = state.player;
      pl.hitCounter = (pl.hitCounter || 0) + 1;
      const cardCritDmg = (hitKind === 'gun' && _cmDmg) ? (_cmDmg.gunCritDmg || 0) : 0;
      const cardCritCh = (hitKind === 'gun' && _cmDmg) ? (_cmDmg.gunCritChance || 0) : 0;
      if (pt.every4thCrit && (pl.hitCounter % 4 === 0)) {
        critMult = Math.max(2.5, pt.critDmgMult) + cardCritDmg;
        wasCrit = true;
      } else {
        const effCrit = pt.critChance + _bearRelicCrit + cardCritCh + ((pl.abActive || pl.overdriveTimer > 0) ? pt.abCritBonus : 0);
        if (effCrit > 0 && Math.random() < effCrit) {
          critMult = pt.critDmgMult + cardCritDmg;
          wasCrit = true;
        }
      }
    }
    const _relSurfDmg = isSurf ? (hasRelicOpt('thermobaric') ? 1.40 : 1.0) : 1.0;
    const _sonarMarkMult = (e.sonarMarkTimer > 0) ? 1.35 : 1.0;
    let _ambushMult = 1.0;
    if (!isSplash && hitKind !== 'relic' && state.relicFx && state.relicFx.stealthReady) {
      state.relicFx.stealthReady = false;
      state.relicFx.stealthTimer = 0;
      _ambushMult = 2.6;
      spawnRing(e.x, e.y, '#c084fc', 20, 220, e.plane);
      addFloatingText(e.x, e.y - 38, 'AMBUSH CRIT 2.6×!', '#c084fc', 13);
      for (const cand of state.enemies) {
        if (cand !== e && cand.hp > 0 && Math.hypot(cand.x - e.x, cand.y - e.y) <= 220) {
          damageEnemy(cand, Math.max(25, Math.round(amount * 0.9)), true, 'relic');
        }
      }
    }
    const roleMult = (isSurf ? (ac.groundDmgMult || 1) : (ac.airDmgMult || 1)) * synMult * ptRoleMult * bossMult * openerMult * _relSurfDmg * _sonarMarkMult * _ambushMult;
    const _phaseDamp = (e.type === 'boss' && (e.phaseShieldTimer || 0) > 0) ? 0.25 : 1.0;
    const _gcSpdMult = (hitKind !== 'echo' && state && state.player)
      ? getPlayerGlassCannonSpeedDmgMult(ac, state.player)
      : 1.0;
    const finalDmg = amount * (isSplash ? 1 : roleMult) * critMult * _phaseDamp * _gcSpdMult;
    // EA-6B Prowler ALQ-99 Chain-Arc EMP lightning on non-splash hits!
    if (!isSplash && ac.hasEwJammer && finalDmg >= 6 && Math.random() < 0.35) {
      for (const other of state.enemies) {
        if (other !== e && other.hp > 0) {
          const _cdx = other.x - e.x, _cdy = other.y - e.y;
          if (_cdx * _cdx + _cdy * _cdy < 36100) {
            state.tracers.push({ x1: e.x, y1: e.y, x2: other.x, y2: other.y, plane: other.plane, color: '#a78bfa', life: 0.14, maxLife: 0.14 });
            damageEnemy(other, finalDmg * 0.45, true, 'echo');
            break;
          }
        }
      }
    }
    if (wasCrit && finalDmg >= 18 && Math.random() < 0.45) {
      addFloatingText(e.x, e.y - 22, `CRIT ${Math.round(finalDmg)}!`, '#fde047', 10);
    }
    e.hp -= finalDmg; e.hitFlash = 0.09;
    if (e.type === 'boss' && e.hp > 0) {
      const hpFrac = e.hp / Math.max(1, e.maxHp);
      if ((e.bossPhase || 1) < 2 && hpFrac <= 0.66) {
        e.bossPhase = 2;
        e.phaseShieldTimer = 1.25;
        e.speed *= 1.15;
        e.fireRate *= 0.85;
        e.fireTimer = Math.max(e.fireTimer, 0.75);
        state.enemyBullets.length = 0; // Dramatic phase-break bullet clear!
        spawnBossBreakoffDebris(e, 14, '#cbd5e1');
        spawnRing(e.x, e.y, '#fbbf24', 24, 240, e.plane);
        AudioFX.bossPhaseHorn();
        const p2Msg = e.isSurface ? 'TURRET DESTROYED — PHASE 2!' : 'ARMOR SHEARED & ENGINE ON FIRE — PHASE 2!';
        showBanner(`🔥 ${e.bossCfg ? e.bossCfg.shortName : 'BOSS'}: ${p2Msg}`, 'border-amber-400 text-amber-200');
        addFloatingText(e.x, e.y - 52, '★ PHASE 2/3 • ARMOR BREACHED! ★', '#fbbf24', 15);
      }
      if ((e.bossPhase || 1) < 3 && hpFrac <= 0.33) {
        e.bossPhase = 3;
        e.phaseShieldTimer = 1.25;
        e.speed *= 1.18;
        e.fireRate *= 0.80;
        e.fireTimer = Math.max(e.fireTimer, 0.75);
        state.enemyBullets.length = 0; // Dramatic phase-break bullet clear!
        spawnBossBreakoffDebris(e, 18, '#f43f5e');
        spawnRing(e.x, e.y, '#f43f5e', 28, 280, e.plane);
        AudioFX.bossPhaseHorn();
        showBanner(`☠ ${e.bossCfg ? e.bossCfg.shortName : 'BOSS'}: CRITICAL OVERDRIVE — PHASE 3!`, 'border-rose-500 text-rose-200');
        addFloatingText(e.x, e.y - 56, '☠ PHASE 3/3 • CRITICAL OVERDRIVE! ☠', '#f43f5e', 16);
      }
    }
    // A-6E Intruder signature Air-to-Ground HE splash on Hard Deck surface targets!
    if (!isSplash && (ac.hasGroundSplash || pt.splashRMult > 1.01 || hasRelicOpt('thermobaric')) && (e.plane === 0 || e.isSurface) && finalDmg >= 6) {
      const spRad = Math.round(46 * (syn ? syn.splashR : 1) * pt.splashRMult * (hasRelicOpt('thermobaric') ? 1.85 : 1.0));
      spawnRing(e.x, e.y, '#fb923c', 6, spRad, 0);
      for (const other of state.enemies) {
        if (other !== e && other.hp > 0 && (other.plane === 0 || other.isSurface) && Math.hypot(other.x - e.x, other.y - e.y) < spRad + 4) {
          damageEnemy(other, finalDmg * 0.35, true, 'echo');
        }
      }
    }
    if (e.hp <= 0) {
      if (e.isMultiPartBear) {
        startBearDeathCinematic(e);
        return;
      }
      if (e.isMultiPartSokol) {
        startSokolDeathCinematic(e);
        return;
      }
      if (e.isMultiPartVlastitel) {
        startVlastitelDeathCinematic(e);
        return;
      }
      if (e.isMultiPartZubr) {
        startZubrDeathCinematic(e);
        return;
      }
      if (e.isMultiPartEkranoplan) {
        startEkranoplanDeathCinematic(e);
        return;
      }
      if (e.isMultiPartZone4) {
        startZone4DeathCinematic(e);
        return;
      }
      killEnemy(e);
    } else {
      AudioFX.hit((wasCrit && hitKind === 'gun') ? 'gunCrit' : hitKind);
    }
  }

  function killEnemy(e) {
    const state = getState();
    const profile = getProfile();
    const profileStore = getProfileStore();
    const sessionUnlocks = getSessionUnlocks();
    const p = state.player;
    const mult = (p.superActive ? 2 : 1) * (e.lootMult || 1) * (state.isNightOps ? 1.35 : 1.0);
    state.score += Math.round(e.score * mult);
    if (e.type === 'boss') {
      state.bossSlowMoTimer = 0.45;
      state.screenShake = Math.max(state.screenShake, 18);
    }
    if (typeof onSplashFlare === 'function' && (e.type === 'boss' || e.isAce || e.elite)) {
      onSplashFlare({ worldX: e.x, worldY: e.y, intensity: e.type === 'boss' ? 1.0 : 0.72 });
    }
    state.kills++; incrementSessionSplashes();
    const _tbKill = getAircraftTreeBonuses(getSelectedAircraftCfg().id);
    const _ptKill = getPilotTalentBonuses();
    const killHeal = ((_tbKill.hullPerGunKill || 0) + (_ptKill.hullOnKill || 0)) * _ptKill.healMult;
    if (killHeal > 0 && p.hp > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + killHeal);
    }
    p.killCounter = (p.killCounter || 0) + 1;
    if (p.cardMods && p.cardMods.killOverclockRof > 0) {
      p.killOverclockCount = (p.killOverclockCount || 0) + 1;
      if (p.killOverclockCount % 3 === 0) {
        p.killOverclockTimer = 3.2;
        addFloatingText(p.x, p.y - 46, 'DRUM OVERCLOCK!', '#fbbf24', 10);
      }
    }
    if (_ptKill.every5thOverdrive && (p.killCounter % 5 === 0)) {
      p.overdriveTimer = 3.0;
      spawnRing(p.x, p.y, '#38bdf8', 12, 95, p.plane);
      addFloatingText(p.x, p.y - 34, '★ OVERDRIVE! ★', '#38bdf8', 12);
    }

    const _isL1Arcade = (getCurrentMap().id === 'indian_ocean') && !(state.storyMode && state.storyMode.active);
    const _isL1SwarmFodder = _isL1Arcade && e.type !== 'boss' && (e.homeZone || 1) === 1;
    const _isL1Elite = _isL1Arcade && e.type !== 'boss' && (e.homeZone || 1) >= 2;
    const isBig = !_isL1SwarmFodder && (e.type === 'bomber' || e.type === 'boss' || e.type === 'tank' || e.type === 'frigate' || e.type === 'tarantul' || e.type === 'berkut' || e.type === 'freestyle' || e.type === 'blackjack' || e.type === 'ekranoplan' || e.type === 'frogfoot');
    if (state.storyMode && state.storyMode.active) {
      handleStoryKill(e);
    } else if (e.type !== 'boss') {
      const zLvl = getEffectiveThreatInfo(Math.hypot(p.x, p.y) / 140).lvl;
      if (zLvl >= 1) {
        state.zoneKills[zLvl] = (state.zoneKills[zLvl] || 0) + 1;
        checkSessionUnlocks(zLvl, null);
        const z1BearCfg = getStageBossCfg(1);
        const bCfg = getStageBossCfg(zLvl);
        const sCfg = getSurfaceBossCfg(zLvl, p.x, p.y);
        const _soloBoss = isSoloBossTheater();
        const nextBoss = _soloBoss ? null : selectZoneBossToSpawn({
          zLvl,
          kills: state.kills,
          zoneKills: state.zoneKills,
          altitudeUnlocked: !!sessionUnlocks.altitude,
          hasActiveBoss: state.enemies.some(en => en.type === 'boss' && en.hp > 0),
          bossSpawnedStages: state.bossSpawnedStages,
          bossDefeatedStages: state.bossDefeatedStages,
          surfaceBossSpawnedStages: state.surfaceBossSpawnedStages,
          surfaceBossDefeatedStages: state.surfaceBossDefeatedStages,
          z1AirKillsNeeded: z1BearCfg ? z1BearCfg.killsNeeded : null,
          airKillsNeeded: bCfg ? bCfg.killsNeeded : null,
          surfaceKillsNeeded: sCfg ? sCfg.killsNeeded : null,
          soloBossPerZone: _soloBoss
        });
        if (nextBoss && nextBoss.kind === 'air') {
          const zoneKey = [null, null, 'missiles', null, 'superState'][nextBoss.stageLvl];
          if (zoneKey) checkSessionUnlocks(nextBoss.stageLvl, zoneKey);
          state.bossSpawnedStages[nextBoss.stageLvl] = true;
          spawnStageBoss(nextBoss.stageLvl);
        } else if (nextBoss && nextBoss.kind === 'surface') {
          state.surfaceBossSpawnedStages[nextBoss.stageLvl] = true;
          spawnSurfaceBoss(nextBoss.stageLvl);
        }
      }
    } else if (e.bossStageLvl) {
      const _soloBoss = isSoloBossTheater();
      if (e.isSurface) state.surfaceBossDefeatedStages[e.bossStageLvl] = true;
      else state.bossDefeatedStages[e.bossStageLvl] = true;
      if (!state.enemies.some(en => en !== e && en.type === 'boss' && en.hp > 0)) {
        AudioFX.playTrack(getCurrentMap().theme, false, null);
      }
      if (_soloBoss) {
        // High-speed canyon run: aerial tanker / VERTREP resupply right after splashing a zone boss!
        p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.45));
        p.fuel = p.maxFuel;
        p.abFuel = Math.min(100, (p.abFuel || 0) + 55);
        spawnRing(p.x, p.y, '#34d399', 18, 170, p.plane);
        addFloatingText(p.x, p.y - 38, '⛽ SECTOR BREACHED • +HULL & FULL FUEL', '#6ee7b7', 12);
      } else if (e.bossStageLvl === 1) {
        checkZone1MunitionsUnlock({ announce: true });
      } else if (e.bossStageLvl === 2 && state.bossDefeatedStages[2] && state.surfaceBossDefeatedStages[2]) {
        queueInstructorNote('hollywood', 'UHF 255.4 • LCDR "JESTER" • WEAPONS', `"Zone 2 air and surface threats are down! Airspace cleared past 36 NM into the Danger Zone, stay sharp."`, 'NEXT SECTOR: ZONE 3 DANGER ZONE (36+ NM)');
      } else if (e.bossStageLvl === 3 && state.bossDefeatedStages[3] && state.surfaceBossDefeatedStages[3]) {
        queueInstructorNote('iceman', 'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD', `"Zone 3 cleared! One last sector, push past 76 NM into Black-Ops airspace for the final orbital threat."`, 'FINAL SECTOR: ZONE 4 BLACK-OPS (76+ NM)');
      } else if (!e.isSurface && e.bossStageLvl === 3) {
        queueInstructorNote('iceman', 'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD', `"Buran-X neutralized. Drop to Hard Deck and sink Zone 3's battlecruiser to open Black-Ops airspace."`, 'ZONE 3 OBJECTIVE: SINK HARD DECK BOSS');
      }
      if (e.hormuzKind === 'hormuz_leviathan' && Array.isArray(state.worldLandmarks)) {
        if (!state.worldLandmarks.some((lm) => lm.kind === 'hormuz_platform_wreck')) {
          state.worldLandmarks.push(createHormuzPlatformWreck(e));
        }
        spawnExplosion(e.x - 110, e.y - 70, 0, '#fb923c', 26, true);
        spawnExplosion(e.x + 115, e.y + 65, 0, '#38bdf8', 26, true);
      }
      // Check if ALL theater bosses are now cleared (4 solo bosses on Hormuz, 8 paired bosses on L1/other)!
      const clearedCount = _soloBoss
        ? [1,2,3,4].reduce((acc, z) => acc + ((state.bossDefeatedStages[z] || state.surfaceBossDefeatedStages[z]) ? 1 : 0), 0)
        : [1,2,3,4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
      const requiredBosses = _soloBoss ? 4 : 8;
      if (clearedCount >= requiredBosses && !state.allBossesCleared) {
        state.allBossesCleared = true;
        state.buzzPhase = 'buggedOut';
        state.buzzPhaseTimer = 2.4;
        const _winCor = _soloBoss ? getActiveCorridor() : null;
        if (_winCor) {
          state.hormuzVictoryCarrier = {
            x: _winCor.breakoutCenterX,
            y: _winCor.breakoutCenterY - 260
          };
        }
        // All remaining bogeys bug out and flee off-screen!
        state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
        state.enemyBullets.length = 0;
        AudioFX.levelUp();
        const _nextDemoUnlock = isDemoModeActive(profileStore)
          ? grantNextDemoAircraft(profileStore.ownedAircraft, AIRCRAFT).unlockedAircraft
          : null;
        const _abKey = getActiveGlyphs().abKeycap;
        showBanner(
          _winCor
            ? `☕ STRAIT CLEARED! USS NIMITZ ENTERED THE BASIN • BUZZ THE TOWER ON ${_abKey}! ☕`
            : (_nextDemoUnlock
                ? `☕ ALL BOSSES CLEARED! FOLLOW THE GOLD TRACE & BUZZ THE TOWER ON ${_abKey} TO UNLOCK SOMETHING COOL! ☕`
                : '★ BOGEYS BUGGED OUT! ALL BOSSES CLEARED! BUZZ THE TOWER! ★'),
          'border-amber-300 text-amber-200'
        );
        queueInstructorNote(
          'viper',
          'UHF 243.0 • CDR "VIPER" • TOPGUN CO',
          _winCor
            ? `"Island Zero is sinking and the Strait of Hormuz is wide open! USS Nimitz just steamed into the northern Gulf of Oman Basin right ahead of you. Follow the gold trace and SLAM THE AFTERBURNER (${_abKey}) past her tower to spill the Air Boss's coffee!"`
            : (_nextDemoUnlock
                ? `"All hostiles are bugging out! Airspace is yours, Maverick! Follow the gold flight trace back to USS Enterprise and SLAM THE AFTERBURNER (${_abKey}) right through the glowing ring by the tower. Buzz the Air Boss's coffee to unlock something very cool back in the Hangar!"`
                : `"All hostiles are bugging out! Follow the gold flight trace back to base and slam the afterburner (${_abKey}) right past the tower to bring it home in style!"`),
          _winCor
            ? `☕ BUZZ USS NIMITZ IN THE BASIN ON AFTERBURNER (${_abKey})! ☕`
            : (_nextDemoUnlock
                ? `☕ BUZZ THE TOWER ON AFTERBURNER (${_abKey}) TO UNLOCK A NEW AIRCRAFT! ☕`
                : `☕ BUZZ THE TOWER ON AFTERBURNER (${_abKey}) PAST BASE! ☕`),
          true
        );
      }
    }
    // Grant permanent Career Pilot XP saved across rounds!
    addCareerXP(e.type === 'boss' ? 45 : (isBig ? 8 : 3));
    recordDirectorKill(state.spawnDirector, e.type === 'boss' ? 3 : (isBig ? 1.5 : 1));
    spawnExplosion(e.x, e.y, e.plane, '#f97316', isBig ? 30 : 15, isBig);
    AudioFX.explode(isBig);
    if (e.type === 'boss' && e.bossCfg) {
      p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
      addFloatingText(e.x, e.y - 24, `${e.bossCfg.shortName} DESTROYED! +1 FREE RE-ROLL`, '#fde047', 13);
      showBanner(`✓ ${e.bossCfg.shortName} SPLASHED! GRAB THE SALVAGE!`, 'border-emerald-400 text-emerald-300');
      // Guaranteed Stage Boss Salvage Jackpot!
      state.pickups.push({ kind: 'credit', x: e.x - 24, y: e.y, plane: e.plane, val: e.bossCfg.crDrop, r: 10, life: 35 });
      for (let k = 0; k < e.bossCfg.intelDrop; k++) {
        state.pickups.push({ kind: 'intel', x: e.x + (k - 0.5) * 28, y: e.y - 20, plane: e.plane, val: 1, r: 10, life: 35 });
      }
      for (let k = 0; k < e.bossCfg.partDrop; k++) {
        state.pickups.push({ kind: 'part', x: e.x + (k - 1) * 24, y: e.y + 20, plane: e.plane, val: 1, r: 10, life: 35 });
      }
      // Dramatic staggered chain-explosion finale for major Boss kills!
      const bx = e.x, by = e.y, bpl = e.plane;
      state.screenShake = Math.max(state.screenShake, 18);
      spawnRing(bx, by, '#fde047', 22, 260, bpl);
      setTimeout(() => {
        const curState = getState();
        if (!curState) return;
        spawnExplosion(bx + (Math.random() * 64 - 32), by + (Math.random() * 64 - 32), bpl, '#f43f5e', 28, true);
        spawnRing(bx, by, '#f97316', 18, 220, bpl);
        AudioFX.explode(true);
        curState.screenShake = Math.max(curState.screenShake, 14);
      }, 220);
      setTimeout(() => {
        const curState = getState();
        if (!curState) return;
        spawnExplosion(bx + (Math.random() * 72 - 36), by + (Math.random() * 72 - 36), bpl, '#fde047', 34, true);
        spawnRing(bx, by, '#fbbf24', 24, 300, bpl);
        AudioFX.superIgnite();
        curState.screenShake = Math.max(curState.screenShake, 16);
      }, 480);

      // Unique Special Boss Relic Drop (if defined on this boss)!
      const relicId = e.bossCfg.relicId;
      if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
        state.pickups.push({
          kind: 'boss_relic', relicId,
          x: bx, y: by - 10, plane: bpl, val: 1, r: 16, life: 65
        });
        addFloatingText(bx, by - 52, `★ CLASSIFIED RELIC DROPPED! ★`, '#fde047', 14);
      }
    } else if (isBig) {
      addFloatingText(e.x, e.y - 20, 'SPLASH ONE!', '#fde047', 12);
    }

    // Level 1 swarm economy tuning: Zone 1 swarm fodder drops at ~2.5x-3x lower per-kill rate to keep total drops steady,
    // while rarer Zone 2-4 elites stay rewarding and Levels 2-6 remain completely untouched.
    const _l1EliteTier = _isL1Elite ? Math.max(0, (e.homeZone || 2) - 2) : 0; // 0=Z2, 1=Z3, 2=Z4
    const _xpDropChance = _isL1SwarmFodder ? 0.18 : (_isL1Elite ? 0.60 : 0.72);
    if (isBig || e.type === 'boss' || Math.random() < _xpDropChance) {
      const _z1XpBoost = (p.level <= 3 && !state.bossDefeatedStages[1]) ? 1.18 : 1.0;
      const _fillerXpMult = _isL1SwarmFodder ? 1.35 : ((_isL1Elite && !isBig) ? 1.55 : 1.0);
      state.pickups.push({ kind: 'xp', x: e.x, y: e.y, plane: e.plane, val: Math.round(e.xp * _fillerXpMult * (p.superActive ? 2 : 1) * _z1XpBoost), r: isBig ? 9.5 : (_isL1Arcade ? 7.2 : 6), life: _isL1Arcade ? 24 : 22 });
    }

    // Balanced drop rates (Level 1 tuned for large swarms & juicy elites; bosses still drop full jackpots!)
    const scan = (1 + profile.upgrades.salvageRig * 0.22) * _ptKill.dropRateMult;
    const lm = e.lootMult || 1;
    const jackMult = (_ptKill.bossJackpot && (isBig || e.type === 'boss')) ? 2 : 1;
    if (_ptKill.bossJackpot && (isBig || e.type === 'boss')) {
      p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.15 * _ptKill.healMult));
      p.fuel = Math.min(p.maxFuel, p.fuel + p.maxFuel * 0.15);
      addFloatingText(p.x, p.y - 36, '★ JACKPOT +15% HULL/FUEL!', '#fde047', 11);
    }
    const _crChance = isBig
      ? (_isL1Arcade ? 0.55 : 0.62) * _ptKill.dropRateMult
      : (_isL1SwarmFodder
          ? 0.038 * scan * Math.sqrt(lm)
          : (_isL1Elite
              ? (0.28 + _l1EliteTier * 0.08) * _ptKill.dropRateMult
              : 0.17 * scan * Math.sqrt(lm)));
    const _crBase = isBig ? (_isL1Arcade ? 32 : 24) : (_isL1SwarmFodder ? 16 : (_isL1Elite ? (24 + _l1EliteTier * 6) : 10));
    if (!(state.storyMode && state.storyMode.active) && Math.random() < Math.min(0.95, _crChance)) {
      state.pickups.push({ kind: 'credit', x: e.x + (Math.random() * 24 - 12), y: e.y - 8, plane: e.plane, val: Math.round(_crBase * lm * jackMult), r: _isL1Arcade ? 8.5 : 8, life: 25 });
    }
    const _intelChance = e.type === 'boss'
      ? 1.0
      : (isBig
          ? (_isL1Arcade ? 0.25 : 0.30) * _ptKill.dropRateMult
          : (_isL1SwarmFodder
              ? 0.008 * scan * lm
              : (_isL1Elite
                  ? (0.10 + _l1EliteTier * 0.06) * _ptKill.dropRateMult
                  : 0.035 * scan * lm)));
    if (!(state.storyMode && state.storyMode.active) && Math.random() < Math.min(0.95, _intelChance)) {
      state.pickups.push({ kind: 'intel', x: e.x - 14, y: e.y + 8, plane: e.plane, val: jackMult, r: 9, life: 25 });
    }
    const _partChance = e.type === 'boss'
      ? 1.0
      : ((e.type === 'ace' || e.type === 'berkut' || e.type === 'blackjack')
          ? 0.24 * _ptKill.dropRateMult
          : (_isL1SwarmFodder
              ? 0.006 * scan * lm
              : (_isL1Elite
                  ? (0.09 + _l1EliteTier * 0.06) * _ptKill.dropRateMult
                  : 0.024 * scan * lm)));
    if (!(state.storyMode && state.storyMode.active) && Math.random() < Math.min(0.95, _partChance)) {
      state.pickups.push({ kind: 'part', x: e.x + 14, y: e.y + 8, plane: e.plane, val: (e.type === 'boss' ? 2 : 1) * jackMult, r: 9, life: 25 });
    }
    const _emblemChance = _isL1SwarmFodder
      ? (e.emblemDrop * 0.32)
      : (_isL1Elite ? (e.emblemDrop * 0.90) : e.emblemDrop);
    if (Math.random() < _emblemChance) {
      state.pickups.push({ kind: 'emblem', x: e.x, y: e.y - 14, plane: e.plane, val: e.type === 'boss' ? 45 : (_isL1Arcade ? 28 : 22), r: 11, life: 25 });
    }

    // ★ TOP GUN MULTI-KILL SPLASH CHAIN REWARD SYSTEM!
    if (state.multiKill && !(state.storyMode && state.storyMode.active)) {
      const mk = state.multiKill;
      mk.count = (mk.timer > 0 ? mk.count : 0) + 1;
      mk.maxTimer = (isBig || e.type === 'boss') ? 4.8 : 4.2;
      mk.timer = mk.maxTimer;
      if (mk.count > (state.bestMultiKill || 0)) state.bestMultiKill = mk.count;
      let tier = null;
      if (mk.count >= 10) tier = { label: 'TOP GUN FURBALL!', color: '#f43f5e', mult: 2.50, cr: 85, ab: 25, chg: 20, hp: 0, ring: '#f43f5e', milestone: (mk.count === 10 || mk.count % 5 === 0) };
      else if (mk.count >= 7) tier = { label: 'GUNS! GUNS! GUNS!', color: '#f97316', mult: 2.00, cr: 50, ab: 20, chg: 15, hp: 0, ring: '#fb923c', milestone: (mk.count === 7) };
      else if (mk.count >= 5) tier = { label: 'ACE IN A DAY!', color: '#fde047', mult: 1.75, cr: 30, ab: 15, chg: 8, hp: 10, ring: '#fde047', milestone: (mk.count === 5) };
      else if (mk.count >= 4) tier = { label: 'FOUR-SHIP SWEEP!', color: '#38bdf8', mult: 1.50, cr: 18, ab: 8, chg: 0, hp: 0, ring: '#38bdf8', milestone: (mk.count === 4) };
      else if (mk.count >= 3) tier = { label: 'HAT TRICK!', color: '#4ade80', mult: 1.30, cr: 10, ab: 0, chg: 0, hp: 0, ring: '#4ade80', milestone: (mk.count === 3) };
      else if (mk.count >= 2) tier = { label: 'DOUBLE SPLASH!', color: '#bae6fd', mult: 1.15, cr: 4, ab: 0, chg: 0, hp: 0, ring: null, milestone: (mk.count === 2) };
      if (tier) {
        mk.tierLabel = tier.label;
        mk.tierColor = tier.color;
        mk.mult = tier.mult;
        const bonusPts = Math.round((e.score || 60) * (tier.mult - 1));
        const bonusXp = Math.max(1, Math.round((e.xp || 6) * (tier.mult - 1)));
        state.score += bonusPts;
        gainXP(bonusXp);
        if (tier.milestone) {
          mk.flash = 1.0;
          state.cargo.credits += tier.cr;
          if (tier.ab > 0) p.abFuel = Math.min(100, p.abFuel + tier.ab);
          if (tier.hp > 0) p.hp = Math.min(p.maxHp, p.hp + tier.hp);
          if (tier.chg > 0 && !p.superActive) p.burnCharge = Math.min(100, p.burnCharge + tier.chg);
          if (tier.ring) spawnRing(p.x, p.y, tier.ring, 14, 115, p.plane);
          if (mk.count >= 3) AudioFX.coinLoot(mk.count >= 5);
          addFloatingText(e.x, e.y - 34, `${mk.count}× ${tier.label} +${tier.cr} CR`, tier.color, mk.count >= 5 ? 13 : 11);
        }
      }
    }

    triggerRelicOnKill(e);
    if (!p.superActive) {
      const prevSt = p.aceStreak;
      p.aceStreak += (_ptKill.streakPerKill || 1);
      const chargeBoost = (1 + p.weapons.afterburner * 0.3 + profile.upgrades.engines * 0.15) * _ptKill.superChargeMult * (hasRelicOpt('overcharge_super') ? 1.65 : 1.0) * (hasRelicOpt('cooldown_warp') ? 1.65 : 1.0);
      p.burnCharge = Math.min(100, p.burnCharge + (isBig ? 5.5 : 1.9) * chargeBoost);
      const poppedStreak = sessionUnlocks.superState && prevSt < 10 && p.aceStreak >= 10 && !p.superArmed;
      if (sessionUnlocks.superState && prevSt < 10 && !p.superArmed) {
        AudioFX.streakStep(Math.min(10, p.aceStreak), 10);
      }
      if (prevSt < 10 && p.aceStreak >= 10 && !p.superArmed) addFloatingText(p.x, p.y - 30, '10× ACE STREAK!', '#4ade80', 11);
      checkSuperArmed(poppedStreak);
    }
  }

  function damagePlayer(amount) {
    const state = getState();
    const profile = getProfile();
    const sessionUnlocks = getSessionUnlocks();
    const p = state.player;
    const _dfGod = getDevFlags();
    if (_dfGod && _dfGod.godMode) return;
    if (p.invuln > 0 || p.superActive) return;
    const _acArm = getSelectedAircraftCfg();
    const _ptDef = getPilotTalentBonuses();
    const _effEvade = Math.min(0.65, (_ptDef.evasionChance || 0) + (hasRelicOpt('phase_dodge') ? 0.24 : 0));
    if (_effEvade > 0 && Math.random() < _effEvade) {
      p.invuln = 0.45;
      AudioFX.dodgeBonus();
      spawnRing(p.x, p.y, '#38bdf8', 10, 62, p.plane);
      addFloatingText(p.x, p.y - 28, 'EVADED!', '#38bdf8', 12);
      if (hasRelicOpt('phase_dodge') && state.relicFx) {
        state.relicFx.evadeSpeedTimer = 1.5;
        for (let di = 0; di < 3; di++) fireRelicHomingBolt(p.x, p.y, p.plane, 52, '#c084fc', 600, 0);
      }
      return;
    }
    if (hasRelicOpt('wing_cushions') && state.relicFx && state.relicFx.hoverShield > 0) {
      const absorb = Math.min(state.relicFx.hoverShield, amount);
      state.relicFx.hoverShield -= absorb;
      state.relicFx.hoverShieldCd = 0;
      p.invuln = 0.45;
      spawnRing(p.x, p.y, '#22d3ee', 12, 72, p.plane);
      addFloatingText(p.x, p.y - 28, `SHIELD -${Math.round(absorb)}`, '#22d3ee', 11);
      return;
    }
    const _cmArm = (p.cardMods && p.cardMods.armorMitBonus) || 0;
    const totalMit = Math.max(-0.55, Math.min(0.78, (_acArm.armorMitigation || 0) + (_ptDef.armorMitigation || 0) + _cmArm + (hasRelicOpt('tidal_wave') && p.plane === 0 ? 0.25 : 0)));
    const mitigated = Math.max(1, Math.round(amount * (1 - totalMit)));
    p.hp = Math.max(0, p.hp - mitigated);
    p.lastHitTime = state.time || 0;
    if (typeof onDamageFlash === 'function') {
      onDamageFlash(Math.min(1.0, 0.55 + mitigated / Math.max(24, p.maxHp * 0.42)));
    }
    p.invuln = 0.8 + (_ptDef.invulnBonus || 0);
    if (_ptDef.hitDrainsSuper > 0 && !p.superArmed) {
      p.burnCharge = Math.max(0, p.burnCharge - _ptDef.hitDrainsSuper);
    }
    if (!p.superArmed && p.aceStreak > 0) {
      if (_ptDef.smallHitStreakImmune && mitigated < 15) {
        addFloatingText(p.x, p.y - 42, 'ARMOR HELD!', '#4ade80', 10);
      } else if (_ptDef.streakShieldCd > 0 && (p.streakShieldCd || 0) <= 0) {
        p.streakShieldCd = _ptDef.streakShieldCd;
        addFloatingText(p.x, p.y - 42, 'STREAK HELD!', '#38bdf8', 10);
      } else {
        p.aceStreak = 0;
        if (sessionUnlocks.superState) addFloatingText(p.x, p.y - 42, 'STREAK BROKEN', '#fb7185', 10);
      }
    }
    state.screenShake = 11; AudioFX.playerHit();
    spawnExplosion(p.x, p.y, p.plane, '#ef4444', 14, false);
    addFloatingText(p.x, p.y - 24, `-${mitigated}`, '#fb7185', 11);
    if (hasRelicOpt('thorn_nova') && p.hp > 0) {
      spawnRing(p.x, p.y, '#f43f5e', 20, 280, p.plane);
      for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
        if (Math.hypot(state.enemyBullets[bi].x - p.x, state.enemyBullets[bi].y - p.y) <= 280) swapRemove(state.enemyBullets, bi);
      }
      for (const en of state.enemies) {
        if (en.hp > 0 && Math.hypot(en.x - p.x, en.y - p.y) <= 280) damageEnemy(en, 220, true, 'relic');
      }
      addFloatingText(p.x, p.y - 44, 'THERMAL NOVA!', '#f43f5e', 12);
    }
    if (p.hp <= 0 && hasRelicOpt('phoenix_aegis') && state.relicFx && state.relicFx.aegisCd <= 0) {
      state.relicFx.aegisCd = 45.0;
      p.hp = Math.round(p.maxHp * 0.55);
      p.invuln = 3.0;
      state.enemyBullets.length = 0;
      spawnRing(p.x, p.y, '#fbbf24', 26, 360, p.plane);
      addFloatingText(p.x, p.y - 46, '★ RE-ENTRY SECOND WIND! ★', '#fde047', 14);
      showBanner('★ BURAN RE-ENTRY AEGIS ACTIVATED — 55% HULL RESTORED! ★', 'border-amber-300 text-amber-200');
      return;
    }
    if (_ptDef.retaliateRank > 0 && p.hp > 0) {
      const retDmg = 90 * _ptDef.retaliateRank;
      p.retaliateTimer = 4.0;
      spawnRing(p.x, p.y, '#34d399', 18, 220, p.plane);
      for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
        const eb = state.enemyBullets[bi];
        const dx = eb.x - p.x, dy = eb.y - p.y;
        if (dx * dx + dy * dy <= 220 * 220) swapRemove(state.enemyBullets, bi);
      }
      for (const en of state.enemies) {
        if (en.hp > 0) {
          const dx = en.x - p.x, dy = en.y - p.y;
          if (dx * dx + dy * dy <= 220 * 220) damageEnemy(en, retDmg, true, 'missile');
        }
      }
      addFloatingText(p.x, p.y - 46, '★ FLAK RETALIATION (+25% DMG)!', '#34d399', 11);
    }
    if (p.hp > 0 && !profile.damageBriefed) {
      profile.damageBriefed = true;
      saveProfile();
      queueInstructorNote(
        'hollywood',
        'UHF 255.4 • LCDR "JESTER" — DAMAGE CONTROL',
        `"Taking fire! Watch your HULL BAR—your jet will visibly spark, trail smoke, and burn as airframe integrity drops. Grab Airframe repair cards on level-up or swing back to base to patch up before you go down!"`,
        '★ HULL INTEGRITY & BATTLE DAMAGE SYSTEM ★',
        true
      );
    }
    if (p.hp <= 0) {
      if (_ptDef.cheatDeath && !p.cheatDeathUsed) {
        p.cheatDeathUsed = true;
        p.hp = Math.max(20, Math.round(p.maxHp * 0.45));
        p.invuln = 3.0;
        state.enemyBullets.length = 0;
        spawnRing(p.x, p.y, '#34d399', 26, 320, p.plane);
        AudioFX.superIgnite();
        addFloatingText(p.x, p.y - 48, '★ EMERGENCY BULKHEADS! ★', '#4ade80', 14);
        showBanner('★ EMERGENCY BULKHEADS — UNKILLABLE IRON HAND HOLDS (45% HULL)! ★', 'border-emerald-400 text-emerald-200');
        return;
      }
      startCsarRescue();
    }
  }

  function gainXP(amount) {
    const state = getState();
    const p = state.player;
    const _ptXp = getPilotTalentBonuses();
    const _dfXp = getDevFlags();
    const _cardXpMult = 1 + ((p.cardMods && p.cardMods.xpBonus) || 0);
    p.xp += Math.round(amount * _ptXp.xpGainMult * _cardXpMult * (_dfXp && _dfXp.xp10x ? 10 : 1)); state.xpCombo++; state.xpComboTimer = 0.8;
    AudioFX.pickup(state.xpCombo);
    let _pGuard = 0;
    while (p.xpNext > 0 && p.xp >= p.xpNext && _pGuard++ < 50) {
      p.xp -= p.xpNext; p.level++;
      p.xpNext = Math.round(58 * Math.pow(1.45, p.level - 1));
      if (!(state && state.storyMode && state.storyMode.active)) state.pendingLevelUps++;
      if (_ptXp.lvlUpOvercharge) {
        p.lvlOverchargeTimer = 5.0;
        addFloatingText(p.x, p.y - 52, '★ GOLDEN OVERCHARGE (5s)!', '#fde047', 12);
      }
      if (state.levelUpDelay <= 0) {
        state.levelUpDelay = 0.55;
        p.invuln = Math.max(p.invuln, 0.9);
        AudioFX.levelUp();
        spawnRing(p.x, p.y, '#fde047', 16, 120, p.plane);
        addFloatingText(p.x, p.y - 38, '★ LEVEL UP! GET READY...', '#fde047', 13);
        showBanner('★ LEVEL UP — PREPARING ORDNANCE CARDS...', 'border-amber-400 text-amber-200');
      }
    }
  }

  function syncUpgradeRerollButton() {
    const state = getState();
    const btn = document.getElementById('rerollUpgradeBtn');
    if (!btn || !state || !state.player) return;
    const st = getCardRerollStatus(state.player, state.cargo ? state.cargo.credits : 0);
    if (st.freeLeft > 0) {
      btn.textContent = `↻ RE-ROLL [R] • ${st.freeLeft} FREE`;
      btn.disabled = false;
      btn.classList.remove('opacity-45', 'cursor-not-allowed');
    } else if (st.canReroll) {
      btn.textContent = `↻ RE-ROLL [R] • ${st.nextCost} CR (HAVE ${state.cargo.credits || 0})`;
      btn.disabled = false;
      btn.classList.remove('opacity-45', 'cursor-not-allowed');
    } else {
      btn.textContent = `↻ RE-ROLL [R] • NEED ${st.nextCost} CR`;
      btn.disabled = true;
      btn.classList.add('opacity-45', 'cursor-not-allowed');
    }
  }

  function triggerUpgradeReroll() {
    const state = getState();
    if (!state || state.mode !== 'upgrade' || !state.player) return false;
    if (!consumeCardReroll(state.player, state.cargo)) {
      AudioFX.click();
      syncUpgradeRerollButton();
      return false;
    }
    openUpgradeModal(true);
    return true;
  }

  function openUpgradeModal(isReroll = false, forcedGrailId = null) {
    const state = getState();
    const sessionUnlocks = getSessionUnlocks();
    state.mode = 'upgrade';
    const p = state.player;
    const ac = getSelectedAircraftCfg();
    const upTitle = document.getElementById('upgradeModalTitle');
    const upBadge = document.getElementById('upgradeModalBadge');
    if (upTitle) upTitle.textContent = `ARM ${ac.name} LOADOUT`;
    const ars = ac.arsenal || {};
    const sysSkin = getAircraftSystemSkin(ac.id).inflight || {};
    const missilesFitted = hasFittedMissileTree(ac.id);
    const mappedPool = UPGRADE_POOL.map(u => {
      const custom = ars[u.id];
      if (u.id === 'vulcan' && custom) {
        return { ...u, name: custom.name, icon: custom.icon, tag: 'GUNS ZONE', desc: custom.desc };
      }
      if ((u.id === 'sidewinder' || u.id === 'sparrow' || u.id === 'phoenix') && custom) {
        return { ...u, name: custom.name, icon: custom.icon, tag: 'MUNITIONS', desc: custom.desc };
      }
      const sk = sysSkin[u.id];
      if (sk) {
        return { ...u, name: sk.name, tag: sk.tag || u.tag, desc: sk.desc };
      }
      if (u.id === 'afterburner') {
        return { ...u, name: `${ac.short} ${ac.superName.replace('★ ', '')} Core`, tag: 'FLIGHT', desc: (lvl) => `Lvl ${lvl+1}: +30% faster charge & +2.2s longer ${ac.superName}.` };
      }
      if (u.id === 'hull') {
        return { ...u, name: `${ac.short} Airframe`, tag: 'REPAIR', desc: () => `Repairs +35 ${ac.short} Hull immediately and boosts Max Hull by +20.` };
      }
      return u;
    });
    const coreCandidates = mappedPool.filter(u => {
      // Keep Wingmen & Munition pylons gated behind fitting the Munitions Tree at base
      if (!missilesFitted) {
        if (u.id !== 'vulcan' && u.id !== 'hull' && u.id !== 'flares' && u.id !== 'sweep') return false;
      }
      const _tOwned = getAircraftTreeOwned(ac.id);
      if (u.id === 'sidewinder' && !(_tOwned.m1_sidewinder || _tOwned.h_m1_aim9x || _tOwned.a_m1_zuni || _tOwned.f_m1_aim9x || _tOwned.r_m1_aim9x || _tOwned.s_m1_foo)) return false;
      if (u.id === 'sparrow' && !(_tOwned.m1_sparrow || _tOwned.h_m1_amraam || _tOwned.a_m1_maverick || _tOwned.f_m1_aim120d || _tOwned.r_m1_aim260 || _tOwned.s_m1_tachyon)) return false;
      if (u.id === 'phoenix' && !(_tOwned.m3_phoenix || _tOwned.h_m3_harm || _tOwned.a_m3_harpoon || _tOwned.f_m3_jsm || _tOwned.r_m3_jatm_heavy || _tOwned.s_m3_novabomb)) return false;
      if (u.id === 'sparrow' && !sessionUnlocks.altitude) return false;
      if (u.id === 'afterburner' && !sessionUnlocks.superState) return false;
      return u.id === 'hull' || (p.weapons[u.id] || 0) < u.maxLvl;
    });

    const threatLvl = getEffectiveThreatInfo(Math.hypot(p.x, p.y) / 140).lvl;
    const hand = dealInflightCardHand({
      coreCandidates,
      player: p,
      missilesFitted,
      aceStreak: p.aceStreak || 0,
      threatLvl,
      prevCardIds: isReroll ? (state.lastUpgradeCardIds || []) : []
    });

    if (forcedGrailId) {
      const fg = GRAIL_CAPSTONES.find((g) => g.id === forcedGrailId);
      if (fg) {
        hand[0] = {
          id: fg.id,
          kind: 'grail',
          isGrail: true,
          grail: fg,
          rarity: CARD_RARITIES.topgun,
          rarityLabel: '★ GRAIL',
          name: fg.name,
          icon: fg.icon,
          tag: fg.category,
          desc: fg.desc,
          chips: fg.chips,
          ctaText: 'CLAIM GRAIL CAPSTONE ▶'
        };
      }
    }

    state.activeUpgradeHand = hand;
    state.lastUpgradeCardIds = hand.map((c) => c.id);

    const hasGrail = hand.some((c) => c.isGrail);
    if (hasGrail) AudioFX.grailPull();
    else if (isReroll) AudioFX.cardReroll();
    else AudioFX.levelUp();

    if (upBadge) {
      upBadge.textContent = hasGrail
        ? '★ LEGENDARY GRAIL CAPSTONE DETECTED • CHOOSE CAREFULLY ★'
        : `U.S. NAVY PROMOTION • LEVEL ${p.level} ORDNANCE DRAW`;
      upBadge.style.borderColor = hasGrail ? 'rgba(250, 204, 21, 0.9)' : '';
      upBadge.style.color = hasGrail ? '#fef08a' : '';
    }

    upgradeCards.className = hand.length <= 2
      ? 'grid grid-cols-1 sm:grid-cols-2 max-w-lg mx-auto gap-3'
      : 'grid grid-cols-1 sm:grid-cols-3 gap-3';
    upgradeCards.innerHTML = '';

    hand.forEach((cardData, idx) => {
      const rar = cardData.rarity || CARD_RARITIES.standard;
      const rarCls = cardData.isGrail ? 'card-rarity-grail' : `card-rarity-${rar.id}`;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `mfd-card ${rarCls} w-full text-left rounded-xl p-4 transition flex flex-col justify-between gap-3 cursor-pointer select-none`;
      const chipsHtml = (cardData.chips || []).map((ch) => (
        `<span class="card-stat-chip font-arcade" style="border-color:${rar.border};color:${rar.color}">${ch}</span>`
      )).join('');
      card.innerHTML = `
        <div class="pointer-events-none flex flex-col gap-2">
          <div class="flex items-center justify-between gap-1.5">
            <span class="font-arcade text-[8.5px] font-black px-2 py-0.5 rounded tracking-wider whitespace-nowrap" style="background:${rar.badgeBg};border:1px solid ${rar.border};color:${rar.color}">[${idx + 1}] ${cardData.rarityLabel}</span>
            <span class="font-arcade text-[8px] font-bold px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-600/70 text-slate-300 tracking-wider whitespace-nowrap">${cardData.tag}</span>
          </div>
          <div class="flex items-center gap-2.5 mt-0.5">
            <span class="mfd-icon-badge shrink-0" style="border-color:${rar.border} !important;box-shadow:inset 0 0 12px ${rar.glow} !important">${getUiIcon(cardData.icon)}</span>
            <div class="font-arcade text-[13px] font-black tracking-wide leading-tight" style="color:${cardData.isGrail || rar.id === 'topgun' ? '#fef08a' : '#ffffff'}">${cardData.name}</div>
          </div>
          <p class="text-[11.5px] text-slate-200/95 leading-relaxed">${cardData.desc}</p>
          <div class="flex flex-wrap gap-1 pt-0.5">${chipsHtml}</div>
        </div>
        <div class="pointer-events-none font-arcade text-[10px] font-black pt-2.5 border-t border-slate-700/70 tracking-wider" style="color:${rar.ctaColor}">
          ${cardData.ctaText}
        </div>
      `;
      card.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyUpgrade(idx); });
      card.addEventListener('click', (ev) => { if (ev.detail === 0) applyUpgrade(idx); });
      upgradeCards.appendChild(card);
    });

    syncUpgradeRerollButton();
    manualAim.clearTriggers();
    canvas.classList.remove('manual-aim-cursor');
    upgradeOverlay.classList.remove('hidden'); upgradeOverlay.classList.add('flex');
  }

  function applyUpgrade(cardOrIdx) {
    const state = getState();
    const p = state.player;
    const card = typeof cardOrIdx === 'number'
      ? (state.activeUpgradeHand && state.activeUpgradeHand[cardOrIdx])
      : (typeof cardOrIdx === 'string'
          ? ((state.activeUpgradeHand || []).find((c) => c.id === cardOrIdx) || { id: cardOrIdx, kind: cardOrIdx === 'hull' ? 'hull_repair' : 'core', rarity: CARD_RARITIES.standard })
          : cardOrIdx);
    const res = applyInflightCardChoice(p, card);
    state.activeUpgradeHand = [];
    upgradeOverlay.classList.add('hidden'); upgradeOverlay.classList.remove('flex');
    p.invuln = Math.max(p.invuln, 0.95); // Brief resume grace while keeping held keys active!
    resetLoopClock();
    state.mode = 'playing'; updateWeaponsHud();
    if (res && res.isGrail) {
      AudioFX.grailPull();
      spawnRing(p.x, p.y, '#fde047', 16, 175, p.plane);
      addFloatingText(p.x, p.y - 38, `★ ${res.capstoneName} ARMED! ★`, '#fde047', 14);
      showBanner(`★ GRAIL CAPSTONE CLAIMED: ${res.capstoneName}! ★`, 'border-amber-300 text-amber-200');
    } else {
      const rarCol = (card && card.rarity && card.rarity.color) || '#fde047';
      const lbl = card && card.rarity && card.rarity.id !== 'standard'
        ? `${card.rarity.label}: ${card.name.toUpperCase()}!`
        : 'ORDNANCE ARMED!';
      addFloatingText(p.x, p.y - 30, lbl, rarCol, 12);
    }
    if (state.pendingLevelUps > 0) state.levelUpDelay = 0.45;
  }

  function openRelicChoiceModal(relicId) {
    const state = getState();
    const rel = BOSS_RELICS[relicId];
    if (!rel || !rel.options || !rel.options.length) return;
    const overlay = document.getElementById('relicChoiceOverlay');
    const cards = document.getElementById('relicChoiceCards');
    const titleEl = document.getElementById('relicChoiceTitle');
    const subEl = document.getElementById('relicChoiceSub');
    const badgeEl = document.getElementById('relicChoiceBadge');
    if (!overlay || !cards) {
      applyRelicChoice(relicId, rel.options[0].key);
      return;
    }
    state.activeRelicChoiceId = relicId;
    state.mode = 'relic_choice';
    manualAim.clearTriggers();
    canvas.classList.remove('manual-aim-cursor');
    if (badgeEl) {
      badgeEl.textContent = `★ CLASSIFIED BOSS RELIC • +${rel.bonusCr || 0} CR • +${rel.bonusParts || 0} PARTS ★`;
      badgeEl.style.borderColor = rel.color || '#fbbf24';
      badgeEl.style.color = rel.color || '#fde047';
    }
    if (titleEl) titleEl.textContent = rel.name;
    if (subEl) subEl.textContent = `Select 1 of 3 experimental weaponization modes for this sortie (${getActiveGlyphs().menuNavHint}).`;
    cards.innerHTML = '';
    rel.options.forEach((opt, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'mfd-card w-full text-left rounded-xl p-4 transition flex flex-col justify-between gap-3 cursor-pointer select-none';
      card.style.borderColor = opt.color || rel.color || '#fbbf24';
      const optColor = opt.color || rel.color || '#fbbf24';
      const optIcon = getRelicIconSvg(opt.key, 'w-5 h-5');
      card.innerHTML = `
        <div class="pointer-events-none">
          <div class="flex items-center justify-between gap-2 mb-2.5">
            <span class="font-arcade text-[10px] font-black px-2 py-0.5 rounded bg-slate-900/90 border text-white" style="border-color:${optColor};color:${optColor}">MODE ${idx + 1}</span>
            <span class="font-arcade text-[9px] font-bold px-2 py-0.5 rounded border tracking-wider" style="border-color:${optColor};color:${optColor};background:rgba(15,23,42,0.85)">${opt.tag}</span>
          </div>
          <div class="flex items-center gap-2.5 mb-2">
            <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border bg-slate-950/90 shadow-inner" style="border-color:${optColor};color:${optColor};box-shadow:0 0 12px ${optColor}33">${optIcon}</div>
            <div class="font-arcade text-sm font-black text-white tracking-wide leading-tight">${opt.name}</div>
          </div>
          <p class="text-xs text-slate-200 leading-relaxed">${opt.desc}</p>
        </div>
        <div class="pointer-events-none font-arcade text-[10px] font-bold pt-2 border-t border-slate-700/70 tracking-wider" style="color:${optColor}">
          [${idx + 1}] CALIBRATE ${opt.short} ▶
        </div>
      `;
      card.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyRelicChoice(relicId, opt.key); });
      card.addEventListener('click', (ev) => { if (ev.detail === 0) applyRelicChoice(relicId, opt.key); });
      cards.appendChild(card);
    });
    overlay.classList.remove('hidden');
    overlay.classList.add('flex');
  }

  function applyRelicChoice(relicId, optKey) {
    const state = getState();
    const rel = BOSS_RELICS[relicId];
    if (!rel) return;
    const opt = getRelicOptCfg(relicId, optKey) || rel.options[0];
    if (!state.relics) state.relics = {};
    if (!state.relicOptSet) state.relicOptSet = {};
    if (!state.relicFx) state.relicFx = createRelicFxState();
    state.relics[relicId] = opt.key;
    state.relicOptSet[opt.key] = true;
    state.activeRelicChoiceId = null;

    const p = state.player;
    const rfx = state.relicFx;
    // Instant calibration effects
    if (opt.key === 'thorn_nova') { p.maxHp += 35; p.hp = Math.min(p.maxHp, p.hp + 35); }
    else if (opt.key === 'ramming_prow') { p.maxHp += 65; p.hp = Math.min(p.maxHp, p.hp + 65); }
    else if (opt.key === 'wing_cushions') { rfx.hoverShieldMax = 60; rfx.hoverShield = 60; rfx.hoverShieldCd = 0; }
    else if (opt.key === 'subspace_dome') { p.maxHp += 60; p.hp = Math.min(p.maxHp, p.hp + 60); }
    else if (opt.key === 'ascendant_protocol') { p.weapons.wingman = (p.weapons.wingman || 0) + 1; updateWeaponsHud(); }

    const overlay = document.getElementById('relicChoiceOverlay');
    if (overlay) { overlay.classList.add('hidden'); overlay.classList.remove('flex'); }
    updateRelicsHudStrip();
    spawnRing(p.x, p.y, opt.color || '#fde047', 18, 195, p.plane);
    if (AudioFX.superIgnite) AudioFX.superIgnite();
    addFloatingText(p.x, p.y - 40, `★ ${opt.name} ONLINE! ★`, opt.color || '#fde047', 13);
    showBanner(`★ ${rel.short} CALIBRATED → ${opt.name}: ${opt.desc} ★`, 'border-amber-300 text-amber-200');
    p.invuln = Math.max(p.invuln, 0.95);
    resetLoopClock();
    if (state.pendingRelics && state.pendingRelics.length > 0) {
      const nextId = state.pendingRelics.shift();
      openRelicChoiceModal(nextId);
      return;
    }
    state.mode = 'playing';
    if (state.pendingLevelUps > 0) state.levelUpDelay = 0.45;
  }

  function startCsarRescue(reason = 'hull') {
    const state = getState();
    const { W, H } = getViewportSize();
    state.mode = 'csar';
    const p = state.player;
    p.plane = 0; // Ditching on surface!
    p.abActive = false;
    if (reason === 'bingo') {
      const onWater = isOceanAt(p.x, p.y);
      spawnExplosion(p.x, p.y, 0, onWater ? '#7dd3fc' : '#d6d3d1', 34, true);
      spawnRing(p.x, p.y, onWater ? '#e0f2fe' : '#fbbf24', 14, 130, 0);
      AudioFX.explode(true);
      addFloatingText(p.x, p.y - 34, 'BINGO FUEL — DITCHED!', '#fb7185', 14);
      showBanner('⚠ BINGO FUEL! DITCHED — EJECT! SH-3 SEA KING INBOUND! ⚠', 'border-rose-500 text-rose-200');
    } else {
      spawnExplosion(p.x, p.y, p.plane, '#f97316', 36, true);
      AudioFX.explode(true);
      showBanner('EJECT! EJECT! — SH-3 SEA KING CSAR DISPATCHED!', 'border-amber-400 text-amber-300');
    }

    const entryAng = Math.random() * Math.PI * 2;
    const entryDist = Math.max(W, H) * 0.65;
    state.csar = {
      phase: 'eject', timer: 0, rotorTimer: 0,
      pilots: [
        { x: p.x - 16, y: p.y - 8, vx: -18, vy: -12, rescued: false },
        { x: p.x + 16, y: p.y + 6, vx: 18,  vy: 8,   rescued: false }
      ],
      heli: {
        x: p.x + Math.cos(entryAng) * entryDist,
        y: p.y + Math.sin(entryAng) * entryDist,
        heading: entryAng + Math.PI, rotorAngle: 0
      }
    };
  }

  function triggerGameOver() {
    const state = getState();
    const profile = getProfile();
    const sessionUnlocks = getSessionUnlocks();
    if (state && state.storyMode && state.storyMode.active) {
      failStoryMission();
      return;
    }
    state.mode = 'gameover';
    // Roguelike Death Reset: Keep Pilot Progression (Career LVL/XP, Pilot Talents, Theater/Aircraft/Pilot unlocks)
    // and Banked Vault Currency (Credits/Intel/Parts) SAFE — reset airframe upgrades, weapon trees & sortie unlocks to fresh start!
    profile.missionSave = null;
    profile.carriedWeapons = null;
    profile.carriedLevel = 1;
    profile.missilesTreeUnlocked = false;
    profile.freeMissilePick = false;
    profile.freeMissilePickByAc = {};
    profile.aircraftTrees = { f14: { g1_rotary: true } };
    profile.upgrades = { engines: 0, vulcanCore: 0, titanium: 0, startSidewinder: 0, startFlares: 0, salvageRig: 0 };
    if (typeof invalidateAircraftBonusCache === 'function') invalidateAircraftBonusCache();
    const _dfDeath = getDevFlags();
    const _keepSys = !!(_dfDeath && _dfDeath.unlockAllSystems);
    sessionUnlocks.altitude = _keepSys;
    sessionUnlocks.missiles = _keepSys;
    sessionUnlocks.afterburner = _keepSys;
    sessionUnlocks.superState = _keepSys;
    sessionUnlocks.ballisticManeuver = _keepSys;
    sessionUnlocks.vertrep = _keepSys;
    sessionUnlocks.skyhook = _keepSys;
    resetSessionStats();
    if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();
    if (state.score > profile.highScore) profile.highScore = state.score;
    const _goCareer = flushPendingCareerXP(Math.round(state.maxDistNM * 2));
    saveProfile();
    const _lbRes = recordLeaderboardRun('EJECTED');
    const _goCBox = document.getElementById('goCareerBox');
    const _goCSum = document.getElementById('goCareerSummary');
    const _goCPts = document.getElementById('goCareerPtsBadge');
    if (_goCBox && _goCSum && _goCareer) {
      _goCBox.classList.remove('hidden');
      _goCSum.textContent = _goCareer.levelsGained > 0
        ? `${_goCareer.callsign} banked +${_goCareer.awarded} Career XP & promoted to LV.${_goCareer.newLevel}! Visit the Ready Room to spend Talent Points.`
        : `${_goCareer.callsign} banked +${_goCareer.awarded} Career XP (LV.${_goCareer.newLevel} • ${profile.xp}/${profile.xpNext} XP).`;
      if (_goCPts) {
        _goCPts.classList.toggle('hidden', _goCareer.availPts <= 0);
        _goCPts.textContent = `${_goCareer.availPts} ${_goCareer.availPts === 1 ? 'PT' : 'PTS'} READY`;
      }
    }
    const _goGb = document.getElementById('goGreenieBoard');
    if (_goGb) {
      _goGb.classList.remove('hidden');
      _goGb.innerHTML = renderGreenieBoardHTML(getSelectedPilotData(), true);
    }
    updateReadyRoomBadges();
    const _goRank = document.getElementById('goRankCallout');
    if (_goRank) {
      if (_lbRes && _lbRes.rank > 0 && _lbRes.rank <= 10) {
        _goRank.textContent = _lbRes.rank === 1
          ? '★ NEW #1 ALL-TIME TOPGUN RECORD! BEST OF THE BEST! ★'
          : `★ RANKED #${_lbRes.rank} ON THE ALL-TIME TOPGUN PLAQUE! ★`;
        _goRank.classList.remove('hidden');
      } else {
        _goRank.classList.add('hidden');
      }
    }
    refreshRecordLine();
    const c = state.cargo;
    const lostAny = c.credits > 0 || c.intel > 0 || c.parts > 0;
    document.getElementById('lostCargoNote').textContent = lostAny
      ? `Airframe refits & sortie unlocks reset; unbanked cargo lost (${c.credits} CR, ${c.intel} Intel, ${c.parts} Parts). Banked Vault (${profile.credits} CR) & Pilot Progression remain safe!`
      : `Airframe refits & sortie unlocks reset to fresh launch. Banked Vault (${profile.credits} CR) & Pilot Progression remain safe!`;

    document.getElementById('goScore').textContent = state.score.toLocaleString();
    document.getElementById('goMaxDist').textContent = state.maxDistNM.toFixed(1) + ' NM';
    document.getElementById('goKills').textContent = String(state.kills);
    document.getElementById('goSupers').textContent = String(state.superCount);
    gameOverOverlay.classList.remove('hidden'); gameOverOverlay.classList.add('flex');
  }

  return {
    damageEnemy,
    killEnemy,
    damagePlayer,
    gainXP,
    syncUpgradeRerollButton,
    triggerUpgradeReroll,
    openUpgradeModal,
    applyUpgrade,
    openRelicChoiceModal,
    applyRelicChoice,
    startCsarRescue,
    triggerGameOver
  };
}
