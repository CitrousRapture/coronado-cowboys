/**
 * Breakout Basin Isometric Strike Simulation Engine (Level 2).
 * Pure ESM JavaScript with zero DOM, Canvas, or Three.js dependencies.
 * Inspired by Desert Strike, Jungle Strike, and isometric MechWarrior.
 */

export const ISO_X = 0.8660254037844386; // cos(30 deg)
export const ISO_Y = 0.4330127018922193; // 2:1 isometric depth ratio

export const BASIN_PHASES = Object.freeze([
  'airstrip_approach',
  'aircraft_swap',
  'basin_strike',
  'oil_platform_boss',
  'silo_doors_opening',
  'portal_descent',
  'warped_area51',
]);

export const BASIN_CONFIG = Object.freeze({
  worldHalfSize: 1200,
  vtolCruiseAlt: 46,
  jetApproachAlt: 112,
  vtolMaxSpeed: 245,
  vtolAccel: 540,
  vtolDrag: 2.8,
  jetMinSpeed: 125,
  jetMaxSpeed: 310,
  jetLandingMaxSpeed: 235,
  farpRadius: 78,
  crateWinchRadius: 62,
  oilPlatformRadius: 175,
  oilBossTriggerDist: 470,
  siloEntryRadius: 84,
  swapDuration: 2.2,
  siloOpenDuration: 2.6,
  portalDescentDuration: 2.4,
});

export const WEAPON_DEFS = Object.freeze({
  gun: {
    id: 'gun',
    name: '30mm Twin Autocannon',
    shortName: '30MM GUN',
    cooldown: 0.085,
    speed: 780,
    damage: 9,
    splash: 12,
    range: 540,
    ammoKey: 'gun',
    ammoCost: 1,
    homing: false,
    salvo: 1,
  },
  rockets: {
    id: 'rockets',
    name: 'Hydra 70 Rocket Salvo',
    shortName: 'HYDRA ROCKETS',
    cooldown: 0.34,
    speed: 500,
    damage: 28,
    splash: 46,
    range: 580,
    ammoKey: 'rockets',
    ammoCost: 2,
    homing: false,
    salvo: 2,
  },
  missiles: {
    id: 'missiles',
    name: 'AGM-114 Hellfire Lock-On',
    shortName: 'HELLFIRE LOCK',
    cooldown: 0.62,
    speed: 440,
    damage: 78,
    splash: 58,
    range: 640,
    ammoKey: 'missiles',
    ammoCost: 1,
    homing: true,
    salvo: 1,
  },
});

/**
 * Deterministic Mulberry32 PRNG.
 * @param {number} seed
 */
export function createRng(seed = 1986) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Project 3D world coordinates (x, y ground plane, z altitude) into 2D isometric coordinates.
 */
export function worldToIso(x, y, z = 0) {
  return {
    x: (x - y) * ISO_X,
    y: (x + y) * ISO_Y - z,
  };
}

/**
 * Unproject 2D isometric coordinates back onto a horizontal world plane at altitude z.
 */
export function isoToWorld(isoX, isoY, z = 0) {
  const adjY = isoY + z;
  const xMinusY = isoX / ISO_X;
  const xPlusY = adjY / ISO_Y;
  return {
    x: (xMinusY + xPlusY) * 0.5,
    y: (xPlusY - xMinusY) * 0.5,
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function wrapAngle(a) {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

function moveAngleToward(current, target, maxStep) {
  const diff = wrapAngle(target - current);
  if (Math.abs(diff) <= maxStep) return target;
  return wrapAngle(current + Math.sign(diff) * maxStep);
}

function dist2D(ax, ay, bx, by) {
  return Math.hypot(bx - ax, by - ay);
}

function buildIslandPolygon(cx, cy, rx, ry, vertices, rng, roughness = 0.22) {
  const pts = [];
  for (let i = 0; i < vertices; i++) {
    const ang = (i / vertices) * Math.PI * 2;
    const jitter = 1 + (rng() * 2 - 1) * roughness;
    pts.push({
      x: cx + Math.cos(ang) * rx * jitter,
      y: cy + Math.sin(ang) * ry * jitter,
    });
  }
  return pts;
}

function generateWorld(seed) {
  const rng = createRng(seed);
  const randRange = (lo, hi) => lo + rng() * (hi - lo);

  // Forward Breakout Airstrip sits on the SW island; runway runs along -Y (up-right in isometric view)
  const airstrip = {
    x: -660,
    y: 560,
    heading: -Math.PI / 2,
    length: 250,
    width: 68,
    thresholdX: -660,
    thresholdY: 685,
    endX: -660,
    endY: 435,
    apronX: -592,
    apronY: 515,
    vtolPadX: -585,
    vtolPadY: 575,
    beacons: [
      { x: -660, y: 745, idx: 0 },
      { x: -660, y: 810, idx: 1 },
      { x: -660, y: 875, idx: 2 },
      { x: -660, y: 940, idx: 3 },
      { x: -660, y: 1005, idx: 4 },
    ],
  };

  // Procedural desert and coastal islands framing the central shipping basin
  const islands = [
    {
      id: 'island_airstrip',
      name: 'Breakout Forward Airstrip',
      x: -640,
      y: 565,
      rx: 215,
      ry: 210,
      elevation: 14,
      sandTone: '#d9b97e',
      cliffTone: '#9a7a4c',
      polygon: buildIslandPolygon(-640, 565, 215, 210, 12, rng, 0.11),
      mesas: [
        { x: -775, y: 495, rx: 52, ry: 44, h: 30 },
        { x: -755, y: 650, rx: 46, ry: 38, h: 24 },
      ],
    },
    {
      id: 'island_nw_radar',
      name: 'Khor Mesa Outpost',
      x: -560 + randRange(-24, 24),
      y: -470 + randRange(-24, 24),
      rx: 205,
      ry: 175,
      elevation: 16,
      sandTone: '#d6b072',
      cliffTone: '#8f6c42',
      polygon: null,
      mesas: [],
    },
    {
      id: 'island_ne_industrial',
      name: 'Al-Miraj Depot Atoll',
      x: 565 + randRange(-24, 24),
      y: -485 + randRange(-24, 24),
      rx: 220,
      ry: 185,
      elevation: 15,
      sandTone: '#d8b477',
      cliffTone: '#947146',
      polygon: null,
      mesas: [],
    },
    {
      id: 'island_se_ridge',
      name: 'Scorpion Coastal Ridge',
      x: 605 + randRange(-24, 24),
      y: 465 + randRange(-24, 24),
      rx: 225,
      ry: 190,
      elevation: 16,
      sandTone: '#d4ad6d',
      cliffTone: '#8c683d',
      polygon: null,
      mesas: [],
    },
    {
      id: 'island_north_bar',
      name: 'North Channel Sandbar',
      x: randRange(-30, 30),
      y: -690 + randRange(-18, 18),
      rx: 155,
      ry: 105,
      elevation: 12,
      sandTone: '#dec18a',
      cliffTone: '#9d7d51',
      polygon: null,
      mesas: [],
    },
    {
      id: 'island_farp_west',
      name: 'FARP Alpha Shoal',
      x: -495 + randRange(-16, 16),
      y: 25 + randRange(-18, 18),
      rx: 105,
      ry: 92,
      elevation: 11,
      sandTone: '#dfc48e',
      cliffTone: '#9f8155',
      polygon: null,
      mesas: [],
    },
    {
      id: 'island_farp_east',
      name: 'FARP Bravo Shoal',
      x: 495 + randRange(-16, 16),
      y: -15 + randRange(-18, 18),
      rx: 105,
      ry: 92,
      elevation: 11,
      sandTone: '#dfc48e',
      cliffTone: '#9f8155',
      polygon: null,
      mesas: [],
    },
  ];

  for (let i = 1; i < islands.length; i++) {
    const isl = islands[i];
    isl.polygon = buildIslandPolygon(isl.x, isl.y, isl.rx, isl.ry, 11, rng, 0.18);
    if (i <= 3) {
      isl.mesas = [
        {
          x: isl.x - 108,
          y: isl.y + randRange(-15, 25),
          rx: randRange(36, 46),
          ry: randRange(30, 38),
          h: randRange(22, 32),
        },
        {
          x: isl.x + randRange(-25, 25),
          y: isl.y - 98,
          rx: randRange(32, 42),
          ry: randRange(26, 34),
          h: randRange(18, 28),
        },
      ];
    }
  }

  const nwIsl = islands[1];
  const neIsl = islands[2];
  const seIsl = islands[3];
  const northIsl = islands[4];
  const farpWestIsl = islands[5];
  const farpEastIsl = islands[6];

  // Friendly FARP pads (2 mid-basin resupply pads + airstrip VTOL pad)
  const farps = [
    {
      id: 'farp_alpha',
      name: 'FARP ALPHA',
      x: farpWestIsl.x,
      y: farpWestIsl.y,
      z: farpWestIsl.elevation,
      radius: BASIN_CONFIG.farpRadius,
    },
    {
      id: 'farp_bravo',
      name: 'FARP BRAVO',
      x: farpEastIsl.x,
      y: farpEastIsl.y,
      z: farpEastIsl.elevation,
      radius: BASIN_CONFIG.farpRadius,
    },
    {
      id: 'farp_airstrip',
      name: 'BREAKOUT BASE',
      x: airstrip.vtolPadX,
      y: airstrip.vtolPadY,
      z: 14,
      radius: BASIN_CONFIG.farpRadius,
    },
  ];

  // Tactical Basin Targets
  let enemySeq = 1;
  const makeEnemy = (opts) => ({
    id: opts.id || `enemy_${enemySeq++}`,
    type: opts.type,
    label: opts.label,
    x: opts.x,
    y: opts.y,
    z: opts.z ?? 14,
    vx: 0,
    vy: 0,
    heading: opts.heading ?? 0,
    turretAngle: opts.heading ?? 0,
    hp: opts.hp,
    maxHp: opts.hp,
    alive: true,
    radius: opts.radius ?? 26,
    range: opts.range ?? 360,
    fireRate: opts.fireRate ?? 2.2,
    fireCooldown: randRange(0.6, 1.8),
    scoreValue: opts.scoreValue ?? 250,
    patrolOriginX: opts.x,
    patrolOriginY: opts.y,
    patrolRadius: opts.patrolRadius ?? 0,
    patrolPhase: randRange(0, Math.PI * 2),
    patrolSpeed: opts.patrolSpeed ?? 0,
    radarSpin: randRange(0, Math.PI * 2),
    hitFlash: 0,
  });

  const enemies = [
    // 3 Radar Outposts (destroying them lowers Oil Platform shield)
    makeEnemy({
      id: 'radar_nw',
      type: 'radar',
      label: 'NW Radar Outpost',
      x: nwIsl.x + 15,
      y: nwIsl.y - 25,
      z: nwIsl.elevation,
      hp: 110,
      radius: 30,
      range: 0,
      fireRate: 99,
      scoreValue: 500,
    }),
    makeEnemy({
      id: 'radar_ne',
      type: 'radar',
      label: 'NE Radar Outpost',
      x: neIsl.x - 10,
      y: neIsl.y - 30,
      z: neIsl.elevation,
      hp: 110,
      radius: 30,
      range: 0,
      fireRate: 99,
      scoreValue: 500,
    }),
    makeEnemy({
      id: 'radar_se',
      type: 'radar',
      label: 'SE Radar Outpost',
      x: seIsl.x - 25,
      y: seIsl.y + 15,
      z: seIsl.elevation,
      hp: 110,
      radius: 30,
      range: 0,
      fireRate: 99,
      scoreValue: 500,
    }),

    // 4 SAM Batteries
    makeEnemy({
      id: 'sam_nw',
      type: 'sam',
      label: 'SAM Battery Alpha',
      x: nwIsl.x + 82,
      y: nwIsl.y + 42,
      z: nwIsl.elevation,
      hp: 85,
      radius: 24,
      range: 410,
      fireRate: 2.9,
      scoreValue: 350,
    }),
    makeEnemy({
      id: 'sam_ne',
      type: 'sam',
      label: 'SAM Battery Bravo',
      x: neIsl.x - 75,
      y: neIsl.y + 52,
      z: neIsl.elevation,
      hp: 85,
      radius: 24,
      range: 410,
      fireRate: 2.9,
      scoreValue: 350,
    }),
    makeEnemy({
      id: 'sam_se',
      type: 'sam',
      label: 'SAM Battery Charlie',
      x: seIsl.x - 85,
      y: seIsl.y - 52,
      z: seIsl.elevation,
      hp: 85,
      radius: 24,
      range: 410,
      fireRate: 2.9,
      scoreValue: 350,
    }),
    makeEnemy({
      id: 'sam_north',
      type: 'sam',
      label: 'SAM Battery Delta',
      x: northIsl.x,
      y: northIsl.y + 15,
      z: northIsl.elevation,
      hp: 85,
      radius: 24,
      range: 420,
      fireRate: 2.7,
      scoreValue: 350,
    }),

    // 4 Armored Convoy Tanks
    makeEnemy({
      id: 'tank_ne_1',
      type: 'tank',
      label: 'Armored Tank 01',
      x: neIsl.x + 58,
      y: neIsl.y + 24,
      z: neIsl.elevation,
      hp: 75,
      radius: 22,
      range: 330,
      fireRate: 2.1,
      patrolRadius: 55,
      patrolSpeed: 0.52,
      scoreValue: 260,
    }),
    makeEnemy({
      id: 'tank_ne_2',
      type: 'tank',
      label: 'Armored Tank 02',
      x: neIsl.x - 20,
      y: neIsl.y + 68,
      z: neIsl.elevation,
      hp: 75,
      radius: 22,
      range: 330,
      fireRate: 2.2,
      patrolRadius: 48,
      patrolSpeed: 0.48,
      scoreValue: 260,
    }),
    makeEnemy({
      id: 'tank_se_1',
      type: 'tank',
      label: 'Armored Tank 03',
      x: seIsl.x + 62,
      y: seIsl.y - 22,
      z: seIsl.elevation,
      hp: 75,
      radius: 22,
      range: 330,
      fireRate: 2.1,
      patrolRadius: 54,
      patrolSpeed: 0.5,
      scoreValue: 260,
    }),
    makeEnemy({
      id: 'tank_nw_1',
      type: 'tank',
      label: 'Armored Tank 04',
      x: nwIsl.x - 56,
      y: nwIsl.y + 52,
      z: nwIsl.elevation,
      hp: 75,
      radius: 22,
      range: 330,
      fireRate: 2.15,
      patrolRadius: 46,
      patrolSpeed: 0.46,
      scoreValue: 260,
    }),

    // 4 Coastal Patrol Gunboats in the shipping channels
    makeEnemy({
      id: 'boat_nw',
      type: 'gunboat',
      label: 'Patrol Gunboat 01',
      x: -290 + randRange(-25, 25),
      y: -240 + randRange(-25, 25),
      z: 0,
      hp: 70,
      radius: 24,
      range: 350,
      fireRate: 1.9,
      patrolRadius: 85,
      patrolSpeed: 0.55,
      scoreValue: 280,
    }),
    makeEnemy({
      id: 'boat_ne',
      type: 'gunboat',
      label: 'Patrol Gunboat 02',
      x: 295 + randRange(-25, 25),
      y: -235 + randRange(-25, 25),
      z: 0,
      hp: 70,
      radius: 24,
      range: 350,
      fireRate: 1.9,
      patrolRadius: 85,
      patrolSpeed: 0.58,
      scoreValue: 280,
    }),
    makeEnemy({
      id: 'boat_sw',
      type: 'gunboat',
      label: 'Patrol Gunboat 03',
      x: -275 + randRange(-25, 25),
      y: 265 + randRange(-25, 25),
      z: 0,
      hp: 70,
      radius: 24,
      range: 350,
      fireRate: 2.0,
      patrolRadius: 80,
      patrolSpeed: 0.5,
      scoreValue: 280,
    }),
    makeEnemy({
      id: 'boat_se',
      type: 'gunboat',
      label: 'Patrol Gunboat 04',
      x: 285 + randRange(-25, 25),
      y: 255 + randRange(-25, 25),
      z: 0,
      hp: 70,
      radius: 24,
      range: 350,
      fireRate: 2.0,
      patrolRadius: 82,
      patrolSpeed: 0.52,
      scoreValue: 280,
    }),

    // 3 Fuel Depots
    makeEnemy({
      id: 'fuel_nw',
      type: 'fuel_depot',
      label: 'NW Fuel Depot',
      x: nwIsl.x - 68,
      y: nwIsl.y - 42,
      z: nwIsl.elevation,
      hp: 55,
      radius: 28,
      range: 0,
      fireRate: 99,
      scoreValue: 300,
    }),
    makeEnemy({
      id: 'fuel_ne',
      type: 'fuel_depot',
      label: 'NE Fuel Depot',
      x: neIsl.x + 76,
      y: neIsl.y - 48,
      z: neIsl.elevation,
      hp: 55,
      radius: 28,
      range: 0,
      fireRate: 99,
      scoreValue: 300,
    }),
    makeEnemy({
      id: 'fuel_se',
      type: 'fuel_depot',
      label: 'SE Fuel Depot',
      x: seIsl.x + 48,
      y: seIsl.y + 68,
      z: seIsl.elevation,
      hp: 55,
      radius: 28,
      range: 0,
      fireRate: 99,
      scoreValue: 300,
    }),
  ];

  // Floating winchable supply crates
  const crates = [
    { id: 'crate_1', kind: 'fuel', x: -390, y: 310, z: 0, collected: false, winchProgress: 0, bobPhase: rng() * 6.28 },
    { id: 'crate_2', kind: 'ammo', x: -245, y: -395, z: 0, collected: false, winchProgress: 0, bobPhase: rng() * 6.28 },
    { id: 'crate_3', kind: 'armor', x: 255, y: -390, z: 0, collected: false, winchProgress: 0, bobPhase: rng() * 6.28 },
    { id: 'crate_4', kind: 'ammo', x: 375, y: 245, z: 0, collected: false, winchProgress: 0, bobPhase: rng() * 6.28 },
    { id: 'crate_5', kind: 'fuel', x: 18, y: 420, z: 0, collected: false, winchProgress: 0, bobPhase: rng() * 6.28 },
    { id: 'crate_6', kind: 'all', x: -25, y: -440, z: 0, collected: false, winchProgress: 0, bobPhase: rng() * 6.28 },
  ];

  // Central Multi-Deck Oil Platform Fortress at (0, 0)
  const oilPlatform = {
    x: 0,
    y: 0,
    deckZ: 34,
    radius: BASIN_CONFIG.oilPlatformRadius,
    shieldActive: true,
    shieldStrength: 1.0, // tracks fraction of 3 basin radars alive
    bossAlert: false,
    siloDoorOpen: 0, // 0 = sealed deck, 1 = wide open showing Area 51 portal
    portalIntensity: 0, // 0..1 glow intensity once doors start parting
    core: {
      id: 'oil_core',
      label: 'Armored Derrick Core',
      x: 0,
      y: 0,
      z: 48,
      hp: 420,
      maxHp: 420,
      alive: true,
      radius: 44,
      hitFlash: 0,
    },
    modules: [
      {
        id: 'mod_aa_nw',
        type: 'aa_turret',
        label: 'NW Twin AA / SAM Turret',
        offsetX: -84,
        offsetY: -78,
        x: -84,
        y: -78,
        z: 40,
        hp: 150,
        maxHp: 150,
        alive: true,
        radius: 28,
        turretAngle: -2.2,
        fireCooldown: 1.1,
        fireRate: 1.65,
        range: 460,
        hitFlash: 0,
      },
      {
        id: 'mod_aa_se',
        type: 'aa_turret',
        label: 'SE Twin AA / SAM Turret',
        offsetX: 84,
        offsetY: 78,
        x: 84,
        y: 78,
        z: 40,
        hp: 150,
        maxHp: 150,
        alive: true,
        radius: 28,
        turretAngle: 0.8,
        fireCooldown: 1.5,
        fireRate: 1.65,
        range: 460,
        hitFlash: 0,
      },
      {
        id: 'mod_drone_ne',
        type: 'drone_bay',
        label: 'NE Helipad Drone Bay',
        offsetX: 86,
        offsetY: -76,
        x: 86,
        y: -76,
        z: 38,
        hp: 170,
        maxHp: 170,
        alive: true,
        radius: 32,
        turretAngle: 0,
        fireCooldown: 4.0,
        fireRate: 6.5,
        range: 520,
        hitFlash: 0,
      },
      {
        id: 'mod_shield_sw',
        type: 'shield_pylon',
        label: 'SW Radar Shield Pylon',
        offsetX: -84,
        offsetY: 78,
        x: -84,
        y: 78,
        z: 44,
        hp: 165,
        maxHp: 165,
        alive: true,
        radius: 30,
        turretAngle: 0,
        fireCooldown: 99,
        fireRate: 99,
        range: 0,
        hitFlash: 0,
      },
    ],
    flareStacks: [
      { x: -116, y: -112, z: 54 },
      { x: 24, y: -118, z: 54 },
    ],
  };

  return { airstrip, islands, farps, enemies, crates, oilPlatform };
}

/**
 * Create a fresh deterministic Breakout Basin strike simulation state.
 * @param {number} seed
 */
export function createBasinStrikeState(seed = 1986) {
  const world = generateWorld(seed);
  const state = {
    seed,
    time: 0,
    phase: 'airstrip_approach',
    warpedToArea51: false,
    score: 0,
    targetsDestroyed: 0,
    shotsFired: 0,
    shotsHit: 0,
    swapTimer: 0,
    siloHoverTimer: 0,
    portalDescentTimer: 0,
    nextProjId: 1,
    nextFxId: 1,
    nextDroneId: 1,
    statusBanner: 'APPROACH BREAKOUT AIRSTRIP: ALIGN WITH RUNWAY BEACONS AND LAND',
    bannerTimer: 4.5,
    player: {
      craftType: 'f14',
      x: world.airstrip.thresholdX,
      y: world.airstrip.thresholdY + 340,
      z: BASIN_CONFIG.jetApproachAlt,
      vx: 0,
      vy: -210,
      vz: 0,
      speed: 210,
      heading: world.airstrip.heading,
      bank: 0,
      pitch: 0,
      rotorAngle: 0,
      rotorRpm: 0.15,
      gunBarrelToggle: 0,
      armor: 100,
      maxArmor: 100,
      fuel: 100,
      maxFuel: 100,
      ammo: {
        gun: 600,
        maxGun: 600,
        rockets: 38,
        maxRockets: 38,
        missiles: 8,
        maxMissiles: 8,
      },
      selectedWeapon: 'gun',
      weaponCooldowns: {
        gun: 0,
        rockets: 0,
        missiles: 0,
      },
      lockTargetId: null,
      lockProgress: 0,
      resupplying: false,
      resupplyFarpId: null,
      winchCrateId: null,
      hitFlash: 0,
      swapProgress: 0,
      portalDescentProgress: 0,
      alive: true,
    },
    parkedF14: {
      visible: false,
      x: world.airstrip.apronX,
      y: world.airstrip.apronY,
      z: 14,
      heading: world.airstrip.heading,
    },
    airstrip: world.airstrip,
    islands: world.islands,
    farps: world.farps,
    enemies: world.enemies,
    crates: world.crates,
    oilPlatform: world.oilPlatform,
    projectiles: [],
    explosions: [],
    events: [],
    camera: {
      x: world.airstrip.thresholdX,
      y: world.airstrip.thresholdY + 260,
      shake: 0,
    },
  };
  return state;
}

function pushEvent(state, type, payload = {}) {
  state.events.push({ type, time: state.time, ...payload });
  if (state.events.length > 48) {
    state.events.shift();
  }
}

function addExplosion(state, x, y, z, radius, kind = 'fire') {
  state.explosions.push({
    id: state.nextFxId++,
    x,
    y,
    z,
    radius,
    kind,
    age: 0,
    duration: kind === 'mega' ? 1.35 : kind === 'portal' ? 1.1 : 0.65,
  });
  state.camera.shake = Math.min(18, state.camera.shake + (kind === 'mega' ? 12 : radius * 0.14));
}

function updateRadarShieldState(state) {
  let totalRadars = 0;
  let aliveRadars = 0;
  for (const e of state.enemies) {
    if (e.type === 'radar') {
      totalRadars++;
      if (e.alive) aliveRadars++;
    }
  }
  const pylonAlive = state.oilPlatform.modules.some(
    (m) => m.type === 'shield_pylon' && m.alive
  );
  const radarFrac = totalRadars > 0 ? aliveRadars / totalRadars : 0;
  state.oilPlatform.shieldStrength = clamp(
    radarFrac * 0.75 + (pylonAlive ? 0.25 : 0),
    0,
    1
  );
  const wasActive = state.oilPlatform.shieldActive;
  state.oilPlatform.shieldActive = aliveRadars > 0 || pylonAlive;
  if (wasActive && !state.oilPlatform.shieldActive && state.oilPlatform.core.alive) {
    state.oilPlatform.bossAlert = true;
    state.statusBanner = 'OIL PLATFORM SHIELD OFFLINE: ASSAULT CENTRAL DERRICK CORE';
    state.bannerTimer = 4.5;
    pushEvent(state, 'shield_down');
  }
}

function getAllValidTargets(state) {
  const targets = [];
  for (const e of state.enemies) {
    if (e.alive) {
      targets.push({ id: e.id, x: e.x, y: e.y, z: e.z + 10, radius: e.radius, ref: e, kind: 'enemy' });
    }
  }
  const plat = state.oilPlatform;
  for (const m of plat.modules) {
    if (m.alive) {
      targets.push({ id: m.id, x: m.x, y: m.y, z: m.z + 8, radius: m.radius, ref: m, kind: 'boss_module' });
    }
  }
  if (plat.core.alive) {
    targets.push({
      id: plat.core.id,
      x: plat.core.x,
      y: plat.core.y,
      z: plat.core.z + 12,
      radius: plat.core.radius,
      ref: plat.core,
      kind: 'boss_core',
    });
  }
  return targets;
}

function findLockTarget(state, aimX, aimY) {
  const p = state.player;
  const targets = getAllValidTargets(state);
  const range = WEAPON_DEFS.missiles.range;
  let best = null;
  let bestScore = Infinity;

  for (const t of targets) {
    const d = dist2D(p.x, p.y, t.x, t.y);
    if (d > range) continue;
    let score = d;
    if (typeof aimX === 'number' && typeof aimY === 'number') {
      const aimDist = dist2D(aimX, aimY, t.x, t.y);
      score = aimDist * 1.4 + d * 0.25;
    } else {
      const angTo = Math.atan2(t.y - p.y, t.x - p.x);
      const angDiff = Math.abs(wrapAngle(angTo - p.heading));
      if (angDiff > 1.25) continue;
      score = d + angDiff * 210;
    }
    if (score < bestScore) {
      bestScore = score;
      best = t;
    }
  }
  return best;
}

function applyDamageToTarget(state, target, rawDamage) {
  if (!target.ref.alive) return false;
  let dmg = rawDamage;
  if (target.kind === 'boss_module' || target.kind === 'boss_core') {
    if (state.phase === 'basin_strike') {
      state.phase = 'oil_platform_boss';
      state.oilPlatform.bossAlert = true;
      state.statusBanner = 'CENTRAL OIL PLATFORM ENGAGED: DESTROY DEFENSE MODULES AND CORE';
      state.bannerTimer = 4.0;
      pushEvent(state, 'boss_engaged');
    }
    if (target.kind === 'boss_core') {
      const intactModules = state.oilPlatform.modules.filter((m) => m.alive).length;
      if (intactModules > 0) {
        dmg *= Math.max(0.35, 1 - intactModules * 0.16);
      }
      if (state.oilPlatform.shieldActive) {
        dmg *= 1 - state.oilPlatform.shieldStrength * 0.4;
      }
    } else if (state.oilPlatform.shieldActive && target.ref.type !== 'shield_pylon') {
      dmg *= 1 - state.oilPlatform.shieldStrength * 0.25;
    }
  }

  target.ref.hp = Math.max(0, target.ref.hp - dmg);
  target.ref.hitFlash = 0.2;
  state.shotsHit++;

  if (target.ref.hp <= 0) {
    target.ref.alive = false;
    state.targetsDestroyed++;

    if (target.kind === 'enemy') {
      state.score += target.ref.scoreValue || 250;
      const isFuel = target.ref.type === 'fuel_depot';
      addExplosion(state, target.x, target.y, target.z, isFuel ? 72 : 44, isFuel ? 'mega' : 'fire');
      if (isFuel) {
        // Fuel depot detonation splashes nearby enemies and drops a bonus fuel boost
        for (const other of state.enemies) {
          if (other.alive && dist2D(other.x, other.y, target.x, target.y) < 120) {
            other.hp = Math.max(0, other.hp - 55);
            other.hitFlash = 0.25;
            if (other.hp <= 0) {
              other.alive = false;
              state.targetsDestroyed++;
              state.score += other.scoreValue || 200;
              addExplosion(state, other.x, other.y, other.z + 8, 40, 'fire');
            }
          }
        }
      }
      pushEvent(state, 'target_destroyed', { id: target.id, enemyType: target.ref.type });
      if (target.ref.type === 'radar') {
        const remaining = state.enemies.filter((e) => e.type === 'radar' && e.alive).length;
        state.statusBanner =
          remaining > 0
            ? `RADAR OUTPOST DESTROYED (${remaining} REMAINING TO DROP PLATFORM SHIELD)`
            : 'ALL RADARS DESTROYED: OIL PLATFORM SHIELD WEAKENED';
        state.bannerTimer = 3.6;
        updateRadarShieldState(state);
      }
    } else if (target.kind === 'boss_module') {
      state.score += 650;
      addExplosion(state, target.x, target.y, target.z, 58, 'mega');
      pushEvent(state, 'boss_module_destroyed', { id: target.id });
      const remMods = state.oilPlatform.modules.filter((m) => m.alive).length;
      state.statusBanner =
        remMods > 0
          ? `PLATFORM MODULE DESTROYED (${remMods} DEFENSE MODULES REMAINING)`
          : 'ALL PLATFORM DEFENSES DOWN: DESTROY CENTRAL DERRICK CORE';
      state.bannerTimer = 3.5;
      updateRadarShieldState(state);
    } else if (target.kind === 'boss_core') {
      state.score += 2500;
      // Destroy any residual platform modules in a chain blast
      for (const m of state.oilPlatform.modules) {
        if (m.alive) {
          m.alive = false;
          addExplosion(state, m.x, m.y, m.z, 52, 'fire');
        }
      }
      addExplosion(state, 0, 0, 52, 110, 'mega');
      addExplosion(state, -36, 22, 46, 68, 'mega');
      addExplosion(state, 38, -26, 46, 68, 'mega');
      state.oilPlatform.shieldActive = false;
      state.oilPlatform.shieldStrength = 0;
      state.phase = 'silo_doors_opening';
      state.siloHoverTimer = 0;
      state.statusBanner = 'DERRICK CORE DESTROYED: BLAST SILO DOORS OPENING OVER AREA 51 PORTAL';
      state.bannerTimer = 5.5;
      pushEvent(state, 'boss_core_destroyed');
      pushEvent(state, 'silo_doors_opening');
    }
    return true;
  }
  return false;
}

function firePlayerWeapon(state) {
  const p = state.player;
  const def = WEAPON_DEFS[p.selectedWeapon] || WEAPON_DEFS.gun;
  if (p.weaponCooldowns[def.id] > 0) return false;
  if (p.ammo[def.ammoKey] < def.ammoCost) return false;

  p.ammo[def.ammoKey] -= def.ammoCost;
  p.weaponCooldowns[def.id] = def.cooldown;
  state.shotsFired += def.salvo;

  const cosH = Math.cos(p.heading);
  const sinH = Math.sin(p.heading);
  const perpX = -sinH;
  const perpY = cosH;

  if (def.id === 'gun') {
    const side = p.gunBarrelToggle === 0 ? -7 : 7;
    p.gunBarrelToggle = 1 - p.gunBarrelToggle;
    const sx = p.x + cosH * 24 + perpX * side;
    const sy = p.y + sinH * 24 + perpY * side;
    state.projectiles.push({
      id: state.nextProjId++,
      from: 'player',
      weapon: 'gun',
      x: sx,
      y: sy,
      z: p.z - 4,
      vx: cosH * def.speed + p.vx * 0.25,
      vy: sinH * def.speed + p.vy * 0.25,
      vz: -24,
      heading: p.heading,
      damage: def.damage,
      splash: def.splash,
      age: 0,
      maxAge: def.range / def.speed,
      homing: false,
      targetId: null,
      trail: [{ x: sx, y: sy, z: p.z - 4 }],
    });
  } else if (def.id === 'rockets') {
    for (const side of [-14, 14]) {
      const sx = p.x + cosH * 16 + perpX * side;
      const sy = p.y + sinH * 16 + perpY * side;
      const spread = side < 0 ? -0.025 : 0.025;
      const ang = p.heading + spread;
      state.projectiles.push({
        id: state.nextProjId++,
        from: 'player',
        weapon: 'rockets',
        x: sx,
        y: sy,
        z: p.z - 5,
        vx: Math.cos(ang) * def.speed + p.vx * 0.2,
        vy: Math.sin(ang) * def.speed + p.vy * 0.2,
        vz: -18,
        heading: ang,
        damage: def.damage,
        splash: def.splash,
        age: 0,
        maxAge: def.range / def.speed,
        homing: false,
        targetId: null,
        trail: [{ x: sx, y: sy, z: p.z - 5 }],
      });
    }
  } else if (def.id === 'missiles') {
    const sx = p.x + cosH * 18;
    const sy = p.y + sinH * 18;
    state.projectiles.push({
      id: state.nextProjId++,
      from: 'player',
      weapon: 'missiles',
      x: sx,
      y: sy,
      z: p.z - 6,
      vx: cosH * def.speed,
      vy: sinH * def.speed,
      vz: -12,
      heading: p.heading,
      damage: def.damage,
      splash: def.splash,
      age: 0,
      maxAge: (def.range / def.speed) * 1.45,
      homing: true,
      targetId: p.lockTargetId,
      trail: [{ x: sx, y: sy, z: p.z - 6 }],
    });
  }

  pushEvent(state, 'weapon_fired', { weapon: def.id });
  return true;
}

function stepAirstripApproach(state, input, dt) {
  const p = state.player;
  const strip = state.airstrip;
  p.craftType = 'f14';

  const turnInput = clamp((input.turn || 0) + (input.moveX || 0), -1, 1);
  const throttleInput = clamp(-(input.moveY || 0), -1, 1); // moveY < 0 accelerates, moveY > 0 slows
  const braking = Boolean(input.descend) || throttleInput < -0.1;

  // Steering & bank
  if (Math.abs(turnInput) > 0.05) {
    p.heading = wrapAngle(p.heading + turnInput * 1.45 * dt);
    p.bank = lerp(p.bank, turnInput, clamp(dt * 6, 0, 1));
  } else {
    // Gentle runway alignment assist when close to approach corridor
    const lateralErr = strip.x - p.x;
    if (p.y > strip.endY && Math.abs(lateralErr) < 260) {
      const targetHeading = wrapAngle(strip.heading + clamp(lateralErr * 0.0024, -0.35, 0.35));
      p.heading = moveAngleToward(p.heading, targetHeading, 0.9 * dt);
    }
    p.bank = lerp(p.bank, 0, clamp(dt * 5, 0, 1));
  }

  // Speed & glideslope altitude
  const accel = braking ? -165 : throttleInput > 0.1 ? 110 : -38;
  p.speed = clamp(p.speed + accel * dt, BASIN_CONFIG.jetMinSpeed, BASIN_CONFIG.jetMaxSpeed);
  p.vx = Math.cos(p.heading) * p.speed;
  p.vy = Math.sin(p.heading) * p.speed;
  p.x = clamp(p.x + p.vx * dt, -BASIN_CONFIG.worldHalfSize, BASIN_CONFIG.worldHalfSize);
  p.y = clamp(p.y + p.vy * dt, -BASIN_CONFIG.worldHalfSize, BASIN_CONFIG.worldHalfSize);

  // Glideslope target altitude lowers smoothly as jet approaches threshold
  const distToThreshold = Math.max(0, p.y - strip.thresholdY);
  const glideslopeZ = clamp(16 + distToThreshold * 0.28, 16, BASIN_CONFIG.jetApproachAlt);
  p.z = lerp(p.z, glideslopeZ, clamp(dt * 2.8, 0, 1));
  p.pitch = clamp((glideslopeZ - p.z) * 0.02, -0.35, 0.35);

  // Subtle idle spin on parked VTOL waiting on pad
  p.rotorAngle = wrapAngle(p.rotorAngle + dt * 5.2);

  // Check runway touchdown zone
  const lateralOffset = Math.abs(p.x - strip.x);
  const onRunwayLength = p.y <= strip.thresholdY + 32 && p.y >= strip.endY - 40;
  const headingErr = Math.abs(wrapAngle(p.heading - strip.heading));
  const slowEnough = p.speed <= BASIN_CONFIG.jetLandingMaxSpeed || braking;

  if (lateralOffset <= 92 && onRunwayLength && headingErr < 0.85 && slowEnough) {
    state.phase = 'aircraft_swap';
    state.swapTimer = 0;
    p.swapProgress = 0;
    p.vx = 0;
    p.vy = 0;
    p.speed = 0;
    p.bank = 0;
    p.pitch = 0;
    state.statusBanner = 'TOUCHDOWN CONFIRMED: SWAPPING TO AH-64 / VTOL GUNSHIP';
    state.bannerTimer = 3.2;
    pushEvent(state, 'airstrip_landed');
  }
}

function stepAircraftSwap(state, dt) {
  const p = state.player;
  const strip = state.airstrip;
  state.swapTimer += dt;
  const prog = clamp(state.swapTimer / BASIN_CONFIG.swapDuration, 0, 1);
  p.swapProgress = prog;

  if (prog < 0.45) {
    // F-14 taxis cleanly to apron slot
    const t = prog / 0.45;
    p.craftType = 'f14';
    p.x = lerp(p.x, strip.apronX, clamp(dt * 4.5, 0, 1));
    p.y = lerp(p.y, strip.apronY, clamp(dt * 4.5, 0, 1));
    p.z = lerp(p.z, 14, clamp(dt * 6, 0, 1));
    p.heading = moveAngleToward(p.heading, strip.heading, dt * 3);
    p.rotorRpm = lerp(0.2, 0.65, t);
    p.rotorAngle = wrapAngle(p.rotorAngle + dt * (6 + t * 14));
  } else {
    // Crew mounts VTOL gunship, F-14 stays parked on apron, VTOL spools up and lifts off
    const t = (prog - 0.45) / 0.55;
    state.parkedF14.visible = true;
    state.parkedF14.x = strip.apronX;
    state.parkedF14.y = strip.apronY;
    state.parkedF14.z = 14;
    state.parkedF14.heading = strip.heading;

    p.craftType = 'vtol';
    p.x = strip.vtolPadX;
    p.y = strip.vtolPadY;
    p.z = lerp(14, BASIN_CONFIG.vtolCruiseAlt, t * t * (3 - 2 * t));
    p.heading = moveAngleToward(p.heading, -Math.PI / 4, dt * 2.5);
    p.rotorRpm = lerp(0.65, 1.0, t);
    p.rotorAngle = wrapAngle(p.rotorAngle + dt * (20 + t * 14));
  }

  if (prog >= 1) {
    state.phase = 'basin_strike';
    p.craftType = 'vtol';
    p.z = BASIN_CONFIG.vtolCruiseAlt;
    p.rotorRpm = 1.0;
    state.statusBanner = 'VTOL AIRBORNE: DESTROY 3 RADAR OUTPOSTS AND ASSAULT THE OIL PLATFORM';
    state.bannerTimer = 4.8;
    pushEvent(state, 'vtol_swap_complete');
  }
}

function stepVtolFlightAndCombat(state, input, dt) {
  const p = state.player;
  p.craftType = 'vtol';

  // Weapon selection
  if (input.weapon && WEAPON_DEFS[input.weapon]) {
    p.selectedWeapon = input.weapon;
  }

  // Cooldowns & hit flash decay
  for (const k of Object.keys(p.weaponCooldowns)) {
    if (p.weaponCooldowns[k] > 0) {
      p.weaponCooldowns[k] = Math.max(0, p.weaponCooldowns[k] - dt);
    }
  }
  if (p.hitFlash > 0) p.hitFlash = Math.max(0, p.hitFlash - dt);

  // 360-degree gunship/VTOL physics (smooth hover, strafe, inertia damping)
  let moveX = clamp(input.moveX || 0, -1, 1);
  let moveY = clamp(input.moveY || 0, -1, 1);
  const moveLen = Math.hypot(moveX, moveY);
  if (moveLen > 1) {
    moveX /= moveLen;
    moveY /= moveLen;
  }

  // Fuel check: low fuel still allows emergency limp speed
  const fuelFactor = p.fuel > 0 ? 1.0 : 0.42;
  const accel = BASIN_CONFIG.vtolAccel * fuelFactor;
  p.vx += moveX * accel * dt;
  p.vy += moveY * accel * dt;

  const drag = Math.exp(-BASIN_CONFIG.vtolDrag * dt);
  p.vx *= drag;
  p.vy *= drag;

  const spd = Math.hypot(p.vx, p.vy);
  const maxSpd = BASIN_CONFIG.vtolMaxSpeed * fuelFactor;
  if (spd > maxSpd) {
    p.vx = (p.vx / spd) * maxSpd;
    p.vy = (p.vy / spd) * maxSpd;
  }
  p.speed = Math.hypot(p.vx, p.vy);

  p.x = clamp(p.x + p.vx * dt, -BASIN_CONFIG.worldHalfSize + 40, BASIN_CONFIG.worldHalfSize - 40);
  p.y = clamp(p.y + p.vy * dt, -BASIN_CONFIG.worldHalfSize + 40, BASIN_CONFIG.worldHalfSize - 40);

  // Hover altitude with gentle rotor bob
  const targetAlt = BASIN_CONFIG.vtolCruiseAlt + Math.sin(state.time * 3.4) * 2.4;
  p.z = lerp(p.z, targetAlt, clamp(dt * 4.5, 0, 1));
  p.rotorRpm = 1.0;
  p.rotorAngle = wrapAngle(p.rotorAngle + dt * 32);

  // Fuel consumption
  const burnRate = 0.55 + (p.speed / BASIN_CONFIG.vtolMaxSpeed) * 0.95;
  p.fuel = Math.max(0, p.fuel - burnRate * dt);

  // Heading: manual turn, mouse/world aim, auto-aim target, or movement direction
  let desiredHeading = p.heading;
  if (Math.abs(input.turn || 0) > 0.05) {
    desiredHeading = wrapAngle(p.heading + input.turn * 3.2 * dt);
  } else if (typeof input.aimX === 'number' && typeof input.aimY === 'number') {
    desiredHeading = Math.atan2(input.aimY - p.y, input.aimX - p.x);
  } else if (input.autoAim && p.lockTargetId) {
    const locked = getAllValidTargets(state).find((t) => t.id === p.lockTargetId);
    if (locked) {
      desiredHeading = Math.atan2(locked.y - p.y, locked.x - p.x);
    }
  } else if (moveLen > 0.15) {
    desiredHeading = Math.atan2(moveY, moveX);
  }
  p.heading = moveAngleToward(p.heading, desiredHeading, 7.2 * dt);

  // Compute banking & pitch in craft local frame
  const cosH = Math.cos(p.heading);
  const sinH = Math.sin(p.heading);
  const fwdSpd = p.vx * cosH + p.vy * sinH;
  const latSpd = -p.vx * sinH + p.vy * cosH;
  p.pitch = lerp(p.pitch, clamp(fwdSpd / BASIN_CONFIG.vtolMaxSpeed, -1, 1) * 0.45, clamp(dt * 6, 0, 1));
  p.bank = lerp(p.bank, clamp(latSpd / BASIN_CONFIG.vtolMaxSpeed, -1, 1) * 0.65, clamp(dt * 6, 0, 1));

  // Lock-on target acquisition
  const lockCand = findLockTarget(state, input.aimX, input.aimY);
  if (lockCand) {
    if (p.lockTargetId === lockCand.id) {
      p.lockProgress = clamp(p.lockProgress + dt * 1.9, 0, 1);
    } else {
      p.lockTargetId = lockCand.id;
      p.lockProgress = 0.35;
    }
  } else {
    p.lockTargetId = null;
    p.lockProgress = 0;
  }

  // Firing
  if (input.fire) {
    firePlayerWeapon(state);
  }

  // FARP Resupply & Repair pads
  p.resupplying = false;
  p.resupplyFarpId = null;
  for (const farp of state.farps) {
    const d = dist2D(p.x, p.y, farp.x, farp.y);
    if (d <= farp.radius && p.speed < 120) {
      const needsAny =
        p.armor < p.maxArmor ||
        p.fuel < p.maxFuel ||
        p.ammo.gun < p.ammo.maxGun ||
        p.ammo.rockets < p.ammo.maxRockets ||
        p.ammo.missiles < p.ammo.maxMissiles;
      p.resupplying = true;
      p.resupplyFarpId = farp.id;
      if (needsAny) {
        p.armor = Math.min(p.maxArmor, p.armor + 34 * dt);
        p.fuel = Math.min(p.maxFuel, p.fuel + 42 * dt);
        p.ammo.gun = Math.min(p.ammo.maxGun, p.ammo.gun + 220 * dt);
        p.ammo.rockets = Math.min(p.ammo.maxRockets, p.ammo.rockets + 16 * dt);
        p.ammo.missiles = Math.min(p.ammo.maxMissiles, p.ammo.missiles + 4.5 * dt);
      }
      break;
    }
  }

  // Winchable floating supply crates
  p.winchCrateId = null;
  for (const crate of state.crates) {
    if (crate.collected) continue;
    const d = dist2D(p.x, p.y, crate.x, crate.y);
    if (d <= BASIN_CONFIG.crateWinchRadius) {
      p.winchCrateId = crate.id;
      crate.winchProgress = clamp(crate.winchProgress + dt * 1.5, 0, 1);
      if (crate.winchProgress >= 1) {
        crate.collected = true;
        state.score += 200;
        if (crate.kind === 'fuel' || crate.kind === 'all') {
          p.fuel = Math.min(p.maxFuel, p.fuel + 45);
        }
        if (crate.kind === 'armor' || crate.kind === 'all') {
          p.armor = Math.min(p.maxArmor, p.armor + 38);
        }
        if (crate.kind === 'ammo' || crate.kind === 'all') {
          p.ammo.gun = Math.min(p.ammo.maxGun, p.ammo.gun + 220);
          p.ammo.rockets = Math.min(p.ammo.maxRockets, p.ammo.rockets + 14);
          p.ammo.missiles = Math.min(p.ammo.maxMissiles, p.ammo.missiles + 3);
        }
        state.statusBanner = `SUPPLY CRATE WINCHED (+${crate.kind.toUpperCase()})`;
        state.bannerTimer = 2.6;
        pushEvent(state, 'crate_collected', { id: crate.id, kind: crate.kind });
      }
    } else if (crate.winchProgress > 0) {
      crate.winchProgress = Math.max(0, crate.winchProgress - dt * 1.2);
    }
  }

  // Trigger Oil Platform Boss phase if player approaches central fortress
  if (
    state.phase === 'basin_strike' &&
    state.oilPlatform.core.alive &&
    dist2D(p.x, p.y, 0, 0) <= BASIN_CONFIG.oilBossTriggerDist
  ) {
    state.phase = 'oil_platform_boss';
    state.oilPlatform.bossAlert = true;
    state.statusBanner = state.oilPlatform.shieldActive
      ? 'OIL PLATFORM FORTRESS ENGAGED: SHIELD ACTIVE (DESTROY RADARS OR OVERWHELM DEFENSES)'
      : 'OIL PLATFORM FORTRESS ENGAGED: SHIELD DOWN, DESTROY ALL 4 MODULES AND CORE';
    state.bannerTimer = 4.6;
    pushEvent(state, 'boss_engaged');
  }

  // Silo Doors Opening -> Portal Descent trigger
  if (state.phase === 'silo_doors_opening') {
    const plat = state.oilPlatform;
    plat.siloDoorOpen = clamp(plat.siloDoorOpen + dt / BASIN_CONFIG.siloOpenDuration, 0, 1);
    plat.portalIntensity = clamp(plat.siloDoorOpen * 1.15, 0, 1);

    const distToSilo = dist2D(p.x, p.y, plat.x, plat.y);
    if (plat.siloDoorOpen >= 0.92 && distToSilo <= BASIN_CONFIG.siloEntryRadius) {
      if (input.descend) {
        state.siloHoverTimer = 1.25;
      } else {
        state.siloHoverTimer += dt;
      }
      if (state.siloHoverTimer >= 1.1) {
        state.phase = 'portal_descent';
        state.portalDescentTimer = 0;
        p.portalDescentProgress = 0;
        addExplosion(state, 0, 0, 28, 84, 'portal');
        state.statusBanner = 'ENTERING ELEMENT-115 DIMENSIONAL VORTEX: WARPING TO AREA 51';
        state.bannerTimer = 4.0;
        pushEvent(state, 'portal_descent_started');
      }
    } else {
      state.siloHoverTimer = Math.max(0, state.siloHoverTimer - dt);
    }
  }
}

function stepPortalDescent(state, dt) {
  const p = state.player;
  const plat = state.oilPlatform;
  plat.siloDoorOpen = 1;
  plat.portalIntensity = 1;

  state.portalDescentTimer += dt;
  const prog = clamp(state.portalDescentTimer / BASIN_CONFIG.portalDescentDuration, 0, 1);
  p.portalDescentProgress = prog;

  // Vortex pulls gunship smoothly over shaft center and drags it down into the glowing chasm
  p.x = lerp(p.x, plat.x, clamp(dt * 4.2, 0, 1));
  p.y = lerp(p.y, plat.y, clamp(dt * 4.2, 0, 1));
  p.vx *= 0.85;
  p.vy *= 0.85;
  p.z = lerp(BASIN_CONFIG.vtolCruiseAlt, -115, prog * prog);
  p.heading = wrapAngle(p.heading + dt * (1.8 + prog * 4.5));
  p.rotorAngle = wrapAngle(p.rotorAngle + dt * 36);

  if (prog >= 1) {
    state.phase = 'warped_area51';
    state.warpedToArea51 = true;
    state.statusBanner = 'WARP COMPLETE: ARRIVED AT AREA 51 SUBTERRANEAN COMPLEX';
    state.bannerTimer = 6.0;
    pushEvent(state, 'warped_area51', { score: state.score });
  }
}

function stepEnemiesAndBoss(state, dt) {
  const p = state.player;
  const canAttack =
    state.phase === 'basin_strike' ||
    state.phase === 'oil_platform_boss';

  for (const e of state.enemies) {
    if (!e.alive) continue;
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

    if (e.type === 'radar') {
      e.radarSpin = wrapAngle(e.radarSpin + dt * 2.2);
      continue;
    }

    // Patrol movement for tanks, gunboats, and drones
    if (e.type === 'drone') {
      const angTo = Math.atan2(p.y - e.y, p.x - e.x);
      e.heading = moveAngleToward(e.heading, angTo, dt * 3.1);
      const droneSpd = 148;
      e.vx = Math.cos(e.heading) * droneSpd;
      e.vy = Math.sin(e.heading) * droneSpd;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.turretAngle = e.heading;
    } else if (e.patrolRadius > 0) {
      e.patrolPhase = wrapAngle(e.patrolPhase + e.patrolSpeed * dt);
      const tx = e.patrolOriginX + Math.cos(e.patrolPhase) * e.patrolRadius;
      const ty = e.patrolOriginY + Math.sin(e.patrolPhase) * (e.patrolRadius * 0.72);
      const dx = tx - e.x;
      const dy = ty - e.y;
      e.vx = dx * 1.4;
      e.vy = dy * 1.4;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (Math.hypot(e.vx, e.vy) > 1) {
        e.heading = Math.atan2(e.vy, e.vx);
      }
    }

    if (!canAttack || !p.alive) continue;

    const d = dist2D(e.x, e.y, p.x, p.y);
    if (e.range > 0 && d <= e.range) {
      e.turretAngle = Math.atan2(p.y - e.y, p.x - e.x);
      e.fireCooldown -= dt;
      if (e.fireCooldown <= 0) {
        e.fireCooldown = e.fireRate;
        const isSam = e.type === 'sam';
        const spd = isSam ? 275 : e.type === 'drone' ? 320 : 300;
        state.projectiles.push({
          id: state.nextProjId++,
          from: 'enemy',
          weapon: isSam ? 'sam' : 'shell',
          x: e.x,
          y: e.y,
          z: e.z + 12,
          vx: Math.cos(e.turretAngle) * spd,
          vy: Math.sin(e.turretAngle) * spd,
          vz: ((p.z - (e.z + 12)) / Math.max(0.25, d / spd)) * 0.85,
          heading: e.turretAngle,
          damage: isSam ? 11 : e.type === 'drone' ? 5 : 7,
          splash: isSam ? 24 : 14,
          age: 0,
          maxAge: isSam ? 2.1 : 1.5,
          homing: isSam,
          targetId: isSam ? 'player' : null,
          trail: [{ x: e.x, y: e.y, z: e.z + 12 }],
        });
      }
    }
  }

  // Oil Platform Boss modules
  const plat = state.oilPlatform;
  if (plat.core.hitFlash > 0) plat.core.hitFlash = Math.max(0, plat.core.hitFlash - dt);

  for (const m of plat.modules) {
    if (!m.alive) continue;
    if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
    if (m.type === 'shield_pylon') {
      m.turretAngle = wrapAngle(m.turretAngle + dt * 2.5);
      continue;
    }
    if (!canAttack || !p.alive) continue;

    const d = dist2D(m.x, m.y, p.x, p.y);
    if (d <= m.range) {
      m.turretAngle = Math.atan2(p.y - m.y, p.x - m.x);
      m.fireCooldown -= dt;
      if (m.fireCooldown <= 0) {
        m.fireCooldown = m.fireRate;
        if (m.type === 'aa_turret') {
          const spd = 305;
          for (const spread of [-0.07, 0.07]) {
            const ang = m.turretAngle + spread;
            state.projectiles.push({
              id: state.nextProjId++,
              from: 'enemy',
              weapon: 'aa',
              x: m.x,
              y: m.y,
              z: m.z + 10,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              vz: 0,
              heading: ang,
              damage: 7,
              splash: 18,
              age: 0,
              maxAge: 1.85,
              homing: false,
              targetId: null,
              trail: [{ x: m.x, y: m.y, z: m.z + 10 }],
            });
          }
        } else if (m.type === 'drone_bay') {
          const activeDrones = state.enemies.filter((e) => e.type === 'drone' && e.alive).length;
          if (activeDrones < 3) {
            state.enemies.push({
              id: `drone_${state.nextDroneId++}`,
              type: 'drone',
              label: 'Interceptor Drone',
              x: m.x,
              y: m.y,
              z: m.z + 16,
              vx: 0,
              vy: 0,
              heading: m.turretAngle,
              turretAngle: m.turretAngle,
              hp: 34,
              maxHp: 34,
              alive: true,
              radius: 18,
              range: 310,
              fireRate: 1.7,
              fireCooldown: 0.8,
              scoreValue: 180,
              patrolOriginX: m.x,
              patrolOriginY: m.y,
              patrolRadius: 0,
              patrolPhase: 0,
              patrolSpeed: 0,
              radarSpin: 0,
              hitFlash: 0,
            });
          }
        }
      }
    }
  }
}

function stepProjectilesAndFx(state, dt) {
  const p = state.player;
  const targets = getAllValidTargets(state);

  for (let i = state.projectiles.length - 1; i >= 0; i--) {
    const pr = state.projectiles[i];
    pr.age += dt;
    if (pr.age >= pr.maxAge) {
      if (pr.weapon === 'rockets' || pr.weapon === 'missiles') {
        addExplosion(state, pr.x, pr.y, Math.max(0, pr.z), pr.splash * 0.5, 'fire');
      }
      state.projectiles.splice(i, 1);
      continue;
    }

    // Homing guidance
    if (pr.homing) {
      let tx = null;
      let ty = null;
      if (pr.from === 'player' && pr.targetId) {
        const tgt = targets.find((t) => t.id === pr.targetId);
        if (tgt) {
          tx = tgt.x;
          ty = tgt.y;
        }
      } else if (pr.from === 'enemy' && pr.targetId === 'player') {
        tx = p.x;
        ty = p.y;
      }
      if (tx !== null && ty !== null) {
        const spd = Math.hypot(pr.vx, pr.vy);
        const curAng = Math.atan2(pr.vy, pr.vx);
        const desAng = Math.atan2(ty - pr.y, tx - pr.x);
        const turnRate = pr.from === 'player' ? 5.2 : 1.7;
        const nextAng = moveAngleToward(curAng, desAng, turnRate * dt);
        pr.vx = Math.cos(nextAng) * spd;
        pr.vy = Math.sin(nextAng) * spd;
        pr.heading = nextAng;
      }
    }

    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.z = Math.max(0, pr.z + pr.vz * dt);
    pr.trail.push({ x: pr.x, y: pr.y, z: pr.z });
    if (pr.trail.length > 10) pr.trail.shift();

    // Hit checks
    let hit = false;
    if (pr.from === 'player') {
      for (const t of targets) {
        if (!t.ref.alive) continue;
        const d = dist2D(pr.x, pr.y, t.x, t.y);
        if (d <= t.radius + 10) {
          applyDamageToTarget(state, t, pr.damage);
          // Splash damage
          if (pr.splash > 20) {
            for (const other of targets) {
              if (other.id !== t.id && other.ref.alive) {
                const od = dist2D(pr.x, pr.y, other.x, other.y);
                if (od <= pr.splash + other.radius) {
                  applyDamageToTarget(state, other, pr.damage * 0.45);
                }
              }
            }
          }
          addExplosion(
            state,
            pr.x,
            pr.y,
            Math.max(10, t.z),
            pr.weapon === 'gun' ? 16 : pr.splash * 0.72,
            'fire'
          );
          hit = true;
          break;
        }
      }
    } else if (pr.from === 'enemy' && p.alive) {
      const d = dist2D(pr.x, pr.y, p.x, p.y);
      if (d <= 24) {
        p.armor = Math.max(10, p.armor - pr.damage); // keep playable in lab while clearly showing damage
        p.hitFlash = 0.25;
        addExplosion(state, pr.x, pr.y, p.z, 22, 'fire');
        state.camera.shake = Math.min(14, state.camera.shake + 4);
        pushEvent(state, 'player_hit', { damage: pr.damage, armor: p.armor });
        hit = true;
      }
    }

    if (hit) {
      state.projectiles.splice(i, 1);
    }
  }

  for (let i = state.explosions.length - 1; i >= 0; i--) {
    const ex = state.explosions[i];
    ex.age += dt;
    if (ex.age >= ex.duration) {
      state.explosions.splice(i, 1);
    }
  }
}

/**
 * Step the Breakout Basin simulation forward by dt seconds.
 * @param {object} state
 * @param {object} input
 * @param {number} dt
 */
export function stepBasinStrike(state, input = {}, dt = 1 / 60) {
  const stepDt = clamp(dt, 0.001, 0.05);
  state.time += stepDt;
  if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - stepDt);
  if (state.camera.shake > 0) state.camera.shake = Math.max(0, state.camera.shake - stepDt * 24);

  if (state.phase === 'airstrip_approach') {
    stepAirstripApproach(state, input, stepDt);
  } else if (state.phase === 'aircraft_swap') {
    stepAircraftSwap(state, stepDt);
  } else if (
    state.phase === 'basin_strike' ||
    state.phase === 'oil_platform_boss' ||
    state.phase === 'silo_doors_opening'
  ) {
    stepVtolFlightAndCombat(state, input, stepDt);
  } else if (state.phase === 'portal_descent') {
    stepPortalDescent(state, stepDt);
  } else if (state.phase === 'warped_area51') {
    state.oilPlatform.siloDoorOpen = 1;
    state.oilPlatform.portalIntensity = 1;
  }

  stepEnemiesAndBoss(state, stepDt);
  stepProjectilesAndFx(state, stepDt);

  // Smooth camera tracking with slight velocity lead
  const p = state.player;
  const leadScale = state.phase === 'airstrip_approach' ? 0.35 : 0.22;
  const camTargetX =
    state.phase === 'silo_doors_opening' && state.oilPlatform.siloDoorOpen < 0.7
      ? lerp(p.x, state.oilPlatform.x, 0.55)
      : p.x + p.vx * leadScale;
  const camTargetY =
    state.phase === 'silo_doors_opening' && state.oilPlatform.siloDoorOpen < 0.7
      ? lerp(p.y, state.oilPlatform.y, 0.55)
      : p.y + p.vy * leadScale;
  state.camera.x = lerp(state.camera.x, camTargetX, clamp(stepDt * 5.2, 0, 1));
  state.camera.y = lerp(state.camera.y, camTargetY, clamp(stepDt * 5.2, 0, 1));

  return state;
}

/**
 * Jump immediately to a named mission phase with clean craft placement and state setup.
 * @param {object} state
 * @param {string} targetPhase
 */
export function jumpToBasinPhase(state, targetPhase) {
  const phase = BASIN_PHASES.includes(targetPhase) ? targetPhase : 'basin_strike';
  const fresh = createBasinStrikeState(state.seed);

  // Copy reset baseline onto existing state object so callers holding references stay synchronized
  Object.assign(state, fresh);
  const p = state.player;
  const strip = state.airstrip;
  const plat = state.oilPlatform;

  if (phase === 'airstrip_approach') {
    state.phase = 'airstrip_approach';
    p.craftType = 'f14';
    p.x = strip.thresholdX;
    p.y = strip.thresholdY + 260;
    p.z = 92;
    p.speed = 205;
    p.heading = strip.heading;
    p.vx = 0;
    p.vy = -205;
    state.camera.x = p.x;
    state.camera.y = p.y - 70;
    state.statusBanner = 'APPROACH BREAKOUT AIRSTRIP: ALIGN WITH RUNWAY BEACONS AND LAND';
  } else if (phase === 'aircraft_swap') {
    state.phase = 'aircraft_swap';
    state.swapTimer = 0.25;
    p.craftType = 'f14';
    p.x = strip.x;
    p.y = strip.y + 40;
    p.z = 14;
    p.vx = 0;
    p.vy = 0;
    p.speed = 0;
    p.heading = strip.heading;
    state.camera.x = strip.x;
    state.camera.y = strip.y;
    state.statusBanner = 'TOUCHDOWN CONFIRMED: SWAPPING TO AH-64 / VTOL GUNSHIP';
  } else if (phase === 'basin_strike') {
    state.phase = 'basin_strike';
    state.parkedF14.visible = true;
    p.craftType = 'vtol';
    p.x = -380;
    p.y = 260;
    p.z = BASIN_CONFIG.vtolCruiseAlt;
    p.vx = 0;
    p.vy = 0;
    p.speed = 0;
    p.heading = -Math.PI / 4;
    p.rotorRpm = 1;
    state.camera.x = p.x;
    state.camera.y = p.y;
    state.statusBanner = 'BASIN STRIKE ACTIVE: DESTROY RADAR OUTPOSTS, SAM SITES, AND CONVOYS';
  } else if (phase === 'oil_platform_boss') {
    state.phase = 'oil_platform_boss';
    state.parkedF14.visible = true;
    // Clear outer radars so the boss fight starts cleanly with shield lowered
    for (const e of state.enemies) {
      if (e.type === 'radar') {
        e.alive = false;
        e.hp = 0;
      }
    }
    updateRadarShieldState(state);
    plat.bossAlert = true;
    p.craftType = 'vtol';
    p.x = -245;
    p.y = 235;
    p.z = BASIN_CONFIG.vtolCruiseAlt;
    p.vx = 0;
    p.vy = 0;
    p.speed = 0;
    p.heading = Math.atan2(-p.y, -p.x);
    p.rotorRpm = 1;
    state.camera.x = -95;
    state.camera.y = 95;
    state.statusBanner = 'OIL PLATFORM FORTRESS: DESTROY 4 DEFENSE MODULES AND DERRICK CORE';
  } else if (phase === 'silo_doors_opening') {
    state.phase = 'silo_doors_opening';
    state.parkedF14.visible = true;
    for (const e of state.enemies) {
      if (e.type === 'radar') {
        e.alive = false;
        e.hp = 0;
      }
    }
    for (const m of plat.modules) {
      m.alive = false;
      m.hp = 0;
    }
    plat.core.alive = false;
    plat.core.hp = 0;
    plat.shieldActive = false;
    plat.shieldStrength = 0;
    plat.bossAlert = false;
    plat.siloDoorOpen = 0.25;
    plat.portalIntensity = 0.45;
    p.craftType = 'vtol';
    p.x = -120;
    p.y = 120;
    p.z = BASIN_CONFIG.vtolCruiseAlt;
    p.vx = 0;
    p.vy = 0;
    p.speed = 0;
    p.heading = Math.atan2(-p.y, -p.x);
    p.rotorRpm = 1;
    state.camera.x = -25;
    state.camera.y = 25;
    state.statusBanner = 'SILO BLAST DOORS OPENING: HOVER OVER THE PORTAL AND PRESS F TO DESCEND';
  } else if (phase === 'portal_descent' || phase === 'warped_area51') {
    state.phase = phase;
    state.parkedF14.visible = true;
    for (const m of plat.modules) {
      m.alive = false;
      m.hp = 0;
    }
    plat.core.alive = false;
    plat.core.hp = 0;
    plat.shieldActive = false;
    plat.shieldStrength = 0;
    plat.siloDoorOpen = 1;
    plat.portalIntensity = 1;
    p.craftType = 'vtol';
    p.x = 0;
    p.y = 0;
    p.vx = 0;
    p.vy = 0;
    p.rotorRpm = 1;
    if (phase === 'warped_area51') {
      p.z = -115;
      p.portalDescentProgress = 1;
      state.warpedToArea51 = true;
      state.statusBanner = 'WARP COMPLETE: ARRIVED AT AREA 51 SUBTERRANEAN COMPLEX';
    } else {
      p.z = BASIN_CONFIG.vtolCruiseAlt;
      p.portalDescentProgress = 0.15;
      state.portalDescentTimer = BASIN_CONFIG.portalDescentDuration * 0.15;
      state.statusBanner = 'ENTERING ELEMENT-115 DIMENSIONAL VORTEX: WARPING TO AREA 51';
    }
    state.camera.x = 0;
    state.camera.y = 0;
  }

  state.bannerTimer = 5.0;
  pushEvent(state, 'phase_jumped', { phase: state.phase });
  return state;
}
