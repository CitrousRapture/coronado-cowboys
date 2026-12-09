/**
 * Coronado Cowboys: Live Spinning Rotor & Turboprop Optical Blur Renderer
 *
 * Renders physically-inspired overhead spinning helicopter rotor disks (including
 * counter-rotating Kamov coaxial hubs and 8-blade Mi-26 giants) and forward-swept
 * turboprop motion-blur arcs (including twin stacked contra-rotating Tu-95 NK-12 props)
 * directly on top of clean blade-free master aircraft hulls.
 *
 * Designed to run inside drawBankedAircraftSprite's 2.5D bank transform so rotor
 * disks and prop arcs tilt, foreshorten, and catch live sun/moonlight specular sweeps
 * naturally in Arcade Mode, Night Ops, Pit Boss Visual Theater, and the Lighting Lab.
 */

export const AIRCRAFT_ROTOR_PROP_RIGS = Object.freeze({
  // --- HELICOPTERS (Clean mast hubs, live spinning overhead disks) ---
  seaking: Object.freeze({
    kind: 'helicopter',
    mainRotors: Object.freeze([
      Object.freeze({
        uv: [0.50, 0.36],
        radiusH: 0.52,
        blades: 5,
        rpm: 230,
        dir: 1,
        tipColor: '#facc15',
        tipBand: '#f97316',
        hubR: 0.044
      })
    ]),
    tailRotor: Object.freeze({ uv: [0.35, 0.94], radiusH: 0.085, rpm: 1180 })
  }),
  hind: Object.freeze({
    kind: 'helicopter',
    mainRotors: Object.freeze([
      Object.freeze({
        uv: [0.50, 0.42],
        radiusH: 0.49,
        blades: 5,
        rpm: 255,
        dir: -1,
        tipColor: '#facc15',
        tipBand: '#e2e8f0',
        hubR: 0.046
      })
    ]),
    tailRotor: Object.freeze({ uv: [0.40, 0.94], radiusH: 0.078, rpm: 1320 })
  }),
  ka50: Object.freeze({
    kind: 'helicopter',
    mainRotors: Object.freeze([
      // Lower coaxial 3-blade rotor (clockwise)
      Object.freeze({
        uv: [0.50, 0.42],
        radiusH: 0.46,
        blades: 3,
        rpm: 270,
        dir: 1,
        tipColor: '#ef4444',
        tipBand: '#facc15',
        hubR: 0.044,
        phaseOffset: 0.0
      }),
      // Upper coaxial 3-blade rotor (counter-clockwise)
      Object.freeze({
        uv: [0.50, 0.42],
        radiusH: 0.435,
        blades: 3,
        rpm: 270,
        dir: -1,
        tipColor: '#facc15',
        tipBand: '#f8fafc',
        hubR: 0.032,
        phaseOffset: 1.047,
        isUpperCoaxial: true
      })
    ]),
    tailRotor: null
  }),
  halo: Object.freeze({
    kind: 'helicopter',
    mainRotors: Object.freeze([
      Object.freeze({
        uv: [0.50, 0.39],
        radiusH: 0.47,
        blades: 8,
        rpm: 185,
        dir: -1,
        tipColor: '#facc15',
        tipBand: '#f1f5f9',
        hubR: 0.042
      })
    ]),
    tailRotor: Object.freeze({ uv: [0.36, 0.94], radiusH: 0.072, rpm: 980 })
  }),

  // --- TURBOPROPS (Clean spinner cones, live forward-swept shimmering prop arcs) ---
  e2c: Object.freeze({
    kind: 'turboprop',
    rpm: 1120,
    props: Object.freeze([
      Object.freeze({ uv: [0.332, 0.299], spanW: 0.165, contra: false, dir: 1, tipColor: '#f8fafc', stripeColor: '#ef4444' }),
      Object.freeze({ uv: [0.664, 0.299], spanW: 0.165, contra: false, dir: -1, tipColor: '#f8fafc', stripeColor: '#ef4444' })
    ])
  }),
  ac130: Object.freeze({
    kind: 'turboprop',
    rpm: 1020,
    props: Object.freeze([
      Object.freeze({ uv: [0.203, 0.294], spanW: 0.118, contra: false, dir: 1, tipColor: '#facc15', stripeColor: '#e2e8f0' }),
      Object.freeze({ uv: [0.351, 0.286], spanW: 0.118, contra: false, dir: 1, tipColor: '#facc15', stripeColor: '#e2e8f0' }),
      Object.freeze({ uv: [0.639, 0.286], spanW: 0.118, contra: false, dir: 1, tipColor: '#facc15', stripeColor: '#e2e8f0' }),
      Object.freeze({ uv: [0.785, 0.294], spanW: 0.118, contra: false, dir: 1, tipColor: '#facc15', stripeColor: '#e2e8f0' })
    ])
  }),
  bear: Object.freeze({
    kind: 'turboprop',
    rpm: 860,
    props: Object.freeze([
      Object.freeze({ uv: [0.225, 0.287], spanW: 0.110, contra: true, dir: 1, tipColor: '#f8fafc', stripeColor: '#fbbf24' }),
      Object.freeze({ uv: [0.355, 0.218], spanW: 0.112, contra: true, dir: -1, tipColor: '#f8fafc', stripeColor: '#fbbf24' }),
      Object.freeze({ uv: [0.642, 0.218], spanW: 0.112, contra: true, dir: 1, tipColor: '#f8fafc', stripeColor: '#fbbf24' }),
      Object.freeze({ uv: [0.772, 0.287], spanW: 0.110, contra: true, dir: -1, tipColor: '#f8fafc', stripeColor: '#fbbf24' })
    ])
  })
});

export function resolveRotorPropRig(spriteKey) {
  if (!spriteKey) return null;
  if (AIRCRAFT_ROTOR_PROP_RIGS[spriteKey]) return AIRCRAFT_ROTOR_PROP_RIGS[spriteKey];
  const clean = String(spriteKey).replace(/Night$/, '');
  return AIRCRAFT_ROTOR_PROP_RIGS[clean] || null;
}

function drawMainRotorDisk(ctx, cx, cy, R, rotor, opts) {
  const {
    time = 0,
    heading = 0,
    isNightOps = false,
    rpmScale = 1.0,
    lightning = 0
  } = opts;

  const spinFrac = Math.max(0, Math.min(1.4, rpmScale));
  const blades = rotor.blades || 5;
  const dir = rotor.dir || 1;
  // Smooth cinematic visual spin angular velocity (avoids harsh 60Hz aliasing while reading ultra-fast)
  const omega = (rotor.rpm / 60) * Math.PI * 2 * 0.28 * spinFrac;
  const baseAngle = time * omega * dir + (rotor.phaseOffset || 0);
  const hubR = Math.max(2.0, R * (rotor.hubR || 0.044) / Math.max(0.25, rotor.radiusH || 0.48));

  ctx.save();
  ctx.translate(cx, cy);

  // 1. Subtle translucent swept rotor blur disk body (keeps fuselage & Red Stars readable underneath)
  const blurStrength = Math.min(1, Math.max(0, (spinFrac - 0.15) / 0.65));
  if (blurStrength > 0.02) {
    const diskGrad = ctx.createRadialGradient(0, 0, hubR * 0.8, 0, 0, R);
    const outerA = (rotor.isUpperCoaxial ? 0.14 : 0.22) * blurStrength * (isNightOps ? 0.85 : 1.0);
    const midA = outerA * 0.65;
    if (isNightOps) {
      diskGrad.addColorStop(0.0, 'rgba(15, 23, 42, 0.04)');
      diskGrad.addColorStop(0.55, `rgba(15, 28, 52, ${midA.toFixed(3)})`);
      diskGrad.addColorStop(0.92, `rgba(30, 52, 86, ${outerA.toFixed(3)})`);
      diskGrad.addColorStop(1.0, 'rgba(148, 197, 255, 0.0)');
    } else {
      diskGrad.addColorStop(0.0, 'rgba(15, 23, 42, 0.03)');
      diskGrad.addColorStop(0.55, `rgba(15, 23, 42, ${midA.toFixed(3)})`);
      diskGrad.addColorStop(0.92, `rgba(30, 41, 59, ${outerA.toFixed(3)})`);
      diskGrad.addColorStop(1.0, 'rgba(226, 232, 240, 0.0)');
    }
    ctx.fillStyle = diskGrad;
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Directional sun/moonlight specular glint cones sweeping across the spinning rotor plane
  const sunLocal = -0.78 - heading;
  const specAlpha = ((isNightOps ? 0.14 : 0.19) + lightning * 0.22) * blurStrength;
  if (specAlpha > 0.01 && !rotor.isUpperCoaxial) {
    const specCol = isNightOps ? '186, 224, 255' : '255, 248, 224';
    for (let s = 0; s < 2; s++) {
      const sa = sunLocal + s * Math.PI;
      const spread = 0.42;
      const sg = ctx.createRadialGradient(0, 0, hubR, 0, 0, R);
      sg.addColorStop(0.0, `rgba(${specCol}, 0.0)`);
      sg.addColorStop(0.45, `rgba(${specCol}, ${(specAlpha * 0.85).toFixed(3)})`);
      sg.addColorStop(0.92, `rgba(${specCol}, ${(specAlpha * 0.45).toFixed(3)})`);
      sg.addColorStop(1.0, `rgba(${specCol}, 0.0)`);
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, sa - spread, sa + spread);
      ctx.closePath();
      ctx.fill();
    }
  }

  // 3. Individual spinning blades with velocity-adaptive motion blur trails
  // At low RPM (<0.35), crisp narrow solid blades; at full flight RPM, feathered swept optical wedges
  const bladeSweep = 0.065 + blurStrength * (Math.PI / Math.max(3, blades)) * 0.52;
  const bladeCoreAlpha = isNightOps ? (0.48 - blurStrength * 0.20) : (0.62 - blurStrength * 0.26);
  const edgeHighlightAlpha = (isNightOps ? 0.24 : 0.34) + lightning * 0.25;

  for (let i = 0; i < blades; i++) {
    const a = baseAngle + (i * Math.PI * 2) / blades;
    const trailA = a - dir * bladeSweep;
    const startA = Math.min(a, trailA);
    const endA = Math.max(a, trailA);

    // Swept motion-blur blade shadow sector
    ctx.fillStyle = isNightOps
      ? `rgba(12, 22, 40, ${(bladeCoreAlpha * 0.82).toFixed(3)})`
      : `rgba(15, 23, 42, ${bladeCoreAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(Math.cos(startA) * hubR, Math.sin(startA) * hubR);
    ctx.arc(0, 0, R, startA, endA);
    ctx.arc(0, 0, hubR, endA, startA, true);
    ctx.closePath();
    ctx.fill();

    // Crisp sunlit/moonlit leading edge flash on each blade
    const lx = Math.cos(a);
    const ly = Math.sin(a);
    ctx.strokeStyle = isNightOps
      ? `rgba(186, 224, 255, ${edgeHighlightAlpha.toFixed(3)})`
      : `rgba(241, 245, 249, ${edgeHighlightAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.0, R * 0.024);
    ctx.beginPath();
    ctx.moveTo(lx * hubR, ly * hubR);
    ctx.lineTo(lx * R * 0.98, ly * R * 0.98);
    ctx.stroke();

    // Painted safety tip-stripe streak on outer 8% of blade
    ctx.strokeStyle = rotor.tipColor || '#facc15';
    ctx.globalAlpha = (isNightOps ? 0.34 : 0.56) * (0.65 + 0.35 * (1 - blurStrength));
    ctx.lineWidth = Math.max(1.2, R * 0.032);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.955, startA, endA);
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }

  // 4. Continuous faint high-RPM painted safety tip ring (iconic overhead heli optical ring)
  if (blurStrength > 0.25) {
    ctx.strokeStyle = rotor.tipBand || rotor.tipColor || '#facc15';
    ctx.globalAlpha = (isNightOps ? 0.16 : 0.24) * blurStrength;
    ctx.lineWidth = Math.max(1.0, R * 0.026);
    ctx.beginPath();
    ctx.arc(0, 0, R * 0.97, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = isNightOps ? '#bae6fd' : '#f8fafc';
    ctx.globalAlpha = (isNightOps ? 0.12 : 0.16) * blurStrength;
    ctx.lineWidth = Math.max(0.8, R * 0.015);
    ctx.beginPath();
    ctx.arc(0, 0, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }

  // 5. Crisp metallic hub cap ring seating the rotor visually to the mast
  ctx.fillStyle = isNightOps ? 'rgba(30, 48, 76, 0.85)' : 'rgba(51, 65, 85, 0.85)';
  ctx.beginPath();
  ctx.arc(0, 0, hubR * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = isNightOps ? 'rgba(186, 224, 255, 0.55)' : 'rgba(226, 232, 240, 0.65)';
  ctx.lineWidth = Math.max(0.8, hubR * 0.18);
  ctx.stroke();

  ctx.restore();
}

function drawTailRotorBlur(ctx, cx, cy, R, tailRotor, opts) {
  const { time = 0, isNightOps = false, rpmScale = 1.0 } = opts;
  const spinFrac = Math.max(0, Math.min(1.4, rpmScale));
  const flicker = 0.55 + 0.45 * Math.sin(time * (tailRotor.rpm || 1100) * 0.18 * Math.max(0.2, spinFrac));

  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = isNightOps
    ? `rgba(148, 197, 255, ${(0.34 * flicker).toFixed(3)})`
    : `rgba(226, 232, 240, ${(0.48 * flicker).toFixed(3)})`;
  ctx.lineWidth = Math.max(1.5, R * 0.22);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -R);
  ctx.lineTo(0, R);
  ctx.stroke();

  // Tiny safety tip ticks
  ctx.fillStyle = isNightOps ? 'rgba(250, 204, 21, 0.32)' : 'rgba(250, 204, 21, 0.65)';
  ctx.fillRect(-1.0, -R, 2.0, Math.max(1.5, R * 0.2));
  ctx.fillRect(-1.0, R - Math.max(1.5, R * 0.2), 2.0, Math.max(1.5, R * 0.2));
  ctx.restore();
}

function drawTurbopropArc(ctx, cx, cy, halfSpan, prop, opts, idx) {
  const {
    time = 0,
    isNightOps = false,
    rpmScale = 1.0,
    lightning = 0
  } = opts;

  const spinFrac = Math.max(0, Math.min(1.4, rpmScale));
  const dir = prop.dir || 1;
  const planes = prop.contra ? [-1.6, 1.8] : [0];
  const diskThick = Math.max(2.0, halfSpan * 0.22);

  for (let p = 0; p < planes.length; p++) {
    const py = cy + planes[p] * (halfSpan / 18);
    const phase = time * (26 + idx * 3.1) * (p === 1 ? -dir : dir) * Math.max(0.25, spinFrac) + idx * 1.37 + p * 2.1;
    const strobe = 0.58 + 0.42 * Math.sin(phase);
    const bladeSlide = Math.sin(phase * 0.72) * halfSpan * 0.72;

    ctx.save();
    ctx.translate(cx, py);

    // 1. Soft dark swept edge-on propeller blur bar
    const barGrad = ctx.createLinearGradient(-halfSpan, 0, halfSpan, 0);
    const darkA = (isNightOps ? 0.34 : 0.44) * Math.min(1, spinFrac + 0.2);
    barGrad.addColorStop(0.0, 'rgba(15, 23, 42, 0.0)');
    barGrad.addColorStop(0.14, `rgba(15, 23, 42, ${(darkA * 0.85).toFixed(3)})`);
    barGrad.addColorStop(0.50, `rgba(15, 23, 42, ${darkA.toFixed(3)})`);
    barGrad.addColorStop(0.86, `rgba(15, 23, 42, ${(darkA * 0.85).toFixed(3)})`);
    barGrad.addColorStop(1.0, 'rgba(15, 23, 42, 0.0)');
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, halfSpan, diskThick * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Shimmering sun/moon blade-pitch glint streak across the spinning disc
    const glintA = ((isNightOps ? 0.32 : 0.56) + lightning * 0.28) * strobe;
    const gCol = isNightOps ? '186, 224, 255' : '255, 252, 240';
    const glintGrad = ctx.createLinearGradient(-halfSpan, 0, halfSpan, 0);
    glintGrad.addColorStop(0.0, `rgba(${gCol}, 0.0)`);
    glintGrad.addColorStop(0.22, `rgba(${gCol}, ${(glintA * 0.65).toFixed(3)})`);
    glintGrad.addColorStop(0.50, `rgba(${gCol}, ${glintA.toFixed(3)})`);
    glintGrad.addColorStop(0.78, `rgba(${gCol}, ${(glintA * 0.65).toFixed(3)})`);
    glintGrad.addColorStop(1.0, `rgba(${gCol}, 0.0)`);
    ctx.strokeStyle = glintGrad;
    ctx.lineWidth = Math.max(1.2, diskThick * 0.42);
    ctx.beginPath();
    ctx.moveTo(-halfSpan * 0.96, 0);
    ctx.lineTo(halfSpan * 0.96, 0);
    ctx.stroke();

    // 3. Stroboscopic individual blade flash accent sliding across the disc
    ctx.strokeStyle = isNightOps ? 'rgba(224, 242, 254, 0.55)' : 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = Math.max(1.0, diskThick * 0.30);
    ctx.beginPath();
    ctx.moveTo(bladeSlide - halfSpan * 0.18, -diskThick * 0.16);
    ctx.lineTo(bladeSlide + halfSpan * 0.18, diskThick * 0.16);
    ctx.stroke();

    // 4. Painted tip-stripe safety accents at both outer edges of the spinning prop arc
    const tipA = (isNightOps ? 0.38 : 0.68) * (0.72 + 0.28 * strobe);
    ctx.strokeStyle = prop.stripeColor || prop.tipColor || '#facc15';
    ctx.globalAlpha = tipA;
    ctx.lineWidth = Math.max(1.4, diskThick * 0.50);
    ctx.beginPath();
    ctx.moveTo(-halfSpan, 0);
    ctx.lineTo(-halfSpan * 0.84, 0);
    ctx.moveTo(halfSpan * 0.84, 0);
    ctx.lineTo(halfSpan, 0);
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    ctx.restore();
  }
}

/**
 * Draws live spinning rotors or turboprop optical blur disks for any aircraft
 * registered in AIRCRAFT_ROTOR_PROP_RIGS. Assumes origin (0, 0) is sprite center
 * with sprite bounds [-w/2, +w/2] x [-h/2, +h/2] and nose pointing UP (-Y).
 */
export function drawAircraftRotorsAndProps(ctx, spriteKey, w, h, opts = {}) {
  if (!ctx || !spriteKey || w <= 0 || h <= 0) return false;
  const rig = resolveRotorPropRig(spriteKey);
  if (!rig) return false;

  if (rig.kind === 'helicopter') {
    if (rig.tailRotor) {
      const tx = (rig.tailRotor.uv[0] - 0.5) * w;
      const ty = (rig.tailRotor.uv[1] - 0.5) * h;
      const tR = h * (rig.tailRotor.radiusH || 0.075);
      drawTailRotorBlur(ctx, tx, ty, tR, rig.tailRotor, opts);
    }
    if (Array.isArray(rig.mainRotors)) {
      for (let i = 0; i < rig.mainRotors.length; i++) {
        const mr = rig.mainRotors[i];
        const rx = (mr.uv[0] - 0.5) * w;
        const ry = (mr.uv[1] - 0.5) * h;
        const R = h * (mr.radiusH || 0.48);
        drawMainRotorDisk(ctx, rx, ry, R, mr, opts);
      }
    }
    return true;
  }

  if (rig.kind === 'turboprop' && Array.isArray(rig.props)) {
    for (let i = 0; i < rig.props.length; i++) {
      const pr = rig.props[i];
      const px = (pr.uv[0] - 0.5) * w;
      const py = (pr.uv[1] - 0.5) * h;
      const halfSpan = w * (pr.spanW || 0.12) * 0.5;
      drawTurbopropArc(ctx, px, py, halfSpan, pr, opts, i);
    }
    return true;
  }

  return false;
}
