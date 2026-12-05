import test from 'node:test';
import assert from 'node:assert/strict';

import { createHangarAndCareerUI, USN_RIBBON_STYLES } from '../src/ui/hangarAndCareerUI.js';
import { createEnemySpawnAndBossSystem } from '../src/engine/enemySpawnAndBosses.js';
import { createArsenalSystem } from '../src/engine/arsenalSystem.js';
import { createDamageAndLootSystem } from '../src/engine/damageAndLootSystem.js';
import { createWorldRenderer } from '../src/vfx/worldRenderer.js';

test('Phase 2 extracted modules export clean Node-safe factories with full public API contracts', () => {
  assert.equal(typeof createHangarAndCareerUI, 'function');
  assert.equal(typeof createEnemySpawnAndBossSystem, 'function');
  assert.equal(typeof createArsenalSystem, 'function');
  assert.equal(typeof createDamageAndLootSystem, 'function');
  assert.equal(typeof createWorldRenderer, 'function');
  assert.ok(USN_RIBBON_STYLES && typeof USN_RIBBON_STYLES === 'object');

  const ui = createHangarAndCareerUI({});
  for (const fn of [
    'renderLeaderboardUI', 'openLeaderboard', 'closeLeaderboard', 'setLbActiveTab',
    'renderShadowboxUI', 'openShadowbox', 'closeShadowbox', 'bindShadowboxEvents',
    'renderPitstopRecs', 'openFlightDeckPitstop',
    'updateReadyRoomBadges', 'openReadyRoom', 'closeReadyRoomToTitle',
    'renderNavyRibbonBar', 'renderPilotRibbonRack', 'renderReadyRoomUI',
    'openHangar', 'renderWeaponTreesUI', 'renderHangarUI',
    'setActiveHangarTab', 'bindHangarTabEvents', 'renderHelmetPicker',
    'getSelectedCustomHelmet', 'renderPilotSelector', 'renderAircraftBayUI', 'renderMapSelector'
  ]) {
    assert.equal(typeof ui[fn], 'function', `hangarAndCareerUI missing ${fn}`);
  }

  const spawner = createEnemySpawnAndBossSystem({});
  for (const fn of [
    'spawnEnemy', 'spawnEnemyGroup', 'clearArenaForBoss', 'spawnBossBreakoffDebris',
    'setCinematicHudVisible', 'applyDamageToBearAt', 'startBossEnrageTransform',
    'startBearDeathCinematic', 'finishBearDeathCinematic',
    'applyDamageToSokolAt', 'startSokolDeathCinematic', 'finishSokolDeathCinematic',
    'triggerVlastitelGasMineHit', 'applyDamageToVlastitelAt',
    'startVlastitelDeathCinematic', 'finishVlastitelDeathCinematic',
    'triggerZubrSeaMineHit', 'applyDamageToZubrAt',
    'startZubrDeathCinematic', 'finishZubrDeathCinematic',
    'triggerEkranoplanCryoMineHit', 'applyDamageToEkranoplanAt',
    'startEkranoplanDeathCinematic', 'finishEkranoplanDeathCinematic',
    'applyDamageToZone4BossAt', 'startZone4DeathCinematic', 'finishZone4DeathCinematic',
    'spawnStageBoss', 'spawnSurfaceBoss'
  ]) {
    assert.equal(typeof spawner[fn], 'function', `enemySpawnAndBosses missing ${fn}`);
  }

  const arsenal = createArsenalSystem({});
  for (const fn of ['getCombatRadii', 'handleHormuzPropHitFx', 'findTarget', 'updateWeapons']) {
    assert.equal(typeof arsenal[fn], 'function', `arsenalSystem missing ${fn}`);
  }

  const dmg = createDamageAndLootSystem({});
  for (const fn of [
    'damageEnemy', 'killEnemy', 'damagePlayer', 'gainXP',
    'syncUpgradeRerollButton', 'triggerUpgradeReroll', 'openUpgradeModal', 'applyUpgrade',
    'openRelicChoiceModal', 'applyRelicChoice', 'startCsarRescue', 'triggerGameOver'
  ]) {
    assert.equal(typeof dmg[fn], 'function', `damageAndLootSystem missing ${fn}`);
  }

  const renderer = createWorldRenderer({});
  for (const fn of [
    'drawF14Tomcat', 'drawOrganicShipWake', 'drawMiG28', 'drawWorldOceanAndCarrier',
    'renderCombatPlaneWorld', 'drawPlayerFormationWorld', 'drawGlideslopeHudCue',
    'drawCarrierHomeBeacon', 'drawBossGuidanceArrow', 'drawTowerBuzzCutscene', 'render'
  ]) {
    assert.equal(typeof renderer[fn], 'function', `worldRenderer missing ${fn}`);
  }
});
