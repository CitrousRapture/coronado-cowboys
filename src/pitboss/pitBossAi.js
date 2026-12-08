// ============================================================
// PIT BOSS: TACTICAL TABLETOP AI COMMANDER
// ============================================================
// Evaluates hex flight envelopes, firing arcs, altitude advantage, hazard avoidance,
// and continuous Free-Ruler special templates (lines, cones, circles, blinks)
// so solo players get crisp, challenging BattleTech-style air duels in 1v1/2v2/4v4.

import {
  computeFlightEnvelope,
  unitDistanceBetweenHexes,
  bearingBetweenHexes,
  isTargetInFiringArc,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes,
  hexKey,
  hexToUnitPos
} from './pitBossHex.js';
import { getUnitEffectiveMoveLimits } from './pitBossEngine.js';

function pickBestWeapon(unit, dist) {
  const usable = unit.weapons.filter((w) => w.ammo === -1 || w.ammo > 0);
  if (usable.length === 0) return unit.weapons[0];

  // Pick weapon with strongest damage that comfortably covers `dist`
  let best = usable[0];
  let bestScore = -999;
  for (const w of usable) {
    if (w.kind === 'radar_missile' && (unit.statuses.jammed > 0 || unit.crits.radarLoss > 0)) continue;
    let sc = w.damage;
    if (dist <= w.shortR) sc += 18;
    else if (dist <= w.medR) sc += 8;
    else if (dist <= w.longR) sc -= 4;
    else sc -= 40;
    if (sc > bestScore) {
      bestScore = sc;
      best = w;
    }
  }
  return best;
}

export function computePitBossAiOrders(match, aiSide = 'p2', rng = Math.random) {
  const hostiles = match.units.filter((u) => u.alive && u.side !== aiSide);
  const friendlies = match.units.filter((u) => u.alive && u.side === aiSide);
  const napalmSet = new Set((match.napalmHexes || []).map((h) => hexKey(h.col, h.row)));
  const orders = {};

  for (const u of friendlies) {
    if (hostiles.length === 0) break;

    // Pick closest or most damaged hostile as primary focus
    const sortedEnemies = hostiles.slice().sort((a, b) => {
      const da = unitDistanceBetweenHexes(u, a) - (1 - a.hull / a.maxHull) * 1.4;
      const db = unitDistanceBetweenHexes(u, b) - (1 - b.hull / b.maxHull) * 1.4;
      return da - db;
    });
    const focus = sortedEnemies[0];
    const startDist = unitDistanceBetweenHexes(u, focus);

    // Decide whether to burn Afterburner to close distance or pull an aggressive flank
    const wantAB = u.abCooldown <= 0 && (startDist > 5.0 || u.hull / u.maxHull < 0.45);
    const limits = getUnitEffectiveMoveLimits(u, wantAB);
    const env = computeFlightEnvelope({
      col: u.col,
      row: u.row,
      facing: u.facing,
      minMove: limits.minMove,
      maxMove: limits.maxMove,
      turnClicks: limits.turnClicks,
      cols: match.map.cols,
      rows: match.map.rows
    });

    const isSupport = u.sheet.beatClass === 'recon';
    const isGunship = u.sheet.timeTrait.id === 'spooky_orbit';
    const idealDist = isSupport ? 5.5 : (isGunship ? 3.2 : 2.6);
    const primaryArc = isGunship ? 'port_broadside' : 'nose';

    let bestDest = null;
    let bestScore = -1e9;
    for (const cand of env.destinations.values()) {
      const dist = unitDistanceBetweenHexes(cand, focus);
      let score = -Math.abs(dist - idealDist) * 5.2;

      // Strong bonus for lining up primary firing arc (or forward cone)
      if (isTargetInFiringArc(cand, focus, primaryArc)) score += 16;
      else if (isTargetInFiringArc(cand, focus, 'forward_cone')) score += 8;

      // Stay clear of extreme board edge traps
      if (cand.col <= 1 || cand.col >= match.map.cols - 2) score -= 5;
      if (cand.row <= 1 || cand.row >= match.map.rows - 2) score -= 5;

      // Avoid napalm hexes on Hard Deck
      if (napalmSet.has(hexKey(cand.col, cand.row))) score -= 18;

      // Slight mobility TMM preference
      score += cand.steps * 1.1;
      score += (rng() - 0.5) * 1.8;

      if (score > bestScore) {
        bestScore = score;
        bestDest = cand;
      }
    }

    const finalDest = bestDest || {
      col: u.col,
      row: u.row,
      facing: u.facing,
      steps: 0,
      path: [{ col: u.col, row: u.row, facing: u.facing }]
    };
    const endDist = unitDistanceBetweenHexes(finalDest, focus);
    const weapon = pickBestWeapon(u, endDist);

    // Choose altitude strategically (Su-24 Fencers hug Hard Deck to sneak under radar; fighters hold Angels 20)
    const isSeaSkimmer = u.sheet && String(u.sheet.aircraftName || '').toUpperCase().includes('SU-24');
    const desiredAlt = isSeaSkimmer
      ? 0
      : ((u.sheet.timeTrait.id === 'ghost_vector' || endDist > 2.5) ? 1 : (u.hull < u.maxHull * 0.4 ? 0 : 1));

    // Evaluate Free-Ruler Special Template if off cooldown
    let useRulerSpecial = false;
    let rulerAngleRad = bearingBetweenHexes(finalDest, focus);
    let rulerDistUnits = Math.min(u.sheet.rulerSpecial ? u.sheet.rulerSpecial.rangeUnits : 4, Math.max(1.2, endDist));

    if (u.specialCooldown <= 0 && u.sheet.rulerSpecial) {
      const sp = u.sheet.rulerSpecial;
      if (sp.kind === 'cone') {
        // Recon cones sweep from Beat 0 position; offensive cones sweep from Beat 2/3 position
        const orig = (sp.id === 'aps138_paint_cone' || sp.id === 'alq99_jam_cone') ? u : finalDest;
        const ang = bearingBetweenHexes(orig, focus);
        const hits = intersectRulerConeHexes({
          originCol: orig.col,
          originRow: orig.row,
          angleRad: ang,
          rangeUnits: sp.rangeUnits,
          halfAngleDeg: sp.halfAngleDeg,
          cols: match.map.cols,
          rows: match.map.rows
        });
        const hitKeys = new Set(hits.map((h) => hexKey(h.col, h.row)));
        if (hostiles.some((e) => hitKeys.has(hexKey(e.col, e.row)))) {
          useRulerSpecial = true;
          rulerAngleRad = ang;
          rulerDistUnits = sp.rangeUnits;
        }
      } else if (sp.kind === 'line') {
        const ang = bearingBetweenHexes(finalDest, focus);
        const hits = intersectRulerLineHexes({
          originCol: finalDest.col,
          originRow: finalDest.row,
          angleRad: ang,
          rangeUnits: sp.rangeUnits,
          halfWidthUnits: sp.halfWidthUnits || 0.34,
          cols: match.map.cols,
          rows: match.map.rows
        });
        const hitKeys = new Set(hits.map((h) => hexKey(h.col, h.row)));
        const countHit = hostiles.filter((e) => hitKeys.has(hexKey(e.col, e.row))).length;
        if (countHit >= 1 && endDist <= sp.rangeUnits + 0.4) {
          useRulerSpecial = true;
          rulerAngleRad = ang;
          rulerDistUnits = sp.rangeUnits;
        }
      } else if (sp.kind === 'circle') {
        if (endDist <= sp.rangeUnits + 0.6) {
          const origU = hexToUnitPos(finalDest.col, finalDest.row);
          const clampedD = Math.min(sp.rangeUnits, Math.max(1.0, endDist));
          const cx = origU.x + Math.cos(rulerAngleRad) * clampedD;
          const cy = origU.y + Math.sin(rulerAngleRad) * clampedD;
          const hits = intersectRulerCircleHexes({
            centerX: cx,
            centerY: cy,
            radiusUnits: sp.radiusUnits || 1.35,
            cols: match.map.cols,
            rows: match.map.rows
          });
          const hitKeys = new Set(hits.map((h) => hexKey(h.col, h.row)));
          if (hostiles.some((e) => hitKeys.has(hexKey(e.col, e.row)))) {
            useRulerSpecial = true;
            rulerDistUnits = clampedD;
          }
        }
      } else if (sp.kind === 'blink') {
        useRulerSpecial = true;
        rulerAngleRad = bearingBetweenHexes(finalDest, focus) + (rng() < 0.5 ? 0.65 : -0.65);
        rulerDistUnits = Math.min(sp.rangeUnits, 3.2);
      }
    }

    orders[u.id] = {
      unitId: u.id,
      useAfterburner: limits.abUsed,
      destCol: finalDest.col,
      destRow: finalDest.row,
      destFacing: finalDest.facing,
      altitude: desiredAlt,
      weaponId: weapon ? weapon.id : 'vulcan',
      targetUnitId: focus.id,
      autoFlare: true,
      useRulerSpecial,
      rulerAngleRad,
      rulerDistUnits
    };
  }

  return { side: aiSide, turn: match.turn, units: orders };
}
