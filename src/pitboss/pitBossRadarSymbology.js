// ============================================================
// PIT BOSS: LATE-80s U.S. NAVY AN/SPS-67(V)1 & NTDS SYMBOLOGY
// ============================================================
// Era-authentic U.S. Navy CIC radar console settings, deterministic 4-digit
// octal NTDS / Link 11 track numbers, MIL-STD-2525 / NTDS tactical symbols
// (Friendly Air dome, Hostile Air chevron, Friendly Surface circle, Hostile
// Surface diamond, Unknown/Jammed bracket, Hooked track box), AN/SLQ-32
// passive ESM bearing strobes in EMCON, and STC sea/rain clutter profiles.

const TAU = Math.PI * 2;

export const SPS67_RADAR_MODES = Object.freeze({
  PHOSPHOR: Object.freeze(['green', 'amber', 'dim']),
  EMISSION: Object.freeze(['15rpm', '30rpm', 'emcon']),
  PERSISTENCE: Object.freeze(['short', 'med', 'long']),
  CLUTTER: Object.freeze(['low', 'med', 'high']),
  SYMBOLOGY: Object.freeze(['hybrid', 'ntds', 'raw']),
  HEX_GRID: Object.freeze(['faint', 'off', 'on'])
});

export function createCicRadarSettings(overrides = {}) {
  return {
    phosphorMode: overrides.phosphorMode || 'green', // 'green' | 'amber' | 'dim'
    emissionMode: overrides.emissionMode || '15rpm', // '15rpm' | '30rpm' | 'emcon'
    persistence: overrides.persistence || 'med',     // 'short' | 'med' | 'long'
    clutterGain: overrides.clutterGain || 'med',     // 'low' | 'med' | 'high'
    symbologyMode: overrides.symbologyMode || 'hybrid', // 'hybrid' | 'ntds' | 'raw'
    hexGridMode: overrides.hexGridMode || 'faint',   // 'faint' | 'off' | 'on'
    ftcOn: Boolean(overrides.ftcOn),                 // Fast Time Constant rain/storm clutter filter
    fogOfWar: overrides.fogOfWar !== false           // Visual + Radar Fog of War toggle
  };
}

export function cycleRadarSetting(settings, key) {
  if (!settings) return null;
  if (key === 'ftcOn' || key === 'fogOfWar') {
    settings[key] = !settings[key];
    return settings[key];
  }
  const listByKey = {
    phosphorMode: SPS67_RADAR_MODES.PHOSPHOR,
    emissionMode: SPS67_RADAR_MODES.EMISSION,
    persistence: SPS67_RADAR_MODES.PERSISTENCE,
    clutterGain: SPS67_RADAR_MODES.CLUTTER,
    symbologyMode: SPS67_RADAR_MODES.SYMBOLOGY,
    hexGridMode: SPS67_RADAR_MODES.HEX_GRID
  };
  const list = listByKey[key];
  if (!list) return settings[key];
  const idx = list.indexOf(settings[key]);
  const next = list[(idx + 1) % list.length];
  settings[key] = next;
  return next;
}

/**
 * Resolves physical antenna rotation speed (rev/sec), phosphor persistence
 * multiplier, conic tail arc span (rad), and STC clutter density from the
 * operator's AN/SPS-67 console controls.
 */
export function resolveSps67Dynamics(settings) {
  const s = settings || createCicRadarSettings();
  const isEmcon = s.emissionMode === 'emcon';
  const rps = isEmcon ? 0 : (s.emissionMode === '30rpm' ? 0.50 : 0.25);
  const rpmLabel = isEmcon ? 'EMCON SILENT' : (s.emissionMode === '30rpm' ? '30 RPM SHORT' : '15 RPM LONG');

  const persistScale = s.persistence === 'short' ? 0.58 : (s.persistence === 'long' ? 1.72 : 1.0);
  const tailSpanRad = s.persistence === 'short' ? 0.52 : (s.persistence === 'long' ? 1.38 : 0.84);
  const persistLabel = s.persistence === 'short' ? 'SHORT' : (s.persistence === 'long' ? 'LONG' : 'MED');

  const clutterMult = s.clutterGain === 'low' ? 0.35 : (s.clutterGain === 'high' ? 1.65 : 1.0);
  const clutterRadiusHex = s.clutterGain === 'low' ? 1.35 : (s.clutterGain === 'high' ? 3.25 : 2.25);
  const clutterSpecks = s.clutterGain === 'low' ? 16 : (s.clutterGain === 'high' ? 62 : 36);

  return {
    isEmcon,
    rps,
    rpmLabel,
    persistScale,
    tailSpanRad,
    persistLabel,
    clutterMult,
    clutterRadiusHex,
    clutterSpecks
  };
}

/**
 * Generates an authentic 4-digit octal NTDS / Link 11 Track Number (e.g. "0104"
 * for Friendly Air, "4210" for Hostile Air, "0001" for Own Carrier, "4001" for
 * Hostile Surface Flagship).
 */
export function formatNtdsTrackNumber(unitOrCarrier, playerSide = 'p1') {
  if (!unitOrCarrier) return '0000';
  const isHostile = unitOrCarrier.side !== playerSide;
  const isSurface = !unitOrCarrier.sheet;
  if (isSurface) {
    const cls = unitOrCarrier.shipClass || 'carrier';
    if (cls === 'cruiser') return isHostile ? '4002' : '0002';
    if (cls === 'frigate') return isHostile ? '4003' : '0003';
    if (cls === 'carrier') return isHostile ? '4001' : '0001';
    const rawS = String(unitOrCarrier.id || '4');
    let sh = 0;
    for (let i = 0; i < rawS.length; i++) sh = ((sh * 17) + rawS.charCodeAt(i)) & 0x3f;
    const baseS = isHostile ? 0o4004 : 0o0004;
    return (baseS + (sh % 28)).toString(8).padStart(4, '0');
  }
  const rawId = String(unitOrCarrier.id || '0');
  let hash = 0;
  for (let i = 0; i < rawId.length; i++) {
    hash = ((hash * 31) + rawId.charCodeAt(i)) & 0x7fff;
  }
  // Friendly air tracks live in octal block 0100..0377; Hostile air tracks in 4200..4777
  const base = isHostile ? 0o4200 : 0o0100;
  const offset = (hash % 64) * 2;
  return (base + offset).toString(8).padStart(4, '0');
}

/**
 * Resolves the authentic 1986 NTDS Track Classification for an aircraft or surface unit.
 * Returns 'friendly_air' | 'hostile_air' | 'friendly_surface' | 'hostile_surface' | 'unknown_jammed'.
 */
export function classifyNtdsTrack(entity, playerSide = 'p1') {
  if (!entity) return 'unknown_jammed';
  const isHostile = entity.side !== playerSide;
  const isSurface = !entity.sheet;
  if (isSurface) {
    return isHostile ? 'hostile_surface' : 'friendly_surface';
  }
  if (entity.statuses && entity.statuses.jammed > 0 && isHostile) {
    return 'unknown_jammed';
  }
  return isHostile ? 'hostile_air' : 'friendly_air';
}

/**
 * Draws a crisp, historically accurate late-1980s U.S. Navy NTDS / Link 11
 * CRT vector track symbol at (x, y) with optional velocity leader, hooked
 * target box, 4-digit octal Track Number, and flight level tag.
 */
export function drawNtdsTrackSymbol(ctx, {
  x,
  y,
  trackClass,
  trackNumber = '0104',
  facingRad = 0,
  speedScale = 1.0,
  altitude = 1,
  radius = 13,
  rgb = '54, 255, 112',
  brightRgb = '168, 255, 192',
  alpha = 0.92,
  isHooked = false,
  isLocked = false,
  isPainted = false,
  showLabels = true,
  callsign = '',
  labelSide = 'right'
}) {
  if (!ctx || alpha <= 0.02) return;
  const r = Math.max(6, radius);
  const strokeMain = `rgba(${brightRgb}, ${alpha.toFixed(3)})`;
  const strokeGlow = `rgba(${rgb}, ${(alpha * 0.45).toFixed(3)})`;

  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'square';

  const strokeSymbolPath = () => {
    ctx.beginPath();
    if (trackClass === 'friendly_air') {
      // Classic NTDS Friendly Air: open bottom semicircle dome (∩)
      ctx.arc(0, r * 0.12, r * 0.78, Math.PI, 0, false);
    } else if (trackClass === 'hostile_air') {
      // Classic NTDS Hostile Air: sharp open inverted-V chevron (∧)
      ctx.moveTo(-r * 0.80, r * 0.34);
      ctx.lineTo(0, -r * 0.82);
      ctx.lineTo(r * 0.80, r * 0.34);
    } else if (trackClass === 'friendly_surface') {
      // Classic NTDS Friendly Surface: complete circle (○)
      ctx.arc(0, 0, r * 0.78, 0, TAU);
    } else if (trackClass === 'hostile_surface') {
      // Classic NTDS Hostile Surface: sharp diamond (◇)
      ctx.moveTo(0, -r * 0.86);
      ctx.lineTo(r * 0.86, 0);
      ctx.lineTo(0, r * 0.86);
      ctx.lineTo(-r * 0.86, 0);
      ctx.closePath();
    } else {
      // Classic NTDS Unknown / Jammed Contact: open top/bottom square bracket
      ctx.moveTo(-r * 0.74, r * 0.45);
      ctx.lineTo(-r * 0.74, -r * 0.65);
      ctx.lineTo(r * 0.74, -r * 0.65);
      ctx.lineTo(r * 0.74, r * 0.45);
    }
  };

  // Soft phosphor underglow pass + crisp vector core pass
  strokeSymbolPath();
  ctx.strokeStyle = strokeGlow;
  ctx.lineWidth = Math.max(2.6, r * 0.28);
  ctx.stroke();

  strokeSymbolPath();
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = Math.max(1.25, r * 0.12);
  ctx.stroke();

  // Center track position pip (•)
  ctx.fillStyle = strokeMain;
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1.6, r * 0.15), 0, TAU);
  ctx.fill();

  // Course & speed velocity leader vector shooting from center pip
  const leaderLen = r * (0.95 + Math.min(1.3, Math.max(0.4, speedScale)) * 0.75);
  ctx.strokeStyle = strokeMain;
  ctx.lineWidth = Math.max(1.05, r * 0.095);
  ctx.beginPath();
  ctx.moveTo(Math.cos(facingRad) * (r * 0.25), Math.sin(facingRad) * (r * 0.25));
  ctx.lineTo(Math.cos(facingRad) * leaderLen, Math.sin(facingRad) * leaderLen);
  ctx.stroke();

  // NTDS Ball-Tab Hook box (selected friendly or primary locked hostile)
  if (isHooked || isLocked) {
    const hb = r * 1.18;
    const arm = r * 0.42;
    ctx.strokeStyle = isLocked ? `rgba(255, 118, 56, ${Math.min(1, alpha + 0.1).toFixed(3)})` : strokeMain;
    ctx.lineWidth = 1.4;
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1]
    ];
    for (const [sx, sy] of corners) {
      const cx = sx * hb;
      const cy = sy * hb;
      ctx.beginPath();
      ctx.moveTo(cx - sx * arm, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy - sy * arm);
      ctx.stroke();
    }
  }

  // Painted / AWACS Link 11 double caret tag
  if (isPainted) {
    ctx.strokeStyle = `rgba(${brightRgb}, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.38, 0, TAU);
    ctx.stroke();
  }

  // Crisp 4-digit octal NTDS Track Number + Flight Level data block (e.g. "4210 F20")
  if (showLabels && r >= 10) {
    const altTag = trackClass.includes('surface') ? 'SRF' : (altitude === 1 ? 'F20' : 'F01');
    const isLeft = labelSide === 'left';
    const lx = isLeft ? -r * 1.10 : r * 1.10;
    ctx.font = `700 ${Math.max(7, Math.round(r * 0.56))}px Orbitron, monospace`;
    ctx.textAlign = isLeft ? 'right' : 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = strokeMain;
    ctx.fillText(trackNumber, lx, -r * 0.42);
    ctx.fillStyle = `rgba(${rgb}, ${(alpha * 0.82).toFixed(3)})`;
    ctx.fillText(altTag, lx, r * 0.34);
    if (callsign) {
      ctx.font = `700 ${Math.max(6.5, Math.round(r * 0.46))}px Orbitron, monospace`;
      ctx.fillText(callsign.slice(0, 10), lx, r * 1.02);
    }
  }

  ctx.restore();
}

/**
 * Draws authentic AN/SLQ-32 Passive ESM Electronic Intercept Bearing Strobes
 * (used in EMCON Silent mode or when hostile EW/AWACS units radiate/jam).
 */
export function drawPassiveEsmStrobe(ctx, {
  originX,
  originY,
  targetX,
  targetY,
  maxRadius,
  time = 0,
  seed = 1,
  isJammer = false
}) {
  const baseAng = Math.atan2(targetY - originY, targetX - originX);
  // Subtle authentic DF bearing uncertainty jitter (~1.2 deg)
  const jitter = Math.sin(time * 7.5 + seed * 2.3) * 0.018;
  const ang = baseAng + jitter;
  const flicker = 0.62 + 0.38 * Math.sin(time * 16 + seed * 4.1);

  ctx.save();
  ctx.strokeStyle = isJammer
    ? `rgba(216, 118, 255, ${(0.55 * flicker).toFixed(3)})`
    : `rgba(255, 114, 46, ${(0.52 * flicker).toFixed(3)})`;
  ctx.lineWidth = isJammer ? 1.8 : 1.25;
  ctx.setLineDash(isJammer ? [6, 4, 2, 4] : [10, 6]);
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.lineTo(originX + Math.cos(ang) * maxRadius, originY + Math.sin(ang) * maxRadius);
  ctx.stroke();

  // Secondary narrow DF lobe flanking ticks for jammer strobe
  if (isJammer) {
    ctx.strokeStyle = `rgba(192, 132, 252, ${(0.24 * flicker).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    for (const off of [-0.045, 0.045]) {
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(originX + Math.cos(ang + off) * maxRadius, originY + Math.sin(ang + off) * maxRadius);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}
