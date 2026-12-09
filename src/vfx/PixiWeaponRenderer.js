import {
  Application,
  CanvasSource,
  Container,
  Filter,
  Geometry,
  Graphics,
  Mesh,
  Rectangle,
  Shader,
  Sprite,
  Texture,
  defaultFilterVert
} from 'pixi.js';
import {
  hexToInt,
  resolveGunProfile,
  resolveMissileProfile
} from './weaponProfiles.js';
import {
  createCoronadoPostFilter,
  createPostFxState,
  packPostFxUniforms,
  stepPostFxState,
  triggerPostDamageFlash,
  triggerPostShockwave,
  triggerPostSplashFlare
} from './PixiPostShaders.js';
import {
  AFTERBURNER_TRAIL_FRAG,
  AFTERBURNER_TRAIL_VERT,
  DAMAGE_SMOKE_CONFIG,
  TRAIL_LIMITS,
  collectTrailSegmentHits,
  computeStarboardDamageNozzleWorld,
  computeWorldNozzlePositions,
  createAfterburnerTrailState,
  resetAfterburnerTrails,
  stepAfterburnerTrails,
  writeTrailsToBuffers
} from './AfterburnerTrailSystem.js';

/**
 * Hardware-accelerated PixiJS v8 WebGL Weapon & Combat FX Renderer.
 * Layers transparently above the base 2D world canvas, synchronized 1:1 with
 * camera position, dual altitude planes, and screen shake.
 */
export class PixiWeaponRenderer {
  constructor(canvasEl) {
    this.canvasEl = canvasEl;
    this.app = null;
    this.ready = false;
    this.failed = false;

    this.sceneContainer = null;
    this.backdropSource = null;
    this.backdropTexture = null;
    this.backdropSprite = null;
    this._sourceCanvasRef = null;
    this.postFilter = null;
    this.postFxState = createPostFxState();
    this.postShaderEnabled = true;
    this._postFxTargets = null;
    this._lastCam = null;
    this._filterRect = new Rectangle(0, 0, 1, 1);

    this.world = null;
    this.smokeLayer = null;
    this.abTrailState = createAfterburnerTrailState();
    this.abTrailMesh = null;
    this.abTrailGeo = null;
    this.abTrailShader = null;
    this.abTrailPositions = null;
    this.abTrailUvs = null;
    this.abTrailMetas = null;
    this.abTrailIndices = null;
    this.trailGfx = null;
    this.beamGfx = null;
    this.ringGfx = null;
    this.bloomLayer = null;
    this.worldAimGfx = null;
    this.screenFlashGfx = null;
    this.pipperBackGfx = null;
    this.pipperGfx = null;
    this.pipperGlowSpr = null;

    this.textures = {};
    this.bloomPool = [];
    this.bloomUsed = 0;
    this.smokePool = [];
    this.smokeUsed = 0;

    // Per-missile curved path trail history (auto-GC'd when missile is removed)
    this.missileTrails = new WeakMap();
    // Transient GPU-only cinematic bursts (muzzle starbursts, flak clusters, lightning afterglow, chaff)
    this.gpuBursts = [];
    this.screenFlash = { alpha: 0, color: 0xfde047 };
    this.elapsed = 0;
    this.lastW = 0;
    this.lastH = 0;
  }

  _initAfterburnerTrailMesh() {
    try {
      const maxQuads = TRAIL_LIMITS.maxRibbons * (TRAIL_LIMITS.maxPointsPerRibbon - 1);
      const maxVerts = maxQuads * 4;
      this.abTrailPositions = new Float32Array(maxVerts * 2);
      this.abTrailUvs = new Float32Array(maxVerts * 2);
      this.abTrailMetas = new Float32Array(maxVerts * 2);
      this.abTrailIndices = new Uint32Array(maxQuads * 6);

      this.abTrailGeo = new Geometry({
        attributes: {
          aPosition: { buffer: this.abTrailPositions, format: 'float32x2' },
          aUV: { buffer: this.abTrailUvs, format: 'float32x2' },
          aMeta: { buffer: this.abTrailMetas, format: 'float32x2' }
        },
        indexBuffer: this.abTrailIndices
      });

      this.abTrailShader = Shader.from({
        gl: {
          vertex: AFTERBURNER_TRAIL_VERT,
          fragment: AFTERBURNER_TRAIL_FRAG
        },
        resources: {
          trailUniforms: {
            uTimeMode: { value: new Float32Array([0, 0, 0.24, 0.055]), type: 'vec4<f32>' },
            uCoreCol: { value: new Float32Array([0.99, 0.96, 0.80, 1.0]), type: 'vec4<f32>' },
            uMidCol: { value: new Float32Array([0.22, 0.76, 0.99, 0.95]), type: 'vec4<f32>' },
            uTailCol: { value: new Float32Array([0.96, 0.52, 0.18, 0.55]), type: 'vec4<f32>' },
            uStyleParams: { value: new Float32Array([0.9, 1.55, 10.0, 0.0]), type: 'vec4<f32>' }
          }
        }
      });

      this.abTrailMesh = new Mesh({
        geometry: this.abTrailGeo,
        shader: this.abTrailShader
      });
      this.abTrailMesh.blendMode = 'add';
      this.abTrailMesh.visible = false;
    } catch (trailErr) {
      console.warn('[PixiWeaponRenderer] Hanging afterburner trail shader init failed:', trailErr);
      this.abTrailMesh = null;
      this.abTrailGeo = null;
      this.abTrailShader = null;
    }
  }

  async init() {
    try {
      const app = new Application();
      await app.init({
        canvas: this.canvasEl,
        backgroundAlpha: 0,
        antialias: true,
        autoStart: false,
        preference: 'webgl',
        powerPreference: 'high-performance',
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        width: window.innerWidth,
        height: window.innerHeight
      });

      this.app = app;
      this.lastW = window.innerWidth;
      this.lastH = window.innerHeight;
      this._buildProceduralTextures();
      this._initAfterburnerTrailMesh();

      this.sceneContainer = new Container();
      this.world = new Container();
      this.smokeLayer = new Container();

      this.trailGfx = new Graphics();
      this.trailGfx.blendMode = 'add';

      this.ringGfx = new Graphics();
      this.ringGfx.blendMode = 'add';

      this.beamGfx = new Graphics();
      this.beamGfx.blendMode = 'add';

      this.bloomLayer = new Container();

      this.worldAimGfx = new Graphics();

      this.screenFlashGfx = new Graphics();
      this.screenFlashGfx.blendMode = 'add';

      this.pipperBackGfx = new Graphics();
      this.pipperGfx = new Graphics();
      this.pipperGlowSpr = new Sprite(this.textures.glow);
      this.pipperGlowSpr.anchor.set(0.5);
      this.pipperGlowSpr.blendMode = 'add';
      this.pipperGlowSpr.visible = false;

      // Layer order: smoke underneath -> hanging GPU exhaust/prop-wash ribbons -> additive missile trails -> shockwaves -> weapon beams -> additive blooms -> world aim lock brackets
      this.world.addChild(this.smokeLayer);
      if (this.abTrailMesh) this.world.addChild(this.abTrailMesh);
      this.world.addChild(
        this.trailGfx,
        this.ringGfx,
        this.beamGfx,
        this.bloomLayer,
        this.worldAimGfx
      );

      // Post-processed scene container holds backdropSprite (lazily inserted at 0) + world + screenFlashGfx
      this.sceneContainer.addChild(
        this.world,
        this.screenFlashGfx
      );

      this.postFxState = createPostFxState();
      try {
        this.postFilter = createCoronadoPostFilter({ Filter, defaultFilterVert });
      } catch (filterErr) {
        console.warn('[PixiWeaponRenderer] Post shader init failed, continuing without GPU post FX:', filterErr);
        this.postFilter = null;
      }

      // Aiming reticles sit directly on stage ABOVE sceneContainer so they remain 100% razor-sharp
      app.stage.addChild(
        this.sceneContainer,
        this.pipperBackGfx,
        this.pipperGfx,
        this.pipperGlowSpr
      );
      this.ready = true;
      return true;
    } catch (err) {
      console.warn('[PixiWeaponRenderer] WebGL init failed, falling back to Canvas 2D:', err);
      this.failed = true;
      this.ready = false;
      return false;
    }
  }

  _buildProceduralTextures() {
    // 1. Soft multi-stop Gaussian radial glow (additive bloom)
    const mkCanvas = (size, drawFn) => {
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      drawFn(c.getContext('2d'), size);
      return Texture.from(c);
    };

    this.textures.glow = mkCanvas(128, (g, s) => {
      const h = s / 2;
      const grad = g.createRadialGradient(h, h, 0, h, h, h);
      grad.addColorStop(0.0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.18, 'rgba(255,255,255,0.82)');
      grad.addColorStop(0.45, 'rgba(255,255,255,0.28)');
      grad.addColorStop(0.78, 'rgba(255,255,255,0.06)');
      grad.addColorStop(1.0, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });

    // 2. Crisp optical starburst lens flare (muzzle flash, TCS crit, Phoenix flare, explosions)
    this.textures.star = mkCanvas(128, (g, s) => {
      const h = s / 2;
      const core = g.createRadialGradient(h, h, 0, h, h, h * 0.55);
      core.addColorStop(0.0, 'rgba(255,255,255,1)');
      core.addColorStop(0.28, 'rgba(255,255,255,0.65)');
      core.addColorStop(1.0, 'rgba(255,255,255,0)');
      g.fillStyle = core;
      g.fillRect(0, 0, s, s);

      const drawSpike = (ang, len, wid, a) => {
        g.save();
        g.translate(h, h);
        g.rotate(ang);
        const sg = g.createLinearGradient(-len, 0, len, 0);
        sg.addColorStop(0, 'rgba(255,255,255,0)');
        sg.addColorStop(0.44, `rgba(255,255,255,${a * 0.55})`);
        sg.addColorStop(0.5, `rgba(255,255,255,${a})`);
        sg.addColorStop(0.56, `rgba(255,255,255,${a * 0.55})`);
        sg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = sg;
        g.beginPath();
        g.ellipse(0, 0, len, wid, 0, 0, Math.PI * 2);
        g.fill();
        g.restore();
      };
      drawSpike(0, h * 0.96, 3.2, 0.95);
      drawSpike(Math.PI / 2, h * 0.96, 3.2, 0.95);
      drawSpike(Math.PI / 4, h * 0.58, 2.0, 0.55);
      drawSpike(-Math.PI / 4, h * 0.58, 2.0, 0.55);
    });

    // 3. Incandescent stretched spark needle
    this.textures.spark = mkCanvas(64, (g, s) => {
      const h = s / 2;
      const grad = g.createLinearGradient(0, h, s, h);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, 'rgba(255,255,255,0.75)');
      grad.addColorStop(0.88, 'rgba(255,255,255,1)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(h, h, h * 0.96, 4.5, 0, 0, Math.PI * 2);
      g.fill();
    });

    // 4. Organic soft smoke puff (non-additive layer underneath additive fire)
    this.textures.smoke = mkCanvas(96, (g, s) => {
      const h = s / 2;
      const puffs = [
        [0, 0, 0.42, 0.55],
        [-0.14, -0.1, 0.3, 0.42],
        [0.16, -0.06, 0.28, 0.38],
        [-0.08, 0.14, 0.3, 0.38],
        [0.12, 0.12, 0.26, 0.34]
      ];
      for (const [ox, oy, rr, al] of puffs) {
        const px = h + ox * s;
        const py = h + oy * s;
        const rad = rr * s;
        const grad = g.createRadialGradient(px, py, rad * 0.1, px, py, rad);
        grad.addColorStop(0, `rgba(210,220,232,${al})`);
        grad.addColorStop(0.55, `rgba(110,126,146,${al * 0.55})`);
        grad.addColorStop(1, 'rgba(40,52,68,0)');
        g.fillStyle = grad;
        g.beginPath();
        g.arc(px, py, rad, 0, Math.PI * 2);
        g.fill();
      }
    });

    // 5. Afterburner Mach-diamond plume texture
    this.textures.plume = mkCanvas(96, (g, s) => {
      const h = s / 2;
      const grad = g.createLinearGradient(0, h, s, h);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.32, 'rgba(255,255,255,0.45)');
      grad.addColorStop(0.75, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.95, 'rgba(255,255,255,1)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(4, h);
      g.quadraticCurveTo(s * 0.55, h - 14, s - 4, h);
      g.quadraticCurveTo(s * 0.55, h + 14, 4, h);
      g.closePath();
      g.fill();
    });
  }

  resize(w, h) {
    if (!this.ready || !this.app) return;
    if (w !== this.lastW || h !== this.lastH) {
      this.lastW = w;
      this.lastH = h;
      this.app.renderer.resize(w, h);
    }
  }

  setQualityPreset(preset = 'high') {
    const map = {
      high: { maxDpr: 2.0, burstCap: 160, bloom: true },
      balanced: { maxDpr: 1.5, burstCap: 110, bloom: true },
      eco: { maxDpr: 1.0, burstCap: 64, bloom: false }
    };
    const presetKey = typeof preset === 'string' ? preset.toLowerCase() : '';
    const cfg = typeof preset === 'string'
      ? (map[presetKey] || map.high)
      : {
          maxDpr: Number(preset && preset.maxDpr) || 2.0,
          burstCap: Math.round(160 * (Number(preset && preset.vfxScale) || 1.0)),
          bloom: preset ? preset.bloomEnabled !== false : true
        };
    this.maxBurstCap = Math.max(32, cfg.burstCap || 160);
    this.bloomEnabled = cfg.bloom !== false;
    this.postShaderEnabled = (presetKey !== 'eco' && cfg.bloom !== false);
    if (this.bloomLayer) this.bloomLayer.visible = this.bloomEnabled;
    if (!this.postShaderEnabled) {
      if (this.backdropSprite) this.backdropSprite.visible = false;
      if (this.sceneContainer) this.sceneContainer.filters = [];
    }
    if (this.ready && this.app && this.app.renderer) {
      const targetRes = Math.min(window.devicePixelRatio || 1, cfg.maxDpr || 2.0);
      if (Math.abs((this.app.renderer.resolution || 1) - targetRes) > 0.05) {
        this.app.renderer.resolution = targetRes;
        this.app.renderer.resize(this.lastW || window.innerWidth, this.lastH || window.innerHeight);
      }
    }
  }

  /**
   * Triggers a GPU screen-space radial lens-refraction shockwave.
   * Accepts either world coordinates (converted via last camera transform) or direct screen UV.
   */
  triggerShockwave({
    worldX,
    worldY,
    screenU,
    screenV,
    strength = 1.0,
    maxRadius = 0.42,
    speed = 1.25
  } = {}) {
    if (!this.postFxState) return null;
    let u = 0.5;
    let v = 0.5;
    if (Number.isFinite(screenU) && Number.isFinite(screenV)) {
      u = screenU;
      v = screenV;
    } else if (
      Number.isFinite(worldX) &&
      Number.isFinite(worldY) &&
      this._lastCam &&
      this._lastCam.W > 0 &&
      this._lastCam.H > 0
    ) {
      const { camX, camY, shakeX, shakeY, W, H } = this._lastCam;
      u = (worldX - camX + (shakeX || 0)) / W + 0.5;
      v = (worldY - camY + (shakeY || 0)) / H + 0.5;
    }
    return triggerPostShockwave(this.postFxState, { u, v, strength, maxRadius, speed });
  }

  /**
   * Triggers a sharp hull-damage / wall-slam prismatic interference flash.
   */
  triggerDamageFlash(intensity = 0.85) {
    if (!this.postFxState) return 0;
    return triggerPostDamageFlash(this.postFxState, intensity);
  }

  /**
   * Triggers a 1986 horizontal anamorphic cinema lens flare on Ace/Boss splash or enrage.
   */
  triggerSplashFlare({ worldX, worldY, screenU, screenV, intensity = 1.0 } = {}) {
    if (!this.postFxState) return 0;
    let u = 0.5;
    let v = 0.5;
    if (Number.isFinite(screenU) && Number.isFinite(screenV)) {
      u = screenU;
      v = screenV;
    } else if (
      Number.isFinite(worldX) &&
      Number.isFinite(worldY) &&
      this._lastCam &&
      this._lastCam.W > 0 &&
      this._lastCam.H > 0
    ) {
      const { camX, camY, shakeX, shakeY, W, H } = this._lastCam;
      u = (worldX - camX + (shakeX || 0)) / W + 0.5;
      v = (worldY - camY + (shakeY || 0)) / H + 0.5;
    }
    return triggerPostSplashFlare(this.postFxState, { u, v, intensity });
  }

  /**
   * Sets target GPU post-FX parameters (smoothly interpolated each frame).
   */
  setPostFxTargets(targets) {
    this._postFxTargets = targets ? { ...targets } : null;
  }

  /**
   * Returns the live world-space hanging afterburner/prop-wash ribbon state.
   */
  getAfterburnerTrailState() {
    return this.abTrailState;
  }

  /**
   * Queries alive enemies intersecting active hanging Napalm Wake trail segments.
   */
  queryNapalmTrailHits(enemies, opts = {}) {
    return collectTrailSegmentHits(this.abTrailState, enemies, opts);
  }

  /**
   * Queues a transient GPU burst (explosion bloom, flak petals, muzzle flash, chaff glints, orbital slam).
   */
  spawnBurst(opts) {
    if (!this.ready) return;
    const cap = this.maxBurstCap || 160;
    if (this.gpuBursts.length > cap) this.gpuBursts.shift();
    this.gpuBursts.push({
      kind: opts.kind || 'flash',
      x: opts.x || 0,
      y: opts.y || 0,
      plane: opts.plane ?? 0,
      color: hexToInt(opts.color, 0xfde047),
      color2: hexToInt(opts.color2, 0xf97316),
      radius: opts.radius || 44,
      life: opts.life || 0.28,
      maxLife: opts.life || 0.28,
      rot: opts.rot ?? (Math.random() * Math.PI * 2),
      seed: Math.random() * 1000
    });
    if (opts.screenPulse && opts.screenPulse > this.screenFlash.alpha) {
      this.screenFlash.alpha = Math.min(0.26, opts.screenPulse);
      this.screenFlash.color = hexToInt(opts.color, 0xfde047);
    }
  }

  _acquireBloom(texture) {
    let spr;
    if (this.bloomUsed < this.bloomPool.length) {
      spr = this.bloomPool[this.bloomUsed];
      spr.texture = texture;
      spr.visible = true;
    } else {
      spr = new Sprite(texture);
      spr.anchor.set(0.5);
      spr.blendMode = 'add';
      this.bloomPool.push(spr);
      this.bloomLayer.addChild(spr);
    }
    this.bloomUsed++;
    return spr;
  }

  _acquireSmoke() {
    let spr;
    if (this.smokeUsed < this.smokePool.length) {
      spr = this.smokePool[this.smokeUsed];
      spr.visible = true;
    } else {
      spr = new Sprite(this.textures.smoke);
      spr.anchor.set(0.5);
      this.smokePool.push(spr);
      this.smokeLayer.addChild(spr);
    }
    this.smokeUsed++;
    return spr;
  }

  _placeGlow(x, y, size, color, alpha, tex = this.textures.glow, rot = 0, scaleY = 1) {
    if (alpha <= 0.008 || size <= 0.5) return;
    const spr = this._acquireBloom(tex);
    spr.x = x;
    spr.y = y;
    const baseScale = size / 128;
    spr.scale.set(baseScale, baseScale * scaleY);
    spr.rotation = rot;
    spr.tint = color;
    spr.alpha = Math.min(1, alpha);
  }

  _placeSpark(x, y, vx, vy, width, color, alpha) {
    if (alpha <= 0.01) return;
    const spd = Math.hypot(vx, vy);
    const len = Math.max(10, Math.min(68, spd * 0.14 + width * 3.5));
    const spr = this._acquireBloom(this.textures.spark);
    spr.x = x;
    spr.y = y;
    spr.rotation = Math.atan2(vy, vx);
    spr.scale.set(len / 64, Math.max(0.32, width / 4.2));
    spr.tint = color;
    spr.alpha = Math.min(1, alpha);
  }

  _placeSmoke(x, y, size, tint, alpha, rot = 0) {
    if (alpha <= 0.01 || size <= 1) return;
    const spr = this._acquireSmoke();
    spr.x = x;
    spr.y = y;
    const sc = size / 96;
    spr.scale.set(sc);
    spr.rotation = rot;
    spr.tint = tint;
    spr.alpha = Math.min(0.85, alpha);
  }

  _planeAlpha(itemPlane, player) {
    if (!player) return 1;
    if (player.superActive) return 0.92;
    if (itemPlane === 2) return 1.0;
    if (itemPlane === 1) {
      const av = Number.isFinite(this._angelsVis) ? this._angelsVis : (player.plane === 0 ? 0 : 1);
      if (av <= 0.005) return 0;
      if (player.plane === 0) return av * 0.26;
      return av;
    }
    if (itemPlane === player.plane) return 1.0;
    return itemPlane < player.plane ? 0.34 : 0.26;
  }

  /**
   * Renders the full WebGL weapon & combat FX layer for the current frame.
   */
  syncFrame(frame) {
    if (!this.ready || !this.app) return;

    const {
      W, H, viewW, viewH, camZoom = 1, dt, time,
      camX, camY, shakeX, shakeY,
      state, aircraftId, aim, active, angelsVis
    } = frame;
    this._angelsVis = angelsVis !== undefined ? Number(angelsVis) : 1.0;

    this.resize(viewW || W, viewH || H);
    const z = Number.isFinite(camZoom) && camZoom > 0 ? camZoom : 1;
    if (this.app.stage) this.app.stage.scale.set(z);
    this.elapsed = time || (this.elapsed + dt);

    // Clear per-frame pooled sprites and graphics
    this.trailGfx.clear();
    this.beamGfx.clear();
    this.ringGfx.clear();
    if (this.worldAimGfx) this.worldAimGfx.clear();
    this.screenFlashGfx.clear();
    if (this.pipperBackGfx) this.pipperBackGfx.clear();
    if (this.pipperGfx) this.pipperGfx.clear();
    if (this.pipperGlowSpr) this.pipperGlowSpr.visible = false;
    this.bloomUsed = 0;
    this.smokeUsed = 0;

    this._lastCam = {
      camX: camX || 0,
      camY: camY || 0,
      shakeX: shakeX || 0,
      shakeY: shakeY || 0,
      W: W || 1,
      H: H || 1,
      camZoom: z
    };

    if (!active || !state) {
      if (this.backdropSprite) this.backdropSprite.visible = false;
      if (this.abTrailMesh) this.abTrailMesh.visible = false;
      resetAfterburnerTrails(this.abTrailState);
      if (this.sceneContainer && this.sceneContainer.filters && this.sceneContainer.filters.length) {
        this.sceneContainer.filters = [];
      }
      this._finalizePools();
      return;
    }

    const canPostFx = Boolean(
      this.postShaderEnabled &&
      this.postFilter &&
      frame.active !== false
    );

    if (canPostFx) {
      if (this.backdropSprite) this.backdropSprite.visible = false;

      const screenW = viewW || this.lastW || 1280;
      const screenH = viewH || this.lastH || 800;
      // PixiJS v8 filterArea is in local container space (scaled by app.stage.scale = z),
      // so divide screen size by camZoom (z) to cover 100% of the viewport at Angels 20!
      const fW = W || (screenW / z);
      const fH = H || (screenH / z);
      this._filterRect.x = 0;
      this._filterRect.y = 0;
      this._filterRect.width = fW;
      this._filterRect.height = fH;
      this.sceneContainer.filterArea = this._filterRect;

      const aspect = screenW / Math.max(1, screenH);
      const rawTargets = frame.postFx || this._postFxTargets || {};
      stepPostFxState(this.postFxState, dt, { aspect, ...rawTargets });
      const postGroup = this.postFilter.resources && this.postFilter.resources.postUniforms;
      if (postGroup && postGroup.uniforms) {
        packPostFxUniforms(this.postFxState, postGroup.uniforms);
        if (typeof postGroup.update === 'function') postGroup.update();
      }
      if (!this.sceneContainer.filters || this.sceneContainer.filters[0] !== this.postFilter) {
        this.sceneContainer.filters = [this.postFilter];
      }
    } else {
      if (this.backdropSprite) this.backdropSprite.visible = false;
      if (this.sceneContainer && this.sceneContainer.filters && this.sceneContainer.filters.length) {
        this.sceneContainer.filters = [];
      }
    }

    const p = state.player;
    this.world.x = W * 0.5 - camX + (shakeX || 0);
    this.world.y = H * 0.5 - camY + (shakeY || 0);

    const cullX = W * 0.65 + 180;
    const cullY = H * 0.65 + 180;

    // 1. Player Jet GPU Hanging Trails, Calibrated Nozzle Plumes & Super Aura
    if (p && state.mode === 'playing') {
      this._renderPlayerJetFX(p, aircraftId, time, dt, frame);
    } else {
      if (this.abTrailMesh) this.abTrailMesh.visible = false;
      resetAfterburnerTrails(this.abTrailState);
    }

    // 2. Active Missiles, Plasma Orbs, Phase-Lances & Homing Trails
    if (state.bullets && state.bullets.length) {
      this._renderMissiles(state.bullets, p, aircraftId, camX, camY, cullX, cullY, time);
    }

    // 3. All Gun Beams, Tracers, Chain Lightning, FLIR Lasers, Gravity Helices & Orbital Lances
    if (state.tracers && state.tracers.length) {
      this._renderTracers(state.tracers, p, aircraftId, camX, camY, cullX, cullY, time);
    }

    // 4. GPU Shockwaves & Acoustic Sonobuoy Rings
    if (state.shockwaves && state.shockwaves.length) {
      this._renderShockwaves(state.shockwaves, p, camX, camY, cullX, cullY);
    }
    if (state.sonobuoys && state.sonobuoys.length) {
      this._renderSonobuoys(state.sonobuoys, p, time);
    }

    // 5. Explosions, Billowing Smoke, Additive Fireballs & Streaking Sparks
    if (state.particles && state.particles.length) {
      this._renderParticles(state.particles, p, camX, camY, cullX, cullY);
    }

    // 6. Enemy Bullets Subtle Additive Glow Core (makes threats crisp against dark ocean & Night Ops!)
    if (state.enemyBullets && state.enemyBullets.length) {
      this._renderEnemyBulletGlows(state.enemyBullets, p, camX, camY, cullX, cullY);
    }

    // 7. Transient GPU Bursts (flak clusters, muzzle starbursts, chaff glints, orbital shock flares)
    this._updateAndRenderBursts(dt, p, camX, camY, cullX, cullY);

    // 8. Subtle Screen-Space Bloom Pulse on Massive Detonations / Supers
    if (this.screenFlash.alpha > 0.004) {
      this.screenFlashGfx
        .rect(0, 0, W, H)
        .fill({ color: this.screenFlash.color, alpha: this.screenFlash.alpha });
      this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 1.45);
    }

    // 9. Top-Level 1986 Naval-Aviation LCOS Aiming Pipper & World Lock Brackets
    if (state.mode === 'playing' && aim && aim.active && p) {
      this._renderManualAimPipper(aim, p, time);
    }

    this._finalizePools();
  }

  _finalizePools() {
    for (let i = this.bloomUsed; i < this.bloomPool.length; i++) {
      this.bloomPool[i].visible = false;
    }
    for (let i = this.smokeUsed; i < this.smokePool.length; i++) {
      this.smokePool[i].visible = false;
    }
    if (this.app) {
      this.app.render();
    }
  }

  _syncHangingTrailMesh(p, acCfg, sc, bankScaleX, dt, time, frame) {
    if (!this.abTrailMesh || !this.abTrailGeo || !this.abTrailShader) return;
    const gNorm = Number.isFinite(frame && frame.gForce)
      ? frame.gForce
      : ((frame && frame.postFx && Number.isFinite(frame.postFx.gForce)) ? frame.postFx.gForce : 0);
    const wind = (frame && frame.wind) || (frame && frame.state && frame.state.wind) || null;
    const hasNapalmWake = Boolean(frame && frame.hasNapalmWake);
    const nightFactor = (frame && frame.state && frame.state.isNightOps) ? 1.0 : 0.0;

    const onCatRail = Boolean(frame && frame.state && (frame.state.launchTimer || 0) > 0.22);
    const profile = stepAfterburnerTrails(this.abTrailState, {
      dt,
      player: p,
      aircraftCfg: acCfg,
      playerScale: sc,
      bankScaleX,
      gNorm,
      wind,
      hasNapalmWake,
      active: !onCatRail
    });

    let hasSegments = false;
    const ribbons = this.abTrailState && this.abTrailState.ribbons;
    if (ribbons) {
      for (let i = 0; i < ribbons.length; i++) {
        if (ribbons[i].count >= 2) {
          hasSegments = true;
          break;
        }
      }
    }
    if (!hasSegments) {
      this.abTrailMesh.visible = false;
      return;
    }

    const stats = writeTrailsToBuffers(
      this.abTrailState,
      profile,
      this.abTrailPositions,
      this.abTrailUvs,
      this.abTrailMetas,
      this.abTrailIndices
    );

    if (!stats || stats.quadCount <= 0) {
      this.abTrailMesh.visible = false;
      return;
    }

    const posBuf = this.abTrailGeo.getBuffer('aPosition');
    const uvBuf = this.abTrailGeo.getBuffer('aUV');
    const metaBuf = this.abTrailGeo.getBuffer('aMeta');
    const idxBuf = this.abTrailGeo.getIndex();
    if (posBuf) posBuf.update();
    if (uvBuf) uvBuf.update();
    if (metaBuf) metaBuf.update();
    if (idxBuf) idxBuf.update();

    const trailGroup = this.abTrailShader.resources && this.abTrailShader.resources.trailUniforms;
    if (trailGroup && trailGroup.uniforms) {
      const u = trailGroup.uniforms;
      u.uTimeMode[0] = time;
      u.uTimeMode[1] = profile.mode;
      u.uTimeMode[2] = profile.shockFreq;
      u.uTimeMode[3] = profile.turbScale;
      u.uCoreCol.set(profile.coreCol);
      u.uMidCol.set(profile.midCol);
      u.uTailCol.set(profile.tailCol);
      u.uStyleParams[0] = profile.opacity;
      u.uStyleParams[1] = profile.dissolvePower;
      u.uStyleParams[2] = profile.helixSpeed;
      u.uStyleParams[3] = nightFactor;
      if (typeof trailGroup.update === 'function') trailGroup.update();
    }

    const wantBlend = profile.blend === 'normal' ? 'normal' : 'add';
    if (this.abTrailMesh.blendMode !== wantBlend) {
      this.abTrailMesh.blendMode = wantBlend;
    }
    this.abTrailMesh.visible = true;
  }

  _renderPlayerJetFX(p, aircraftId, time, dt = 0.016, frame = null) {
    const isSuper = !!p.superActive;
    const isBurner = !!p.abActive || isSuper;
    const acCfg = (frame && frame.aircraftCfg) || { id: aircraftId };
    const sc = (frame && Number.isFinite(frame.playerScale))
      ? frame.playerScale
      : (isSuper ? 1.32 : (0.72 + (p.visualPlane || 0) * 0.44));
    const bankScaleX = (frame && Number.isFinite(frame.bankScaleX)) ? frame.bankScaleX : 1;
    const cos = Math.cos(p.heading);
    const sin = Math.sin(p.heading);
    const perpX = -sin;
    const perpY = cos;

    const damageRatio = Number.isFinite(frame && frame.damageRatio)
      ? Math.max(0, Math.min(1, frame.damageRatio))
      : (Number.isFinite(p && p.damageRatio)
        ? Math.max(0, Math.min(1, p.damageRatio))
        : ((p && p.maxHp > 0 && Number.isFinite(p.hp)) ? Math.max(0, Math.min(1, 1 - p.hp / p.maxHp)) : 0));
    const heavyStarboardDamage = Boolean(!isSuper && damageRatio > DAMAGE_SMOKE_CONFIG.threshold);

    // Step and render world-space hanging GPU ribbon trails (Mach plasma / helical prop-wash / subsonic / gravitic)
    this._syncHangingTrailMesh(p, acCfg, sc, bankScaleX, dt, time, frame);

    // Calibrated world-space nozzle coordinates shared 1:1 with worldRenderer.js
    const nozInfo = computeWorldNozzlePositions(p, acCfg, sc, bankScaleX, p.wingSweep || 0);
    const kind = nozInfo.exhaustKind;

    // Aircraft-tailored nozzle thruster palette
    let outerCol = 0x38bdf8;
    let innerCol = 0xfef08a;
    if (aircraftId === 's4') {
      outerCol = 0x34d399;
      innerCol = 0xc084fc;
    } else if (aircraftId === 'f22') {
      outerCol = 0xe879f9;
      innerCol = 0x38bdf8;
    } else if (aircraftId === 'sr71') {
      outerCol = 0x0ea5e9;
      innerCol = 0xe0f2fe;
    } else if (aircraftId === 'x29') {
      outerCol = 0xf43f5e;
      innerCol = 0xfef08a;
    } else if (aircraftId === 'ea6b') {
      outerCol = 0xa78bfa;
      innerCol = 0xfde047;
    } else if (aircraftId === 'a6' || aircraftId === 's3b') {
      outerCol = 0xf97316;
      innerCol = 0xfde047;
    }
    if (isSuper && kind !== 'gravitic') {
      outerCol = 0xf59e0b;
      innerCol = 0xffffff;
    }

    const flicker = 0.88 + Math.sin(time * 48) * 0.12;
    const sputterWave = 0.5 + 0.5 * Math.sin(time * 31.0 + Math.sin(time * 13.0) * 2.2);

    if (kind === 'gravitic') {
      // Element-115 glowing anti-gravity ring under the S-4 saucer
      const pulse = 0.78 + 0.22 * Math.sin(time * 9);
      this._placeGlow(p.x, p.y, (isBurner ? 118 : 74) * sc * pulse, outerCol, isBurner ? 0.58 : 0.34);
      this._placeGlow(p.x, p.y, (isBurner ? 62 : 38) * sc, innerCol, isBurner ? 0.52 : 0.28, this.textures.star, time * 2.4);
    } else if (kind === 'propwash') {
      // Turboprop aircraft (E-2C / AC-130): NO neon jet flames!
      // Subtle translucent air-slipstream highlights behind each nacelle during Overboost.
      if (isBurner) {
        const streakLen = (isSuper ? 34 : 24) * sc;
        for (const noz of nozInfo.nozzles) {
          const sx = noz.x - cos * (6 * sc);
          const sy = noz.y - sin * (6 * sc);
          const ex = sx - cos * streakLen;
          const ey = sy - sin * streakLen;
          this.trailGfx
            .moveTo(sx, sy)
            .lineTo(ex, ey)
            .stroke({
              width: 1.6 * sc,
              color: 0xe2e8f0,
              alpha: 0.20,
              cap: 'round'
            });
        }
      }
      if (isSuper) {
        const noseX = p.x + cos * (24 * sc);
        const noseY = p.y + sin * (24 * sc);
        this._placeGlow(p.x, p.y, 128 * sc, outerCol, 0.34);
        this._placeGlow(noseX, noseY, 50 * sc, 0xffffff, 0.52, this.textures.star, p.heading);
      }
    } else if (kind === 'subsonic') {
      // Non-afterburning turbojets & high-bypass turbofans (A-6E, EA-6B, S-3B):
      // Compact warm aft nozzle flare strictly behind the calibrated exhaust port.
      for (const noz of nozInfo.nozzles) {
        const stbdSputter = heavyStarboardDamage && noz.sx > 0;
        if (stbdSputter && sputterWave < 0.28) continue;
        const dmgScale = stbdSputter ? (0.58 + sputterWave * 0.25) : 1.0;
        const plumeLen = (isBurner ? 26 : 12) * sc * flicker * dmgScale;
        const plumeW = (isBurner ? 0.42 : 0.24) * sc;
        const px = noz.x - cos * (plumeLen * 0.62);
        const py = noz.y - sin * (plumeLen * 0.62);

        const spr = this._acquireBloom(this.textures.plume);
        spr.x = px;
        spr.y = py;
        spr.rotation = p.heading;
        spr.scale.set(plumeLen / 96, plumeW);
        spr.tint = outerCol;
        spr.alpha = (isBurner ? 0.46 : 0.20) * dmgScale;

        if (isBurner) {
          const lipX = noz.x - cos * (7 * sc);
          const lipY = noz.y - sin * (7 * sc);
          this._placeGlow(lipX, lipY, 16 * sc * flicker, outerCol, 0.32 * dmgScale);
        }
      }
      if (isSuper) {
        const noseX = p.x + cos * (24 * sc);
        const noseY = p.y + sin * (24 * sc);
        this._placeGlow(p.x, p.y, 132 * sc, outerCol, 0.36);
        this._placeGlow(noseX, noseY, 52 * sc, 0xffffff, 0.55, this.textures.star, p.heading);
      }
    } else {
      // Supersonic Afterburning Fighters (F-14A, F/A-18C, F-35B, F-22A, SR-71A, X-29A):
      // Strictly aft-anchored Mach-diamond core plumes + tight aft lip glow.
      const singleEngine = nozInfo.nozzles.length === 1;
      const wScale = singleEngine ? 1.18 : 0.92;
      for (const noz of nozInfo.nozzles) {
        const stbdSputter = heavyStarboardDamage && noz.sx > 0;
        if (stbdSputter && sputterWave < 0.26) continue;
        const dmgScale = stbdSputter ? (0.60 + sputterWave * 0.28) : 1.0;
        const plumeLen = (isBurner ? 76 : 26) * sc * flicker * dmgScale;
        const plumeW = (isBurner ? 0.96 : 0.42) * sc * wScale;
        // Center shifted 54% aft so the base never intrudes into the fuselage sprite
        const px = noz.x - cos * (plumeLen * 0.54);
        const py = noz.y - sin * (plumeLen * 0.54);

        const spr = this._acquireBloom(this.textures.plume);
        spr.x = px;
        spr.y = py;
        spr.rotation = p.heading;
        spr.scale.set(plumeLen / 96, plumeW);
        spr.tint = outerCol;
        spr.alpha = (isBurner ? 0.90 : 0.42) * dmgScale;

        if (isBurner) {
          const coreSpr = this._acquireBloom(this.textures.plume);
          coreSpr.x = noz.x - cos * (plumeLen * 0.36);
          coreSpr.y = noz.y - sin * (plumeLen * 0.36);
          coreSpr.rotation = p.heading;
          coreSpr.scale.set((plumeLen * 0.58) / 96, plumeW * 0.52);
          coreSpr.tint = innerCol;
          coreSpr.alpha = 0.96 * dmgScale;

          // Tight aft nozzle lip bloom (shifted 6px aft so tail stays razor-sharp)
          const lipX = noz.x - cos * (6 * sc);
          const lipY = noz.y - sin * (6 * sc);
          this._placeGlow(lipX, lipY, 26 * sc * flicker, outerCol, 0.56 * dmgScale);
        }
      }

      // Supersonic vapor Mach cone & wingtip condensation streaks when afterburner or Super Mode is active
      if (isBurner) {
        const noseX = p.x + cos * (24 * sc);
        const noseY = p.y + sin * (24 * sc);
        const coneLen = (isSuper ? 62 : 42) * sc;
        const spread = isSuper ? 0.62 : 0.52;
        const lx = noseX - Math.cos(p.heading - spread) * coneLen;
        const ly = noseY - Math.sin(p.heading - spread) * coneLen;
        const rx = noseX - Math.cos(p.heading + spread) * coneLen;
        const ry = noseY - Math.sin(p.heading + spread) * coneLen;

        this.ringGfx
          .moveTo(lx, ly)
          .lineTo(noseX, noseY)
          .lineTo(rx, ry)
          .stroke({
            width: isSuper ? 3.4 : 2.2,
            color: isSuper ? 0xfef08a : outerCol,
            alpha: isSuper ? 0.64 : 0.42,
            cap: 'round',
            join: 'round'
          });

        // Twin wingtip vapor condensation ribbons (bank-foreshortered to match airframe)
        const wingSpan = 22 * sc * Math.abs(bankScaleX);
        const vaporLen = (isSuper ? 64 : 40) * sc;
        for (const side of [-1, 1]) {
          const wx = p.x - cos * (6 * sc) + perpX * wingSpan * side;
          const wy = p.y - sin * (6 * sc) + perpY * wingSpan * side;
          this.trailGfx
            .moveTo(wx, wy)
            .lineTo(wx - cos * vaporLen, wy - sin * vaporLen)
            .stroke({
              width: isSuper ? 2.4 : 1.5,
              color: isSuper ? 0xfef08a : 0xe0f2fe,
              alpha: isSuper ? 0.48 : 0.28,
              cap: 'round'
            });
        }

        if (isSuper) {
          this._placeGlow(p.x, p.y, 138 * sc, outerCol, 0.38);
          this._placeGlow(noseX, noseY, 56 * sc, 0xffffff, 0.58, this.textures.star, p.heading);
        }
      }
    }

    // Battle-damaged starboard nozzle sputtering amber-orange spark streaks (strictly aft of calibrated tailpipe)
    if (heavyStarboardDamage) {
      const sev = Math.min(1, (damageRatio - DAMAGE_SMOKE_CONFIG.threshold) / (1 - DAMAGE_SMOKE_CONFIG.threshold));
      const dmgNoz = computeStarboardDamageNozzleWorld(p, acCfg, sc, bankScaleX, p.wingSweep || 0, 5.5);
      const emberPulse = Math.max(0, Math.sin(time * 27.0 + Math.sin(time * 9.5) * 3.1));
      if (emberPulse > 0.32) {
        this._placeGlow(dmgNoz.x, dmgNoz.y, (13 + sev * 7) * sc * emberPulse, 0xf97316, (0.28 + sev * 0.24) * emberPulse);
      }
      // Intermittent hot orange-gold spark needles shooting aft behind the smoking starboard engine
      for (let si = 0; si < 2; si++) {
        const ph = (time * (4.6 + si * 2.1) + si * 0.47) % 1;
        if (ph > 0.46) continue;
        const t = ph / 0.46;
        const backD = (6 + t * (28 + sev * 18)) * sc;
        const latOff = Math.sin(time * 19.0 + si * 5.2) * (2.0 + t * 5.5) * sc;
        const sx = dmgNoz.x - cos * backD + perpX * latOff;
        const sy = dmgNoz.y - sin * backD + perpY * latOff;
        const svx = -cos * 145 + perpX * latOff * 3.2;
        const svy = -sin * 145 + perpY * latOff * 3.2;
        this._placeSpark(sx, sy, svx, svy, (1.8 + sev * 0.9) * sc, si === 0 ? 0xf97316 : 0xfde047, (1 - t) * (0.62 + sev * 0.30));
      }
    }
  }

  _renderMissiles(bullets, player, aircraftId, camX, camY, cullX, cullY, time) {
    const tg = this.trailGfx;
    const rg = this.ringGfx;
    const bg = this.beamGfx;

    for (let i = 0, n = bullets.length; i < n; i++) {
      const b = bullets[i];
      // Record position history even near screen edge so trails enter smoothly
      let hist = this.missileTrails.get(b);
      if (!hist) {
        hist = [];
        this.missileTrails.set(b, hist);
      }
      const lastPt = hist[hist.length - 1];
      if (!lastPt || ((b.x - lastPt.x) * (b.x - lastPt.x) + (b.y - lastPt.y) * (b.y - lastPt.y)) > 6.25) {
        hist.push({ x: b.x, y: b.y });
        if (hist.length > 24) hist.shift();
      }

      if (Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;

      const rawPlaneAlpha = this._planeAlpha(b.plane, player);
      if (rawPlaneAlpha <= 0.005) continue;
      const alpha = Math.min(1, rawPlaneAlpha + 0.35);
      const prof = resolveMissileProfile(b, aircraftId);
      const ang = Math.atan2(b.vy || 0, b.vx || 1);
      const tierBoost = 1 + Math.min(0.6, (b.vfxTier || 0) * 0.12);
      const trailCol = b.trailColor ? hexToInt(b.trailColor, prof.trailColor) : prof.trailColor;

      // 1. Curved GPU Ribbon Trail
      const hLen = hist.length;
      if (hLen >= 2) {
        for (let k = 1; k < hLen; k++) {
          const t0 = (k - 1) / (hLen - 1);
          const t1 = k / (hLen - 1);
          let x0 = hist[k - 1].x;
          let y0 = hist[k - 1].y;
          let x1 = hist[k].x;
          let y1 = hist[k].y;

          // Sidewinder / Foo-Fighter corkscrew spiral displacement along perpendicular vector
          if (prof.corkscrewAmp > 0) {
            const dx = x1 - x0;
            const dy = y1 - y0;
            const segL = Math.hypot(dx, dy) || 1;
            const px = -dy / segL;
            const py = dx / segL;
            const wave0 = Math.sin(time * prof.corkscrewFreq + k * 0.95 + (b.r || 5)) * prof.corkscrewAmp * (1 - t0 * 0.72);
            const wave1 = Math.sin(time * prof.corkscrewFreq + (k + 1) * 0.95 + (b.r || 5)) * prof.corkscrewAmp * (1 - t1 * 0.72);
            x0 += px * wave0;
            y0 += py * wave0;
            x1 += px * wave1;
            y1 += py * wave1;
          }

          const segW = Math.max(1.0, prof.ribbonWidth * t1 * tierBoost);
          const segA = t1 * t1 * alpha;

          // Outer additive plasma glow ribbon
          tg.moveTo(x0, y0).lineTo(x1, y1).stroke({
            width: segW * 2.35,
            color: prof.glowColor,
            alpha: segA * 0.34,
            cap: 'round'
          });
          // Mid colored exhaust stream
          tg.moveTo(x0, y0).lineTo(x1, y1).stroke({
            width: segW * 1.15,
            color: trailCol,
            alpha: segA * 0.78,
            cap: 'round'
          });
          // Hot white ignition spine near tail
          if (t1 > 0.55) {
            tg.moveTo(x0, y0).lineTo(x1, y1).stroke({
              width: Math.max(1.2, segW * 0.45),
              color: prof.coreColor,
              alpha: segA * 0.92,
              cap: 'round'
            });
          }
        }

        // Trailing smoke puff every few points for Phoenix / Sidewinder contrast
        if (prof.trailStyle === 'corkscrew' || prof.trailStyle === 'phoenix_vortex') {
          const midPt = hist[Math.floor(hLen * 0.35)];
          if (midPt) {
            this._placeSmoke(midPt.x, midPt.y, 16 * tierBoost, prof.smokeColor, 0.24 * alpha, time + i);
          }
        }
      }

      // 2. Style-Specific Warhead & Supersonic Effects
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const tailX = b.x - cos * 14;
      const tailY = b.y - sin * 14;
      const noseX = b.x + cos * 12;
      const noseY = b.y + sin * 12;

      if (prof.trailStyle === 'cosmic_orb') {
        // S-4 Foo-Fighter Element-115 Plasma Orb + orbiting energy moons
        const pulse = 0.88 + 0.18 * Math.sin(time * 16 + i);
        this._placeGlow(b.x, b.y, 68 * prof.flareScale * pulse, prof.glowColor, 0.72 * alpha);
        this._placeGlow(b.x, b.y, 34 * prof.flareScale, prof.trailColor, 0.95 * alpha);
        this._placeGlow(b.x, b.y, 24 * prof.flareScale, 0xffffff, 0.95 * alpha, this.textures.star, time * 5 + i);

        // Two orbiting plasma satellites
        for (let m = 0; m < 2; m++) {
          const oa = time * 11 + i * 2.1 + m * Math.PI;
          const ox = b.x + Math.cos(oa) * 13;
          const oy = b.y + Math.sin(oa) * 13;
          this._placeGlow(ox, oy, 18, m === 0 ? 0x6ee7b7 : 0xe879f9, 0.92 * alpha);
        }
      } else if (prof.trailStyle === 'phase_spear') {
        // Tachyon Phase-Lance / Raptor JATM glowing spearhead + echo chevrons
        const backX = b.x - cos * 22;
        const backY = b.y - sin * 22;
        const perpX = -sin * 6;
        const perpY = cos * 6;
        bg.moveTo(noseX + cos * 6, noseY + sin * 6)
          .lineTo(b.x + perpX, b.y + perpY)
          .lineTo(backX, backY)
          .lineTo(b.x - perpX, b.y - perpY)
          .closePath()
          .fill({ color: prof.trailColor, alpha: 0.85 * alpha });
        this._placeGlow(b.x, b.y, 54 * tierBoost, prof.glowColor, 0.7 * alpha);
        this._placeGlow(noseX, noseY, 30 * tierBoost, 0xffffff, 0.92 * alpha, this.textures.star, ang);
      } else {
        // Rocket motor flare at missile tail + subtle halo around warhead
        const flick = 0.84 + 0.22 * Math.sin(time * 42 + i * 3.1);
        this._placeGlow(tailX, tailY, 44 * prof.flareScale * tierBoost * flick, prof.glowColor, 0.78 * alpha);
        this._placeGlow(tailX, tailY, 26 * prof.flareScale * flick, prof.coreColor, 0.92 * alpha, this.textures.star, ang);
        if (b.kind === 'phoenix' || b.kind === 'superPhoenix') {
          this._placeGlow(b.x, b.y, 64 * tierBoost, prof.trailColor, 0.42 * alpha);
        }
      }

      // 3. Supersonic Mach-Cone Bow Wave (Sparrow / AMRAAM / Phoenix / Tachyon)
      if (prof.machCone) {
        const coneLen = b.kind === 'superPhoenix' ? 24 : 18;
        const lx = noseX - Math.cos(ang - 0.56) * coneLen;
        const ly = noseY - Math.sin(ang - 0.56) * coneLen;
        const rx = noseX - Math.cos(ang + 0.56) * coneLen;
        const ry = noseY - Math.sin(ang + 0.56) * coneLen;
        rg.moveTo(lx, ly).lineTo(noseX, noseY).lineTo(rx, ry).stroke({
          width: 2.0,
          color: prof.coreColor,
          alpha: 0.65 * alpha,
          cap: 'round',
          join: 'round'
        });
      }

      // 4. Target Lock-On Diamond & Subtle Guidance Paint (when target is alive and on-screen)
      const tgt = b.target;
      if (tgt && tgt.hp > 0 && Math.abs(tgt.x - camX) < cullX && Math.abs(tgt.y - camY) < cullY) {
        const lr = (tgt.r || 16) + 7 + Math.sin(time * 16 + i) * 2.2;
        if (prof.trailStyle === 'mach_radar') {
          // Thin translucent active-radar lock beam from missile nose to target
          rg.moveTo(noseX, noseY).lineTo(tgt.x, tgt.y).stroke({
            width: 1.0,
            color: prof.lockColor,
            alpha: 0.16 * alpha
          });
        }
        // Crisp rotating diamond lock reticle
        const rot = prof.trailStyle === 'corkscrew' ? time * 3.2 : Math.PI / 4;
        const pts = [];
        for (let c = 0; c < 4; c++) {
          const ca = rot + (c * Math.PI) / 2;
          pts.push(tgt.x + Math.cos(ca) * lr, tgt.y + Math.sin(ca) * lr);
        }
        rg.poly(pts, true).stroke({
          width: 1.4,
          color: prof.lockColor,
          alpha: 0.42 * alpha
        });
      }
    }
  }

  _renderTracers(tracers, player, aircraftId, camX, camY, cullX, cullY, time) {
    const bg = this.beamGfx;
    const rg = this.ringGfx;

    for (let i = 0, n = tracers.length; i < n; i++) {
      const tr = tracers[i];
      if (
        Math.abs(tr.x1 - camX) > cullX && Math.abs(tr.x2 - camX) > cullX &&
        Math.abs(tr.y1 - camY) > cullY && Math.abs(tr.y2 - camY) > cullY
      ) {
        continue;
      }

      const lifeRatio = Math.max(0, tr.life / Math.max(0.001, tr.maxLife));
      const pAlpha = this._planeAlpha(tr.plane, player);
      const a = lifeRatio * pAlpha;
      if (a <= 0.01) continue;

      const prof = resolveGunProfile(tr, aircraftId);
      const baseW = (tr.width || 2.0) * prof.widthScale;
      const customCol = tr.color ? hexToInt(tr.color, prof.midColor) : prof.midColor;
      const dx = tr.x2 - tr.x1;
      const dy = tr.y2 - tr.y1;
      const len = Math.hypot(dx, dy) || 1;
      const ang = Math.atan2(dy, dx);
      const nx = -dy / len;
      const ny = dx / len;

      switch (prof.style) {
        case 'lightning': {
          // True jagged branching GPU electric lightning bolt!
          const segs = Math.max(5, Math.min(22, Math.floor(len / 26)));
          const jitterAmp = Math.min(22, 9 + len * 0.045);
          const seed = Math.floor(time * 40) + i * 37;
          const pts = [{ x: tr.x1, y: tr.y1 }];

          for (let s = 1; s < segs; s++) {
            const frac = s / segs;
            const h = Math.sin(seed * 12.9898 + s * 78.233) * 43758.5453;
            const rnd = (h - Math.floor(h)) * 2 - 1;
            const env = Math.sin(frac * Math.PI);
            pts.push({
              x: tr.x1 + dx * frac + nx * rnd * jitterAmp * env,
              y: tr.y1 + dy * frac + ny * rnd * jitterAmp * env
            });
          }
          pts.push({ x: tr.x2, y: tr.y2 });

          // Wide electric outer glow
          bg.moveTo(pts[0].x, pts[0].y);
          for (let s = 1; s < pts.length; s++) bg.lineTo(pts[s].x, pts[s].y);
          bg.stroke({ width: baseW * 5.2, color: prof.glowColor, alpha: a * 0.32, cap: 'round', join: 'round' });

          // Mid neon plasma arc
          bg.moveTo(pts[0].x, pts[0].y);
          for (let s = 1; s < pts.length; s++) bg.lineTo(pts[s].x, pts[s].y);
          bg.stroke({ width: baseW * 2.2, color: customCol, alpha: a * 0.88, cap: 'round', join: 'round' });

          // White-hot electric filament core
          bg.moveTo(pts[0].x, pts[0].y);
          for (let s = 1; s < pts.length; s++) bg.lineTo(pts[s].x, pts[s].y);
          bg.stroke({ width: Math.max(1.3, baseW * 0.85), color: 0xffffff, alpha: a, cap: 'round', join: 'round' });

          // Secondary fork tendrils off midpoint vertices
          if (pts.length > 3) {
            const midIdx = Math.floor(pts.length * 0.5);
            const mp = pts[midIdx];
            const forkDir = (seed % 2 === 0 ? 1 : -1);
            const fx1 = mp.x + (dx / len) * 16 + nx * forkDir * 18;
            const fy1 = mp.y + (dy / len) * 16 + ny * forkDir * 18;
            const fx2 = fx1 + (dx / len) * 14 + nx * forkDir * 10;
            const fy2 = fy1 + (dy / len) * 14 + ny * forkDir * 10;
            bg.moveTo(mp.x, mp.y).lineTo(fx1, fy1).lineTo(fx2, fy2).stroke({
              width: Math.max(1.2, baseW * 0.9),
              color: prof.midColor,
              alpha: a * 0.72,
              cap: 'round'
            });
          }

          this._placeGlow(tr.x1, tr.y1, 34 * a, prof.glowColor, a * 0.65);
          this._placeGlow(tr.x2, tr.y2, 52 * a, prof.midColor, a * 0.85, this.textures.star, time * 8 + i);
          break;
        }

        case 'helix': {
          // Element-115 Gravity-A Double-Helix Braided Plasma Beam!
          const steps = Math.max(10, Math.min(44, Math.floor(len / 14)));
          const waves = Math.min(11, Math.max(5, len / 65));
          const amp = 7.5 + baseW * 1.4;
          const phase = time * 26 + i * 1.7;

          // Center ionized beam
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 4.4,
            color: prof.glowColor,
            alpha: a * 0.28,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.6, baseW * 1.1),
            color: 0xffffff,
            alpha: a * 0.92,
            cap: 'round'
          });

          // Twin sinusoidal strands (emerald + violet)
          for (let strand = 0; strand < 2; strand++) {
            const sCol = strand === 0 ? prof.midColor : prof.glowColor;
            const sSign = strand === 0 ? 1 : -1;
            bg.moveTo(tr.x1, tr.y1);
            for (let s = 1; s <= steps; s++) {
              const frac = s / steps;
              const env = Math.sin(frac * Math.PI);
              const wv = Math.sin(frac * Math.PI * waves - phase) * amp * env * sSign;
              bg.lineTo(tr.x1 + dx * frac + nx * wv, tr.y1 + dy * frac + ny * wv);
            }
            bg.stroke({ width: Math.max(1.6, baseW * 0.95), color: sCol, alpha: a * 0.88, cap: 'round' });
          }

          this._placeGlow(tr.x1, tr.y1, 44 * a, prof.midColor, a * 0.72);
          this._placeGlow(tr.x2, tr.y2, 66 * a, prof.glowColor, a * 0.88, this.textures.star, time * 6);
          break;
        }

        case 'railgun': {
          // SR-71 Mach-3 Hypersonic Kinetic Rail Lance with expanding Mach rings along axis!
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 5.2,
            color: prof.glowColor,
            alpha: a * 0.34,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 2.1,
            color: prof.midColor,
            alpha: a * 0.92,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.5, baseW * 0.95),
            color: 0xffffff,
            alpha: a,
            cap: 'round'
          });

          // Supersonic Mach shock rings perpendicular to beam
          const ringCount = Math.max(2, Math.min(9, Math.floor(len / 75)));
          for (let r = 1; r <= ringCount; r++) {
            const frac = r / (ringCount + 1);
            const rx = tr.x1 + dx * frac;
            const ry = tr.y1 + dy * frac;
            const rad = (8 + (1 - lifeRatio) * 18) * (0.75 + frac * 0.35);
            rg.moveTo(rx - nx * rad, ry - ny * rad)
              .lineTo(rx + nx * rad, ry + ny * rad)
              .stroke({ width: 2.0, color: 0xe0f2fe, alpha: a * 0.78, cap: 'round' });
          }

          this._placeGlow(tr.x1, tr.y1, 48 * a, prof.midColor, a * 0.8, this.textures.star, ang);
          this._placeGlow(tr.x2, tr.y2, 64 * a, prof.glowColor, a * 0.9, this.textures.star, ang);
          break;
        }

        case 'orbital': {
          // SR-71 Orbital Recon Sky-Pillar slamming down from orbit!
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 8.5,
            color: prof.glowColor,
            alpha: a * 0.32,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 3.8,
            color: prof.midColor,
            alpha: a * 0.85,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 1.6,
            color: 0xffffff,
            alpha: a,
            cap: 'round'
          });
          // Concentric ground impact shock ellipses
          const exp = 1 - lifeRatio;
          rg.circle(tr.x2, tr.y2, 16 + exp * 58).stroke({ width: 3.0, color: 0x38bdf8, alpha: a * 0.85 });
          rg.circle(tr.x2, tr.y2, 8 + exp * 34).stroke({ width: 2.0, color: 0xffffff, alpha: a * 0.95 });
          this._placeGlow(tr.x2, tr.y2, 130 * a, 0x38bdf8, a * 0.92, this.textures.star, time * 3);
          break;
        }

        case 'optical_crit': {
          // AN/AXX-1 TCS Optical Lock Crit: converging gold rails + target diamond reticle + solar flare
          const spread = 8 * lifeRatio;
          bg.moveTo(tr.x1 + nx * spread, tr.y1 + ny * spread).lineTo(tr.x2, tr.y2).stroke({
            width: 1.5,
            color: prof.midColor,
            alpha: a * 0.72
          });
          bg.moveTo(tr.x1 - nx * spread, tr.y1 - ny * spread).lineTo(tr.x2, tr.y2).stroke({
            width: 1.5,
            color: prof.midColor,
            alpha: a * 0.72
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 4.6,
            color: prof.glowColor,
            alpha: a * 0.42,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 1.5,
            color: 0xffffff,
            alpha: a,
            cap: 'round'
          });

          // Optical lock diamond at hit point
          const dr = 14 + (1 - lifeRatio) * 14;
          rg.poly([tr.x2, tr.y2 - dr, tr.x2 + dr, tr.y2, tr.x2, tr.y2 + dr, tr.x2 - dr, tr.y2], true)
            .stroke({ width: 2.0, color: 0xfef08a, alpha: a * 0.9 });

          this._placeGlow(tr.x1, tr.y1, 52 * a, prof.midColor, a * 0.85, this.textures.star, ang);
          this._placeGlow(tr.x2, tr.y2, 88 * a, prof.glowColor, a * 0.95, this.textures.star, ang + Math.PI / 4);
          break;
        }

        case 'flir': {
          // NITE Hawk FLIR / EOTS green designator beam + tactical bracket ticks
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 4.2,
            color: prof.glowColor,
            alpha: a * 0.34,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 1.6,
            color: prof.midColor,
            alpha: a * 0.92,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.0, baseW * 0.65),
            color: 0xffffff,
            alpha: a,
            cap: 'round'
          });
          // Crosshair tick reticle on target
          const cr = 16;
          rg.moveTo(tr.x2 - cr, tr.y2).lineTo(tr.x2 - 6, tr.y2)
            .moveTo(tr.x2 + 6, tr.y2).lineTo(tr.x2 + cr, tr.y2)
            .moveTo(tr.x2, tr.y2 - cr).lineTo(tr.x2, tr.y2 - 6)
            .moveTo(tr.x2, tr.y2 + 6).lineTo(tr.x2, tr.y2 + cr)
            .stroke({ width: 1.8, color: 0x4ade80, alpha: a * 0.92 });
          this._placeGlow(tr.x2, tr.y2, 54 * a, prof.midColor, a * 0.85);
          break;
        }

        case 'howitzer':
        case 'incendiary': {
          // Heavy incandescent cannon/howitzer shell streak with molten bloom & fiery muzzle cone
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 4.8,
            color: prof.glowColor,
            alpha: a * 0.42,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 2.1,
            color: prof.midColor,
            alpha: a * 0.92,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.5, baseW * 0.95),
            color: prof.coreColor,
            alpha: a,
            cap: 'round'
          });
          this._placeGlow(tr.x1, tr.y1, 56 * prof.muzzleScale * a, prof.glowColor, a * 0.88, this.textures.star, ang);
          this._placeGlow(tr.x2, tr.y2, 74 * prof.muzzleScale * a, prof.midColor, a * 0.92);
          break;
        }

        case 'overclock': {
          // TF30 Bleed-Air Overclock / Stinger / Apex Predator: superheated white-hot plasma beam + pulse rings
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 5.0,
            color: prof.glowColor,
            alpha: a * 0.36,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 2.2,
            color: customCol,
            alpha: a * 0.9,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.5, baseW * 1.0),
            color: 0xffffff,
            alpha: a,
            cap: 'round'
          });
          const pulseFrac = 1 - lifeRatio * 0.7;
          const px = tr.x1 + dx * pulseFrac;
          const py = tr.y1 + dy * pulseFrac;
          this._placeGlow(px, py, 36 * a, 0xfef08a, a * 0.88);
          this._placeGlow(tr.x1, tr.y1, 46 * a, prof.glowColor, a * 0.82, this.textures.star, ang);
          this._placeGlow(tr.x2, tr.y2, 56 * a, prof.midColor, a * 0.88, this.textures.star, ang);
          break;
        }

        case 'snap_mach':
        case 'blossom': {
          // X-29 Unstable Mach / F-35B Death Blossom: razor neon-crimson/magenta beam + shock chevron
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 4.8,
            color: prof.glowColor,
            alpha: a * 0.38,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 2.0,
            color: customCol,
            alpha: a * 0.92,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.2, baseW * 0.85),
            color: 0xffffff,
            alpha: a,
            cap: 'round'
          });
          this._placeGlow(tr.x1, tr.y1, 40 * a, customCol, a * 0.78);
          this._placeGlow(tr.x2, tr.y2, 60 * a, prof.glowColor, a * 0.9, this.textures.star, ang + time * 4);
          break;
        }

        case 'datalink': {
          // E-2C Hawkeye CAP Data-Link: tactical cyan segmented beam + diamond ping
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 3.6,
            color: prof.glowColor,
            alpha: a * 0.3,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 1.4,
            color: prof.midColor,
            alpha: a * 0.9,
            cap: 'round'
          });
          const midX = tr.x1 + dx * 0.5;
          const midY = tr.y1 + dy * 0.5;
          rg.poly([midX, midY - 6, midX + 6, midY, midX, midY + 6, midX - 6, midY], true)
            .stroke({ width: 1.5, color: 0x67e8f9, alpha: a * 0.85 });
          this._placeGlow(tr.x2, tr.y2, 42 * a, prof.midColor, a * 0.8);
          break;
        }

        case 'rotary':
        default: {
          // M61A1 / M61A2 Rotary Cannon: volumetric additive tracer glow + blazing muzzle starburst + impact glint!
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 4.2,
            color: prof.glowColor,
            alpha: a * 0.32,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: baseW * 1.85,
            color: customCol,
            alpha: a * 0.88,
            cap: 'round'
          });
          bg.moveTo(tr.x1, tr.y1).lineTo(tr.x2, tr.y2).stroke({
            width: Math.max(1.1, baseW * 0.78),
            color: prof.coreColor,
            alpha: a,
            cap: 'round'
          });

          // Crisp rotating muzzle starburst at nose + bright ricochet flash at target
          this._placeGlow(tr.x1, tr.y1, 32 * prof.muzzleScale * a, prof.midColor, a * 0.85, this.textures.star, ang + i);
          this._placeGlow(tr.x2, tr.y2, 38 * prof.muzzleScale * a, prof.glowColor, a * 0.78);
          break;
        }
      }
    }
  }

  _renderShockwaves(shockwaves, player, camX, camY, cullX, cullY) {
    const rg = this.ringGfx;
    for (let i = 0, n = shockwaves.length; i < n; i++) {
      const sw = shockwaves[i];
      if (Math.abs(sw.x - camX) > cullX + sw.r || Math.abs(sw.y - camY) > cullY + sw.r) continue;
      const lifeRatio = Math.max(0, sw.life / Math.max(0.001, sw.maxLife));
      const a = lifeRatio * this._planeAlpha(sw.plane, player);
      if (a <= 0.01) continue;

      const col = hexToInt(sw.color, 0xfde047);
      // Wide additive outer shock halo
      rg.circle(sw.x, sw.y, sw.r).stroke({
        width: Math.max(3, 10 * lifeRatio),
        color: col,
        alpha: a * 0.34
      });
      // Crisp inner energy ring
      rg.circle(sw.x, sw.y, sw.r).stroke({
        width: Math.max(1.6, 3.8 * lifeRatio),
        color: col,
        alpha: a * 0.88
      });
      // White-hot leading compression edge
      rg.circle(sw.x, sw.y, sw.r).stroke({
        width: Math.max(0.9, 1.5 * lifeRatio),
        color: 0xffffff,
        alpha: a * 0.75
      });
    }
  }

  _renderSonobuoys(buoys, player, time) {
    const rg = this.ringGfx;
    for (let i = 0; i < buoys.length; i++) {
      const m = buoys[i];
      const p1 = (time * 36 + i * 11) % 34;
      const a1 = (1 - p1 / 34) * 0.72;
      rg.circle(m.x, m.y, 12 + p1).stroke({ width: 2.2, color: 0x22d3ee, alpha: a1 });
      this._placeGlow(m.x, m.y, 26, 0x38bdf8, 0.75);
    }
  }

  _renderParticles(particles, player, camX, camY, cullX, cullY) {
    for (let i = 0, n = particles.length; i < n; i++) {
      const pt = particles[i];
      if (Math.abs(pt.x - camX) > cullX || Math.abs(pt.y - camY) > cullY) continue;
      const lifeRatio = Math.max(0, pt.life / Math.max(0.001, pt.maxLife));
      const prog = 1 - lifeRatio;
      const pAlpha = this._planeAlpha(pt.plane, player);
      const a = lifeRatio * pAlpha;
      if (a <= 0.01) continue;

      if (pt.kind === 'smoke') {
        const sz = pt.size * (0.85 + prog * (pt.grow || 1.5)) * 2.2;
        const fade = Math.sin(Math.min(1, prog * 3.2) * Math.PI * 0.5) * lifeRatio * 0.65 * pAlpha;
        this._placeSmoke(pt.x, pt.y, sz, 0x334155, fade, (pt.variant || 0) * 1.4 + prog * 0.8);
      } else if (pt.kind === 'fire' || pt.kind === 'cyanFire') {
        const isCyan = pt.kind === 'cyanFire';
        const col = pt.isFlash
          ? 0xffffff
          : (pt.color ? hexToInt(pt.color, isCyan ? 0x38bdf8 : 0xf97316) : (isCyan ? 0x38bdf8 : 0xf97316));
        const sz = pt.size * (pt.isFlash ? (1.1 + prog * 0.9) : (0.78 + prog * (pt.grow || 1.45))) * 2.6;
        const tex = pt.isFlash ? this.textures.star : this.textures.glow;
        const fireA = Math.pow(lifeRatio, pt.isFlash ? 0.5 : 0.78) * pAlpha;
        this._placeGlow(pt.x, pt.y, sz, col, fireA * (pt.isFlash ? 0.98 : 0.82), tex, (pt.variant || 0) * 0.9);
        if (!pt.isFlash && lifeRatio > 0.45) {
          this._placeGlow(pt.x, pt.y, sz * 0.48, isCyan ? 0xe0f2fe : 0xfef08a, fireA * 0.68);
        }
      } else if (pt.kind === 'spark') {
        const col = hexToInt(pt.color, 0xfde047);
        this._placeSpark(pt.x, pt.y, pt.vx || 0, pt.vy || 0, pt.size || 2, col, a * 0.96);
      } else {
        // Legacy colored particles (flares, chaff, trails, plasma sparks) upgraded to crisp additive glows
        const col = hexToInt(pt.color, 0xfde047);
        const sz = Math.max(10, (pt.size || 3) * 5.2);
        this._placeGlow(pt.x, pt.y, sz, col, a * 0.78);
      }
    }
  }

  _renderEnemyBulletGlows(enemyBullets, player, camX, camY, cullX, cullY) {
    const ebAlpha = player && !player.superActive ? 1.0 : 0.35;
    for (let i = 0, n = enemyBullets.length; i < n; i++) {
      const b = enemyBullets[i];
      if (Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;
      if (player && !player.superActive && b.plane !== player.plane) continue;
      const col = hexToInt(b.color, 0xf43f5e);
      this._placeGlow(b.x, b.y, (b.r || 4) * 5.5, col, 0.48 * ebAlpha);
    }
  }

  _updateAndRenderBursts(dt, player, camX, camY, cullX, cullY) {
    const rg = this.ringGfx;
    for (let i = this.gpuBursts.length - 1; i >= 0; i--) {
      const b = this.gpuBursts[i];
      b.life -= dt;
      if (b.life <= 0) {
        const last = this.gpuBursts.length - 1;
        if (i !== last) this.gpuBursts[i] = this.gpuBursts[last];
        this.gpuBursts.pop();
        continue;
      }
      if (Math.abs(b.x - camX) > cullX + b.radius || Math.abs(b.y - camY) > cullY + b.radius) continue;

      const t = b.life / b.maxLife;
      const prog = 1 - t;
      const a = t * this._planeAlpha(b.plane, player);

      if (b.kind === 'detonation') {
        // Multi-stage GPU fireball + solar starburst + double thermal ring
        const r = b.radius * (0.45 + prog * 1.15);
        this._placeGlow(b.x, b.y, r * 2.6, b.color2, a * 0.72);
        this._placeGlow(b.x, b.y, r * 1.65, b.color, a * 0.92, this.textures.star, b.rot + prog * 0.6);
        this._placeGlow(b.x, b.y, r * 0.95, 0xffffff, a * a * 0.95);
        rg.circle(b.x, b.y, b.radius * (0.2 + prog * 1.25)).stroke({
          width: Math.max(1.5, 4.5 * t),
          color: b.color,
          alpha: a * 0.85
        });
      } else if (b.kind === 'flak') {
        // Multi-petal incendiary shrapnel burst (SAPHEI / Rockeye / Napalm)
        const petals = 6;
        const spread = b.radius * (0.25 + prog * 0.95);
        for (let k = 0; k < petals; k++) {
          const pa = b.rot + (k / petals) * Math.PI * 2;
          const px = b.x + Math.cos(pa) * spread;
          const py = b.y + Math.sin(pa) * spread;
          this._placeGlow(px, py, 24 * t, k % 2 === 0 ? b.color : b.color2, a * 0.88);
        }
        this._placeGlow(b.x, b.y, b.radius * 1.4 * t, 0xffffff, a * 0.72, this.textures.star, b.rot);
      } else if (b.kind === 'chaff') {
        // Shimmering metallic chaff + magnesium flare bloom
        const count = 12;
        const spread = b.radius * (0.2 + prog * 0.9);
        for (let k = 0; k < count; k++) {
          const ca = b.rot + (k / count) * Math.PI * 2 + prog * 0.4;
          const cx = b.x + Math.cos(ca) * spread * (0.65 + (k % 3) * 0.22);
          const cy = b.y + Math.sin(ca) * spread * (0.65 + (k % 3) * 0.22);
          const twinkle = 0.55 + 0.45 * Math.sin(this.elapsed * 32 + k * 2.1);
          this._placeGlow(cx, cy, (k % 2 === 0 ? 28 : 16) * t * twinkle, k % 2 === 0 ? 0xfef08a : 0xbae6fd, a * 0.92, this.textures.star, ca);
        }
      } else if (b.kind === 'singularity') {
        // S-4 Dark-Matter implosion -> explosion vortex ring
        const swirlR = b.radius * (prog < 0.35 ? (1 - prog * 1.7) : ((prog - 0.35) * 1.9));
        rg.circle(b.x, b.y, Math.max(6, swirlR)).stroke({ width: 3.5 * t, color: 0xa855f7, alpha: a * 0.92 });
        rg.circle(b.x, b.y, Math.max(4, swirlR * 0.65)).stroke({ width: 2.2 * t, color: 0x34d399, alpha: a * 0.88 });
        this._placeGlow(b.x, b.y, b.radius * 1.9 * t, 0xa855f7, a * 0.78, this.textures.star, -this.elapsed * 4);
      } else {
        // Generic crisp muzzle / impact bloom flash
        this._placeGlow(b.x, b.y, b.radius * 2.0 * (0.7 + prog * 0.5), b.color, a * 0.9, this.textures.star, b.rot);
      }
    }
  }

  /**
   * Renders the 1986 naval-aviation LCOS aiming pipper (screen-space) and
   * world-space target-lock / altitude-mismatch brackets + boresight sightline.
   */
  _renderManualAimPipper(aim, player, time) {
    const wg = this.worldAimGfx;
    const bg = this.pipperBackGfx;
    const fg = this.pipperGfx;
    const glow = this.pipperGlowSpr;
    if (!wg || !bg || !fg) return;

    const superActive = Boolean(player && player.superActive);
    const isDirectional = aim.aimStyle === 'directional';
    const isPadSource = aim.source === 'gamepad' || aim.source === 'touchpad';
    const isLocked = Boolean(aim.lockedTarget && aim.lockedTarget.hp > 0 && !superActive);
    const isAltMismatch = Boolean(!isLocked && aim.altMismatchTarget && aim.altMismatchTarget.hp > 0 && !superActive);

    const mainColor = superActive
      ? 0xfbbf24
      : (isLocked ? 0xfde047 : (isAltMismatch ? 0xf59e0b : (isPadSource ? 0x22d3ee : 0x34d399)));
    const baseAlpha = superActive ? 0.34 : 0.96;

    // 1. World-space subtle boresight sightline (always on pad/directional mode, or when firing on mouse)
    if (!superActive && player && (isDirectional || isPadSource || aim.firing)) {
      const dx = aim.worldX - player.x;
      const dy = aim.worldY - player.y;
      const rawDist = Math.hypot(dx, dy);
      const ux = isDirectional ? Math.cos(aim.angle) : (rawDist > 1e-3 ? dx / rawDist : Math.cos(aim.angle));
      const uy = isDirectional ? Math.sin(aim.angle) : (rawDist > 1e-3 ? dy / rawDist : Math.sin(aim.angle));
      let endD = isDirectional ? 260 : Math.max(0, rawDist - 18);
      if (isDirectional && isLocked && aim.lockedTarget) {
        endD = Math.max(60, Math.hypot(aim.lockedTarget.x - player.x, aim.lockedTarget.y - player.y) - ((aim.lockedTarget.r || 18) + 12));
      }
      if (endD > 48) {
        const startD = 36;
        const step = 14;
        const dash = 5;
        for (let d = startD; d < endD; d += step) {
          const d2 = Math.min(endD, d + dash);
          wg.moveTo(player.x + ux * d, player.y + uy * d)
            .lineTo(player.x + ux * d2, player.y + uy * d2);
        }
        wg.stroke({
          width: isDirectional ? 1.55 : 1.35,
          color: mainColor,
          alpha: aim.firing ? 0.38 : (isDirectional ? 0.30 : 0.22),
          cap: 'round'
        });

        // Subtle directional chevron range ticks along the firing vector
        if (isDirectional) {
          const px = -uy;
          const py = ux;
          for (const tickD of [95, 175, 250]) {
            if (tickD > endD - 10) break;
            const bx = player.x + ux * tickD;
            const by = player.y + uy * tickD;
            wg.moveTo(bx - ux * 5 + px * 5, by - uy * 5 + py * 5)
              .lineTo(bx, by)
              .lineTo(bx - ux * 5 - px * 5, by - uy * 5 - py * 5);
          }
          wg.stroke({
            width: 1.3,
            color: mainColor,
            alpha: aim.firing ? 0.48 : 0.32,
            cap: 'round',
            join: 'round'
          });
        }
      }
    }

    // 2. World-space target-lock or altitude-mismatch 4-corner bracket
    const tgt = isLocked ? aim.lockedTarget : (isAltMismatch ? aim.altMismatchTarget : null);
    if (tgt) {
      const tx = tgt.x;
      const ty = tgt.y;
      const pulse = Math.sin((time || 0) * 12) * 1.5;
      const br = (tgt.r || 20) + 9 + pulse;
      const corner = Math.max(6, Math.min(13, br * 0.38));

      const drawWorldCorners = (color, width, alpha) => {
        wg.moveTo(tx - br, ty - br + corner).lineTo(tx - br, ty - br).lineTo(tx - br + corner, ty - br);
        wg.moveTo(tx + br - corner, ty - br).lineTo(tx + br, ty - br).lineTo(tx + br, ty - br + corner);
        wg.moveTo(tx + br, ty + br - corner).lineTo(tx + br, ty + br).lineTo(tx + br - corner, ty + br);
        wg.moveTo(tx - br + corner, ty + br).lineTo(tx - br, ty + br).lineTo(tx - br, ty + br - corner);
        wg.stroke({ width, color, alpha, cap: 'round', join: 'round' });
      };

      drawWorldCorners(0x020617, 4.4, 0.78);
      drawWorldCorners(isLocked ? 0xfde047 : 0xf59e0b, isLocked ? 2.1 : 1.75, isLocked ? 0.96 : 0.84);

      if (isLocked) {
        // Subtle diamond pips on bracket midpoints
        const pip = 3.2;
        wg.moveTo(tx, ty - br - pip).lineTo(tx, ty - br + 1);
        wg.moveTo(tx, ty + br - 1).lineTo(tx, ty + br + pip);
        wg.moveTo(tx - br - pip, ty).lineTo(tx - br + 1, ty);
        wg.moveTo(tx + br - 1, ty).lineTo(tx + br + pip, ty);
        wg.stroke({ width: 1.6, color: 0xffffff, alpha: 0.85, cap: 'round' });
      }
    }

    // Directional mode (Controller & Mobile Right D-Pad) intentionally omits the screen-space pipper!
    if (isDirectional) {
      if (glow) glow.visible = false;
      return;
    }

    // 3. Screen-space 1986 LCOS Pipper (Mouse only — dark halo on pipperBackGfx, crisp phosphor on pipperGfx)
    const sx = aim.screenX;
    const sy = aim.screenY;
    const recoil = aim.recoil || 0;
    const baseR = (isLocked ? 12.5 : 14.5) + recoil * 6.5;
    const arcHalf = 0.44;
    const tPulse = aim.manualTransitionPulse || 0;

    const strokePipper = (g, color, width, alpha) => {
      for (let q = 0; q < 4; q++) {
        const mid = q * Math.PI * 0.5 + Math.PI * 0.25;
        const a0 = mid - arcHalf;
        const a1 = mid + arcHalf;
        g.moveTo(sx + Math.cos(a0) * baseR, sy + Math.sin(a0) * baseR);
        g.arc(sx, sy, baseR, a0, a1);
      }
      g.stroke({ width, color, alpha, cap: 'round' });

      // 4 cardinal mil-ticks
      for (let q = 0; q < 4; q++) {
        const a = q * Math.PI * 0.5;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        g.moveTo(sx + ca * (baseR + 3), sy + sa * (baseR + 3))
          .lineTo(sx + ca * (baseR + 8.5), sy + sa * (baseR + 8.5));
      }
      g.stroke({ width, color, alpha, cap: 'round' });

      // Firing heat inner ticks when trigger held or recoiling
      if (!superActive && (aim.firing || recoil > 0.12)) {
        const inR0 = Math.max(4.5, baseR - 5.5);
        const inR1 = Math.max(6.5, baseR - 2.0);
        for (let q = 0; q < 4; q++) {
          const a = q * Math.PI * 0.5;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          g.moveTo(sx + ca * inR0, sy + sa * inR0)
            .lineTo(sx + ca * inR1, sy + sa * inR1);
        }
        g.stroke({ width: Math.max(1.2, width * 0.85), color, alpha: alpha * 0.88, cap: 'round' });
      }

      // Range-unlocked side wing chevrons (<  >)
      const chevOff = baseR + 11.5 + tPulse * 9.5;
      const chevAlpha = Math.min(1, alpha * (0.50 + tPulse * 0.50));
      g.moveTo(sx - chevOff - 4, sy - 3.5).lineTo(sx - chevOff, sy).lineTo(sx - chevOff - 4, sy + 3.5);
      g.moveTo(sx + chevOff + 4, sy - 3.5).lineTo(sx + chevOff, sy).lineTo(sx + chevOff + 4, sy + 3.5);
      g.stroke({ width: Math.max(1.2, width * 0.9), color, alpha: chevAlpha, cap: 'round', join: 'round' });
    };

    strokePipper(bg, 0x020617, 4.2, baseAlpha * 0.78);
    strokePipper(fg, mainColor, 1.85, baseAlpha);

    // Center aiming dot
    bg.circle(sx, sy, 3.6).fill({ color: 0x020617, alpha: baseAlpha * 0.85 });
    fg.circle(sx, sy, 2.0).fill({ color: 0xffffff, alpha: baseAlpha });

    // Hitmarker X flash on hit / crit
    if ((aim.hitFlash || 0) > 0.02) {
      const hf = aim.hitFlash;
      const hCol = aim.hitWasCrit ? 0xfb7185 : 0xfde047;
      const r0 = 5.2;
      const r1 = 12.0 + (1 - hf) * 3.0;
      const drawHit = (g, color, width, alpha) => {
        for (let q = 0; q < 4; q++) {
          const a = q * Math.PI * 0.5 + Math.PI * 0.25;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          g.moveTo(sx + ca * r0, sy + sa * r0).lineTo(sx + ca * r1, sy + sa * r1);
        }
        g.stroke({ width, color, alpha, cap: 'round' });
      };
      drawHit(bg, 0x020617, 4.2, hf * 0.82);
      drawHit(fg, hCol, 2.0, hf);
    }

    // Subtle additive glow sprite on target lock or active firing
    if (glow && !superActive && (isLocked || aim.firing || tPulse > 0.05)) {
      glow.visible = true;
      glow.x = sx;
      glow.y = sy;
      const sz = isLocked ? 52 : (40 + recoil * 18 + tPulse * 24);
      glow.width = sz;
      glow.height = sz;
      glow.tint = mainColor;
      glow.alpha = isLocked ? 0.30 : (0.18 + recoil * 0.14 + tPulse * 0.18);
    }
  }
}
