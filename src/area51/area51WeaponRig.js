// Coronado Cowboys Level 3 (Area 51) — 100% Procedural Three.js S-4 Chin Weapons,
// Randomized Nano-Chunk Weapon Morph, Fresnel Teardrop-Diamond Plasma Bolts, and
// Dual-Layer 3D Plasma-Globe + Forked Lightning System.

import * as THREE from 'three';

export const AREA51_WEAPON_ORDER = ['lance', 'arc', 'prism', 'orb'];

export const AREA51_WEAPONS = Object.freeze({
  lance: { id: 'lance', key: '1', label: 'TACHYON LANCE', short: 'LANCE', cooldown: 0.125, speed: 56, dmg: 14, col: '#52d1ff' },
  arc:   { id: 'arc',   key: '2', label: 'PHASE ARC',     short: 'ARC',   cooldown: 0.095, speed: 90, dmg: 10, col: '#5ef2ff' },
  prism: { id: 'prism', key: '3', label: 'SCATTER-PRISM', short: 'PRISM', cooldown: 0.34,  speed: 48, dmg: 14, col: '#ff9436' },
  orb:   { id: 'orb',   key: '4', label: 'SINGULARITY ORB', short: 'ORB', cooldown: 0.56,  speed: 30, dmg: 64, col: '#2ef5cc' }
});

/** Zero-occlusion Fresnel Plasma Core Shader (vivid edge -> blinding white-tinted center) */
export function createFresnelPlasmaMaterial(coreHex, edgeHex, boost = 1.65) {
  const coreCol = new THREE.Color(coreHex);
  const edgeCol = new THREE.Color(edgeHex);
  return new THREE.ShaderMaterial({
    uniforms: {
      uCoreCol: { value: coreCol },
      uEdgeCol: { value: edgeCol },
      uBoost: { value: boost },
      uTime: { value: 0 }
    },
    vertexShader: `
      varying vec3 vNorm;
      varying vec3 vViewDir;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: `
      precision highp float;
      varying vec3 vNorm;
      varying vec3 vViewDir;
      uniform vec3 uCoreCol;
      uniform vec3 uEdgeCol;
      uniform float uBoost;
      uniform float uTime;
      void main() {
        float ndv = clamp(abs(dot(normalize(vNorm), normalize(vViewDir))), 0.0, 1.0);
        float core = pow(ndv, 1.05);
        float pulse = 0.94 + 0.06 * sin(uTime * 28.0);
        vec3 col = mix(uEdgeCol, uCoreCol, core) * uBoost * pulse;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
    transparent: false,
    depthWrite: true,
    side: THREE.DoubleSide
  });
}

/** Procedural Teardrop-Diamond Bolt Geometry (aligned along +Z nose, tapering -Z tail) */
export function makeTeardropDiamondGeometry(radialSegs = 8) {
  const positions = [];
  const indices = [];
  // Rings: nose tip (z = +1.05), widest faceted diamond shoulder (z = +0.28, r = 0.34),
  // mid waist (z = -0.35, r = 0.19), fine tail tip (z = -1.35)
  const noseIdx = 0;
  positions.push(0, 0, 1.08);
  const ring1Start = 1;
  for (let i = 0; i < radialSegs; i++) {
    const a = (i / radialSegs) * Math.PI * 2;
    positions.push(Math.cos(a) * 0.34, Math.sin(a) * 0.34, 0.28);
  }
  const ring2Start = 1 + radialSegs;
  for (let i = 0; i < radialSegs; i++) {
    const a = (i / radialSegs) * Math.PI * 2;
    positions.push(Math.cos(a) * 0.17, Math.sin(a) * 0.17, -0.42);
  }
  const tailIdx = 1 + radialSegs * 2;
  positions.push(0, 0, -1.42);

  for (let i = 0; i < radialSegs; i++) {
    const nxt = (i + 1) % radialSegs;
    indices.push(noseIdx, ring1Start + i, ring1Start + nxt);
    indices.push(ring1Start + i, ring2Start + i, ring2Start + nxt);
    indices.push(ring1Start + i, ring2Start + nxt, ring1Start + nxt);
    indices.push(ring2Start + i, tailIdx, ring2Start + nxt);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Procedural Brushed Titanium Weapon Housing Material (shines in both PBR Realism & Sketchbook Ink!) */
function createWeaponMetalMaterial(baseHex, specHex = 0x99ccff, rough = 0.32) {
  return new THREE.MeshStandardMaterial({
    color: baseHex,
    metalness: 0.78,
    roughness: rough,
    emissive: new THREE.Color(specHex),
    emissiveIntensity: 0.08
  });
}

function createGlowMaterial(hex, emissiveHex = hex, intensity = 2.4) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    emissive: new THREE.Color(emissiveHex),
    emissiveIntensity: intensity,
    roughness: 0.18,
    metalness: 0.2
  });
}

/**
 * Build a descriptor list of modular parts for each of the 4 S-4 chin weapons.
 * Every part has a rest position/rotation/scale in weapon-mount space so the
 * Randomized Nano-Chunk Morph can smoothly burst & reassemble any weapon into any other!
 */
function createChinWeaponMeshes() {
  const matDarkTi = createWeaponMetalMaterial(0x28323e, 0x162436, 0.34);
  const matLightTi = createWeaponMetalMaterial(0x526478, 0x385470, 0.26);
  const matObsidian = createWeaponMetalMaterial(0x161922, 0x0b2a26, 0.22);
  const matCopper = createWeaponMetalMaterial(0x9a643c, 0x422410, 0.30);
  const matCyanGlow = createGlowMaterial(0xc8f4ff, 0x38beff, 2.8);
  const matVioletGlow = createGlowMaterial(0xe0b8ff, 0x9c4dff, 2.2);
  const matAmberGlow = createGlowMaterial(0xffd28a, 0xff7b1c, 2.8);
  const matEmeraldGlow = createGlowMaterial(0xa8ffea, 0x16f5b8, 2.8);
  const matBlackHole = new THREE.MeshBasicMaterial({ color: 0x030507 });

  const boxGeo = new THREE.BoxGeometry(1, 1, 1);
  const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
  cylGeo.rotateX(Math.PI * 0.5); // align along Z
  const octGeo = new THREE.OctahedronGeometry(0.5, 0);
  const torusGeo = new THREE.TorusGeometry(0.5, 0.11, 6, 16);
  const sphereGeo = new THREE.SphereGeometry(0.5, 14, 10);

  function mkPart(geo, mat, pos, scale, rot = [0, 0, 0], tag = '') {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.scale.set(scale[0], scale[1], scale[2]);
    mesh.rotation.set(rot[0], rot[1], rot[2]);
    mesh.userData = {
      restPos: new THREE.Vector3(pos[0], pos[1], pos[2]),
      restScale: new THREE.Vector3(scale[0], scale[1], scale[2]),
      restRot: new THREE.Euler(rot[0], rot[1], rot[2]),
      tag
    };
    return mesh;
  }

  // [1] TACHYON LANCE — Tight side-by-side AA Twin Gun Chin Mount with Hydraulic Recoil Barrels!
  const lanceParts = [
    mkPart(boxGeo, matDarkTi, [0, -0.04, 0.35], [0.76, 0.20, 0.56], [0, 0, 0], 'yoke'),
    mkPart(boxGeo, matLightTi, [0, 0.04, 0.22], [0.46, 0.10, 0.32], [0, 0, 0], 'bridge'),
    // Stationary outer recoil sleeves
    mkPart(cylGeo, matDarkTi, [-0.26, 0, 0.05], [0.19, 0.19, 0.92], [0, 0, 0], 'sleeveL'),
    mkPart(cylGeo, matDarkTi, [0.26, 0, 0.05], [0.19, 0.19, 0.92], [0, 0, 0], 'sleeveR'),
    // Independent reciprocating AA barrels!
    mkPart(cylGeo, matLightTi, [-0.26, 0, -0.58], [0.115, 0.115, 1.25], [0, 0, 0], 'barrelL'),
    mkPart(cylGeo, matLightTi, [0.26, 0, -0.58], [0.115, 0.115, 1.25], [0, 0, 0], 'barrelR'),
    // Glowing electric plasma rails & muzzle rings
    mkPart(boxGeo, matCyanGlow, [-0.26, 0.07, -0.55], [0.036, 0.032, 0.88], [0, 0, 0], 'barrelL'),
    mkPart(boxGeo, matCyanGlow, [0.26, 0.07, -0.55], [0.036, 0.032, 0.88], [0, 0, 0], 'barrelR'),
    mkPart(torusGeo, matCyanGlow, [-0.26, 0, -1.16], [0.135, 0.135, 0.135], [0, 0, 0], 'barrelL'),
    mkPart(torusGeo, matCyanGlow, [0.26, 0, -1.16], [0.135, 0.135, 0.135], [0, 0, 0], 'barrelR'),
    // Central deep cobalt plasma capacitor coil between the twin guns
    mkPart(cylGeo, matCyanGlow, [0, 0.01, -0.18], [0.055, 0.055, 0.44], [0, 0, 0], 'cap')
  ];

  // [2] PHASE ARC — Tri-Pronged Tesla Tuning-Fork Emitter with Spinning Dynamo Core
  const arcParts = [
    mkPart(boxGeo, matDarkTi, [0, -0.06, 0.25], [0.62, 0.22, 0.62], [0, 0, 0], 'base'),
    mkPart(cylGeo, matCopper, [0, 0.02, -0.15], [0.28, 0.28, 0.36], [0, 0, 0], 'dynamo'),
    mkPart(torusGeo, matCyanGlow, [0, 0.02, -0.18], [0.34, 0.34, 0.34], [0, 0, 0], 'spinRing'),
    mkPart(octGeo, matVioletGlow, [0, 0.02, -0.22], [0.22, 0.22, 0.28], [0, 0, 0], 'core'),
    // Tri-prongs (left, right, lower-center)
    mkPart(boxGeo, matLightTi, [-0.30, 0.06, -0.68], [0.075, 0.085, 0.92], [0, 0.10, 0], 'prong'),
    mkPart(boxGeo, matLightTi, [0.30, 0.06, -0.68], [0.075, 0.085, 0.92], [0, -0.10, 0], 'prong'),
    mkPart(boxGeo, matLightTi, [0, -0.18, -0.72], [0.085, 0.075, 0.95], [0.08, 0, 0], 'prong'),
    // Glowing ionizer prong tips
    mkPart(octGeo, matCyanGlow, [-0.25, 0.06, -1.14], [0.11, 0.11, 0.18], [0, 0, 0], 'tip'),
    mkPart(octGeo, matCyanGlow, [0.25, 0.06, -1.14], [0.11, 0.11, 0.18], [0, 0, 0], 'tip'),
    mkPart(octGeo, matCyanGlow, [0, -0.14, -1.18], [0.11, 0.11, 0.18], [0, 0, 0], 'tip')
  ];

  // [3] SCATTER-PRISM — Open 5-Barrel Amber Crystal Choke with Split Side Predator-Wing Fins
  const prismParts = [
    mkPart(boxGeo, matDarkTi, [0, -0.10, 0.22], [0.84, 0.18, 0.60], [0, 0, 0], 'chassis'),
    // Split side wing armor fins (leaving top completely open so all 5 amber crystals gleam!)
    mkPart(boxGeo, matLightTi, [-0.52, -0.02, -0.24], [0.10, 0.16, 0.86], [0, 0.26, -0.22], 'wing'),
    mkPart(boxGeo, matLightTi, [0.52, -0.02, -0.24], [0.10, 0.16, 0.86], [0, -0.26, 0.22], 'wing'),
    // 5 fanned amber crystal barrels
    mkPart(cylGeo, matDarkTi, [0, 0.05, -0.34], [0.12, 0.12, 0.72], [0, 0, 0], 'choke'),
    mkPart(cylGeo, matDarkTi, [-0.24, 0.06, -0.30], [0.11, 0.11, 0.68], [0, 0.18, 0], 'choke'),
    mkPart(cylGeo, matDarkTi, [0.24, 0.06, -0.30], [0.11, 0.11, 0.68], [0, -0.18, 0], 'choke'),
    mkPart(cylGeo, matDarkTi, [-0.15, -0.09, -0.32], [0.10, 0.10, 0.66], [-0.08, 0.10, 0], 'choke'),
    mkPart(cylGeo, matDarkTi, [0.15, -0.09, -0.32], [0.10, 0.10, 0.66], [-0.08, -0.10, 0], 'choke'),
    // 5 vivid glowing amber crystal tips clearly visible from the cockpit
    mkPart(octGeo, matAmberGlow, [0, 0.06, -0.76], [0.14, 0.14, 0.26], [0, 0, 0], 'crystal'),
    mkPart(octGeo, matAmberGlow, [-0.30, 0.07, -0.68], [0.125, 0.125, 0.24], [0, 0.18, 0], 'crystal'),
    mkPart(octGeo, matAmberGlow, [0.30, 0.07, -0.68], [0.125, 0.125, 0.24], [0, -0.18, 0], 'crystal'),
    mkPart(octGeo, matAmberGlow, [-0.18, -0.09, -0.69], [0.12, 0.12, 0.22], [0, 0.10, 0], 'crystal'),
    mkPart(octGeo, matAmberGlow, [0.18, -0.09, -0.69], [0.12, 0.12, 0.22], [0, -0.10, 0], 'crystal')
  ];

  // [4] SINGULARITY ORB — Split Obsidian Magnetic Containment Jaws + Micro-Black-Hole + Emerald Accretion Rings
  const orbParts = [
    mkPart(boxGeo, matObsidian, [0, -0.08, 0.26], [0.74, 0.22, 0.56], [0, 0, 0], 'mount'),
    mkPart(boxGeo, matObsidian, [-0.42, 0.02, -0.36], [0.13, 0.22, 0.94], [0, 0.18, 0.12], 'jaw'),
    mkPart(boxGeo, matObsidian, [0.42, 0.02, -0.36], [0.13, 0.22, 0.94], [0, -0.18, -0.12], 'jaw'),
    mkPart(boxGeo, matEmeraldGlow, [-0.35, 0.02, -0.46], [0.032, 0.05, 0.72], [0, 0.18, 0.12], 'jawRail'),
    mkPart(boxGeo, matEmeraldGlow, [0.35, 0.02, -0.46], [0.032, 0.05, 0.72], [0, -0.18, -0.12], 'jawRail'),
    mkPart(sphereGeo, matBlackHole, [0, 0.04, -0.66], [0.30, 0.30, 0.30], [0, 0, 0], 'bhCore'),
    mkPart(torusGeo, matEmeraldGlow, [0, 0.04, -0.66], [0.46, 0.46, 0.46], [1.15, 0.25, 0], 'accRingA'),
    mkPart(torusGeo, matCyanGlow, [0, 0.04, -0.66], [0.54, 0.54, 0.54], [-0.95, 0.55, 0], 'accRingB')
  ];

  // 28 irregular mixed-size floating nano-shards for the 0.28s Randomized Nano-Chunk Morph!
  const shardGeos = [boxGeo, octGeo, cylGeo];
  const shardMats = [matDarkTi, matLightTi, matCyanGlow, matAmberGlow, matEmeraldGlow];
  const shards = [];
  for (let i = 0; i < 28; i++) {
    const tier = Math.random();
    const sz = tier < 0.46 ? (0.035 + Math.random() * 0.035) : (tier < 0.80 ? (0.07 + Math.random() * 0.05) : (0.11 + Math.random() * 0.06));
    const isGlow = i % 4 === 0;
    const mesh = new THREE.Mesh(shardGeos[i % 3], isGlow ? shardMats[2 + (i % 3)] : shardMats[i % 2]);
    mesh.visible = false;
    shards.push({
      mesh,
      baseScale: [sz * (0.7 + Math.random() * 0.8), sz * (0.5 + Math.random() * 0.8), sz * (0.9 + Math.random() * 1.4)],
      p0: new THREE.Vector3(),
      pMid: new THREE.Vector3(),
      p1: new THREE.Vector3(),
      spin: new THREE.Vector3(),
      delay: 0
    });
  }

  return {
    weapons: { lance: lanceParts, arc: arcParts, prism: prismParts, orb: orbParts },
    shards,
    glowMats: { cyan: matCyanGlow, amber: matAmberGlow, emerald: matEmeraldGlow, violet: matVioletGlow }
  };
}

export function createChinWeaponRig() {
  const root = new THREE.Group();
  // Mounted low-center beneath the S-4 cockpit arches so both barrels and morph chunks are clearly framed!
  const mount = new THREE.Group();
  mount.position.set(0, -0.78, -1.68);
  root.add(mount);

  const built = createChinWeaponMeshes();
  const weaponGroups = {};
  for (const id of AREA51_WEAPON_ORDER) {
    const g = new THREE.Group();
    for (const part of built.weapons[id]) g.add(part);
    g.visible = id === 'lance';
    mount.add(g);
    weaponGroups[id] = g;
  }
  const shardGroup = new THREE.Group();
  for (const s of built.shards) shardGroup.add(s.mesh);
  mount.add(shardGroup);

  let activeWeapon = 'lance';
  let morph = null;

  function makePartSeeds(count) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const elev = (Math.random() - 0.35) * 1.4;
      const dist = 0.28 + Math.random() * 0.72;
      out.push({
        kick: new THREE.Vector3(
          Math.cos(a) * Math.cos(elev) * dist,
          Math.sin(elev) * dist * 0.65 + 0.08,
          Math.sin(a) * Math.cos(elev) * dist * 0.55
        ),
        drift: new THREE.Vector3((Math.random() - 0.5) * 0.42, (Math.random() - 0.5) * 0.32, (Math.random() - 0.5) * 0.38),
        wobFreq: 5.5 + Math.random() * 8.5,
        wobPhase: Math.random() * Math.PI * 2,
        stagger: Math.random() * 0.20,
        spin: new THREE.Vector3((Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16, (Math.random() - 0.5) * 16)
      });
    }
    return out;
  }

  function startMorph(fromId, toId, dur = 0.28) {
    activeWeapon = toId;
    if (!fromId || fromId === toId) {
      morph = null;
      for (const s of built.shards) s.mesh.visible = false;
      for (const id of AREA51_WEAPON_ORDER) {
        weaponGroups[id].visible = id === toId;
        for (const part of built.weapons[id]) resetPart(part);
      }
      return;
    }
    const maxParts = Math.max(built.weapons[fromId].length, built.weapons[toId].length);
    for (const s of built.shards) {
      const a0 = Math.random() * Math.PI * 2;
      const a1 = a0 + (Math.random() - 0.5) * 2.5;
      const rMid = 0.32 + Math.random() * 0.88;
      s.p0.set((Math.random() - 0.5) * 0.72, (Math.random() - 0.5) * 0.28, (Math.random() - 0.5) * 0.9 - 0.2);
      s.pMid.set(Math.cos(a0) * rMid, (Math.random() - 0.28) * 0.62 + 0.1, Math.sin(a0) * rMid * 0.65 - 0.3);
      s.p1.set(Math.cos(a1) * 0.36, (Math.random() - 0.5) * 0.26, (Math.random() - 0.5) * 0.85 - 0.3);
      s.spin.set((Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20, (Math.random() - 0.5) * 20);
      s.delay = Math.random() * 0.20;
    }
    morph = {
      from: fromId,
      to: toId,
      age: 0,
      dur,
      lockPlayed: false,
      seeds: makePartSeeds(maxParts)
    };
  }

  function resetPart(mesh) {
    const ud = mesh.userData;
    mesh.position.copy(ud.restPos);
    mesh.rotation.copy(ud.restRot);
    mesh.scale.copy(ud.restScale);
  }

  function update(dt, time, { recoilL = 0, recoilR = 0, recoil = 0, onMorphLock = null } = {}) {
    // Subtle hover bob of chin mount
    mount.position.set(
      Math.sin(time * 2.1) * 0.012,
      -0.78 + Math.cos(time * 2.7) * 0.010,
      -1.68 + recoil * 0.09
    );

    if (morph) {
      morph.age += dt;
      const u = Math.min(1, morph.age / Math.max(0.05, morph.dur));
      if (u >= 0.84 && !morph.lockPlayed) {
        morph.lockPlayed = true;
        if (typeof onMorphLock === 'function') onMorphLock();
      }

      for (const id of AREA51_WEAPON_ORDER) {
        weaponGroups[id].visible = (id === morph.from && u < 0.56) || (id === morph.to && u > 0.36);
      }

      // Outgoing parts deconstruct with randomized per-part impulse & tumble
      if (u < 0.56) {
        const parts = built.weapons[morph.from];
        for (let i = 0; i < parts.length; i++) {
          const m = parts[i];
          const ud = m.userData;
          const sd = morph.seeds[i % morph.seeds.length];
          const lu = Math.max(0, Math.min(1, (u - sd.stagger * 0.45) / 0.48));
          const ease = lu * lu;
          const wob = Math.sin(time * sd.wobFreq + sd.wobPhase) * 0.06 * ease;
          m.position.set(
            ud.restPos.x + sd.kick.x * ease + sd.drift.x * ease + wob,
            ud.restPos.y + sd.kick.y * ease + sd.drift.y * ease,
            ud.restPos.z + sd.kick.z * ease + sd.drift.z * ease
          );
          m.rotation.set(
            ud.restRot.x + sd.spin.x * ease * 0.25,
            ud.restRot.y + sd.spin.y * ease * 0.25,
            ud.restRot.z + sd.spin.z * ease * 0.25
          );
          const sc = Math.max(0.01, 1.0 - ease * 0.92);
          m.scale.set(ud.restScale.x * sc, ud.restScale.y * sc, ud.restScale.z * sc);
        }
      }

      // Incoming parts assemble along randomized curved vectors with crisp mechanical lock-in!
      if (u > 0.36) {
        const parts = built.weapons[morph.to];
        for (let i = 0; i < parts.length; i++) {
          const m = parts[i];
          const ud = m.userData;
          const sd = morph.seeds[i % morph.seeds.length];
          const lu = Math.max(0, Math.min(1, (u - 0.36 - sd.stagger * 0.42) / 0.56));
          const inv = 1.0 - lu;
          const ease = inv * inv * inv;
          const settle = lu > 0.85 ? Math.sin(((lu - 0.85) / 0.15) * Math.PI) * 0.035 : 0;
          m.position.set(
            ud.restPos.x + sd.kick.x * ease - sd.drift.x * ease * 0.6,
            ud.restPos.y + sd.kick.y * ease - sd.drift.y * ease * 0.6,
            ud.restPos.z + sd.kick.z * ease + settle
          );
          m.rotation.set(
            ud.restRot.x - sd.spin.x * ease * 0.22,
            ud.restRot.y - sd.spin.y * ease * 0.22,
            ud.restRot.z - sd.spin.z * ease * 0.22
          );
          const sc = Math.min(1.0, 0.14 + lu * 0.86);
          m.scale.set(ud.restScale.x * sc, ud.restScale.y * sc, ud.restScale.z * sc);
        }
      }

      // 28 randomized curved-Bezier nano-shards swarming across the chin mount!
      for (const s of built.shards) {
        const su = Math.max(0, Math.min(1, (u - s.delay * 0.65) / 0.78));
        if (su <= 0.01 || su >= 0.99) {
          s.mesh.visible = false;
          continue;
        }
        s.mesh.visible = true;
        const om = 1 - su;
        const bx = om * om * s.p0.x + 2 * om * su * s.pMid.x + su * su * s.p1.x;
        const by = om * om * s.p0.y + 2 * om * su * s.pMid.y + su * su * s.p1.y;
        const bz = om * om * s.p0.z + 2 * om * su * s.pMid.z + su * su * s.p1.z;
        s.mesh.position.set(bx, by, bz);
        s.mesh.rotation.set(s.spin.x * su * 0.35, s.spin.y * su * 0.35, s.spin.z * su * 0.35);
        const env = Math.sin(su * Math.PI);
        s.mesh.scale.set(s.baseScale[0] * env, s.baseScale[1] * env, s.baseScale[2] * env);
      }

      if (morph.age >= morph.dur) {
        morph = null;
        for (const s of built.shards) s.mesh.visible = false;
        for (const id of AREA51_WEAPON_ORDER) {
          weaponGroups[id].visible = id === activeWeapon;
          for (const part of built.weapons[id]) resetPart(part);
        }
      }
      return;
    }

    // Steady-state weapon animations
    for (const id of AREA51_WEAPON_ORDER) {
      weaponGroups[id].visible = id === activeWeapon;
    }

    if (activeWeapon === 'lance') {
      const kickL = Math.pow(Math.max(0, recoilL), 1.35) * 0.42;
      const kickR = Math.pow(Math.max(0, recoilR), 1.35) * 0.42;
      for (const part of built.weapons.lance) {
        resetPart(part);
        if (part.userData.tag === 'barrelL') part.position.z += kickL;
        if (part.userData.tag === 'barrelR') part.position.z += kickR;
      }
    } else if (activeWeapon === 'arc') {
      for (const part of built.weapons.arc) {
        resetPart(part);
        if (part.userData.tag === 'spinRing') part.rotation.set(time * 4.2, time * 2.8, 0);
        if (part.userData.tag === 'core') part.rotation.set(-time * 3.1, time * 5.2, 0);
      }
    } else if (activeWeapon === 'orb') {
      for (const part of built.weapons.orb) {
        resetPart(part);
        if (part.userData.tag === 'accRingA') part.rotation.set(1.15 + time * 2.4, 0.25 + time * 3.2, 0);
        if (part.userData.tag === 'accRingB') part.rotation.set(-0.95 - time * 2.9, 0.55 - time * 2.1, 0);
      }
    }
  }

  let mountMode = 'first_person';
  const tmpMuz = new THREE.Vector3();

  function setMountMode(mode, parentGroup = null) {
    mountMode = mode === 'third_person' ? 'third_person' : 'first_person';
    if (parentGroup && root.parent !== parentGroup) {
      parentGroup.add(root);
    }
    if (mountMode === 'third_person') {
      root.position.set(0, 0, 0);
      root.quaternion.identity();
      mount.position.set(0, 0, 0);
      mount.scale.setScalar(0.88);
    } else {
      mount.position.set(0, -0.78, -1.68);
      mount.scale.setScalar(1.0);
    }
  }

  function syncToCamera(camPos, basis) {
    if (mountMode === 'third_person') return;
    root.position.set(camPos[0], camPos[1], camPos[2]);
    const m = new THREE.Matrix4().makeBasis(
      new THREE.Vector3(basis.right[0], basis.right[1], basis.right[2]),
      new THREE.Vector3(basis.up[0], basis.up[1], basis.up[2]),
      new THREE.Vector3(-basis.fwd[0], -basis.fwd[1], -basis.fwd[2])
    );
    root.quaternion.setFromRotationMatrix(m);
  }

  /** World-space barrel muzzle origin for strictly parallel AA twin-gun bolts or saucer ventral mount! */
  function getMuzzleWorld(side, camPos, basis, weaponId = activeWeapon) {
    const xOff = weaponId === 'lance' ? (side * 0.26) : (weaponId === 'prism' ? side * 0.14 : 0);
    if (mountMode === 'third_person' && root.parent) {
      const zLocal = weaponId === 'lance' ? -1.24 : -0.92;
      mount.updateWorldMatrix(true, false);
      tmpMuz.set(xOff, 0.02, zLocal);
      mount.localToWorld(tmpMuz);
      return [tmpMuz.x, tmpMuz.y, tmpMuz.z];
    }
    const yOff = -0.76;
    const zFwd = weaponId === 'lance' ? 2.88 : 2.55;
    return [
      camPos[0] + basis.right[0] * xOff + basis.up[0] * yOff + basis.fwd[0] * zFwd,
      camPos[1] + basis.right[1] * xOff + basis.up[1] * yOff + basis.fwd[1] * zFwd,
      camPos[2] + basis.right[2] * xOff + basis.up[2] * yOff + basis.fwd[2] * zFwd
    ];
  }

  return {
    root,
    mount,
    startMorph,
    update,
    setMountMode,
    syncToCamera,
    getMuzzleWorld,
    isMorphing: () => Boolean(morph),
    getActiveWeapon: () => activeWeapon,
    getMountMode: () => mountMode
  };
}

/**
 * Dual-Layer 3D Electricity Pool:
 * - Soft undulating purple plasma-globe tendrils
 * - Crisp forked electric white-blue lightning + cyan outer glow
 * Zero per-frame buffer allocations!
 */
export function createElectricitySystem(maxSegments = 900) {
  const group = new THREE.Group();

  function makeLayer(hex, opacity) {
    const posArr = new Float32Array(maxSegments * 6);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
    geo.setDrawRange(0, 0);
    const mat = new THREE.LineBasicMaterial({
      color: hex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const lines = new THREE.LineSegments(geo, mat);
    lines.frustumCulled = false;
    group.add(lines);
    return { posArr, geo, lines, segCount: 0 };
  }

  const plasmaLayer = makeLayer(0xc072ff, 0.82); // Soft rippling plasma-globe purple
  const haloLayer = makeLayer(0x36c2ff, 0.85);   // Vivid electric cyan outer arc
  const crispLayer = makeLayer(0xeafaff, 0.98);  // Blinding white-blue lightning core

  function pushSeg(layer, ax, ay, az, bx, by, bz) {
    if (layer.segCount >= maxSegments) return;
    const o = layer.segCount * 6;
    layer.posArr[o] = ax; layer.posArr[o + 1] = ay; layer.posArr[o + 2] = az;
    layer.posArr[o + 3] = bx; layer.posArr[o + 4] = by; layer.posArr[o + 5] = bz;
    layer.segCount++;
  }

  function hash1(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  /** Build an orthonormal basis (u, v) perpendicular to unit direction d */
  function orthoBasis(dx, dy, dz) {
    const ax = Math.abs(dy) < 0.9 ? 0 : 1;
    const ay = Math.abs(dy) < 0.9 ? 1 : 0;
    const az = 0;
    let ux = dy * az - dz * ay;
    let uy = dz * ax - dx * az;
    let uz = dx * ay - dy * ax;
    const ul = Math.hypot(ux, uy, uz) || 1;
    ux /= ul; uy /= ul; uz /= ul;
    const vx = dy * uz - dz * uy;
    const vy = dz * ux - dx * uz;
    const vz = dx * uy - dy * ux;
    return [ux, uy, uz, vx, vy, vz];
  }

  /** Soft undulating purple plasma-globe tendril (smooth continuous sine-ribbon curves!) */
  function addPlasmaTendril(a, b, amp, seed, time, steps = 8) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.05) return;
    const [ux, uy, uz, vx, vy, vz] = orthoBasis(dx / dist, dy / dist, dz / dist);
    let px = a[0], py = a[1], pz = a[2];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const env = Math.sin(t * Math.PI);
      const w1 = Math.sin(t * 7.2 + time * 11.5 + seed * 3.1) * amp * env;
      const w2 = Math.cos(t * 5.8 - time * 9.2 + seed * 5.7) * amp * env;
      const nx = a[0] + dx * t + ux * w1 + vx * w2;
      const ny = a[1] + dy * t + uy * w1 + vy * w2;
      const nz = a[2] + dz * t + uz * w1 + vz * w2;
      pushSeg(plasmaLayer, px, py, pz, nx, ny, nz);
      px = nx; py = ny; pz = nz;
    }
  }

  /** Razor-sharp forked white-blue lightning with cyan halo & secondary fork branches */
  function addCrispLightning(a, b, amp, seed, time, steps = 7, allowFork = true) {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.05) return;
    const [ux, uy, uz, vx, vy, vz] = orthoBasis(dx / dist, dy / dist, dz / dist);
    const flicker = Math.floor(time * 28.0);
    let px = a[0], py = a[1], pz = a[2];
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const env = Math.sin(t * Math.PI);
      const sKey = seed * 19.3 + flicker * 7.1 + i * 13.7;
      const j1 = (hash1(sKey) - 0.5) * 2.0 * amp * env;
      const j2 = (hash1(sKey + 43.1) - 0.5) * 2.0 * amp * env;
      const nx = a[0] + dx * t + ux * j1 + vx * j2;
      const ny = a[1] + dy * t + uy * j1 + vy * j2;
      const nz = a[2] + dz * t + uz * j1 + vz * j2;
      pushSeg(crispLayer, px, py, pz, nx, ny, nz);
      pushSeg(haloLayer, px + ux * 0.03, py + uy * 0.03, pz + uz * 0.03, nx + ux * 0.03, ny + uy * 0.03, nz + uz * 0.03);

      // Sharp secondary fork branch
      if (allowFork && i > 1 && i < steps - 1 && hash1(sKey + 91.7) > 0.66) {
        const fLen = dist * (0.22 + hash1(sKey + 12.4) * 0.24);
        const fAng = hash1(sKey + 66.2) * Math.PI * 2;
        const fx = nx + (dx / dist) * fLen * 0.45 + (ux * Math.cos(fAng) + vx * Math.sin(fAng)) * fLen * 0.72;
        const fy = ny + (dy / dist) * fLen * 0.45 + (uy * Math.cos(fAng) + vy * Math.sin(fAng)) * fLen * 0.72;
        const fz = nz + (dz / dist) * fLen * 0.45 + (uz * Math.cos(fAng) + vz * Math.sin(fAng)) * fLen * 0.72;
        pushSeg(crispLayer, nx, ny, nz, fx, fy, fz);
        pushSeg(haloLayer, nx, ny, nz, fx, fy, fz);
      }
      px = nx; py = ny; pz = nz;
    }
  }

  /** Enemy surface-hugging electric skin-crawl (soft purple plasma + sharp blue-white arcs) */
  function addEnemySkinCrawl(center, radius, intensity, seed, time) {
    const strands = Math.max(2, Math.round(5 * intensity));
    for (let s = 0; s < strands; s++) {
      const a0 = seed + s * 1.9 + Math.floor(time * 14) * 0.7;
      const e0 = (hash1(a0 * 3.1) - 0.5) * 2.2;
      const a1 = a0 + 0.95 + hash1(a0 * 5.7) * 1.1;
      const e1 = e0 + (hash1(a0 * 9.3) - 0.5) * 1.4;
      const r = radius * 1.06;
      const p0 = [
        center[0] + Math.cos(a0) * Math.cos(e0) * r,
        center[1] + Math.sin(e0) * r,
        center[2] + Math.sin(a0) * Math.cos(e0) * r
      ];
      const p1 = [
        center[0] + Math.cos(a1) * Math.cos(e1) * r,
        center[1] + Math.sin(e1) * r,
        center[2] + Math.sin(a1) * Math.cos(e1) * r
      ];
      addPlasmaTendril(p0, p1, radius * 0.28, seed + s * 7.3, time, 6);
      addCrispLightning(p0, p1, radius * 0.24, seed + s * 11.1, time, 5, true);
    }
  }

  /** Scaled-down localized wall crackle & fizzle along tunnel surface tangent plane */
  function addWallFizzle(wallArc, time) {
    const fade = Math.max(0, 1.0 - wallArc.age / Math.max(0.05, wallArc.life));
    if (fade <= 0.02) return;
    const [ux, uy, uz, vx, vy, vz] = orthoBasis(wallArc.norm[0], wallArc.norm[1], wallArc.norm[2]);
    const reach = (0.65 + 0.65 * fade) * (0.75 + 0.25 * Math.sin(time * 32 + wallArc.seed));
    const count = fade > 0.45 ? 3 : 2;
    for (let k = 0; k < count; k++) {
      const ang = wallArc.seed + k * 2.15 + Math.floor(time * 18) * 0.35;
      const tip = [
        wallArc.pos[0] + (ux * Math.cos(ang) + vx * Math.sin(ang)) * reach,
        wallArc.pos[1] + (uy * Math.cos(ang) + vy * Math.sin(ang)) * reach,
        wallArc.pos[2] + (uz * Math.cos(ang) + vz * Math.sin(ang)) * reach
      ];
      addPlasmaTendril(wallArc.pos, tip, 0.14 * fade, wallArc.seed + k * 4.1, time, 4);
      addCrispLightning(wallArc.pos, tip, 0.16 * fade, wallArc.seed + k * 9.2, time, 4, false);
    }
  }

  function beginFrame() {
    plasmaLayer.segCount = 0;
    haloLayer.segCount = 0;
    crispLayer.segCount = 0;
  }

  function commitFrame() {
    for (const layer of [plasmaLayer, haloLayer, crispLayer]) {
      layer.geo.attributes.position.needsUpdate = true;
      layer.geo.setDrawRange(0, layer.segCount * 2);
    }
  }

  return {
    group,
    beginFrame,
    commitFrame,
    addPlasmaTendril,
    addCrispLightning,
    addEnemySkinCrawl,
    addWallFizzle
  };
}
