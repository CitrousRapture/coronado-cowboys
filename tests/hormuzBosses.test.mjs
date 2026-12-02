import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DEFAULT_HORMUZ_SEED,
  generateLinearCorridor,
  sampleCorridorAt
} from '../src/engine/corridorMapGen.js';
import {
  HORMUZ_BOSS_CONFIGS,
  initHormuzBossState,
  getAliveHormuzSubsystems,
  resolveHormuzBossHit,
  stepHormuzBossBehavior
} from '../src/engine/hormuzBossSystem.js';
import { STAGE_BOSSES_HORMUZ } from '../src/data/bosses.js';

function makeBoss(cor, kind, y) {
  const sp = sampleCorridorAt(cor, 0, y);
  const cfg = STAGE_BOSSES_HORMUZ[HORMUZ_BOSS_CONFIGS[kind].stageLvl];
  const boss = {
    id: 1,
    type: 'boss',
    bossKey: kind,
    bossStageLvl: HORMUZ_BOSS_CONFIGS[kind].stageLvl,
    bossCfg: cfg,
    x: sp.cx,
    y,
    plane: 0,
    hp: cfg.hp,
    maxHp: cfg.hp,
    r: cfg.r,
    hitFlash: 0,
    angle: -Math.PI * 0.5
  };
  initHormuzBossState(boss, kind, cor);
  return boss;
}

test('STAGE_BOSSES_HORMUZ defines all 4 unique solo canyon bosses with escalating HP and relics', () => {
  const keys = [1, 2, 3, 4].map((z) => STAGE_BOSSES_HORMUZ[z].key);
  assert.deepEqual(keys, ['hormuz_behemoth', 'hormuz_sahand', 'hormuz_silkworm', 'hormuz_leviathan']);
  assert.ok(STAGE_BOSSES_HORMUZ[1].hp < STAGE_BOSSES_HORMUZ[2].hp);
  assert.ok(STAGE_BOSSES_HORMUZ[2].hp < STAGE_BOSSES_HORMUZ[3].hp);
  assert.ok(STAGE_BOSSES_HORMUZ[3].hp < STAGE_BOSSES_HORMUZ[4].hp);
  for (let z = 1; z <= 4; z++) {
    assert.ok(STAGE_BOSSES_HORMUZ[z].relicId, `Zone ${z} boss drops a classified relic`);
  }
});

test('Zone 1 Gulf Behemoth paces ahead in the canyon, drops burning crude oil slicks on Hard Deck, and enrages at <50% HP', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const player = { x: 0, y: -5200, plane: 0, r: 20 };
  const boss = makeBoss(cor, 'hormuz_behemoth', -5500);
  const bullets = [];
  let escortSpawned = false;

  // Step 2 seconds to spawn oil slicks & fire volleys
  for (let i = 0; i < 40; i++) {
    stepHormuzBossBehavior(boss, {
      dt: 0.05,
      player,
      corridor: cor,
      enemies: [boss],
      enemyBullets: bullets,
      onSpawnEscort: () => { escortSpawned = true; }
    });
  }
  assert.ok(boss.hzSys.oilSlicks.length >= 1, 'Behemoth drops burning crude oil slicks in its wake');
  assert.ok(bullets.length >= 3, 'Behemoth fires radar CIWS flak spreads');

  // Flying into an oil slick at Hard Deck deals crude-fire hazard damage; Angels 20 flies cleanly over it!
  const slick = boss.hzSys.oilSlicks[0];
  const highRes = stepHormuzBossBehavior(boss, {
    dt: 0.05,
    player: { x: slick.x, y: slick.y, plane: 1, r: 20 },
    corridor: cor,
    enemies: [boss],
    enemyBullets: bullets
  });
  assert.equal(highRes.hazardHit, false, 'Angels 20 flies safely above burning crude slicks');

  boss.hzSys.hazardDamageCd = 0;
  const lowRes = stepHormuzBossBehavior(boss, {
    dt: 0.05,
    player: { x: slick.x, y: slick.y, plane: 0, r: 20 },
    corridor: cor,
    enemies: [boss],
    enemyBullets: bullets
  });
  assert.equal(lowRes.hazardHit, true, 'Hard Deck jet takes burning crude fire hazard damage inside slick');

  // Damaging past 50% triggers CRUDE INFERNO enrage
  const hitRes = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: boss.maxHp * 0.6, playerPlane: 0 });
  assert.equal(hitRes.triggeredEnrage, true);
  assert.equal(boss.hzSys.enraged, true);
});

test('Zone 2 Sahand Barricade shields its core until a pylon falls and projects Hard Deck cliff-to-cliff plasma tethers', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const boss = makeBoss(cor, 'hormuz_sahand', -16000);
  const core = boss.hzSys.subsystems.find((s) => s.id === 'core');
  const portPylon = boss.hzSys.subsystems.find((s) => s.id === 'port_pylon');

  // Core is armored while both pylons stand
  const armoredHit = resolveHormuzBossHit(boss, { hitX: core.wx, hitY: core.wy, dmg: 100, playerPlane: 1 });
  assert.equal(armoredHit.armored, true);
  assert.ok(armoredHit.appliedDmg < 50, 'core takes reduced damage while both tether pylons stand');

  // Knock out port pylon -> core armor drops!
  const breakPylon = resolveHormuzBossHit(boss, { hitX: portPylon.wx, hitY: portPylon.wy, dmg: portPylon.maxHp + 50, playerPlane: 1 });
  assert.equal(breakPylon.destroyedSubsystem?.id, 'port_pylon');

  const fullHit = resolveHormuzBossHit(boss, { hitX: core.wx, hitY: core.wy, dmg: 100, playerPlane: 1 });
  assert.equal(fullHit.armored, false);
  assert.equal(fullHit.appliedDmg, 100);

  // Starboard plasma tether hits a Hard Deck jet flying between starboard pylon and right canyon wall
  const stbdPylon = boss.hzSys.subsystems.find((s) => s.id === 'stbd_pylon');
  boss.hzSys.tetherActive = true;
  boss.hzSys.hazardDamageCd = 0;
  const tetherX = (stbdPylon.wx + boss.hzSys.rightWallX) * 0.5;
  const hzRes = stepHormuzBossBehavior(boss, {
    dt: 0.016,
    player: { x: tetherX, y: stbdPylon.wy, plane: 0, r: 20 },
    corridor: cor,
    enemies: [boss],
    enemyBullets: []
  });
  assert.equal(hzRes.hazardHit, true, 'starboard cliff plasma tether hits Hard Deck jets');
});

test('Zone 3 Silkworm Span bolts its West & East bogies directly onto the canyon cliff rims and gives rim/deck bonuses', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const boss = makeBoss(cor, 'hormuz_silkworm', -28000);
  const sp = sampleCorridorAt(cor, boss.x, boss.y);
  const west = boss.hzSys.subsystems.find((s) => s.id === 'west_bogie');
  const east = boss.hzSys.subsystems.find((s) => s.id === 'east_bogie');

  assert.ok(west.wx < sp.leftX, 'West cliff-rail bogie sits on top of the left canyon rim');
  assert.ok(east.wx > sp.rightX, 'East cliff-rail bogie sits on top of the right canyon rim');

  // Engaging cliff bogie from Angels 20 rim overhang earns 1.25x synergy damage!
  const rimHit = resolveHormuzBossHit(boss, { hitX: west.wx, hitY: west.wy, dmg: 100, playerPlane: 1 });
  assert.equal(rimHit.hitSubsystem?.id, 'west_bogie');
  assert.equal(rimHit.appliedDmg, 125, 'Angels 20 rim flanking earns 1.25x bonus on cliff-rail bogies');
});

test('Zone 4 Island Zero Leviathan anchors in the 360 Breakout Basin with 4 corner bastions and Phase 2 crude fire rings', () => {
  const cor = generateLinearCorridor(DEFAULT_HORMUZ_SEED);
  const boss = makeBoss(cor, 'hormuz_leviathan', cor.breakoutCenterY);
  boss.x = cor.breakoutCenterX;
  boss.y = cor.breakoutCenterY;

  assert.equal(getAliveHormuzSubsystems(boss).length, 4, 'Island Zero starts with 4 corner fortress bastions');

  // Center core is shielded while corner bastions remain alive
  const shielded = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: 100, playerPlane: 1 });
  assert.equal(shielded.armored, true);

  // Destroy all 4 bastions -> triggers GULF APOCALYPSE enrage & drops central core shield!
  for (const sub of boss.hzSys.subsystems) {
    resolveHormuzBossHit(boss, { hitX: sub.wx, hitY: sub.wy, dmg: sub.maxHp + 50, playerPlane: 1 });
  }
  assert.equal(getAliveHormuzSubsystems(boss).length, 0);
  assert.equal(boss.hzSys.enraged, true);

  const exposed = resolveHormuzBossHit(boss, { hitX: boss.x, hitY: boss.y, dmg: 100, playerPlane: 1 });
  assert.equal(exposed.armored, false);
  assert.equal(exposed.appliedDmg, 100);
});
