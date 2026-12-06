// Coronado Cowboys — Classified Boss Relic Active Power-Up Simulation (48 Unique Modes)
// Extracted from gameEngine.js with explicit dependency injection for clean testing and balance tuning.

function distSq(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function createRelicSimulation({
  getState,
  hasRelicOpt,
  damageEnemy,
  spawnRing,
  spawnExplosion,
  addFloatingText,
  swapRemove,
  AudioFX = null
}) {
  function fireRelicHomingBolt(x, y, plane, dmg, color, speed = 560, pierce = 0) {
    const state = getState();
    if (!state || !state.playerBullets) return;
    let best = null, bestDSq = 900 * 900;
    for (const en of state.enemies) {
      if (en.hp <= 0) continue;
      const dSq = distSq(en.x, en.y, x, y);
      if (dSq < bestDSq) { bestDSq = dSq; best = en; }
    }
    const ang = best ? Math.atan2(best.y - y, best.x - x) : (state.player.heading || -Math.PI / 2);
    state.playerBullets.push({
      x, y, vx: Math.cos(ang) * speed, vy: Math.sin(ang) * speed,
      plane, dmg, radius: 7, life: 1.65, color, kind: 'missile',
      homing: true, turnRate: 7.5, speed, pierce: pierce + (hasRelicOpt('sniper_pierce') ? 2 : 0)
    });
  }

  function triggerMachBoomShockwave() {
    const state = getState();
    if (!state) return;
    const p = state.player, rfx = state.relicFx;
    if (!rfx || rfx.timers.machBoomCd > 0) return;
    rfx.timers.machBoomCd = 2.4;
    if (AudioFX && typeof AudioFX.sonicBoom === 'function') AudioFX.sonicBoom();
    spawnRing(p.x, p.y, '#38bdf8', 22, 260, p.plane);
    spawnRing(p.x, p.y, '#e0f2fe', 14, 180, p.plane);
    state.screenShake = Math.max(state.screenShake || 0, 7);
    const r260Sq = 260 * 260;
    for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
      const b = state.enemyBullets[i];
      if (distSq(b.x, b.y, p.x, p.y) <= r260Sq) swapRemove(state.enemyBullets, i);
    }
    for (const en of state.enemies) {
      if (en.hp <= 0) continue;
      const dx = en.x - p.x, dy = en.y - p.y, dSq = dx * dx + dy * dy;
      if (dSq <= r260Sq) {
        if (!en.isSurface && en.type !== 'boss' && dSq > 1) {
          const invD = 58 / Math.sqrt(dSq);
          en.x += dx * invD;
          en.y += dy * invD;
        }
        damageEnemy(en, 90, true, 'relic');
      }
    }
    addFloatingText(p.x, p.y - 34, 'MACH CONE BOOM!', '#38bdf8', 11);
  }

  function triggerRelicOnSwap(nextPlane) {
    const state = getState();
    if (!state) return;
    const p = state.player, rfx = state.relicFx;
    if (!rfx) return;
    if (hasRelicOpt('zero_g_drift')) {
      p.swapCooldown = 0;
      p.hp = Math.min(p.maxHp, p.hp + 5);
      spawnRing(p.x, p.y, '#22d3ee', 10, 75, p.plane);
    }
    if (hasRelicOpt('blink_dash')) {
      rfx.phaseDashTimer = 1.1;
      p.invuln = Math.max(p.invuln, 1.1);
      spawnRing(p.x, p.y, '#e879f9', 14, 115, p.plane);
      addFloatingText(p.x, p.y - 30, 'PHASE BLINK!', '#e879f9', 11);
    }
    if (hasRelicOpt('mach_boom') && nextPlane === 1) {
      triggerMachBoomShockwave();
    }
    if (hasRelicOpt('tidal_wave') && nextPlane === 0) {
      spawnRing(p.x, p.y, '#38bdf8', 24, 320, 0);
      const r320Sq = 320 * 320;
      for (const en of state.enemies) {
        if (en.hp > 0 && (en.plane === 0 || en.isSurface) && distSq(en.x, en.y, p.x, p.y) <= r320Sq) {
          damageEnemy(en, 180, true, 'relic');
        }
      }
      addFloatingText(p.x, p.y - 34, 'TIDAL SHOCKWAVE!', '#38bdf8', 12);
    }
  }

  function triggerRelicOnHit(e, finalDmg, isCrit, isSplash, hitKind) {
    const state = getState();
    if (!state || !state.relicFx || hitKind === 'relic' || isSplash) return;
    const p = state.player, rfx = state.relicFx;
    rfx.hitCounter = (rfx.hitCounter || 0) + 1;

    // 1. TESLA ARC DATALINK (every 4th hit chains to 3 nearby hostiles)
    if (hasRelicOpt('chain_arc') && (rfx.hitCounter % 4 === 0)) {
      let cur = e;
      const visited = new Set([e]);
      for (let hop = 0; hop < 3; hop++) {
        let nxt = null, bestDSq = 260 * 260;
        for (const cand of state.enemies) {
          if (cand.hp <= 0 || visited.has(cand)) continue;
          const dSq = distSq(cand.x, cand.y, cur.x, cur.y);
          if (dSq < bestDSq) { bestDSq = dSq; nxt = cand; }
        }
        if (!nxt) break;
        visited.add(nxt);
        rfx.arcs.push({ x1: cur.x, y1: cur.y, x2: nxt.x, y2: nxt.y, life: 0.24, color: '#38bdf8' });
        nxt.staggerTimer = Math.max(nxt.staggerTimer || 0, 0.35);
        damageEnemy(nxt, Math.max(12, Math.round(finalDmg * 0.65)), true, 'relic');
        cur = nxt;
      }
    }

    // 2. DU RICOCHET ROUNDS (cannon hits bounce into 2nd target)
    if (hasRelicOpt('ricochet_rounds') && hitKind === 'gun') {
      let nxt = null, bestDSq = 240 * 240;
      for (const cand of state.enemies) {
        if (cand === e || cand.hp <= 0) continue;
        const dSq = distSq(cand.x, cand.y, e.x, e.y);
        if (dSq < bestDSq) { bestDSq = dSq; nxt = cand; }
      }
      if (nxt) {
        rfx.arcs.push({ x1: e.x, y1: e.y, x2: nxt.x, y2: nxt.y, life: 0.16, color: '#fbbf24' });
        damageEnemy(nxt, Math.max(10, Math.round(finalDmg * 0.75)), true, 'relic');
      }
    }

    // 3. WHITE-PHOSPHORUS BURN
    if (hasRelicOpt('corrosive_burn') && e.hp > 0) {
      e.burnTimer = 4.0;
      e.burnDps = Math.min(96, (e.burnDps || 0) + 32);
    }

    // 4. FIRE-CONTROL CRIT CASCADE
    if (hasRelicOpt('crit_cascade') && isCrit) {
      let nxt = null, bestDSq = 360 * 360;
      for (const cand of state.enemies) {
        if (cand === e || cand.hp <= 0) continue;
        const dSq = distSq(cand.x, cand.y, e.x, e.y);
        if (dSq < bestDSq) { bestDSq = dSq; nxt = cand; }
      }
      if (nxt) {
        rfx.arcs.push({ x1: e.x, y1: e.y, x2: nxt.x, y2: nxt.y, life: 0.22, color: '#34d399' });
        damageEnemy(nxt, 80, true, 'relic');
      }
    }

    // 5. TACHYON STASIS FREEZE
    if (hasRelicOpt('chain_freeze') && isCrit && e.hp > 0 && e.type !== 'boss') {
      e.freezeTimer = Math.max(e.freezeTimer || 0, 2.0);
    }

    // 6. DUAL-FISSION VOLLEY (every 6th hit fires mirrored rear/flank salvo)
    if (hasRelicOpt('twin_core') && (rfx.hitCounter % 6 === 0)) {
      fireRelicHomingBolt(p.x - Math.cos(p.heading) * 16, p.y - Math.sin(p.heading) * 16, p.plane, Math.max(24, Math.round(finalDmg * 0.85)), '#38bdf8', 580, 0);
    }

    // 7. RADAR EXECUTION LOCK (instant execute non-bosses < 22% HP)
    if (hasRelicOpt('lock_execute') && e.hp > 0 && e.type !== 'boss' && e.hp <= e.maxHp * 0.22) {
      rfx.arcs.push({ x1: p.x, y1: p.y, x2: e.x, y2: e.y, life: 0.25, color: '#f43f5e' });
      addFloatingText(e.x, e.y - 24, 'EXECUTED!', '#f43f5e', 11);
      damageEnemy(e, e.hp + 50, true, 'relic');
    }
  }

  function triggerRelicOnKill(e) {
    const state = getState();
    if (!state || !state.relicFx) return;
    const p = state.player, rfx = state.relicFx;
    rfx.killCounter = (rfx.killCounter || 0) + 1;

    // 1. BAZALT MIRV CLUSTER BOMBS (3 mini warheads scatter & explode)
    if (hasRelicOpt('cluster_mirv')) {
      const r72Sq = 72 * 72;
      for (let ci = 0; ci < 3; ci++) {
        const ang = (Math.PI * 2 * ci) / 3 + Math.random() * 0.6;
        const cx = e.x + Math.cos(ang) * 58, cy = e.y + Math.sin(ang) * 58;
        spawnExplosion(cx, cy, e.plane, '#fb923c', 12, false);
        for (const cand of state.enemies) {
          if (cand !== e && cand.hp > 0 && distSq(cand.x, cand.y, cx, cy) <= r72Sq) {
            damageEnemy(cand, 70, true, 'relic');
          }
        }
      }
    }

    // 2. WHITE-PHOSPHORUS SPREAD ON DEATH
    if (hasRelicOpt('corrosive_burn') && (e.burnTimer || 0) > 0) {
      const r135Sq = 135 * 135;
      for (const cand of state.enemies) {
        if (cand !== e && cand.hp > 0 && distSq(cand.x, cand.y, e.x, e.y) <= r135Sq) {
          cand.burnTimer = 4.0;
          cand.burnDps = Math.max(cand.burnDps || 0, 32);
        }
      }
    }

    // 3. REACTOR SIPHON LEECH (every 5th kill restores +6 Hull & +12% AB Fuel)
    if (hasRelicOpt('vampiric_siphon') && (rfx.killCounter % 5 === 0)) {
      p.hp = Math.min(p.maxHp, p.hp + 6);
      p.abFuel = Math.min(100, (p.abFuel || 0) + 12);
      spawnRing(p.x, p.y, '#f43f5e', 10, 70, p.plane);
      addFloatingText(p.x, p.y - 26, '+6 HP • +12% AB', '#fb7185', 10);
    }

    // 4. CHRONO COOLDOWN WARP (multi-kills extend active Super State by +1.5s)
    if (hasRelicOpt('cooldown_warp') && p.superActive && state.multiKill && state.multiKill.count >= 2) {
      p.superTimer = Math.min((p.superMaxDuration || 12) + 4, (p.superTimer || 0) + 1.5);
    }

    // 5. SINGULARITY COLLAPSE (every 4th kill spawns Mini Black Hole)
    if (hasRelicOpt('black_hole_kills') && (rfx.killCounter % 4 === 0) && rfx.wells.length < 4) {
      rfx.wells.push({ x: e.x, y: e.y, plane: e.plane, life: 1.6, maxLife: 1.6, radius: 155, dps: 45, explodeDmg: 240, color: '#e879f9' });
    }
  }

  function updateRelicPowers(dt) {
    const state = getState();
    if (!state || !state.relicFx || !state.relicOptSet) return;
    const p = state.player, rfx = state.relicFx, tm = rfx.timers;
    if (rfx.aegisCd > 0) rfx.aegisCd = Math.max(0, rfx.aegisCd - dt);
    if (rfx.bulletTime > 0) rfx.bulletTime = Math.max(0, rfx.bulletTime - dt);
    if (rfx.bulletTimeCd > 0) rfx.bulletTimeCd = Math.max(0, rfx.bulletTimeCd - dt);
    if (rfx.phaseDashTimer > 0) rfx.phaseDashTimer = Math.max(0, rfx.phaseDashTimer - dt);
    if (rfx.evadeSpeedTimer > 0) rfx.evadeSpeedTimer = Math.max(0, rfx.evadeSpeedTimer - dt);
    if (tm.machBoomCd > 0) tm.machBoomCd = Math.max(0, tm.machBoomCd - dt);
    if (tm.abMissileCd > 0) tm.abMissileCd = Math.max(0, tm.abMissileCd - dt);

    // Hover Shield recharge (wing_cushions)
    if (hasRelicOpt('wing_cushions')) {
      rfx.hoverShieldMax = 60;
      if (rfx.hoverShield < rfx.hoverShieldMax) {
        rfx.hoverShieldCd += dt;
        if (rfx.hoverShieldCd >= 10.0) {
          rfx.hoverShield = rfx.hoverShieldMax;
          rfx.hoverShieldCd = 0;
          spawnRing(p.x, p.y, '#22d3ee', 12, 80, p.plane);
          addFloatingText(p.x, p.y - 30, 'HOVER SHIELD FULL!', '#22d3ee', 10);
        }
      }
    }

    // Silent Running Ambush charge
    if (hasRelicOpt('silent_ambush')) {
      if ((state.time - (p.lastHitTime || -99)) >= 4.0) {
        rfx.stealthTimer += dt;
        if (rfx.stealthTimer >= 4.0 && !rfx.stealthReady) {
          rfx.stealthReady = true;
          addFloatingText(p.x, p.y - 34, 'AMBUSH CLOAK READY!', '#c084fc', 11);
        }
      } else {
        rfx.stealthTimer = 0;
      }
    }

    // Hydrodynamic Bullet-Time near-miss detection
    if (hasRelicOpt('bullet_time') && rfx.bulletTimeCd <= 0 && rfx.bulletTime <= 0) {
      for (const b of state.enemyBullets) {
        const dSq = distSq(b.x, b.y, p.x, p.y);
        if (dSq > 484 && dSq < 5625) {
          rfx.bulletTime = 1.6;
          rfx.bulletTimeCd = 7.0;
          spawnRing(p.x, p.y, '#38bdf8', 16, 175, p.plane);
          addFloatingText(p.x, p.y - 34, 'BULLET-TIME!', '#38bdf8', 12);
          break;
        }
      }
    }

    // Phase Blink Dash ramming damage
    if (rfx.phaseDashTimer > 0) {
      for (const en of state.enemies) {
        if (en.hp <= 0) continue;
        const hr = (en.radius || 22) + 28;
        if (distSq(en.x, en.y, p.x, p.y) < hr * hr) {
          if (!en._dashHitAt || (state.time - en._dashHitAt) > 0.35) {
            en._dashHitAt = state.time;
            damageEnemy(en, 140, true, 'relic');
            spawnExplosion(en.x, en.y, en.plane, '#e879f9', 10, false);
          }
        }
      }
    }

    // Afterburner triggers: Mach Boom, Plasma Fire Wake, KH-22 Salvo
    if (p.abActive) {
      if (hasRelicOpt('mach_boom') && tm.machBoomCd <= 0) triggerMachBoomShockwave();
      if (hasRelicOpt('blink_dash') && rfx.phaseDashTimer <= 0 && !p._abBlinkTrig) {
        p._abBlinkTrig = true;
        rfx.phaseDashTimer = 1.1;
        p.invuln = Math.max(p.invuln, 1.1);
      }
      if (hasRelicOpt('napalm_wake')) {
        tm.napalmDrop -= dt;
        if (tm.napalmDrop <= 0 && rfx.firePools.length < 18) {
          tm.napalmDrop = 0.22;
          rfx.firePools.push({ x: p.x - Math.cos(p.heading) * 20, y: p.y - Math.sin(p.heading) * 20, plane: p.plane, life: 3.4, radius: 48, tick: 0 });
        }
      }
      if (hasRelicOpt('missile_barrage') && tm.abMissileCd <= 0) {
        tm.abMissileCd = 4.0;
        for (let m = 0; m < 4; m++) {
          fireRelicHomingBolt(p.x + (Math.random() - 0.5) * 26, p.y + (Math.random() - 0.5) * 26, p.plane, 68, '#ef4444', 560, 0);
        }
        addFloatingText(p.x, p.y - 34, 'KH-22 SALVO!', '#fb923c', 11);
      }
    } else {
      p._abBlinkTrig = false;
    }

    // 1. IFF PHANTOM DECOY (every 9s)
    if (hasRelicOpt('decoy_ghost')) {
      tm.decoy -= dt;
      if (tm.decoy <= 0 && rfx.decoys.length < 2) {
        tm.decoy = 9.0;
        rfx.decoys.push({ x: p.x + (Math.random() - 0.5) * 90, y: p.y + (Math.random() - 0.5) * 90, plane: p.plane, life: 6.5, hp: 5, heading: p.heading });
        addFloatingText(p.x, p.y - 30, 'PHANTOM DECOY DEPLOYED!', '#c084fc', 10);
      }
    }
    for (let i = rfx.decoys.length - 1; i >= 0; i--) {
      const d = rfx.decoys[i];
      d.life -= dt;
      for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
        const b = state.enemyBullets[bi];
        const dSq = distSq(d.x, d.y, b.x, b.y);
        if (dSq < 48400) {
          const ang = Math.atan2(d.y - b.y, d.x - b.x);
          const spd = Math.hypot(b.vx, b.vy) || 180;
          b.vx = Math.cos(ang) * spd;
          b.vy = Math.sin(ang) * spd;
          if (dSq < 576) { swapRemove(state.enemyBullets, bi); d.hp--; }
        }
      }
      if (d.life <= 0 || d.hp <= 0) {
        spawnRing(d.x, d.y, '#c084fc', 20, 190, d.plane);
        const r190Sq = 190 * 190;
        for (const en of state.enemies) {
          if (en.hp > 0 && distSq(en.x, en.y, d.x, d.y) <= r190Sq) damageEnemy(en, 180, true, 'relic');
        }
        rfx.decoys.splice(i, 1);
      }
    }

    // 2. ORBITING HEAT-SHIELD TILES / TWIN CYCLONES / SUBSPACE PRISM BARRIER
    const orbCount = hasRelicOpt('orbit_tiles') ? 4 : (hasRelicOpt('subspace_dome') ? 3 : 0);
    if (orbCount > 0) {
      const orbR = 64, spd = 3.1;
      for (let oi = 0; oi < orbCount; oi++) {
        const ang = state.time * spd + (Math.PI * 2 * oi) / orbCount;
        const ox = p.x + Math.cos(ang) * orbR, oy = p.y + Math.sin(ang) * orbR;
        for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
          const b = state.enemyBullets[bi];
          if (distSq(b.x, b.y, ox, oy) < 484) {
            swapRemove(state.enemyBullets, bi);
            if (hasRelicOpt('subspace_dome')) {
              p.burnCharge = Math.min(100, (p.burnCharge || 0) + 3);
              p.hp = Math.min(p.maxHp, p.hp + 2);
            }
          }
        }
        if (hasRelicOpt('orbit_tiles')) {
          for (const en of state.enemies) {
            if (en.hp <= 0) continue;
            const hr = (en.radius || 20) + 18;
            if (distSq(en.x, en.y, ox, oy) < hr * hr) {
              if (!en._orbHitAt || (state.time - en._orbHitAt) > 0.3) {
                en._orbHitAt = state.time;
                damageEnemy(en, 65, true, 'relic');
              }
            }
          }
        }
      }
    }
    if (hasRelicOpt('flame_orbit')) {
      const cycR = 76;
      for (let ci = 0; ci < 2; ci++) {
        const ang = -state.time * 4.4 + ci * Math.PI;
        const cx = p.x + Math.cos(ang) * cycR, cy = p.y + Math.sin(ang) * cycR;
        for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
          if (distSq(state.enemyBullets[bi].x, state.enemyBullets[bi].y, cx, cy) < 576) swapRemove(state.enemyBullets, bi);
        }
        for (const en of state.enemies) {
          if (en.hp <= 0) continue;
          const hr = (en.radius || 20) + 22;
          if (distSq(en.x, en.y, cx, cy) < hr * hr) {
            if (!en._cycHitAt || (state.time - en._cycHitAt) > 0.28) {
              en._cycHitAt = state.time;
              damageEnemy(en, 75, true, 'relic');
            }
          }
        }
      }
    }

    // 3. KOSMOS ORBITAL RAILBEAM (every 6.5s)
    if (hasRelicOpt('orbital_laser')) {
      tm.orbital -= dt;
      if (tm.orbital <= 0) {
        let best = null, bestHp = -1;
        const r560Sq = 560 * 560;
        for (const en of state.enemies) {
          if (en.hp > 0 && en.hp > bestHp && distSq(en.x, en.y, p.x, p.y) < r560Sq) { bestHp = en.hp; best = en; }
        }
        if (best) {
          tm.orbital = 6.5;
          rfx.beams.push({ kind: 'orbital', x: best.x, y: best.y, life: 0.65, maxLife: 0.65, color: '#fde047' });
          spawnRing(best.x, best.y, '#fde047', 18, 125, best.plane);
          state.screenShake = Math.max(state.screenShake || 0, 8);
          const r125Sq = 125 * 125;
          for (const en of state.enemies) {
            if (en.hp > 0 && distSq(en.x, en.y, best.x, best.y) <= r125Sq) damageEnemy(en, 320, true, 'relic');
          }
          addFloatingText(best.x, best.y - 36, 'ORBITAL RAILBEAM!', '#fde047', 12);
        }
      }
    }

    // 4. REACTOR MELTDOWN OVERDRIVE (radiation pulses during Super State)
    if (hasRelicOpt('overcharge_super') && p.superActive) {
      tm.overPulse -= dt;
      if (tm.overPulse <= 0) {
        tm.overPulse = 0.8;
        spawnRing(p.x, p.y, '#f43f5e', 22, 320, p.plane);
        const r320Sq = 320 * 320;
        for (const en of state.enemies) {
          if (en.hp > 0 && distSq(en.x, en.y, p.x, p.y) <= r320Sq) damageEnemy(en, 75, true, 'relic');
        }
      }
    }

    // 5. ACTIVE SONAR STUN PING (every 5.5s)
    if (hasRelicOpt('sonar_ping')) {
      tm.sonar -= dt;
      if (tm.sonar <= 0) {
        tm.sonar = 5.5;
        spawnRing(p.x, p.y, '#38bdf8', 22, 380, p.plane);
        const r380Sq = 380 * 380;
        for (const en of state.enemies) {
          if (en.hp > 0 && distSq(en.x, en.y, p.x, p.y) <= r380Sq) {
            en.sonarMarkTimer = 3.5;
            en.sonarSlowTimer = 3.0;
          }
        }
        addFloatingText(p.x, p.y - 30, 'SONAR PING!', '#38bdf8', 10);
      }
    }

    // 6. AUTONOMOUS ASW HUNTER DRONE
    if (hasRelicOpt('torpedo_drone')) {
      rfx.droneAngle = (rfx.droneAngle || 0) + dt * 1.9;
      tm.droneShot -= dt;
      if (tm.droneShot <= 0) {
        tm.droneShot = 1.4;
        const dx = p.x + Math.cos(rfx.droneAngle) * 86, dy = p.y + Math.sin(rfx.droneAngle) * 86;
        fireRelicHomingBolt(dx, dy, p.plane, 55, '#34d399', 540, 0);
      }
    }

    // 7. AUTO-CIWS POINT DEFENSE (every 0.45s)
    if (hasRelicOpt('ciws_turret')) {
      tm.ciws -= dt;
      if (tm.ciws <= 0) {
        tm.ciws = 0.45;
        let shotBullet = false;
        const r210Sq = 210 * 210;
        for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
          const b = state.enemyBullets[bi];
          if (distSq(b.x, b.y, p.x, p.y) <= r210Sq) {
            rfx.arcs.push({ x1: p.x, y1: p.y, x2: b.x, y2: b.y, life: 0.14, color: '#4ade80' });
            swapRemove(state.enemyBullets, bi);
            shotBullet = true;
            break;
          }
        }
        if (!shotBullet) {
          let best = null, bestDSq = 240 * 240;
          for (const en of state.enemies) {
            if (en.hp > 0) {
              const dSq = distSq(en.x, en.y, p.x, p.y);
              if (dSq < bestDSq) { bestDSq = dSq; best = en; }
            }
          }
          if (best) {
            rfx.arcs.push({ x1: p.x, y1: p.y, x2: best.x, y2: best.y, life: 0.14, color: '#4ade80' });
            damageEnemy(best, 38, true, 'relic');
          }
        }
      }
    }

    // 8. CHERENKOV RADIATION AURA (175px 48 DPS)
    if (hasRelicOpt('nuke_wake')) {
      tm.nukeTick -= dt;
      if (tm.nukeTick <= 0) {
        tm.nukeTick = 0.25;
        const r175Sq = 175 * 175;
        for (const en of state.enemies) {
          if (en.hp > 0 && distSq(en.x, en.y, p.x, p.y) <= r175Sq) damageEnemy(en, 12, true, 'relic');
        }
      }
    }

    // 9. 30MM PROXIMITY FLAK CURTAIN (every 2.2s)
    if (hasRelicOpt('flak_curtain')) {
      tm.flak -= dt;
      if (tm.flak <= 0) {
        tm.flak = 2.2;
        const fwd = p.heading || -Math.PI / 2;
        const r68Sq = 68 * 68;
        for (let fi = -2; fi <= 2; fi++) {
          const a = fwd + fi * 0.24;
          const fx = p.x + Math.cos(a) * 145, fy = p.y + Math.sin(a) * 145;
          spawnExplosion(fx, fy, p.plane, '#fbbf24', 8, false);
          for (const en of state.enemies) {
            if (en.hp > 0 && distSq(en.x, en.y, fx, fy) <= r68Sq) damageEnemy(en, 62, true, 'relic');
          }
        }
      }
    }

    // 10. BLACK-OPS EMP CHAFF CLOUD (every 6s)
    if (hasRelicOpt('emp_flare')) {
      tm.empChaff -= dt;
      if (tm.empChaff <= 0 && rfx.chaff.length < 3) {
        tm.empChaff = 6.0;
        rfx.chaff.push({ x: p.x - Math.cos(p.heading) * 30, y: p.y - Math.sin(p.heading) * 30, life: 3.2, radius: 115 });
      }
    }
    for (let i = rfx.chaff.length - 1; i >= 0; i--) {
      const c = rfx.chaff[i];
      c.life -= dt;
      const cRadSq = c.radius * c.radius;
      for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
        if (distSq(state.enemyBullets[bi].x, state.enemyBullets[bi].y, c.x, c.y) <= cRadSq) swapRemove(state.enemyBullets, bi);
      }
      for (const en of state.enemies) {
        if (en.hp > 0 && distSq(en.x, en.y, c.x, c.y) <= cRadSq) en.sonarSlowTimer = Math.max(en.sonarSlowTimer || 0, 2.5);
      }
      if (c.life <= 0) rfx.chaff.splice(i, 1);
    }

    // 11. ELEMENT-115 GRAVITY WELL (every 7s)
    if (hasRelicOpt('gravity_well')) {
      tm.gravWell -= dt;
      if (tm.gravWell <= 0 && rfx.wells.length < 3) {
        let best = null, bestDSq = 500 * 500;
        for (const en of state.enemies) {
          if (en.hp > 0) {
            const dSq = distSq(en.x, en.y, p.x, p.y);
            if (dSq < bestDSq) { bestDSq = dSq; best = en; }
          }
        }
        if (best) {
          tm.gravWell = 7.0;
          rfx.wells.push({ x: best.x, y: best.y, plane: best.plane, life: 3.2, maxLife: 3.2, radius: 185, dps: 70, explodeDmg: 90, color: '#34d399' });
        }
      }
    }
    for (let i = rfx.wells.length - 1; i >= 0; i--) {
      const w = rfx.wells[i];
      w.life -= dt;
      w.tick = (w.tick || 0) - dt;
      const doDmg = w.tick <= 0;
      if (doDmg) w.tick = 0.25;
      const wRadSq = w.radius * w.radius;
      for (const en of state.enemies) {
        if (en.hp <= 0) continue;
        const dx = w.x - en.x, dy = w.y - en.y, dSq = dx * dx + dy * dy;
        if (dSq <= wRadSq && dSq > 64) {
          if (!en.isSurface && en.type !== 'boss') {
            const invD = (145 * dt) / Math.sqrt(dSq);
            en.x += dx * invD;
            en.y += dy * invD;
          }
          if (doDmg) damageEnemy(en, Math.round(w.dps * 0.25), true, 'relic');
        }
      }
      if (w.life <= 0) {
        spawnRing(w.x, w.y, w.color || '#e879f9', 22, w.radius, w.plane);
        if (w.explodeDmg > 0) {
          for (const en of state.enemies) {
            if (en.hp > 0 && distSq(en.x, en.y, w.x, w.y) <= wRadSq) damageEnemy(en, w.explodeDmg, true, 'relic');
          }
        }
        rfx.wells.splice(i, 1);
      }
    }

    // 12. ANTI-GRAVITY REPULSOR (reflects enemy bullets every 4.5s)
    if (hasRelicOpt('repulsor_pulse')) {
      tm.repulsor -= dt;
      if (tm.repulsor <= 0) {
        tm.repulsor = 4.5;
        spawnRing(p.x, p.y, '#e879f9', 16, 220, p.plane);
        let reflected = 0;
        const r220Sq = 220 * 220;
        for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
          const b = state.enemyBullets[bi];
          if (distSq(b.x, b.y, p.x, p.y) <= r220Sq) {
            fireRelicHomingBolt(b.x, b.y, p.plane, 60, '#34d399', 560, 0);
            swapRemove(state.enemyBullets, bi);
            reflected++;
          }
        }
        if (reflected > 0) addFloatingText(p.x, p.y - 30, `REFLECTED ×${reflected}!`, '#34d399', 11);
      }
    }

    // 13. TACHYON TIME-ECHO CLONE (trailing afterimage fires every 0.45s)
    if (hasRelicOpt('tachyon_echo')) {
      rfx.trailHist.push({ x: p.x, y: p.y, heading: p.heading, t: state.time });
      while (rfx.trailHist.length > 48) rfx.trailHist.shift();
      tm.echoShot -= dt;
      if (tm.echoShot <= 0 && rfx.trailHist.length > 8) {
        tm.echoShot = 0.45;
        const ghost = rfx.trailHist[0];
        fireRelicHomingBolt(ghost.x, ghost.y, p.plane, 42, '#e879f9', 620, 0);
      }
    }

    // 14. PRISMATIC BEAM LINK (connects player to wingmen or subspace anchor, 110 DPS)
    if (hasRelicOpt('mirror_beam')) {
      tm.mirrorTick -= dt;
      if (tm.mirrorTick <= 0) {
        tm.mirrorTick = 0.2;
        const wmN = Math.max(1, Math.min(2, p.weapons.wingman || 0));
        const fwd = p.heading || -Math.PI / 2;
        const rx = -Math.sin(fwd), ry = Math.cos(fwd);
        for (let wi = 0; wi < wmN; wi++) {
          const side = wi === 0 ? -1 : 1;
          const ax = p.x + rx * side * 95 - Math.cos(fwd) * 28;
          const ay = p.y + ry * side * 95 - Math.sin(fwd) * 28;
          for (const en of state.enemies) {
            if (en.hp <= 0) continue;
            const vx = ax - p.x, vy = ay - p.y, len2 = vx * vx + vy * vy || 1;
            const t = Math.max(0, Math.min(1, ((en.x - p.x) * vx + (en.y - p.y) * vy) / len2));
            const px = p.x + vx * t, py = p.y + vy * t;
            const hr = (en.radius || 20) + 18;
            if (distSq(en.x, en.y, px, py) <= hr * hr) {
              damageEnemy(en, 22, true, 'relic');
            }
          }
        }
      }
    }

    // 15. PLEIADIAN HEALING NOVA (every 8s)
    if (hasRelicOpt('astral_nova')) {
      tm.astralNova -= dt;
      if (tm.astralNova <= 0) {
        tm.astralNova = 8.0;
        p.hp = Math.min(p.maxHp, p.hp + 12);
        p.fuel = Math.min(100, (p.fuel || 0) + 15);
        spawnRing(p.x, p.y, '#c084fc', 20, 240, p.plane);
        const r240Sq = 240 * 240;
        for (const en of state.enemies) {
          if (en.hp > 0 && distSq(en.x, en.y, p.x, p.y) <= r240Sq) damageEnemy(en, 130, true, 'relic');
        }
        addFloatingText(p.x, p.y - 34, 'ASTRAL NOVA +12 HP!', '#c084fc', 11);
      }
    }

    // 16. OVERLORD OMEGA LASER (sweeping forward beam every 5s for 1.2s)
    if (hasRelicOpt('omega_beam')) {
      if (rfx.omegaBeamTimer > 0) {
        rfx.omegaBeamTimer = Math.max(0, rfx.omegaBeamTimer - dt);
        const fwd = p.heading || -Math.PI / 2;
        const bx2 = p.x + Math.cos(fwd) * 560, by2 = p.y + Math.sin(fwd) * 560;
        const vx = bx2 - p.x, vy = by2 - p.y, len2 = vx * vx + vy * vy || 1;
        for (const en of state.enemies) {
          if (en.hp <= 0) continue;
          const t = Math.max(0, Math.min(1, ((en.x - p.x) * vx + (en.y - p.y) * vy) / len2));
          const px = p.x + vx * t, py = p.y + vy * t;
          const hr = (en.radius || 22) + 26;
          if (distSq(en.x, en.y, px, py) <= hr * hr) {
            if (!en._omegaTick || (state.time - en._omegaTick) > 0.14) {
              en._omegaTick = state.time;
              damageEnemy(en, 40, true, 'relic');
            }
          }
        }
      } else {
        tm.omegaCd -= dt;
        if (tm.omegaCd <= 0) {
          tm.omegaCd = 5.0;
          rfx.omegaBeamTimer = 1.2;
          addFloatingText(p.x, p.y - 34, 'OMEGA LASER!', '#fde047', 12);
        }
      }
    }

    // Update Fire Pools & Enemy Burn / Freeze / Sonar Timers
    for (let i = rfx.firePools.length - 1; i >= 0; i--) {
      const fp = rfx.firePools[i];
      fp.life -= dt;
      fp.tick -= dt;
      if (fp.tick <= 0) {
        fp.tick = 0.25;
        for (const en of state.enemies) {
          if (en.hp > 0 && Math.hypot(en.x - fp.x, en.y - fp.y) <= fp.radius + (en.radius || 16)) {
            damageEnemy(en, 14, true, 'relic');
          }
        }
      }
      if (fp.life <= 0) rfx.firePools.splice(i, 1);
    }

    for (const en of state.enemies) {
      if (en.hp <= 0) continue;
      if (en.sonarMarkTimer > 0) en.sonarMarkTimer = Math.max(0, en.sonarMarkTimer - dt);
      if (en.sonarSlowTimer > 0) en.sonarSlowTimer = Math.max(0, en.sonarSlowTimer - dt);
      if (en.freezeTimer > 0) en.freezeTimer = Math.max(0, en.freezeTimer - dt);
      if (en.staggerTimer > 0) en.staggerTimer = Math.max(0, en.staggerTimer - dt);
      if (en.burnTimer > 0) {
        en.burnTimer = Math.max(0, en.burnTimer - dt);
        en._burnTick = (en._burnTick || 0) - dt;
        if (en._burnTick <= 0) {
          en._burnTick = 0.35;
          damageEnemy(en, Math.max(4, Math.round((en.burnDps || 32) * 0.35)), true, 'relic');
        }
      }
    }

    // Decay visual arcs & beams
    for (let i = rfx.arcs.length - 1; i >= 0; i--) {
      rfx.arcs[i].life -= dt;
      if (rfx.arcs[i].life <= 0) rfx.arcs.splice(i, 1);
    }
    for (let i = rfx.beams.length - 1; i >= 0; i--) {
      rfx.beams[i].life -= dt;
      if (rfx.beams[i].life <= 0) rfx.beams.splice(i, 1);
    }
  }

  return {
    fireRelicHomingBolt,
    triggerMachBoomShockwave,
    triggerRelicOnSwap,
    triggerRelicOnHit,
    triggerRelicOnKill,
    updateRelicPowers
  };
}
