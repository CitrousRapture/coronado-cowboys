// ============================================================
// PIT BOSS: 3D CARVED ADMIRALTY WAR TABLE ENGINE (THREE.JS WEBGL2)
// ============================================================
// Physical 1986 Naval Flag Plot Carved Mahogany War Table rendered in WebGL2:
//  - Dimly lit Flag Plot command room with steel-grate floor & vaulted bulkheads
//  - Heavy beveled mahogany rails, gunmetal basin lip, brass corner brackets &
//    rivets, engraved brass lat/lon coordinate plaques, and SW brass compass rose
//  - Custom GLSL animated ocean basin with Gerstner swells, bathymetric depth
//    contours, warm overhead lamp glints, exact procedural hex grid, and FOW mask
//  - Sculpted 3D fjord cliffs, sunlit coral atolls, or Hormuz gas-flare oil rigs
//  - Wave-riding 3D carriers & escorts with wakes, rotating radar & brass tags
//  - Multi-layer painterly storm cells with ocean shadows & lightning flashes
//  - Elevated aircraft miniatures at Angels 10/20/30 with flight pegs, base rings,
//    velocity banking, afterburner cones, contrail ribbons & Hex-Edge conduits
//  - 2002-peak 3D WEGO combat choreography: corkscrew missiles, Vulcan tracers,
//    decoy flare fans, fireball detonations, splashdown geysers & 2D6 callouts.

import * as THREE from 'three';

import {
  PIT_BOSS_GRID,
  facingToRad,
  hexKey,
  hexToUnitPos,
  getDeploymentZoneBounds,
  unitDistanceBetweenHexes,
  bearingBetweenHexes,
  angleDiffRad,
  intersectRulerLineHexes,
  intersectRulerConeHexes,
  intersectRulerCircleHexes
} from './pitBossHex.js';
import {
  getContactVisibility,
  getShipSensorSpec,
  getUnitSensorSpec
} from './pitBossCampaign.js';
import {
  HEX_EDGE_TYPES,
  computeSideFormations,
  getWorldEdgeColor
} from './pitBossFormations.js';
import {
  WAR_TABLE_ASSETS,
  WAR_TABLE_THEATERS,
  WAR_TABLE_CAMERA_PRESETS,
  resolveWarTableTheater,
  computeWarTableDimensions,
  hexUnitToTableXZ,
  hexToTableXZ,
  pickHexFromTableXZ,
  altitudeBandToTableY,
  computeCinemaFocus
} from './pitBossWarTableMath.js';

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpAngle(a, b, t) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function seededRand(seed) {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function makeCanvas(w, h) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

// ============================================================
// PROCEDURAL FALLBACK TEXTURES & ENGRAVED BRASS PLATES
// ============================================================

function createProceduralMahoganyTexture() {
  const c = makeCanvas(512, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#3a1a10');
  grad.addColorStop(0.35, '#4d2214');
  grad.addColorStop(0.7, '#34150c');
  grad.addColorStop(1, '#260e08');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  for (let i = 0; i < 120; i++) {
    const y = (i / 120) * 256;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(18, 6, 3, 0.34)' : 'rgba(128, 62, 34, 0.16)';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 512; x += 32) {
      const wave = Math.sin(x * 0.018 + i * 0.65) * 4.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralWarroomFloorTexture() {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0c1118';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(52, 68, 88, 0.42)';
  ctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      ctx.strokeRect(x + 1, y + 1, 30, 30);
      ctx.fillStyle = 'rgba(72, 92, 114, 0.24)';
      ctx.fillRect(x + 11, y + 7, 10, 3);
      ctx.fillRect(x + 7, y + 18, 10, 3);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralTerrainTexture(style) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  const isAtoll = style === 'atoll';
  ctx.fillStyle = isAtoll ? '#bfa06b' : '#2f3842';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const x = seededRand(i * 1.3 + 7) * 256;
    const y = seededRand(i * 2.1 + 19) * 256;
    const r = 3 + seededRand(i * 3.7) * 14;
    ctx.fillStyle = isAtoll
      ? (i % 2 === 0 ? 'rgba(232, 208, 158, 0.26)' : 'rgba(62, 118, 86, 0.18)')
      : (i % 3 === 0 ? 'rgba(18, 24, 32, 0.34)' : 'rgba(120, 138, 156, 0.16)');
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralCloudTexture(variant = 0) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const lobes = variant === 0
    ? [
        [128, 132, 86], [84, 136, 56], [174, 134, 58],
        [106, 98, 54], [150, 102, 52], [128, 152, 62]
      ]
    : [
        [128, 128, 82], [76, 124, 52], [182, 138, 54],
        [118, 88, 48], [160, 100, 48], [98, 156, 54]
      ];
  for (const [x, y, r] of lobes) {
    const g = ctx.createRadialGradient(x - r * 0.18, y - r * 0.22, r * 0.1, x, y, r);
    g.addColorStop(0, 'rgba(236, 244, 252, 0.72)');
    g.addColorStop(0.45, 'rgba(154, 178, 204, 0.44)');
    g.addColorStop(0.82, 'rgba(66, 86, 112, 0.16)');
    g.addColorStop(1, 'rgba(30, 44, 62, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralVfxTexture(kind) {
  const c = makeCanvas(256, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  if (kind === 'fireball') {
    const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 118);
    g.addColorStop(0, 'rgba(255, 255, 240, 1.0)');
    g.addColorStop(0.24, 'rgba(255, 224, 96, 0.96)');
    g.addColorStop(0.54, 'rgba(249, 115, 22, 0.82)');
    g.addColorStop(0.82, 'rgba(153, 27, 27, 0.36)');
    g.addColorStop(1, 'rgba(20, 10, 10, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Water plume geyser
    const g = ctx.createRadialGradient(128, 180, 12, 128, 128, 118);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    g.addColorStop(0.45, 'rgba(206, 242, 255, 0.72)');
    g.addColorStop(0.8, 'rgba(125, 211, 252, 0.28)');
    g.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(128, 138, 72, 112, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBrassCompassRoseTexture() {
  const c = makeCanvas(512, 512);
  if (!c) return null;
  const ctx = c.getContext('2d');
  const cx = 256;
  const cy = 256;

  // Deep burnished bronze plate base
  const bg = ctx.createRadialGradient(cx - 32, cy - 32, 16, cx, cy, 246);
  bg.addColorStop(0, '#5a3f1a');
  bg.addColorStop(0.55, '#2b1c0a');
  bg.addColorStop(0.88, '#170f06');
  bg.addColorStop(1, '#8c6628');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.arc(cx, cy, 246, 0, Math.PI * 2);
  ctx.fill();

  // Concentric brass rings
  ctx.strokeStyle = '#e5bd6c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 232, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 198, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 132, 0, Math.PI * 2);
  ctx.stroke();

  // 72 degree tick marks
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 198 : 212;
    const r1 = 230;
    ctx.strokeStyle = major ? '#f7d88b' : 'rgba(229, 189, 108, 0.55)';
    ctx.lineWidth = major ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // 8-point Admiralty compass star
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - Math.PI * 0.5;
    const isCard = i % 2 === 0;
    const len = isCard ? 168 : 118;
    const side = isCard ? 24 : 16;

    // Bright half
    ctx.fillStyle = isCard ? '#f7d787' : '#d2a44c';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a + Math.PI * 0.5) * side, cy + Math.sin(a + Math.PI * 0.5) * side);
    ctx.closePath();
    ctx.fill();

    // Shaded half
    ctx.fillStyle = isCard ? '#8f6422' : '#654415';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    ctx.lineTo(cx + Math.cos(a - Math.PI * 0.5) * side, cy + Math.sin(a - Math.PI * 0.5) * side);
    ctx.closePath();
    ctx.fill();
  }

  // Center jewel cap
  const cg = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 24);
  cg.addColorStop(0, '#fff4cc');
  cg.addColorStop(0.55, '#d6a244');
  cg.addColorStop(1, '#543710');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(cx, cy, 24, 0, Math.PI * 2);
  ctx.fill();

  // Cardinal letters
  ctx.fillStyle = '#fff2c2';
  ctx.font = '900 32px Orbitron, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, cy - 178);
  ctx.fillText('S', cx, cy + 180);
  ctx.fillText('E', cx + 178, cy + 2);
  ctx.fillText('W', cx - 178, cy + 2);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCoordPlaqueTexture(labels, horizontal = true) {
  const w = horizontal ? 1024 : 256;
  const h = horizontal ? 96 : 1024;
  const c = makeCanvas(w, h);
  if (!c) return null;
  const ctx = c.getContext('2d');

  // Brushed inlaid brass plate
  const g = horizontal
    ? ctx.createLinearGradient(0, 0, 0, h)
    : ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, '#785520');
  g.addColorStop(0.18, '#c99c4a');
  g.addColorStop(0.5, '#e8c475');
  g.addColorStop(0.82, '#b98b3c');
  g.addColorStop(1, '#614217');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = '#33200a';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const count = Math.max(2, labels.length);
  ctx.fillStyle = '#201305';
  ctx.strokeStyle = '#3c250c';
  ctx.font = horizontal ? '900 26px Orbitron, monospace' : '900 24px Orbitron, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < count; i++) {
    const frac = (i + 0.5) / count;
    if (horizontal) {
      const px = frac * w;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px, 6);
      ctx.lineTo(px, 22);
      ctx.moveTo(px, h - 6);
      ctx.lineTo(px, h - 22);
      ctx.stroke();
      ctx.fillText(labels[i], px, h * 0.52);
    } else {
      const py = frac * h;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(6, py);
      ctx.lineTo(28, py);
      ctx.moveTo(w - 6, py);
      ctx.lineTo(w - 28, py);
      ctx.stroke();
      ctx.fillText(labels[i], w * 0.5, py);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralShipDeckTexture(shipClass, isBlue) {
  const c = makeCanvas(128, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);
  if (shipClass === 'carrier') {
    ctx.fillStyle = isBlue ? '#475569' : '#5c343d';
    ctx.beginPath();
    ctx.moveTo(30, 8);
    ctx.lineTo(98, 8);
    ctx.lineTo(116, 108);
    ctx.lineTo(100, 246);
    ctx.lineTo(24, 246);
    ctx.lineTo(16, 114);
    ctx.closePath();
    ctx.fill();
    // Angled flight deck stripe
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(62, 18);
    ctx.lineTo(36, 234);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = isBlue ? '#38bdf8' : '#fb7185';
    ctx.font = '900 22px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isBlue ? '65' : '01', 64, 52);
  } else {
    ctx.fillStyle = isBlue ? '#64748b' : '#7f3340';
    ctx.beginPath();
    ctx.moveTo(64, 12);
    ctx.lineTo(94, 72);
    ctx.lineTo(88, 236);
    ctx.lineTo(40, 236);
    ctx.lineTo(34, 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(50, 92, 28, 62);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralAircraftFallbackTexture(isBlue) {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = isBlue ? '#cbd5e1' : '#fca5a5';
  ctx.strokeStyle = isBlue ? '#0f172a' : '#450a0a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 10);
  ctx.lineTo(76, 46);
  ctx.lineTo(116, 78);
  ctx.lineTo(112, 90);
  ctx.lineTo(74, 82);
  ctx.lineTo(82, 112);
  ctx.lineTo(64, 102);
  ctx.lineTo(46, 112);
  ctx.lineTo(54, 82);
  ctx.lineTo(16, 90);
  ctx.lineTo(12, 78);
  ctx.lineTo(52, 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Canopy glint
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.ellipse(64, 38, 6, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBogeySilhouetteTexture() {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 56);
  g.addColorStop(0, 'rgba(251, 146, 60, 0.72)');
  g.addColorStop(0.5, 'rgba(244, 63, 94, 0.35)');
  g.addColorStop(1, 'rgba(244, 63, 94, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(64, 64, 56, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(64, 18);
  ctx.lineTo(110, 64);
  ctx.lineTo(64, 110);
  ctx.lineTo(18, 64);
  ctx.closePath();
  ctx.stroke();

  ctx.fillStyle = '#fffbeb';
  ctx.font = '900 42px Orbitron, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', 64, 66);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftShadowDiscTexture() {
  const c = makeCanvas(128, 128);
  if (!c) return null;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(2, 6, 16, 0.78)');
  g.addColorStop(0.55, 'rgba(2, 6, 16, 0.36)');
  g.addColorStop(1, 'rgba(2, 6, 16, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

function createWakeTexture() {
  const c = makeCanvas(128, 256);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 128, 256);
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, 'rgba(240, 253, 255, 0.75)');
  g.addColorStop(0.42, 'rgba(186, 230, 253, 0.32)');
  g.addColorStop(1, 'rgba(125, 211, 252, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(46, 0);
  ctx.lineTo(82, 0);
  ctx.lineTo(124, 256);
  ctx.lineTo(4, 256);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const y = 22 + i * 38;
    const spread = 24 + i * 14;
    ctx.globalAlpha = Math.max(0, 0.65 - i * 0.1);
    ctx.beginPath();
    ctx.moveTo(64 - spread, y + 12);
    ctx.quadraticCurveTo(64, y - 6, 64 + spread, y + 12);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createUnitTagTexture({ callsign, hullRatio, altLabel, isBlue, statusBadge }) {
  const c = makeCanvas(256, 80);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 80);

  // Sleek dark naval nameplate with brass/cyan/crimson bevel
  ctx.fillStyle = 'rgba(6, 12, 22, 0.88)';
  ctx.strokeStyle = isBlue ? '#38bdf8' : '#fb7185';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(8, 12, 240, 56, 10);
  ctx.fill();
  ctx.stroke();

  // Hull bar track
  ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
  ctx.fillRect(20, 22, 216, 9);
  const ratio = clamp(hullRatio, 0, 1);
  ctx.fillStyle = ratio > 0.5 ? '#34d399' : (ratio > 0.25 ? '#fbbf24' : '#f43f5e');
  ctx.fillRect(20, 22, Math.max(4, 216 * ratio), 9);

  // Callsign + Altitude
  ctx.font = '900 20px Orbitron, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText(String(callsign || 'UNIT').slice(0, 10), 20, 50);

  ctx.textAlign = 'right';
  ctx.font = '800 17px Orbitron, monospace';
  ctx.fillStyle = statusBadge === 'JAM' ? '#c084fc' : (statusBadge === 'LOCK' ? '#34d399' : '#fcd34d');
  ctx.fillText(statusBadge || altLabel, 236, 50);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShipPedestalTagTexture(label, isBlue) {
  const c = makeCanvas(256, 64);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);
  const g = ctx.createLinearGradient(0, 8, 0, 56);
  g.addColorStop(0, isBlue ? '#1c344d' : '#4a1722');
  g.addColorStop(1, isBlue ? '#0a1624' : '#240910');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#d4a24c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(10, 10, 236, 44, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = '900 22px Orbitron, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(label || 'SHIP').slice(0, 14), 128, 33);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCombatPopupTexture(text, subText, accentHex) {
  const c = makeCanvas(512, 128);
  if (!c) return null;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);

  // Chunky 2002-era metallic brass/obsidian telemetry callout plate
  const bg = ctx.createLinearGradient(0, 12, 0, 114);
  bg.addColorStop(0, 'rgba(26, 20, 12, 0.96)');
  bg.addColorStop(1, 'rgba(8, 10, 18, 0.96)');
  ctx.fillStyle = bg;
  ctx.strokeStyle = accentHex || '#f59e0b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(16, 16, 480, subText ? 96 : 74, 12);
  ctx.fill();
  ctx.stroke();

  // Inner brass highlight rim
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(22, 22, 468, subText ? 84 : 62, 8);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fffbeb';
  ctx.font = '900 24px Orbitron, sans-serif';
  ctx.fillText(String(text || '').slice(0, 32), 256, subText ? 48 : 53);

  if (subText) {
    ctx.fillStyle = '#fde047';
    ctx.font = '800 18px Orbitron, monospace';
    ctx.fillText(String(subText).slice(0, 34), 256, 84);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ============================================================
// CUSTOM GLSL OCEAN BASIN + PROCEDURAL HEX GRID + FOW SHADER
// ============================================================

const OCEAN_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAmp;
  uniform float uWaveSpeed;
  uniform vec2 uTableHalfSize;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying vec2 vUv;

  float waveHeight(vec2 p, float t) {
    float w1 = sin(dot(p, vec2(0.42, 0.28)) + t * 1.35) * 0.46;
    float w2 = sin(dot(p, vec2(-0.34, 0.56)) + t * 1.12) * 0.30;
    float w3 = sin(dot(p, vec2(0.78, -0.44)) + t * 1.85) * 0.16;
    float w4 = cos(dot(p, vec2(-0.92, -0.72)) + t * 2.25) * 0.08;
    return (w1 + w2 + w3 + w4) * uWaveAmp;
  }

  void main() {
    vUv = uv;
    vec4 worldBase = modelMatrix * vec4(position, 1.0);
    vec2 p = worldBase.xz;

    // Gently dampen swell height right next to the carved mahogany basin walls
    vec2 edgeDist = clamp((uTableHalfSize - abs(p)) / 2.2, 0.0, 1.0);
    float edgeMask = edgeDist.x * edgeDist.y;

    float t = uTime * uWaveSpeed;
    float h = waveHeight(p, t) * edgeMask;
    float eps = 0.25;
    float hx = waveHeight(p + vec2(eps, 0.0), t) * edgeMask;
    float hz = waveHeight(p + vec2(0.0, eps), t) * edgeMask;

    vec3 displaced = worldBase.xyz + vec3(0.0, h, 0.0);
    vWorldPos = displaced;
    vNormal = normalize(vec3(h - hx, eps, h - hz));
    vCrest = clamp((h / max(0.01, uWaveAmp)) * 0.5 + 0.5, 0.0, 1.0);

    gl_Position = projectionMatrix * viewMatrix * vec4(displaced, 1.0);
  }
`;

const OCEAN_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uOceanDeep;
  uniform vec3 uOceanShallow;
  uniform vec3 uOceanFoam;
  uniform vec3 uGridGlowColor;
  uniform vec3 uSunColor;
  uniform vec3 uLampColor;
  uniform vec3 uSunDir;
  uniform vec3 uLampPosA;
  uniform vec3 uLampPosB;
  uniform vec2 uOriginXZ;
  uniform float uHexRadius;
  uniform vec2 uGridSize;
  uniform float uGridOpacity;
  uniform float uLightningFlash;
  uniform sampler2D uFowTex;
  uniform float uFowStrength;

  varying vec3 vWorldPos;
  varying vec3 vNormal;
  varying float vCrest;
  varying vec2 vUv;

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      s += a * noise2(p);
      p = p * 2.04 + vec2(17.1, 9.2);
      a *= 0.5;
    }
    return s;
  }

  void main() {
    vec2 wxz = vWorldPos.xz;
    vec3 V = normalize(cameraPosition - vWorldPos);

    // High-frequency micro-ripple normal perturbation
    float r1 = noise2(wxz * 0.85 + vec2(uTime * 0.45, uTime * 0.25));
    float r2 = noise2(wxz * 1.75 - vec2(uTime * 0.35, -uTime * 0.52));
    vec3 N = normalize(vNormal + vec3((r1 - 0.5) * 0.22, 0.0, (r2 - 0.5) * 0.22));

    // Submerged bathymetric topography & glowing contour bands
    float bathy = fbm(wxz * 0.075 + vec2(3.1, 7.4));
    float contourLines = smoothstep(0.92, 0.99, abs(sin(bathy * 24.0)));
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.4);

    vec3 col = mix(uOceanDeep, uOceanShallow, clamp(bathy * 0.65 + vCrest * 0.35 + fresnel * 0.48, 0.0, 1.0));
    col += uOceanShallow * contourLines * 0.24;

    // Warm overhead war-room tungsten lamp pools + specular glints
    vec3 L1 = normalize(uLampPosA - vWorldPos);
    vec3 L2 = normalize(uLampPosB - vWorldPos);
    float d1 = length(uLampPosA - vWorldPos);
    float d2 = length(uLampPosB - vWorldPos);
    float att1 = 1.0 / (1.0 + 0.00052 * d1 * d1);
    float att2 = 1.0 / (1.0 + 0.00052 * d2 * d2);

    vec3 H1 = normalize(L1 + V);
    vec3 H2 = normalize(L2 + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 64.0) * att1;
    float spec2 = pow(max(dot(N, H2), 0.0), 64.0) * att2;
    float diffLamps = (max(dot(N, L1), 0.0) * att1 + max(dot(N, L2), 0.0) * att2) * 0.42;

    vec3 Ls = normalize(uSunDir);
    vec3 Hs = normalize(Ls + V);
    float sunSpec = pow(max(dot(N, Hs), 0.0), 110.0) * 0.72;
    float sunDiff = max(dot(N, Ls), 0.0) * 0.38;

    col *= (0.72 + sunDiff + diffLamps);
    col += uLampColor * (spec1 + spec2) * 1.15;
    col += uSunColor * sunSpec;

    // Subtle wind-whipped whitecap foam on high wave crests
    float foamMask = smoothstep(0.76, 0.97, vCrest * 0.78 + r2 * 0.35);
    col = mix(col, uOceanFoam, foamMask * 0.30);

    // Storm lightning sheet reflection
    col += vec3(0.62, 0.80, 1.0) * uLightningFlash * (0.28 + fresnel * 0.45);

    // Exact procedural recessed pointy-top hex grid matching pitBossHex.js
    vec2 rel = wxz - uOriginXZ;
    float qf = (0.577350269 * rel.x - 0.333333333 * rel.y) / uHexRadius;
    float rf = (0.666666667 * rel.y) / uHexRadius;
    float sf = -qf - rf;

    float rq = floor(qf + 0.5);
    float rr = floor(rf + 0.5);
    float rs = floor(sf + 0.5);

    float dq = abs(rq - qf);
    float dr = abs(rr - rf);
    float ds = abs(rs - sf);
    if (dq > dr && dq > ds) {
      rq = -rr - rs;
    } else if (dr > ds) {
      rr = -rq - rs;
    }

    float oddBit = mod(rr, 2.0);
    float colIdx = rq + floor((rr - oddBit) * 0.5 + 0.001);
    bool inGrid = (colIdx >= 0.0 && colIdx < uGridSize.x && rr >= 0.0 && rr < uGridSize.y);

    float cx = uHexRadius * (1.732050808 * rq + 0.866025404 * rr);
    float cz = uHexRadius * (1.5 * rr);
    vec2 localHex = (rel - vec2(cx, cz)) / uHexRadius;
    vec2 ap = abs(localHex);
    float hexMetric = max(ap.x, ap.x * 0.5 + ap.y * 0.866025404);
    float distToEdge = 0.866025404 - hexMetric;

    // Screen-space anti-aliased recessed brass-etched hex line
    float fw = max(fwidth(distToEdge), 0.0045);
    float lineCore = 1.0 - smoothstep(0.012, 0.012 + fw * 1.45, distToEdge);
    float lineHalo = 1.0 - smoothstep(0.0, 0.055 + fw * 2.0, distToEdge);
    float camDist = length(cameraPosition - vWorldPos);
    float distFade = clamp(1.25 - camDist * 0.0055, 0.38, 1.0);

    // Smooth Fog of War sampling in continuous hex-grid UV space
    vec2 fowUv = vec2(
      clamp((colIdx + 0.5) / max(1.0, uGridSize.x), 0.0, 1.0),
      clamp((rr + 0.5) / max(1.0, uGridSize.y), 0.0, 1.0)
    );
    // Use continuous hex-unit coords for smooth linear FOW filtering across hex borders
    vec2 contUv = vec2(
      clamp((rel.x / (uHexRadius * 1.732050808) + 0.5) / max(1.0, uGridSize.x), 0.0, 1.0),
      clamp((rel.y / (uHexRadius * 1.5) + 0.5) / max(1.0, uGridSize.y), 0.0, 1.0)
    );
    float fowVis = mix(1.0, texture2D(uFowTex, contUv).r, uFowStrength);

    if (inGrid) {
      float gridAlpha = uGridOpacity * distFade * mix(0.28, 1.0, fowVis);
      // Recessed dark groove under the glowing etched line for tactile depth
      col *= (1.0 - lineHalo * 0.16 * gridAlpha);
      col += uGridGlowColor * (lineCore * 0.52 + lineHalo * 0.14) * gridAlpha;
    }

    // Apply stormy Fog of War shadow + swirling cold mist over unseen ocean sectors
    float mist = fbm(wxz * 0.14 + vec2(uTime * 0.12, -uTime * 0.08));
    vec3 fowDarkCol = mix(uOceanDeep * 0.24, vec3(0.04, 0.07, 0.12), mist * 0.55);
    col = mix(fowDarkCol, col, clamp(fowVis * 0.86 + 0.14, 0.0, 1.0));

    // Subtle basin perimeter ambient occlusion where ocean meets gunmetal rim
    vec2 rimDist = min(vUv, 1.0 - vUv);
    float rimAo = smoothstep(0.0, 0.045, min(rimDist.x, rimDist.y));
    col *= (0.62 + 0.38 * rimAo);

    gl_FragColor = vec4(col, 1.0);
  }
`;

// ============================================================
// GEOMETRY HELPERS
// ============================================================

function createHexRingGeometry(innerR, outerR) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6; // pointy-top vertices
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const hole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    if (i === 0) hole.moveTo(x, y);
    else hole.lineTo(x, y);
  }
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI * 0.5);
  return geo;
}

function createHexPadGeometry(radius) {
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 - Math.PI / 6;
    const x = Math.cos(a) * radius;
    const y = Math.sin(a) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ShapeGeometry(shape);
  geo.rotateX(-Math.PI * 0.5);
  return geo;
}

function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((child) => {
    if (child.geometry && !child.userData.sharedGeo) {
      child.geometry.dispose();
    }
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      for (const m of mats) {
        if (!m || m.userData?.sharedMat) continue;
        if (m.map && !m.userData?.sharedTex) m.map.dispose();
        m.dispose();
      }
    }
  });
}

// ============================================================
// MAIN CLASS: PitBossWarTable3D
// ============================================================

export class PitBossWarTable3D {
  constructor(canvas, options = {}) {
    this.canvas = canvas || null;
    this.options = options || {};
    this.isSupported = false;
    this.initError = null;
    this.disposed = false;

    this.time = 0;
    this.dims = computeWarTableDimensions(PIT_BOSS_GRID.cols, PIT_BOSS_GRID.rows);
    this.theater = WAR_TABLE_THEATERS.indian_ocean;
    this.activePreset = options.initialPreset || 'diorama';
    this.autoCinema = options.autoCinema !== false;

    // Camera orbital rig state
    const presetCfg = WAR_TABLE_CAMERA_PRESETS[this.activePreset] || WAR_TABLE_CAMERA_PRESETS.diorama;
    const baseSpan = Math.max(this.dims.tableWidth, this.dims.tableDepth);
    this.camCurrent = {
      targetX: 0,
      targetY: 0.4,
      targetZ: 0,
      yawDeg: presetCfg.yawDeg,
      pitchDeg: presetCfg.pitchDeg,
      dist: baseSpan * presetCfg.distanceScale,
      fov: presetCfg.fov
    };
    this.camGoal = { ...this.camCurrent };
    this.userCameraOverride = false;
    this.shakeTime = 0;
    this.shakeMag = 0;

    // Pointer/keyboard camera control state
    this._controlsBound = false;
    this._dragMode = null; // 'orbit' | 'pan'
    this._dragStartX = 0;
    this._dragStartY = 0;
    this._dragMoved = 0;
    this._keysDown = new Set();

    // Asset texture cache
    this._texLoader = new THREE.TextureLoader();
    this._loadedTextures = new Map();
    this._sharedTextures = new Map();

    // Scene state caches
    this._mapSig = null;
    this._fowSig = null;
    this._fowTexture = null;
    this._overlaySig = null;
    this._triggeredEventKey = null;
    this._lightningFlash = 0;
    this._lightningCooldown = 2.4;

    // Dynamic entity registries
    this._unitRigs = new Map();
    this._shipRigs = new Map();
    this._napalmRigs = new Map();
    this._islandSurfRings = [];
    this._rigFlares = [];
    this._stormCells = [];
    this._vfx = {
      missiles: [],
      tracers: [],
      flares: [],
      explosions: [],
      shockwaves: [],
      plumes: [],
      wrecks: [],
      popups: [],
      flashLights: []
    };

    if (!this.canvas) {
      this.initError = new Error('PitBossWarTable3D requires a valid HTMLCanvasElement.');
      if (options.throwOnUnsupported) throw this.initError;
      return;
    }

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: this.canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      this.renderer.setPixelRatio(Math.min(typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1, 2));
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.15;
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.isSupported = true;
    } catch (err) {
      this.isSupported = false;
      this.initError = err;
      if (options.throwOnUnsupported) throw err;
      return;
    }

    this._initScene();
    this._initSharedTextures();
    this._initWarRoomBackdrop();
    this._initLightingRig();
    this._buildTableForDims(this.dims, this.theater);
    this.resize(
      options.width || this.canvas.clientWidth || 1280,
      options.height || this.canvas.clientHeight || 720
    );

    if (options.bindControls !== false) {
      this.attachControls();
    }
  }

  // ----------------------------------------------------------
  // INITIALIZATION & ASSET TEXTURES
  // ----------------------------------------------------------

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#060c16');
    this.scene.fog = new THREE.FogExp2(this.theater.ambientFog, this.theater.fogDensity);

    this.camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.5, 420);
    this.raycaster = new THREE.Raycaster();
    this._waterPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    // Organized scene hierarchy
    this.roomGroup = new THREE.Group();
    this.tableFrameGroup = new THREE.Group();
    this.oceanGroup = new THREE.Group();
    this.terrainGroup = new THREE.Group();
    this.shipsGroup = new THREE.Group();
    this.overlaysGroup = new THREE.Group();
    this.napalmGroup = new THREE.Group();
    this.cloudsGroup = new THREE.Group();
    this.unitsGroup = new THREE.Group();
    this.vfxGroup = new THREE.Group();

    this.scene.add(
      this.roomGroup,
      this.tableFrameGroup,
      this.oceanGroup,
      this.terrainGroup,
      this.shipsGroup,
      this.overlaysGroup,
      this.napalmGroup,
      this.cloudsGroup,
      this.unitsGroup,
      this.vfxGroup
    );
  }

  _initSharedTextures() {
    const reg = (key, fallbackTex, assetUrl, opts = {}) => {
      const entry = {
        tex: fallbackTex,
        isFallback: true,
        subscribers: new Set()
      };
      this._sharedTextures.set(key, entry);

      if (assetUrl && typeof Image !== 'undefined') {
        this._texLoader.load(
          assetUrl,
          (loaded) => {
            if (this.disposed) {
              loaded.dispose();
              return;
            }
            loaded.colorSpace = THREE.SRGBColorSpace;
            if (opts.repeat) {
              loaded.wrapS = THREE.RepeatWrapping;
              loaded.wrapT = THREE.RepeatWrapping;
              loaded.repeat.set(opts.repeat[0], opts.repeat[1]);
            }
            if (this.renderer && this.renderer.capabilities) {
              loaded.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
            }
            const old = entry.tex;
            entry.tex = loaded;
            entry.isFallback = false;
            for (const mat of entry.subscribers) {
              if (mat && 'map' in mat) {
                mat.map = loaded;
                mat.needsUpdate = true;
              }
            }
            if (old && old !== loaded) old.dispose();
          },
          undefined,
          () => {
            // Keep procedural fallback silently if asset is missing or offline
          }
        );
      }
      return entry;
    };

    reg('mahogany', createProceduralMahoganyTexture(), WAR_TABLE_ASSETS.tableMahoganyTrim, { repeat: [4, 1] });
    reg('warroomFloor', createProceduralWarroomFloorTexture(), WAR_TABLE_ASSETS.tableWarroomFloor, { repeat: [16, 16] });
    reg('cloudA', createProceduralCloudTexture(0), WAR_TABLE_ASSETS.cloudStormA);
    reg('cloudB', createProceduralCloudTexture(1), WAR_TABLE_ASSETS.cloudStormB);
    reg('rockCliff', createProceduralTerrainTexture('fjord'), WAR_TABLE_ASSETS.terrainRockCliff, { repeat: [2, 2] });
    reg('atollSand', createProceduralTerrainTexture('atoll'), WAR_TABLE_ASSETS.terrainAtollSand, { repeat: [2, 2] });
    reg('fireball', createProceduralVfxTexture('fireball'), WAR_TABLE_ASSETS.vfxExplosionFireball);
    reg('waterPlume', createProceduralVfxTexture('plume'), WAR_TABLE_ASSETS.vfxWaterPlume);

    // Pure procedural precision textures
    this._sharedTextures.set('compassRose', { tex: createBrassCompassRoseTexture(), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('shadowDisc', { tex: createSoftShadowDiscTexture(), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('wake', { tex: createWakeTexture(), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('bogey', { tex: createBogeySilhouetteTexture(), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('acBlueFallback', { tex: createProceduralAircraftFallbackTexture(true), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('acRedFallback', { tex: createProceduralAircraftFallbackTexture(false), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('carrierBlueFallback', { tex: createProceduralShipDeckTexture('carrier', true), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('carrierRedFallback', { tex: createProceduralShipDeckTexture('carrier', false), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('escortBlueFallback', { tex: createProceduralShipDeckTexture('cruiser', true), isFallback: false, subscribers: new Set() });
    this._sharedTextures.set('escortRedFallback', { tex: createProceduralShipDeckTexture('cruiser', false), isFallback: false, subscribers: new Set() });
  }

  _bindSharedTexture(key, mat) {
    const entry = this._sharedTextures.get(key);
    if (!entry || !mat) return;
    mat.map = entry.tex;
    mat.userData = { ...(mat.userData || {}), sharedTex: true };
    entry.subscribers.add(mat);
    mat.needsUpdate = true;
  }

  _loadSpriteTexture(url, fallbackKey, onReadyMat) {
    const fallbackEntry = this._sharedTextures.get(fallbackKey);
    const fallbackTex = fallbackEntry ? fallbackEntry.tex : null;
    if (!url || typeof Image === 'undefined') {
      if (onReadyMat && fallbackTex) {
        onReadyMat.map = fallbackTex;
        onReadyMat.userData = { ...(onReadyMat.userData || {}), sharedTex: true };
        onReadyMat.needsUpdate = true;
      }
      return fallbackTex;
    }

    let rec = this._loadedTextures.get(url);
    if (!rec) {
      rec = { tex: fallbackTex, loaded: false, failed: false, waiting: new Set() };
      this._loadedTextures.set(url, rec);
      this._texLoader.load(
        url,
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          if (this.renderer && this.renderer.capabilities) {
            tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
          }
          rec.tex = tex;
          rec.loaded = true;
          for (const m of rec.waiting) {
            if (m) {
              m.map = tex;
              m.needsUpdate = true;
            }
          }
          rec.waiting.clear();
        },
        undefined,
        () => {
          rec.failed = true;
          rec.waiting.clear();
        }
      );
    }

    if (onReadyMat) {
      onReadyMat.map = rec.tex || fallbackTex;
      onReadyMat.userData = { ...(onReadyMat.userData || {}), sharedTex: true };
      onReadyMat.needsUpdate = true;
      if (!rec.loaded && !rec.failed) {
        rec.waiting.add(onReadyMat);
      }
    }
    return rec.tex || fallbackTex;
  }

  _initWarRoomBackdrop() {
    // Expansive steel-grate Flag Plot floor
    const floorGeo = new THREE.PlaneGeometry(340, 340);
    floorGeo.rotateX(-Math.PI * 0.5);
    const floorMat = new THREE.MeshStandardMaterial({
      color: '#3c4c60',
      emissive: '#0a121e',
      emissiveIntensity: 0.55,
      roughness: 0.68,
      metalness: 0.48
    });
    this._bindSharedTexture('warroomFloor', floorMat);
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -14.0;
    floorMesh.receiveShadow = true;
    this.roomGroup.add(floorMesh);

    // Dim vaulted octagonal naval Flag Plot command room walls
    const wallGeo = new THREE.CylinderGeometry(148, 152, 86, 12, 1, true);
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#0a1220',
      roughness: 0.85,
      metalness: 0.35,
      side: THREE.BackSide
    });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.y = 26;
    this.roomGroup.add(wallMesh);

    // Subtle vertical bulkhead ribs & warm distant console indicator strips
    const ribMat = new THREE.MeshStandardMaterial({
      color: '#131d2d',
      roughness: 0.65,
      metalness: 0.55
    });
    const stripMat = new THREE.MeshBasicMaterial({
      color: '#b8762d',
      transparent: true,
      opacity: 0.42
    });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const rx = Math.cos(ang) * 144;
      const rz = Math.sin(ang) * 144;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(3.2, 74, 3.2), ribMat);
      rib.position.set(rx, 22, rz);
      rib.lookAt(0, 22, 0);
      this.roomGroup.add(rib);

      const strip = new THREE.Mesh(new THREE.BoxGeometry(16, 0.55, 0.5), stripMat);
      strip.position.set(Math.cos(ang + 0.26) * 142, 4.5, Math.sin(ang + 0.26) * 142);
      strip.lookAt(0, 4.5, 0);
      this.roomGroup.add(strip);
    }
  }

  _initLightingRig() {
    this.hemiLight = new THREE.HemisphereLight(
      this.theater.hemiSkyColor,
      this.theater.hemiGroundColor,
      0.72
    );
    this.scene.add(this.hemiLight);

    // Warm overhead war-room Admiralty tungsten spotlights
    this.lampA = new THREE.SpotLight(this.theater.lampLightColor, 95, 160, Math.PI * 0.42, 0.58, 1.05);
    this.lampA.position.set(-16, 46, 12);
    this.lampA.target.position.set(-10, 0, 0);
    this.scene.add(this.lampA, this.lampA.target);

    this.lampB = new THREE.SpotLight(this.theater.lampLightColor, 95, 160, Math.PI * 0.42, 0.58, 1.05);
    this.lampB.position.set(16, 46, -12);
    this.lampB.target.position.set(10, 0, 0);
    this.scene.add(this.lampB, this.lampB.target);

    // Directional key light for crisp island cliffs, brass brackets & ship hulls
    this.sunLight = new THREE.DirectionalLight(this.theater.sunLightColor, 1.65);
    this.sunLight.position.set(28, 42, -26);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 6;
    this.sunLight.shadow.camera.far = 140;
    this.sunLight.shadow.camera.left = -45;
    this.sunLight.shadow.camera.right = 45;
    this.sunLight.shadow.camera.top = 36;
    this.sunLight.shadow.camera.bottom = -36;
    this.sunLight.shadow.bias = -0.0012;
    this.scene.add(this.sunLight);

    // Cool nautical rim fill light
    this.rimLight = new THREE.DirectionalLight(this.theater.rimLightColor, 0.68);
    this.rimLight.position.set(-34, 18, 30);
    this.scene.add(this.rimLight);

    // Transient lightning illumination point light
    this.lightningLight = new THREE.PointLight('#b4d8ff', 0, 120, 1.3);
    this.lightningLight.position.set(0, 18, 0);
    this.scene.add(this.lightningLight);

    // Pool of 3 dynamic combat flash lights for detonations
    for (let i = 0; i < 3; i++) {
      const pl = new THREE.PointLight('#ff9a3c', 0, 26, 1.6);
      pl.position.set(0, -100, 0);
      this.scene.add(pl);
      this._vfx.flashLights.push({ light: pl, life: 0, maxLife: 0.4, peakIntensity: 18 });
    }
  }

  // ----------------------------------------------------------
  // CARVED MAHOGANY WAR TABLE FRAME & OCEAN BASIN BUILDER
  // ----------------------------------------------------------

  _buildTableForDims(dims, theater) {
    disposeObject3D(this.tableFrameGroup);
    this.tableFrameGroup.clear();
    disposeObject3D(this.oceanGroup);
    this.oceanGroup.clear();

    const w = dims.tableWidth;
    const d = dims.tableDepth;
    const rw = dims.railWidth;
    const rh = dims.railHeight;
    const halfW = w * 0.5;
    const halfD = d * 0.5;

    // 1. Recessed Gunmetal Inner Bevel Lip framing the water basin
    const lipMat = new THREE.MeshStandardMaterial({
      color: '#252c36',
      roughness: 0.34,
      metalness: 0.78
    });
    const lipThick = 0.52;
    const lipH = 1.15;
    const lipSpecs = [
      [w + lipThick * 2, lipH, lipThick, 0, 0.12, -halfD - lipThick * 0.5],
      [w + lipThick * 2, lipH, lipThick, 0, 0.12, halfD + lipThick * 0.5],
      [lipThick, lipH, d, -halfW - lipThick * 0.5, 0.12, 0],
      [lipThick, lipH, d, halfW + lipThick * 0.5, 0.12, 0]
    ];
    for (const [bw, bh, bd, bx, by, bz] of lipSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), lipMat);
      m.position.set(bx, by, bz);
      m.receiveShadow = true;
      this.tableFrameGroup.add(m);
    }

    // 2. Heavy Carved Mahogany Outer Rails + Chamfered Molding + Lower Apron
    const woodMat = new THREE.MeshStandardMaterial({
      color: '#6b3620',
      roughness: 0.36,
      metalness: 0.08
    });
    this._bindSharedTexture('mahogany', woodMat);

    const railTopY = 0.55;
    const railCenterY = railTopY - rh * 0.5;
    const outerW = w + rw * 2;
    const outerD = d + rw * 2;

    const railSpecs = [
      [outerW, rh, rw, 0, railCenterY, -(halfD + rw * 0.5)],
      [outerW, rh, rw, 0, railCenterY, (halfD + rw * 0.5)],
      [rw, rh, d, -(halfW + rw * 0.5), railCenterY, 0],
      [rw, rh, d, (halfW + rw * 0.5), railCenterY, 0]
    ];
    for (const [bw, bh, bd, bx, by, bz] of railSpecs) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), woodMat);
      rail.position.set(bx, by, bz);
      rail.castShadow = true;
      rail.receiveShadow = true;
      this.tableFrameGroup.add(rail);
    }

    // Chamfered top molding trim strip running around outer perimeter
    const trimH = 0.32;
    const trimW = rw * 0.88;
    const trimSpecs = [
      [outerW - 0.35, trimH, trimW, 0, railTopY + trimH * 0.45, -(halfD + rw * 0.5)],
      [outerW - 0.35, trimH, trimW, 0, railTopY + trimH * 0.45, (halfD + rw * 0.5)],
      [trimW, trimH, d + 0.35, -(halfW + rw * 0.5), railTopY + trimH * 0.45, 0],
      [trimW, trimH, d + 0.35, (halfW + rw * 0.5), railTopY + trimH * 0.45, 0]
    ];
    for (const [bw, bh, bd, bx, by, bz] of trimSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), woodMat);
      m.position.set(bx, by, bz);
      m.receiveShadow = true;
      this.tableFrameGroup.add(m);
    }

    // Under-table carved mahogany hull cabinet & 4 stout pedestal legs descending to war-room floor
    const apronMat = new THREE.MeshStandardMaterial({
      color: '#2d150c',
      roughness: 0.52,
      metalness: 0.12
    });
    const underBox = new THREE.Mesh(new THREE.BoxGeometry(outerW - 1.2, 4.2, outerD - 1.2), apronMat);
    underBox.position.set(0, railCenterY - rh * 0.5 - 2.0, 0);
    this.tableFrameGroup.add(underBox);

    const legGeo = new THREE.CylinderGeometry(1.55, 2.25, 11.2, 8);
    const legOffsets = [
      [-halfW * 0.78, -halfD * 0.72],
      [halfW * 0.78, -halfD * 0.72],
      [-halfW * 0.78, halfD * 0.72],
      [halfW * 0.78, halfD * 0.72]
    ];
    for (const [lx, lz] of legOffsets) {
      const leg = new THREE.Mesh(legGeo, apronMat);
      leg.position.set(lx, -8.8, lz);
      this.tableFrameGroup.add(leg);
    }

    // 3. Machined Gleaming Brass Corner Brackets & Domed Brass Rivets
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d8a64e',
      roughness: 0.24,
      metalness: 0.88
    });
    const cornerArm = rw * 1.45;
    const corners = [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ];
    const rivetGeo = new THREE.SphereGeometry(0.19, 10, 8);
    for (const [sx, sz] of corners) {
      const cx = sx * (halfW + rw * 0.52);
      const cz = sz * (halfD + rw * 0.52);

      // Corner cap L-plate
      const capA = new THREE.Mesh(new THREE.BoxGeometry(cornerArm, 0.24, rw * 0.96), brassMat);
      capA.position.set(cx - sx * (cornerArm * 0.5 - rw * 0.52), railTopY + trimH + 0.04, cz);
      this.tableFrameGroup.add(capA);

      const capB = new THREE.Mesh(new THREE.BoxGeometry(rw * 0.96, 0.24, cornerArm), brassMat);
      capB.position.set(cx, railTopY + trimH + 0.04, cz - sz * (cornerArm * 0.5 - rw * 0.52));
      this.tableFrameGroup.add(capB);

      // Outer vertical corner armor angle
      const sideA = new THREE.Mesh(new THREE.BoxGeometry(cornerArm, rh * 0.86, 0.24), brassMat);
      sideA.position.set(cx - sx * (cornerArm * 0.5 - rw * 0.52), railCenterY + 0.1, sz * (halfD + rw + 0.05));
      this.tableFrameGroup.add(sideA);

      const sideB = new THREE.Mesh(new THREE.BoxGeometry(0.24, rh * 0.86, cornerArm), brassMat);
      sideB.position.set(sx * (halfW + rw + 0.05), railCenterY + 0.1, cz - sz * (cornerArm * 0.5 - rw * 0.52));
      this.tableFrameGroup.add(sideB);

      // Domed brass rivets on each bracket
      const rivetOffsets = [
        [cx - sx * 0.25, cz - sz * 0.25],
        [cx - sx * (cornerArm - rw * 0.72), cz],
        [cx, cz - sz * (cornerArm - rw * 0.72)]
      ];
      for (const [rx, rz] of rivetOffsets) {
        const riv = new THREE.Mesh(rivetGeo, brassMat);
        riv.scale.set(1, 0.55, 1);
        riv.position.set(rx, railTopY + trimH + 0.17, rz);
        this.tableFrameGroup.add(riv);
      }
    }

    // 4. Engraved Inlaid Brass Latitude / Longitude Coordinate Plaques along N/S/E/W rails
    const lonLabels = theater.id === 'hormuz'
      ? ['054E', '055E', '056E', '057E', '058E', '059E']
      : (theater.id === 'indian_ocean'
        ? ['068E', '070E', '072E', '074E', '076E', '078E']
        : ['014W', '012W', '010W', '008W', '006W', '004W']);
    const latLabels = theater.id === 'hormuz'
      ? ['27N', '26N', '25N', '24N']
      : (theater.id === 'indian_ocean'
        ? ['06S', '08S', '10S', '12S']
        : ['66N', '64N', '62N', '60N']);

    const hPlaqueTex = createCoordPlaqueTexture(lonLabels, true);
    const vPlaqueTex = createCoordPlaqueTexture(latLabels, false);
    const plaqueY = railTopY + trimH + 0.07;

    if (hPlaqueTex) {
      const hMat = new THREE.MeshStandardMaterial({
        map: hPlaqueTex,
        roughness: 0.30,
        metalness: 0.78
      });
      const hLen = w * 0.76;
      const hW = rw * 0.44;
      const nPlaque = new THREE.Mesh(new THREE.PlaneGeometry(hLen, hW), hMat);
      nPlaque.rotation.x = -Math.PI * 0.5;
      nPlaque.position.set(0, plaqueY, -(halfD + rw * 0.5));
      this.tableFrameGroup.add(nPlaque);

      const sPlaque = new THREE.Mesh(new THREE.PlaneGeometry(hLen, hW), hMat);
      sPlaque.rotation.x = -Math.PI * 0.5;
      sPlaque.position.set(0, plaqueY, halfD + rw * 0.5);
      this.tableFrameGroup.add(sPlaque);
    }

    if (vPlaqueTex) {
      const vMat = new THREE.MeshStandardMaterial({
        map: vPlaqueTex,
        roughness: 0.30,
        metalness: 0.78
      });
      const vLen = d * 0.70;
      const vW = rw * 0.44;
      const wPlaque = new THREE.Mesh(new THREE.PlaneGeometry(vW, vLen), vMat);
      wPlaque.rotation.x = -Math.PI * 0.5;
      wPlaque.position.set(-(halfW + rw * 0.5), plaqueY, 0);
      this.tableFrameGroup.add(wPlaque);

      const ePlaque = new THREE.Mesh(new THREE.PlaneGeometry(vW, vLen), vMat);
      ePlaque.rotation.x = -Math.PI * 0.5;
      ePlaque.position.set(halfW + rw * 0.5, plaqueY, 0);
      this.tableFrameGroup.add(ePlaque);
    }

    // 5. Inlaid 3D Gleaming Brass Compass Rose Medallion at SW Table Rail Corner!
    const compassGroup = new THREE.Group();
    const compR = rw * 0.58;
    const bezel = new THREE.Mesh(new THREE.CylinderGeometry(compR * 1.12, compR * 1.18, 0.28, 32), brassMat);
    compassGroup.add(bezel);

    const dialMat = new THREE.MeshStandardMaterial({
      roughness: 0.28,
      metalness: 0.76
    });
    this._bindSharedTexture('compassRose', dialMat);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(compR * 1.02, 32), dialMat);
    dial.rotation.x = -Math.PI * 0.5;
    dial.position.y = 0.15;
    compassGroup.add(dial);

    // Subtle glass lens sheen over compass rose
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#e0f2fe',
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.18
    });
    const glass = new THREE.Mesh(new THREE.CircleGeometry(compR * 1.0, 24), glassMat);
    glass.rotation.x = -Math.PI * 0.5;
    glass.position.y = 0.18;
    compassGroup.add(glass);

    compassGroup.position.set(-(halfW + rw * 0.52), railTopY + trimH + 0.06, halfD + rw * 0.52);
    this.tableFrameGroup.add(compassGroup);

    // 6. Custom GLSL Animated Ocean Basin Mesh + Recessed Hex Grid + FOW Mask
    this._ensureFowTexture(dims.cols, dims.rows);
    const oceanGeo = new THREE.PlaneGeometry(w, d, 128, 96);
    oceanGeo.rotateX(-Math.PI * 0.5);

    this.oceanMaterial = new THREE.ShaderMaterial({
      vertexShader: OCEAN_VERTEX_SHADER,
      fragmentShader: OCEAN_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uWaveAmp: { value: theater.waveAmp },
        uWaveSpeed: { value: theater.waveSpeed },
        uTableHalfSize: { value: new THREE.Vector2(halfW, halfD) },
        uOceanDeep: { value: new THREE.Color(theater.oceanDeep) },
        uOceanShallow: { value: new THREE.Color(theater.oceanShallow) },
        uOceanFoam: { value: new THREE.Color(theater.oceanFoam) },
        uGridGlowColor: { value: new THREE.Color(theater.gridGlowColor) },
        uSunColor: { value: new THREE.Color(theater.sunLightColor) },
        uLampColor: { value: new THREE.Color(theater.lampLightColor) },
        uSunDir: { value: new THREE.Vector3(0.45, 0.72, -0.52).normalize() },
        uLampPosA: { value: new THREE.Vector3(-16, 46, 12) },
        uLampPosB: { value: new THREE.Vector3(16, 46, -12) },
        uOriginXZ: { value: new THREE.Vector2(dims.originX, dims.originZ) },
        uHexRadius: { value: dims.hexRadius },
        uGridSize: { value: new THREE.Vector2(dims.cols, dims.rows) },
        uGridOpacity: { value: 0.72 },
        uLightningFlash: { value: 0 },
        uFowTex: { value: this._fowTexture },
        uFowStrength: { value: 0 }
      }
    });
    const oceanMesh = new THREE.Mesh(oceanGeo, this.oceanMaterial);
    oceanMesh.position.y = 0;
    this.oceanGroup.add(oceanMesh);
  }

  _ensureFowTexture(cols, rows) {
    if (this._fowTexture && this._fowTexture.image.width === cols && this._fowTexture.image.height === rows) {
      return;
    }
    if (this._fowTexture) this._fowTexture.dispose();
    const data = new Uint8Array(cols * rows * 4);
    data.fill(255);
    const tex = new THREE.DataTexture(data, cols, rows, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    this._fowTexture = tex;
    this._fowSig = null;
  }

  _updateFowTexture(state, ui) {
    if (!state || !state.map || !this._fowTexture || !this.oceanMaterial) return;
    const cols = state.map.cols || this.dims.cols;
    const rows = state.map.rows || this.dims.rows;
    this._ensureFowTexture(cols, rows);
    this.oceanMaterial.uniforms.uFowTex.value = this._fowTexture;

    const radarSettings = ui && ui.cicRadarSettings;
    const fowActive = state.fogOfWarEnabled !== false && (!radarSettings || radarSettings.fogOfWar !== false);
    this.oceanMaterial.uniforms.uFowStrength.value = fowActive ? 1.0 : 0.0;
    if (!fowActive) return;

    const playerSide = (ui && ui.playerSide) || 'p1';
    const isEmcon = Boolean(radarSettings && radarSettings.emissionMode === 'emcon');
    const ownShips = (Array.isArray(state.map.ships) ? state.map.ships : []).filter((s) => s.side === playerSide);
    const ownAir = (Array.isArray(state.units) ? state.units : []).filter((u) => u.alive && u.side === playerSide);

    const sig = `${cols}x${rows}:${isEmcon ? 1 : 0}:${ownShips.map((s) => `${s.col},${s.row}`).join(';')}:${ownAir.map((u) => `${u.col},${u.row},${u.facing}`).join(';')}`;
    if (sig === this._fowSig) return;
    this._fowSig = sig;

    const data = this._fowTexture.image.data;
    const nmPerHex = PIT_BOSS_GRID.nmPerHex;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = { col: c, row: r };
        let vis = 0.0;

        for (const s of ownShips) {
          const sp = getShipSensorSpec(s);
          const dNm = unitDistanceBetweenHexes(s, cell) * nmPerHex;
          const maxR = isEmcon ? sp.visNm : sp.radarNm;
          if (dNm <= maxR) {
            const v = clamp(1.25 - (dNm / Math.max(1, maxR)) * 0.85, 0.38, 1.0);
            if (v > vis) vis = v;
          }
        }

        for (const f of ownAir) {
          const sp = getUnitSensorSpec(f);
          const dNm = unitDistanceBetweenHexes(f, cell) * nmPerHex;
          if (dNm <= sp.visNm) {
            const v = clamp(1.15 - (dNm / Math.max(1, sp.visNm)) * 0.3, 0.75, 1.0);
            if (v > vis) vis = v;
          }
          if (!isEmcon && !(f.statuses && f.statuses.jammed > 0) && !(f.crits && f.crits.radarLoss > 0)) {
            if (dNm <= sp.radarNm) {
              let inCone = true;
              if (sp.coneDeg < 360) {
                const brg = bearingBetweenHexes(f, cell);
                const hdg = facingToRad(f.facing);
                const diff = Math.abs(angleDiffRad(brg, hdg));
                inCone = diff <= ((sp.coneDeg * 0.55) * Math.PI) / 180;
              }
              if (inCone) {
                const v = clamp(1.18 - (dNm / Math.max(1, sp.radarNm)) * 0.80, 0.36, 1.0);
                if (v > vis) vis = v;
              }
            }
          }
        }

        const idx = (r * cols + c) * 4;
        const b = Math.round(clamp(vis, 0, 1) * 255);
        data[idx] = b;
        data[idx + 1] = b;
        data[idx + 2] = b;
        data[idx + 3] = 255;
      }
    }
    this._fowTexture.needsUpdate = true;
  }

  _applyTheaterProfile(theater) {
    this.theater = theater;
    if (this.scene && this.scene.fog) {
      this.scene.fog.color.set(theater.ambientFog);
      this.scene.fog.density = theater.fogDensity;
    }
    if (this.hemiLight) {
      this.hemiLight.color.set(theater.hemiSkyColor);
      this.hemiLight.groundColor.set(theater.hemiGroundColor);
    }
    if (this.sunLight) this.sunLight.color.set(theater.sunLightColor);
    if (this.lampA) this.lampA.color.set(theater.lampLightColor);
    if (this.lampB) this.lampB.color.set(theater.lampLightColor);
    if (this.rimLight) this.rimLight.color.set(theater.rimLightColor);

    if (this.oceanMaterial) {
      const u = this.oceanMaterial.uniforms;
      u.uOceanDeep.value.set(theater.oceanDeep);
      u.uOceanShallow.value.set(theater.oceanShallow);
      u.uOceanFoam.value.set(theater.oceanFoam);
      u.uGridGlowColor.value.set(theater.gridGlowColor);
      u.uSunColor.value.set(theater.sunLightColor);
      u.uLampColor.value.set(theater.lampLightColor);
      u.uWaveAmp.value = theater.waveAmp;
      u.uWaveSpeed.value = theater.waveSpeed;
    }
  }

  // ----------------------------------------------------------
  // SCULPTED 3D DIORAMA TERRAIN & VOLUMETRIC STORM CELLS
  // ----------------------------------------------------------

  _rebuildMapEnvironment(state, theater) {
    disposeObject3D(this.terrainGroup);
    this.terrainGroup.clear();
    disposeObject3D(this.cloudsGroup);
    this.cloudsGroup.clear();
    this._islandSurfRings = [];
    this._rigFlares = [];
    this._stormCells = [];

    const map = state && state.map;
    if (!map) return;

    // 1. Islands (Fjord Crags / Coral Atolls / Hormuz Oil Rigs & Mesas)
    const islands = Array.isArray(map.islands) ? map.islands : [];
    for (const isl of islands) {
      this._buildIslandDiorama(isl, theater);
    }

    // 2. Volumetric Layered Storm Cells (clustered neatly for crisp performance)
    const clouds = Array.isArray(map.clouds) ? map.clouds : [];
    const cloudCells = this._clusterCloudHexes(clouds);
    for (let i = 0; i < cloudCells.length; i++) {
      this._buildStormCell(cloudCells[i], i, theater);
    }
  }

  _buildIslandDiorama(isl, theater) {
    const pos = hexToTableXZ(isl.col, isl.row, this.dims);
    const seed = isl.col * 37.3 + isl.row * 71.9;
    const r = this.dims.hexRadius * 0.92;
    const style = theater.terrainStyle || 'fjord';
    const nameUpper = String(isl.name || '').toUpperCase();
    const isOilRig = style === 'hormuz' && (nameUpper.includes('RIG') || nameUpper.includes('PLATFORM') || nameUpper.includes('BUOY'));

    const group = new THREE.Group();
    group.position.set(pos.x, 0, pos.z);

    if (isOilRig) {
      // Sculpted 3D Hormuz offshore oil rig platform with trusses, helipad & gas flare!
      const steelMat = new THREE.MeshStandardMaterial({ color: '#475569', roughness: 0.45, metalness: 0.75 });
      const deckMat = new THREE.MeshStandardMaterial({ color: '#9a5b2c', roughness: 0.58, metalness: 0.42 });
      const legH = r * 1.15;
      const legOff = r * 0.44;
      for (const [lx, lz] of [[-legOff, -legOff], [legOff, -legOff], [-legOff, legOff], [legOff, legOff]]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.08, r * 0.11, legH, 8), steelMat);
        leg.position.set(lx, legH * 0.42, lz);
        leg.castShadow = true;
        group.add(leg);
      }
      const deck = new THREE.Mesh(new THREE.BoxGeometry(r * 1.24, r * 0.18, r * 1.16), deckMat);
      deck.position.y = legH * 0.88;
      deck.castShadow = true;
      deck.receiveShadow = true;
      group.add(deck);

      // Helipad disc on top
      const heliPad = new THREE.Mesh(
        new THREE.CylinderGeometry(r * 0.34, r * 0.34, r * 0.06, 16),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.65, metalness: 0.3 })
      );
      heliPad.position.set(-r * 0.24, legH * 0.98, 0);
      group.add(heliPad);

      const heliRing = new THREE.Mesh(
        new THREE.RingGeometry(r * 0.22, r * 0.28, 16),
        new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
      );
      heliRing.rotation.x = -Math.PI * 0.5;
      heliRing.position.set(-r * 0.24, legH * 1.02, 0);
      group.add(heliRing);

      // Steel derrick tower + angled gas-flare boom
      const derrick = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 1.05, 4), steelMat);
      derrick.position.set(r * 0.24, legH * 1.38, -r * 0.14);
      group.add(derrick);

      const boom = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.035, r * 0.045, r * 0.95, 6), steelMat);
      boom.rotation.z = -0.78;
      boom.position.set(r * 0.58, legH * 1.22, r * 0.22);
      group.add(boom);

      // Flickering orange gas-flare flame sprite
      const flareMat = new THREE.SpriteMaterial({
        color: '#ffae42',
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this._bindSharedTexture('fireball', flareMat);
      const flare = new THREE.Sprite(flareMat);
      flare.position.set(r * 0.92, legH * 1.56, r * 0.22);
      flare.scale.set(r * 0.58, r * 0.72, 1);
      group.add(flare);
      this._rigFlares.push({ sprite: flare, baseScale: r * 0.62, seed });
    } else {
      // Sculpted deterministic multi-peak 3D relief island mesh
      const segR = 16;
      const segH = 8;
      const islandRad = r * (style === 'fjord' ? 1.38 : 1.24);
      const peakHeight = r * (style === 'fjord' ? 2.25 : (style === 'hormuz' ? 1.28 : 0.92));
      const geo = new THREE.CylinderGeometry(islandRad * 0.14, islandRad * 0.98, peakHeight, segR, segH, false);
      const posAttr = geo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);

      const cLow = new THREE.Color(style === 'fjord' ? '#3a4959' : (style === 'hormuz' ? '#b88b59' : '#ebd09a'));
      const cMid = new THREE.Color(style === 'fjord' ? '#6c8096' : (style === 'hormuz' ? '#8c603d' : '#3a8f67'));
      const cHigh = new THREE.Color(style === 'fjord' ? '#f0f7ff' : (style === 'hormuz' ? '#d4a36e' : '#5cb883'));
      const tmp = new THREE.Color();

      for (let i = 0; i < posAttr.count; i++) {
        let vx = posAttr.getX(i);
        let vy = posAttr.getY(i);
        let vz = posAttr.getZ(i);
        const hNorm = clamp((vy + peakHeight * 0.5) / Math.max(0.01, peakHeight), 0, 1);
        const ang = Math.atan2(vz, vx);
        const lobeA = Math.sin(ang * 3.0 + seed) * 0.22;
        const lobeB = Math.cos(ang * 5.0 - seed * 1.4) * 0.14;
        const radialScale = clamp(0.84 + lobeA + lobeB, 0.52, 1.18);

        // Multi-peak ridge silhouette
        const crag = style === 'fjord'
          ? (0.68 + 0.58 * Math.abs(Math.sin(ang * 2.0 + seed * 0.7)))
          : (0.84 + 0.24 * Math.sin(ang * 3.0 + seed));
        vx *= radialScale;
        vz *= radialScale;
        vy = Math.max(-0.22, hNorm * peakHeight * crag - 0.16);

        posAttr.setXYZ(i, vx, vy, vz);

        if (hNorm < 0.30) tmp.copy(cLow).lerp(cMid, hNorm / 0.30);
        else if (hNorm < 0.62) tmp.copy(cMid);
        else tmp.copy(cMid).lerp(cHigh, (hNorm - 0.62) / 0.38);
        colors[i * 3] = tmp.r;
        colors[i * 3 + 1] = tmp.g;
        colors[i * 3 + 2] = tmp.b;
      }

      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      const terrMat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: style === 'fjord' ? 0.76 : 0.72,
        metalness: 0.08
      });
      this._bindSharedTexture(style === 'fjord' ? 'rockCliff' : 'atollSand', terrMat);

      const islandMesh = new THREE.Mesh(geo, terrMat);
      islandMesh.castShadow = true;
      islandMesh.receiveShadow = true;
      group.add(islandMesh);
    }

    // Animated translucent coastal surf foam ring around every island/rig base
    const surfMat = new THREE.MeshBasicMaterial({
      color: '#e0f7ff',
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const surfRing = new THREE.Mesh(new THREE.RingGeometry(r * 0.86, r * 1.14, 24), surfMat);
    surfRing.rotation.x = -Math.PI * 0.5;
    surfRing.position.y = 0.05;
    group.add(surfRing);
    this._islandSurfRings.push({ mesh: surfRing, seed });

    this.terrainGroup.add(group);
  }

  _clusterCloudHexes(clouds) {
    if (!Array.isArray(clouds) || clouds.length === 0) return [];
    // Group tightly packed squall hexes (within 2.1 hex-units) into sculpted volumetric storm cells
    const clusters = [];
    for (const c of clouds) {
      const u = hexToUnitPos(c.col, c.row);
      let merged = null;
      for (const cl of clusters) {
        if (Math.hypot(u.x - cl.ux, u.y - cl.uy) <= 2.35 && cl.count < 7) {
          merged = cl;
          break;
        }
      }
      if (merged) {
        const n = merged.count + 1;
        merged.ux = (merged.ux * merged.count + u.x) / n;
        merged.uy = (merged.uy * merged.count + u.y) / n;
        merged.count = n;
      } else {
        clusters.push({ ux: u.x, uy: u.y, count: 1, col: c.col, row: c.row });
      }
    }
    return clusters;
  }

  _buildStormCell(cluster, idx, theater) {
    const pos = hexUnitToTableXZ(cluster.ux, cluster.uy, this.dims);
    const seed = cluster.col * 19.7 + cluster.row * 43.1 + idx * 11.3;
    const baseRadius = this.dims.spacing * (1.28 + Math.min(1.6, Math.sqrt(cluster.count) * 0.58));
    const deckY = altitudeBandToTableY(0, this.dims);
    const midY = altitudeBandToTableY(1, this.dims);
    const cloudY = lerp(deckY, midY, 0.52);

    const cellGroup = new THREE.Group();
    cellGroup.position.set(pos.x, 0, pos.z);

    // Soft dark ocean shadow decal underneath the storm cell
    const shadowMat = new THREE.MeshBasicMaterial({
      color: '#030812',
      transparent: true,
      opacity: 0.36,
      depthWrite: false
    });
    this._bindSharedTexture('shadowDisc', shadowMat);
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(baseRadius * 2.15, baseRadius * 2.15), shadowMat);
    shadowPlane.rotation.x = -Math.PI * 0.5;
    shadowPlane.position.y = 0.03;
    cellGroup.add(shadowPlane);

    // 3 staggered painterly storm-cloud layers (zero snowball spheres!)
    const layers = [];
    for (let l = 0; l < 3; l++) {
      const texKey = (l + idx) % 2 === 0 ? 'cloudA' : 'cloudB';
      const mat = new THREE.MeshBasicMaterial({
        color: theater.cloudTint || '#a8c2d8',
        transparent: true,
        opacity: l === 1 ? 0.72 : 0.54,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      this._bindSharedTexture(texKey, mat);

      const scale = baseRadius * (1.85 - l * 0.16);
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), mat);
      plane.rotation.x = -Math.PI * 0.5 + (seededRand(seed + l * 3.1) - 0.5) * 0.14;
      plane.rotation.z = seededRand(seed + l * 7.7) * Math.PI * 2;
      const ox = (seededRand(seed + l * 5.3) - 0.5) * baseRadius * 0.42;
      const oz = (seededRand(seed + l * 9.1) - 0.5) * baseRadius * 0.42;
      plane.position.set(ox, cloudY + (l - 1) * 0.34, oz);
      cellGroup.add(plane);
      layers.push({ mesh: plane, baseX: ox, baseZ: oz, baseScale: 1, phase: seed + l * 2.1 });
    }

    this.cloudsGroup.add(cellGroup);
    this._stormCells.push({
      group: cellGroup,
      baseX: pos.x,
      baseZ: pos.z,
      cloudY,
      layers,
      seed
    });
  }

  // ----------------------------------------------------------
  // CARRIER STRIKE GROUP & SURFACE SHIPS
  // ----------------------------------------------------------

  _syncShips(state, time) {
    const ships = (state && state.map && Array.isArray(state.map.ships))
      ? state.map.ships
      : ((state && state.map && Array.isArray(state.map.carriers)) ? state.map.carriers : []);

    const aliveIds = new Set();
    for (const ship of ships) {
      const id = ship.id || `${ship.side}_${ship.shipClass}_${ship.col}_${ship.row}`;
      aliveIds.add(id);
      let rig = this._shipRigs.get(id);
      if (!rig) {
        rig = this._createShipRig(ship);
        this._shipRigs.set(id, rig);
        this.shipsGroup.add(rig.root);
      }

      const pos = hexToTableXZ(ship.col, ship.row, this.dims);
      const heading = Number.isFinite(ship.facing) ? facingToRad(ship.facing) : (ship.side === 'p1' ? 0 : Math.PI);
      const waterlineY = altitudeBandToTableY('waterline', this.dims);
      const seed = (ship.col || 1) * 1.7 + (ship.row || 1) * 2.9;

      rig.root.position.set(pos.x, waterlineY + Math.sin(time * 1.6 + seed) * 0.045, pos.z);
      rig.root.rotation.y = -heading - Math.PI * 0.5;
      // Subtle realistic swell pitch & roll bob
      rig.hullGroup.rotation.x = Math.sin(time * 1.35 + seed) * 0.024;
      rig.hullGroup.rotation.z = Math.cos(time * 1.12 + seed * 1.3) * 0.032;

      if (rig.radarDish) {
        rig.radarDish.rotation.y = time * 3.8 + seed;
      }
      if (rig.wakeMesh) {
        rig.wakeMesh.material.opacity = 0.44 + Math.sin(time * 3.2 + seed) * 0.08;
      }
    }

    for (const [id, rig] of this._shipRigs.entries()) {
      if (!aliveIds.has(id)) {
        this.shipsGroup.remove(rig.root);
        disposeObject3D(rig.root);
        this._shipRigs.delete(id);
      }
    }
  }

  _createShipRig(ship) {
    const isBlue = ship.side === 'p1';
    const isCarrier = (ship.shipClass || 'carrier') === 'carrier';
    const isCruiser = ship.shipClass === 'cruiser';
    const s = this.dims.spacing;
    const shipLen = isCarrier ? s * 2.15 : (isCruiser ? s * 1.35 : s * 1.12);
    const shipBeam = isCarrier ? s * 0.88 : (isCruiser ? s * 0.36 : s * 0.30);
    const hullH = isCarrier ? s * 0.24 : s * 0.16;

    const root = new THREE.Group();
    const hullGroup = new THREE.Group();
    root.add(hullGroup);

    // 3D sculpted naval hull block
    const hullMat = new THREE.MeshStandardMaterial({
      color: isBlue ? '#3e4e62' : '#57333d',
      roughness: 0.52,
      metalness: 0.42
    });
    const hullMesh = new THREE.Mesh(new THREE.BoxGeometry(shipBeam * 0.86, hullH, shipLen * 0.94), hullMat);
    hullMesh.position.y = hullH * 0.5;
    hullMesh.castShadow = true;
    hullMesh.receiveShadow = true;
    hullGroup.add(hullMesh);

    // Painted carrier/escort flight deck top sprite plate
    const deckMat = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.48,
      metalness: 0.22
    });
    const spriteUrl = isCarrier ? 'assets/sprite_carrier.png' : 'assets/sprite_escort.png';
    const fallbackKey = isCarrier
      ? (isBlue ? 'carrierBlueFallback' : 'carrierRedFallback')
      : (isBlue ? 'escortBlueFallback' : 'escortRedFallback');
    this._loadSpriteTexture(spriteUrl, fallbackKey, deckMat);

    const deckPlane = new THREE.Mesh(new THREE.PlaneGeometry(shipBeam * 1.25, shipLen * 1.12), deckMat);
    deckPlane.rotation.x = -Math.PI * 0.5;
    deckPlane.position.y = hullH + 0.03;
    hullGroup.add(deckPlane);

    // Sculpted 3D superstructure island + rotating radar dish + glowing deck lights
    const superMat = new THREE.MeshStandardMaterial({
      color: isBlue ? '#64748b' : '#7c4450',
      roughness: 0.44,
      metalness: 0.48
    });
    const superW = isCarrier ? shipBeam * 0.22 : shipBeam * 0.56;
    const superH = isCarrier ? hullH * 1.55 : hullH * 1.35;
    const superL = isCarrier ? shipLen * 0.22 : shipLen * 0.34;
    const island = new THREE.Mesh(new THREE.BoxGeometry(superW, superH, superL), superMat);
    island.position.set(isCarrier ? shipBeam * 0.34 : 0, hullH + superH * 0.5, isCarrier ? shipLen * 0.04 : -shipLen * 0.06);
    island.castShadow = true;
    hullGroup.add(island);

    // Rotating mini SPS radar dish atop superstructure mast
    const radarGroup = new THREE.Group();
    radarGroup.position.set(island.position.x, hullH + superH + 0.12, island.position.z);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.22, 6), superMat);
    mast.position.y = -0.06;
    radarGroup.add(mast);
    const dish = new THREE.Mesh(
      new THREE.BoxGeometry(superW * 1.15, 0.07, 0.03),
      new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.25, metalness: 0.8 })
    );
    radarGroup.add(dish);
    hullGroup.add(radarGroup);

    // Warm amber deck edge lights
    if (isCarrier) {
      const lightMat = new THREE.MeshBasicMaterial({ color: isBlue ? '#fbbf24' : '#fb7185' });
      for (let i = -2; i <= 2; i++) {
        const dot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.05), lightMat);
        dot.position.set(-shipBeam * 0.42, hullH + 0.06, i * shipLen * 0.18);
        hullGroup.add(dot);
      }
    }

    // Animated frothy V-wake astern (+Z in local ship space since bow is -Z)
    const wakeMat = new THREE.MeshBasicMaterial({
      color: '#e0f7ff',
      transparent: true,
      opacity: 0.48,
      depthWrite: false
    });
    this._bindSharedTexture('wake', wakeMat);
    const wakeMesh = new THREE.Mesh(new THREE.PlaneGeometry(shipBeam * 2.1, shipLen * 1.45), wakeMat);
    wakeMesh.rotation.x = -Math.PI * 0.5;
    wakeMesh.position.set(0, 0.02, shipLen * 1.12);
    root.add(wakeMesh);

    // Sleek recessed brass/steel miniature unit pedestal tag
    const tagTex = createShipPedestalTagTexture(ship.shortName || ship.hullCode || ship.label, isBlue);
    if (tagTex) {
      const tagMat = new THREE.SpriteMaterial({ map: tagTex, transparent: true, depthTest: true });
      const tag = new THREE.Sprite(tagMat);
      tag.position.set(0, hullH + superH + 0.52, shipLen * 0.22);
      tag.scale.set(s * 1.15, s * 0.29, 1);
      root.add(tag);
    }

    return { root, hullGroup, radarDish: radarGroup, wakeMesh };
  }

  // ----------------------------------------------------------
  // ELEVATED AIRCRAFT MINIATURES, PEGS, TRAILS & TELEMETRY
  // ----------------------------------------------------------

  _resolveUnitPoses(state, ui) {
    const poseById = new Map();
    const units = (state && Array.isArray(state.units)) ? state.units : [];
    const replayMap = ui && ui.mode === 'replay' && ui.replayPoseNormByUnit;

    for (const u of units) {
      if (replayMap && replayMap.has(u.id)) {
        const rp = replayMap.get(u.id);
        const xz = hexUnitToTableXZ(rp.ux, rp.uy, this.dims);
        poseById.set(u.id, {
          x: xz.x,
          z: xz.z,
          facingRad: rp.facingRad,
          altitude: rp.altitude,
          hull: rp.hull,
          alive: rp.alive
        });
      } else {
        const xz = hexToTableXZ(u.col, u.row, this.dims);
        poseById.set(u.id, {
          x: xz.x,
          z: xz.z,
          facingRad: facingToRad(u.facing),
          altitude: u.altitude,
          hull: u.hull,
          alive: u.alive
        });
      }
    }
    return poseById;
  }

  _syncAircraftUnits(state, ui, poseById, dt, time) {
    const units = (state && Array.isArray(state.units)) ? state.units : [];
    const playerSide = (ui && ui.playerSide) || 'p1';
    const selectedId = (ui && ui.selectedUnitId) || null;
    const selectedPlacement = (ui && ui.selectedPlacementPiece) || null;
    const activeEv = (ui && ui.mode === 'replay') ? ui.activeReplayEvent : null;
    const activeMoveEv = activeEv && activeEv.type === 'move' ? activeEv : null;

    const visibleIds = new Set();

    for (const u of units) {
      const pose = poseById.get(u.id);
      if (!pose || !pose.alive) continue;

      const vis = getContactVisibility(state, u, playerSide, ui && ui.cicRadarSettings);
      if (!vis.detected && u.side !== playerSide) continue;

      const isBogey = u.side !== playerSide && !vis.identified;
      visibleIds.add(u.id);

      let rig = this._unitRigs.get(u.id);
      if (!rig) {
        rig = this._createUnitRig(u);
        this._unitRigs.set(u.id, rig);
        this.unitsGroup.add(rig.root);
      }

      const isSelected = selectedId === u.id || (selectedPlacement && selectedPlacement.kind === 'unit' && selectedPlacement.id === u.id);
      const isMoving = Boolean(activeMoveEv && activeMoveEv.unitId === u.id);
      const isBurning = Boolean(isMoving && activeMoveEv.useAfterburner);

      // Smoothly interpolate altitude band & heading
      const targetY = altitudeBandToTableY(pose.altitude, this.dims);
      rig.curY = rig.initialized ? lerp(rig.curY, targetY, Math.min(1, dt * 7.5)) : targetY;
      rig.curX = rig.initialized ? lerp(rig.curX, pose.x, Math.min(1, dt * 14)) : pose.x;
      rig.curZ = rig.initialized ? lerp(rig.curZ, pose.z, Math.min(1, dt * 14)) : pose.z;
      rig.curHeading = rig.initialized ? lerpAngle(rig.curHeading, pose.facingRad, Math.min(1, dt * 10)) : pose.facingRad;

      // Velocity-driven roll banking & slight climb/dive pitch
      let targetBank = Math.sin(time * 1.55 + rig.seed) * 0.12;
      if (rig.initialized && dt > 0.001) {
        const dHeading = angleDiffRad(pose.facingRad, rig.prevHeading);
        if (Math.abs(dHeading) > 0.002) {
          targetBank = clamp(dHeading * 8.5, -0.68, 0.68);
        }
      }
      rig.bank = lerp(rig.bank, targetBank, Math.min(1, dt * 8.0));
      const pitch = clamp((targetY - rig.curY) * 0.25, -0.28, 0.28);
      rig.prevHeading = pose.facingRad;
      rig.initialized = true;

      // Subtle living patrol loiter hover
      const hoverBob = Math.sin(time * 2.3 + rig.seed) * 0.07;
      const jetY = rig.curY + hoverBob;

      rig.root.position.set(rig.curX, 0, rig.curZ);

      // Update aircraft miniature assembly at altitude
      rig.airframePivot.position.set(0, jetY, 0);
      rig.airframePivot.rotation.y = -rig.curHeading - Math.PI * 0.5;
      rig.airframeTilt.rotation.z = -rig.bank;
      rig.airframeTilt.rotation.x = pitch;

      // Swap bogey vs identified sprite texture cleanly
      const wantsSwept = isBurning && u.sheet && u.sheet.aircraftId === 'f14';
      const spriteStateKey = isBogey ? 'bogey' : (wantsSwept ? 'swept' : 'normal');
      if (rig.spriteStateKey !== spriteStateKey) {
        rig.spriteStateKey = spriteStateKey;
        if (isBogey) {
          this._bindSharedTexture('bogey', rig.spriteMat);
        } else {
          const url = wantsSwept ? 'assets/sprite_f14_swept.png' : (u.sheet && u.sheet.spriteAsset);
          this._loadSpriteTexture(url, u.side === 'p1' ? 'acBlueFallback' : 'acRedFallback', rig.spriteMat);
        }
      }

      // Afterburner exhaust cones flicker & elongate on burner dashes
      const isProp = u.sheet && (u.sheet.aircraftId === 'e2c' || u.sheet.aircraftId === 'ac130');
      const flicker = 0.82 + 0.34 * Math.sin(time * 42 + rig.seed);
      for (const cone of rig.burners) {
        cone.visible = !isBogey && !isProp;
        if (cone.visible) {
          const lenScale = (isBurning ? 2.25 : (isMoving ? 1.25 : 0.72)) * flicker;
          cone.scale.set(isBurning ? 1.35 : 1.0, lenScale, isBurning ? 1.35 : 1.0);
          cone.material.color.set(isBurning ? '#fb923c' : '#38bdf8');
        }
      }

      // Sleek translucent tabletop altitude flight peg & graduated tick ring
      rig.pegMesh.scale.set(1, Math.max(0.1, jetY), 1);
      rig.pegMesh.position.y = jetY * 0.5;
      rig.tickRing.position.y = altitudeBandToTableY(0, this.dims);
      rig.tickRing.visible = jetY > altitudeBandToTableY(0, this.dims) + 0.35;

      // Altitude-offset shadow on the water surface
      const shOff = jetY * 0.32;
      rig.shadowMesh.position.set(shOff * 0.6, 0.04, shOff * 0.8);
      const shScale = clamp(1.0 - jetY * 0.055, 0.55, 1.05);
      rig.shadowMesh.scale.set(shScale, shScale, 1);

      // Glowing hex base ring (selected halo pulses bright gold)
      rig.baseRing.material.color.set(
        isSelected ? '#fde047' : (u.side === 'p1' ? '#38bdf8' : (isBogey ? '#f59e0b' : '#fb7185'))
      );
      rig.baseRing.material.opacity = isSelected ? (0.78 + 0.22 * Math.sin(time * 7.5)) : 0.62;
      rig.selectHalo.visible = isSelected;
      if (isSelected) {
        const pulse = 1.0 + 0.08 * Math.sin(time * 6.5);
        rig.selectHalo.scale.set(pulse, 1, pulse);
      }

      // World-space crisp callsign + hull bar + altitude sprite tag
      const statusBadge = u.statuses && u.statuses.jammed > 0
        ? 'JAM'
        : (u.statuses && u.statuses.painted > 0 ? 'LOCK' : null);
      const altLabel = pose.altitude >= 2 ? 'A30' : (pose.altitude >= 1 ? 'A20' : 'DECK');
      const displayCall = isBogey ? 'BOGEY' : ((u.sheet && u.sheet.callsign) || u.id);
      const hpPct = Math.round(clamp(pose.hull / Math.max(1, u.maxHull || 100), 0, 1) * 20);
      const tagSig = `${displayCall}:${hpPct}:${altLabel}:${statusBadge || ''}`;
      if (rig.tagSig !== tagSig) {
        rig.tagSig = tagSig;
        const oldMap = rig.tagSprite.material.map;
        rig.tagSprite.material.map = createUnitTagTexture({
          callsign: displayCall,
          hullRatio: pose.hull / Math.max(1, u.maxHull || 100),
          altLabel,
          isBlue: u.side === 'p1',
          statusBadge
        });
        rig.tagSprite.material.needsUpdate = true;
        if (oldMap) oldMap.dispose();
      }
      rig.tagSprite.position.set(0, jetY + this.dims.spacing * 0.42, 0);

      // Update tapered 3D ribbon contrail behind moving aircraft
      this._updateUnitContrail(rig, rig.curX, jetY, rig.curZ, rig.curHeading, isMoving || isBurning, isBurning, dt);
    }

    // Remove dead or newly hidden units cleanly
    for (const [id, rig] of this._unitRigs.entries()) {
      if (!visibleIds.has(id)) {
        this.unitsGroup.remove(rig.root);
        this.unitsGroup.remove(rig.trailMesh);
        disposeObject3D(rig.root);
        if (rig.trailMesh) {
          rig.trailMesh.geometry.dispose();
          rig.trailMesh.material.dispose();
        }
        this._unitRigs.delete(id);
      }
    }
  }

  _createUnitRig(u) {
    const isBlue = u.side === 'p1';
    const s = this.dims.spacing;
    const acSize = clamp(s * 0.96, 1.25, 2.65);

    const root = new THREE.Group();
    const airframePivot = new THREE.Group();
    const airframeTilt = new THREE.Group();
    airframePivot.add(airframeTilt);
    root.add(airframePivot);

    // Painted aircraft miniature card
    const spriteMat = new THREE.MeshStandardMaterial({
      transparent: true,
      alphaTest: 0.14,
      roughness: 0.38,
      metalness: 0.25,
      side: THREE.DoubleSide
    });
    this._loadSpriteTexture(
      u.sheet && u.sheet.spriteAsset,
      isBlue ? 'acBlueFallback' : 'acRedFallback',
      spriteMat
    );
    const acPlane = new THREE.Mesh(new THREE.PlaneGeometry(acSize, acSize), spriteMat);
    acPlane.rotation.x = -Math.PI * 0.5;
    acPlane.castShadow = true;
    airframeTilt.add(acPlane);

    // Subtle dark metallic miniature underside thickness plate so low cinema shots look 3D
    const underMat = new THREE.MeshStandardMaterial({
      color: isBlue ? '#1e3a5f' : '#4c1d24',
      roughness: 0.5,
      metalness: 0.65
    });
    const fuselageCore = new THREE.Mesh(new THREE.BoxGeometry(acSize * 0.14, acSize * 0.06, acSize * 0.52), underMat);
    fuselageCore.position.y = -0.04;
    airframeTilt.add(fuselageCore);

    // Twin or single glowing 3D afterburner cones at tail (+Z)
    const acId = u.sheet && u.sheet.aircraftId;
    const nozzleXs = (acId === 'f35' || acId === 'x29') ? [0] : [-acSize * 0.09, acSize * 0.09];
    const burners = [];
    const coneGeo = new THREE.ConeGeometry(acSize * 0.065, acSize * 0.36, 8, 1, true);
    coneGeo.rotateX(Math.PI * 0.5);
    coneGeo.translate(0, 0, acSize * 0.18);
    for (const nx of nozzleXs) {
      const coneMat = new THREE.MeshBasicMaterial({
        color: '#38bdf8',
        transparent: true,
        opacity: 0.84,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(nx, -0.02, acSize * 0.34);
      airframeTilt.add(cone);
      burners.push(cone);
    }

    // Translucent tabletop altitude flight peg (vertical luminous rod + tick ring)
    const pegColor = isBlue ? '#7dd3fc' : '#fda4af';
    const pegMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.042, 1.0, 8),
      new THREE.MeshBasicMaterial({
        color: pegColor,
        transparent: true,
        opacity: 0.48,
        depthWrite: false
      })
    );
    root.add(pegMesh);

    const tickRing = new THREE.Mesh(
      new THREE.RingGeometry(0.11, 0.16, 16),
      new THREE.MeshBasicMaterial({
        color: '#fde68a',
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    tickRing.rotation.x = -Math.PI * 0.5;
    root.add(tickRing);

    // Crisp glowing hex base ring on water surface
    const baseRing = new THREE.Mesh(
      createHexRingGeometry(this.dims.hexRadius * 0.66, this.dims.hexRadius * 0.84),
      new THREE.MeshBasicMaterial({
        color: isBlue ? '#38bdf8' : '#fb7185',
        transparent: true,
        opacity: 0.65,
        depthWrite: false
      })
    );
    baseRing.position.y = 0.055;
    root.add(baseRing);

    // Pulsing gold selection halo
    const selectHalo = new THREE.Mesh(
      createHexRingGeometry(this.dims.hexRadius * 0.86, this.dims.hexRadius * 1.02),
      new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    selectHalo.position.y = 0.07;
    selectHalo.visible = false;
    root.add(selectHalo);

    // Soft ocean drop shadow
    const shadowMat = new THREE.MeshBasicMaterial({
      color: '#020610',
      transparent: true,
      opacity: 0.44,
      depthWrite: false
    });
    this._bindSharedTexture('shadowDisc', shadowMat);
    const shadowMesh = new THREE.Mesh(new THREE.PlaneGeometry(acSize * 1.05, acSize * 1.05), shadowMat);
    shadowMesh.rotation.x = -Math.PI * 0.5;
    shadowMesh.position.y = 0.04;
    root.add(shadowMesh);

    // Crisp floating callsign + hull sprite tag
    const tagSprite = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
    tagSprite.scale.set(clamp(s * 1.25, 1.85, 3.1), clamp(s * 0.39, 0.58, 0.96), 1);
    tagSprite.renderOrder = 25;
    root.add(tagSprite);

    // 3D tapered contrail ribbon (world-space)
    const maxPts = 22;
    const trailGeo = new THREE.BufferGeometry();
    const trailPos = new Float32Array(maxPts * 2 * 3);
    const trailCol = new Float32Array(maxPts * 2 * 3);
    const indices = [];
    for (let i = 0; i < maxPts - 1; i++) {
      const a = i * 2;
      const b = a + 1;
      const c = a + 2;
      const d = a + 3;
      indices.push(a, b, c, b, d, c);
    }
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
    trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
    trailGeo.setIndex(indices);
    const trailMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const trailMesh = new THREE.Mesh(trailGeo, trailMat);
    trailMesh.frustumCulled = false;
    this.unitsGroup.add(trailMesh);

    return {
      root,
      airframePivot,
      airframeTilt,
      spriteMat,
      burners,
      pegMesh,
      tickRing,
      baseRing,
      selectHalo,
      shadowMesh,
      tagSprite,
      tagSig: null,
      spriteStateKey: 'normal',
      trailMesh,
      trailPoints: [],
      trailSampleAcc: 0,
      maxTrailPts: maxPts,
      seed: (u.col || 1) * 9.3 + (u.row || 1) * 17.1,
      initialized: false,
      curX: 0,
      curY: 1,
      curZ: 0,
      curHeading: 0,
      prevHeading: 0,
      bank: 0
    };
  }

  _updateUnitContrail(rig, x, y, z, headingRad, active, isBurning, dt) {
    rig.trailSampleAcc += dt;
    if (active && rig.trailSampleAcc >= 0.032) {
      rig.trailSampleAcc = 0;
      const tailOff = this.dims.spacing * 0.36;
      const tx = x - Math.cos(headingRad) * tailOff;
      const tz = z - Math.sin(headingRad) * tailOff;
      rig.trailPoints.unshift({ x: tx, y, z: tz, hx: -Math.sin(headingRad), hz: Math.cos(headingRad), burning: isBurning, life: 0 });
      if (rig.trailPoints.length > rig.maxTrailPts) rig.trailPoints.pop();
    }

    for (let i = rig.trailPoints.length - 1; i >= 0; i--) {
      rig.trailPoints[i].life += dt;
      if (rig.trailPoints[i].life > 1.2) rig.trailPoints.splice(i, 1);
    }

    const pts = rig.trailPoints;
    rig.trailMesh.visible = pts.length >= 2;
    if (!rig.trailMesh.visible) return;

    const posArr = rig.trailMesh.geometry.attributes.position.array;
    const colArr = rig.trailMesh.geometry.attributes.color.array;
    const baseHalfW = this.dims.spacing * 0.14;

    for (let i = 0; i < rig.maxTrailPts; i++) {
      const p = pts[Math.min(i, pts.length - 1)];
      const frac = i / Math.max(1, pts.length - 1);
      const fade = (1 - frac) * clamp(1 - p.life / 1.2, 0, 1);
      const hw = baseHalfW * (1 - frac * 0.72) * (p.burning ? 1.45 : 1.0);
      const vi = i * 6;

      posArr[vi] = p.x + p.hx * hw;
      posArr[vi + 1] = p.y;
      posArr[vi + 2] = p.z + p.hz * hw;
      posArr[vi + 3] = p.x - p.hx * hw;
      posArr[vi + 4] = p.y;
      posArr[vi + 5] = p.z - p.hz * hw;

      const r = (p.burning ? 1.0 : 0.75) * fade;
      const g = (p.burning ? 0.65 : 0.90) * fade;
      const b = (p.burning ? 0.25 : 1.0) * fade;
      colArr[vi] = r; colArr[vi + 1] = g; colArr[vi + 2] = b;
      colArr[vi + 3] = r; colArr[vi + 4] = g; colArr[vi + 5] = b;
    }
    rig.trailMesh.geometry.attributes.position.needsUpdate = true;
    rig.trailMesh.geometry.attributes.color.needsUpdate = true;
  }

  // ----------------------------------------------------------
  // TACTICAL TABLETOP OVERLAYS (ZONES, PATHS, FORMATIONS, RULERS, NAPALM)
  // ----------------------------------------------------------

  _syncTacticalOverlays(state, ui, time) {
    if (!state || !state.map) return;
    const mode = (ui && ui.mode) || (state.phase === 'placement' ? 'placement' : 'plot');
    const playerSide = (ui && ui.playerSide) || 'p1';
    const hover = ui && ui.hoverHex;
    const envSize = ui && ui.selectedEnvelope && ui.selectedEnvelope.byHex ? ui.selectedEnvelope.byHex.size : 0;
    const draftSig = ui && ui.draftOrders
      ? Object.entries(ui.draftOrders).map(([id, o]) => `${id}:${o.destCol},${o.destRow},${o.destFacing},${o.altitude},${o.useRulerSpecial ? 1 : 0}`).join('|')
      : '';
    const ruler = ui && (ui.activeRulerPreview || (mode === 'replay' && ui.activeReplayEvent && String(ui.activeReplayEvent.type || '').startsWith('ruler_') ? ui.activeReplayEvent : null));
    const rulerSig = ruler ? `${ruler.type || ruler.kind}:${ruler.originCol ?? ruler.origin?.col},${ruler.originRow ?? ruler.origin?.row}:${(ruler.angleRad || 0).toFixed(2)}:${(ruler.distUnits || 0).toFixed(2)}` : '';
    const unitPosSig = (state.units || []).filter((u) => u.alive).map((u) => `${u.id}@${u.col},${u.row},${u.facing},${u.altitude}`).join(';');
    const sig = `${mode}:${state.turn}:${ui?.selectedUnitId || ''}:${envSize}:${hover ? `${hover.col},${hover.row}` : ''}:${draftSig}:${rulerSig}:${unitPosSig}`;

    if (sig !== this._overlaySig) {
      this._overlaySig = sig;
      disposeObject3D(this.overlaysGroup);
      this.overlaysGroup.clear();

      // 1. Pre-Match Placement Zone glowing emerald/amber pads
      if (mode === 'placement' || state.phase === 'placement') {
        const zone = getDeploymentZoneBounds(state.map, playerSide);
        const padGeo = createHexPadGeometry(this.dims.hexRadius * 0.88);
        const padMat = new THREE.MeshBasicMaterial({
          color: '#34d399',
          transparent: true,
          opacity: 0.14,
          depthWrite: false
        });
        const count = (zone.maxCol - zone.minCol + 1) * (zone.maxRow - zone.minRow + 1);
        const inst = new THREE.InstancedMesh(padGeo, padMat, count);
        const dummy = new THREE.Object3D();
        let idx = 0;
        for (let r = zone.minRow; r <= zone.maxRow; r++) {
          for (let c = zone.minCol; c <= zone.maxCol; c++) {
            const p = hexToTableXZ(c, r, this.dims);
            dummy.position.set(p.x, 0.042, p.z);
            dummy.updateMatrix();
            inst.setMatrixAt(idx++, dummy.matrix);
          }
        }
        inst.instanceMatrix.needsUpdate = true;
        this.overlaysGroup.add(inst);
      }

      // 2. Reachable Flight Envelope Pads (selected unit)
      if (mode === 'plot' && ui && ui.selectedEnvelope && ui.selectedEnvelope.byHex && ui.selectedEnvelope.byHex.size > 0) {
        const entries = Array.from(ui.selectedEnvelope.byHex.values());
        const padGeo = createHexPadGeometry(this.dims.hexRadius * 0.84);
        const padMat = new THREE.MeshBasicMaterial({
          color: '#38bdf8',
          transparent: true,
          opacity: 0.22,
          depthWrite: false
        });
        const inst = new THREE.InstancedMesh(padGeo, padMat, entries.length);
        const dummy = new THREE.Object3D();
        for (let i = 0; i < entries.length; i++) {
          const first = entries[i][0];
          const p = hexToTableXZ(first.col, first.row, this.dims);
          dummy.position.set(p.x, 0.046, p.z);
          dummy.updateMatrix();
          inst.setMatrixAt(i, dummy.matrix);
        }
        inst.instanceMatrix.needsUpdate = true;
        this.overlaysGroup.add(inst);
      }

      // 3. Hover Hex Brass/Cyan Cursor Ring
      if (hover && Number.isInteger(hover.col) && Number.isInteger(hover.row)) {
        const hp = hexToTableXZ(hover.col, hover.row, this.dims);
        const ring = new THREE.Mesh(
          createHexRingGeometry(this.dims.hexRadius * 0.78, this.dims.hexRadius * 0.96),
          new THREE.MeshBasicMaterial({
            color: '#fde047',
            transparent: true,
            opacity: 0.85,
            depthWrite: false
          })
        );
        ring.position.set(hp.x, 0.08, hp.z);
        this.overlaysGroup.add(ring);
      }

      // 4. Elevated 3D Plotted Order Flight-Path Ribbons & Arrowheads
      if (mode === 'plot' && ui && ui.draftOrders) {
        for (const u of (state.units || [])) {
          if (!u.alive || u.side !== playerSide) continue;
          const ord = ui.draftOrders[u.id];
          if (!ord || !Array.isArray(ord.path) || ord.path.length < 2) continue;
          const isSel = ui.selectedUnitId === u.id;
          const pts = ord.path.map((step, i) => {
            const xz = hexToTableXZ(step.col, step.row, this.dims);
            const frac = i / Math.max(1, ord.path.length - 1);
            const y = lerp(
              altitudeBandToTableY(u.altitude, this.dims),
              altitudeBandToTableY(ord.altitude ?? u.altitude, this.dims),
              frac
            );
            return new THREE.Vector3(xz.x, y, xz.z);
          });
          const curve = new THREE.CatmullRomCurve3(pts);
          const tubeGeo = new THREE.TubeGeometry(curve, Math.max(12, pts.length * 6), isSel ? 0.095 : 0.06, 6, false);
          const tubeMat = new THREE.MeshBasicMaterial({
            color: ord.useAfterburner ? '#fb923c' : (isSel ? '#fde047' : '#38bdf8'),
            transparent: true,
            opacity: isSel ? 0.88 : 0.56,
            depthWrite: false
          });
          this.overlaysGroup.add(new THREE.Mesh(tubeGeo, tubeMat));

          // Arrowhead marker at destination
          const last = pts[pts.length - 1];
          const arrow = new THREE.Mesh(
            new THREE.ConeGeometry(isSel ? 0.24 : 0.17, isSel ? 0.56 : 0.42, 6),
            new THREE.MeshBasicMaterial({
              color: ord.useAfterburner ? '#fb923c' : (isSel ? '#fde047' : '#7dd3fc'),
              transparent: true,
              opacity: 0.92
            })
          );
          const destRad = facingToRad(ord.destFacing ?? u.facing);
          arrow.rotation.x = -Math.PI * 0.5;
          arrow.rotation.z = -destRad - Math.PI * 0.5;
          arrow.position.copy(last);
          this.overlaysGroup.add(arrow);
        }
      }

      // 5. Colored Hex-Edge Segments & Arcing 3D Formation Energy Conduit Beams
      this._buildFormationOverlays(state, playerSide);

      // 6. Holographic AWACS / ECM / Free-Ruler Projection Planes
      if (ruler) {
        this._buildRulerOverlay(ruler, state.map);
      }
    }

    // 7. Blazing 3D Napalm Sea-Slick Patches (animated every frame)
    this._syncNapalmSlicks(state, time);
  }

  _buildFormationOverlays(state, playerSide) {
    const units = (state.units || []).filter((u) => u.alive && u.side === playerSide);
    if (units.length === 0) return;

    // 6-edge hex rim segments around friendly units
    const r = this.dims.hexRadius * 0.94;
    for (const u of units) {
      const edges = u.sheet && u.sheet.hexEdges;
      if (!Array.isArray(edges) || edges.length !== 6) continue;
      const center = hexToTableXZ(u.col, u.row, this.dims);
      for (let wDir = 0; wDir < 6; wDir++) {
        const edgeColId = getWorldEdgeColor(edges, u.facing, wDir);
        if (!edgeColId || edgeColId === 'dead') continue;
        const typeDef = HEX_EDGE_TYPES[edgeColId] || HEX_EDGE_TYPES.cyan;
        const dirRad = facingToRad(wDir);
        const segLen = r * 0.72;
        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, 0.05, segLen),
          new THREE.MeshBasicMaterial({
            color: typeDef.color,
            transparent: true,
            opacity: 0.72,
            depthWrite: false
          })
        );
        const apothem = r * 0.866;
        seg.position.set(center.x + Math.cos(dirRad) * apothem, 0.075, center.z + Math.sin(dirRad) * apothem);
        seg.rotation.y = -dirRad;
        this.overlaysGroup.add(seg);
      }
    }

    // Arcing 3D luminous energy conduit beams linking active Hex-Edge Formations
    const formations = computeSideFormations(state.units, playerSide);
    const byId = new Map(units.map((u) => [u.id, u]));
    for (const link of (formations.links || [])) {
      const a = byId.get(link.aId);
      const b = byId.get(link.bId);
      if (!a || !b) continue;
      const pA = hexToTableXZ(a.col, a.row, this.dims);
      const pB = hexToTableXZ(b.col, b.row, this.dims);
      const yA = altitudeBandToTableY(a.altitude, this.dims);
      const yB = altitudeBandToTableY(b.altitude, this.dims);
      const mid = new THREE.Vector3((pA.x + pB.x) * 0.5, Math.max(yA, yB) + 0.55, (pA.z + pB.z) * 0.5);
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(pA.x, yA, pA.z),
        mid,
        new THREE.Vector3(pB.x, yB, pB.z)
      );
      const edgeDef = HEX_EDGE_TYPES[link.color] || HEX_EDGE_TYPES.gold;
      const beam = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 14, 0.065, 6, false),
        new THREE.MeshBasicMaterial({
          color: edgeDef.color,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      this.overlaysGroup.add(beam);
    }
  }

  _buildRulerOverlay(ruler, map) {
    const oCol = ruler.origin ? ruler.origin.col : ruler.originCol;
    const oRow = ruler.origin ? ruler.origin.row : ruler.originRow;
    if (!Number.isInteger(oCol) || !Number.isInteger(oRow)) return;

    const kind = ruler.kind || String(ruler.type || '').replace(/^ruler_/, '');
    const isAwacs = ruler.specialId === 'aps138_paint_cone';
    const isEcm = ruler.specialId === 'alq99_jam_cone';
    const colorHex = isAwacs ? '#34d399' : (isEcm ? '#c084fc' : '#fbbf24');
    const origXZ = hexToTableXZ(oCol, oRow, this.dims);
    const ang = Number.isFinite(ruler.angleRad) ? ruler.angleRad : 0;
    const rangeWorld = (Number(ruler.rangeUnits) || 5.0) * this.dims.spacing;
    const hoverY = 0.24;

    if (kind === 'cone') {
      const halfRad = ((Number(ruler.halfAngleDeg) || 26) * Math.PI) / 180;
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const a = -halfRad + (i / steps) * halfRad * 2;
        shape.lineTo(Math.cos(a) * rangeWorld, Math.sin(a) * rangeWorld);
      }
      shape.closePath();
      const geo = new THREE.ShapeGeometry(shape);
      geo.rotateX(Math.PI * 0.5);
      const mesh = new THREE.Mesh(
        geo,
        new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      mesh.position.set(origXZ.x, hoverY, origXZ.z);
      mesh.rotation.y = -ang;
      this.overlaysGroup.add(mesh);

      const hits = intersectRulerConeHexes({
        originCol: oCol,
        originRow: oRow,
        angleRad: ang,
        rangeUnits: ruler.rangeUnits || 6.0,
        halfAngleDeg: ruler.halfAngleDeg || 26,
        cols: map.cols,
        rows: map.rows
      });
      this._addRulerHexHighlights(hits, colorHex);
    } else if (kind === 'line' || kind === 'blink') {
      const len = (kind === 'blink' ? (Number(ruler.distUnits) || 4.0) : (Number(ruler.rangeUnits) || 4.8)) * this.dims.spacing;
      const width = (Number(ruler.halfWidthUnits) || 0.34) * this.dims.spacing * 1.85;
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(len, width),
        new THREE.MeshBasicMaterial({
          color: kind === 'blink' ? '#6ee7b7' : colorHex,
          transparent: true,
          opacity: 0.30,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      plane.rotation.x = -Math.PI * 0.5;
      plane.rotation.z = -ang;
      plane.position.set(
        origXZ.x + Math.cos(ang) * len * 0.5,
        hoverY,
        origXZ.z + Math.sin(ang) * len * 0.5
      );
      this.overlaysGroup.add(plane);

      if (kind === 'line') {
        const hits = intersectRulerLineHexes({
          originCol: oCol,
          originRow: oRow,
          angleRad: ang,
          rangeUnits: ruler.rangeUnits || 4.8,
          halfWidthUnits: ruler.halfWidthUnits || 0.34,
          cols: map.cols,
          rows: map.rows
        });
        this._addRulerHexHighlights(hits, colorHex);
      }
    } else if (kind === 'circle') {
      const origU = hexToUnitPos(oCol, oRow);
      const cxU = Number.isFinite(ruler.centerX) ? ruler.centerX : (origU.x + Math.cos(ang) * (ruler.distUnits || 3.0));
      const cyU = Number.isFinite(ruler.centerY) ? ruler.centerY : (origU.y + Math.sin(ang) * (ruler.distUnits || 3.0));
      const cXZ = hexUnitToTableXZ(cxU, cyU, this.dims);
      const radW = (Number(ruler.radiusUnits) || 1.35) * this.dims.spacing;

      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(radW, 32),
        new THREE.MeshBasicMaterial({
          color: '#fb923c',
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      disc.rotation.x = -Math.PI * 0.5;
      disc.position.set(cXZ.x, hoverY, cXZ.z);
      this.overlaysGroup.add(disc);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radW * 0.94, radW, 32),
        new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(cXZ.x, hoverY + 0.03, cXZ.z);
      this.overlaysGroup.add(ring);

      const hits = intersectRulerCircleHexes({
        centerX: cxU,
        centerY: cyU,
        radiusUnits: ruler.radiusUnits || 1.35,
        cols: map.cols,
        rows: map.rows
      });
      this._addRulerHexHighlights(hits, '#fb923c');
    }
  }

  _addRulerHexHighlights(hits, colorHex) {
    if (!Array.isArray(hits) || hits.length === 0) return;
    const padGeo = createHexPadGeometry(this.dims.hexRadius * 0.78);
    const padMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const inst = new THREE.InstancedMesh(padGeo, padMat, hits.length);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < hits.length; i++) {
      const p = hexToTableXZ(hits[i].col, hits[i].row, this.dims);
      dummy.position.set(p.x, 0.075, p.z);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    this.overlaysGroup.add(inst);
  }

  _syncNapalmSlicks(state, time) {
    const list = (state && Array.isArray(state.napalmHexes)) ? state.napalmHexes : [];
    const aliveKeys = new Set();

    for (const nap of list) {
      const key = hexKey(nap.col, nap.row);
      aliveKeys.add(key);
      let rig = this._napalmRigs.get(key);
      if (!rig) {
        const pos = hexToTableXZ(nap.col, nap.row, this.dims);
        const r = this.dims.hexRadius * 0.92;
        const g = new THREE.Group();
        g.position.set(pos.x, 0.06, pos.z);

        const slick = new THREE.Mesh(
          new THREE.CircleGeometry(r, 18),
          new THREE.MeshBasicMaterial({ color: '#7c2d12', transparent: true, opacity: 0.65, depthWrite: false })
        );
        slick.rotation.x = -Math.PI * 0.5;
        g.add(slick);

        const flames = [];
        for (let i = 0; i < 4; i++) {
          const fm = new THREE.SpriteMaterial({
            color: '#fb923c',
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false
          });
          this._bindSharedTexture('fireball', fm);
          const sp = new THREE.Sprite(fm);
          const a = (i / 4) * Math.PI * 2;
          sp.position.set(Math.cos(a) * r * 0.35, 0.28 + i * 0.08, Math.sin(a) * r * 0.35);
          sp.scale.set(r * 0.85, r * 0.95, 1);
          g.add(sp);
          flames.push(sp);
        }

        const smokeMat = new THREE.SpriteMaterial({
          color: '#1e293b',
          transparent: true,
          opacity: 0.52,
          depthWrite: false
        });
        this._bindSharedTexture('cloudA', smokeMat);
        const smoke = new THREE.Sprite(smokeMat);
        smoke.position.set(0, 0.95, 0);
        smoke.scale.set(r * 1.45, r * 1.45, 1);
        g.add(smoke);

        this.napalmGroup.add(g);
        rig = { group: g, flames, smoke, r, seed: nap.col * 5.1 + nap.row * 7.3 };
        this._napalmRigs.set(key, rig);
      }

      rig.flames.forEach((sp, i) => {
        const pulse = 0.82 + 0.28 * Math.sin(time * 9.5 + rig.seed + i * 1.7);
        sp.scale.set(rig.r * 0.82 * pulse, rig.r * 1.05 * pulse, 1);
      });
      rig.smoke.position.y = 0.85 + ((time * 0.45 + rig.seed) % 0.65);
      rig.smoke.material.opacity = 0.46 * (1 - ((time * 0.45 + rig.seed) % 0.65) / 0.8);
    }

    for (const [k, rig] of this._napalmRigs.entries()) {
      if (!aliveKeys.has(k)) {
        this.napalmGroup.remove(rig.group);
        disposeObject3D(rig.group);
        this._napalmRigs.delete(k);
      }
    }
  }

  // ----------------------------------------------------------
  // 2002-PEAK 3D WEGO COMBAT CHOREOGRAPHY & QA SHOWCASE
  // ----------------------------------------------------------

  _spawnExplosionLight(x, y, z, intensity = 22, color = '#ff9838') {
    let slot = this._vfx.flashLights[0];
    for (const fl of this._vfx.flashLights) {
      if (fl.life <= 0 || fl.life < slot.life) slot = fl;
    }
    if (!slot) return;
    slot.light.position.set(x, Math.max(0.8, y), z);
    slot.light.color.set(color);
    slot.peakIntensity = intensity;
    slot.maxLife = 0.48;
    slot.life = slot.maxLife;
  }

  _spawnExplosion3D(x, y, z, { scale = 1.0, isSplashKill = false, isCrit = false } = {}) {
    this.shakeTime = Math.max(this.shakeTime, isSplashKill ? 0.55 : (isCrit ? 0.36 : 0.24));
    this.shakeMag = Math.max(this.shakeMag, isSplashKill ? 0.68 : (isCrit ? 0.42 : 0.26));
    this._spawnExplosionLight(x, y + 0.5, z, isSplashKill ? 34 : 20);

    const layers = isSplashKill ? 5 : 3;
    const baseSize = this.dims.spacing * (isSplashKill ? 1.55 : 1.05) * scale;
    for (let i = 0; i < layers; i++) {
      const mat = new THREE.SpriteMaterial({
        color: i === 0 ? '#fff7d6' : '#fb923c',
        transparent: true,
        opacity: 0.96,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this._bindSharedTexture('fireball', mat);
      const sp = new THREE.Sprite(mat);
      const jitter = this.dims.spacing * 0.24 * i;
      sp.position.set(
        x + (Math.random() - 0.5) * jitter,
        y + (Math.random() - 0.3) * jitter * 0.6,
        z + (Math.random() - 0.5) * jitter
      );
      this.vfxGroup.add(sp);
      this._vfx.explosions.push({
        sprite: sp,
        baseSize: baseSize * (0.75 + i * 0.22),
        life: -i * 0.05,
        maxLife: (isSplashKill ? 0.85 : 0.55) + i * 0.08
      });
    }

    // Expanding glowing shockwave ring on the ocean surface
    const swRing = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.34, 32),
      new THREE.MeshBasicMaterial({
        color: isSplashKill ? '#fde047' : '#fb923c',
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    swRing.rotation.x = -Math.PI * 0.5;
    swRing.position.set(x, 0.09, z);
    this.vfxGroup.add(swRing);
    this._vfx.shockwaves.push({
      mesh: swRing,
      maxScale: this.dims.spacing * (isSplashKill ? 4.2 : 2.5) * scale,
      life: 0,
      maxLife: isSplashKill ? 0.85 : 0.55
    });

    // Splashdown spiraling wreckage -> tall frothy water plume!
    if (isSplashKill) {
      const wreck = new THREE.Mesh(
        new THREE.ConeGeometry(this.dims.spacing * 0.16, this.dims.spacing * 0.45, 5),
        new THREE.MeshStandardMaterial({ color: '#1e293b', emissive: '#ea580c', emissiveIntensity: 1.4 })
      );
      wreck.position.set(x, y, z);
      this.vfxGroup.add(wreck);
      this._vfx.wrecks.push({
        mesh: wreck,
        x0: x,
        y0: Math.max(0.4, y),
        z0: z,
        vx: (Math.random() - 0.5) * this.dims.spacing * 1.4,
        vz: (Math.random() - 0.5) * this.dims.spacing * 1.4,
        life: 0,
        maxLife: 0.65,
        splashed: false
      });
    }
  }

  _spawnWaterPlume3D(x, z, scale = 1.0) {
    const mat = new THREE.SpriteMaterial({
      color: '#e0f7ff',
      transparent: true,
      opacity: 0.95,
      depthWrite: false
    });
    this._bindSharedTexture('waterPlume', mat);
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, 0.2, z);
    this.vfxGroup.add(sp);
    this._vfx.plumes.push({
      sprite: sp,
      maxW: this.dims.spacing * 1.45 * scale,
      maxH: this.dims.spacing * 2.45 * scale,
      life: 0,
      maxLife: 1.15
    });

    // Concentric whitewater splash ripples
    for (let i = 0; i < 2; i++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.16, 0.28, 28),
        new THREE.MeshBasicMaterial({
          color: '#e0f2fe',
          transparent: true,
          opacity: 0.82,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      ring.rotation.x = -Math.PI * 0.5;
      ring.position.set(x, 0.08, z);
      this.vfxGroup.add(ring);
      this._vfx.shockwaves.push({
        mesh: ring,
        maxScale: this.dims.spacing * (3.6 + i * 1.4) * scale,
        life: -i * 0.16,
        maxLife: 1.15
      });
    }
  }

  _spawnDecoyFlares3D(x, y, z, headingRad) {
    const aft = headingRad + Math.PI;
    for (let i = 0; i < 10; i++) {
      const spread = (i - 4.5) * 0.22 + (Math.random() - 0.5) * 0.12;
      const spd = this.dims.spacing * (1.8 + Math.random() * 1.4);
      const mat = new THREE.SpriteMaterial({
        color: '#fef08a',
        transparent: true,
        opacity: 1.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      this._bindSharedTexture('fireball', mat);
      const sp = new THREE.Sprite(mat);
      sp.position.set(x, y, z);
      const sz = this.dims.spacing * 0.34;
      sp.scale.set(sz, sz, 1);
      this.vfxGroup.add(sp);
      this._vfx.flares.push({
        sprite: sp,
        vx: Math.cos(aft + spread) * spd,
        vy: 0.65 - Math.random() * 1.2,
        vz: Math.sin(aft + spread) * spd,
        life: 0,
        maxLife: 0.95 + Math.random() * 0.35
      });
    }
  }

  _spawnCorkscrewMissile3D(p0, p1, opts = {}) {
    const group = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 0.42, 6),
      new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3, metalness: 0.6 })
    );
    body.rotation.x = Math.PI * 0.5;
    group.add(body);

    const seeker = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#fef08a' })
    );
    seeker.position.z = -0.22;
    group.add(seeker);

    // Smoke trail line
    const trailMax = 24;
    const trailPositions = new Float32Array(trailMax * 3);
    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
    const trailLine = new THREE.Line(
      trailGeo,
      new THREE.LineBasicMaterial({ color: '#cbd5e1', transparent: true, opacity: 0.72 })
    );
    trailLine.frustumCulled = false;

    this.vfxGroup.add(group, trailLine);
    this._vfx.missiles.push({
      group,
      trailLine,
      trailPts: [],
      trailMax,
      p0: p0.clone(),
      p1: p1.clone(),
      delay: opts.delay || 0,
      life: 0,
      dur: opts.dur || 0.68,
      corkscrewSign: opts.corkscrewSign || 1,
      corkscrewAmp: (opts.corkscrewAmp || 0.42) * this.dims.spacing * 0.45,
      hit: Boolean(opts.hit),
      isCrit: Boolean(opts.isCrit),
      splashed: Boolean(opts.splashed)
    });
  }

  _spawnTracerBolt3D(p0, p1, opts = {}) {
    const dir = new THREE.Vector3().subVectors(p1, p0);
    const len = Math.max(0.3, Math.min(dir.length() * 0.35, this.dims.spacing * 0.95));
    const geo = new THREE.CylinderGeometry(0.032, 0.032, len, 6);
    geo.rotateX(Math.PI * 0.5);
    const mat = new THREE.MeshBasicMaterial({
      color: opts.color || '#fef08a',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.visible = false;
    this.vfxGroup.add(mesh);
    this._vfx.tracers.push({
      mesh,
      p0: p0.clone(),
      p1: p1.clone(),
      delay: opts.delay || 0,
      life: 0,
      dur: opts.dur || 0.24,
      hit: Boolean(opts.hit),
      isLast: Boolean(opts.isLast),
      isCrit: Boolean(opts.isCrit),
      splashed: Boolean(opts.splashed),
      waterSplash: Boolean(opts.waterSplash)
    });
  }

  _spawnPopup3D(x, y, z, text, subText, accentHex, delay = 0.25) {
    const tex = createCombatPopupTexture(text, subText, accentHex);
    if (!tex) return;
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, y, z);
    const w = clamp(this.dims.spacing * 2.8, 4.4, 7.6);
    sp.scale.set(w, w * 0.25, 1);
    sp.renderOrder = 35;
    sp.visible = false;
    this.vfxGroup.add(sp);
    this._vfx.popups.push({
      sprite: sp,
      startY: y,
      delay,
      life: 0,
      maxLife: 1.85
    });
  }

  _triggerReplayEvent(ev, eventKey, state, poseById) {
    if (!ev || this._triggeredEventKey === eventKey) return;
    this._triggeredEventKey = eventKey;

    if (ev.type === 'attack' && ev.from && ev.to) {
      const pA2 = poseById.get(ev.attackerId) || hexToTableXZ(ev.from.col, ev.from.row, this.dims);
      const pB2 = poseById.get(ev.targetId) || hexToTableXZ(ev.to.col, ev.to.row, this.dims);
      const yA = altitudeBandToTableY(ev.from.altitude ?? 1, this.dims);
      const yB = altitudeBandToTableY(ev.to.altitude ?? 1, this.dims);
      const vA = new THREE.Vector3(pA2.x, yA, pA2.z);
      const vB = new THREE.Vector3(pB2.x, yB, pB2.z);

      if (ev.weaponKind === 'gun') {
        const count = 8;
        for (let i = 0; i < count; i++) {
          const missOff = ev.hit ? (Math.random() - 0.5) * 0.35 : ((i % 2 === 0 ? 1 : -1) * (1.0 + Math.random() * 0.7));
          const target = vB.clone().add(new THREE.Vector3(missOff, (Math.random() - 0.5) * 0.3, missOff * 0.6));
          this._spawnTracerBolt3D(vA, target, {
            delay: i * 0.042,
            dur: 0.22,
            hit: ev.hit,
            isLast: i === count - 1,
            isCrit: Boolean(ev.crit),
            splashed: Boolean(ev.splashed),
            color: '#fef08a'
          });
        }
      } else {
        const count = ev.weaponKind === 'radar_missile' ? 2 : 1;
        const aimAng = Math.atan2(vB.z - vA.z, vB.x - vA.x);
        if (ev.flareSaved) {
          this._spawnDecoyFlares3D(vB.x, vB.y, vB.z, pB2.facingRad ?? aimAng);
        }
        for (let i = 0; i < count; i++) {
          const side = i === 0 ? 1 : -1;
          const dest = ev.flareSaved
            ? vB.clone().add(new THREE.Vector3(Math.cos(aimAng + 2.3) * 1.6, -0.7, Math.sin(aimAng + 2.3) * 1.6))
            : (ev.hit ? vB.clone() : vB.clone().add(new THREE.Vector3(-Math.sin(aimAng) * 1.8 * side, 0.25, Math.cos(aimAng) * 1.8 * side)));
          this._spawnCorkscrewMissile3D(vA, dest, {
            delay: i * 0.10,
            dur: 0.62,
            corkscrewSign: side,
            hit: ev.hit && !ev.flareSaved,
            isCrit: Boolean(ev.crit) && i === count - 1,
            splashed: Boolean(ev.splashed) && i === count - 1
          });
        }
      }

      const rollStr = ev.roll ? `[${ev.roll.d1}+${ev.roll.d2}=${ev.roll.total}]` : '';
      const badge = ev.flareSaved
        ? `FLARED! [${ev.flareRoll?.d1 || 4}+${ev.flareRoll?.d2 || 4}]`
        : (ev.hit
          ? `${ev.splashed ? 'SPLASHED! ' : ''}2D6 ${rollStr} vs ${ev.targetTN} -${ev.damage} HP${ev.crit ? ' CRIT' : ''}`
          : `MISS 2D6 ${rollStr} vs ${ev.targetTN}`);
      const accent = ev.flareSaved ? '#fde047' : (ev.splashed ? '#f43f5e' : (ev.hit ? '#fb923c' : '#94a3b8'));
      this._spawnPopup3D(vB.x, vB.y + 1.15, vB.z, badge, ev.crit ? ev.crit.label : null, accent, ev.weaponKind === 'gun' ? 0.24 : 0.48);
    } else if (ev.type === 'ruler_circle' && ev.origin) {
      const origU = hexToUnitPos(ev.origin.col, ev.origin.row);
      const cxU = Number.isFinite(ev.centerX) ? ev.centerX : (origU.x + Math.cos(ev.angleRad || 0) * (ev.distUnits || 3.0));
      const cyU = Number.isFinite(ev.centerY) ? ev.centerY : (origU.y + Math.sin(ev.angleRad || 0) * (ev.distUnits || 3.0));
      const cXZ = hexUnitToTableXZ(cxU, cyU, this.dims);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const off = i === 0 ? 0 : this.dims.spacing * 0.72;
        this._spawnExplosion3D(cXZ.x + Math.cos(a) * off, 0.45, cXZ.z + Math.sin(a) * off, { scale: i === 0 ? 1.25 : 0.8 });
      }
      this._spawnPopup3D(cXZ.x, 2.2, cXZ.z, ev.label || 'ORDNANCE BARRAGE', null, '#fb923c', 0.08);
    } else if (ev.type === 'ruler_line' && ev.origin) {
      const origXZ = hexToTableXZ(ev.origin.col, ev.origin.row, this.dims);
      const lenW = (ev.rangeUnits || 4.8) * this.dims.spacing;
      const ang = ev.angleRad || 0;
      const v0 = new THREE.Vector3(origXZ.x, altitudeBandToTableY(1, this.dims), origXZ.z);
      for (let i = 0; i < 10; i++) {
        const frac = (i + 1) / 10;
        const v1 = new THREE.Vector3(origXZ.x + Math.cos(ang) * lenW * frac, 0.12, origXZ.z + Math.sin(ang) * lenW * frac);
        this._spawnTracerBolt3D(v0, v1, {
          delay: i * 0.035,
          dur: 0.24,
          waterSplash: true,
          color: ev.specialId === 'sonic_corridor' ? '#67e8f9' : '#fde047'
        });
      }
    } else if (ev.type === 'burn' && ev.unitId) {
      const p = poseById.get(ev.unitId);
      if (p) {
        this._spawnExplosion3D(p.x, altitudeBandToTableY(p.altitude ?? 0, this.dims), p.z, { scale: 0.9, isSplashKill: Boolean(ev.splashed) });
        this._spawnPopup3D(p.x, 2.0, p.z, `NAPALM BURN -${ev.damage || 16} HP`, null, '#fb923c', 0.05);
      }
    }
  }

  /**
   * Launches a rich, choreographed 3D combat showcase volley (corkscrew AIM-54
   * missiles, Vulcan tracers, decoy flare fan, fireball burst, splashdown geyser,
   * and 2D6 telemetry callout) for instant QA verification.
   */
  triggerShowcaseCombat(state = null) {
    if (!this.isSupported || this.disposed) return false;
    const units = (state && Array.isArray(state.units)) ? state.units.filter((u) => u.alive) : [];
    const p1List = units.filter((u) => u.side === 'p1');
    const p2List = units.filter((u) => u.side === 'p2');
    const p1 = p1List[1] || p1List[0] || null;
    const p2 = p2List[0] || null;

    const aXZ = p1 ? hexToTableXZ(p1.col, p1.row, this.dims) : { x: -this.dims.tableWidth * 0.16, z: 0 };
    const bXZ = p2 ? hexToTableXZ(p2.col, p2.row, this.dims) : { x: this.dims.tableWidth * 0.16, z: 0 };
    const yA = altitudeBandToTableY(p1 ? p1.altitude : 1, this.dims);
    const yB = altitudeBandToTableY(p2 ? p2.altitude : 1, this.dims);

    const vA = new THREE.Vector3(aXZ.x, yA, aXZ.z);
    const vB = new THREE.Vector3(bXZ.x, yB, bXZ.z);
    const vMid = new THREE.Vector3().lerpVectors(vA, vB, 0.56);

    // Frame the Cinema camera cleanly right on the engagement midpoint!
    this.camGoal.targetX = vMid.x;
    this.camGoal.targetZ = vMid.z;
    this.camCurrent.targetX = vMid.x;
    this.camCurrent.targetZ = vMid.z;
    this._applyCameraTransform();

    // 1. Twin corkscrewing AIM-54 Phoenix missiles streaking across frame
    this._spawnCorkscrewMissile3D(vA, vB, { delay: 0.0, dur: 1.15, corkscrewSign: 1, hit: true, isCrit: true });
    this._spawnCorkscrewMissile3D(vA, vB, { delay: 0.08, dur: 1.25, corkscrewSign: -1, hit: true, splashed: true });

    // 2. Rapid golden 20mm Vulcan cannon tracer burst
    for (let i = 0; i < 8; i++) {
      this._spawnTracerBolt3D(vA, vB, { delay: i * 0.03, dur: 0.65, hit: i === 7, isLast: i === 7, color: '#fef08a' });
    }

    // 3. Immediate hero-scale impact fireball + sea-splash water plume + decoy flare waterfall
    this._spawnExplosion3D(vB.x, vB.y, vB.z, { scale: 1.75, isCrit: true, isSplashKill: true });
    this._spawnWaterPlume3D(vB.x - 1.6, vB.z + 1.2, 1.70);
    this._spawnDecoyFlares3D(vB.x, vB.y, vB.z, Math.PI);

    // 4. Chunky 2002-era brass 2D6 hit/crit telemetry callout
    this._spawnPopup3D(vB.x, vB.y + 1.65, vB.z, 'SPLASHED! 2D6 [6+5=11] vs 7 -36 HP', 'STARBOARD FLAMEOUT CRIT', '#f43f5e', 0.0);
    return true;
  }

  _stepVfx(dt, time) {
    // 1. Dynamic explosion point lights
    for (const fl of this._vfx.flashLights) {
      if (fl.life > 0) {
        fl.life = Math.max(0, fl.life - dt);
        const t = fl.life / Math.max(0.01, fl.maxLife);
        fl.light.intensity = fl.peakIntensity * t * t;
      } else {
        fl.light.intensity = 0;
      }
    }

    // 2. Corkscrewing missiles + twisting smoke trails
    for (let i = this._vfx.missiles.length - 1; i >= 0; i--) {
      const m = this._vfx.missiles[i];
      if (m.delay > 0) {
        m.delay -= dt;
        m.group.visible = false;
        continue;
      }
      m.group.visible = true;
      m.life += dt;
      const t = clamp(m.life / m.dur, 0, 1);

      const base = new THREE.Vector3().lerpVectors(m.p0, m.p1, t);
      const dir = new THREE.Vector3().subVectors(m.p1, m.p0).normalize();
      const up = new THREE.Vector3(0, 1, 0);
      const side = new THREE.Vector3().crossVectors(dir, up).normalize();
      const env = Math.sin(t * Math.PI);
      const helix = t * Math.PI * 6.0 * m.corkscrewSign;
      const pos = base
        .addScaledVector(side, Math.cos(helix) * m.corkscrewAmp * env)
        .addScaledVector(up, (Math.sin(helix) * 0.45 + 0.55) * m.corkscrewAmp * env);

      m.group.position.copy(pos);
      m.group.lookAt(m.p1);

      m.trailPts.unshift(pos.clone());
      if (m.trailPts.length > m.trailMax) m.trailPts.pop();
      const arr = m.trailLine.geometry.attributes.position.array;
      for (let k = 0; k < m.trailMax; k++) {
        const tp = m.trailPts[Math.min(k, m.trailPts.length - 1)];
        arr[k * 3] = tp.x;
        arr[k * 3 + 1] = tp.y;
        arr[k * 3 + 2] = tp.z;
      }
      m.trailLine.geometry.attributes.position.needsUpdate = true;

      if (t >= 1) {
        if (m.hit) {
          this._spawnExplosion3D(m.p1.x, m.p1.y, m.p1.z, { scale: 1.08, isCrit: m.isCrit, isSplashKill: m.splashed });
        } else {
          this._spawnWaterPlume3D(m.p1.x, m.p1.z, 0.55);
        }
        this.vfxGroup.remove(m.group, m.trailLine);
        disposeObject3D(m.group);
        m.trailLine.geometry.dispose();
        m.trailLine.material.dispose();
        this._vfx.missiles.splice(i, 1);
      }
    }

    // 3. Golden 20mm Vulcan cannon tracers
    for (let i = this._vfx.tracers.length - 1; i >= 0; i--) {
      const tr = this._vfx.tracers[i];
      if (tr.delay > 0) {
        tr.delay -= dt;
        continue;
      }
      tr.mesh.visible = true;
      tr.life += dt;
      const t = clamp(tr.life / tr.dur, 0, 1);
      tr.mesh.position.lerpVectors(tr.p0, tr.p1, t);
      tr.mesh.lookAt(tr.p1);
      if (t >= 1) {
        if (tr.hit && tr.isLast) {
          this._spawnExplosion3D(tr.p1.x, tr.p1.y, tr.p1.z, { scale: 0.85, isCrit: tr.isCrit, isSplashKill: tr.splashed });
        } else if (tr.waterSplash) {
          this._spawnWaterPlume3D(tr.p1.x, tr.p1.z, 0.42);
        }
        this.vfxGroup.remove(tr.mesh);
        tr.mesh.geometry.dispose();
        tr.mesh.material.dispose();
        this._vfx.tracers.splice(i, 1);
      }
    }

    // 4. Fanning decoy flare waterfalls
    for (let i = this._vfx.flares.length - 1; i >= 0; i--) {
      const f = this._vfx.flares[i];
      f.life += dt;
      const t = clamp(f.life / f.maxLife, 0, 1);
      f.vy -= 2.4 * dt;
      f.sprite.position.x += f.vx * dt;
      f.sprite.position.y = Math.max(0.08, f.sprite.position.y + f.vy * dt);
      f.sprite.position.z += f.vz * dt;
      f.vx *= 0.96;
      f.vz *= 0.96;
      f.sprite.material.opacity = (1 - t) * (0.75 + 0.25 * Math.sin(time * 32 + i));
      if (t >= 1) {
        this.vfxGroup.remove(f.sprite);
        f.sprite.material.dispose();
        this._vfx.flares.splice(i, 1);
      }
    }

    // 5. Fireball explosions
    for (let i = this._vfx.explosions.length - 1; i >= 0; i--) {
      const ex = this._vfx.explosions[i];
      ex.life += dt;
      if (ex.life < 0) {
        ex.sprite.visible = false;
        continue;
      }
      ex.sprite.visible = true;
      const t = clamp(ex.life / ex.maxLife, 0, 1);
      const sz = ex.baseSize * (0.35 + Math.pow(t, 0.55) * 1.35);
      ex.sprite.scale.set(sz, sz, 1);
      ex.sprite.material.opacity = (1 - t) * (1 - t * 0.35);
      if (t >= 1) {
        this.vfxGroup.remove(ex.sprite);
        ex.sprite.material.dispose();
        this._vfx.explosions.splice(i, 1);
      }
    }

    // 6. Shockwave & splashdown water rings
    for (let i = this._vfx.shockwaves.length - 1; i >= 0; i--) {
      const sw = this._vfx.shockwaves[i];
      sw.life += dt;
      if (sw.life < 0) {
        sw.mesh.visible = false;
        continue;
      }
      sw.mesh.visible = true;
      const t = clamp(sw.life / sw.maxLife, 0, 1);
      const sc = lerp(0.5, sw.maxScale, 1 - Math.pow(1 - t, 2.2));
      sw.mesh.scale.set(sc, sc, 1);
      sw.mesh.material.opacity = (1 - t) * 0.88;
      if (t >= 1) {
        this.vfxGroup.remove(sw.mesh);
        sw.mesh.geometry.dispose();
        sw.mesh.material.dispose();
        this._vfx.shockwaves.splice(i, 1);
      }
    }

    // 7. Spiraling burning wreckage -> ocean splashdown water plume!
    for (let i = this._vfx.wrecks.length - 1; i >= 0; i--) {
      const w = this._vfx.wrecks[i];
      w.life += dt;
      const t = clamp(w.life / w.maxLife, 0, 1);
      const wx = w.x0 + w.vx * t;
      const wz = w.z0 + w.vz * t;
      const wy = Math.max(0, w.y0 * (1 - t * t));
      w.mesh.position.set(wx, wy, wz);
      w.mesh.rotation.x += dt * 11;
      w.mesh.rotation.z += dt * 15;
      if (t >= 1) {
        this._spawnWaterPlume3D(wx, wz, 1.25);
        this.vfxGroup.remove(w.mesh);
        w.mesh.geometry.dispose();
        w.mesh.material.dispose();
        this._vfx.wrecks.splice(i, 1);
      }
    }

    // 8. Rising frothy sea-spray water plumes
    for (let i = this._vfx.plumes.length - 1; i >= 0; i--) {
      const pl = this._vfx.plumes[i];
      pl.life += dt;
      const t = clamp(pl.life / pl.maxLife, 0, 1);
      const rise = Math.sin(Math.min(1, t * 1.45) * Math.PI * 0.5);
      const h = pl.maxH * rise;
      const w = pl.maxW * (0.55 + t * 0.75);
      pl.sprite.scale.set(w, Math.max(0.2, h), 1);
      pl.sprite.position.y = h * 0.45;
      pl.sprite.material.opacity = (1 - t) * 0.92;
      if (t >= 1) {
        this.vfxGroup.remove(pl.sprite);
        pl.sprite.material.dispose();
        this._vfx.plumes.splice(i, 1);
      }
    }

    // 9. Floating brass 2D6 hit/crit telemetry popups
    for (let i = this._vfx.popups.length - 1; i >= 0; i--) {
      const pop = this._vfx.popups[i];
      if (pop.delay > 0) {
        pop.delay -= dt;
        continue;
      }
      pop.sprite.visible = true;
      pop.life += dt;
      const t = clamp(pop.life / pop.maxLife, 0, 1);
      pop.sprite.position.y = pop.startY + t * 2.1;
      const alpha = t < 0.12 ? t / 0.12 : (t > 0.78 ? (1 - t) / 0.22 : 1);
      pop.sprite.material.opacity = clamp(alpha, 0, 1);
      if (t >= 1) {
        this.vfxGroup.remove(pop.sprite);
        if (pop.sprite.material.map) pop.sprite.material.map.dispose();
        pop.sprite.material.dispose();
        this._vfx.popups.splice(i, 1);
      }
    }
  }

  _stepAmbientWorld(dt, time) {
    // Coastal island surf rings pulse smoothly
    for (const item of this._islandSurfRings) {
      const p = 0.95 + 0.09 * Math.sin(time * 2.2 + item.seed);
      item.mesh.scale.set(p, p, 1);
      item.mesh.material.opacity = 0.30 + 0.16 * Math.sin(time * 2.2 + item.seed + 0.6);
    }

    // Hormuz gas-flare stack flicker
    for (const fl of this._rigFlares) {
      const f = 0.80 + 0.34 * Math.sin(time * 17.5 + fl.seed) * Math.cos(time * 11.2);
      fl.sprite.scale.set(fl.baseScale * f, fl.baseScale * 1.24 * f, 1);
    }

    // Volumetric storm cells gentle drift & breathing
    for (const cell of this._stormCells) {
      const driftX = Math.sin(time * 0.22 + cell.seed) * 0.65;
      const driftZ = Math.cos(time * 0.18 + cell.seed) * 0.45;
      cell.group.position.set(cell.baseX + driftX, 0, cell.baseZ + driftZ);
      for (const l of cell.layers) {
        const breath = 1.0 + 0.045 * Math.sin(time * 0.55 + l.phase);
        l.mesh.scale.set(breath, breath, 1);
      }
    }

    // Dramatic internal storm lightning flashes on stormy theaters (Red Squall / North Cape)
    if (this._lightningFlash > 0) {
      this._lightningFlash = Math.max(0, this._lightningFlash - dt * 4.5);
    }
    this._lightningCooldown -= dt;
    if (this._lightningCooldown <= 0 && this._stormCells.length > 0 && this.theater.lightningChance > 0.12) {
      this._lightningCooldown = 1.6 + Math.random() * (4.5 / Math.max(0.2, this.theater.lightningChance));
      if (Math.random() < this.theater.lightningChance) {
        const chosen = this._stormCells[Math.floor(Math.random() * this._stormCells.length)];
        this._lightningFlash = 0.95;
        if (this.lightningLight && chosen) {
          this.lightningLight.position.set(chosen.baseX, chosen.cloudY + 2.2, chosen.baseZ);
        }
      }
    }
    if (this.lightningLight) {
      this.lightningLight.intensity = this._lightningFlash * 55;
    }
    if (this.oceanMaterial) {
      this.oceanMaterial.uniforms.uLightningFlash.value = this._lightningFlash;
    }
  }

  // ----------------------------------------------------------
  // INTERACTIVE CAMERA, PRESETS & EXACT RAYCAST HEX PICKING
  // ----------------------------------------------------------

  setCameraPreset(presetName, instant = false) {
    const key = WAR_TABLE_CAMERA_PRESETS[presetName] ? presetName : 'diorama';
    this.activePreset = key;
    this.userCameraOverride = false;
    const cfg = WAR_TABLE_CAMERA_PRESETS[key];
    const baseSpan = Math.max(this.dims.tableWidth, this.dims.tableDepth);

    this.camGoal.yawDeg = cfg.yawDeg;
    this.camGoal.pitchDeg = cfg.pitchDeg;
    this.camGoal.dist = baseSpan * cfg.distanceScale;
    this.camGoal.fov = cfg.fov;
    if (key !== 'cinema') {
      this.camGoal.targetX = 0;
      this.camGoal.targetY = 0.35;
      this.camGoal.targetZ = 0;
    }
    if (instant) {
      this.camCurrent = { ...this.camGoal };
      this._applyCameraTransform();
    }
    return this.activePreset;
  }

  getCameraPreset() {
    return this.activePreset;
  }

  getCameraState() {
    return {
      preset: this.activePreset,
      yawDeg: this.camCurrent.yawDeg,
      pitchDeg: this.camCurrent.pitchDeg,
      distance: this.camCurrent.dist,
      fov: this.camCurrent.fov,
      target: { x: this.camCurrent.targetX, y: this.camCurrent.targetY, z: this.camCurrent.targetZ }
    };
  }

  setAutoCinema(enabled) {
    this.autoCinema = Boolean(enabled);
  }

  orbitBy(deltaYawDeg, deltaPitchDeg) {
    this.userCameraOverride = true;
    this.camGoal.yawDeg = this.camGoal.yawDeg + Number(deltaYawDeg || 0);
    this.camGoal.pitchDeg = clamp(this.camGoal.pitchDeg + Number(deltaPitchDeg || 0), 16, 84);
  }

  panBy(dx, dz) {
    this.userCameraOverride = true;
    const yawRad = (this.camCurrent.yawDeg * Math.PI) / 180;
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const rx = dx * cosY - dz * sinY;
    const rz = dx * sinY + dz * cosY;
    const maxX = this.dims.tableWidth * 0.48;
    const maxZ = this.dims.tableDepth * 0.48;
    this.camGoal.targetX = clamp(this.camGoal.targetX + rx, -maxX, maxX);
    this.camGoal.targetZ = clamp(this.camGoal.targetZ + rz, -maxZ, maxZ);
  }

  zoomBy(deltaFactor) {
    this.userCameraOverride = true;
    const baseSpan = Math.max(this.dims.tableWidth, this.dims.tableDepth);
    this.camGoal.dist = clamp(this.camGoal.dist * (1 + Number(deltaFactor || 0)), baseSpan * 0.22, baseSpan * 1.65);
  }

  focusHex(col, row, instant = false) {
    const p = hexToTableXZ(col, row, this.dims);
    this.userCameraOverride = true;
    this.camGoal.targetX = p.x;
    this.camGoal.targetZ = p.z;
    if (instant) {
      this.camCurrent.targetX = p.x;
      this.camCurrent.targetZ = p.z;
      this._applyCameraTransform();
    }
  }

  wasCameraDragged() {
    return this._dragMoved > 6;
  }

  _stepCamera(state, ui, dt) {
    // Keyboard WASD / Arrow smooth pan across the War Table
    if (this._keysDown.size > 0) {
      const panSpeed = this.camCurrent.dist * 0.65 * dt;
      let mx = 0;
      let mz = 0;
      if (this._keysDown.has('KeyA') || this._keysDown.has('ArrowLeft')) mx -= panSpeed;
      if (this._keysDown.has('KeyD') || this._keysDown.has('ArrowRight')) mx += panSpeed;
      if (this._keysDown.has('KeyW') || this._keysDown.has('ArrowUp')) mz -= panSpeed;
      if (this._keysDown.has('KeyS') || this._keysDown.has('ArrowDown')) mz += panSpeed;
      if (mx !== 0 || mz !== 0) this.panBy(mx, mz);
    }

    // Automatic Cinema Dip framing during WEGO Beat 2/3 combat replays or cinema preset
    const activeEv = ui && ui.mode === 'replay' ? ui.activeReplayEvent : null;
    const isCinemaCombat = Boolean(
      this.autoCinema && ui && ui.mode === 'replay' && activeEv && (
        activeEv.type === 'attack'
        || activeEv.type === 'ruler_circle'
        || activeEv.type === 'ruler_line'
        || activeEv.type === 'ruler_blink'
        || activeEv.type === 'burn'
        || activeEv.type === 'move'
      )
    );

    if (isCinemaCombat || (this.activePreset === 'cinema' && !this.userCameraOverride)) {
      const focus = computeCinemaFocus(state, activeEv, this.dims);
      this.camGoal.targetX = focus.x;
      this.camGoal.targetY = focus.y;
      this.camGoal.targetZ = focus.z;
      this.camGoal.yawDeg = focus.yawDeg;
      this.camGoal.pitchDeg = focus.pitchDeg;
      this.camGoal.dist = focus.dist;
      this.camGoal.fov = WAR_TABLE_CAMERA_PRESETS.cinema.fov;
    } else if (!this.userCameraOverride) {
      const cfg = WAR_TABLE_CAMERA_PRESETS[this.activePreset] || WAR_TABLE_CAMERA_PRESETS.diorama;
      const baseSpan = Math.max(this.dims.tableWidth, this.dims.tableDepth);
      this.camGoal.yawDeg = cfg.yawDeg;
      this.camGoal.pitchDeg = cfg.pitchDeg;
      this.camGoal.dist = baseSpan * cfg.distanceScale;
      this.camGoal.fov = cfg.fov;
      this.camGoal.targetX = 0;
      this.camGoal.targetY = 0.35;
      this.camGoal.targetZ = 0;
    }

    const damp = 1 - Math.exp(-6.5 * dt);
    this.camCurrent.targetX = lerp(this.camCurrent.targetX, this.camGoal.targetX, damp);
    this.camCurrent.targetY = lerp(this.camCurrent.targetY, this.camGoal.targetY, damp);
    this.camCurrent.targetZ = lerp(this.camCurrent.targetZ, this.camGoal.targetZ, damp);
    this.camCurrent.yawDeg = lerp(this.camCurrent.yawDeg, this.camGoal.yawDeg, damp);
    this.camCurrent.pitchDeg = lerp(this.camCurrent.pitchDeg, this.camGoal.pitchDeg, damp);
    this.camCurrent.dist = lerp(this.camCurrent.dist, this.camGoal.dist, damp);
    this.camCurrent.fov = lerp(this.camCurrent.fov, this.camGoal.fov, damp);

    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);
    this._applyCameraTransform();
  }

  _applyCameraTransform() {
    if (!this.camera) return;
    const pitchRad = (clamp(this.camCurrent.pitchDeg, 12, 86) * Math.PI) / 180;
    const yawRad = (this.camCurrent.yawDeg * Math.PI) / 180;
    const horiz = Math.cos(pitchRad) * this.camCurrent.dist;
    const vert = Math.sin(pitchRad) * this.camCurrent.dist;

    const sh = this.shakeTime > 0 ? this.shakeMag * (this.shakeTime / 0.55) : 0;
    const sx = sh ? (Math.random() - 0.5) * 2 * sh : 0;
    const sy = sh ? (Math.random() - 0.5) * 1.4 * sh : 0;
    const sz = sh ? (Math.random() - 0.5) * 2 * sh : 0;

    if (Math.abs(this.camera.fov - this.camCurrent.fov) > 0.05) {
      this.camera.fov = this.camCurrent.fov;
      this.camera.updateProjectionMatrix();
    }

    this.camera.position.set(
      this.camCurrent.targetX + Math.sin(yawRad) * horiz + sx,
      this.camCurrent.targetY + vert + sy,
      this.camCurrent.targetZ + Math.cos(yawRad) * horiz + sz
    );
    this.camera.lookAt(this.camCurrent.targetX, this.camCurrent.targetY, this.camCurrent.targetZ);
  }

  pickHexAtNdc(ndcX, ndcY) {
    if (!this.isSupported || !this.camera) return null;
    this.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this._waterPlane, hit)) {
      return null;
    }
    const picked = pickHexFromTableXZ(hit.x, hit.z, this.dims);
    return {
      ...picked,
      worldX: hit.x,
      worldZ: hit.z
    };
  }

  pickHexAtClient(clientX, clientY) {
    if (!this.canvas || !this.isSupported) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;
    return this.pickHexAtNdc(ndcX, ndcY);
  }

  projectTableToClient(worldX, worldY, worldZ) {
    if (!this.canvas || !this.camera || !this.isSupported) return { x: 0, y: 0, visible: false };
    const rect = this.canvas.getBoundingClientRect();
    const v = new THREE.Vector3(worldX, worldY, worldZ).project(this.camera);
    return {
      x: rect.left + (v.x * 0.5 + 0.5) * rect.width,
      y: rect.top + (-v.y * 0.5 + 0.5) * rect.height,
      visible: v.z >= -1 && v.z <= 1
    };
  }

  attachControls() {
    if (!this.canvas || this._controlsBound) return;
    this._controlsBound = true;

    this._onPointerDown = (e) => {
      this._dragMoved = 0;
      this._dragStartX = e.clientX;
      this._dragStartY = e.clientY;
      if (e.button === 2 || e.altKey) {
        this._dragMode = 'orbit';
      } else if (e.button === 1 || e.shiftKey) {
        this._dragMode = 'pan';
      } else {
        this._dragMode = null;
      }
    };

    this._onPointerMove = (e) => {
      if (!this._dragMode) return;
      const dx = e.clientX - this._dragStartX;
      const dy = e.clientY - this._dragStartY;
      this._dragStartX = e.clientX;
      this._dragStartY = e.clientY;
      this._dragMoved += Math.hypot(dx, dy);

      if (this._dragMode === 'orbit') {
        this.orbitBy(-dx * 0.28, dy * 0.24);
      } else if (this._dragMode === 'pan') {
        const scale = this.camCurrent.dist * 0.0014;
        this.panBy(-dx * scale, -dy * scale);
      }
    };

    this._onPointerUp = () => {
      this._dragMode = null;
    };

    this._onWheel = (e) => {
      e.preventDefault();
      this.zoomBy(e.deltaY > 0 ? 0.11 : -0.10);
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    this._onKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      if (['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
        this._keysDown.add(e.code);
      }
    };

    this._onKeyUp = (e) => {
      this._keysDown.delete(e.code);
    };

    this.canvas.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
    this.canvas.addEventListener('wheel', this._onWheel, { passive: false });
    this.canvas.addEventListener('contextmenu', this._onContextMenu);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  detachControls() {
    if (!this._controlsBound || !this.canvas) return;
    this._controlsBound = false;
    this.canvas.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.canvas.removeEventListener('wheel', this._onWheel);
    this.canvas.removeEventListener('contextmenu', this._onContextMenu);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this._keysDown.clear();
  }

  // ----------------------------------------------------------
  // FRAME UPDATE, RENDER, RESIZE & CLEAN DISPOSE
  // ----------------------------------------------------------

  resize(width, height) {
    if (!this.isSupported || !this.renderer || !this.camera || this.disposed) return;
    const w = Math.max(160, Math.round(Number(width) || 640));
    const h = Math.max(120, Math.round(Number(height) || 360));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _clearEntityRigs() {
    for (const rig of this._unitRigs.values()) {
      this.unitsGroup.remove(rig.root);
      this.unitsGroup.remove(rig.trailMesh);
      disposeObject3D(rig.root);
      if (rig.trailMesh) {
        rig.trailMesh.geometry.dispose();
        rig.trailMesh.material.dispose();
      }
    }
    this._unitRigs.clear();

    for (const rig of this._shipRigs.values()) {
      this.shipsGroup.remove(rig.root);
      disposeObject3D(rig.root);
    }
    this._shipRigs.clear();

    for (const rig of this._napalmRigs.values()) {
      this.napalmGroup.remove(rig.group);
      disposeObject3D(rig.group);
    }
    this._napalmRigs.clear();
    this._overlaySig = null;
  }

  resetFx() {
    this._triggeredEventKey = null;
    this._overlaySig = null;
    this.shakeTime = 0;
    this.shakeMag = 0;
    for (const rig of this._unitRigs.values()) {
      rig.trailPoints.length = 0;
      rig.initialized = false;
    }
    disposeObject3D(this.vfxGroup);
    this.vfxGroup.clear();
    this._vfx.missiles.length = 0;
    this._vfx.tracers.length = 0;
    this._vfx.flares.length = 0;
    this._vfx.explosions.length = 0;
    this._vfx.shockwaves.length = 0;
    this._vfx.plumes.length = 0;
    this._vfx.wrecks.length = 0;
    this._vfx.popups.length = 0;
  }

  render(state, ui = {}, dt = 0.016, time = null) {
    if (!this.isSupported || this.disposed || !this.renderer) return null;
    const safeDt = clamp(Number(dt) || 0.016, 0.001, 0.06);
    this.time = Number.isFinite(time) ? time : (this.time + safeDt);

    // Auto-sync canvas size if parent container resized
    const parent = this.canvas.parentElement;
    if (parent && parent.clientWidth > 0 && parent.clientHeight > 0) {
      const targetW = parent.clientWidth;
      const targetH = parent.clientHeight;
      const dpr = this.renderer.getPixelRatio();
      if (
        Math.abs(this.canvas.width - Math.round(targetW * dpr)) > 2
        || Math.abs(this.canvas.height - Math.round(targetH * dpr)) > 2
      ) {
        this.resize(targetW, targetH);
      }
    }

    if (state && state.map) {
      const cols = state.map.cols || PIT_BOSS_GRID.cols;
      const rows = state.map.rows || PIT_BOSS_GRID.rows;
      const nextTheater = resolveWarTableTheater(state);

      // Rebuild carved table & sculpted diorama terrain only when map changes
      const mapSig = `${cols}x${rows}:${nextTheater.id}:${(state.map.islands || []).length}:${(state.map.clouds || []).length}`;
      if (mapSig !== this._mapSig) {
        this._mapSig = mapSig;
        this._clearEntityRigs();
        this.dims = computeWarTableDimensions(cols, rows);
        this._buildTableForDims(this.dims, nextTheater);
        this._applyTheaterProfile(nextTheater);
        this._rebuildMapEnvironment(state, nextTheater);
        this.setCameraPreset(this.activePreset, true);
      } else if (nextTheater.id !== this.theater.id) {
        this._applyTheaterProfile(nextTheater);
      }

      // Sync grid visibility with SPA-25G radar grid switch if provided
      if (this.oceanMaterial) {
        const gm = ui && ui.cicRadarSettings && ui.cicRadarSettings.hexGridMode;
        this.oceanMaterial.uniforms.uGridOpacity.value = gm === 'off' ? 0.16 : (gm === 'on' ? 0.96 : 0.72);
        this.oceanMaterial.uniforms.uTime.value = this.time;
      }

      this._updateFowTexture(state, ui);
      const poseById = this._resolveUnitPoses(state, ui);

      // Trigger 3D combat choreography for active WEGO replay beat
      if (ui && ui.mode === 'replay' && ui.activeReplayEvent) {
        const evKey = `${ui.replayTurn || state.turn || 0}:${ui.replayEventIdx ?? 0}:${ui.activeReplayEvent.type}`;
        this._triggerReplayEvent(ui.activeReplayEvent, evKey, state, poseById);
      } else {
        this._triggeredEventKey = null;
      }

      this._syncShips(state, this.time);
      this._syncAircraftUnits(state, ui, poseById, safeDt, this.time);
      this._syncTacticalOverlays(state, ui, this.time);
    }

    this._stepAmbientWorld(safeDt, this.time);
    this._stepVfx(safeDt, this.time);
    this._stepCamera(state, ui, safeDt);

    this.renderer.render(this.scene, this.camera);
    return this.dims;
  }

  updateAndRender(state, ui = {}, dt = 0.016, time = null) {
    return this.render(state, ui, dt, time);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.detachControls();

    if (this.scene) {
      disposeObject3D(this.scene);
      this.scene.clear();
    }
    if (this._fowTexture) {
      this._fowTexture.dispose();
      this._fowTexture = null;
    }
    for (const entry of this._sharedTextures.values()) {
      if (entry && entry.tex) entry.tex.dispose();
      if (entry && entry.subscribers) entry.subscribers.clear();
    }
    this._sharedTextures.clear();

    for (const rec of this._loadedTextures.values()) {
      if (rec && rec.loaded && rec.tex) rec.tex.dispose();
      if (rec && rec.waiting) rec.waiting.clear();
    }
    this._loadedTextures.clear();

    this._unitRigs.clear();
    this._shipRigs.clear();
    this._napalmRigs.clear();
    this._islandSurfRings.length = 0;
    this._rigFlares.length = 0;
    this._stormCells.length = 0;

    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}

export function createPitBossWarTable3D(canvas, options = {}) {
  return new PitBossWarTable3D(canvas, options);
}
