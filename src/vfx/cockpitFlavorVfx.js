// ============================================================
// 1986 NAVAL AVIATION COCKPIT & AERODYNAMIC FLAVOR VFX
// ============================================================
// Pure Node-safe Canvas 2D flavor module providing:
//  1. High-G Wingtip Condensation Ribbons (F-14 break-turn vapor trails)
//  2. Ejecting Glinting M61 Vulcan Brass Shell Casings (zero-GC ring buffer)
//  3. Subtle Diegetic 1986 Cockpit Edge Avionics HUD (Mach / G-Load / Alt tapes
//     + FLIR TCS corner brackets & 1986 VHS Gun-Cam REC stamp)

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

/**
 * Computes normalized G-load [0..1] and display G value [1.0..9.0] from turn rate & thrust.
 */
export function computeCockpitGLoad({
  turnRateRad = 0,
  speedMult = 1.0,
  abActive = false,
  superActive = false
} = {}) {
  const absTurn = Number.isFinite(turnRateRad) ? Math.abs(turnRateRad) : 0;
  const spd = Number.isFinite(speedMult) ? clamp(speedMult, 0.7, 2.0) : 1.0;
  const turnG = absTurn * (1.15 + (spd - 1.0) * 0.55);
  const thrustG = superActive ? 2.4 : (abActive ? 1.35 : 0);
  const displayG = clamp(1.0 + turnG + thrustG, 1.0, 9.2);
  const norm = clamp((displayG - 1.6) / 6.4, 0, 1);
  return {
    displayG: Math.round(displayG * 10) / 10,
    norm
  };
}

/**
 * Creates a zero-GC wingtip vortex trail ring buffer for port & starboard ribbons.
 */
export function createWingtipVortexBuffer(maxPoints = 24) {
  return {
    maxPoints: Math.max(8, maxPoints | 0),
    port: [],
    stbd: [],
    sampleAccum: 0
  };
}

/**
 * Clears active vortex ribbons (e.g. on respawn or mission reset).
 */
export function clearWingtipVortexBuffer(buf) {
  if (!buf) return;
  buf.port.length = 0;
  buf.stbd.length = 0;
  buf.sampleAccum = 0;
}

/**
 * Updates and draws tapered high-G wingtip condensation ribbons peeling off both wingtips.
 */
export function updateAndDrawWingtipVortices(ctx, buf, {
  x = 0,
  y = 0,
  angle = -Math.PI / 2,
  dt = 0.016,
  gNorm = 0,
  abActive = false,
  superActive = false,
  wingSpan = 22,
  planeAlpha = 1,
  isNight = false,
  scale = 1.0
} = {}) {
  if (!buf) return;
  const stepDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.1);
  const vScale = clamp(Number.isFinite(scale) ? scale : 1.0, 0.35, 1.5);

  // Decay existing trail segments
  const decayList = (arr) => {
    for (let i = arr.length - 1; i >= 0; i--) {
      arr[i].life -= stepDt;
      if (arr[i].life <= 0) arr.splice(i, 1);
    }
  };
  decayList(buf.port);
  decayList(buf.stbd);

  const emitStrength = clamp(
    Math.max(gNorm * 1.15, abActive ? 0.58 : 0, superActive ? 0.95 : 0),
    0,
    1
  );

  // Sample new ribbon points ~60Hz while pulling G or burning afterburner
  buf.sampleAccum += stepDt;
  if (emitStrength > 0.18 && buf.sampleAccum >= 0.014) {
    buf.sampleAccum = 0;
    const fx = Math.cos(angle);
    const fy = Math.sin(angle);
    const rx = -fy;
    const ry = fx;
    // Swept wings narrow slightly under Mach/Afterburner
    const sweepSpan = wingSpan * (abActive || superActive ? 0.78 : 1.0);
    const backOff = (abActive || superActive ? 10 : 5) * vScale;
    const maxLife = (0.24 + emitStrength * 0.22) * (0.78 + 0.22 * vScale);

    const px = x - fx * backOff - rx * sweepSpan;
    const py = y - fy * backOff - ry * sweepSpan;
    const sx = x - fx * backOff + rx * sweepSpan;
    const sy = y - fy * backOff + ry * sweepSpan;

    buf.port.push({ x: px, y: py, life: maxLife, maxLife, strength: emitStrength });
    buf.stbd.push({ x: sx, y: sy, life: maxLife, maxLife, strength: emitStrength });

    if (buf.port.length > buf.maxPoints) buf.port.shift();
    if (buf.stbd.length > buf.maxPoints) buf.stbd.shift();
  }

  if (!ctx || planeAlpha <= 0.05) return;

  const strokeRibbon = (arr) => {
    if (arr.length < 2) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let i = 1; i < arr.length; i++) {
      const a = arr[i - 1];
      const b = arr[i];
      // Skip teleport/wrap jumps
      if (Math.hypot(b.x - a.x, b.y - a.y) > 95) continue;
      const frac = clamp(b.life / Math.max(0.05, b.maxLife), 0, 1);
      const alpha = frac * frac * b.strength * 0.44 * planeAlpha * (0.68 + 0.32 * vScale);
      if (alpha < 0.015) continue;
      ctx.strokeStyle = superActive
        ? `rgba(254, 240, 138, ${alpha.toFixed(3)})`
        : (isNight
            ? `rgba(186, 230, 253, ${alpha.toFixed(3)})`
            : `rgba(241, 245, 249, ${alpha.toFixed(3)})`);
      ctx.lineWidth = Math.max(0.65, (1.2 + frac * 2.4) * (0.7 + b.strength * 0.4) * vScale);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  };

  strokeRibbon(buf.port);
  strokeRibbon(buf.stbd);
}

/**
 * Creates a lightweight brass shell casing pool (zero per-frame allocations when full).
 */
export function createShellCasingPool(maxCount = 40) {
  return {
    maxCount: Math.max(8, maxCount | 0),
    items: []
  };
}

/**
 * Ejects a tumbling M61 Vulcan brass shell casing off the port side of the aircraft.
 */
export function spawnShellCasing(pool, {
  x = 0,
  y = 0,
  angle = -Math.PI / 2,
  plane = 0,
  jetVx = 0,
  jetVy = 0
} = {}) {
  if (!pool || !Array.isArray(pool.items)) return;
  const fx = Math.cos(angle);
  const fy = Math.sin(angle);
  // Port side ejection vector (left of nose + slightly aft)
  const portX = fy;
  const portY = -fx;
  const ejectSpd = 62 + Math.random() * 44;
  const aftSpd = 26 + Math.random() * 28;

  const item = {
    x: x + fx * 6 + portX * 7,
    y: y + fy * 6 + portY * 7,
    vx: jetVx * 0.35 + portX * ejectSpd - fx * aftSpd + (Math.random() - 0.5) * 18,
    vy: jetVy * 0.35 + portY * ejectSpd - fy * aftSpd + (Math.random() - 0.5) * 18,
    rot: Math.random() * Math.PI * 2,
    spin: (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 16),
    life: 0.42 + Math.random() * 0.22,
    maxLife: 0.64,
    plane: plane | 0
  };
  item.maxLife = item.life;

  if (pool.items.length >= pool.maxCount) {
    pool.items.shift();
  }
  pool.items.push(item);
}

/**
 * Steps active shell casings and draws glinting tumbling brass specks for `planeIdx`.
 */
export function stepAndDrawShellCasings(ctx, pool, {
  dt = 0.016,
  planeIdx = 0,
  stepPhysics = true,
  planeAlpha = 1
} = {}) {
  if (!pool || !Array.isArray(pool.items) || pool.items.length === 0) return;
  const stepDt = clamp(Number.isFinite(dt) ? dt : 0.016, 0, 0.1);

  if (stepPhysics) {
    for (let i = pool.items.length - 1; i >= 0; i--) {
      const s = pool.items[i];
      s.life -= stepDt;
      if (s.life <= 0) {
        pool.items.splice(i, 1);
        continue;
      }
      s.x += s.vx * stepDt;
      s.y += s.vy * stepDt;
      s.vx *= Math.exp(-2.8 * stepDt);
      s.vy *= Math.exp(-2.8 * stepDt);
      s.rot += s.spin * stepDt;
    }
  }

  if (!ctx || planeAlpha <= 0.05) return;

  ctx.save();
  for (let i = 0; i < pool.items.length; i++) {
    const s = pool.items[i];
    if (s.plane !== planeIdx) continue;
    const t = clamp(s.life / Math.max(0.05, s.maxLife), 0, 1);
    const glint = 0.55 + 0.45 * Math.abs(Math.sin(s.rot * 2.0));
    const a = t * planeAlpha * 0.88;
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.rot);
    ctx.fillStyle = glint > 0.85
      ? `rgba(254, 249, 195, ${a.toFixed(3)})`
      : `rgba(245, 185, 66, ${(a * 0.92).toFixed(3)})`;
    ctx.fillRect(-2.4, -0.85, 4.8, 1.7);
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws ultra-subtle diegetic 1986 F-14 cockpit edge avionics HUD rails in CSS screen space.
 * Adapts to active Optics Mode (`panavision`, `flir`, `vhs`, `crisp`).
 */
export function drawCockpitEdgeHud(ctx, {
  W = 1280,
  H = 720,
  time = 0,
  mach = 0.88,
  displayG = 1.0,
  altBlend = 0,
  superActive = false,
  abActive = false,
  opticsMode = 'panavision',
  isNight = false,
  isGlassCannon = false,
  speedDmgMult = 1.0
} = {}) {
  if (!ctx || W < 540 || H < 360) return;
  const modeKey = typeof opticsMode === 'string' ? opticsMode.toLowerCase() : 'panavision';
  // Crisp mode intentionally keeps the edges 100% minimal
  if (modeKey === 'crisp') return;

  const isFlir = modeKey === 'flir';
  const isVhs = modeKey === 'vhs';

  const baseColor = superActive
    ? '253, 224, 71'
    : (isFlir
        ? '74, 255, 190'
        : (isVhs
            ? '248, 244, 224'
            : (isNight ? '103, 232, 249' : '110, 231, 183')));

  const railAlpha = isFlir ? 0.36 : (abActive || superActive ? 0.28 : 0.19);
  const marginX = Math.max(16, Math.min(28, W * 0.022));
  const midY = H * 0.5;
  const railHalfH = Math.min(132, H * 0.21);

  ctx.save();
  ctx.lineWidth = 1.25;
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(${baseColor}, ${railAlpha.toFixed(3)})`;
  ctx.fillStyle = `rgba(${baseColor}, ${(railAlpha + 0.14).toFixed(3)})`;
  ctx.font = '700 9px Orbitron, monospace';

  // Left Rail: Mach Airspeed Tape + Live G-Load Readout
  const lx = marginX;
  ctx.beginPath();
  ctx.moveTo(lx, midY - railHalfH);
  ctx.lineTo(lx, midY + railHalfH);
  // Subtle scrolling velocity ticks
  const spdScroll = ((mach * 40 + time * 4) % 18);
  for (let ty = midY - railHalfH + spdScroll; ty <= midY + railHalfH; ty += 18) {
    const major = Math.abs(ty - midY) < 28;
    ctx.moveTo(lx, ty);
    ctx.lineTo(lx + (major ? 9 : 5), ty);
  }
  // Center caret
  ctx.moveTo(lx + 11, midY - 4);
  ctx.lineTo(lx + 6, midY);
  ctx.lineTo(lx + 11, midY + 4);
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillText(`M${clamp(mach, 0.4, 2.9).toFixed(2)}`, lx + 14, midY + 3);

  // High-G accent readout below Mach tape
  const gColor = displayG >= 6.0
    ? '251, 113, 133'
    : (displayG >= 3.5 ? '251, 191, 36' : baseColor);
  ctx.fillStyle = `rgba(${gColor}, ${(railAlpha + (displayG >= 3.5 ? 0.34 : 0.14)).toFixed(3)})`;
  ctx.fillText(`${clamp(displayG, 1.0, 9.9).toFixed(1)}G`, lx + 3, midY + railHalfH + 14);

  // Live Glass-Cannon Velocity Kinetic Damage Multiplier readout
  if (isGlassCannon || speedDmgMult > 1.04) {
    const kVal = Math.max(1.0, Number(speedDmgMult) || 1.0);
    const kinColor = kVal >= 2.2
      ? '244, 114, 182'
      : (kVal >= 1.5 ? '251, 191, 36' : (isFlir ? '110, 255, 205' : '56, 189, 248'));
    const kinAlpha = Math.min(0.94, railAlpha + (kVal >= 1.5 ? 0.44 : 0.22));
    ctx.fillStyle = `rgba(${kinColor}, ${kinAlpha.toFixed(3)})`;
    ctx.fillText(`KIN ${kVal.toFixed(1)}×`, lx + 3, midY + railHalfH + 27);
  }

  // Right Rail: Altitude Tape (DECK 0.2K <-> ANGELS 20.0K)
  const rx = W - marginX;
  ctx.strokeStyle = `rgba(${baseColor}, ${railAlpha.toFixed(3)})`;
  ctx.fillStyle = `rgba(${baseColor}, ${(railAlpha + 0.14).toFixed(3)})`;
  ctx.beginPath();
  ctx.moveTo(rx, midY - railHalfH);
  ctx.lineTo(rx, midY + railHalfH);
  const altScroll = ((altBlend * 90) % 18);
  for (let ty = midY - railHalfH + altScroll; ty <= midY + railHalfH; ty += 18) {
    const major = Math.abs(ty - midY) < 28;
    ctx.moveTo(rx, ty);
    ctx.lineTo(rx - (major ? 9 : 5), ty);
  }
  ctx.moveTo(rx - 11, midY - 4);
  ctx.lineTo(rx - 6, midY);
  ctx.lineTo(rx - 11, midY + 4);
  ctx.stroke();

  const altK = 0.2 + clamp(altBlend, 0, 1) * 19.8;
  ctx.textAlign = 'right';
  ctx.fillText(`${altK.toFixed(1)}K`, rx - 14, midY + 3);
  ctx.fillText(altBlend > 0.5 ? 'ANG20' : 'DECK', rx - 3, midY + railHalfH + 14);

  // Mode-specific authentic cockpit camera framing stamps
  if (isFlir) {
    const bLen = 22;
    const pad = 14;
    ctx.strokeStyle = `rgba(74, 255, 190, 0.38)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    // 4 corner TCS pod brackets
    ctx.moveTo(pad, pad + bLen); ctx.lineTo(pad, pad); ctx.lineTo(pad + bLen, pad);
    ctx.moveTo(W - pad - bLen, pad); ctx.lineTo(W - pad, pad); ctx.lineTo(W - pad, pad + bLen);
    ctx.moveTo(W - pad, H - pad - bLen); ctx.lineTo(W - pad, H - pad); ctx.lineTo(W - pad - bLen, H - pad);
    ctx.moveTo(pad + bLen, H - pad); ctx.lineTo(pad, H - pad); ctx.lineTo(pad, H - pad - bLen);
    ctx.stroke();

    ctx.fillStyle = 'rgba(110, 255, 205, 0.56)';
    ctx.textAlign = 'left';
    ctx.font = '800 9px Orbitron, monospace';
    ctx.fillText('AN/AAS-33 TCS • FLIR WHOT', Math.max(88, pad + 74), H - pad - 8);
  } else if (isVhs) {
    const padX = 92;
    const padY = H - 22;
    const recBlink = Math.sin(time * 5.2) > -0.2;
    ctx.fillStyle = recBlink ? 'rgba(244, 63, 94, 0.90)' : 'rgba(244, 63, 94, 0.30)';
    ctx.beginPath();
    ctx.arc(padX, padY - 3, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(248, 250, 252, 0.72)';
    ctx.textAlign = 'left';
    ctx.font = '800 10px Orbitron, monospace';
    const secs = Math.floor(Math.max(0, time));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    ctx.fillText(`REC  VF-142 GUN-CAM  OCT 1986  ${mm}:${ss}`, padX + 10, padY);
  }

  ctx.restore();
}
