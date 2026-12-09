/**
 * Coronado Cowboys: Real-Time WebGL2 Airframe Banking & Night-Ops Lighting Engine
 *
 * Derives 2.5D fuselage curvature + panel-seam normals directly from any overhead-lit
 * master sprite (zero hand-painted normal maps needed), rotates normals in 3D with
 * live aircraft heading and bank/roll angle, and computes:
 *   - Zone-aware directional sun/moon lighting + Fresnel rim reflection
 *   - Live Night Ops moonlit grading (replaces static baked _night.png sprites)
 *   - Dynamic Port (RED) / Starboard (GREEN) wingtip navigation light spill + strobe
 *   - Live Afterburner / nozzle tail-wash illumination
 *   - Storm lightning directional flashes
 *   - Dialable material hooks: Satin Enamel Sheen, 80s Sunset Chrome + 4-pt Star Glints,
 *     Mach 3.2 Leading-Edge Thermal Heat Glow, and Active Optical Stealth Shimmer
 */

export const AIRFRAME_LIGHTING_PRESETS = {
  pacific_dusk: {
    id: 'pacific_dusk',
    label: 'Zone 1: Pacific Dusk',
    nightMix: 0.08,
    sunDir: [-0.66, -0.42, 0.62],
    sunColor: [1.0, 0.84, 0.60],
    sunIntensity: 1.05,
    ambientColor: [0.34, 0.44, 0.58],
    bounceColor: [0.16, 0.30, 0.48],
    navLights: 0.32,
    strobeIntensity: 0.36
  },
  hormuz_noon: {
    id: 'hormuz_noon',
    label: 'Zone 2: Hormuz Gold',
    nightMix: 0.0,
    sunDir: [-0.45, -0.58, 0.68],
    sunColor: [1.0, 0.94, 0.78],
    sunIntensity: 1.18,
    ambientColor: [0.44, 0.48, 0.52],
    bounceColor: [0.22, 0.38, 0.42],
    navLights: 0.14,
    strobeIntensity: 0.20
  },
  arctic_storm: {
    id: 'arctic_storm',
    label: 'Zone 3: Storm Lightning',
    nightMix: 0.46,
    sunDir: [-0.55, -0.35, 0.76],
    sunColor: [0.68, 0.84, 1.0],
    sunIntensity: 0.74,
    ambientColor: [0.24, 0.32, 0.44],
    bounceColor: [0.10, 0.18, 0.28],
    navLights: 0.88,
    strobeIntensity: 0.92
  },
  night_ops: {
    id: 'night_ops',
    label: 'Night Ops (Live Shader)',
    nightMix: 0.92,
    sunDir: [-0.62, -0.45, 0.64],
    sunColor: [0.60, 0.78, 1.0],
    sunIntensity: 0.76,
    ambientColor: [0.13, 0.21, 0.36],
    bounceColor: [0.06, 0.12, 0.24],
    navLights: 1.32,
    strobeIntensity: 1.25
  },
  zone4_crimson: {
    id: 'zone4_crimson',
    label: 'Zone 4: Blood Red',
    nightMix: 0.34,
    sunDir: [-0.68, -0.28, 0.67],
    sunColor: [1.0, 0.44, 0.28],
    sunIntensity: 1.15,
    ambientColor: [0.34, 0.20, 0.24],
    bounceColor: [0.28, 0.10, 0.14],
    navLights: 0.76,
    strobeIntensity: 0.82
  }
};

/**
 * Pixel-measured normalized UV light hardpoints (0..1 sprite space, nose UP: y=0 nose, y=1 tail)
 * and material profiles for all 15 unified USN aircraft sprites.
 */
export const AIRFRAME_LIGHT_RIGS = {
  f14: {
    label: 'F-14A Tomcat (Spread)',
    portTip: [0.02, 0.72],
    stbdTip: [0.98, 0.73],
    strobePos: [0.50, 0.44],
    nozzleL: [0.42, 0.96],
    nozzleR: [0.58, 0.96],
    canopyCenter: [0.50, 0.25],
    glintPts: [[0.05, 0.70], [0.50, 0.24], [0.95, 0.70]],
    defaults: { sheen: 0.48, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.22 }
  },
  f14Swept: {
    label: 'F-14A Tomcat (Swept 68 deg)',
    portTip: [0.03, 0.87],
    stbdTip: [0.97, 0.87],
    strobePos: [0.50, 0.44],
    nozzleL: [0.39, 0.96],
    nozzleR: [0.61, 0.96],
    canopyCenter: [0.50, 0.25],
    glintPts: [[0.06, 0.84], [0.50, 0.24], [0.94, 0.84]],
    defaults: { sheen: 0.52, chrome: 0.0, machHeat: 0.06, stealth: 0.0, burnerMachHeat: 0.36 }
  },
  f14Belly: {
    label: 'F-14A Tomcat (Belly)',
    portTip: [0.02, 0.73],
    stbdTip: [0.98, 0.73],
    strobePos: [0.50, 0.48],
    nozzleL: [0.42, 0.96],
    nozzleR: [0.58, 0.96],
    canopyCenter: [0.50, 0.25],
    glintPts: [[0.05, 0.71], [0.95, 0.71]],
    defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.18 }
  },
  f18: {
    label: 'F/A-18C Hornet',
    portTip: [0.02, 0.71],
    stbdTip: [0.98, 0.71],
    strobePos: [0.50, 0.46],
    nozzleL: [0.45, 0.96],
    nozzleR: [0.55, 0.96],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.05, 0.69], [0.50, 0.25], [0.95, 0.69]],
    defaults: { sheen: 0.48, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.18 }
  },
  a6: {
    label: 'A-6E Intruder',
    portTip: [0.02, 0.66],
    stbdTip: [0.98, 0.66],
    strobePos: [0.50, 0.48],
    nozzleL: [0.42, 0.68],
    nozzleR: [0.58, 0.68],
    canopyCenter: [0.50, 0.24],
    glintPts: [[0.05, 0.65], [0.50, 0.24], [0.95, 0.65]],
    defaults: { sheen: 0.44, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0 }
  },
  ea6b: {
    label: 'EA-6B Prowler',
    portTip: [0.02, 0.66],
    stbdTip: [0.98, 0.66],
    strobePos: [0.50, 0.50],
    nozzleL: [0.43, 0.68],
    nozzleR: [0.57, 0.68],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.05, 0.65], [0.50, 0.25], [0.95, 0.65]],
    defaults: { sheen: 0.45, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0 }
  },
  e2c: {
    label: 'E-2C Hawkeye',
    portTip: [0.02, 0.53],
    stbdTip: [0.98, 0.53],
    strobePos: [0.50, 0.50],
    nozzleL: [0.34, 0.55],
    nozzleR: [0.66, 0.55],
    canopyCenter: [0.50, 0.18],
    glintPts: [[0.50, 0.50], [0.05, 0.53], [0.95, 0.53]],
    defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  },
  s3b: {
    label: 'S-3B Viking',
    portTip: [0.02, 0.65],
    stbdTip: [0.98, 0.65],
    strobePos: [0.50, 0.48],
    nozzleL: [0.38, 0.50],
    nozzleR: [0.62, 0.50],
    canopyCenter: [0.50, 0.22],
    glintPts: [[0.05, 0.64], [0.50, 0.22], [0.95, 0.64]],
    defaults: { sheen: 0.45, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0 }
  },
  seaking: {
    label: 'SH-3H Sea King',
    portTip: [0.04, 0.33],
    stbdTip: [0.96, 0.33],
    strobePos: [0.50, 0.72],
    nozzleL: [0.42, 0.36],
    nozzleR: [0.58, 0.36],
    canopyCenter: [0.50, 0.14],
    glintPts: [[0.50, 0.14]],
    defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  },
  f35: {
    label: 'F-35B Lightning II',
    portTip: [0.03, 0.67],
    stbdTip: [0.97, 0.67],
    strobePos: [0.50, 0.46],
    nozzleL: [0.50, 0.94],
    nozzleR: [0.50, 0.94],
    canopyCenter: [0.50, 0.24],
    glintPts: [[0.06, 0.65], [0.50, 0.24], [0.94, 0.65]],
    defaults: { sheen: 0.56, chrome: 0.04, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.22 }
  },
  f22: {
    label: 'F-22A Raptor',
    portTip: [0.02, 0.69],
    stbdTip: [0.98, 0.70],
    strobePos: [0.50, 0.46],
    nozzleL: [0.45, 0.92],
    nozzleR: [0.55, 0.92],
    canopyCenter: [0.50, 0.24],
    glintPts: [[0.05, 0.68], [0.50, 0.24], [0.95, 0.68]],
    defaults: { sheen: 0.62, chrome: 0.08, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.30 }
  },
  sr71: {
    label: 'SR-71A Blackbird',
    portTip: [0.02, 0.85],
    stbdTip: [0.98, 0.85],
    strobePos: [0.50, 0.48],
    nozzleL: [0.27, 0.91],
    nozzleR: [0.73, 0.91],
    canopyCenter: [0.50, 0.22],
    glintPts: [[0.50, 0.06], [0.27, 0.47], [0.73, 0.47], [0.05, 0.83]],
    defaults: { sheen: 0.68, chrome: 0.12, machHeat: 0.14, stealth: 0.0, burnerMachHeat: 0.78 }
  },
  x29: {
    label: 'X-29A Drifter',
    portTip: [0.04, 0.56],
    stbdTip: [0.96, 0.56],
    strobePos: [0.50, 0.48],
    nozzleL: [0.50, 0.96],
    nozzleR: [0.50, 0.96],
    canopyCenter: [0.50, 0.28],
    glintPts: [[0.06, 0.55], [0.50, 0.28], [0.94, 0.55]],
    defaults: { sheen: 0.58, chrome: 0.04, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.28 }
  },
  ac130: {
    label: 'AC-130H Spectre',
    portTip: [0.02, 0.45],
    stbdTip: [0.98, 0.45],
    strobePos: [0.50, 0.44],
    nozzleL: [0.34, 0.50],
    nozzleR: [0.66, 0.50],
    canopyCenter: [0.50, 0.16],
    glintPts: [[0.04, 0.45], [0.96, 0.45]],
    defaults: { sheen: 0.40, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  },
  s4saucer: {
    label: 'S-4 Sport Model',
    portTip: [0.04, 0.50],
    stbdTip: [0.96, 0.50],
    strobePos: [0.50, 0.50],
    nozzleL: [0.50, 0.50],
    nozzleR: [0.50, 0.50],
    canopyCenter: [0.50, 0.50],
    glintPts: [[0.50, 0.16], [0.22, 0.50], [0.78, 0.50]],
    defaults: { sheen: 0.78, chrome: 0.28, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, disableNav: true }
  },
  // Batch 2A: Core Soviet Air Wing (pixel-measured UV hardpoints)
  mig28: {
    label: 'MiG-28 Aggressor',
    portTip: [0.02, 0.64],
    stbdTip: [0.98, 0.64],
    strobePos: [0.50, 0.48],
    nozzleL: [0.45, 0.96],
    nozzleR: [0.55, 0.96],
    canopyCenter: [0.50, 0.28],
    glintPts: [[0.06, 0.63], [0.50, 0.27], [0.94, 0.63]],
    defaults: { sheen: 0.42, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.18 }
  },
  fishbed: {
    label: 'MiG-21bis Fishbed',
    portTip: [0.02, 0.70],
    stbdTip: [0.98, 0.70],
    strobePos: [0.50, 0.50],
    nozzleL: [0.50, 0.97],
    nozzleR: [0.50, 0.97],
    canopyCenter: [0.50, 0.28],
    glintPts: [[0.08, 0.69], [0.50, 0.28], [0.92, 0.69]],
    defaults: { sheen: 0.64, chrome: 0.06, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.24 }
  },
  frogfoot: {
    label: 'Su-25 Frogfoot',
    portTip: [0.02, 0.65],
    stbdTip: [0.98, 0.65],
    strobePos: [0.50, 0.48],
    nozzleL: [0.44, 0.74],
    nozzleR: [0.56, 0.74],
    canopyCenter: [0.50, 0.25],
    glintPts: [[0.06, 0.64], [0.50, 0.25], [0.94, 0.64]],
    defaults: { sheen: 0.38, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.08 }
  },
  flogger: {
    label: 'MiG-23MLD Flogger',
    portTip: [0.02, 0.70],
    stbdTip: [0.98, 0.70],
    strobePos: [0.50, 0.46],
    nozzleL: [0.50, 0.96],
    nozzleR: [0.50, 0.96],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.06, 0.69], [0.50, 0.26], [0.94, 0.69]],
    defaults: { sheen: 0.40, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.22 }
  },
  foxbat: {
    label: 'MiG-25PD Foxbat',
    portTip: [0.02, 0.71],
    stbdTip: [0.98, 0.71],
    strobePos: [0.50, 0.48],
    nozzleL: [0.44, 0.93],
    nozzleR: [0.56, 0.93],
    canopyCenter: [0.50, 0.27],
    glintPts: [[0.06, 0.70], [0.50, 0.27], [0.94, 0.70]],
    defaults: { sheen: 0.62, chrome: 0.05, machHeat: 0.05, stealth: 0.0, burnerMachHeat: 0.34 }
  },
  flanker: {
    label: 'Su-27 Flanker',
    portTip: [0.02, 0.69],
    stbdTip: [0.98, 0.69],
    strobePos: [0.50, 0.46],
    nozzleL: [0.44, 0.91],
    nozzleR: [0.56, 0.91],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.06, 0.68], [0.50, 0.26], [0.94, 0.68]],
    defaults: { sheen: 0.50, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.24 }
  },
  foxhound: {
    label: 'MiG-31 Foxhound',
    portTip: [0.02, 0.73],
    stbdTip: [0.98, 0.73],
    strobePos: [0.50, 0.48],
    nozzleL: [0.45, 0.94],
    nozzleR: [0.55, 0.94],
    canopyCenter: [0.50, 0.28],
    glintPts: [[0.06, 0.72], [0.50, 0.28], [0.94, 0.72]],
    defaults: { sheen: 0.54, chrome: 0.0, machHeat: 0.04, stealth: 0.0, burnerMachHeat: 0.32 }
  },
  su34: {
    label: 'Su-34 Fullback',
    portTip: [0.02, 0.69],
    stbdTip: [0.98, 0.69],
    strobePos: [0.50, 0.47],
    nozzleL: [0.44, 0.90],
    nozzleR: [0.56, 0.90],
    canopyCenter: [0.50, 0.27],
    glintPts: [[0.06, 0.68], [0.50, 0.27], [0.94, 0.68]],
    defaults: { sheen: 0.48, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.20 }
  },
  backfire: {
    label: 'Tu-22M3 Backfire',
    portTip: [0.02, 0.73],
    stbdTip: [0.98, 0.73],
    strobePos: [0.50, 0.46],
    nozzleL: [0.46, 0.93],
    nozzleR: [0.54, 0.93],
    canopyCenter: [0.50, 0.22],
    glintPts: [[0.06, 0.72], [0.50, 0.22], [0.94, 0.72]],
    defaults: { sheen: 0.50, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.24 }
  },
  bear: {
    label: 'Tu-95 Bear-D',
    portTip: [0.02, 0.60],
    stbdTip: [0.98, 0.60],
    strobePos: [0.50, 0.44],
    nozzleL: [0.35, 0.42],
    nozzleR: [0.65, 0.42],
    canopyCenter: [0.50, 0.16],
    glintPts: [[0.05, 0.59], [0.95, 0.59]],
    defaults: { sheen: 0.58, chrome: 0.04, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  },
  mainstay: {
    label: 'A-50 Mainstay',
    portTip: [0.02, 0.59],
    stbdTip: [0.98, 0.59],
    strobePos: [0.50, 0.50],
    nozzleL: [0.36, 0.40],
    nozzleR: [0.64, 0.40],
    canopyCenter: [0.50, 0.16],
    glintPts: [[0.05, 0.58], [0.50, 0.50], [0.95, 0.58]],
    defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0 }
  },
  blackjack: {
    label: 'Tu-160 Blackjack',
    portTip: [0.02, 0.71],
    stbdTip: [0.98, 0.71],
    strobePos: [0.50, 0.46],
    nozzleL: [0.40, 0.74],
    nozzleR: [0.60, 0.74],
    canopyCenter: [0.50, 0.19],
    glintPts: [[0.05, 0.70], [0.50, 0.19], [0.95, 0.70]],
    defaults: { sheen: 0.54, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.28 }
  },
  // Batch 2B: Soviet Rotorcraft, VTOL & Black-Project Aircraft (pixel-measured UV hardpoints)
  ka50: {
    label: 'Ka-50 Black Shark',
    portTip: [0.02, 0.44],
    stbdTip: [0.98, 0.44],
    strobePos: [0.50, 0.72],
    nozzleL: [0.36, 0.52],
    nozzleR: [0.64, 0.52],
    canopyCenter: [0.50, 0.24],
    glintPts: [[0.06, 0.44], [0.50, 0.24], [0.94, 0.44]],
    defaults: { sheen: 0.36, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  },
  yak38Forger: {
    label: 'Yak-38 Forger',
    portTip: [0.02, 0.68],
    stbdTip: [0.98, 0.68],
    strobePos: [0.50, 0.48],
    nozzleL: [0.44, 0.68],
    nozzleR: [0.56, 0.68],
    canopyCenter: [0.50, 0.25],
    glintPts: [[0.06, 0.67], [0.50, 0.25], [0.94, 0.67]],
    defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.12 }
  },
  hind: {
    label: 'Mi-24V Hind-E',
    portTip: [0.02, 0.50],
    stbdTip: [0.98, 0.49],
    strobePos: [0.50, 0.74],
    nozzleL: [0.40, 0.40],
    nozzleR: [0.60, 0.40],
    canopyCenter: [0.50, 0.20],
    glintPts: [[0.06, 0.49], [0.50, 0.20], [0.94, 0.49]],
    defaults: { sheen: 0.38, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  },
  freestyle: {
    label: 'Yak-141 Freestyle',
    portTip: [0.02, 0.69],
    stbdTip: [0.98, 0.69],
    strobePos: [0.50, 0.46],
    nozzleL: [0.50, 0.92],
    nozzleR: [0.50, 0.92],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.06, 0.68], [0.50, 0.26], [0.94, 0.68]],
    defaults: { sheen: 0.48, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.22 }
  },
  felon: {
    label: 'Su-57 Felon',
    portTip: [0.02, 0.72],
    stbdTip: [0.98, 0.72],
    strobePos: [0.50, 0.46],
    nozzleL: [0.43, 0.90],
    nozzleR: [0.57, 0.90],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.06, 0.71], [0.50, 0.26], [0.94, 0.71]],
    defaults: { sheen: 0.52, chrome: 0.0, machHeat: 0.0, stealth: 0.14, burnerMachHeat: 0.24 }
  },
  mig144: {
    label: 'MiG 1.44 Flatpack',
    portTip: [0.02, 0.76],
    stbdTip: [0.98, 0.76],
    strobePos: [0.50, 0.48],
    nozzleL: [0.45, 0.92],
    nozzleR: [0.55, 0.92],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.06, 0.75], [0.50, 0.26], [0.94, 0.75]],
    defaults: { sheen: 0.56, chrome: 0.02, machHeat: 0.0, stealth: 0.08, burnerMachHeat: 0.26 }
  },
  berkut: {
    label: 'Su-47 Berkut',
    portTip: [0.02, 0.56],
    stbdTip: [0.98, 0.56],
    strobePos: [0.50, 0.48],
    nozzleL: [0.46, 0.93],
    nozzleR: [0.54, 0.93],
    canopyCenter: [0.50, 0.26],
    glintPts: [[0.06, 0.55], [0.50, 0.26], [0.94, 0.55]],
    defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.10, burnerMachHeat: 0.26 }
  },
  firefox: {
    label: 'MiG-31 Firefox',
    portTip: [0.02, 0.79],
    stbdTip: [0.98, 0.79],
    strobePos: [0.50, 0.48],
    nozzleL: [0.44, 0.91],
    nozzleR: [0.56, 0.91],
    canopyCenter: [0.50, 0.24],
    glintPts: [[0.06, 0.78], [0.50, 0.24], [0.94, 0.78]],
    defaults: { sheen: 0.52, chrome: 0.04, machHeat: 0.12, stealth: 0.18, burnerMachHeat: 0.44 }
  },
  mig41: {
    label: 'MiG-41 PAK DP',
    portTip: [0.02, 0.82],
    stbdTip: [0.98, 0.82],
    strobePos: [0.50, 0.48],
    nozzleL: [0.44, 0.92],
    nozzleR: [0.56, 0.92],
    canopyCenter: [0.50, 0.25],
    glintPts: [[0.06, 0.81], [0.50, 0.25], [0.94, 0.81]],
    defaults: { sheen: 0.56, chrome: 0.04, machHeat: 0.10, stealth: 0.14, burnerMachHeat: 0.42 }
  },
  tsybinRsr: {
    label: 'Tsybin RSR',
    portTip: [0.02, 0.74],
    stbdTip: [0.98, 0.74],
    strobePos: [0.50, 0.48],
    nozzleL: [0.27, 0.78],
    nozzleR: [0.73, 0.78],
    canopyCenter: [0.50, 0.22],
    glintPts: [[0.06, 0.73], [0.50, 0.22], [0.94, 0.73]],
    defaults: { sheen: 0.68, chrome: 0.08, machHeat: 0.10, stealth: 0.0, burnerMachHeat: 0.36 }
  },
  buran: {
    label: 'Buran OK-1K1',
    portTip: [0.02, 0.76],
    stbdTip: [0.98, 0.76],
    strobePos: [0.50, 0.46],
    nozzleL: [0.44, 0.94],
    nozzleR: [0.56, 0.94],
    canopyCenter: [0.50, 0.19],
    glintPts: [[0.05, 0.75], [0.50, 0.19], [0.95, 0.75]],
    defaults: { sheen: 0.48, chrome: 0.0, machHeat: 0.14, stealth: 0.0, burnerMachHeat: 0.38 }
  },
  halo: {
    label: 'Mi-26 Halo',
    portTip: [0.02, 0.46],
    stbdTip: [0.98, 0.46],
    strobePos: [0.50, 0.72],
    nozzleL: [0.40, 0.36],
    nozzleR: [0.60, 0.36],
    canopyCenter: [0.50, 0.14],
    glintPts: [[0.06, 0.46], [0.50, 0.14], [0.94, 0.46]],
    defaults: { sheen: 0.42, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.0, isProp: true }
  }
};

const DEFAULT_RIG = {
  label: 'Generic Aircraft',
  portTip: [0.05, 0.68],
  stbdTip: [0.95, 0.68],
  strobePos: [0.50, 0.46],
  nozzleL: [0.44, 0.94],
  nozzleR: [0.56, 0.94],
  canopyCenter: [0.50, 0.26],
  glintPts: [[0.50, 0.26]],
  defaults: { sheen: 0.46, chrome: 0.0, machHeat: 0.0, stealth: 0.0, burnerMachHeat: 0.15 }
};

export function resolveAirframeLightRig(spriteKey) {
  if (!spriteKey) return DEFAULT_RIG;
  if (AIRFRAME_LIGHT_RIGS[spriteKey]) return AIRFRAME_LIGHT_RIGS[spriteKey];
  const clean = String(spriteKey).replace(/Night$/, '');
  return AIRFRAME_LIGHT_RIGS[clean] || DEFAULT_RIG;
}

export function resolveZoneLightingPreset({ theme = 'pacific', threatLvl = 0, isNightOps = false } = {}) {
  if (isNightOps) return AIRFRAME_LIGHTING_PRESETS.night_ops;
  if (theme === 'hormuz' || theme === 'miramar' || theme === 'chinalake') {
    return AIRFRAME_LIGHTING_PRESETS.hormuz_noon;
  }
  if (threatLvl >= 3) return AIRFRAME_LIGHTING_PRESETS.zone4_crimson;
  if (threatLvl === 2) return AIRFRAME_LIGHTING_PRESETS.arctic_storm;
  return AIRFRAME_LIGHTING_PRESETS.pacific_dusk;
}

export const AIRFRAME_VERT_GLSL300 = `#version 300 es
precision highp float;
in vec2 aPos;
in vec2 aUv;
out vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const AIRFRAME_FRAG_GLSL300 = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTex;
uniform vec2 uTexSize;
uniform float uTime;
uniform float uHeading;       // radians, 0 = nose UP
uniform float uBank;          // -1.0 (roll left) .. +1.0 (roll right)
uniform float uNightMix;      // 0.0 day .. 1.0 full night ops
uniform vec3 uSunDir;         // world-space normalized sun/moon vector
uniform vec3 uSunColor;
uniform float uSunIntensity;
uniform vec3 uAmbientColor;
uniform vec3 uBounceColor;

uniform float uSheen;         // 0..1 naval enamel specular sheen
uniform float uChrome;        // 0..1 80s sunset airbrush chrome reflection
uniform float uMachHeat;      // 0..1 kinetic leading-edge heat glow
uniform float uStealth;       // 0..1 active optical stealth shimmer
uniform float uNavIntensity;  // 0..1.6 red/green wingtip nav light spill
uniform float uStrobeFlash;   // 0..1 instantaneous fuselage anti-collision flash
uniform float uBurner;        // 0..1 live afterburner nozzle spill onto tail
uniform float uLightning;     // 0..1 storm lightning flash
uniform vec3 uLightningDir;

uniform vec2 uPortTip;        // UV of port (left) red wingtip beacon
uniform vec2 uStbdTip;        // UV of starboard (right) green wingtip beacon
uniform vec2 uStrobePos;      // UV of dorsal fuselage anti-collision strobe
uniform vec2 uNozzleL;        // UV of port exhaust nozzle
uniform vec2 uNozzleR;        // UV of starboard exhaust nozzle
uniform vec2 uCanopyCenter;   // UV of cockpit canopy

float luma(vec3 c) {
  return dot(c, vec3(0.299, 0.587, 0.114));
}

// 80s Sunset / Ocean procedural MatCap reflection for chrome & glossy enamel
vec3 sampleChromeEnv(vec3 refDir, float nightMix) {
  float elev = clamp(refDir.y * 0.5 + 0.5, 0.0, 1.0);
  float horiz = exp(-abs(refDir.y) * 5.2);
  float sunAlign = max(0.0, dot(normalize(refDir), normalize(uSunDir)));

  vec3 daySky   = mix(vec3(0.32, 0.50, 0.86), vec3(1.00, 0.84, 0.66), smoothstep(0.45, 0.95, elev));
  vec3 dayHoriz = vec3(1.00, 0.68, 0.36);
  vec3 dayOcean = mix(vec3(0.14, 0.16, 0.38), vec3(0.46, 0.30, 0.72), smoothstep(0.0, 0.5, elev));
  vec3 dayEnv   = mix(dayOcean, daySky, smoothstep(0.38, 0.62, elev)) + dayHoriz * horiz * 0.72;
  dayEnv += vec3(1.0, 0.95, 0.84) * pow(sunAlign, 18.0) * 1.45;

  vec3 nightEnv = mix(vec3(0.04, 0.08, 0.18), vec3(0.24, 0.42, 0.68), elev);
  nightEnv += vec3(0.55, 0.82, 1.0) * horiz * 0.42 + vec3(0.85, 0.94, 1.0) * pow(sunAlign, 22.0) * 1.1;

  return mix(dayEnv, nightEnv, nightMix);
}

// Soft radial + normal-aware local point light on the airframe surface
vec3 evalAirframePointLight(vec2 uv, vec3 localN, vec2 lightUv, vec3 lightCol, float radius, float power) {
  vec2 d = uv - lightUv;
  float dist = length(d);
  float atten = exp(-dist * dist / (radius * radius));
  vec3 L = normalize(vec3(lightUv - uv, 0.095));
  float ndl = max(0.18, dot(localN, L) * 0.82 + 0.28);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(0.0, dot(localN, H)), 14.0) * 0.55;
  return lightCol * (atten * power * (ndl + spec));
}

void main() {
  vec2 sampleUv = vUv;
  if (uStealth > 0.01) {
    float wave = sin(vUv.y * 46.0 - uTime * 7.0) * cos(vUv.x * 38.0 + uTime * 4.0);
    sampleUv += vec2(wave, -wave * 0.5) * 0.0022 * uStealth;
  }

  vec4 tex = texture(uTex, sampleUv);
  if (tex.a < 0.02) discard;

  vec2 px = 1.0 / max(uTexSize, vec2(1.0));

  // 1. Macro 2.5D curvature bevel normal derived automatically from alpha silhouette (fast 8-tap ring)
  vec2 bevelGrad = vec2(0.0);
  float alphaSum = 0.0;
  for (int i = 0; i < 8; i++) {
    float ang = float(i) * 0.78539816;
    vec2 dir = vec2(cos(ang), sin(ang));
    float a = texture(uTex, sampleUv + dir * px * 5.0).a;
    bevelGrad -= dir * a;
    alphaSum += a;
  }
  float edgeProx = clamp(1.0 - alphaSum / 8.0, 0.0, 1.0);

  float spineX = clamp((sampleUv.x - 0.5) * 2.2, -1.0, 1.0);
  vec2 macroN = bevelGrad * 0.52 + vec2(spineX * 0.24, (sampleUv.y - 0.5) * 0.08);

  // 2. Micro panel-seam & rivet normal via fast 4-tap central-difference luminance gradient
  float tc = luma(texture(uTex, sampleUv + px * vec2( 0.0, -1.0)).rgb);
  float ml = luma(texture(uTex, sampleUv + px * vec2(-1.0,  0.0)).rgb);
  float mr = luma(texture(uTex, sampleUv + px * vec2( 1.0,  0.0)).rgb);
  float bc = luma(texture(uTex, sampleUv + px * vec2( 0.0,  1.0)).rgb);
  float gx = (mr - ml) * 2.4;
  float gy = (bc - tc) * 2.4;
  vec2 microN = vec2(-gx, -gy) * mix(1.35, 0.28, uChrome);

  // Detect amber/gold cockpit glass for extra canopy specular gloss & night instrument glow
  float canopyDist = length((sampleUv - uCanopyCenter) * vec2(2.6, 1.15));
  float warmAmber = smoothstep(0.10, 0.32, tex.r - tex.b) * smoothstep(0.28, 0.65, tex.r);
  float canopyMask = clamp(warmAmber * (1.0 - smoothstep(0.12, 0.28, canopyDist)), 0.0, 1.0);
  vec2 canopyDome = (sampleUv - uCanopyCenter) * vec2(4.2, 1.6) * canopyMask;

  vec3 localN = normalize(vec3(macroN + microN + canopyDome, 1.0));

  // 3. Rotate derived normal in true 3D by live aircraft bank/roll and heading
  float bankAngle = uBank * 0.96;
  float cb = cos(bankAngle);
  float sb = sin(bankAngle);
  vec3 rolledN = vec3(
    localN.x * cb + localN.z * sb,
    localN.y,
    -localN.x * sb + localN.z * cb
  );

  float ch = cos(uHeading);
  float sh = sin(uHeading);
  vec3 worldN = normalize(vec3(
    rolledN.x * ch - rolledN.y * sh,
    rolledN.x * sh + rolledN.y * ch,
    rolledN.z
  ));

  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 Lsun = normalize(uSunDir);
  vec3 Hsun = normalize(Lsun + V);

  // 4. Primary Directional Sun / Moon Lighting + Ocean Bounce + Fresnel Rim
  float ndl = max(0.0, dot(worldN, Lsun));
  float wrapNdl = clamp((dot(worldN, Lsun) + 0.32) / 1.32, 0.0, 1.0);
  float fresnel = pow(1.0 - max(0.0, dot(worldN, V)), 2.6);

  vec3 baseAlb = tex.rgb;
  vec3 nightTintedAlb = mix(baseAlb, baseAlb * vec3(0.72, 0.84, 1.16), uNightMix * (1.0 - canopyMask * 0.85));

  vec3 diffuseLight = uAmbientColor * mix(1.0, 0.82, uNightMix)
                    + uSunColor * (wrapNdl * uSunIntensity)
                    + uBounceColor * (max(0.0, -dot(worldN, Lsun)) * 0.55 + fresnel * 0.40);

  vec3 lit = nightTintedAlb * diffuseLight;

  float specExp = mix(24.0, 72.0, canopyMask);
  float specPow = pow(max(0.0, dot(worldN, Hsun)), specExp);
  float specGain = mix(uSheen * 0.72, 1.45, canopyMask);
  lit += uSunColor * specPow * specGain * uSunIntensity;

  float rimCatch = fresnel * smoothstep(0.05, 0.75, ndl + 0.25) * (0.45 + edgeProx * 0.85);
  lit += uSunColor * rimCatch * (0.55 + uSheen * 0.55) * uSunIntensity;

  // 5. Dialable 80s VHS Airbrush Chrome Reflection
  if (uChrome > 0.005) {
    vec3 refDir = reflect(-V, worldN);
    vec3 envCol = sampleChromeEnv(refDir, uNightMix);
    float metalLuma = mix(0.45, 1.18, luma(baseAlb));
    float inkKeep = smoothstep(0.10, 0.28, luma(baseAlb));
    vec3 chromeSurface = envCol * metalLuma * mix(vec3(0.18), vec3(1.0), inkKeep);
    chromeSurface = mix(chromeSurface, envCol * vec3(1.25, 0.68, 0.92), canopyMask * 0.65);
    float chromeBlend = uChrome * mix(0.62, 0.95, 0.35 + fresnel * 0.65);
    lit = mix(lit, chromeSurface, chromeBlend);
  }

  // 6. Real-Time Local Airframe Lights (Turn-Reactive Red Port / Green Starboard Wingtips + Strobe + Burner + Canopy)
  if (uNavIntensity > 0.01) {
    float navPulse = 0.88 + 0.12 * sin(uTime * 3.8);
    // Turn-direction indicator: banking LEFT brightens Port RED & dims Starboard GREEN (and vice versa!)
    float turnLeft = clamp(-uBank, 0.0, 1.0);
    float turnRight = clamp(uBank, 0.0, 1.0);
    float portTurnGain = 1.0 + turnLeft * 1.25 - turnRight * 0.58;
    float stbdTurnGain = 1.0 + turnRight * 1.25 - turnLeft * 0.58;
    vec3 redSpill = evalAirframePointLight(sampleUv, localN, uPortTip, vec3(1.0, 0.14, 0.20), 0.25 + turnLeft * 0.06, uNavIntensity * 1.15 * navPulse * portTurnGain);
    vec3 grnSpill = evalAirframePointLight(sampleUv, localN, uStbdTip, vec3(0.10, 1.0, 0.46), 0.25 + turnRight * 0.06, uNavIntensity * 1.15 * navPulse * stbdTurnGain);
    float portCore = exp(-dot(sampleUv - uPortTip, sampleUv - uPortTip) / 0.00030);
    float stbdCore = exp(-dot(sampleUv - uStbdTip, sampleUv - uStbdTip) / 0.00030);
    lit += (redSpill + grnSpill) * (0.35 + baseAlb * 0.85);
    lit += vec3(1.0, 0.28, 0.34) * portCore * uNavIntensity * 1.45 * portTurnGain;
    lit += vec3(0.28, 1.0, 0.62) * stbdCore * uNavIntensity * 1.45 * stbdTurnGain;
  }

  if (uStrobeFlash > 0.01) {
    vec3 strobeSpill = evalAirframePointLight(sampleUv, localN, uStrobePos, vec3(1.0, 0.92, 0.86), 0.34, uStrobeFlash * 1.35);
    float strobeCore = exp(-dot(sampleUv - uStrobePos, sampleUv - uStrobePos) / 0.00032);
    lit += strobeSpill * (0.30 + baseAlb * 0.90) + vec3(1.0, 0.96, 0.92) * strobeCore * uStrobeFlash * 2.1;
  }

  if (uNightMix > 0.05 && canopyMask > 0.05) {
    lit += vec3(1.0, 0.62, 0.18) * canopyMask * uNightMix * 0.58;
  }

  if (uBurner > 0.01) {
    float flicker = 0.88 + 0.12 * sin(uTime * 42.0) * cos(uTime * 19.0);
    vec3 abCol = mix(vec3(1.0, 0.52, 0.16), vec3(0.36, 0.74, 1.0), 0.45);
    vec3 spillL = evalAirframePointLight(sampleUv, localN, uNozzleL, abCol, 0.22, uBurner * 1.05 * flicker);
    vec3 spillR = evalAirframePointLight(sampleUv, localN, uNozzleR, abCol, 0.22, uBurner * 1.05 * flicker);
    lit += (spillL + spillR) * (0.28 + baseAlb * 0.92);
  }

  if (uLightning > 0.01) {
    vec3 Lbolt = normalize(uLightningDir);
    float lNdl = max(0.12, dot(worldN, Lbolt));
    float lSpec = pow(max(0.0, dot(worldN, normalize(Lbolt + V))), 18.0);
    lit += vec3(0.76, 0.90, 1.0) * uLightning * (baseAlb * lNdl * 1.65 + lSpec * (0.85 + uSheen));
  }

  // 7. Mach Leading-Edge Thermal Heat Glow
  if (uMachHeat > 0.01) {
    float leadingEdge = clamp(-bevelGrad.y * 0.75 + smoothstep(0.32, 0.04, sampleUv.y) * 0.85, 0.0, 1.0) * edgeProx;
    float heatMask = clamp(leadingEdge * 1.35 + smoothstep(0.18, 0.02, sampleUv.y) * 0.65, 0.0, 1.0);
    float pulse = 0.90 + 0.10 * sin(uTime * 14.0 + sampleUv.y * 12.0);
    vec3 heatCol = mix(vec3(1.0, 0.28, 0.04), vec3(1.0, 0.84, 0.42), heatMask * uMachHeat);
    lit += heatCol * heatMask * uMachHeat * 1.25 * pulse;
  }

  // 8. Active Optical Stealth Shimmer
  float outAlpha = tex.a;
  if (uStealth > 0.01) {
    float hexBand = 0.5 + 0.5 * sin((sampleUv.x * 26.0 + sampleUv.y * 26.0) - uTime * 5.2);
    float shimmerEdge = (fresnel * 1.15 + edgeProx * 0.85) * (0.45 + 0.55 * hexBand);
    lit = mix(lit, lit * vec3(0.45, 0.72, 0.95) + vec3(0.20, 0.85, 1.0) * shimmerEdge * 1.35, uStealth * 0.78);
    outAlpha *= mix(1.0, 0.34 + shimmerEdge * 0.55, uStealth);
  }

  lit = lit / (vec3(1.0) + lit * 0.18);
  fragColor = vec4(lit, outAlpha);
}
`;

/**
 * Computes turn-direction brightening & dimming gains for Port (RED) and Starboard (GREEN)
 * wingtip nav beacons: banking LEFT brightens Port RED and dims Starboard GREEN; banking RIGHT
 * brightens Starboard GREEN and dims Port RED.
 */
export function computeTurnBeaconGains(bank = 0) {
  const b = Math.max(-1, Math.min(1, Number(bank) || 0));
  const turnLeft = Math.max(0, -b);
  const turnRight = Math.max(0, b);
  return {
    port: Math.max(0.28, 1.0 + turnLeft * 1.25 - turnRight * 0.58),
    stbd: Math.max(0.28, 1.0 + turnRight * 1.25 - turnLeft * 0.58)
  };
}

/**
 * Computes an instantaneous double-flash aviation anti-collision strobe curve (0..1).
 */
export function sampleAviationStrobe(timeSec) {
  const cycle = ((timeSec % 1.45) + 1.45) % 1.45;
  const p1 = Math.exp(-Math.pow((cycle - 0.12) / 0.032, 2));
  const p2 = Math.exp(-Math.pow((cycle - 0.28) / 0.032, 2)) * 0.85;
  return Math.min(1, p1 + p2);
}

/**
 * Computes specular starburst flash intensity when a wingtip or canopy crest sweeps
 * across the sun vector during a roll.
 */
export function computeSunGlintTrigger({ bank = 0, heading = 0, sunDir = [-0.66, -0.42, 0.62], chrome = 0, sheen = 0.5 } = {}) {
  const bankAng = bank * 0.96;
  const nx = Math.sin(bankAng);
  const nz = Math.cos(bankAng);
  const wx = nx * Math.cos(heading);
  const wy = nx * Math.sin(heading);
  const len = Math.hypot(sunDir[0], sunDir[1], sunDir[2]) || 1;
  const sx = sunDir[0] / len;
  const sy = sunDir[1] / len;
  const sz = sunDir[2] / len;
  const hx = sx;
  const hy = sy;
  const hz = sz + 1;
  const hLen = Math.hypot(hx, hy, hz) || 1;
  const align = Math.max(0, (wx * hx + wy * hy + nz * hz) / hLen);
  const sparkle = Math.pow(align, 14) * (0.28 + sheen * 0.45 + chrome * 1.15);
  return Math.min(1, sparkle);
}

/**
 * Draws a tapered 35mm optical anamorphic 4-point starburst flare (for nav beacons, strobes, and chrome edge glints).
 */
export function drawOpticalStarFlare(ctx, x, y, radius, alpha, col) {
  if (!ctx || alpha < 0.04 || radius < 1) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, alpha);
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.72);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.32, col);
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.72, 0, Math.PI * 2);
  ctx.fill();

  const drawSpike = (rx, ry, thick) => {
    const sg = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.92)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.moveTo(x - rx, y - ry);
    ctx.lineTo(x - ry * thick, y + rx * thick);
    ctx.lineTo(x + rx, y + ry);
    ctx.lineTo(x + ry * thick, y - rx * thick);
    ctx.closePath();
    ctx.fill();
  };
  drawSpike(radius * 1.05, 0, 0.08);
  drawSpike(0, radius * 0.85, 0.08);
  ctx.restore();
}

/**
 * Creates an offscreen WebGL2 GLSL300 airframe lighting renderer that shades any sprite
 * on GPU and blits seamlessly into a 2D canvas context while preserving exact Z-order.
 */
export function createAirframeLightingRenderer({ maxDim = 256 } = {}) {
  let canvas = null;
  let gl = null;
  let program = null;
  let vao = null;
  let uLoc = null;
  let initialized = false;
  let ready = false;
  const texCache = new WeakMap();

  function compile(glCtx, type, src) {
    const sh = glCtx.createShader(type);
    glCtx.shaderSource(sh, src);
    glCtx.compileShader(sh);
    if (!glCtx.getShaderParameter(sh, glCtx.COMPILE_STATUS)) {
      glCtx.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function ensureInit() {
    if (initialized) return ready;
    initialized = true;
    if (typeof document === 'undefined') return false;
    try {
      canvas = document.createElement('canvas');
      canvas.width = maxDim;
      canvas.height = maxDim;
      gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: false,
        antialias: true,
        preserveDrawingBuffer: true
      });
      if (!gl) return false;

      const vs = compile(gl, gl.VERTEX_SHADER, AIRFRAME_VERT_GLSL300);
      const fs = compile(gl, gl.FRAGMENT_SHADER, AIRFRAME_FRAG_GLSL300);
      if (!vs || !fs) return false;

      program = gl.createProgram();
      gl.attachShader(program, vs);
      gl.attachShader(program, fs);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        program = null;
        return false;
      }

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1, 0, 1,
         1, -1, 1, 1,
        -1,  1, 0, 0,
         1,  1, 1, 0
      ]), gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(program, 'aPos');
      const aUv = gl.getAttribLocation(program, 'aUv');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
      gl.enableVertexAttribArray(aUv);
      gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

      uLoc = {};
      const names = [
        'uTex', 'uTexSize', 'uTime', 'uHeading', 'uBank', 'uNightMix',
        'uSunDir', 'uSunColor', 'uSunIntensity', 'uAmbientColor', 'uBounceColor',
        'uSheen', 'uChrome', 'uMachHeat', 'uStealth', 'uNavIntensity',
        'uStrobeFlash', 'uBurner', 'uLightning', 'uLightningDir',
        'uPortTip', 'uStbdTip', 'uStrobePos', 'uNozzleL', 'uNozzleR', 'uCanopyCenter'
      ];
      for (const n of names) uLoc[n] = gl.getUniformLocation(program, n);

      ready = true;
      return true;
    } catch {
      ready = false;
      return false;
    }
  }

  function getOrUploadTexture(img) {
    if (!gl || !img) return null;
    const nw = img.naturalWidth || img.width || 0;
    const nh = img.naturalHeight || img.height || 0;
    if (nw <= 0 || nh <= 0) return null;
    let entry = texCache.get(img);
    if (entry && entry.w === nw && entry.h === nh) return entry;
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    entry = { tex, w: nw, h: nh };
    texCache.set(img, entry);
    return entry;
  }

  /**
   * Renders a shaded aircraft sprite into the caller's active Canvas2D transform
   * centered at (0, 0) with dimensions (w, h), plus optional optical wingtip/strobe flares.
   * Returns true if WebGL2 rendering succeeded, false if caller should fall back to 2D.
   */
  function drawShadedSprite(ctx, img, w, h, opts = {}) {
    if (!ctx || !img || !ensureInit()) return false;
    const texInfo = getOrUploadTexture(img);
    if (!texInfo) return false;

    const rig = resolveAirframeLightRig(opts.spriteKey);
    const preset = opts.preset
      || (opts.presetId && AIRFRAME_LIGHTING_PRESETS[opts.presetId])
      || resolveZoneLightingPreset({
        theme: opts.theme || 'pacific',
        threatLvl: opts.threatLvl || 0,
        isNightOps: Boolean(opts.isNightOps)
      });

    const bank = Math.max(-1, Math.min(1, Number(opts.bank) || 0));
    const heading = Number.isFinite(opts.heading) ? opts.heading : 0;
    const time = Number.isFinite(opts.time) ? opts.time : 0;
    const isSuper = Boolean(opts.isSuper);
    const abOn = Boolean(opts.abOn);
    const nightMix = Number.isFinite(opts.nightMix) ? opts.nightMix : (isSuper ? preset.nightMix * 0.25 : preset.nightMix);

    const sheen = Number.isFinite(opts.sheen) ? opts.sheen : rig.defaults.sheen;
    const chrome = Number.isFinite(opts.chrome) ? opts.chrome : rig.defaults.chrome;
    const stealth = Number.isFinite(opts.stealth) ? opts.stealth : rig.defaults.stealth;
    const baseHeat = Number.isFinite(opts.machHeat)
      ? opts.machHeat
      : (rig.defaults.machHeat + (abOn ? (rig.defaults.burnerMachHeat || 0) : 0));

    const navAllowed = !rig.defaults.disableNav && !isSuper && opts.navLights !== false;
    const navIntensity = navAllowed
      ? (Number.isFinite(opts.navIntensity) ? opts.navIntensity : preset.navLights)
      : 0;
    const strobeFlash = navAllowed
      ? sampleAviationStrobe(time) * (preset.strobeIntensity || 0.4)
      : 0;
    const burnerWash = (abOn && !rig.defaults.isProp && !rig.defaults.disableNav) ? 0.92 : 0.0;
    const lightning = Math.max(0, Math.min(1.5, Number(opts.lightning) || 0));
    const lightningDir = Array.isArray(opts.lightningDir) ? opts.lightningDir : [0.55, -0.45, 0.68];

    // Render into top-left sub-rect of fixed maxDim x maxDim WebGL2 backbuffer (zero per-frame buffer reallocation!)
    const scale = Math.min(1, maxDim / Math.max(1, texInfo.w, texInfo.h));
    const rw = Math.max(32, Math.min(maxDim, Math.round(texInfo.w * scale)));
    const rh = Math.max(32, Math.min(maxDim, Math.round(texInfo.h * scale)));

    gl.enable(gl.SCISSOR_TEST);
    gl.scissor(0, maxDim - rh, rw, rh);
    gl.viewport(0, maxDim - rh, rw, rh);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);

    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texInfo.tex);

    gl.uniform1i(uLoc.uTex, 0);
    gl.uniform2f(uLoc.uTexSize, texInfo.w, texInfo.h);
    gl.uniform1f(uLoc.uTime, time);
    gl.uniform1f(uLoc.uHeading, heading);
    gl.uniform1f(uLoc.uBank, bank);
    gl.uniform1f(uLoc.uNightMix, nightMix);
    gl.uniform3fv(uLoc.uSunDir, preset.sunDir);
    gl.uniform3fv(uLoc.uSunColor, preset.sunColor);
    gl.uniform1f(uLoc.uSunIntensity, preset.sunIntensity);
    gl.uniform3fv(uLoc.uAmbientColor, preset.ambientColor);
    gl.uniform3fv(uLoc.uBounceColor, preset.bounceColor);
    gl.uniform1f(uLoc.uSheen, sheen);
    gl.uniform1f(uLoc.uChrome, chrome);
    gl.uniform1f(uLoc.uMachHeat, Math.min(1, baseHeat));
    gl.uniform1f(uLoc.uStealth, stealth);
    gl.uniform1f(uLoc.uNavIntensity, navIntensity);
    gl.uniform1f(uLoc.uStrobeFlash, strobeFlash);
    gl.uniform1f(uLoc.uBurner, burnerWash);
    gl.uniform1f(uLoc.uLightning, lightning);
    gl.uniform3fv(uLoc.uLightningDir, lightningDir);
    gl.uniform2fv(uLoc.uPortTip, rig.portTip);
    gl.uniform2fv(uLoc.uStbdTip, rig.stbdTip);
    gl.uniform2fv(uLoc.uStrobePos, rig.strobePos);
    gl.uniform2fv(uLoc.uNozzleL, rig.nozzleL);
    gl.uniform2fv(uLoc.uNozzleR, rig.nozzleR);
    gl.uniform2fv(uLoc.uCanopyCenter, rig.canopyCenter);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.SCISSOR_TEST);

    ctx.drawImage(canvas, 0, 0, rw, rh, -w * 0.5, -h * 0.5, w, h);

    // Optional tapered optical flares anchored in sprite-local space
    if (opts.drawFlares !== false) {
      const flareScale = Math.max(5.5, Math.min(16, Math.max(w, h) * 0.14));
      if (navIntensity > 0.14) {
        const px = (rig.portTip[0] - 0.5) * w;
        const py = (rig.portTip[1] - 0.5) * h;
        const sx = (rig.stbdTip[0] - 0.5) * w;
        const sy = (rig.stbdTip[1] - 0.5) * h;
        const gains = computeTurnBeaconGains(bank);
        const portAlpha = Math.min(0.98, navIntensity * 0.62 * gains.port);
        const stbdAlpha = Math.min(0.98, navIntensity * 0.62 * gains.stbd);
        const portRad = flareScale * (0.62 + navIntensity * 0.34) * (0.72 + gains.port * 0.34);
        const stbdRad = flareScale * (0.62 + navIntensity * 0.34) * (0.72 + gains.stbd * 0.34);
        drawOpticalStarFlare(ctx, px, py, portRad, portAlpha, 'rgba(255, 42, 58, 0.90)');
        drawOpticalStarFlare(ctx, sx, sy, stbdRad, stbdAlpha, 'rgba(28, 255, 118, 0.90)');
      }
      if (strobeFlash > 0.18) {
        const bx = (rig.strobePos[0] - 0.5) * w;
        const by = (rig.strobePos[1] - 0.5) * h;
        drawOpticalStarFlare(ctx, bx, by, flareScale * 1.25 * strobeFlash, strobeFlash * 0.9, 'rgba(255, 242, 226, 0.9)');
      }
      // Subtle banking sun-glint flash on canopy or leading wing edge
      const glintBase = (0.14 + sheen * 0.32 + chrome * 1.1) * (1 - nightMix * 0.6);
      if (glintBase > 0.25 && Math.abs(bank) > 0.22 && Array.isArray(rig.glintPts)) {
        for (let gi = 0; gi < rig.glintPts.length; gi++) {
          const pt = rig.glintPts[gi];
          const bankTarget = (pt[0] - 0.5) * 1.3;
          const align = Math.exp(-Math.pow((bank - bankTarget) / 0.26, 2));
          const sparkle = align * glintBase;
          if (sparkle > 0.36) {
            const gx = (pt[0] - 0.5) * w;
            const gy = (pt[1] - 0.5) * h;
            drawOpticalStarFlare(ctx, gx, gy, flareScale * 1.15 * sparkle, (sparkle - 0.30) * 1.1, 'rgba(255, 222, 160, 0.9)');
          }
        }
      }
    }

    return true;
  }

  return {
    isReady: () => ensureInit(),
    drawShadedSprite
  };
}

let _sharedRenderer = null;

export function getSharedAirframeLightingRenderer() {
  if (!_sharedRenderer) {
    _sharedRenderer = createAirframeLightingRenderer({ maxDim: 160 });
  }
  return _sharedRenderer;
}

export function isAirframeLightingReady() {
  return getSharedAirframeLightingRenderer().isReady();
}
