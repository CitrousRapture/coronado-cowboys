import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_RELICS } from '../src/data/bosses.js';
import { UI_ICONS, RELIC_ICON_PATHS, RELIC_OPTION_ICON_MAP, getRelicIconSvg } from '../src/data/icons.js';
import { buildLightningPolyline, renderRelicPowersWorld } from '../src/vfx/relicRenderer.js';

test('Every Boss Relic option in BOSS_RELICS maps to a valid bespoke avionics SVG icon', () => {
  const relics = Object.values(BOSS_RELICS);
  assert.ok(relics.length >= 16, `Expected at least 16 Boss Relics, got ${relics.length}`);

  let optCount = 0;
  for (const relic of relics) {
    for (const opt of relic.options || []) {
      optCount++;
      const archetype = RELIC_OPTION_ICON_MAP[opt.key];
      assert.ok(archetype, `Missing RELIC_OPTION_ICON_MAP entry for relic option: ${opt.key}`);
      assert.ok(RELIC_ICON_PATHS[archetype], `Missing RELIC_ICON_PATHS template for archetype: ${archetype}`);
      const svg = getRelicIconSvg(opt.key, 'w-5 h-5');
      assert.ok(svg.startsWith('<svg') && svg.endsWith('</svg>'), `Invalid SVG output for ${opt.key}`);
    }
  }
  assert.ok(optCount >= 48, `Expected at least 48 Boss Relic options, verified ${optCount}`);
  assert.ok(UI_ICONS.skyhook && UI_ICONS.engines, 'Expected HUD skyhook and engines SVG icons');
});

test('buildLightningPolyline preserves endpoints and generates multi-segment midpoint deflection', () => {
  const pts = buildLightningPolyline(0, 0, 200, 0, 5, 18, 1.5);
  assert.equal(pts.length, 6);
  assert.deepEqual(pts[0], { x: 0, y: 0 });
  assert.deepEqual(pts[5], { x: 200, y: 0 });
  const maxDeflect = Math.max(...pts.slice(1, -1).map((p) => Math.abs(p.y)));
  assert.ok(maxDeflect > 0 && maxDeflect <= 18.01, `Expected bounded deflection, got ${maxDeflect}`);
});

test('renderRelicPowersWorld executes all 14 relic power layers cleanly without throwing', () => {
  const ops = [];
  const gradStub = { addColorStop: () => {} };
  const mockCtx = {
    save: () => ops.push('save'),
    restore: () => ops.push('restore'),
    translate: () => {},
    rotate: () => {},
    beginPath: () => {},
    closePath: () => {},
    arc: () => {},
    ellipse: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    fill: () => ops.push('fill'),
    stroke: () => ops.push('stroke'),
    fillRect: () => {},
    strokeRect: () => {},
    setLineDash: () => {},
    drawImage: () => ops.push('drawImage'),
    createRadialGradient: () => gradStub
  };

  const state = {
    time: 4.2,
    player: { x: 0, y: 0, heading: -Math.PI / 2, weapons: { wingman: 2 } },
    relicOptSet: {
      nuke_wake: true,
      wing_cushions: true,
      orbit_tiles: true,
      flame_orbit: true,
      torpedo_drone: true,
      tachyon_echo: true,
      mirror_beam: true
    },
    relicFx: {
      firePools: [{ x: -40, y: 40, radius: 36, life: 1.5 }],
      chaff: [{ x: 60, y: 20, radius: 75, life: 2.0 }],
      wells: [{ x: -120, y: -40, radius: 110, color: '#34d399' }],
      hoverShield: 40,
      stealthReady: true,
      droneAngle: 1.2,
      decoys: [{ x: 80, y: -60, heading: -Math.PI / 2 }],
      trailHist: Array.from({ length: 12 }, (_, i) => ({ x: -i * 4, y: i * 6, heading: -Math.PI / 2 })),
      omegaBeamTimer: 0.8,
      beams: [{ x: 140, y: -80, life: 0.4, maxLife: 0.6 }],
      arcs: [{ x1: 0, y1: 0, x2: 120, y2: -90, color: '#38bdf8' }]
    }
  };

  renderRelicPowersWorld({
    ctx: mockCtx,
    state,
    hasRelicOpt: (k) => Boolean(state.relicOptSet[k]),
    FXCache: { firePuffs: [{ complete: true }] },
    playerSprite: null
  });

  assert.ok(ops.includes('fill') && ops.includes('stroke') && ops.includes('drawImage'));
});
