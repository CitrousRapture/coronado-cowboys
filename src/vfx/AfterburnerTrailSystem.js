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
  maxPointsPerRibbon: 68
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
    maxAge: 2.18,
    sampleStepPx: 7.5,
    baseWidth: 9.4,
    endWidth: 31.0,
    shockFreq: 0.24,
    turbScale: 0.055,
    helixSpeed: 10.0,
    opacity: 0.98,
    dissolvePower: 1.28,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.97, 0.84, 1.00], // Blazing white-gold Mach core
    midCol:  [0.24, 0.80, 1.00, 0.98], // Electric Tomcat cyan-blue
    tailCol: [0.98, 0.56, 0.20, 0.68]  // Rich warm aftershock ember mist
  }),
  hornet_mach: Object.freeze({
    id: 'hornet_mach',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.08,
    sampleStepPx: 7.5,
    baseWidth: 8.6,
    endWidth: 28.0,
    shockFreq: 0.26,
    turbScale: 0.058,
    helixSpeed: 10.5,
    opacity: 0.97,
    dissolvePower: 1.30,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.96, 0.76, 1.00],
    midCol:  [0.26, 0.82, 1.00, 0.98],
    tailCol: [0.98, 0.64, 0.24, 0.65]
  }),
  lightning_mach: Object.freeze({
    id: 'lightning_mach',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.18,
    sampleStepPx: 7.5,
    baseWidth: 12.2,
    endWidth: 36.0,
    shockFreq: 0.22,
    turbScale: 0.052,
    helixSpeed: 11.0,
    opacity: 0.98,
    dissolvePower: 1.28,
    cruiseIntensity: 0,
    coreCol: [0.94, 1.00, 1.00, 1.00],
    midCol:  [0.20, 0.86, 0.99, 0.98],
    tailCol: [0.62, 0.38, 0.98, 0.68]
  }),
  raptor_plasma: Object.freeze({
    id: 'raptor_plasma',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.22,
    sampleStepPx: 7.5,
    baseWidth: 9.4,
    endWidth: 31.5,
    shockFreq: 0.27,
    turbScale: 0.056,
    helixSpeed: 12.0,
    opacity: 0.98,
    dissolvePower: 1.26,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.94, 1.00, 1.00],
    midCol:  [0.92, 0.48, 1.00, 0.98],
    tailCol: [0.24, 0.78, 1.00, 0.68]
  }),
  blackbird_ramjet: Object.freeze({
    id: 'blackbird_ramjet',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.32,
    sampleStepPx: 8.0,
    baseWidth: 10.8,
    endWidth: 34.5,
    shockFreq: 0.29,
    turbScale: 0.048,
    helixSpeed: 13.0,
    opacity: 0.99,
    dissolvePower: 1.24,
    cruiseIntensity: 0,
    coreCol: [0.96, 0.99, 1.00, 1.00],
    midCol:  [0.10, 0.70, 0.99, 0.98],
    tailCol: [0.50, 0.60, 1.00, 0.70]
  }),
  x29_drift: Object.freeze({
    id: 'x29_drift',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.14,
    sampleStepPx: 7.0,
    baseWidth: 11.2,
    endWidth: 32.5,
    shockFreq: 0.25,
    turbScale: 0.062,
    helixSpeed: 12.5,
    opacity: 0.98,
    dissolvePower: 1.26,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.96, 0.88, 1.00],
    midCol:  [1.00, 0.46, 0.58, 0.97],
    tailCol: [0.26, 0.78, 1.00, 0.66]
  }),
  // Turboprop Helical Corkscrew Air Turbulence (NON-glowing translucent slipstream vortices)
  turboprop_vortex: Object.freeze({
    id: 'turboprop_vortex',
    kind: 'propwash',
    mode: TRAIL_MODES.propwash,
    blend: 'normal',
    maxAge: 2.12,
    sampleStepPx: 6.5,
    baseWidth: 11.2,
    endWidth: 40.0,
    shockFreq: 0.095,
    turbScale: 0.070,
    helixSpeed: 9.2,
    opacity: 0.72,
    dissolvePower: 1.26,
    cruiseIntensity: 0.40, // Subtle prop-tip air vortices even during high-G cruise turns
    coreCol: [0.94, 0.97, 1.00, 0.96], // Crisp condensation vortex filament highlight
    midCol:  [0.70, 0.80, 0.90, 0.62], // Swirling turbulent air-shear mist
    tailCol: [0.36, 0.43, 0.52, 0.42]  // Soft shadowed air eddy / faint exhaust tint
  }),
  gunship_propwash: Object.freeze({
    id: 'gunship_propwash',
    kind: 'propwash',
    mode: TRAIL_MODES.propwash,
    blend: 'normal',
    maxAge: 2.18,
    sampleStepPx: 7.0,
    baseWidth: 9.8,
    endWidth: 36.0,
    shockFreq: 0.088,
    turbScale: 0.066,
    helixSpeed: 8.4,
    opacity: 0.66,
    dissolvePower: 1.26,
    cruiseIntensity: 0.36,
    coreCol: [0.92, 0.96, 1.00, 0.94],
    midCol:  [0.66, 0.74, 0.82, 0.60],
    tailCol: [0.32, 0.36, 0.42, 0.44]  // Subtle heavy C-130 JP-5 turbine soot edge
  }),
  // Subsonic Turbojets & High-Bypass Turbofans (Warm nozzle heat rolling into smoky air-shear turbulence)
  intruder_wash: Object.freeze({
    id: 'intruder_wash',
    kind: 'subsonic',
    mode: TRAIL_MODES.subsonic,
    blend: 'normal',
    maxAge: 2.06,
    sampleStepPx: 7.0,
    baseWidth: 8.6,
    endWidth: 31.0,
    shockFreq: 0.14,
    turbScale: 0.068,
    helixSpeed: 7.2,
    opacity: 0.72,
    dissolvePower: 1.30,
    cruiseIntensity: 0.18,
    coreCol: [1.00, 0.70, 0.28, 0.95], // Warm J52 exhaust heat near tailpipe
    midCol:  [0.68, 0.64, 0.60, 0.62], // Turbulent kerosene exhaust haze
    tailCol: [0.28, 0.32, 0.38, 0.46]  // Dark smoky dispersion tail
  }),
  prowler_ew: Object.freeze({
    id: 'prowler_ew',
    kind: 'subsonic',
    mode: TRAIL_MODES.subsonic,
    blend: 'normal',
    maxAge: 2.08,
    sampleStepPx: 7.0,
    baseWidth: 8.6,
    endWidth: 31.5,
    shockFreq: 0.16,
    turbScale: 0.072,
    helixSpeed: 8.0,
    opacity: 0.70,
    dissolvePower: 1.30,
    cruiseIntensity: 0.18,
    coreCol: [0.98, 0.68, 0.32, 0.92],
    midCol:  [0.68, 0.58, 0.92, 0.64], // Faint ALQ-99 ionized violet EW shimmer
    tailCol: [0.30, 0.34, 0.46, 0.44]
  }),
  viking_bypass: Object.freeze({
    id: 'viking_bypass',
    kind: 'subsonic',
    mode: TRAIL_MODES.subsonic,
    blend: 'normal',
    maxAge: 2.08,
    sampleStepPx: 7.0,
    baseWidth: 9.0,
    endWidth: 32.0,
    shockFreq: 0.12,
    turbScale: 0.064,
    helixSpeed: 7.8,
    opacity: 0.64,
    dissolvePower: 1.30,
    cruiseIntensity: 0.24,
    coreCol: [0.97, 0.80, 0.52, 0.88],
    midCol:  [0.80, 0.88, 0.96, 0.60], // Cool high-bypass turbofan condensation wash
    tailCol: [0.42, 0.50, 0.60, 0.42]
  }),
  // Area 51 S-4 Element-115 Gravitic Wake
  element115_wake: Object.freeze({
    id: 'element115_wake',
    kind: 'gravitic',
    mode: TRAIL_MODES.gravitic,
    blend: 'add',
    maxAge: 2.22,
    sampleStepPx: 7.5,
    baseWidth: 15.5,
    endWidth: 41.0,
    shockFreq: 0.16,
    turbScale: 0.048,
    helixSpeed: 9.5,
    opacity: 0.94,
    dissolvePower: 1.28,
    cruiseIntensity: 0.28,
    coreCol: [0.72, 1.00, 0.88, 0.98],
    midCol:  [0.24, 0.88, 0.66, 0.94],
    tailCol: [0.72, 0.38, 1.00, 0.66]
  }),
  // Relic & Super State Overrides (extensible hooks!)
  super_gold: Object.freeze({
    id: 'super_gold',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.28,
    sampleStepPx: 7.5,
    baseWidth: 11.6,
    endWidth: 36.0,
    shockFreq: 0.26,
    turbScale: 0.058,
    helixSpeed: 12.0,
    opacity: 1.00,
    dissolvePower: 1.24,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.99, 0.92, 1.00],
    midCol:  [1.00, 0.82, 0.22, 0.98],
    tailCol: [0.98, 0.42, 0.14, 0.72]
  }),
  napalm_fire: Object.freeze({
    id: 'napalm_fire',
    kind: 'afterburner',
    mode: TRAIL_MODES.afterburner,
    blend: 'add',
    maxAge: 2.32,
    sampleStepPx: 7.5,
    baseWidth: 11.8,
    endWidth: 37.0,
    shockFreq: 0.19,
    turbScale: 0.072,
    helixSpeed: 9.0,
    opacity: 0.99,
    dissolvePower: 1.22,
    cruiseIntensity: 0,
    coreCol: [1.00, 0.95, 0.70, 1.00],
    midCol:  [1.00, 0.48, 0.12, 0.98],
    tailCol: [0.82, 0.18, 0.10, 0.70]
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
        plane: null,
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
  trailState.lastPlane = null;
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
  breakOnPlaneChange = false,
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
  const curPlane = Number.isFinite(player.plane) ? player.plane : null;
  const profile = getTrailProfile(aircraftCfg, { isSuper, hasNapalmWake });

  // Reset cleanly on aircraft change or large teleport (respawn / corridor teleport)
  if (trailState.lastAircraftId !== acId) {
    resetAfterburnerTrails(trailState);
    trailState.lastAircraftId = acId;
  }
  const planeChanged = Boolean(
    breakOnPlaneChange &&
    curPlane !== null &&
    trailState.lastPlane !== null &&
    trailState.lastPlane !== curPlane
  );
  if (curPlane !== null) {
    trailState.lastPlane = curPlane;
  }
  trailState.activeProfile = profile;
  trailState.lastProfileId = profile.id;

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

  // Fast O(1) cruise skip when not emitting and all ribbons have already expired
  if (!shouldEmit) {
    let anyActive = false;
    for (let i = 0; i < TRAIL_LIMITS.maxRibbons; i++) {
      if (trailState.ribbons[i].count > 0) {
        anyActive = true;
        break;
      }
    }
    if (!anyActive) return profile;
  }

  const worldNozzles = computeWorldNozzlePositions(
    player,
    aircraftCfg,
    playerScale,
    bankScaleX,
    player.wingSweep || 0
  );
  const anchors = worldNozzles.trailAnchors;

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
        dst.plane = pt.plane;
        dst.breakAfter = pt.breakAfter;
      }
      writeIdx++;
    }
    ribbon.count = writeIdx;

    if (planeChanged && ribbon.count > 0) {
      pts[ribbon.count - 1].breakAfter = true;
      ribbon.emitting = false;
    }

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
          d.arcLen = s.arcLen; d.widthScale = s.widthScale;
          d.plane = s.plane; d.breakAfter = s.breakAfter;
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
      dst.plane = curPlane;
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
      lastPt.plane = curPlane;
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
    float billowEdge = edgeDist + (turb - 0.5) * (0.14 + age * 0.50);
    float coreProfile = smoothstep(0.99, 0.08, billowEdge);
    float innerPinch = smoothstep(0.58, 0.0, billowEdge + age * 0.30);

    // Standing Mach shock diamonds pulsing right behind the nozzle, fading smoothly down the wake
    float diamondZone = 1.0 - smoothstep(0.04, 0.36, age);
    float diamondWave = pow(max(0.0, cos(arc * shockFreq - time * 20.0)), 2.6);
    float diamonds = diamondZone * diamondWave * smoothstep(0.52, 0.0, edgeDist);

    // Smooth gradual fade across the full hanging trail: blazing nozzle -> rich cyan plasma -> ethereal dissolving ember mist
    float lifeFade = pow(max(0.0, 1.0 - age), dissolvePow * 1.30) * smoothstep(1.0, 0.05, age * 0.95);
    float erosion = smoothstep(age * 0.74 - 0.34, age * 0.74 + 0.34, turb + (1.0 - edgeDist) * 0.58);
    float entryFeather = smoothstep(0.0, 0.025, age);

    vec3 col = mix(uCoreCol.rgb, uMidCol.rgb, smoothstep(0.04, 0.30, age));
    col = mix(col, uTailCol.rgb, smoothstep(0.36, 0.88, age));
    float coreHeat = smoothstep(0.56, 0.0, age);
    col = mix(col, uCoreCol.rgb * 1.26, clamp(innerPinch * coreHeat * 0.94 + diamonds * 0.96, 0.0, 1.0));

    float alpha = coreProfile * lifeFade * mix(1.0, erosion, smoothstep(0.18, 0.96, age));
    alpha = clamp((alpha * 1.12 + diamonds * 0.78) * entryFeather * intensity * opacity, 0.0, 1.0);
    finalColor = vec4(col * (alpha * 1.16), alpha);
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

// ============================================================
// NAPALM WAKE ACTIVE TRAIL COMBAT SEGMENT QUERIES (NODE-SAFE)
// ============================================================

/**
 * Returns true if any ribbon in trailState contains at least one unbroken active segment.
 */
export function hasActiveTrailSegments(trailState, maxAgeRatio = 0.95) {
  if (!trailState || !trailState.ribbons) return false;
  for (let rIdx = 0; rIdx < trailState.ribbons.length; rIdx++) {
    const ribbon = trailState.ribbons[rIdx];
    const pts = ribbon.pts;
    const count = ribbon.count;
    if (count < 2) continue;
    for (let i = 0; i < count - 1; i++) {
      const a = pts[i];
      if (a.breakAfter) continue;
      const b = pts[i + 1];
      const uA = a.age / Math.max(0.05, a.maxAge);
      const uB = b.age / Math.max(0.05, b.maxAge);
      if (uA > maxAgeRatio && uB > maxAgeRatio) continue;
      if (a.intensity > 0.04 || b.intensity > 0.04) return true;
    }
  }
  return false;
}

/**
 * Detects alive enemies crossing any active, unbroken world-space ribbon segment.
 * Deduplicates per enemy and returns the closest hot contact point on the trail.
 */
export function collectTrailSegmentHits(trailState, enemies, {
  playerPlane = undefined,
  superActive = false,
  hitRadius = 30,
  maxAgeRatio = 0.88,
  minIntensity = 0.04
} = {}) {
  if (!trailState || !trailState.ribbons || !Array.isArray(enemies) || enemies.length === 0) {
    return [];
  }

  const baseHitR = Math.max(4, Number(hitRadius) || 30);
  const maxU = Math.max(0.05, Math.min(1.0, Number(maxAgeRatio) || 0.88));
  const minInt = Math.max(0, Number(minIntensity) || 0.04);

  // First compute global bounding box of valid active segments for fast rejection
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let activeSegCount = 0;

  const ribbons = trailState.ribbons;
  for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
    const ribbon = ribbons[rIdx];
    const pts = ribbon.pts;
    const count = ribbon.count;
    if (count < 2) continue;
    for (let i = 0; i < count - 1; i++) {
      const a = pts[i];
      if (a.breakAfter) continue;
      const b = pts[i + 1];
      const uA = a.age / Math.max(0.05, a.maxAge);
      const uB = b.age / Math.max(0.05, b.maxAge);
      if (uA > maxU && uB > maxU) continue;
      if (a.intensity <= minInt && b.intensity <= minInt) continue;

      if (a.x < minX) minX = a.x;
      if (a.x > maxX) maxX = a.x;
      if (b.x < minX) minX = b.x;
      if (b.x > maxX) maxX = b.x;
      if (a.y < minY) minY = a.y;
      if (a.y > maxY) maxY = a.y;
      if (b.y < minY) minY = b.y;
      if (b.y > maxY) maxY = b.y;
      activeSegCount++;
    }
  }

  if (activeSegCount === 0) return [];

  const checkPlane = !superActive && Number.isFinite(playerPlane);
  const hits = [];

  for (let ei = 0; ei < enemies.length; ei++) {
    const enemy = enemies[ei];
    if (!enemy || !(enemy.hp > 0)) continue;
    const ex = enemy.x;
    const ey = enemy.y;
    if (!Number.isFinite(ex) || !Number.isFinite(ey)) continue;

    if (checkPlane && Number.isFinite(enemy.plane) && enemy.plane !== 2 && enemy.plane !== playerPlane) {
      continue;
    }

    const enemyR = Number.isFinite(enemy.r)
      ? enemy.r
      : (Number.isFinite(enemy.radius) ? enemy.radius : 16);
    const effR = baseHitR + Math.max(0, enemyR);
    if (ex < minX - effR || ex > maxX + effR || ey < minY - effR || ey > maxY + effR) {
      continue;
    }

    const effRSq = effR * effR;
    let bestDSq = Infinity;
    let bestX = ex;
    let bestY = ey;
    let bestAge = 1;
    let bestInt = 0;
    let bestRibbon = -1;

    for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
      const ribbon = ribbons[rIdx];
      const pts = ribbon.pts;
      const count = ribbon.count;
      if (count < 2) continue;

      for (let i = 0; i < count - 1; i++) {
        const a = pts[i];
        if (a.breakAfter) continue;
        const b = pts[i + 1];

        const uA = a.age / Math.max(0.05, a.maxAge);
        const uB = b.age / Math.max(0.05, b.maxAge);
        if (uA > maxU && uB > maxU) continue;
        if (a.intensity <= minInt && b.intensity <= minInt) continue;

        const vx = b.x - a.x;
        const vy = b.y - a.y;
        const lenSq = vx * vx + vy * vy;
        let t = 0;
        if (lenSq > 1e-6) {
          t = ((ex - a.x) * vx + (ey - a.y) * vy) / lenSq;
          if (t < 0) t = 0;
          else if (t > 1) t = 1;
        }

        const cx = a.x + vx * t;
        const cy = a.y + vy * t;
        const dx = ex - cx;
        const dy = ey - cy;
        const dSq = dx * dx + dy * dy;
        if (dSq > effRSq || dSq >= bestDSq) continue;

        const ageAt = uA + (uB - uA) * t;
        if (ageAt > maxU) continue;
        const intAt = a.intensity + (b.intensity - a.intensity) * t;
        if (intAt <= minInt) continue;

        bestDSq = dSq;
        bestX = cx;
        bestY = cy;
        bestAge = ageAt;
        bestInt = intAt;
        bestRibbon = rIdx;
      }
    }

    if (bestRibbon >= 0) {
      hits.push({
        enemy,
        x: bestX,
        y: bestY,
        dist: Math.sqrt(bestDSq),
        ageRatio: bestAge,
        intensity: bestInt,
        ribbonIndex: bestRibbon
      });
    }
  }

  return hits;
}

// ============================================================
// BATTLE-DAMAGED STARBOARD ENGINE OIL-SMOKE RIBBON (ZERO-GC)
// ============================================================

export const DAMAGE_SMOKE_CONFIG = Object.freeze({
  threshold: 0.62,
  maxPoints: 36,
  maxEmbers: 16,
  maxAge: 1.55,
  sampleStepPx: 7.0,
  baseRadius: 4.5,
  endRadius: 21.0
});

/**
 * Resolves the calibrated starboard exhaust nozzle for battle-damage smoke:
 * picks the rightmost positive X nozzle on multi-engine aircraft, or center (0) on single-engine / gravitic craft.
 */
export function resolveStarboardDamageNozzle(acCfg, wingSweep = 0) {
  const { exhausts, exhaustY, trailAnchors, exhaustKind } = resolveAircraftNozzles(acCfg, wingSweep);
  const candidates = (Array.isArray(exhausts) && exhausts.length > 0)
    ? exhausts
    : (Array.isArray(trailAnchors) && trailAnchors.length > 0 ? trailAnchors : [0]);

  let starboardX = candidates[0];
  for (let i = 1; i < candidates.length; i++) {
    if (candidates[i] > starboardX) starboardX = candidates[i];
  }
  return {
    sx: Number.isFinite(starboardX) ? starboardX : 0,
    exhaustY,
    exhaustKind
  };
}

/**
 * Projects the calibrated starboard damage-smoke nozzle into exact world coordinates.
 */
export function computeStarboardDamageNozzleWorld(p, acCfg, sc = 1, bankScaleX = 1, wingSweep = 0, aftPad = 0) {
  const { sx, exhaustY, exhaustKind } = resolveStarboardDamageNozzle(acCfg, wingSweep);
  const heading = (p && Number.isFinite(p.heading)) ? p.heading : 0;
  const px = (p && Number.isFinite(p.x)) ? p.x : 0;
  const py = (p && Number.isFinite(p.y)) ? p.y : 0;
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  const latScale = sc * (Number.isFinite(bankScaleX) ? bankScaleX : 1);
  const aftDist = (exhaustY + (Number(aftPad) || 0)) * sc;
  return {
    sx,
    exhaustY,
    exhaustKind,
    x: px - cos * aftDist - sin * (sx * latScale),
    y: py - sin * aftDist + cos * (sx * latScale)
  };
}

/**
 * Allocates zero-GC state for the starboard battle-damaged oil-smoke ribbon and ember streaks.
 */
export function createDamageSmokeState() {
  const pts = [];
  for (let i = 0; i < DAMAGE_SMOKE_CONFIG.maxPoints; i++) {
    pts.push({
      x: 0,
      y: 0,
      nx: 0,
      ny: 1,
      age: 0,
      maxAge: DAMAGE_SMOKE_CONFIG.maxAge,
      intensity: 0,
      arcLen: 0,
      widthScale: 1,
      seed: 0,
      curlPhase: 0,
      breakAfter: false
    });
  }
  const embers = [];
  for (let i = 0; i < DAMAGE_SMOKE_CONFIG.maxEmbers; i++) {
    embers.push({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      maxAge: 0.28,
      size: 2.2,
      hot: false
    });
  }
  return {
    pts,
    count: 0,
    emitting: false,
    totalArc: 0,
    embers,
    emberCooldown: 0,
    lastAircraftId: null,
    lastDamageRatio: 0,
    activeNozzle: null
  };
}

export function resetDamageSmokeState(smokeState) {
  if (!smokeState) return;
  smokeState.count = 0;
  smokeState.emitting = false;
  smokeState.totalArc = 0;
  smokeState.emberCooldown = 0;
  smokeState.lastDamageRatio = 0;
  smokeState.activeNozzle = null;
  if (Array.isArray(smokeState.embers)) {
    for (let i = 0; i < smokeState.embers.length; i++) {
      smokeState.embers[i].active = false;
    }
  }
}

/**
 * Steps the battle-damaged starboard oil-smoke ribbon and intermittent ember streaks.
 */
export function stepDamageSmokeRibbon(smokeState, {
  dt = 0.016,
  player,
  aircraftCfg,
  damageRatio = undefined,
  playerScale = 1,
  bankScaleX = 1,
  wind = null,
  active = true,
  rng = Math.random
} = {}) {
  if (!smokeState || !smokeState.pts) {
    return { emitting: false, count: 0, activeEmbers: 0, nozzle: null, intensity: 0 };
  }
  const safeDt = Math.max(0, Math.min(0.05, Number(dt) || 0));

  if (!active || !player) {
    resetDamageSmokeState(smokeState);
    return { emitting: false, count: 0, activeEmbers: 0, nozzle: null, intensity: 0 };
  }

  const acId = (aircraftCfg && aircraftCfg.id) || 'f14';
  if (smokeState.lastAircraftId !== acId) {
    resetDamageSmokeState(smokeState);
    smokeState.lastAircraftId = acId;
  }

  const computedDmg = (player.maxHp > 0 && Number.isFinite(player.hp))
    ? Math.max(0, Math.min(1, 1 - player.hp / player.maxHp))
    : 0;
  const effDamage = Number.isFinite(damageRatio)
    ? Math.max(0, Math.min(1, damageRatio))
    : computedDmg;
  smokeState.lastDamageRatio = effDamage;

  const isSuper = Boolean(player.superActive);
  const shouldEmit = Boolean(!isSuper && effDamage > DAMAGE_SMOKE_CONFIG.threshold);
  const nozzle = computeStarboardDamageNozzleWorld(
    player,
    aircraftCfg,
    playerScale,
    bankScaleX,
    player.wingSweep || 0,
    3.5
  );
  smokeState.activeNozzle = nozzle;

  const windVx = (wind && Number.isFinite(wind.vx)) ? wind.vx : 0;
  const windVy = (wind && Number.isFinite(wind.vy)) ? wind.vy : 0;
  const driftX = windVx * 0.34 * safeDt;
  const driftY = windVy * 0.34 * safeDt;

  // 1. Age, wind-drift, and curl existing smoke nodes; compact in-place
  const pts = smokeState.pts;
  let writeIdx = 0;
  for (let i = 0; i < smokeState.count; i++) {
    const pt = pts[i];
    pt.age += safeDt;
    if (pt.age >= pt.maxAge) continue;
    const ageRatio = pt.age / Math.max(0.05, pt.maxAge);
    const curl = Math.sin(pt.curlPhase + pt.age * 3.8) * (7.0 + ageRatio * 14.5) * safeDt;
    pt.x += driftX * (0.40 + ageRatio * 0.90) + pt.nx * curl;
    pt.y += driftY * (0.40 + ageRatio * 0.90) + pt.ny * curl;
    if (writeIdx !== i) {
      const dst = pts[writeIdx];
      dst.x = pt.x; dst.y = pt.y;
      dst.nx = pt.nx; dst.ny = pt.ny;
      dst.age = pt.age; dst.maxAge = pt.maxAge;
      dst.intensity = pt.intensity; dst.arcLen = pt.arcLen;
      dst.widthScale = pt.widthScale;
      dst.seed = pt.seed; dst.curlPhase = pt.curlPhase;
      dst.breakAfter = pt.breakAfter;
    }
    writeIdx++;
  }
  smokeState.count = writeIdx;

  // 2. Step existing hot ember streaks
  const embers = smokeState.embers;
  let activeEmbers = 0;
  for (let i = 0; i < embers.length; i++) {
    const em = embers[i];
    if (!em.active) continue;
    em.age += safeDt;
    if (em.age >= em.maxAge) {
      em.active = false;
      continue;
    }
    em.x += (em.vx + windVx * 0.25) * safeDt;
    em.y += (em.vy + windVy * 0.25) * safeDt;
    em.vx *= 0.93;
    em.vy *= 0.93;
    activeEmbers++;
  }

  if (!shouldEmit) {
    if (smokeState.emitting && smokeState.count > 0) {
      pts[smokeState.count - 1].breakAfter = true;
    }
    smokeState.emitting = false;
    updateSegmentNormals(smokeState);
    return { emitting: false, count: smokeState.count, activeEmbers, nozzle, intensity: 0 };
  }

  const sev = Math.max(0, Math.min(1, (effDamage - DAMAGE_SMOKE_CONFIG.threshold) / (1 - DAMAGE_SMOKE_CONFIG.threshold)));
  const emitIntensity = 0.68 + sev * 0.32;
  const heading = player.heading || 0;
  const cos = Math.cos(heading);
  const sin = Math.sin(heading);
  const perpX = -sin;
  const perpY = cos;

  const ax = nozzle.x;
  const ay = nozzle.y;
  const prevWasEmitting = smokeState.emitting;
  const lastPt = smokeState.count > 0 ? pts[smokeState.count - 1] : null;
  const distFromLast = lastPt ? Math.hypot(ax - lastPt.x, ay - lastPt.y) : 0;
  const teleportBreak = Boolean(prevWasEmitting && lastPt && distFromLast > 220);
  if (teleportBreak && lastPt) {
    lastPt.breakAfter = true;
  }

  const maxPts = DAMAGE_SMOKE_CONFIG.maxPoints;
  const pushSmokePt = (x, y, arcLen, breakPrev) => {
    if (breakPrev && smokeState.count > 0) {
      pts[smokeState.count - 1].breakAfter = true;
    }
    if (smokeState.count >= maxPts) {
      for (let i = 0; i < maxPts - 1; i++) {
        const d = pts[i];
        const s = pts[i + 1];
        d.x = s.x; d.y = s.y; d.nx = s.nx; d.ny = s.ny;
        d.age = s.age; d.maxAge = s.maxAge; d.intensity = s.intensity;
        d.arcLen = s.arcLen; d.widthScale = s.widthScale;
        d.seed = s.seed; d.curlPhase = s.curlPhase; d.breakAfter = s.breakAfter;
      }
      smokeState.count = maxPts - 1;
    }
    const dst = pts[smokeState.count++];
    dst.x = x;
    dst.y = y;
    dst.nx = perpX;
    dst.ny = perpY;
    dst.age = 0;
    dst.maxAge = DAMAGE_SMOKE_CONFIG.maxAge * (0.92 + sev * 0.18);
    dst.intensity = emitIntensity;
    dst.arcLen = arcLen;
    dst.widthScale = playerScale;
    dst.seed = rng() * Math.PI * 2;
    dst.curlPhase = rng() * Math.PI * 2;
    dst.breakAfter = false;
  };

  if (!prevWasEmitting || teleportBreak || smokeState.count === 0) {
    pushSmokePt(ax, ay, smokeState.totalArc, smokeState.count > 0);
    smokeState.emitting = true;
  } else if (distFromLast >= DAMAGE_SMOKE_CONFIG.sampleStepPx) {
    smokeState.totalArc += distFromLast;
    pushSmokePt(ax, ay, smokeState.totalArc, false);
  } else if (lastPt) {
    smokeState.totalArc += distFromLast;
    lastPt.x = ax;
    lastPt.y = ay;
    lastPt.age = 0;
    lastPt.intensity = emitIntensity;
    lastPt.arcLen = smokeState.totalArc;
    lastPt.widthScale = playerScale;
  }

  // 3. Intermittent sputtering hot orange ember streaks aft of the starboard nozzle
  smokeState.emberCooldown -= safeDt;
  if (smokeState.emberCooldown <= 0) {
    smokeState.emberCooldown = (0.065 + rng() * 0.13) * (1.28 - sev * 0.48);
    for (let i = 0; i < embers.length; i++) {
      const em = embers[i];
      if (em.active) continue;
      const spread = (rng() - 0.5) * 0.46;
      const backAng = heading + Math.PI + spread;
      const spd = (78 + rng() * 96) * playerScale;
      em.active = true;
      em.x = ax - cos * (2.5 * playerScale) + (rng() - 0.5) * 3.0;
      em.y = ay - sin * (2.5 * playerScale) + (rng() - 0.5) * 3.0;
      em.vx = Math.cos(backAng) * spd;
      em.vy = Math.sin(backAng) * spd;
      em.age = 0;
      em.maxAge = 0.20 + rng() * 0.22;
      em.size = (1.6 + rng() * 1.9) * playerScale;
      em.hot = rng() < 0.44;
      activeEmbers++;
      break;
    }
  }

  updateSegmentNormals(smokeState);
  return {
    emitting: smokeState.emitting,
    count: smokeState.count,
    activeEmbers,
    nozzle,
    intensity: emitIntensity
  };
}

/**
 * Renders the billowing dark starboard oil-smoke ribbon and sputtering ember streaks on Canvas 2D.
 * Drawn BEFORE the aircraft sprite so smoke always flows cleanly behind the starboard nozzle
 * and never obstructs the cockpit or fuselage.
 */
export function drawDamageSmokeRibbon2D(ctx, smokeState, {
  isNightOps = false,
  alphaScale = 1.0
} = {}) {
  if (!ctx || !smokeState || !smokeState.pts) return;
  const pts = smokeState.pts;
  const count = smokeState.count;
  const embers = smokeState.embers || [];
  let hasEmbers = false;
  for (let i = 0; i < embers.length; i++) {
    if (embers[i].active) { hasEmbers = true; break; }
  }
  if (count < 2 && !hasEmbers) return;

  const baseA = Math.max(0, Math.min(1, alphaScale));
  if (baseA <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = 1.0;
  ctx.globalCompositeOperation = 'source-over';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const baseR = DAMAGE_SMOKE_CONFIG.baseRadius;
  const endR = DAMAGE_SMOKE_CONFIG.endRadius;
  const darkRgb = isNightOps ? '10,14,22' : '15,20,28';
  const midRgb = isNightOps ? '32,40,54' : '44,52,64';

  // Pass 1: Continuous translucent charcoal oil-smoke under-ribbon
  if (count >= 2) {
    for (let i = 0; i < count - 1; i++) {
      const a = pts[i];
      if (a.breakAfter) continue;
      const b = pts[i + 1];
      const uA = Math.max(0, Math.min(1, a.age / Math.max(0.05, a.maxAge)));
      const uB = Math.max(0, Math.min(1, b.age / Math.max(0.05, b.maxAge)));
      const u = 0.5 * (uA + uB);
      const entry = Math.min(1, (u + 0.015) / 0.09);
      const lifeFade = Math.pow(Math.max(0, 1 - u), 1.32);
      const segInt = 0.5 * (a.intensity + b.intensity);
      const alpha = lifeFade * entry * segInt * 0.54 * baseA;
      if (alpha <= 0.01) continue;

      const rad = (baseR + (endR - baseR) * Math.pow(u, 0.72)) * 0.5 * (a.widthScale + b.widthScale);
      ctx.strokeStyle = `rgba(${darkRgb},${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(2.4, rad * 1.85);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();

      // Continuous subtle hot burnt-oil amber core tucked inside the fresh smoke near the starboard nozzle
      if (u < 0.24) {
        const heatA = (1 - u / 0.24) * lifeFade * entry * segInt * 0.34 * baseA;
        if (heatA > 0.015) {
          ctx.strokeStyle = `rgba(217,92,22,${heatA.toFixed(3)})`;
          ctx.lineWidth = Math.max(1.5, rad * 0.85);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Pass 2: Expanding billowing oil-smoke lobes interpolated smoothly along segments
    for (let i = 0; i < count - 1; i++) {
      const aPt = pts[i];
      if (aPt.breakAfter) continue;
      const bPt = pts[i + 1];
      const segDist = Math.hypot(bPt.x - aPt.x, bPt.y - aPt.y);
      const steps = Math.max(1, Math.min(3, Math.ceil(segDist / 9)));
      for (let s = 0; s < steps; s++) {
        const f = s / steps;
        const x = aPt.x + (bPt.x - aPt.x) * f;
        const y = aPt.y + (bPt.y - aPt.y) * f;
        const nx = aPt.nx + (bPt.nx - aPt.nx) * f;
        const ny = aPt.ny + (bPt.ny - aPt.ny) * f;
        const age = aPt.age + (bPt.age - aPt.age) * f;
        const maxAge = Math.max(0.05, aPt.maxAge + (bPt.maxAge - aPt.maxAge) * f);
        const inten = aPt.intensity + (bPt.intensity - aPt.intensity) * f;
        const wSc = aPt.widthScale + (bPt.widthScale - aPt.widthScale) * f;
        const arcLen = aPt.arcLen + (bPt.arcLen - aPt.arcLen) * f;
        const seed = aPt.seed + (bPt.seed - aPt.seed) * f;

        const u = Math.max(0, Math.min(1, age / maxAge));
        const entry = Math.min(1, (u + 0.01) / 0.10);
        const lifeFade = Math.pow(Math.max(0, 1 - u), 1.25);
        const a = lifeFade * entry * inten * baseA;
        if (a <= 0.015) continue;

        const rad = (baseR + (endR - baseR) * Math.pow(u, 0.74)) * wSc;
        const side = Math.sin(seed + arcLen * 0.09) * rad * 0.34;
        const px = x + nx * side;
        const py = y + ny * side;

        // Outer billowing charcoal soot puff
        ctx.fillStyle = `rgba(${darkRgb},${(a * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, rad * 1.12, 0, Math.PI * 2);
        ctx.fill();

        // Secondary displaced smoke eddy lobe for turbulent volume
        const px2 = x - nx * (side * 0.75);
        const py2 = y - ny * (side * 0.75);
        ctx.fillStyle = `rgba(${midRgb},${(a * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px2, py2, rad * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Pass 3: Crisp intermittent hot orange-gold ember streaks sputtering aft
  if (hasEmbers) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < embers.length; i++) {
      const em = embers[i];
      if (!em.active) continue;
      const lifeRatio = Math.max(0, 1 - em.age / Math.max(0.05, em.maxAge));
      const ea = lifeRatio * baseA;
      if (ea <= 0.02) continue;

      const tailX = em.x - em.vx * 0.052;
      const tailY = em.y - em.vy * 0.052;
      ctx.strokeStyle = em.hot
        ? `rgba(254,240,138,${(ea * 0.92).toFixed(3)})`
        : `rgba(249,115,22,${(ea * 0.88).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.1, em.size * (0.55 + lifeRatio * 0.45));
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(em.x, em.y);
      ctx.stroke();

      ctx.fillStyle = `rgba(255,251,235,${(ea * 0.95).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(em.x, em.y, Math.max(0.9, em.size * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

// ============================================================
// PER-JET HANGING TRAIL REGISTRY & CANVAS 2D RENDERER (PIT / FALLBACK)
// ============================================================

function rgbaFromProfile(col, alpha) {
  const r = Math.round(Math.max(0, Math.min(1, col[0])) * 255);
  const g = Math.round(Math.max(0, Math.min(1, col[1])) * 255);
  const b = Math.round(Math.max(0, Math.min(1, col[2])) * 255);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

function mixProfileRgba(colA, colB, t, alpha) {
  const k = Math.max(0, Math.min(1, t));
  const r = Math.round(Math.max(0, Math.min(1, colA[0] + (colB[0] - colA[0]) * k)) * 255);
  const g = Math.round(Math.max(0, Math.min(1, colA[1] + (colB[1] - colA[1]) * k)) * 255);
  const b = Math.round(Math.max(0, Math.min(1, colA[2] + (colB[2] - colA[2]) * k)) * 255);
  const a = Math.max(0, Math.min(1, alpha));
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
}

/**
 * Creates a lightweight per-jet world-space hanging trail history registry keyed by fighter ID.
 */
export function createJetTrailRegistry() {
  return {
    entries: new Map(),
    _tick: 0
  };
}

/**
 * Clears all jet trail histories (used on match start/reset/cleanup).
 */
export function resetJetTrailRegistry(registry) {
  if (!registry || !registry.entries) return;
  for (const entry of registry.entries.values()) {
    resetAfterburnerTrails(entry.trailState);
  }
  registry.entries.clear();
  registry._tick = 0;
}

/**
 * Retrieves the live trail entry `{ id, trailState, profile, lastPlane }` for a fighter ID.
 */
export function getJetTrailEntry(registry, id) {
  if (!registry || !registry.entries || id == null) return null;
  return registry.entries.get(id) || null;
}

/**
 * Steps hanging world-space trails for all active jets in a Pit Arena match.
 * Automatically creates histories for active fighters and clears entries cleanly on jet death or removal.
 */
export function stepJetTrailRegistry(registry, jets, {
  dt = 0.016,
  aircraftById = null,
  getAircraftCfg = null,
  wind = null,
  scaleForJet = null,
  bankScaleForJet = null
} = {}) {
  if (!registry || !registry.entries) return registry;
  const list = Array.isArray(jets) ? jets : [];
  const tick = ((registry._tick || 0) + 1) | 0;
  registry._tick = tick;

  for (let i = 0; i < list.length; i++) {
    const jet = list[i];
    if (!jet || jet.id == null) continue;

    // Clear cleanly when jet is shot down
    if (!(jet.hp > 0)) {
      const deadEntry = registry.entries.get(jet.id);
      if (deadEntry) {
        resetAfterburnerTrails(deadEntry.trailState);
        registry.entries.delete(jet.id);
      }
      continue;
    }

    let entry = registry.entries.get(jet.id);
    if (!entry) {
      entry = {
        id: jet.id,
        trailState: createAfterburnerTrailState(),
        profile: TRAIL_PROFILES.tomcat_mach,
        lastPlane: Number.isFinite(jet.plane) ? jet.plane : null,
        _seenTick: tick,
        _jetSample: { x: 0, y: 0, heading: 0, abActive: false, superActive: false, wingSweep: 0, plane: null }
      };
      registry.entries.set(jet.id, entry);
    } else {
      entry._seenTick = tick;
    }

    let acCfg = null;
    if (typeof getAircraftCfg === 'function') {
      acCfg = getAircraftCfg(jet);
    } else if (aircraftById) {
      const rawId = jet.aircraftId === 'fa18' ? 'f18' : (jet.aircraftId || 'f14');
      acCfg = aircraftById[rawId] || aircraftById.f14 || null;
    }

    const playerScale = typeof scaleForJet === 'function'
      ? scaleForJet(jet)
      : ((jet.plane === 1 ? 1.06 : 0.90) * (56 / 68));
    const bankScaleX = typeof bankScaleForJet === 'function'
      ? bankScaleForJet(jet)
      : (1 - Math.abs(jet.bank || 0) * 0.12);
    const wingSweep = Number.isFinite(jet.wingSweep)
      ? jet.wingSweep
      : (jet.abActive ? 1.0 : 0.0);
    const gNorm = Math.min(1, Math.abs(jet.bank || 0) * 1.15);

    const jetSample = entry._jetSample;
    jetSample.x = jet.x;
    jetSample.y = jet.y;
    jetSample.heading = jet.heading || 0;
    jetSample.abActive = Boolean(jet.abActive);
    jetSample.superActive = Boolean(jet.superActive);
    jetSample.wingSweep = wingSweep;
    jetSample.plane = Number.isFinite(jet.plane) ? jet.plane : null;

    entry.profile = stepAfterburnerTrails(entry.trailState, {
      dt,
      player: jetSample,
      aircraftCfg: acCfg,
      playerScale,
      bankScaleX,
      gNorm,
      wind,
      hasNapalmWake: Boolean(jet.hasNapalmWake),
      breakOnPlaneChange: true,
      active: true
    });
    entry.lastPlane = Number.isFinite(jet.plane) ? jet.plane : entry.lastPlane;
  }

  // Remove entries for jets no longer present in the roster
  for (const [id, entry] of registry.entries) {
    if (entry._seenTick !== tick) {
      resetAfterburnerTrails(entry.trailState);
      registry.entries.delete(id);
    }
  }

  return registry;
}

/**
 * Renders world-space hanging trails on Canvas 2D for all 4 propulsion archetypes:
 *   0 = afterburner (glowing Mach plasma ribbon + shock diamonds)
 *   1 = propwash    (non-glowing translucent helical corkscrew air turbulence)
 *   2 = subsonic    (warm exhaust rolling into turbulent smoky wake)
 *   3 = gravitic    (emerald-violet harmonic phase wake)
 */
export function drawHangingTrail2D(ctx, trailState, profile, {
  time = 0,
  alphaScale = 1.0,
  isGhost = false,
  widthScale = 1.0,
  planeFilter = null
} = {}) {
  if (!ctx || !trailState || !trailState.ribbons || !profile) return;
  const effAlpha = Math.max(0, Math.min(1, alphaScale)) * (isGhost ? 0.28 : 1.0);
  if (effAlpha <= 0.01) return;

  const ribbons = trailState.ribbons;
  const mode = profile.mode;
  const wMul = Math.max(0.25, Number(widthScale) || 1.0);
  const filterPlane = Number.isFinite(planeFilter);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (mode === TRAIL_MODES.propwash) {
    // Mode 1: Translucent NON-glowing helical corkscrew air-turbulence ribbons (E-2C / AC-130)
    ctx.globalCompositeOperation = 'source-over';
    for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
      const ribbon = ribbons[rIdx];
      const pts = ribbon.pts;
      const count = ribbon.count;
      if (count < 2) continue;

      const phaseBias = rIdx * 1.35;
      for (let i = 0; i < count - 1; i++) {
        const a = pts[i];
        if (a.breakAfter) continue;
        const b = pts[i + 1];
        if (filterPlane && a.plane !== null && b.plane !== null && a.plane !== planeFilter && b.plane !== planeFilter) {
          continue;
        }

        const uA = Math.max(0, Math.min(1, a.age / Math.max(0.05, a.maxAge)));
        const uB = Math.max(0, Math.min(1, b.age / Math.max(0.05, b.maxAge)));
        const u = 0.5 * (uA + uB);
        const entry = Math.min(1, u / 0.10);
        const lifeFade = Math.pow(Math.max(0, 1 - u), profile.dissolvePower);
        const segInt = 0.5 * (a.intensity + b.intensity);
        const baseA = lifeFade * entry * segInt * profile.opacity * effAlpha;
        if (baseA <= 0.012) continue;

        const scA = a.widthScale * wMul;
        const scB = b.widthScale * wMul;
        const washW = (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(u, 0.72)) * 0.5 * (scA + scB);

        // Soft turbulent slipstream mist envelope
        ctx.strokeStyle = mixProfileRgba(profile.midCol, profile.tailCol, u * 0.75, baseA * 0.24);
        ctx.lineWidth = Math.max(2.0, washW * 0.72);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Dual counter-phased helical corkscrew prop-tip vortex streamlines
        const ampA = (profile.baseWidth * 0.34 + uA * profile.endWidth * 0.24) * scA;
        const ampB = (profile.baseWidth * 0.34 + uB * profile.endWidth * 0.24) * scB;
        const phA = a.arcLen * profile.shockFreq - time * profile.helixSpeed + phaseBias;
        const phB = b.arcLen * profile.shockFreq - time * profile.helixSpeed + phaseBias;
        const sA1 = Math.sin(phA) * ampA;
        const sB1 = Math.sin(phB) * ampB;
        const sA2 = -Math.sin(phA + 0.45) * ampA * 0.92;
        const sB2 = -Math.sin(phB + 0.45) * ampB * 0.92;

        // Primary condensation corkscrew filament
        ctx.strokeStyle = rgbaFromProfile(profile.coreCol, baseA * 0.62);
        ctx.lineWidth = Math.max(1.0, (1.45 + u * 0.95) * 0.5 * (scA + scB));
        ctx.beginPath();
        ctx.moveTo(a.x + a.nx * sA1, a.y + a.ny * sA1);
        ctx.lineTo(b.x + b.nx * sB1, b.y + b.ny * sB1);
        ctx.stroke();

        // Secondary interwoven counter-strand
        ctx.strokeStyle = rgbaFromProfile(profile.midCol, baseA * 0.48);
        ctx.lineWidth = Math.max(0.9, (1.15 + u * 0.75) * 0.5 * (scA + scB));
        ctx.beginPath();
        ctx.moveTo(a.x + a.nx * sA2, a.y + a.ny * sA2);
        ctx.lineTo(b.x + b.nx * sB2, b.y + b.ny * sB2);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  if (mode === TRAIL_MODES.subsonic) {
    // Mode 2: Subsonic Turbojet / Turbofan warm exhaust rolling into smoky turbulent wake
    ctx.globalCompositeOperation = 'source-over';
    for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
      const ribbon = ribbons[rIdx];
      const pts = ribbon.pts;
      const count = ribbon.count;
      if (count < 2) continue;

      for (let i = 0; i < count - 1; i++) {
        const a = pts[i];
        if (a.breakAfter) continue;
        const b = pts[i + 1];
        if (filterPlane && a.plane !== null && b.plane !== null && a.plane !== planeFilter && b.plane !== planeFilter) {
          continue;
        }

        const uA = Math.max(0, Math.min(1, a.age / Math.max(0.05, a.maxAge)));
        const uB = Math.max(0, Math.min(1, b.age / Math.max(0.05, b.maxAge)));
        const u = 0.5 * (uA + uB);
        const entry = Math.min(1, (u + 0.02) / 0.08);
        const lifeFade = Math.pow(Math.max(0, 1 - u), profile.dissolvePower);
        const segInt = 0.5 * (a.intensity + b.intensity);
        const baseA = lifeFade * entry * segInt * profile.opacity * effAlpha;
        if (baseA <= 0.012) continue;

        const scMid = 0.5 * (a.widthScale + b.widthScale) * wMul;
        const segW = (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(u, 0.75) * 0.65) * scMid;
        const curlA = Math.sin(a.arcLen * 0.075 + rIdx * 2.1 - time * 3.0) * (1.2 + uA * 3.8) * a.widthScale;
        const curlB = Math.sin(b.arcLen * 0.075 + rIdx * 2.1 - time * 3.0) * (1.2 + uB * 3.8) * b.widthScale;

        // Smoky turbulent wake band
        ctx.strokeStyle = mixProfileRgba(profile.midCol, profile.tailCol, Math.min(1, u * 1.15), baseA * 0.52);
        ctx.lineWidth = Math.max(2.0, segW);
        ctx.beginPath();
        ctx.moveTo(a.x + a.nx * curlA, a.y + a.ny * curlA);
        ctx.lineTo(b.x + b.nx * curlB, b.y + b.ny * curlB);
        ctx.stroke();

        // Warm exhaust heat core near the tailpipe lip
        if (u < 0.34) {
          const heatRatio = 1 - u / 0.34;
          ctx.strokeStyle = rgbaFromProfile(profile.coreCol, baseA * heatRatio * 0.78);
          ctx.lineWidth = Math.max(1.2, segW * 0.42 * heatRatio + 1.0);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
    return;
  }

  if (mode === TRAIL_MODES.gravitic) {
    // Mode 3: Area 51 S-4 Element-115 emerald-violet harmonic phase wake
    ctx.globalCompositeOperation = 'lighter';
    for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
      const ribbon = ribbons[rIdx];
      const pts = ribbon.pts;
      const count = ribbon.count;
      if (count < 2) continue;

      for (let i = 0; i < count - 1; i++) {
        const a = pts[i];
        if (a.breakAfter) continue;
        const b = pts[i + 1];
        if (filterPlane && a.plane !== null && b.plane !== null && a.plane !== planeFilter && b.plane !== planeFilter) {
          continue;
        }

        const uA = Math.max(0, Math.min(1, a.age / Math.max(0.05, a.maxAge)));
        const uB = Math.max(0, Math.min(1, b.age / Math.max(0.05, b.maxAge)));
        const u = 0.5 * (uA + uB);
        const entry = Math.min(1, (u + 0.02) / 0.07);
        const lifeFade = Math.pow(Math.max(0, 1 - u), profile.dissolvePower * 0.95);
        const segInt = 0.5 * (a.intensity + b.intensity);
        const baseA = lifeFade * entry * segInt * profile.opacity * effAlpha;
        if (baseA <= 0.012) continue;

        const scMid = 0.5 * (a.widthScale + b.widthScale) * wMul;
        const harmonic = 0.5 + 0.5 * Math.sin(a.arcLen * profile.shockFreq - time * profile.helixSpeed);
        const segW = (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(u, 0.72) * 0.55) * scMid * (0.82 + harmonic * 0.28);

        // Outer emerald-to-violet harmonic distortion aura
        ctx.strokeStyle = mixProfileRgba(profile.midCol, profile.tailCol, Math.min(1, u * 1.05), baseA * 0.42);
        ctx.lineWidth = Math.max(2.4, segW * 1.12);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // Inner Element-115 quantum phase spine
        ctx.strokeStyle = rgbaFromProfile(profile.coreCol, baseA * (0.48 + harmonic * 0.42));
        ctx.lineWidth = Math.max(1.2, segW * 0.36);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  // Mode 0: Supersonic Mach-Diamond Afterburner Plasma Ribbon (seamless tapered quads, zero joint beads)
  ctx.globalCompositeOperation = 'lighter';
  const fillRibbonQuad = (a, b, hwA, hwB, style) => {
    ctx.fillStyle = style;
    ctx.beginPath();
    ctx.moveTo(a.x - a.nx * hwA, a.y - a.ny * hwA);
    ctx.lineTo(a.x + a.nx * hwA, a.y + a.ny * hwA);
    ctx.lineTo(b.x + b.nx * hwB, b.y + b.ny * hwB);
    ctx.lineTo(b.x - b.nx * hwB, b.y - b.ny * hwB);
    ctx.fill();
  };

  for (let rIdx = 0; rIdx < ribbons.length; rIdx++) {
    const ribbon = ribbons[rIdx];
    const pts = ribbon.pts;
    const count = ribbon.count;
    if (count < 2) continue;

    for (let i = 0; i < count - 1; i++) {
      const a = pts[i];
      if (a.breakAfter) continue;
      const b = pts[i + 1];
      if (filterPlane && a.plane !== null && b.plane !== null && a.plane !== planeFilter && b.plane !== planeFilter) {
        continue;
      }

      const uA = Math.max(0, Math.min(1, a.age / Math.max(0.05, a.maxAge)));
      const uB = Math.max(0, Math.min(1, b.age / Math.max(0.05, b.maxAge)));
      const u = 0.5 * (uA + uB);

      const isTailCapA = (i === 0 || pts[i - 1].breakAfter);
      const isFrontCapB = (b.breakAfter || (i + 1 === count - 1 && !ribbon.emitting));
      const capInt = isFrontCapB ? 0.30 : (isTailCapA ? 0.35 : 1.0);

      const entry = Math.min(1, (u + 0.03) / 0.07);
      const lifeFade = Math.pow(Math.max(0, 1 - u), profile.dissolvePower * 1.48) * Math.max(0, 1 - u * 0.42);
      const segInt = 0.5 * (a.intensity + b.intensity) * capInt;
      const baseA = lifeFade * entry * segInt * profile.opacity * effAlpha;
      if (baseA <= 0.008) continue;

      const capA = isTailCapA ? 0.55 : 1.0;
      const capB = isFrontCapB ? 0.45 : 1.0;
      const wA = (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(uA, 0.72) * 0.52) * a.widthScale * wMul * capA;
      const wB = (profile.baseWidth + (profile.endWidth - profile.baseWidth) * Math.pow(uB, 0.72) * 0.52) * b.widthScale * wMul * capB;

      // Pass 1: Soft wide outer plasma sheath (midCol -> tailCol)
      const outerMulA = 0.74 + uA * 0.20;
      const outerMulB = 0.74 + uB * 0.20;
      fillRibbonQuad(
        a, b,
        Math.max(1.2, wA * outerMulA),
        Math.max(1.2, wB * outerMulB),
        mixProfileRgba(profile.midCol, profile.tailCol, Math.min(1, Math.max(0, (u - 0.25) * 1.35)), Math.min(1, baseA * 0.34))
      );

      // Pass 2: Vibrant Mach plasma mid-body (coreCol -> midCol -> tailCol)
      const midMulA = Math.max(0.18, 0.42 - uA * 0.14);
      const midMulB = Math.max(0.18, 0.42 - uB * 0.14);
      const midColor = u < 0.45
        ? mixProfileRgba(profile.coreCol, profile.midCol, Math.min(1, u / 0.45), Math.min(1, baseA * 0.68))
        : mixProfileRgba(profile.midCol, profile.tailCol, Math.min(1, (u - 0.45) / 0.55), Math.min(1, baseA * 0.64));
      fillRibbonQuad(
        a, b,
        Math.max(0.9, wA * midMulA),
        Math.max(0.9, wB * midMulB),
        midColor
      );

      // Pass 3: White-gold core filament + pulsing Mach shock diamonds near nozzle
      if (u < 0.44) {
        const coreRatioA = Math.pow(Math.max(0, 1 - uA / 0.44), 1.35);
        const coreRatioB = Math.pow(Math.max(0, 1 - uB / 0.44), 1.35);
        const coreMid = 0.5 * (coreRatioA + coreRatioB);
        const diamondPulse = Math.max(0, Math.cos(a.arcLen * profile.shockFreq - time * 20.0));
        const dBoost = (u < 0.32 && diamondPulse > 0.58) ? 1.38 : 1.0;
        fillRibbonQuad(
          a, b,
          Math.max(0.45, wA * 0.16 * coreRatioA * dBoost + 0.35),
          Math.max(0.45, wB * 0.16 * coreRatioB * dBoost + 0.35),
          rgbaFromProfile(profile.coreCol, Math.min(1, baseA * coreMid * 0.80))
        );
      }
    }
  }

  ctx.restore();
}

