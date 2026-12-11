import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AREA51_WEAPON_ORDER,
  AREA51_WEAPONS,
  makeTeardropDiamondGeometry,
  createChinWeaponRig,
  createElectricitySystem
} from '../src/area51/area51WeaponRig.js';
import { createArea51AudioDsp } from '../src/area51/area51AudioDsp.js';

test('Area 51 chin weapon rig supports all 4 weapons and 0.28s randomized nano-chunk morph with lock callback', () => {
  assert.deepEqual(AREA51_WEAPON_ORDER, ['lance', 'arc', 'prism', 'orb']);
  for (const id of AREA51_WEAPON_ORDER) {
    assert.ok(AREA51_WEAPONS[id].cooldown > 0);
    assert.ok(AREA51_WEAPONS[id].dmg > 0);
  }

  const td = makeTeardropDiamondGeometry(8);
  assert.ok(td.attributes.position.count >= 18);
  assert.ok(td.index.count >= 32);

  const rig = createChinWeaponRig();
  assert.equal(rig.getActiveWeapon(), 'lance');
  assert.equal(rig.isMorphing(), false);

  let lockCount = 0;
  rig.startMorph('lance', 'prism', 0.28);
  assert.equal(rig.getActiveWeapon(), 'prism');
  assert.equal(rig.isMorphing(), true);

  // Mid-morph should still be morphing and not locked yet
  rig.update(0.12, 1.0, { onMorphLock: () => lockCount++ });
  assert.equal(rig.isMorphing(), true);
  assert.equal(lockCount, 0);

  // Past 84% triggers lock-in callback once, past 100% completes morph
  rig.update(0.13, 1.13, { onMorphLock: () => lockCount++ });
  assert.equal(lockCount, 1);
  rig.update(0.06, 1.19, { onMorphLock: () => lockCount++ });
  assert.equal(rig.isMorphing(), false);
  assert.equal(lockCount, 1);
});

test('Area 51 dual-layer electricity system populates plasma tendrils, forked lightning, skin-crawl, and wall fizzle cleanly', () => {
  const elec = createElectricitySystem(400);
  elec.beginFrame();
  elec.addPlasmaTendril([0, 0, 0], [0, 0, -6], 0.35, 1.2, 0.5, 8);
  elec.addCrispLightning([0, 0, 0], [0, 0, -6], 0.3, 2.4, 0.5, 7, true);
  elec.addEnemySkinCrawl([0, 0, -10], 2.2, 1.0, 5.1, 0.5);
  elec.addWallFizzle({ pos: [8, 0, -8], norm: [-1, 0, 0], age: 0.1, life: 0.5, seed: 3.3 }, 0.5);
  elec.commitFrame();

  const [plasma, halo, crisp] = elec.group.children;
  assert.ok(plasma.geometry.drawRange.count > 0);
  assert.ok(halo.geometry.drawRange.count > 0);
  assert.ok(crisp.geometry.drawRange.count > 0);

  elec.beginFrame();
  elec.commitFrame();
  assert.equal(plasma.geometry.drawRange.count, 0);
  assert.equal(crisp.geometry.drawRange.count, 0);
});

test('Area 51 Studio WebAudio DSP degrades gracefully headless without throwing', () => {
  const dsp = createArea51AudioDsp();
  assert.equal(dsp.ensureAudio(), false);
  assert.doesNotThrow(() => {
    dsp.playLanceFire(-1);
    dsp.playLanceFire(1);
    dsp.playElectricCrawlHit();
    dsp.playWallFizzle();
    dsp.playPhaseArc();
    dsp.playPrismFire();
    dsp.playPrismBounce();
    dsp.playOrbFire();
    dsp.playOrbImpact();
    dsp.playMorphStart(0.28);
    dsp.playMorphLock();
    dsp.playBossPhase(3);
    dsp.playKill(true);
    dsp.updateAmbient({ baseHz: 42, harmRatio: 1.45, level: 0.12 });
    dsp.close();
  });
});
