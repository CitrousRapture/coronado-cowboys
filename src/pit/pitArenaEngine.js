// ============================================================
// THE PIT: N-PLAYER INDIAN OCEAN ARENA RENDERER, HUD & SPOILS CONTROLLER
// ============================================================
// Renders 1v1 Duel, 8-Jet FFA, 16-Jet Royale, and 4v4 Squadron TDM using the
// shared authoritative `pitMatchSim.js` engine.

import { getCardCrushDust } from './cardSchema.js';
import { PIT_NM_TO_PX, isInsidePitStormSafeZone } from './pitStormSystem.js';
import { areFightersHostile, findNearestHostileFighter } from './pitCombatBalance.js';
import { createPitMatchState, stepPitMatch } from './pitMatchSim.js';
import { renderPitTradingCardHtml } from './pitHubView.js';
import {
  PIT_BINDER_CAP,
  resolvePinkSlipVictory,
  resolvePinkSlipDefeat
} from './cardVault.js';

export { createPitMatchState, stepPitMatch };

function drawTopDownCarrier(ctx, c, isSafe) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.heading + Math.PI / 2);

  ctx.fillStyle = 'rgba(224, 242, 254, 0.14)';
  ctx.beginPath();
  ctx.moveTo(-22, 70);
  ctx.lineTo(22, 70);
  ctx.lineTo(36, 175);
  ctx.lineTo(-36, 175);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = isSafe ? c.color : '#64748b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -88);
  ctx.lineTo(22, -62);
  ctx.lineTo(29, 76);
  ctx.lineTo(-29, 76);
  ctx.lineTo(-24, -62);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(-4, -74);
  ctx.lineTo(-10, 66);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#334155';
  ctx.fillRect(10, -24, 12, 34);
  ctx.fillStyle = c.color;
  ctx.fillRect(13, -16, 6, 6);
  ctx.restore();

  if (isSafe) {
    ctx.save();
    ctx.strokeStyle = c.color;
    ctx.globalAlpha = 0.24;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.ciwsRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }
}

function drawArenaJet(ctx, jet, isLocal, isAlly, isGhost, elapsed) {
  ctx.save();
  ctx.translate(jet.x, jet.y);

  // Subtle shadow offset
  ctx.save();
  ctx.translate(8, 12);
  ctx.rotate(jet.heading + Math.PI / 2);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(20, 8);
  ctx.lineTo(0, 16);
  ctx.lineTo(-20, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.rotate(jet.heading + Math.PI / 2);
  const rollScaleX = jet.rollTimer > 0 ? Math.cos((jet.rollTimer / 0.38) * Math.PI * 2) : 1;
  ctx.scale(Math.max(0.22, Math.abs(rollScaleX)) * (1 - Math.abs(jet.bank) * 0.14), 1);

  if (isGhost) ctx.globalAlpha = 0.36;

  if (jet.abActive && !isGhost) {
    const fl = 14 + Math.sin(elapsed * 48) * 5;
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(-7, 15); ctx.lineTo(-4, 15 + fl); ctx.lineTo(-1, 15);
    ctx.moveTo(1, 15); ctx.lineTo(4, 15 + fl); ctx.lineTo(7, 15);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(-6, 15); ctx.lineTo(-4, 15 + fl * 0.55); ctx.lineTo(-2, 15);
    ctx.moveTo(2, 15); ctx.lineTo(4, 15 + fl * 0.55); ctx.lineTo(6, 15);
    ctx.fill();
  }

  const bodyCol = jet.hitFlash > 0 ? '#ffffff' : (isLocal ? '#f8fafc' : (isAlly ? '#bae6fd' : '#fca5a5'));
  const accent = isLocal ? '#34d399' : (isAlly ? '#38bdf8' : '#f43f5e');
  ctx.fillStyle = bodyCol;
  ctx.strokeStyle = jet.hasDevilsAnvil ? '#fde047' : accent;
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(5, -8);
  ctx.lineTo(24, 4);
  ctx.lineTo(20, 11);
  ctx.lineTo(7, 8);
  ctx.lineTo(11, 18);
  ctx.lineTo(4, 18);
  ctx.lineTo(0, 13);
  ctx.lineTo(-4, 18);
  ctx.lineTo(-11, 18);
  ctx.lineTo(-7, 8);
  ctx.lineTo(-20, 11);
  ctx.lineTo(-24, 4);
  ctx.lineTo(-5, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = jet.overchargeTimer > 0 ? '#fde047' : accent;
  ctx.beginPath();
  ctx.ellipse(0, -8, 2.6, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Callsign + compact HP bar over non-local jets
  if (!isLocal) {
    ctx.save();
    if (isGhost) {
      ctx.strokeStyle = isAlly ? 'rgba(56, 189, 248, 0.55)' : 'rgba(244, 63, 94, 0.65)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(jet.x, jet.y, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const barW = 36;
    const hpFrac = Math.max(0, Math.min(1, jet.hp / Math.max(1, jet.maxHp)));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
    ctx.fillRect(jet.x - barW / 2, jet.y - 34, barW, 4);
    ctx.fillStyle = isAlly ? '#38bdf8' : '#f43f5e';
    ctx.fillRect(jet.x - barW / 2, jet.y - 34, barW * hpFrac, 4);

    ctx.font = '800 8px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isAlly ? '#7dd3fc' : '#fda4af';
    const tag = isGhost ? `${jet.callsign} • ${jet.plane === 1 ? 'A20' : 'DECK'}` : jet.callsign;
    ctx.fillText(tag, jet.x, jet.y - 38);
    ctx.restore();
  }

  // Subtle golden bounty indicator when a jet is carrying collected pink-slip cards
  const heldCount = Array.isArray(jet.collectedCards) ? jet.collectedCards.length : 0;
  if (heldCount > 0) {
    ctx.save();
    ctx.font = '900 8px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`★ ${heldCount} ${heldCount === 1 ? 'CARD' : 'CARDS'}`, jet.x, jet.y - (isLocal ? 32 : 49));
    ctx.restore();
  }
}

export function createPitArenaController({
  getVault,
  saveVault,
  audio,
  onReturnToHub
}) {
  let activeMatch = null;
  let activeTransport = null;
  let localId = 'p1';
  let localStakedCard = null;
  let rafId = null;
  let lastTs = 0;
  let snapAccum = 0;
  let resolvedMatchResult = null;
  let spectateIdx = 0;
  let localDefeatApplied = false;
  const keys = {};
  const edgeFlags = { swap: false, flare: false };

  const getEl = (id) => document.getElementById(id);

  function getAliveFighters(match) {
    if (!match) return [];
    return match.playerOrder.map((id) => match.fighters[id]).filter((f) => f && f.hp > 0);
  }

  function getCameraTarget(match) {
    const me = match.fighters[localId] || match.fighters[match.playerOrder[0]];
    if (me && me.hp > 0) return me;
    const alive = getAliveFighters(match);
    if (alive.length === 0) return me;
    const idx = ((spectateIdx % alive.length) + alive.length) % alive.length;
    return alive[idx];
  }

  function onKeyDown(ev) {
    if (!activeMatch) return;
    keys[ev.code] = true;
    if (!ev.repeat) {
      if (ev.code === 'KeyE') { ev.preventDefault(); edgeFlags.swap = true; }
      if (ev.code === 'KeyF' || ev.code === 'Space') { ev.preventDefault(); edgeFlags.flare = true; }
      if (ev.code === 'Escape') { ev.preventDefault(); abortMatch(); }
    }
  }

  function onKeyUp(ev) {
    keys[ev.code] = false;
  }

  function sampleLocalInput() {
    let ix = 0;
    let iy = 0;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    const m = Math.hypot(ix, iy);
    if (m > 1) { ix /= m; iy /= m; }
    const out = {
      ix, iy,
      ab: Boolean(keys.ShiftLeft || keys.ShiftRight),
      swap: edgeFlags.swap,
      flare: edgeFlags.flare,
      fire: true
    };
    edgeFlags.swap = false;
    edgeFlags.flare = false;
    return out;
  }

  function syncArenaHud(match) {
    const me = match.fighters[localId] || match.fighters[match.playerOrder[0]];
    const opp = findNearestHostileFighter(me, match.fighters)
      || match.playerOrder.map((id) => match.fighters[id]).find((f) => f && f.id !== me.id)
      || me;
    const st = match.storm;

    const mins = Math.floor(match.elapsed / 60);
    const secs = String(Math.floor(match.elapsed % 60)).padStart(2, '0');
    const clockEl = getEl('pitHudClock');
    const phaseEl = getEl('pitHudStormPhase');
    const radEl = getEl('pitHudStormRadius');
    const aliveEl = getEl('pitHudAliveCount');
    const feedEl = getEl('pitHudKillFeed');

    if (clockEl) clockEl.textContent = `${mins}:${secs}`;
    if (phaseEl) {
      phaseEl.textContent = st.phaseLabel;
      phaseEl.style.color = (st.phase === 'sudden_death' || st.phase === 'wandering') ? '#fda4af' : '#fde047';
    }
    if (radEl) radEl.textContent = `RING ${st.radiusNM.toFixed(1)} NM`;

    if (aliveEl) {
      const all = match.playerOrder.map((id) => match.fighters[id]).filter(Boolean);
      const alive = all.filter((f) => f.hp > 0);
      if (match.teamBased) {
        const b = alive.filter((f) => f.team === 'blue').length;
        const r = alive.filter((f) => f.team === 'red').length;
        aliveEl.textContent = `BLUE ${b} vs RED ${r}`;
      } else {
        aliveEl.textContent = `${match.modeLabel} • ALIVE ${alive.length}/${all.length}`;
      }
    }

    if (feedEl) {
      const lines = (match.killFeed || []).slice(0, 4);
      feedEl.innerHTML = lines.map((l) => (
        `<div class="px-2 py-0.5 rounded bg-slate-950/80 border border-slate-700/70 font-arcade text-[8px] font-bold tracking-wider" style="color:${l.color || '#fde047'}">${l.text}</div>`
      )).join('');
    }

    const myName = getEl('pitHudMyName');
    const myHpBar = getEl('pitHudMyHpBar');
    const myHpTxt = getEl('pitHudMyHpTxt');
    const myAbBar = getEl('pitHudMyAbBar');
    const myAlt = getEl('pitHudMyAlt');
    const myFlr = getEl('pitHudMyFlares');
    if (myName) myName.textContent = me.hp > 0 ? `${me.title} (${me.kills || 0}K)` : `☠ SPLASHED • SPECTATING`;
    if (myHpBar) myHpBar.style.width = `${Math.max(0, (me.hp / Math.max(1, me.maxHp)) * 100).toFixed(1)}%`;
    if (myHpTxt) myHpTxt.textContent = `${Math.ceil(me.hp)} / ${me.maxHp}`;
    if (myAbBar) myAbBar.style.width = `${Math.max(0, me.abFuel).toFixed(0)}%`;
    if (myAlt) {
      myAlt.textContent = me.plane === 1 ? 'ANGELS 20 [E]' : 'HARD DECK [E]';
      myAlt.style.color = me.plane === 1 ? '#7dd3fc' : '#fde047';
    }
    if (myFlr) myFlr.textContent = `FLARES [F]: ${me.flares}`;

    const oppName = getEl('pitHudOppName');
    const oppHpBar = getEl('pitHudOppHpBar');
    const oppHpTxt = getEl('pitHudOppHpTxt');
    const oppAlt = getEl('pitHudOppAlt');
    if (oppName) oppName.textContent = match.playerOrder.length > 2 ? `NEAREST: ${opp.title}` : opp.title;
    if (oppHpBar) oppHpBar.style.width = `${Math.max(0, (opp.hp / Math.max(1, opp.maxHp)) * 100).toFixed(1)}%`;
    if (oppHpTxt) oppHpTxt.textContent = `${Math.ceil(opp.hp)} / ${opp.maxHp}`;
    if (oppAlt) oppAlt.textContent = opp.plane === 1 ? 'TGT: ANGELS 20' : 'TGT: HARD DECK';

    const banner = getEl('pitArenaBanner');
    if (banner) {
      if (match.bannerTimer > 0 && match.bannerText) {
        banner.textContent = match.bannerText;
        banner.style.color = match.bannerColor || '#fde047';
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    const specBar = getEl('pitSpectatorBar');
    const specLbl = getEl('pitSpectatorLbl');
    if (specBar) {
      const isEliminatedWatching = Boolean(me && me.hp <= 0 && match.status === 'active');
      specBar.classList.toggle('hidden', !isEliminatedWatching);
      if (isEliminatedWatching && specLbl) {
        const target = getCameraTarget(match);
        const potN = target && Array.isArray(target.collectedCards) ? target.collectedCards.length : 0;
        const potStr = potN > 0 ? ` • HOLDING ${potN} ${potN === 1 ? 'CARD' : 'CARDS'}` : '';
        specLbl.textContent = `☠ SHOT DOWN • SPECTATING ${target ? target.callsign : 'ARENA'}${potStr}`;
      }
    }
  }

  function renderArenaCanvas(match) {
    const canvas = getEl('pitArenaCanvas');
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth;
    const H = window.innerHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.scale(dpr, dpr);

    const me = match.fighters[localId] || match.fighters[match.playerOrder[0]];
    const camTarget = getCameraTarget(match);

    const shakeX = match.screenShake > 0 ? (Math.random() - 0.5) * match.screenShake : 0;
    const shakeY = match.screenShake > 0 ? (Math.random() - 0.5) * match.screenShake : 0;
    const camX = camTarget.x + shakeX;
    const camY = camTarget.y + shakeY;

    const oceanGrad = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, Math.max(W, H) * 0.8);
    oceanGrad.addColorStop(0, '#0a2744');
    oceanGrad.addColorStop(1, '#041224');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W * 0.5 - camX, H * 0.5 - camY);

    const gridStep = 140;
    const startX = Math.floor((camX - W * 0.6) / gridStep) * gridStep;
    const endX = camX + W * 0.6;
    const startY = Math.floor((camY - H * 0.6) / gridStep) * gridStep;
    const endY = camY + H * 0.6;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = startX; gx <= endX; gx += gridStep) { ctx.moveTo(gx, startY); ctx.lineTo(gx, endY); }
    for (let gy = startY; gy <= endY; gy += gridStep) { ctx.moveTo(startX, gy); ctx.lineTo(endX, gy); }
    ctx.stroke();

    // Carriers
    for (const car of match.carriers) {
      if (Math.abs(car.x - camX) > W * 0.9 || Math.abs(car.y - camY) > H * 0.9) continue;
      drawTopDownCarrier(ctx, car, isInsidePitStormSafeZone(match.storm, car.x, car.y));
    }

    // Mid-Ocean Pickups
    for (const pk of match.pickups) {
      const pulse = 1 + Math.sin(match.elapsed * 6) * 0.14;
      ctx.save();
      ctx.strokeStyle = pk.color;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, pk.r * pulse, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.font = '900 8px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = pk.color;
      ctx.fillText(pk.short, pk.x, pk.y + 3);
      ctx.restore();
    }

    // Shockwave Rings & Particles
    for (const rg of match.rings) {
      ctx.save();
      ctx.strokeStyle = rg.color;
      ctx.globalAlpha = Math.max(0, rg.life / rg.maxLife);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    for (const pt of match.particles) {
      ctx.save();
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tracers & Missiles
    for (const tr of match.tracers) {
      ctx.save();
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = tr.width;
      ctx.globalAlpha = Math.max(0, tr.life / tr.maxLife);
      ctx.beginPath();
      ctx.moveTo(tr.x1, tr.y1);
      ctx.lineTo(tr.x2, tr.y2);
      ctx.stroke();
      ctx.restore();
    }
    for (const pr of match.projectiles) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(Math.atan2(pr.vy, pr.vx));
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = pr.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(10, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4); ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (pr.targetId === localId) {
        ctx.save();
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, 13, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // All Alive Fighters
    for (const pid of match.playerOrder) {
      const f = match.fighters[pid];
      if (!f || f.hp <= 0 || pid === localId) continue;
      const isAlly = !areFightersHostile(me, f);
      drawArenaJet(ctx, f, false, isAlly, f.plane !== camTarget.plane, match.elapsed);
    }
    if (me && me.hp > 0) {
      drawArenaJet(ctx, me, true, true, false, match.elapsed);
    }

    // Floating Combat Text
    for (const ft of match.floatingTexts) {
      ctx.save();
      ctx.font = `900 ${ft.size}px Orbitron, monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Shrinking Crimson Storm Wall
    const st = match.storm;
    ctx.save();
    ctx.fillStyle = (st.phase === 'sudden_death' || st.phase === 'wandering')
      ? 'rgba(190, 18, 60, 0.30)'
      : 'rgba(159, 18, 57, 0.22)';
    ctx.beginPath();
    ctx.rect(camX - W, camY - H, W * 2, H * 2);
    ctx.arc(st.centerX, st.centerY, st.radiusPx, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    ctx.strokeStyle = (st.phase === 'sudden_death' || st.phase === 'wandering') ? '#fb7185' : '#f43f5e';
    ctx.lineWidth = 4;
    ctx.setLineDash([18, 10]);
    ctx.lineDashOffset = -match.elapsed * 45;
    ctx.beginPath();
    ctx.arc(st.centerX, st.centerY, st.radiusPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore(); // end world transform

    // Off-screen Nearest Hostile Chevron
    const nearestHostile = findNearestHostileFighter(camTarget, match.fighters);
    if (nearestHostile && nearestHostile.hp > 0) {
      const oppSX = W * 0.5 + (nearestHostile.x - camX);
      const oppSY = H * 0.5 + (nearestHostile.y - camY);
      if (oppSX < 40 || oppSX > W - 40 || oppSY < 40 || oppSY > H - 40) {
        const ang = Math.atan2(nearestHostile.y - camTarget.y, nearestHostile.x - camTarget.x);
        const edgeR = Math.min(W, H) * 0.40;
        const ix = W * 0.5 + Math.cos(ang) * edgeR;
        const iy = H * 0.5 + Math.sin(ang) * edgeR;
        ctx.save();
        ctx.translate(ix, iy);
        ctx.rotate(ang);
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.moveTo(12, 0); ctx.lineTo(-7, -7); ctx.lineTo(-4, 0); ctx.lineTo(-7, 7); ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.font = '800 9px Orbitron, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fda4af';
        ctx.fillText(`${(Math.hypot(nearestHostile.x - camTarget.x, nearestHostile.y - camTarget.y) / PIT_NM_TO_PX).toFixed(1)} NM`, ix, iy - 13);
      }
    }

    // Top-Center Tactical Mini-Radar (auto-scaled to mode openRadiusNM!)
    const radR = 56;
    const radCX = W * 0.5;
    const radCY = 114;
    const mapMaxPx = ((st.openRadiusNM || 16) + 2.0) * PIT_NM_TO_PX;
    const radScale = (radR - 5) / mapMaxPx;
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(radCX, radCY, radR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(radCX + st.centerX * radScale, radCY + st.centerY * radScale, Math.max(4, st.radiusPx * radScale), 0, Math.PI * 2);
    ctx.stroke();

    for (const car of match.carriers) {
      ctx.fillStyle = car.color;
      ctx.fillRect(radCX + car.x * radScale - 2, radCY + car.y * radScale - 2, 4, 4);
    }
    for (const pk of match.pickups) {
      ctx.fillStyle = pk.color;
      ctx.beginPath();
      ctx.arc(radCX + pk.x * radScale, radCY + pk.y * radScale, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const pid of match.playerOrder) {
      const f = match.fighters[pid];
      if (!f || f.hp <= 0) continue;
      ctx.fillStyle = pid === localId ? '#34d399' : (!areFightersHostile(me, f) ? '#38bdf8' : '#f43f5e');
      ctx.beginPath();
      ctx.arc(radCX + f.x * radScale, radCY + f.y * radScale, pid === localId ? 3.8 : 3.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.restore();
  }

  function applyLocalDefeatOnce() {
    if (localDefeatApplied || !localStakedCard) return;
    localDefeatApplied = true;
    const vault = getVault();
    resolvePinkSlipDefeat(vault, localStakedCard.id);
    saveVault(vault);
  }

  function showPostMatchOverlay({ didWin, myCard, spoilsCards = [], elapsed, damageDealt, kills = 0, modeLabel = '1V1 DUEL', receiptSig = null }) {
    const ov = getEl('pitPostMatchOverlay');
    const badge = getEl('pitPostBadge');
    const title = getEl('pitPostTitle');
    const sub = getEl('pitPostSub');
    const cardWrap = getEl('pitPostCardPreview');
    const actionsWrap = getEl('pitPostActions');
    const statusEl = getEl('pitPostStatus');
    if (!ov) return;

    getEl('pitSpectatorBar')?.classList.add('hidden');
    const vault = getVault();
    const mins = Math.floor((elapsed || 0) / 60);
    const secs = String(Math.floor((elapsed || 0) % 60)).padStart(2, '0');
    const queue = (spoilsCards && spoilsCards.length ? spoilsCards : [myCard]).filter(Boolean);
    resolvedMatchResult = { didWin, myCard, queue, index: 0, claimed: 0, crushed: 0, dustTotal: 0, winCounted: false };

    if (didWin) {
      const renderSpoilsStep = () => {
        const idx = resolvedMatchResult.index;
        const total = queue.length;
        if (idx >= total) {
          if (badge) badge.textContent = `★ ${modeLabel} COMPLETE • SPOILS RESOLVED ★`;
          if (title) { title.textContent = 'ALL SPOILS COLLECTED!'; title.style.color = '#34d399'; }
          if (sub) sub.textContent = `Claimed ${resolvedMatchResult.claimed} card${resolvedMatchResult.claimed === 1 ? '' : 's'} • Crushed ${resolvedMatchResult.crushed} for +${resolvedMatchResult.dustTotal} Card Dust.`;
          if (statusEl) statusEl.textContent = `Binder: ${vault.cards.length} / ${PIT_BINDER_CAP} Cards • Total Dust: ${vault.cardDust}`;
          if (actionsWrap) {
            actionsWrap.innerHTML = `<button type="button" id="pitPostDoneBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">RETURN TO PIT VAULT ▶</button>`;
            getEl('pitPostDoneBtn')?.addEventListener('click', () => closeArenaToHub());
          }
          return;
        }

        const currentCard = queue[idx];
        const remaining = total - idx;
        const crushDust = currentCard && !currentCard.isRental ? getCardCrushDust(currentCard) : 20;
        const remainingCrushTotal = queue.slice(idx).reduce((sum, c) => sum + (c && !c.isRental ? getCardCrushDust(c) : 20), 0);
        const binderFull = vault.cards.length >= PIT_BINDER_CAP;

        if (badge) {
          const potProgress = total > 1 ? ` • CARD ${idx + 1} OF ${total}` : '';
          badge.textContent = `★ ${modeLabel} VICTORY • PINK-SLIP SPOILS${potProgress}${receiptSig ? ` • #${receiptSig.slice(0, 6).toUpperCase()}` : ''} ★`;
        }
        if (title) {
          title.textContent = total > 1 ? `POT WINNER! ${remaining} CARD${remaining === 1 ? '' : 'S'} TO RESOLVE` : 'SPLASHED! CLAIM YOUR SPOILS';
          title.style.color = '#fde047';
        }
        if (sub) {
          sub.textContent = `Time ${mins}:${secs} • ${kills} Kills • ${Math.round(damageDealt || 0)} Damage • Claim or crush each collected match card.`;
        }
        if (cardWrap) cardWrap.innerHTML = renderPitTradingCardHtml(currentCard, { compact: false, showActions: false });
        if (actionsWrap) {
          const primaryBtns = currentCard.isRental
            ? `<button type="button" id="pitPostCrushBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">⚡ COLLECT LOANER BOUNTY (+20 DUST)</button>`
            : `
              <button type="button" id="pitPostClaimBtn" ${binderFull ? 'disabled' : ''} class="btn-emerald flex-1 py-3 px-4 rounded-xl font-arcade text-xs font-black tracking-wider text-white cursor-pointer ${binderFull ? 'opacity-45 cursor-not-allowed' : ''}">
                ${binderFull ? `BINDER FULL (${PIT_BINDER_CAP}/${PIT_BINDER_CAP})` : '★ CLAIM CARD'}
              </button>
              <button type="button" id="pitPostCrushBtn" class="btn-danger flex-1 py-3 px-4 rounded-xl font-arcade text-xs font-black tracking-wider text-rose-100 cursor-pointer">
                💥 CRUSH (+${crushDust} DUST)
              </button>
            `;
          const crushAllBtn = remaining > 1
            ? `<button type="button" id="pitPostCrushAllBtn" class="w-full py-2 rounded-lg bg-slate-900/90 hover:bg-rose-950/80 border border-rose-500/50 font-arcade text-[9.5px] font-black text-rose-200 cursor-pointer">💥 CRUSH ALL ${remaining} REMAINING (+${remainingCrushTotal} DUST)</button>`
            : '';
          actionsWrap.innerHTML = `<div class="w-full flex flex-col gap-2"><div class="flex flex-wrap gap-2">${primaryBtns}</div>${crushAllBtn}</div>`;
        }
        if (statusEl) {
          statusEl.textContent = binderFull
            ? 'Your 24-card binder is full. Crush remaining spoils for Card Dust.'
            : `Binder Space: ${vault.cards.length} / ${PIT_BINDER_CAP} slots used • Dust: ${vault.cardDust}`;
        }

        getEl('pitPostClaimBtn')?.addEventListener('click', () => {
          const res = resolvePinkSlipVictory(vault, currentCard, 'claim', { countWin: !resolvedMatchResult.winCounted });
          if (res.ok) {
            resolvedMatchResult.winCounted = true;
            resolvedMatchResult.claimed += 1;
            resolvedMatchResult.index += 1;
            saveVault(vault);
            if (audio && audio.cardMint) audio.cardMint();
            renderSpoilsStep();
          }
        });

        getEl('pitPostCrushBtn')?.addEventListener('click', () => {
          const res = resolvePinkSlipVictory(vault, currentCard, 'crush', { countWin: !resolvedMatchResult.winCounted });
          if (res.ok) {
            resolvedMatchResult.winCounted = true;
            resolvedMatchResult.crushed += 1;
            resolvedMatchResult.dustTotal += (res.dustGained || 0);
            resolvedMatchResult.index += 1;
            saveVault(vault);
            if (audio && audio.cardCrush) audio.cardCrush();
            renderSpoilsStep();
          }
        });

        getEl('pitPostCrushAllBtn')?.addEventListener('click', () => {
          while (resolvedMatchResult.index < queue.length) {
            const c = queue[resolvedMatchResult.index];
            const res = resolvePinkSlipVictory(vault, c, 'crush', { countWin: !resolvedMatchResult.winCounted });
            resolvedMatchResult.winCounted = true;
            if (res.ok) {
              resolvedMatchResult.crushed += 1;
              resolvedMatchResult.dustTotal += (res.dustGained || 0);
            }
            resolvedMatchResult.index += 1;
          }
          saveVault(vault);
          if (audio && audio.cardCrush) audio.cardCrush();
          renderSpoilsStep();
        });
      };

      renderSpoilsStep();
    } else {
      applyLocalDefeatOnce();
      if (badge) badge.textContent = `☠ SHOT DOWN IN ${modeLabel} ☠`;
      if (title) { title.textContent = 'MAYDAY! PINK-SLIP LOST'; title.style.color = '#fb7185'; }
      if (sub) {
        sub.textContent = myCard && myCard.isRental
          ? `Time ${mins}:${secs} • ${kills} Kills • Stock Cadet Loaner protected from theft.`
          : `Time ${mins}:${secs} • ${kills} Kills • "${myCard.title}" was claimed by the match winner.`;
      }
      if (cardWrap) cardWrap.innerHTML = renderPitTradingCardHtml(myCard, { compact: false, showActions: false });
      if (actionsWrap) {
        actionsWrap.innerHTML = `<button type="button" id="pitPostDoneBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">RETURN TO PIT VAULT ▶</button>`;
        getEl('pitPostDoneBtn')?.addEventListener('click', () => closeArenaToHub());
      }
      if (statusEl) statusEl.textContent = `Remaining Binder Cards: ${vault.cards.length} / ${PIT_BINDER_CAP} (Loaner always available at 0 cards).`;
    }

    ov.classList.remove('hidden');
    ov.classList.add('flex');
  }

  function cleanupLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    if (activeTransport) { activeTransport.close(); activeTransport = null; }
  }

  function closeArenaToHub() {
    cleanupLoop();
    activeMatch = null;
    getEl('pitArenaOverlay')?.classList.add('hidden');
    getEl('pitArenaWaitBanner')?.classList.add('hidden');
    getEl('pitSpectatorBar')?.classList.add('hidden');
    getEl('pitPostMatchOverlay')?.classList.add('hidden');
    getEl('pitPostMatchOverlay')?.classList.remove('flex');
    if (onReturnToHub) onReturnToHub();
  }

  function abortMatch() {
    if (activeMatch && activeMatch.fighters && activeMatch.fighters[localId] && activeMatch.fighters[localId].hp <= 0) {
      applyLocalDefeatOnce();
    }
    closeArenaToHub();
  }

  function pickTopSpoilsCards(match, myId) {
    const mine = match.fighters[myId];
    const myCardId = mine && mine.card ? mine.card.id : null;
    if (Array.isArray(match.winnerSpoilsCards) && match.winnerSpoilsCards.length > 0) {
      return match.winnerSpoilsCards.filter((c) => c && c.id !== myCardId);
    }
    const defeated = (match.defeatedCards || [])
      .map((d) => d.card)
      .filter((c) => c && c.id !== myCardId);
    if (defeated.length > 0) {
      return defeated.sort((a, b) => (b.powerScore || 0) - (a.powerScore || 0));
    }
    return match.playerOrder
      .map((id) => match.fighters[id])
      .filter((f) => f && f.id !== myId && f.card)
      .map((f) => f.card)
      .sort((a, b) => (b.powerScore || 0) - (a.powerScore || 0));
  }

  function startMatch({ localCard, transport }) {
    cleanupLoop();
    activeTransport = transport;
    localStakedCard = localCard;
    localId = transport.localPlayerId || (transport.role === 'guest' ? 'p2' : 'p1');
    spectateIdx = 0;
    localDefeatApplied = false;
    getEl('pitSpectatorBar')?.classList.add('hidden');

    const arenaOv = getEl('pitArenaOverlay');
    const waitBanner = getEl('pitArenaWaitBanner');
    if (arenaOv) arenaOv.classList.remove('hidden');

    if (waitBanner) {
      if (transport.kind === 'local_ai') {
        waitBanner.classList.add('hidden');
      } else {
        waitBanner.classList.remove('hidden');
        waitBanner.innerHTML = `
          <div class="font-arcade text-xs text-amber-200 tracking-widest mb-2">CONNECTING TO ROOM "${transport.roomCode}"...</div>
          <button type="button" id="pitWaitExitBtn" class="btn-navy px-4 py-1.5 rounded-lg font-arcade text-[10px] font-black text-slate-300 cursor-pointer">CANCEL</button>
        `;
        getEl('pitWaitExitBtn')?.addEventListener('click', () => closeArenaToHub());
      }
    }

    if (typeof transport.onStatus === 'function') {
      transport.onStatus((statusMsg) => {
        if (waitBanner && !activeMatch) {
          waitBanner.classList.remove('hidden');
          waitBanner.innerHTML = `
            <div class="font-arcade text-xs text-amber-300 tracking-wider mb-1.5 animate-pulse">⚡ ${statusMsg}</div>
            <div class="font-arcade text-[9.5px] text-slate-400 mb-3">ROOM "${transport.roomCode}" • STAY ON DECK, AUTO-RECONNECTING</div>
            <button type="button" id="pitWaitExitBtn" class="btn-navy px-4 py-1.5 rounded-lg font-arcade text-[10px] font-black text-slate-300 cursor-pointer">CANCEL</button>
          `;
          getEl('pitWaitExitBtn')?.addEventListener('click', () => closeArenaToHub());
        }
      });
    }

    transport.onError((msg) => {
      if (waitBanner) {
        waitBanner.classList.remove('hidden');
        waitBanner.innerHTML = `
          <div class="font-arcade text-xs text-rose-300 mb-2">⚠ ${msg}</div>
          <button type="button" id="pitWaitExitBtn" class="btn-navy px-4 py-1.5 rounded-lg font-arcade text-[10px] font-black text-sky-200 cursor-pointer">RETURN TO PIT VAULT</button>
        `;
        getEl('pitWaitExitBtn')?.addEventListener('click', () => closeArenaToHub());
      }
    });

    transport.onLobbyUpdate((lobby) => {
      localId = lobby.yourPlayerId || localId;
      if (!waitBanner) return;
      waitBanner.classList.remove('hidden');
      const rows = (lobby.players || []).map((pl) => (
        `<div class="flex items-center justify-between gap-4 px-2.5 py-1 rounded bg-slate-900/90 border border-slate-700 text-[10px] font-arcade">
          <span class="text-sky-200">${pl.callsign} ${pl.isHost ? '★ HOST' : ''}</span>
          <span class="text-amber-300">${pl.cardTitle} (PWR ${pl.powerScore})</span>
        </div>`
      )).join('');
      const count = (lobby.players || []).length;
      const hasEmptySlots = count < lobby.maxPlayers;
      const hostControls = lobby.isHost
        ? (count >= 2
            ? `<button type="button" id="pitWsLaunchHumansBtn" class="btn-catapult px-4 py-2 rounded-lg font-arcade text-[10px] font-black tracking-widest cursor-pointer">⚡ LAUNCH HUMANS (${count}P)</button>
               ${hasEmptySlots ? `<button type="button" id="pitWsLaunchAiBtn" class="btn-emerald px-3.5 py-2 rounded-lg font-arcade text-[9.5px] font-black text-emerald-100 border cursor-pointer">+ AI FILL (${lobby.maxPlayers} JETS)</button>` : ''}`
            : `<button type="button" id="pitWsLaunchAiBtn" class="btn-catapult px-4 py-2 rounded-lg font-arcade text-[10px] font-black tracking-widest cursor-pointer">⚡ LAUNCH + AI (${lobby.maxPlayers} JETS)</button>`)
        : '<span class="font-arcade text-[9px] text-emerald-300">WAITING FOR HOST TO LAUNCH...</span>';

      waitBanner.innerHTML = `
        <div class="font-arcade text-xs text-amber-300 tracking-widest mb-1">ONLINE ROOM "${lobby.roomCode}" • ${lobby.modeLabel}</div>
        <div class="font-arcade text-[9.5px] text-slate-300 mb-2.5">CONNECTED PILOTS: ${count} / ${lobby.maxPlayers}${count < 2 && lobby.isHost ? ' • SHARE INVITE FOR HUMANS-ONLY LAUNCH' : ''}</div>
        <div class="space-y-1 mb-3 text-left max-w-sm mx-auto">${rows}</div>
        <div class="flex flex-wrap items-center justify-center gap-2">
          ${hostControls}
          <button type="button" id="pitWsCopyInviteBtn" class="btn-navy px-3 py-2 rounded-lg font-arcade text-[9.5px] font-black text-sky-200 border border-sky-400/50 cursor-pointer">📋 COPY INVITE</button>
          <button type="button" id="pitWaitExitBtn" class="btn-navy px-3 py-2 rounded-lg font-arcade text-[9.5px] font-bold text-slate-300 cursor-pointer">LEAVE</button>
        </div>
      `;
      getEl('pitWsLaunchHumansBtn')?.addEventListener('click', () => transport.requestLaunchMatch(false));
      getEl('pitWsLaunchAiBtn')?.addEventListener('click', () => transport.requestLaunchMatch(true));
      getEl('pitWsCopyInviteBtn')?.addEventListener('click', () => {
        try {
          const base = `${window.location.origin}${window.location.pathname}`;
          const qs = new URLSearchParams({
            pitServer: transport.serverUrl || '',
            pitRoom: lobby.roomCode,
            pitMode: lobby.modeId || 'ffa_4'
          });
          const link = `${base}?${qs.toString()}`;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(link);
          }
          const btn = getEl('pitWsCopyInviteBtn');
          if (btn) {
            btn.textContent = '✓ INVITE COPIED!';
            setTimeout(() => { if (btn) btn.textContent = '📋 COPY INVITE'; }, 1800);
          }
        } catch (_) {}
      });
      getEl('pitWaitExitBtn')?.addEventListener('click', () => closeArenaToHub());
    });

    transport.onMatchReady(({ modeId, localPlayerId, entries }) => {
      localId = localPlayerId || localId;
      if (waitBanner) waitBanner.classList.add('hidden');
      activeMatch = createPitMatchState({ modeId, entries });
      lastTs = performance.now();
      snapAccum = 0;

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);

      const sfxHooks = {
        onHit: (kind) => { if (audio && audio.hit) audio.hit(kind === 'storm' ? 'gun' : kind); },
        onGunFire: (j) => { if (j.id === localId && audio && audio.vulcan) audio.vulcan(); },
        onMissileFire: (j) => { if (j.id === localId && audio && audio.foxTwo) audio.foxTwo(); },
        onFlare: (j) => { if (j.id === localId && audio && audio.chaff) audio.chaff(); },
        onSwap: (j) => { if (j.id === localId && audio && audio.planeSwap) audio.planeSwap(j.plane === 1); },
        onPickup: (_pk, j) => { if (j.id === localId && audio && audio.pickup) audio.pickup(3); },
        onKlaxon: () => { if (audio && audio.bossPhaseHorn) audio.bossPhaseHorn(); },
        onSplash: () => { if (audio && audio.explode) audio.explode(true); }
      };

      if (transport.role === 'guest' || transport.role === 'remote_client') {
        transport.onSnapshot((snap) => {
          if (snap) activeMatch = snap;
        });
        transport.onMatchEnd((res) => {
          const finalMatch = activeMatch;
          const myF = finalMatch && finalMatch.fighters && finalMatch.fighters[localId];
          const didWin = finalMatch && finalMatch.teamBased
            ? (myF && myF.team && res.winnerTeam === myF.team)
            : (res.winnerId === localId);
          const serverPot = Array.isArray(res.winnerSpoilsCards) && res.winnerSpoilsCards.length
            ? res.winnerSpoilsCards.filter((c) => c && c.id !== localStakedCard.id)
            : (res.defeatedCards || []).map((d) => d.card).filter((c) => c && c.id !== localStakedCard.id);
          cleanupLoop();
          showPostMatchOverlay({
            didWin,
            myCard: localStakedCard,
            spoilsCards: serverPot.length ? serverPot : (finalMatch ? pickTopSpoilsCards(finalMatch, localId) : []),
            elapsed: res.elapsed,
            damageDealt: myF ? myF.damageDealt : 0,
            kills: myF ? myF.kills : 0,
            modeLabel: finalMatch ? finalMatch.modeLabel : 'THE PIT',
            receiptSig: res.receiptSig || null
          });
        });
      }

      const tick = (now) => {
        if (!activeMatch) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
        lastTs = now;

        const myInput = sampleLocalInput();
        if (transport.role === 'host') {
          const remoteInputs = transport.sampleRemoteInputs(activeMatch);
          remoteInputs[localId] = myInput;
          stepPitMatch(activeMatch, remoteInputs, dt, sfxHooks);
          snapAccum += dt;
          if (snapAccum >= 0.033) {
            snapAccum = 0;
            transport.broadcastSnapshot(activeMatch);
          }
          if (activeMatch.status === 'finished') {
            const finalMatch = activeMatch;
            const myF = finalMatch.fighters[localId];
            const didWin = finalMatch.teamBased
              ? (myF && myF.team && finalMatch.winnerTeam === myF.team)
              : (finalMatch.winnerId === localId);
            const spoilsCards = pickTopSpoilsCards(finalMatch, localId);
            transport.sendMatchEnd({
              winnerId: finalMatch.winnerId,
              winnerTeam: finalMatch.winnerTeam,
              loserId: finalMatch.loserId,
              elapsed: finalMatch.elapsed,
              defeatedCards: finalMatch.defeatedCards,
              winnerSpoilsCards: finalMatch.winnerSpoilsCards || spoilsCards
            });
            cleanupLoop();
            showPostMatchOverlay({
              didWin,
              myCard: localStakedCard,
              spoilsCards,
              elapsed: finalMatch.elapsed,
              damageDealt: myF ? myF.damageDealt : 0,
              kills: myF ? myF.kills : 0,
              modeLabel: finalMatch.modeLabel
            });
            return;
          }
        } else {
          transport.sendLocalInput(myInput);
        }

        renderArenaCanvas(activeMatch);
        syncArenaHud(activeMatch);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    });
  }

  getEl('pitArenaExitBtn')?.addEventListener('click', () => {
    if (audio && audio.click) audio.click();
    abortMatch();
  });
  getEl('pitSpecPrevBtn')?.addEventListener('click', () => {
    if (audio && audio.click) audio.click();
    spectateIdx -= 1;
  });
  getEl('pitSpecNextBtn')?.addEventListener('click', () => {
    if (audio && audio.click) audio.click();
    spectateIdx += 1;
  });
  getEl('pitSpecLeaveBtn')?.addEventListener('click', () => {
    if (audio && audio.click) audio.click();
    abortMatch();
  });

  return {
    startMatch,
    abortMatch,
    getActiveMatch: () => activeMatch,
    debugTriggerVictory: (oppCard) => {
      cleanupLoop();
      const vault = getVault();
      const myCard = (vault && vault.cards && vault.cards[0]) || oppCard;
      showPostMatchOverlay({
        didWin: true,
        myCard,
        spoilsCards: [oppCard],
        elapsed: 64,
        damageDealt: 342,
        kills: 4,
        modeLabel: '8-JET FREE-FOR-ALL'
      });
    }
  };
}
