// ============================================================
// THE PIT: N-PLAYER INDIAN OCEAN ARENA RENDERER, HUD & SPOILS CONTROLLER
// ============================================================
// Renders 1v1 Duel, 8-Jet FFA, 16-Jet Royale, and 4v4 Squadron TDM using the
// shared authoritative `pitMatchSim.js` engine.

import { getCardCrushDust } from './cardSchema.js';
import { PIT_NM_TO_PX, isInsidePitStormSafeZone } from './pitStormSystem.js';
import { areFightersHostile, findNearestHostileFighter } from './pitCombatBalance.js';
import { createPitMatchState, stepPitMatch } from './pitMatchSim.js';
import { createPitNetSmoother } from './pitNetSmooth.js';
import { renderPitTradingCardHtml } from './pitHubView.js';
import {
  installPitDiagnosticsHooks,
  logPitEvent,
  setPitDiagMeta,
  copyPitDiagnosticsReport,
  computePitTouchStickVector
} from './pitDiagnostics.js';
import {
  PIT_BINDER_CAP,
  resolvePinkSlipVictory,
  resolvePinkSlipDefeat
} from './cardVault.js';
import {
  computeRelativePitInputVector,
  clampKeyboardYawSens,
  normalizeKeyboardSteerMode
} from '../engine/keyboardSteering.js';
import {
  drawSpriteSilhouetteShadow,
  drawBankedAircraftSprite
} from '../vfx/spriteBankShadow.js';
import { AIRCRAFT } from '../data/aircraft.js';
import {
  createJetTrailRegistry,
  drawHangingTrail2D,
  getJetTrailEntry,
  getTrailProfile,
  resetJetTrailRegistry,
  resolveAircraftNozzles,
  resolveStarboardDamageNozzle,
  stepJetTrailRegistry
} from '../vfx/AfterburnerTrailSystem.js';

const PIT_AIRCRAFT_BY_ID = Object.fromEntries(AIRCRAFT.map((a) => [a.id, a]));
const PIT_AMBIENT_WIND = Object.freeze({ vx: 24, vy: -10 });

function resolvePitAircraftCfg(jet) {
  const raw = (jet && jet.aircraftId) || 'f14';
  const norm = raw === 'fa18' ? 'f18' : raw;
  return PIT_AIRCRAFT_BY_ID[norm] || PIT_AIRCRAFT_BY_ID.f14;
}

function pitTrailScaleForJet(jet) {
  const altScale = (jet && jet.plane === 1) ? 1.06 : 0.90;
  return altScale * (56 / 68);
}

function pitTrailBankScaleForJet(jet) {
  const rollScaleX = (jet && jet.rollTimer > 0) ? Math.cos((jet.rollTimer / 0.38) * Math.PI * 2) : 1;
  return Math.max(0.24, Math.abs(rollScaleX)) * (1 - Math.abs((jet && jet.bank) || 0) * 0.12);
}

function rgbArrayToCss(col, fallback) {
  if (!Array.isArray(col) || col.length < 3) return fallback;
  const r = Math.round(Math.max(0, Math.min(1, col[0])) * 255);
  const g = Math.round(Math.max(0, Math.min(1, col[1])) * 255);
  const b = Math.round(Math.max(0, Math.min(1, col[2])) * 255);
  return `rgb(${r},${g},${b})`;
}

export { createPitMatchState, stepPitMatch };

// Preloaded real Coronado Cowboys Level-1 sprites (reused directly from public/assets/)
const PIT_SPRITE_PATHS = {
  carrier: 'assets/sprite_carrier.png',
  f14: 'assets/sprite_f14.png',
  f14_swept: 'assets/sprite_f14_swept.png',
  f14_belly: 'assets/sprite_f14_belly.png',
  f14_night: 'assets/sprite_f14_night.png',
  f14_swept_night: 'assets/sprite_f14_swept_night.png',
  fa18: 'assets/sprite_f18.png',
  fa18_night: 'assets/sprite_f18_night.png',
  a6: 'assets/sprite_a6.png',
  a6_night: 'assets/sprite_a6_night.png',
  f22: 'assets/sprite_f22.png',
  f22_night: 'assets/sprite_f22_night.png',
  f35: 'assets/sprite_f35.png',
  f35_night: 'assets/sprite_f35_night.png',
  sr71: 'assets/sprite_sr71.png',
  sr71_night: 'assets/sprite_sr71_night.png'
};

const pitSprites = {};
let pitSpritesLoaded = false;

function ensurePitSpritesLoaded() {
  if (pitSpritesLoaded || typeof Image === 'undefined') return;
  pitSpritesLoaded = true;
  for (const [key, src] of Object.entries(PIT_SPRITE_PATHS)) {
    const img = new Image();
    img.src = src;
    pitSprites[key] = img;
  }
}

function pickJetSprite(jet) {
  const air = (jet.aircraftId === 'f18' ? 'fa18' : jet.aircraftId) || 'f14';
  const isStealthTint = jet.card && (jet.card.rarity === 'classified' || jet.card.rarity === 'mythic');
  const isMidRoll = jet.rollTimer > 0.11 && jet.rollTimer < 0.27;
  if (air === 'f14') {
    if (isMidRoll && pitSprites.f14_belly && pitSprites.f14_belly.complete && pitSprites.f14_belly.naturalWidth > 0) {
      return pitSprites.f14_belly;
    }
    if (jet.abActive) {
      const swept = isStealthTint ? pitSprites.f14_swept_night : pitSprites.f14_swept;
      if (swept && swept.complete && swept.naturalWidth > 0) return swept;
    }
  }
  const key = isStealthTint && pitSprites[`${air}_night`] ? `${air}_night` : air;
  const img = pitSprites[key] || pitSprites.f14;
  return (img && img.complete && img.naturalWidth > 0) ? img : null;
}

let _pitOceanGradCache = { ctx: null, W: 0, H: 0, grad: null };
let _pitStormVigCache = { ctx: null, W: 0, H: 0, grad: null };
const _pitRosterBuf = [];

function drawIndianOceanSurface(ctx, W, H, camX, camY, elapsed) {
  // Rich sunlit Indian Ocean deep turquoise-to-navy backdrop (cached per viewport size)
  if (_pitOceanGradCache.ctx !== ctx || _pitOceanGradCache.W !== W || _pitOceanGradCache.H !== H || !_pitOceanGradCache.grad) {
    const oceanGrad = ctx.createRadialGradient(W * 0.5, H * 0.35, 60, W * 0.5, H * 0.55, Math.max(W, H) * 0.85);
    oceanGrad.addColorStop(0, '#0f4c6e');
    oceanGrad.addColorStop(0.55, '#09304d');
    oceanGrad.addColorStop(1, '#041628');
    _pitOceanGradCache = { ctx, W, H, grad: oceanGrad };
  }
  ctx.fillStyle = _pitOceanGradCache.grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle tactical ocean grid + scrolling sunlit wave whitecaps in world space
  ctx.save();
  ctx.translate(W * 0.5 - camX, H * 0.5 - camY);

  const gridStep = 140;
  const startX = Math.floor((camX - W * 0.65) / gridStep) * gridStep;
  const endX = camX + W * 0.65;
  const startY = Math.floor((camY - H * 0.65) / gridStep) * gridStep;
  const endY = camY + H * 0.65;

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = startX; gx <= endX; gx += gridStep) { ctx.moveTo(gx, startY); ctx.lineTo(gx, endY); }
  for (let gy = startY; gy <= endY; gy += gridStep) { ctx.moveTo(startX, gy); ctx.lineTo(endX, gy); }
  ctx.stroke();

  // Animated Indian Ocean wave swell streaks
  const cell = 110;
  const wx0 = Math.floor((camX - W * 0.6) / cell);
  const wx1 = Math.ceil((camX + W * 0.6) / cell);
  const wy0 = Math.floor((camY - H * 0.6) / cell);
  const wy1 = Math.ceil((camY + H * 0.6) / cell);
  ctx.lineCap = 'round';
  for (let gx = wx0; gx <= wx1; gx++) {
    for (let gy = wy0; gy <= wy1; gy++) {
      const h = Math.sin(gx * 12.9898 + gy * 78.233) * 43758.5453;
      const frac = h - Math.floor(h);
      if (frac < 0.42) continue;
      const px = gx * cell + (frac * 74) + Math.sin(elapsed * 0.9 + gy) * 10;
      const py = gy * cell + (((frac * 19.3) % 1) * 74);
      const shimmer = 0.06 + 0.07 * Math.sin(elapsed * 2.1 + gx * 1.7 + gy * 0.9);
      ctx.strokeStyle = `rgba(186, 230, 253, ${shimmer.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      const len = 18 + frac * 22;
      ctx.beginPath();
      ctx.moveTo(px - len * 0.5, py);
      ctx.quadraticCurveTo(px, py - 3.5, px + len * 0.5, py);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawMidAltitudeCloudLayer(ctx, W, H, camX, camY, elapsed, camPlane) {
  // Parallax cloud puffs suspended between Hard Deck (Plane 0) and Angels 20 (Plane 1)
  const parallax = 1.08;
  const cell = 420;
  const cx = camX * parallax - elapsed * 14;
  const cy = camY * parallax + elapsed * 6;
  const x0 = Math.floor((cx - W * 0.75) / cell);
  const x1 = Math.ceil((cx + W * 0.75) / cell);
  const y0 = Math.floor((cy - H * 0.75) / cell);
  const y1 = Math.ceil((cy + H * 0.75) / cell);

  ctx.save();
  ctx.translate(W * 0.5 - cx, H * 0.5 - cy);
  const baseAlpha = camPlane === 1 ? 0.14 : 0.19;
  for (let gx = x0; gx <= x1; gx++) {
    for (let gy = y0; gy <= y1; gy++) {
      const s = Math.sin(gx * 41.7 + gy * 97.3) * 19283.41;
      const r = s - Math.floor(s);
      if (r < 0.48) continue;
      const px = gx * cell + r * 260;
      const py = gy * cell + ((r * 31.7) % 1) * 260;
      const rad = 68 + r * 64;
      const grad = ctx.createRadialGradient(px, py, rad * 0.12, px, py, rad);
      grad.addColorStop(0, `rgba(226, 242, 255, ${baseAlpha})`);
      grad.addColorStop(0.6, `rgba(186, 220, 245, ${(baseAlpha * 0.45).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(186, 220, 245, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawTopDownCarrier(ctx, c, isSafe, elapsed = 0) {
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.rotate(c.heading + Math.PI / 2);

  // Foaming animated V-shaped bow & stern ocean wakes
  const wakePulse = Math.sin(elapsed * 3.2 + c.x * 0.01) * 6;
  const wakeGrad = ctx.createLinearGradient(0, 72, 0, 225);
  wakeGrad.addColorStop(0, 'rgba(224, 242, 254, 0.30)');
  wakeGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.12)');
  wakeGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
  ctx.fillStyle = wakeGrad;
  ctx.beginPath();
  ctx.moveTo(-24, 68);
  ctx.lineTo(24, 68);
  ctx.lineTo(44 + wakePulse * 0.5, 220 + wakePulse);
  ctx.lineTo(-44 - wakePulse * 0.5, 220 + wakePulse);
  ctx.closePath();
  ctx.fill();

  // Bow foam splash
  ctx.strokeStyle = 'rgba(240, 249, 255, 0.34)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -74);
  ctx.quadraticCurveTo(0, -104, 22, -74);
  ctx.stroke();

  const carImg = pitSprites.carrier;
  if (carImg && carImg.complete && carImg.naturalWidth > 0) {
    const drawH = 198;
    const drawW = Math.round(drawH * (carImg.naturalWidth / carImg.naturalHeight));
    // Lightweight offset deck shadow (avoids expensive per-frame canvas shadowBlur Gaussian pass)
    ctx.fillStyle = 'rgba(2, 6, 23, 0.36)';
    ctx.beginPath();
    ctx.roundRect(-drawW * 0.44 + 7, -drawH * 0.46 + 9, drawW * 0.88, drawH * 0.92, 14);
    ctx.fill();
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(carImg, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    // Blinking carrier deck strobes + ownership beacon
    const blink = Math.sin(elapsed * 5.2 + c.y) > 0.15;
    if (blink) {
      ctx.fillStyle = isSafe ? c.color : '#f43f5e';
      ctx.beginPath();
      ctx.arc(0, -drawH * 0.44, 3.2, 0, Math.PI * 2);
      ctx.arc(0, drawH * 0.44, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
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
  }
  ctx.restore();

  if (isSafe) {
    ctx.save();
    ctx.strokeStyle = c.color;
    ctx.globalAlpha = 0.20;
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
  const sprite = pickJetSprite(jet);
  const rollScaleX = jet.rollTimer > 0 ? Math.cos((jet.rollTimer / 0.38) * Math.PI * 2) : 1;
  const sx = Math.max(0.24, Math.abs(rollScaleX)) * (1 - Math.abs(jet.bank || 0) * 0.12);
  const altScale = jet.plane === 1 ? 1.06 : 0.90;
  const shadowOffX = jet.plane === 1 ? 22 : 8;
  const shadowOffY = jet.plane === 1 ? 28 : 10;

  ctx.save();
  ctx.translate(jet.x, jet.y);

  // Altitude-scaled ocean drop shadow (fast cached sprite-matched silhouette)
  if (!isGhost) {
    const shScale = jet.plane === 1 ? 0.88 : 0.94;
    if (sprite) {
      drawSpriteSilhouetteShadow(ctx, sprite, {
        x: 0,
        y: 0,
        rotation: jet.heading + Math.PI / 2,
        w: 56,
        h: 56,
        scaleX: sx,
        scaleY: 1,
        skewY: (jet.bank || 0) * 0.10,
        offsetX: shadowOffX,
        offsetY: shadowOffY,
        shadowScale: shScale,
        alpha: jet.plane === 1 ? 0.22 : 0.42
      });
    } else {
      ctx.save();
      ctx.translate(shadowOffX, shadowOffY);
      ctx.rotate(jet.heading + Math.PI / 2);
      ctx.scale(sx * shScale, shScale);
      ctx.fillStyle = jet.plane === 1 ? 'rgba(2, 6, 23, 0.24)' : 'rgba(2, 6, 23, 0.44)';
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(22, 8);
      ctx.lineTo(0, 18);
      ctx.lineTo(-22, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.rotate(jet.heading + Math.PI / 2);
  ctx.scale(Math.max(0.24, Math.abs(rollScaleX)) * altScale, altScale);
  if (isGhost) ctx.globalAlpha = 0.34;

  // Wingtip contrails / Mach vapor when sprinting
  if (!isGhost && jet.abActive) {
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
    ctx.lineWidth = 1.6;
    const trailL = 32 + Math.sin(elapsed * 26) * 8;
    ctx.beginPath();
    ctx.moveTo(-20, 12); ctx.lineTo(-22, 12 + trailL);
    ctx.moveTo(20, 12); ctx.lineTo(22, 12 + trailL);
    ctx.stroke();
    ctx.restore();
  }

  // Calibrated per-aircraft exhaust plumes / prop-wash streaks
  const acCfg = resolvePitAircraftCfg(jet);
  const pitScale = 56 / 68;
  const bankShrink = 1 - Math.abs(jet.bank || 0) * 0.12;
  const wingSweep = jet.abActive ? 1.0 : 0.0;
  if (jet.abActive && !isGhost) {
    const nozInfo = resolveAircraftNozzles(acCfg, wingSweep);
    const trailProf = getTrailProfile(acCfg);
    const exY = nozInfo.exhaustY * pitScale;
    if (nozInfo.exhaustKind === 'propwash') {
      ctx.save();
      const washL = 22 + Math.sin(elapsed * 24 + jet.x * 0.04) * 3.5;
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.34)';
      ctx.lineWidth = 1.6;
      for (const sxRaw of nozInfo.exhausts) {
        const nx = sxRaw * pitScale * bankShrink;
        const twist = Math.sin(elapsed * 18 + sxRaw) * 1.4;
        ctx.beginPath();
        ctx.moveTo(nx, exY + 2);
        ctx.quadraticCurveTo(nx + twist, exY + 2 + washL * 0.55, nx - twist * 0.6, exY + 2 + washL);
        ctx.stroke();
      }
      ctx.restore();
    } else if (nozInfo.exhaustKind !== 'gravitic') {
      const isSubsonic = nozInfo.exhaustKind === 'subsonic';
      const fl = (isSubsonic ? 14 : 22) + Math.sin(elapsed * 52 + jet.x * 0.05) * (isSubsonic ? 3.5 : 6);
      const halfW = isSubsonic ? 2.4 : 3.2;
      ctx.fillStyle = isSubsonic
        ? rgbArrayToCss(trailProf.coreCol, '#fb923c')
        : rgbArrayToCss(trailProf.midCol, '#38bdf8');
      ctx.beginPath();
      for (const sxRaw of nozInfo.exhausts) {
        const nx = sxRaw * pitScale * bankShrink;
        ctx.moveTo(nx - halfW, exY);
        ctx.lineTo(nx, exY + fl);
        ctx.lineTo(nx + halfW, exY);
      }
      ctx.fill();
      ctx.fillStyle = rgbArrayToCss(trailProf.coreCol, '#fef08a');
      ctx.beginPath();
      for (const sxRaw of nozInfo.exhausts) {
        const nx = sxRaw * pitScale * bankShrink;
        ctx.moveTo(nx - halfW * 0.55, exY);
        ctx.lineTo(nx, exY + fl * 0.58);
        ctx.lineTo(nx + halfW * 0.55, exY);
      }
      ctx.fill();
    }
  }

  const accent = isLocal ? '#34d399' : (isAlly ? '#38bdf8' : '#f43f5e');
  if (sprite) {
    const size = 56;
    if (!isLocal && !isAlly) {
      ctx.fillStyle = 'rgba(244, 63, 94, 0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, 29, 0, Math.PI * 2);
      ctx.fill();
    } else if (isLocal && jet.overchargeTimer > 0) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
      ctx.beginPath();
      ctx.arc(0, 0, 32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (jet.hitFlash > 0) {
      ctx.filter = 'brightness(2.4) saturate(0.2)';
    }
    drawBankedAircraftSprite(ctx, sprite, size, size, jet.bank || 0, { isNightOps: false });
    ctx.restore();
  } else {
    const bodyCol = jet.hitFlash > 0 ? '#ffffff' : (isLocal ? '#f8fafc' : (isAlly ? '#bae6fd' : '#fca5a5'));
    ctx.fillStyle = bodyCol;
    ctx.strokeStyle = jet.hasDevilsAnvil ? '#fde047' : accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(5, -8); ctx.lineTo(24, 4); ctx.lineTo(20, 11); ctx.lineTo(7, 8);
    ctx.lineTo(11, 18); ctx.lineTo(4, 18); ctx.lineTo(0, 13); ctx.lineTo(-4, 18);
    ctx.lineTo(-11, 18); ctx.lineTo(-7, 8); ctx.lineTo(-20, 11); ctx.lineTo(-24, 4); ctx.lineTo(-5, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Low-HP damage smoke puffs trailing aft from the calibrated starboard nozzle
  if (!isGhost && jet.hp / Math.max(1, jet.maxHp) < 0.45) {
    const stbd = resolveStarboardDamageNozzle(acCfg, wingSweep);
    const sx = stbd.sx * pitScale * bankShrink;
    const sy = (stbd.exhaustY + 3) * pitScale;
    const smokeOff = (elapsed * 42) % 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
    ctx.beginPath();
    ctx.arc(sx, sy + smokeOff, 5.2, 0, Math.PI * 2);
    ctx.arc(sx + Math.sin(elapsed * 8) * 3, sy + 8 + smokeOff, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Callsign + compact HP bar over non-local jets
  if (!isLocal) {
    ctx.save();
    if (isGhost) {
      ctx.strokeStyle = isAlly ? 'rgba(56, 189, 248, 0.55)' : 'rgba(244, 63, 94, 0.65)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(jet.x, jet.y, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const barW = 40;
    const hpFrac = Math.max(0, Math.min(1, jet.hp / Math.max(1, jet.maxHp)));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
    ctx.fillRect(jet.x - barW / 2, jet.y - 38, barW, 4);
    ctx.fillStyle = isAlly ? '#38bdf8' : '#f43f5e';
    ctx.fillRect(jet.x - barW / 2, jet.y - 38, barW * hpFrac, 4);

    ctx.font = '800 8px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = isAlly ? '#7dd3fc' : '#fda4af';
    const tag = isGhost ? `${jet.callsign} • ${jet.plane === 1 ? 'A20' : 'DECK'}` : jet.callsign;
    ctx.fillText(tag, jet.x, jet.y - 42);
    ctx.restore();
  }

  // Subtle golden bounty indicator when a jet is carrying collected pink-slip cards
  const heldCount = typeof jet.collectedCount === 'number'
    ? jet.collectedCount
    : (Array.isArray(jet.collectedCards) ? jet.collectedCards.length : 0);
  if (heldCount > 0) {
    ctx.save();
    ctx.font = '900 8px Orbitron, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.fillText(`★ ${heldCount} ${heldCount === 1 ? 'CARD' : 'CARDS'}`, jet.x, jet.y - (isLocal ? 36 : 53));
    ctx.restore();
  }
}

export function createPitArenaController({
  getVault,
  saveVault,
  audio,
  onReturnToHub,
  onRematchRoom
}) {
  installPitDiagnosticsHooks();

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
  let lastOnlineRoom = null;
  const netSmoother = createPitNetSmoother({ interpDelayMs: 46 });
  const pitTrailRegistry = createJetTrailRegistry();
  const keys = {};
  const edgeFlags = { swap: false, flare: false };

  const detectTouchDevice = () => {
    if (typeof window === 'undefined') return false;
    const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
    const maxTp = typeof navigator !== 'undefined' ? (navigator.maxTouchPoints || 0) : 0;
    return coarse || maxTp > 0;
  };
  let touchMode = detectTouchDevice();
  const touchStick = { active: false, id: null, startX: 0, startY: 0, x: 0, y: 0 };
  let touchAb = false;
  let touchAbPointerId = null;
  let boundCanvasEl = null;

  const getEl = (id) => document.getElementById(id);

  function readFlightControlSettings() {
    const out = {
      touchSensitivity: 1.0,
      keyboardSteerMode: 'cardinal',
      keyboardYawSens: 1.0
    };
    try {
      const raw = localStorage.getItem('coronado_cowboys_settings_v3') || localStorage.getItem('cc_settings_v1');
      if (raw) {
        const envelope = JSON.parse(raw);
        const parsed = (envelope && typeof envelope === 'object' && envelope.payload && typeof envelope.payload === 'object')
          ? envelope.payload
          : ((envelope && typeof envelope === 'object' && envelope.data && typeof envelope.data === 'object')
              ? envelope.data
              : envelope);
        if (parsed && typeof parsed === 'object') {
          if (typeof parsed.touchSensitivity === 'number') {
            out.touchSensitivity = Math.max(0.5, Math.min(2.0, parsed.touchSensitivity));
          }
          out.keyboardSteerMode = normalizeKeyboardSteerMode(parsed.keyboardSteerMode);
          out.keyboardYawSens = clampKeyboardYawSens(parsed.keyboardYawSens);
        }
      }
    } catch (_) {}
    return out;
  }

  function resetTouchControls() {
    touchStick.active = false;
    touchStick.id = null;
    touchAb = false;
    touchAbPointerId = null;
  }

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
    setPitDiagMeta({ inputKind: 'keyboard' });
    if (!ev.repeat) {
      if (ev.code === 'KeyE') { ev.preventDefault(); edgeFlags.swap = true; }
      if (ev.code === 'KeyF' || ev.code === 'Space') { ev.preventDefault(); edgeFlags.flare = true; }
      if (ev.code === 'Escape') { ev.preventDefault(); abortMatch(); }
    }
  }

  function onKeyUp(ev) {
    keys[ev.code] = false;
  }

  function onCanvasPointerDown(ev) {
    if (!activeMatch) return;
    if (ev.pointerType !== 'touch') return;
    ev.preventDefault();
    if (!touchMode) {
      touchMode = true;
      logPitEvent('input', 'touch_mode_enabled');
    }
    setPitDiagMeta({ inputKind: 'touch' });
    if (audio && typeof audio.unlock === 'function') {
      try { audio.unlock(); } catch (_) {}
    }

    const me = activeMatch.fighters && activeMatch.fighters[localId];
    if (!me || me.hp <= 0) return;

    // Tap directly on your jet (screen center) for quick barrel-roll altitude swap
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;
    if (Math.hypot(ev.clientX - cx, ev.clientY - cy) < 64) {
      edgeFlags.swap = true;
      return;
    }

    if (touchStick.active) return;
    touchStick.active = true;
    touchStick.id = ev.pointerId;
    touchStick.startX = ev.clientX;
    touchStick.startY = ev.clientY;
    touchStick.x = ev.clientX;
    touchStick.y = ev.clientY;
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (_) {}
  }

  function onCanvasPointerMove(ev) {
    if (!touchStick.active || ev.pointerId !== touchStick.id) return;
    ev.preventDefault();
    touchStick.x = ev.clientX;
    touchStick.y = ev.clientY;
  }

  function onCanvasPointerUp(ev) {
    if (touchStick.active && ev.pointerId === touchStick.id) {
      touchStick.active = false;
      touchStick.id = null;
    }
  }

  function bindCanvasTouchListeners() {
    unbindCanvasTouchListeners();
    const canvas = getEl('pitArenaCanvas');
    if (!canvas) return;
    boundCanvasEl = canvas;
    canvas.addEventListener('pointerdown', onCanvasPointerDown, { passive: false });
    canvas.addEventListener('pointermove', onCanvasPointerMove, { passive: false });
    canvas.addEventListener('pointerup', onCanvasPointerUp);
    canvas.addEventListener('pointercancel', onCanvasPointerUp);
    canvas.addEventListener('lostpointercapture', onCanvasPointerUp);
  }

  function unbindCanvasTouchListeners() {
    if (!boundCanvasEl) return;
    boundCanvasEl.removeEventListener('pointerdown', onCanvasPointerDown);
    boundCanvasEl.removeEventListener('pointermove', onCanvasPointerMove);
    boundCanvasEl.removeEventListener('pointerup', onCanvasPointerUp);
    boundCanvasEl.removeEventListener('pointercancel', onCanvasPointerUp);
    boundCanvasEl.removeEventListener('lostpointercapture', onCanvasPointerUp);
    boundCanvasEl = null;
  }

  function sampleLocalInput() {
    const { touchSensitivity, keyboardSteerMode, keyboardYawSens } = readFlightControlSettings();
    const kbUp = Boolean(keys.KeyW || keys.ArrowUp);
    const kbDown = Boolean(keys.KeyS || keys.ArrowDown);
    const kbLeft = Boolean(keys.KeyA || keys.ArrowLeft);
    const kbRight = Boolean(keys.KeyD || keys.ArrowRight);

    let ix = 0;
    let iy = 0;
    const me = activeMatch && activeMatch.fighters && activeMatch.fighters[localId];
    if (keyboardSteerMode === 'relative' && !touchStick.active && me && Number.isFinite(me.heading)) {
      const vec = computeRelativePitInputVector(me.heading, {
        left: kbLeft,
        right: kbRight,
        up: kbUp,
        down: kbDown,
        yawSens: keyboardYawSens
      });
      ix = vec.ix;
      iy = vec.iy;
    } else {
      if (kbUp) iy -= 1;
      if (kbDown) iy += 1;
      if (kbLeft) ix -= 1;
      if (kbRight) ix += 1;
      const m = Math.hypot(ix, iy);
      if (m > 1) { ix /= m; iy /= m; }
    }

    if (ix === 0 && iy === 0 && touchStick.active) {
      const vec = computePitTouchStickVector(
        touchStick.startX,
        touchStick.startY,
        touchStick.x,
        touchStick.y,
        { maxRadius: 46, deadzone: 6, sensitivity: touchSensitivity }
      );
      ix = vec.ix;
      iy = vec.iy;
    }

    const out = {
      ix, iy,
      ab: Boolean(keys.ShiftLeft || keys.ShiftRight || touchAb),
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

    const mobWrap = getEl('pitMobileControls');
    if (mobWrap) {
      const showMob = Boolean(touchMode && me && me.hp > 0 && match.status === 'active');
      mobWrap.classList.toggle('hidden', !showMob);
      mobWrap.classList.toggle('flex', showMob);
      if (showMob) {
        const swapLbl = getEl('pitMobileSwapLbl');
        const swapBtn = getEl('pitMobileSwapBtn');
        const flrLbl = getEl('pitMobileFlareLbl');
        const abFill = getEl('pitMobileAbFill');
        const abBtn = getEl('pitMobileAbBtn');
        if (swapLbl) swapLbl.textContent = me.plane === 1 ? 'A20' : 'DECK';
        if (swapBtn) swapBtn.style.borderColor = me.plane === 1 ? 'rgba(56,189,248,0.85)' : 'rgba(250,204,21,0.85)';
        if (flrLbl) flrLbl.textContent = String(me.flares || 0);
        if (abFill) abFill.style.width = `${Math.max(0, me.abFuel).toFixed(0)}%`;
        if (abBtn) abBtn.style.boxShadow = me.abActive ? '0 0 22px rgba(250,204,21,0.75)' : '0 0 18px rgba(56,189,248,0.28)';
      }
    }

    const hintEl = getEl('pitControlsHint');
    if (hintEl) {
      hintEl.textContent = touchMode
        ? 'DRAG ANYWHERE TO STEER • TAP JET OR ALT TO SWAP • AUTO-LOCK FIRE'
        : 'WASD / ARROWS FLY • SHIFT AFTERBURNER • E ALTITUDE SWAP • F / SPACE FLARES • AUTO-LOCK GUNS & MISSILES';
    }
  }

  function drawPitPlaneTrails(ctx, match, camTarget, planeIdx, camX, camY, W, H) {
    const isPlaneGhost = planeIdx !== camTarget.plane;
    const cullX = W * 0.65 + 520;
    const cullY = H * 0.65 + 520;
    for (const pid of match.playerOrder) {
      const f = match.fighters[pid];
      if (!f || f.hp <= 0) continue;
      const entry = getJetTrailEntry(pitTrailRegistry, pid);
      if (!entry || !entry.trailState || !entry.profile) continue;
      if (Math.abs(f.x - camX) > cullX || Math.abs(f.y - camY) > cullY) continue;
      drawHangingTrail2D(ctx, entry.trailState, entry.profile, {
        time: match.elapsed,
        isGhost: isPlaneGhost,
        alphaScale: 1.0,
        planeFilter: planeIdx
      });
    }
  }

  function renderArenaCanvas(match, dt = 1 / 60) {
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

    // Step world-space hanging trails for ALL active Pit fighters (zero-GC reusable roster buffer)
    _pitRosterBuf.length = 0;
    for (let i = 0; i < match.playerOrder.length; i++) {
      const f = match.fighters[match.playerOrder[i]];
      if (f) _pitRosterBuf.push(f);
    }
    stepJetTrailRegistry(pitTrailRegistry, _pitRosterBuf, {
      dt,
      aircraftById: PIT_AIRCRAFT_BY_ID,
      getAircraftCfg: resolvePitAircraftCfg,
      wind: PIT_AMBIENT_WIND,
      scaleForJet: pitTrailScaleForJet,
      bankScaleForJet: pitTrailBankScaleForJet
    });

    const me = match.fighters[localId] || match.fighters[match.playerOrder[0]];
    const camTarget = getCameraTarget(match);

    const shakeX = match.screenShake > 0 ? (Math.random() - 0.5) * match.screenShake : 0;
    const shakeY = match.screenShake > 0 ? (Math.random() - 0.5) * match.screenShake : 0;
    const camX = camTarget.x + shakeX;
    const camY = camTarget.y + shakeY;

    drawIndianOceanSurface(ctx, W, H, camX, camY, match.elapsed);

    ctx.save();
    ctx.translate(W * 0.5 - camX, H * 0.5 - camY);

    // Carriers (real USS Enterprise sprite with animated wakes & strobes)
    for (const car of match.carriers) {
      if (Math.abs(car.x - camX) > W * 0.95 || Math.abs(car.y - camY) > H * 0.95) continue;
      drawTopDownCarrier(ctx, car, isInsidePitStormSafeZone(match.storm, car.x, car.y), match.elapsed);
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

    // Hard Deck (Plane 0) Hanging Trails & Fighters render BELOW the mid-altitude cloud layer
    drawPitPlaneTrails(ctx, match, camTarget, 0, camX, camY, W, H);
    for (const pid of match.playerOrder) {
      const f = match.fighters[pid];
      if (!f || f.hp <= 0 || f.plane !== 0 || pid === localId) continue;
      const isAlly = !areFightersHostile(me, f);
      drawArenaJet(ctx, f, false, isAlly, f.plane !== camTarget.plane, match.elapsed);
    }
    if (me && me.hp > 0 && me.plane === 0) {
      drawArenaJet(ctx, me, true, true, false, match.elapsed);
    }

    ctx.restore(); // exit world space to draw parallax cloud layer between Plane 0 and Plane 1
    drawMidAltitudeCloudLayer(ctx, W, H, camX, camY, match.elapsed, camTarget.plane);

    ctx.save();
    ctx.translate(W * 0.5 - camX, H * 0.5 - camY);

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
      ctx.moveTo(11, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4); ctx.closePath();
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

    // Angels 20 (Plane 1) Hanging Trails & Fighters render ABOVE the mid-altitude cloud layer
    drawPitPlaneTrails(ctx, match, camTarget, 1, camX, camY, W, H);
    for (const pid of match.playerOrder) {
      const f = match.fighters[pid];
      if (!f || f.hp <= 0 || f.plane !== 1 || pid === localId) continue;
      const isAlly = !areFightersHostile(me, f);
      drawArenaJet(ctx, f, false, isAlly, f.plane !== camTarget.plane, match.elapsed);
    }
    if (me && me.hp > 0 && me.plane === 1) {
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
    ctx.restore();

    // Pulsing crimson edge vignette when local fighter is outside the safe storm ring (cached per viewport)
    if (me && me.hp > 0 && !isInsidePitStormSafeZone(st, me.x, me.y)) {
      if (_pitStormVigCache.ctx !== ctx || _pitStormVigCache.W !== W || _pitStormVigCache.H !== H || !_pitStormVigCache.grad) {
        const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.68);
        vig.addColorStop(0, 'rgba(244, 63, 94, 0)');
        vig.addColorStop(1, 'rgba(225, 29, 72, 1)');
        _pitStormVigCache = { ctx, W, H, grad: vig };
      }
      const pulse = 0.22 + 0.14 * Math.sin(match.elapsed * 10);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = _pitStormVigCache.grad;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } // end world transform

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

    // Top-Center Tactical Mini-Radar (auto-scaled to mode openRadiusNM & responsive on phones!)
    const isCompactViewport = W < 640 || H < 500;
    const radR = isCompactViewport ? 38 : 56;
    const radCX = W * 0.5;
    const radCY = isCompactViewport ? 104 : 114;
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

    // Floating Virtual Flight Stick visual for mobile/touch play (matches main game)
    if (touchStick.active && me && me.hp > 0) {
      const maxR = 46;
      const vec = computePitTouchStickVector(touchStick.startX, touchStick.startY, touchStick.x, touchStick.y, { maxRadius: maxR, deadzone: 6 });
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.48)';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(touchStick.startX, touchStick.startY, maxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(vec.clampedX, vec.clampedY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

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
          if (actionsWrap) renderPostMatchFinishButtons(actionsWrap);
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
      if (actionsWrap) renderPostMatchFinishButtons(actionsWrap);
      if (statusEl) statusEl.textContent = `Remaining Binder Cards: ${vault.cards.length} / ${PIT_BINDER_CAP} (Loaner always available at 0 cards).`;
    }

    ov.classList.remove('hidden');
    ov.classList.add('flex');
  }

  function renderPostMatchFinishButtons(actionsWrap) {
    if (!actionsWrap) return;
    const canRematch = Boolean(lastOnlineRoom && onRematchRoom);
    actionsWrap.innerHTML = canRematch
      ? `
        <div class="w-full flex flex-wrap gap-2">
          <button type="button" id="pitPostRematchBtn" class="btn-emerald flex-1 py-3 px-4 rounded-xl font-arcade text-xs font-black tracking-wider text-emerald-100 border cursor-pointer">↻ REJOIN "${lastOnlineRoom.roomCode}"</button>
          <button type="button" id="pitPostDoneBtn" class="btn-catapult flex-1 py-3 px-4 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">PIT VAULT ▶</button>
        </div>
      `
      : `<button type="button" id="pitPostDoneBtn" class="btn-catapult w-full py-3 rounded-xl font-arcade text-xs font-black tracking-widest cursor-pointer">RETURN TO PIT VAULT ▶</button>`;

    getEl('pitPostDoneBtn')?.addEventListener('click', () => closeArenaToHub());
    getEl('pitPostRematchBtn')?.addEventListener('click', () => {
      const room = lastOnlineRoom;
      cleanupLoop();
      activeMatch = null;
      getEl('pitPostMatchOverlay')?.classList.add('hidden');
      getEl('pitPostMatchOverlay')?.classList.remove('flex');
      if (room && onRematchRoom) {
        onRematchRoom(room);
      } else {
        closeArenaToHub();
      }
    });
  }

  function cleanupLoop() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    unbindCanvasTouchListeners();
    resetTouchControls();
    const mobWrap = getEl('pitMobileControls');
    if (mobWrap) { mobWrap.classList.add('hidden'); mobWrap.classList.remove('flex'); }
    netSmoother.reset();
    resetJetTrailRegistry(pitTrailRegistry);
    if (activeTransport) { activeTransport.close(); activeTransport = null; }
    if (audio && typeof audio.setAfterburner === 'function') {
      try { audio.setAfterburner(false, { owner: 'pit' }); } catch (_) {}
    }
    if (audio && typeof audio.stopTrack === 'function') {
      try { audio.stopTrack(); } catch (_) {}
    }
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
    ensurePitSpritesLoaded();
    cleanupLoop();
    activeTransport = transport;
    localStakedCard = localCard;
    localId = transport.localPlayerId || (transport.role === 'guest' ? 'p2' : 'p1');
    spectateIdx = 0;
    localDefeatApplied = false;
    lastOnlineRoom = transport.kind === 'websocket'
      ? { serverUrl: transport.serverUrl, roomCode: transport.roomCode, modeId: transport.modeId }
      : null;

    getEl('pitSpectatorBar')?.classList.add('hidden');
    const pingEl = getEl('pitHudPing');
    if (pingEl) {
      if (transport.kind === 'websocket') {
        pingEl.classList.remove('hidden');
        pingEl.textContent = 'PING --ms';
      } else {
        pingEl.classList.add('hidden');
      }
    }
    if (typeof transport.onPing === 'function') {
      transport.onPing((ms) => {
        const el = getEl('pitHudPing');
        if (!el) return;
        el.classList.remove('hidden');
        el.textContent = `PING ${ms}ms`;
        el.style.color = ms <= 80 ? '#6ee7b7' : (ms <= 150 ? '#fde047' : '#fda4af');
      });
    }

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
      if (lastOnlineRoom && lobby.modeId) lastOnlineRoom.modeId = lobby.modeId;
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
      netSmoother.reset();
      resetJetTrailRegistry(pitTrailRegistry);
      resetTouchControls();
      touchMode = detectTouchDevice() || touchMode;
      setPitDiagMeta({ localId, modeId, inputKind: touchMode ? 'touch' : 'keyboard' });
      logPitEvent('arena', 'match_ready', { modeId, localId, jets: entries.length, touchMode });
      lastTs = performance.now();
      snapAccum = 0;

      if (audio && typeof audio.playTrack === 'function') {
        try { audio.playTrack('dangerzone', true, 'ocean'); } catch (_) {}
      }

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      bindCanvasTouchListeners();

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
          if (snap) {
            activeMatch = netSmoother.pushSnapshot(snap, activeMatch, localId, sfxHooks);
          }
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
        let renderState = activeMatch;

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
          renderState = netSmoother.sampleRenderState(now, dt, localId, myInput, activeMatch);
        }

        if (audio && typeof audio.setAfterburner === 'function') {
          const mePit = renderState && renderState.fighters ? renderState.fighters[localId] : null;
          const pitBurning = Boolean(mePit && mePit.hp > 0 && mePit.abActive && renderState.status === 'active');
          if (pitBurning) {
            audio.setAfterburner(true, {
              owner: 'pit',
              aircraftId: (mePit.card && mePit.card.aircraftId) || 'f14',
              plane: mePit.plane || 0,
              gLoad: Math.min(1, Math.abs(mePit.bank || 0) * 1.1),
              speedNorm: 0.85,
              fuelRatio: Math.max(0, Math.min(1, (mePit.abFuel || 0) / 100))
            });
          } else {
            audio.setAfterburner(false, { owner: 'pit' });
          }
        }

        renderArenaCanvas(renderState, dt);
        syncArenaHud(renderState);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    });
  }

  getEl('pitMobileSwapBtn')?.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    touchMode = true;
    edgeFlags.swap = true;
  }, { passive: false });

  getEl('pitMobileFlareBtn')?.addEventListener('pointerdown', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    touchMode = true;
    edgeFlags.flare = true;
  }, { passive: false });

  const mobileAbBtn = getEl('pitMobileAbBtn');
  if (mobileAbBtn) {
    mobileAbBtn.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      touchMode = true;
      touchAb = true;
      touchAbPointerId = ev.pointerId;
      try { mobileAbBtn.setPointerCapture(ev.pointerId); } catch (_) {}
    }, { passive: false });
    const releaseAb = (ev) => {
      if (touchAbPointerId === null || ev.pointerId === touchAbPointerId) {
        touchAb = false;
        touchAbPointerId = null;
      }
    };
    mobileAbBtn.addEventListener('pointerup', releaseAb);
    mobileAbBtn.addEventListener('pointercancel', releaseAb);
    mobileAbBtn.addEventListener('lostpointercapture', releaseAb);
  }

  getEl('pitArenaLogBtn')?.addEventListener('click', async () => {
    if (audio && audio.click) audio.click();
    const res = await copyPitDiagnosticsReport();
    const btn = getEl('pitArenaLogBtn');
    if (btn) {
      btn.textContent = res.ok ? '✓ LOG' : 'LOG!';
      setTimeout(() => { if (btn) btn.textContent = 'LOG'; }, 1600);
    }
  });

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
