/**
 * Modular World-Space Hanging Afterburner & Prop-Wash Turbulence Trail System.
 *
 * Node-safe geometry/physics engine + PixiJS v8 GLSL300 WebGL2 ribbon shader supporting
 * four extensible aircraft propulsion archetypes:
 *   0 = afterburner (Supersonic Mach-diamond plasma ribbon, additive blend)
 *   1 = propwash    (Turboprop helical corkscrew air-turbulence wake, translucent normal blend)
 *   2 = subsonic    (Turbojet/high-bypass warm exhaust rolling into turbulent smoky air wake)
 *   3 = gravitic    (Area 51 S-4 Element-115 harmonic quantum distortion wake)
 *
 * Also acts as the single source of truth for per-aircraft calibrated exhaust nozzle coordinates
 * shared by Canvas 2D (worldRenderer.js) and WebGL2 (PixiWeaponRenderer.js).
 */

export const TRAIL_MODES = Object.freeze({
  afterburner: 0,
  propwash: 1,
  subsonic: 2,
  gravitic: 3
});

export const TRAIL_LIMITS = Object.freeze({
  maxRibbons: 4,
  maxPointsPerRibbon: 44
});

/**
 * Data-driven trail profiles keyed by aircraft.js `trailProfile` (plus overrides).
 * Colors are normalized RGB [0..1] + alpha weight [0..1].
 */
export const TRAIL_PROFILES = Object.freeze({
  tomcat_mach: Object.freeze({
    id: 'tomcat_mach',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.32,
    sampleStepPx: 7.5,
    baseWidth: 7.2,
    endWidth: 21.0,
    shockFreq: 0.24,
    turbScale: 0.055,
    helixSpeed: 10.0,
    opacity: 0.90,
    dissolvePower: 1.55,
    cruiseIntensity: 0,
    coreCol: [0.99, 0.96, 0.80, 1.00], // White-gold Mach core
    midCol:  [0.22, 0.76, 0.99, 0.95], // Electric Tomcat cyan-blue
    tailCol: [0.96, 0.52, 0.18, 0.55]  // Warm fading aftershock ember mist
  }),
  hornet_mach: Object.freeze({
    id: 'hornet_mach',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.22,
    sampleStepPx: 7.5,
    baseWidth: 6.4,
    endWidth: 18.5,
    shockFreq: 0.26,
    turbScale: 0.058,
    helixSpeed: 10.5,
    opacity: 0.88,
    dissolvePower: 1.6,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.95, 0.72, 1.00],
    midCol:  [0.24, 0.78, 0.98, 0.94],
    tailCol: [0.98, 0.62, 0.22, 0.52]
  }),
  lightning_mach: Object.freeze({
    id: 'lightning_mach',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.35,
    sampleStepPx: 7.5,
    baseWidth: 10.0,
    endWidth: 26.0,
    shockFreq: 0.22,
    turbScale: 0.052,
    helixSpeed: 11.0,
    opacity: 0.92,
    dissolvePower: 1.5,
    cruiseIntensity: 0,
    coreCol: [0.92, 0.99, 1.00, 1.00],
    midCol:  [0.18, 0.82, 0.96, 0.96],
    tailCol: [0.58, 0.34, 0.96, 0.56]
  }),
  raptor_plasma: Object.freeze({
    id: 'raptor_plasma',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.38,
    sampleStepPx: 7.5,
    baseWidth: 7.2,
    endWidth: 21.5,
    shockFreq: 0.27,
    turbScale: 0.056,
    helixSpeed: 12.0,
    opacity: 0.92,
    dissolvePower: 1.5,
    cruiseIntensity: 0,
    coreCol: [0.99, 0.92, 1.00, 1.00],
    midCol:  [0.88, 0.44, 0.98, 0.95],
    tailCol: [0.22, 0.74, 0.98, 0.58]
  }),
  blackbird_ramjet: Object.freeze({
    id: 'blackbird_ramjet',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.60,
    sampleStepPx: 8.0,
    baseWidth: 8.6,
    endWidth: 24.5,
    shockFreq: 0.29,
    turbScale: 0.048,
    helixSpeed: 13.0,
    opacity: 0.94,
    dissolvePower: 1.45,
    cruiseIntensity: 0,
    coreCol: [0.94, 0.98, 1.00, 1.00],
    midCol:  [0.08, 0.66, 0.96, 0.96],
    tailCol: [0.46, 0.56, 0.98, 0.58]
  }),
  x29_drift: Object.freeze({
    id: 'x29_drift',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.30,
    sampleStepPx: 7.0,
    baseWidth: 9.2,
    endWidth: 23.0,
    shockFreq: 0.25,
    turbScale: 0.062,
    helixSpeed: 12.5,
    opacity: 0.92,
    dissolvePower: 1.5,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.94, 0.86, 1.00],
    midCol:  [0.98, 0.42, 0.54, 0.94],
    tailCol: [0.24, 0.74, 0.98, 0.55]
  }),
  // Turboprop Helical Corkscrew Air Turbulence (NON-glowing translucent slipstream vortices)
  turboprop_vortex: Object.freeze({
    id: 'turboprop_vortex',
    kind: 'propwash',
    mode: TRAIL_MODES.propwash,
    blend: 'normal',
    maxAge: 1.50,
    sampleStepPx: 6.5,
    baseWidth: 9.6,
    endWidth: 32.0,
    shockFreq: 0.095,
    turbScale: 0.070,
    helixSpeed: 9.2,
    opacity: 0.64,
    dissolvePower: 1.30,
    cruiseIntensity: 0.36, // Subtle prop-tip air vortices even during high-G cruise turns
    coreCol: [0.92, 0.96, 1.00, 0.94], // Crisp condensation vortex filament highlight
    midCol:  [0.68, 0.78, 0.88, 0.56], // Swirling turbulent air-shear mist
    tailCol: [0.36, 0.43, 0.52, 0.38]  // Soft shadowed air eddy / faint exhaust tint
  }),
  gunship_propwash: Object.freeze({
    id: 'gunship_propwash',
    kind: 'propwash',
    mode: TRAIL_MODES.propwash,
    blend: 'normal',
    maxAge: 1.60,
    sampleStepPx: 7.0,
    baseWidth: 8.4,
    endWidth: 28.0,
    shockFreq: 0.088,
    turbScale: 0.066,
    helixSpeed: 8.4,
    opacity: 0.58,
    dissolvePower: 1.30,
    cruiseIntensity: 0.32,
    coreCol: [0.90, 0.95, 0.99, 0.90],
    midCol:  [0.64, 0.72, 0.80, 0.54],
    tailCol: [0.32, 0.36, 0.42, 0.40]  // Subtle heavy C-130 JP-5 turbine soot edge
  }),
  // Subsonic Turbojets & High-Bypass Turbofans (Warm nozzle heat rolling into smoky air-shear turbulence)
  intruder_wash: Object.freeze({
    id: 'intruder_wash',
    kind: 'subsonic',
    mode: TRAIL_MODES.subsonic,
    blend: 'normal',
    maxAge: 1.35,
    sampleStepPx: 7.0,
    baseWidth: 7.0,
    endWidth: 23.0,
    shockFreq: 0.14,
    turbScale: 0.068,
    helixSpeed: 7.2,
    opacity: 0.62,
    dissolvePower: 1.4,
    cruiseIntensity: 0.14,
    coreCol: [0.99, 0.66, 0.24, 0.92], // Warm J52 exhaust heat near tailpipe
    midCol:  [0.66, 0.62, 0.58, 0.56], // Turbulent kerosene exhaust haze
    tailCol: [0.28, 0.32, 0.38, 0.42]  // Dark smoky dispersion tail
  }),
  prowler_ew: Object.freeze({
    id: 'prowler_ew',
    kind: 'subsonic',
    mode: TRAIL_MODES.subsonic,
    blend: 'normal',
    maxAge: 1.38,
    sampleStepPx: 7.0,
    baseWidth: 7.0,
    endWidth: 23.5,
    shockFreq: 0.16,
    turbScale: 0.072,
    helixSpeed: 8.0,
    opacity: 0.60,
    dissolvePower: 1.4,
    cruiseIntensity: 0.14,
    coreCol: [0.96, 0.64, 0.30, 0.88],
    midCol:  [0.64, 0.54, 0.88, 0.58], // Faint ALQ-99 ionized violet EW shimmer
    tailCol: [0.30, 0.34, 0.46, 0.40]
  }),
  viking_bypass: Object.freeze({
    id: 'viking_bypass',
    kind: 'subsonic',
    mode: TRAIL_MODES.subsonic,
    blend: 'normal',
    maxAge: 1.38,
    sampleStepPx: 7.0,
    baseWidth: 7.5,
    endWidth: 24.0,
    shockFreq: 0.12,
    turbScale: 0.064,
    helixSpeed: 7.8,
    opacity: 0.54,
    dissolvePower: 1.4,
    cruiseIntensity: 0.20,
    coreCol: [0.95, 0.78, 0.48, 0.82],
    midCol:  [0.78, 0.86, 0.94, 0.54], // Cool high-bypass turbofan condensation wash
    tailCol: [0.42, 0.50, 0.60, 0.38]
  }),
  // Area 51 S-4 Element-115 Gravitic Wake
  element115_wake: Object.freeze({
    id: 'element115_wake',
    kind: 'gravitic',
    mode: TRAIL_MODES.gravitic,
    blend: 'add',
    maxAge: 1.45,
    sampleStepPx: 7.5,
    baseWidth: 13.0,
    endWidth: 32.0,
    shockFreq: 0.16,
    turbScale: 0.048,
    helixSpeed: 9.5,
    opacity: 0.84,
    dissolvePower: 1.45,
    cruiseIntensity: 0.24,
    coreCol: [0.68, 1.00, 0.86, 0.96],
    midCol:  [0.20, 0.84, 0.62, 0.90],
    tailCol: [0.68, 0.34, 0.98, 0.56]
  }),
  // Relic & Super State Overrides (extensible hooks!)
  super_gold: Object.freeze({
    id: 'super_gold',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.50,
    sampleStepPx: 7.5,
    baseWidth: 9.2,
    endWidth: 26.0,
    shockFreq: 0.26,
    turbScale: 0.058,
    helixSpeed: 12.0,
    opacity: 0.96,
    dissolvePower: 1.45,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.99, 0.90, 1.00],
    midCol:  [0.99, 0.78, 0.18, 0.96],
    tailCol: [0.96, 0.38, 0.12, 0.60]
  }),
  napalm_fire: Object.freeze({
    id: 'napalm_fire',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 1.55,
    sampleStepPx: 7.5,
    baseWidth: 9.5,
    endWidth: 27.0,
    shockFreq: 0.19,
    turbScale: 0.072,
    helixSpeed: 9.0,
    opacity: 0.94,
    dissolvePower: 1.40,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.94, 0.66, 1.00],
    midCol:  [0.99, 0.44, 0.10, 0.95],
    tailCol: [0.76, 0.14, 0.08, 0.58]
  })
});

/**
 * Resolves the active trail style profile for a given aircraft config and flight modifiers.
 */
export function getTrailProfile(acCfg, { isSuper = false, hasNapalmWake = false } = {}) {
  const id = acCfg && acCfg.trailProfile ? acCfg.trailProfile : null;
  const base = (id && TRAIL_PROFILES[id])
    ? TRAIL_PROFILES[id]
    : (acCfg && acCfg.exhaustKind === 'propwash'
      ? TRAIL_PROFILES.turboprop_vortex
      : (acCfg && acCfg.exhaustKind === 'subsonic'
        ? TRAIL_PROFILES.intruder_wash
        : (acCfg && acCfg.exhaustKind === 'gravitic'
          ? TRAIL_PROFILES.element115_wake
          : TRAIL_PROFILES.tomcat_mach)));

  if (hasNapalmWake && base.kind !== 'gravitic') {
    return TRAIL_PROFILES.napalm_fire;
  }
  if (isSuper && base.kind === 'afterburner') {
    return TRAIL_PROFILES.super_gold;
  }
  return base;
}

/**
 * Single source of truth for per-aircraft calibrated local nozzle coordinates.
 * Returns:
 *   - exhausts: lateral X offsets in local sprite coords (port negative, starboard positive)
 *   - exhaustY: longitudinal Y offset aft of sprite center (+Y is aft toward tail)
 *   - trailAnchors: lateral X offsets for hanging ribbons (includes [0] for S-4 gravitic wake)
 *   - exhaustKind: 'afterburner' | 'subsonic' | 'propwash' | 'gravitic'
 */
export function resolveAircraftNozzles(acCfg, wingSweep = 0) {
  const ac = acCfg || {};
  const useSwept = Boolean(ac.hasSwingWings && (Number(wingSweep) || 0) > 0.55);
  const exhausts = (useSwept && Array.isArray(ac.exhaustsSwept))
    ? ac.exhaustsSwept
    : (Array.isArray(ac.exhausts) ? ac.exhausts : [-6.5, 6.5]);
  const exhaustY = (useSwept && Number.isFinite(ac.exhaustYSwept))
    ? ac.exhaustYSwept
    : (Number.isFinite(ac.exhaustY) ? ac.exhaustY : 31);
  const exhaustKind = ac.exhaustKind
    || (ac.id === 's4' ? 'gravitic' : (ac.hasAfterburner === false ? 'subsonic' : 'afterburner'));
  const trailAnchors = exhausts.length > 0 ? exhausts : (exhaustKind === 'gravitic' ? [0] : []);
  return { exhausts, exhaustY, trailAnchors, exhaustKind };
}

/**
 * Projects local nozzle coordinates into exact world space matching drawF14Tomcat().
 */
export function computeWorldNozzlePositions(p, acCfg, sc = 1, bankScaleX = 1, wingSweep = 0) {
  const { exhausts, exhaustY, trailAnchors, exhaustKind } = resolveAircraftNozzles(acCfg, wingSweep);
  const cos = Math.cos(p.heading || 0);
  const sin = Math.sin(p.heading || 0);
  const latScale = sc * (Number.isFinite(bankScaleX) ? bankScaleX : 1);
  const aftDist = exhaustY * sc;
  const baseX = p.x - cos * aftDist;
  const baseY = p.y - sin * aftDist;

  const projectList = (list) => list.map((sx) => ({
    sx,
    x: baseX - sin * (sx * latScale),
    y: baseY + cos * (sx * latScale)
  }));

  return {
    exhaustKind,
    exhaustY,
    aftCenterX: baseX,
    aftCenterY: baseY,
    nozzles: projectList(exhausts),
    trailAnchors: projectList(trailAnchors)
  };
}

/**
 * Allocates zero-GC world-space ribbon state for up to 4 engine trails.
 */
export function createAfterburnerTrailState() {
  const ribbons = [];
  for (let r = 0; r < TRAIL_LIMITS.maxRibbons; r++) {
    const pts = [];
    for (let i = 0; i < TRAIL_LIMITS.maxPointsPerRibbon; i++) {
      pts.push({
        x: 0,
        y: 0,
        nx: 0,
        ny: 1,
        age: 0,
        maxAge: 1.2,
        intensity: 0,
        arcLen: 0,
        widthScale: 1,
        breakAfter: false
      });
    }
    ribbons.push({
      pts,
      count: 0,
      emitting: false,
      totalArc: 0
    });
  }
  return {
    ribbons,
    lastAircraftId: null,
    lastProfileId: null,
    lastPlane: null,
    activeProfile: TRAIL_PROFILES.tomcat_mach
  };
}

export function resetAfterburnerTrails(trailState) {
  if (!trailState || !trailState.ribbons) return;
  for (const r of trailState.ribbons) {
    r.count = 0;
    r.emitting = false;
    r.totalArc = 0;
  }
}

function updateSegmentNormals(ribbon) {
  const { pts, count } = ribbon;
  for (let i = 0; i < count; i++) {
    const cur = pts[i];
    let dx = 0;
    let dy = 0;
    const hasPrev = i > 0 && !pts[i - 1].breakAfter;
    const hasNext = i + 1 < count && !cur.breakAfter;
    if (hasPrev && hasNext) {
      dx = pts[i + 1].x - pts[i - 1].x;
      dy = pts[i + 1].y - pts[i - 1].y;
    } else if (hasNext) {
      dx = pts[i + 1].x - cur.x;
      dy = pts[i + 1].y - cur.y;
    } else if (hasPrev) {
      dx = cur.x - pts[i - 1].x;
      dy = cur.y - pts[i - 1].y;
    }
    const len = Math.hypot(dx, dy);
    if (len > 0.001) {
      cur.nx = -dy / len;
      cur.ny = dx / len;
    }
  }
}

/**
 * Steps all hanging world-space engine trail ribbons forward by dt.
 * Handles stamping new points at nozzles, theater wind drift, age decay, and clean stroke breaks.
 */
export function stepAfterburnerTrails(trailState, {
  dt = 0.016,
  player,
  aircraftCfg,
  playerScale = 1,
  bankScaleX = 1,
  gNorm = 0,
  wind = null,
  hasNapalmWake = false,
  active = true
} = {}) {
  if (!trailState || !trailState.ribbons) return null;
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));

  if (!active || !player) {
    resetAfterburnerTrails(trailState);
    return trailState.activeProfile;
  }

  const acId = (aircraftCfg && aircraftCfg.id) || 'f14';
  const isSuper = Boolean(player.superActive);
  const isBurner = Boolean(player.abActive) || isSuper;
  const profile = getTrailProfile(aircraftCfg, { isSuper, hasNapalmWake });

  // Reset cleanly on aircraft change or large teleport (respawn / corridor teleport)
  if (trailState.lastAircraftId !== acId) {
    resetAfterburnerTrails(trailState);
    trailState.lastAircraftId = acId;
  }
  trailState.activeProfile = profile;
  trailState.lastProfileId = profile.id;

  const worldNozzles = computeWorldNozzlePositions(
    player,
    aircraftCfg,
    playerScale,
    bankScaleX,
    player.wingSweep || 0
  );
  const anchors = worldNozzles.trailAnchors;

  // Determine emission intensity:
  // - Supersonic afterburners emit when abActive or superActive.
  // - Prop-wash / subsonic / gravitic aircraft emit subtly on cruise/hard-G and ramp to 1.0 on Overboost/Super.
  let emitIntensity = 0;
  if (isBurner) {
    emitIntensity = isSuper ? 1.0 : 0.92;
  } else if (profile.cruiseIntensity > 0) {
    const bankLift = Math.max(0, Math.min(1, Number(gNorm) || 0)) * 0.32;
    emitIntensity = Math.min(0.65, profile.cruiseIntensity + bankLift);
  }
  const shouldEmit = emitIntensity > 0.02;

  // Subtle theater wind drift makes hanging trails float naturally in the air
  const driftX = (wind && Number.isFinite(wind.vx) ? wind.vx * 0.26 : 0) * safeDt;
  const driftY = (wind && Number.isFinite(wind.vy) ? wind.vy * 0.26 : 0) * safeDt;
  const heading = player.heading || 0;
  const perpX = -Math.sin(heading);
  const perpY = Math.cos(heading);
  const maxPts = TRAIL_LIMITS.maxPointsPerRibbon;

  for (let rIdx = 0; rIdx < TRAIL_LIMITS.maxRibbons; rIdx++) {
    const ribbon = trailState.ribbons[rIdx];
    const pts = ribbon.pts;

    // 1. Age and wind-drift all existing points; prune expired tail points
    let writeIdx = 0;
    for (let i = 0; i < ribbon.count; i++) {
      const pt = pts[i];
      pt.age += safeDt;
      if (pt.age >= pt.maxAge) continue;
      // Older points drift slightly more with the ambient wind
      const ageRatio = pt.age / Math.max(0.05, pt.maxAge);
      pt.x += driftX * (0.35 + ageRatio * 0.85);
      pt.y += driftY * (0.35 + ageRatio * 0.85);
      if (writeIdx !== i) {
        const dst = pts[writeIdx];
        dst.x = pt.x;
        dst.y = pt.y;
        dst.nx = pt.nx;
        dst.ny = pt.ny;
        dst.age = pt.age;
        dst.maxAge = pt.maxAge;
        dst.intensity = pt.intensity;
        dst.arcLen = pt.arcLen;
        dst.widthScale = pt.widthScale;
        dst.breakAfter = pt.breakAfter;
      }
      writeIdx++;
    }
    ribbon.count = writeIdx;

    const anchor = anchors[rIdx];
    if (!anchor || !shouldEmit) {
      if (ribbon.emitting && ribbon.count > 0) {
        pts[ribbon.count - 1].breakAfter = true;
      }
      ribbon.emitting = false;
      updateSegmentNormals(ribbon);
      continue;
    }

    const ax = anchor.x;
    const ay = anchor.y;
    const prevWasEmitting = ribbon.emitting;
    const lastPt = ribbon.count > 0 ? pts[ribbon.count - 1] : null;
    const distFromLast = lastPt ? Math.hypot(ax - lastPt.x, ay - lastPt.y) : 0;

    // If teleported far away (> 220px in one frame), cleanly break stroke
    const teleportBreak = Boolean(prevWasEmitting && lastPt && distFromLast > 220);
    if (teleportBreak && lastPt) {
      lastPt.breakAfter = true;
    }

    const pushPoint = (x, y, arcLen, breakPrev) => {
      if (breakPrev && ribbon.count > 0) {
        pts[ribbon.count - 1].breakAfter = true;
      }
      if (ribbon.count >= maxPts) {
        // Shift ring left by 1 (maxPts=44, negligible cost, keeps array contiguous)
        for (let i = 0; i < maxPts - 1; i++) {
          const d = pts[i];
          const s = pts[i + 1];
          d.x = s.x; d.y = s.y; d.nx = s.nx; d.ny = s.ny;
          d.age = s.age; d.maxAge = s.maxAge; d.intensity = s.intensity;
          d.arcLen = s.arcLen; d.widthScale = s.widthScale; d.breakAfter = s.breakAfter;
        }
        ribbon.count = maxPts - 1;
      }
      const dst = pts[ribbon.count++];
      dst.x = x;
      dst.y = y;
      dst.nx = perpX;
      dst.ny = perpY;
      dst.age = 0;
      dst.maxAge = profile.maxAge;
      dst.intensity = emitIntensity;
      dst.arcLen = arcLen;
      dst.widthScale = playerScale;
      dst.breakAfter = false;
    };

    if (!prevWasEmitting || teleportBreak || ribbon.count === 0) {
      // Starting a fresh stroke: push an initial anchor + moving head point
      pushPoint(ax, ay, ribbon.totalArc, ribbon.count > 0);
      ribbon.emitting = true;
    } else if (distFromLast >= profile.sampleStepPx) {
      ribbon.totalArc += distFromLast;
      pushPoint(ax, ay, ribbon.totalArc, false);
    } else if (lastPt) {
      // Keep the head vertex glued smoothly to the moving nozzle tip every frame
      ribbon.totalArc += distFromLast;
      lastPt.x = ax;
      lastPt.y = ay;
      lastPt.age = 0;
      lastPt.maxAge = profile.maxAge;
      lastPt.intensity = emitIntensity;
      lastPt.arcLen = ribbon.totalArc;
      lastPt.widthScale = playerScale;
    }

    updateSegmentNormals(ribbon);
  }

  return profile;
}

/**
 * Writes all active world-space ribbon segments into pre-allocated typed geometry buffers.
 * Returns `{ quadCount, vertexCount, indexCount }`.
 */
export function writeTrailsToBuffers(trailState, profile, positions, uvs, metas, indices) {
  if (!trailState || !trailState.ribbons || !profile) {
    return { quadCount: 0, vertexCount: 0, indexCount: 0 };
  }

  let vCursor = 0;
  let iCursor = 0;
  let quadCount = 0;
  const maxQuads = Math.floor(indices.length / 6);

  for (let rIdx = 0; rIdx < trailState.ribbons.length; rIdx++) {
    const ribbon = trailState.ribbons[rIdx];
    const pts = ribbon.pts;
    const count = ribbon.count;
    if (count < 2) continue;

    for (let i = 0; i < count - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (a.breakAfter) continue;
      if (quadCount >= maxQuads) break;

      const uA = Math.max(0, Math.min(1, a.age / Math.max(0.05, a.maxAge)));
      const uB = Math.max(0, Math.min(1, b.age / Math.max(0.05, b.maxAge)));

      // Smoothly feather severed front/tail caps so releasing throttle leaves a tapering wispy spear
      const isTailCapA = (i === 0 || pts[i - 1].breakAfter);
      const isFrontCapB = (b.breakAfter || (i + 1 === count - 1 && !ribbon.emitting));
      const capIntA = isTailCapA ? 0.12 : 1.0;
      const capIntB = isFrontCapB ? 0.06 : 1.0;
      const capWidA = isTailCapA ? 0.72 : 1.0;
      const capWidB = isFrontCapB ? 0.42 : 1.0;

      // Width expands gently as the hot exhaust / prop-wash hangs and disperses in air
      const halfWA = 0.5 * (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(uA, 0.72)) * a.widthScale * capWidA;
      const halfWB = 0.5 * (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(uB, 0.72)) * b.widthScale * capWidB;

      const baseV = vCursor;
      const pOff = baseV * 2;

      // 4 vertices for this quad: (aLeft, aRight, bLeft, bRight)
      positions[pOff + 0] = a.x - a.nx * halfWA;
      positions[pOff + 1] = a.y - a.ny * halfWA;
      positions[pOff + 2] = a.x + a.nx * halfWA;
      positions[pOff + 3] = a.y + a.ny * halfWA;
      positions[pOff + 4] = b.x - b.nx * halfWB;
      positions[pOff + 5] = b.y - b.ny * halfWB;
      positions[pOff + 6] = b.x + b.nx * halfWB;
      positions[pOff + 7] = b.y + b.ny * halfWB;

      uvs[pOff + 0] = uA; uvs[pOff + 1] = 0.0;
      uvs[pOff + 2] = uA; uvs[pOff + 3] = 1.0;
      uvs[pOff + 4] = uB; uvs[pOff + 5] = 0.0;
      uvs[pOff + 6] = uB; uvs[pOff + 7] = 1.0;

      const intA = a.intensity * capIntA;
      const intB = b.intensity * capIntB;
      metas[pOff + 0] = intA; metas[pOff + 1] = a.arcLen;
      metas[pOff + 2] = intA; metas[pOff + 3] = a.arcLen;
      metas[pOff + 4] = intB; metas[pOff + 5] = b.arcLen;
      metas[pOff + 6] = intB; metas[pOff + 7] = b.arcLen;

      indices[iCursor + 0] = baseV + 0;
      indices[iCursor + 1] = baseV + 1;
      indices[iCursor + 2] = baseV + 2;
      indices[iCursor + 3] = baseV + 2;
      indices[iCursor + 4] = baseV + 1;
      indices[iCursor + 5] = baseV + 3;

      vCursor += 4;
      iCursor += 6;
      quadCount++;
    }
  }

  // Zero-area degenerate trailing indices so fixed-size index buffer draws only active quads
  for (let i = iCursor; i < indices.length; i++) {
    indices[i] = 0;
  }

  return { quadCount, vertexCount: vCursor, indexCount: iCursor };
}

/**
 * PixiJS v8 GLSL300 World-Space Ribbon Vertex Shader.
 */
export const AFTERBURNER_TRAIL_VERT = /* glsl */ `#version 300 es
precision highp float;

in vec2 aPosition;
in vec2 aUV;
in vec2 aMeta;

uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;

out vec2 vUV;
out vec2 vMeta;

void main() {
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
  vMeta = aMeta;
}
`;

/**
 * PixiJS v8 GLSL300 World-Space Hanging Trail Fragment Shader.
 * Renders all 4 propulsion modes:
 *   0 = Supersonic Mach-Diamond Afterburner Plasma
 *   1 = Turboprop Helical Corkscrew Air-Turbulence Wake (translucent, non-glowing)
 *   2 = Subsonic Turbojet / High-Bypass Heat & Smoky Turbulence Wake
 *   3 = Area 51 S-4 Element-115 Gravitic Phase Wake
 */
export const AFTERBURNER_TRAIL_FRAG = /* glsl */ `#version 300 es
precision highp float;

in vec2 vUV;
in vec2 vMeta;

uniform vec4 uTimeMode;    // x=time, y=mode(0..3), z=shockFreq, w=turbScale
uniform vec4 uCoreCol;     // rgb + alpha weight
uniform vec4 uMidCol;      // rgb + alpha weight
uniform vec4 uTailCol;     // rgb + alpha weight
uniform vec4 uStyleParams; // x=opacity, y=dissolvePower, z=helixSpeed, w=nightFactor

out vec4 finalColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float n = vnoise(p) * 0.65;
  n += vnoise(p * 2.13 + vec2(4.7, 1.9)) * 0.35;
  return n;
}

void main() {
  float age = clamp(vUV.x, 0.0, 1.0);
  float crossV = vUV.y;
  float edgeDist = abs(crossV - 0.5) * 2.0; // 0 at centerline, 1 at ribbon border
  float intensity = clamp(vMeta.x, 0.0, 1.0);
  float arc = vMeta.y;

  float time = uTimeMode.x;
  float mode = uTimeMode.y;
  float shockFreq = uTimeMode.z;
  float turbScale = uTimeMode.w;
  float opacity = uStyleParams.x;
  float dissolvePow = uStyleParams.y;
  float helixSpeed = uStyleParams.z;
  float nightFactor = uStyleParams.w;

  // World-anchored turbulence coordinates (arc keeps eddies pinned in the sky!)
  vec2 nCoord = vec2(arc * turbScale, crossV * 3.1);
  float turbA = fbm2(nCoord - vec2(time * 1.45, 0.0));
  float turbB = fbm2(nCoord * 1.7 + vec2(time * 0.65, 3.3));
  float turb = mix(turbA, turbB, 0.45);

  if (mode < 0.5) {
    // ---- MODE 0: SUPERSONIC MACH-DIAMOND AFTERBURNER WAKE ----
    float billowEdge = edgeDist + (turb - 0.5) * (0.18 + age * 0.52);
    float coreProfile = smoothstep(0.95, 0.04, billowEdge);
    float innerPinch = smoothstep(0.54, 0.0, billowEdge + age * 0.25);

    // Standing Mach shock diamonds pulsing right behind the nozzle
    float diamondZone = 1.0 - smoothstep(0.04, 0.36, age);
    float diamondWave = pow(max(0.0, cos(arc * shockFreq - time * 20.0)), 3.0);
    float diamonds = diamondZone * diamondWave * smoothstep(0.46, 0.0, edgeDist);

    // Smooth noise-eroded hanging dissolve toward the tail
    float lifeFade = pow(max(0.0, 1.0 - age), dissolvePow);
    float erosion = smoothstep(age * 0.85 - 0.22, age * 0.85 + 0.32, turb + (1.0 - edgeDist) * 0.48);
    float entryFeather = smoothstep(0.0, 0.035, age);

    vec3 col = mix(uCoreCol.rgb, uMidCol.rgb, smoothstep(0.04, 0.34, age));
    col = mix(col, uTailCol.rgb, smoothstep(0.38, 0.92, age));
    col = mix(col, uCoreCol.rgb * 1.25, clamp(innerPinch * (1.0 - age * 0.72) + diamonds * 0.95, 0.0, 1.0));

    float alpha = coreProfile * lifeFade * mix(1.0, erosion, smoothstep(0.18, 0.85, age));
    alpha = clamp((alpha * 0.85 + diamonds * 0.65) * entryFeather * intensity * opacity, 0.0, 1.0);
    finalColor = vec4(col * alpha, alpha);
    return;
  }

  if (mode < 1.5) {
    // ---- MODE 1: TURBOPROP HELICAL CORKSCREW AIR-TURBULENCE WAKE (E-2C / AC-130) ----
    // Smooth entry behind the wing trailing edge so props/wings stay completely crisp
    float entryFeather = smoothstep(0.0, 0.09, age);
    float lifeFade = pow(max(0.0, 1.0 - age), dissolvePow);

    // Dual counter-phased spiraling prop-tip vortex streamlines anchored in world space
    float spread = 0.24 + age * 0.16;
    float phase = arc * shockFreq - time * helixSpeed;
    float h1 = 0.5 + spread * sin(phase);
    float h2 = 0.5 - spread * sin(phase + 0.35);
    float strandW = 0.075 + age * 0.11;
    float d1 = abs(crossV - h1);
    float d2 = abs(crossV - h2);
    float helix1 = exp(-(d1 * d1) / (strandW * strandW));
    float helix2 = exp(-(d2 * d2) / (strandW * strandW)) * 0.78;
    float helixMask = max(helix1, helix2) * (0.65 + 0.35 * turbA);

    // Soft turbulent air-shear cloud pockets swirling between the corkscrew strands
    float eddyMask = smoothstep(0.96, 0.10, edgeDist + (turb - 0.5) * 0.42) * smoothstep(0.26, 0.78, turb);

    // Subtle shadowed exhaust wash right behind nacelle -> cool misty condensation vortex
    float nacelleTint = 1.0 - smoothstep(0.0, 0.26, age);
    vec3 highlightCol = mix(uCoreCol.rgb, vec3(0.76, 0.86, 0.96), nightFactor * 0.45);
    vec3 mistCol = mix(uMidCol.rgb, uTailCol.rgb, clamp(nacelleTint * 0.55 + (1.0 - turbB) * 0.45, 0.0, 1.0));
    vec3 col = mix(mistCol, highlightCol, clamp(helixMask * 0.85, 0.0, 1.0));

    float shape = clamp(helixMask * 0.68 + eddyMask * 0.44, 0.0, 1.0);
    float alpha = clamp(shape * entryFeather * lifeFade * intensity * opacity, 0.0, 0.78);
    // Premultiplied alpha for Pixi normal blending
    finalColor = vec4(col * alpha, alpha);
    return;
  }

  if (mode < 2.5) {
    // ---- MODE 2: SUBSONIC TURBOJET / HIGH-BYPASS HEAT & TURBULENT EXHAUST WAKE ----
    float entryFeather = smoothstep(0.0, 0.05, age);
    float lifeFade = pow(max(0.0, 1.0 - age), dissolvePow);
    float billow = edgeDist + (turb - 0.5) * (0.28 + age * 0.46);
    float plume = smoothstep(0.96, 0.08, billow);

    float heatZone = (1.0 - smoothstep(0.03, 0.26, age)) * smoothstep(0.55, 0.0, edgeDist);
    float shearStreak = smoothstep(0.32, 0.82, turbA) * plume;

    vec3 col = mix(uMidCol.rgb, uTailCol.rgb, smoothstep(0.20, 0.88, age));
    col = mix(col, uCoreCol.rgb * 1.12, clamp(heatZone * 0.92, 0.0, 1.0));

    float alpha = clamp((plume * 0.52 + shearStreak * 0.42 + heatZone * 0.45) * entryFeather * lifeFade * intensity * opacity, 0.0, 0.84);
    finalColor = vec4(col * alpha, alpha);
    return;
  }

  // ---- MODE 3: AREA 51 S-4 ELEMENT-115 GRAVITIC WAKE ----
  float entryFeather = smoothstep(0.0, 0.04, age);
  float lifeFade = pow(max(0.0, 1.0 - age), dissolvePow);
  float ringWave = 0.5 + 0.5 * sin(arc * shockFreq - time * helixSpeed);
  float warpEdge = edgeDist + (turb - 0.5) * 0.24 - ringWave * 0.08;
  float ribbon = smoothstep(0.96, 0.06, warpEdge);
  float spine = smoothstep(0.42, 0.0, edgeDist) * (0.55 + 0.45 * ringWave);

  vec3 col = mix(uMidCol.rgb, uTailCol.rgb, smoothstep(0.22, 0.90, age));
  col = mix(col, uCoreCol.rgb * 1.2, clamp(spine * (1.0 - age * 0.55), 0.0, 1.0));
  float alpha = clamp((ribbon * 0.65 + spine * 0.50) * entryFeather * lifeFade * intensity * opacity, 0.0, 0.95);
  finalColor = vec4(col * alpha, alpha);
}
`;
