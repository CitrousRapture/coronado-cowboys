// Coronado Cowboys: Open-Pacific World-Space & Dual-Altitude Canvas Renderer
// Extracted verbatim from src/game/gameEngine.js (lines 12015-15137).

import { isMobileTouchViewport as defaultIsMobileTouchViewport } from '../input/controlSchemes.js';
import {
  drawJetSlewChevron,
  drawPipperAltTag,
  drawFallbackPipper
} from '../input/pipperRenderer.js';
import { computeApproachLineup as computeCarrierApproachLineup } from '../engine/carrierOps.js';
import {
  isPlaneTimeDilated,
  getSwapCooldownProgress as defaultGetSwapCooldownProgress
} from '../engine/altitudeSystem.js';
import { BEAR_BOSS_CONFIG } from '../engine/bearBossSystem.js';
import {
  isDemoModeActive,
  grantNextDemoAircraft
} from '../engine/playtestWall.js';
import {
  drawBearBossVisuals,
  drawBearFlatSpinVortex,
  drawDitchedBearLandmark,
  drawBearDeathCinematic
} from './bearBossRenderer.js';
import {
  drawSokolBossVisuals,
  drawSokolWaves,
  drawRasputinScreenTint,
  drawSokolDeathCinematic,
  drawSunkSokolLandmark
} from './sokolBossRenderer.js';
import {
  drawVlastitelBossVisuals,
  drawVlastitelDeathCinematic,
  drawVlastitelWreckLandmark
} from './vlastitelBossRenderer.js';
import {
  drawZubrBossVisuals,
  drawZubrDeathCinematic,
  drawZubrWreckLandmark
} from './zubrBossRenderer.js';
import {
  drawEkranoplanBossVisuals,
  drawEkranoplanCryoMines,
  drawEkranoplanDeathCinematic,
  drawEkranoplanWreckLandmark
} from './ekranoplanBossRenderer.js';
import {
  drawZone4BossVisuals,
  drawZone4DeathCinematic,
  drawZone4WreckLandmark
} from './zone4BossRenderer.js';
import {
  drawBossShotBeatLighting,
  drawBossParticleBeatLighting,
  drawSokolWaveBeatLighting
} from './bossBeatLighting.js';
import {
  getSunSheenSprite as defaultGetSunSheenSprite,
  getMoonSheenSprite as defaultGetMoonSheenSprite,
  getNightVignetteSprite
} from './screenGlowCache.js';
import { drawTowerBuzzWorldGuide } from './towerBuzzRenderer.js';
import {
  drawBossCiwsLockoutBubble,
  getVertrepCooldownSec
} from './bossCiwsLockout.js';
import {
  getSpriteShadowCanvas,
  computeAltitudeShadowStyle,
  computeBankTransform25D,
  drawSpriteSilhouetteShadow,
  drawBankedAircraftSprite
} from './spriteBankShadow.js';
import {
  AIRFRAME_LIGHT_RIGS,
  computeTurnBeaconGains,
  resolveAirframeLightRig
} from './airframeLightingEngine.js';
import { getSharedCatapultSteamRenderer } from './catapultSteamShader.js';
import { drawLivingCarrierDeck } from './carrierLivingDeck.js';
import {
  CVN65_DECK,
  CVN65_WORLD_W,
  CVN65_WORLD_H
} from '../engine/carrierDeckGeo.js';
import {
  computePlayerAltitudeScale,
  computeCloudLayerMetrics,
  computeAngelsLayerVisibility,
  drawAltitudeAtmosphereGrade,
  drawCloudPunchVeil
} from '../engine/altitudeCamera.js';
import {
  drawArcadeSoftBoundaryWorld,
  drawArcadeSoftBoundaryOverlay
} from '../engine/arcadeSoftBoundary.js';
import { drawArcadeEngageCueOverlay } from '../engine/arcadeEngageCue.js';
import { drawWeakspotGlintWorld, drawWeakspotGlintScreenCue } from '../engine/weakspotGlint.js';
import {
  THEATER_PALETTES,
  SAFE_ZONE_PX,
  ESCORT_CIWS_PX,
  PLANE_CFG
} from '../data/theaters.js';
import { drawHormuzWorld } from './hormuzMapRenderer.js';
import {
  getCorridorThreatInfo,
  isCorridorWaterAt
} from '../engine/corridorMapGen.js';
import { drawCorridorWorld, drawCorridorOverheadSpans } from './corridorMapRenderer.js';
import {
  drawOceanSwellsAndCaustics,
  drawPacificCloudShadows,
  drawHardDeckDownwash,
  drawMachVaporCone
} from './oceanAtmosphereVfx.js';
import {
  getSharedSeaScapeEngine,
  isOceanTheaterTheme
} from './seaScapeEngine.js';
import {
  createVesselHydroState,
  stepVesselHydrodynamics,
  computeVesselTransform25D,
  createBowSprayPool,
  pushBowSprayBurst,
  stepAndDrawBowSprays
} from './vesselHydrodynamics.js';
import {
  isTrueScaleOceanTheme,
  getTheaterPxPerNm,
  getTheaterCarrierCiwsPx,
  mapOceanNmToSeaScapeNm
} from '../engine/oceanScale.js';
import { createStormLightningController } from './stormLightningVfx.js';
import { isAirframeLightingReady } from './airframeLightingEngine.js';
import {
  computeCockpitGLoad,
  createWingtipVortexBuffer,
  clearWingtipVortexBuffer,
  updateAndDrawWingtipVortices,
  createShellCasingPool,
  spawnShellCasing as pushShellCasing,
  stepAndDrawShellCasings,
  drawCockpitEdgeHud
} from './cockpitFlavorVfx.js';
import { resolveTheaterGradeMode } from './PixiPostShaders.js';
import {
  createAfterburnerTrailState,
  createDamageSmokeState,
  createJetTrailRegistry,
  drawDamageSmokeRibbon2D,
  drawHangingTrail2D,
  getJetTrailEntry,
  resetAfterburnerTrails,
  resetDamageSmokeState,
  resetJetTrailRegistry,
  resolveAircraftNozzles,
  stepAfterburnerTrails,
  stepDamageSmokeRibbon,
  stepJetTrailRegistry
} from './AfterburnerTrailSystem.js';
import {
  createFlirRadarState,
  resetFlirRadarState,
  stepFlirRadarReturns,
  drawFlirRadarReturns
} from './flirRadarReturns.js';
import {
  drawHormuzBossVisuals,
  drawHormuzOrdnance,
  drawHormuzPlatformWreckLandmark
} from './hormuzBossRenderer.js';
import { computeHormuzActiveBossHoldY } from '../engine/hormuzCombatSystem.js';
import { BOSS_RELICS } from '../data/bosses.js';
import { AIRCRAFT } from '../data/aircraft.js';

export function createWorldRenderer(deps) {
  const {
    ctx,
    canvas,
    getState,
    getViewport,
    setViewport,
    syncDynamicCameraTransform,
    setLastRenderDt,
    getAltCam,
    getSoftBoundary,
    getEngageCue,
    getWeakspotGlint,
    getCurrentMap,
    getActiveCorridor,
    getEffectiveThreatInfo,
    getClearedAirspaceInfo,
    getDevFlags,
    getSelectedAircraftCfg,
    getAircraftTreeBonuses,
    getCombatRadii,
    getActiveGlyphs,
    getEscortPos,
    getFleetTurn,
    escortOffsets,
    isOceanAt,
    SPRITES,
    spriteReady,
    FXCache,
    BgCache,
    RealWorldGeo,
    AudioFX,
    hasPixi,
    pixiVfx,
    manualAim,
    pointer,
    sessionUnlocks,
    profileStore,
    addFloatingText,
    drawRelicPowers,
    drawCatShotDeckCrewWorld,
    drawCatShotOverlay,
    renderStoryCutscene,
    renderNinjaMiniGame,
    renderVolleyballMiniGame,
    renderOClubMiniGame,
    ninjaMiniGame,
    volleyballMiniGame,
    oClubMiniGame,
    getGamepadFrame,
    getRuntimeSettings,
    getActiveQualityPreset
  } = deps;

  const wingtipVortices = createWingtipVortexBuffer(24);
  const navBeaconTrails = { port: [], stbd: [], lastStepFrame: -1, lastX: 0, lastY: 0 };
  const _nightCarrierTileCache = [];
  const wingmanVortices = Array.from({ length: 6 }, () => createWingtipVortexBuffer(18));
  const shellCasings = createShellCasingPool(40);
  const damageSmokeState = createDamageSmokeState();
  const fallbackTrailState = createAfterburnerTrailState();
  const wingmanTrailRegistry = createJetTrailRegistry();
  const _wingmanRoster = [];
  const flirRadarState = createFlirRadarState();
  const carrierHydro = createVesselHydroState('carrier');
  const escortHydros = [];
  const navalEnemyHydros = new WeakMap();
  const vesselBowSprays = createBowSprayPool(140);
  let _lastUsedWebGLSea = false;
  let _hydroGlintCanvas = null;
  let _hydroGlintCtx = null;
  let _flavorPrevHeading = null;
  let _flavorTurnRate = 0;
  let _flavorGLoad = { displayG: 1.0, norm: 0 };
  let _flavorFrameDt = 0.016;
  let _flavorFrameId = 0;
  let _flavorShellsSteppedId = -1;
  let _damageSmokeSteppedId = -1;
  let _fallbackTrailSteppedId = -1;
  let _wingmanSteppedId = -1;

  function getEscortHydro(idx) {
    if (!escortHydros[idx]) escortHydros[idx] = createVesselHydroState('escort');
    return escortHydros[idx];
  }

  function getNavalEnemyHydro(e) {
    let h = navalEnemyHydros.get(e);
    if (!h) {
      const cls = e.type === 'matryoshkaSkiff' ? 'skiff' : 'corvette';
      h = createVesselHydroState(cls);
      navalEnemyHydros.set(e, h);
    }
    return h;
  }

  function drawHydroHullSprite(targetCtx, im, w, h, hydro, isNight) {
    if (!im) return;
    const tf = computeVesselTransform25D(hydro);
    targetCtx.save();
    targetCtx.transform(
      tf.scaleX * tf.heaveScale,
      tf.skewY * tf.heaveScale,
      0,
      tf.scaleY * tf.heaveScale,
      tf.shiftX,
      tf.shiftY
    );
    const rollAmt = Math.abs(tf.rollRad);
    if (rollAmt > 0.025 && typeof document !== 'undefined') {
      const cw = Math.max(32, Math.min(320, Math.round(w)));
      const ch = Math.max(32, Math.min(512, Math.round(h)));
      if (!_hydroGlintCanvas) {
        _hydroGlintCanvas = document.createElement('canvas');
        _hydroGlintCtx = _hydroGlintCanvas.getContext('2d');
      }
      if (_hydroGlintCanvas.width !== cw || _hydroGlintCanvas.height !== ch) {
        _hydroGlintCanvas.width = cw;
        _hydroGlintCanvas.height = ch;
      }
      const g = _hydroGlintCtx;
      if (g) {
        g.clearRect(0, 0, cw, ch);
        g.globalCompositeOperation = 'source-over';
        g.drawImage(im, 0, 0, cw, ch);
        // Alpha-locked directional sun/moon specular glint shifting across the rolling beam
        g.globalCompositeOperation = 'source-atop';
        const sunSide = tf.rollRad >= 0 ? 1 : -1;
        const gx0 = cw * (0.5 - sunSide * 0.48);
        const gx1 = cw * (0.5 + sunSide * 0.48);
        const grad = g.createLinearGradient(gx0, 0, gx1, 0);
        const specA = Math.min(0.32, rollAmt * (isNight ? 0.58 : 0.78));
        const shadeA = Math.min(0.24, rollAmt * 0.48);
        grad.addColorStop(0.0, `rgba(5, 12, 26, ${shadeA.toFixed(3)})`);
        grad.addColorStop(0.45, 'rgba(0, 0, 0, 0)');
        grad.addColorStop(1.0, isNight
          ? `rgba(176, 218, 255, ${specA.toFixed(3)})`
          : `rgba(255, 244, 214, ${specA.toFixed(3)})`);
        g.fillStyle = grad;
        g.fillRect(0, 0, cw, ch);
        g.globalCompositeOperation = 'source-over';
        targetCtx.drawImage(_hydroGlintCanvas, -w * 0.5, -h * 0.5, w, h);
        targetCtx.restore();
        return;
      }
    }
    targetCtx.drawImage(im, -w * 0.5, -h * 0.5, w, h);
    targetCtx.restore();
  }

  function updateAndDrawNavBeaconTrails(ctx, p, scale, acCfg, isNightOps) {
    if (!p || !acCfg || p.superActive) {
      navBeaconTrails.port.length = 0;
      navBeaconTrails.stbd.length = 0;
      return;
    }
    const baseKey = acCfg.spriteKey || 'f14';
    const useSwept = baseKey === 'f14' && (p.wingSweep || 0) >= 0.55 && spriteReady('f14Swept');
    const activeKey = useSwept ? 'f14Swept' : baseKey;
    const rig = resolveAirframeLightRig(activeKey);
    if (!rig || (rig.defaults && rig.defaults.disableNav)) return;

    const gains = computeTurnBeaconGains(p.bank || 0);
    if (navBeaconTrails.lastStepFrame !== _flavorFrameId) {
      navBeaconTrails.lastStepFrame = _flavorFrameId;
      if (navBeaconTrails.port.length > 0 && Math.hypot(p.x - navBeaconTrails.lastX, p.y - navBeaconTrails.lastY) > 160) {
        navBeaconTrails.port.length = 0;
        navBeaconTrails.stbd.length = 0;
      }
      navBeaconTrails.lastX = p.x;
      navBeaconTrails.lastY = p.y;

      const im = SPRITES[activeKey] || SPRITES.f14;
      const sh = useSwept ? 72 : (acCfg.id === 'a6' ? 70 : (68 + (acCfg.hasSwingWings ? (p.wingSweep || 0) * 4 : 0)));
      const natAspect = (im && im.naturalHeight > 0) ? (im.naturalWidth / im.naturalHeight) : 1.0;
      const sw = (useSwept || !acCfg.hasSwingWings) ? (sh * natAspect) : (sh * natAspect * (1 - (p.wingSweep || 0) * 0.14));
      const b25 = computeBankTransform25D(Number(p.bank) || 0);
      const rot = p.heading + Math.PI * 0.5;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      const toWorldTip = (uv) => {
        const lxRaw = (uv[0] - 0.5) * sw;
        const lyRaw = (uv[1] - 0.5) * sh;
        const lx = (lxRaw * b25.scaleX + b25.shiftX) * scale;
        const ly = (lyRaw + lxRaw * b25.skewY) * scale;
        return {
          x: p.x + lx * cosR - ly * sinR,
          y: p.y + lx * sinR + ly * cosR
        };
      };
      const ptPort = toWorldTip(rig.portTip);
      const ptStbd = toWorldTip(rig.stbdTip);
      navBeaconTrails.port.push({ x: ptPort.x, y: ptPort.y, g: gains.port });
      navBeaconTrails.stbd.push({ x: ptStbd.x, y: ptStbd.y, g: gains.stbd });
      const maxPts = 13;
      if (navBeaconTrails.port.length > maxPts) navBeaconTrails.port.shift();
      if (navBeaconTrails.stbd.length > maxPts) navBeaconTrails.stbd.shift();
    }

    const drawRibbon = (pts, rgb, curGain) => {
      if (pts.length < 2) return;
      const baseAlpha = (isNightOps ? 0.34 : 0.16) * Math.min(1.85, curGain);
      if (baseAlpha < 0.03) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 1; i < pts.length; i++) {
        const t = i / (pts.length - 1); // 0=tail, 1=wingtip
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const segAlpha = baseAlpha * t * t;
        ctx.strokeStyle = `rgba(${rgb}, ${Math.min(0.85, segAlpha).toFixed(3)})`;
        ctx.lineWidth = (0.7 + t * 2.1) * (0.78 + Math.min(1.5, curGain) * 0.22);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    };

    drawRibbon(navBeaconTrails.port, '255, 48, 72', gains.port);
    drawRibbon(navBeaconTrails.stbd, '34, 255, 136', gains.stbd);
  }

  function computePlayerBankScaleX(p) {
    if (!p) return 1;
    let rollScaleX = 1;
    if (p.rollTimer > 0) {
      rollScaleX = Math.cos((p.rollTimer / 0.36) * Math.PI * 2);
      if (Math.abs(rollScaleX) < 0.25) rollScaleX = 0.25 * Math.sign(rollScaleX || 1);
    }
    return computeBankTransform25D(p.superActive ? 0 : (Number(p.bank) || 0)).scaleX * rollScaleX;
  }

  function emitShellCasing(opts) {
    const q = typeof getActiveQualityPreset === 'function' ? getActiveQualityPreset() : null;
    if (q && q.id === 'eco') return;
    pushShellCasing(shellCasings, opts);
  }

  function resetFlavorVfx() {
    clearWingtipVortexBuffer(wingtipVortices);
    navBeaconTrails.port.length = 0;
    navBeaconTrails.stbd.length = 0;
    for (let i = 0; i < wingmanVortices.length; i++) clearWingtipVortexBuffer(wingmanVortices[i]);
    shellCasings.items.length = 0;
    resetDamageSmokeState(damageSmokeState);
    resetAfterburnerTrails(fallbackTrailState);
    resetJetTrailRegistry(wingmanTrailRegistry);
    resetFlirRadarState(flirRadarState);
    vesselBowSprays.items.length = 0;
    _flavorPrevHeading = null;
    _flavorTurnRate = 0;
    _flavorGLoad = { displayG: 1.0, norm: 0 };
  }

  const isMobileTouchViewport = deps.isMobileTouchViewport || defaultIsMobileTouchViewport;
  const getSwapCooldownProgress = deps.getSwapCooldownProgress || defaultGetSwapCooldownProgress;
  const getSunSheenSprite = deps.getSunSheenSprite || defaultGetSunSheenSprite;
  const getMoonSheenSprite = deps.getMoonSheenSprite || defaultGetMoonSheenSprite;
  const homeBeaconPos = deps.homeBeaconPos || { active: false, x: 0, y: 0 };

  const fillOutlinedText = deps.fillOutlinedText || function fillOutlinedTextLocal(text, x, y, fill, stroke = '#000000', lineWidth = 3.2) {
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.lineWidth = lineWidth;
    ctx.strokeStyle = stroke;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  };

  const getActivePalette = deps.getActivePalette || function getActivePaletteLocal() {
    const cm = (typeof getCurrentMap === 'function') ? getCurrentMap() : { theme: 'ocean' };
    return THEATER_PALETTES[cm.theme] || THEATER_PALETTES.ocean;
  };

  const canLandAtBase = deps.canLandAtBase || function canLandAtBaseLocal(p) {
    const state = getState();
    if (state && state._hasActiveBoss) return false;
    return !p.superActive && (p.plane === 0 || !sessionUnlocks.altitude);
  };

  const computeApproachLineup = deps.computeApproachLineup || function computeApproachLineupLocal(p) {
    return computeCarrierApproachLineup(p, getFleetTurn());
  };

  const getPrimaryBoss = deps.getPrimaryBoss || function getPrimaryBossLocal() {
    const state = getState();
    if (!state || !state.enemies) return null;
    const p = state.player;
    return state.enemies.find(e => e.type === 'boss' && e.hp > 0 && e.plane === p.plane)
      || state.enemies.find(e => e.type === 'boss' && e.hp > 0)
      || null;
  };

  const _frameAirframeLight = {
    theme: 'pacific',
    threatLvl: 0,
    lightning: 0,
    lightningDir: [0.55, -0.45, 0.68]
  };

  // ============================================================
  // OPEN-PACIFIC WORLD-SPACE RENDERER
  // ============================================================
  function drawF14Tomcat(x, y, heading, scale, bank, rollTimer, wingSweep, isSuper, damageRatio = 0, acCfg = null) {
    const state = getState();
    const altCam = getAltCam();
    const ac = acCfg || AIRCRAFT[0];
    let rollScaleX = 1;
    if (rollTimer > 0) {
      rollScaleX = Math.cos((rollTimer / 0.36) * Math.PI * 2);
      if (Math.abs(rollScaleX) < 0.25) rollScaleX = 0.25 * Math.sign(rollScaleX || 1);
    }

    const useBelly = isSuper && ac.bellySprite && spriteReady(ac.bellySprite);
    const useSwept = !isSuper && ac.hasSwingWings && wingSweep > 0.42 && ac.sweptSprite && spriteReady(ac.sweptSprite);
    const baseKey = spriteReady(ac.sprite) ? ac.sprite : 'f14';
    const useLiveAirframeGL = isAirframeLightingReady();
    let activeKey = baseKey;
    let activeIm = null;
    let activeSw = 64;
    let activeSh = 68;
    if (useBelly || useSwept || spriteReady(baseKey)) {
      activeKey = useBelly ? ac.bellySprite : (useSwept ? ac.sweptSprite : baseKey);
      const nightKey = activeKey + 'Night';
      // When WebGL2 live airframe lighting is active, always shade the clean overhead-lit
      // day master sprite so moonlight, red/green wingtip spill, strobes & lightning react in 3D!
      activeIm = (!useLiveAirframeGL && state && state.isNightOps && !isSuper && spriteReady(nightKey))
        ? SPRITES[nightKey]
        : SPRITES[activeKey];
      activeSh = useSwept ? 72 : (ac.id === 'a6' ? 70 : (68 + (ac.hasSwingWings ? wingSweep * 4 : 0)));
      const natAspect = activeIm.naturalWidth / Math.max(1, activeIm.naturalHeight);
      activeSw = (useSwept || !ac.hasSwingWings)
        ? (activeSh * natAspect)
        : (activeSh * natAspect * (1 - wingSweep * 0.14));
    }

    // Exact sprite-matched silhouette drop shadow (matches wing sweep, banking & altitude height!)
    const effBank = isSuper ? 0 : (Number(bank) || 0);
    const b25 = computeBankTransform25D(effBank);
    if (activeIm) {
      const vp = (state && state.player) ? state.player.visualPlane : 1;
      const dw = altCam ? altCam.deckWeight : 0;
      const shStyle = computeAltitudeShadowStyle({
        visualPlane: vp,
        deckWeight: dw,
        isSuper,
        isNightOps: !!(state && state.isNightOps)
      });
      drawSpriteSilhouetteShadow(ctx, activeIm, {
        x,
        y,
        rotation: heading + Math.PI / 2,
        w: activeSw,
        h: activeSh,
        scaleX: scale * rollScaleX * b25.scaleX,
        scaleY: scale,
        skewY: scale * b25.skewY,
        offsetX: shStyle.offsetX,
        offsetY: shStyle.offsetY,
        shadowScale: shStyle.shadowScale,
        alpha: shStyle.alpha
      });
    }

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(heading + Math.PI / 2);
    ctx.scale(scale * rollScaleX, scale);

    const catSpoolHot = Boolean(state && state.mode === 'catshot' && state.catShot && (state.catShot.spool || 0) > 0.22);
    const abOn = isSuper || catSpoolHot || Boolean(state && state.player && state.player.abActive && state.mode === 'playing');
    const nozInfo = resolveAircraftNozzles(ac, wingSweep);
    const exY = nozInfo.exhaustY;
    const tPulse = state ? state.time : 0;

    if (nozInfo.exhaustKind === 'propwash') {
      // Turboprop aircraft (E-2C / AC-130): no jet flames; draw subtle translucent prop slipstream behind nacelles
      ctx.save();
      const washLen = (abOn ? 24 : 13) + Math.sin(tPulse * 24) * 2.5;
      for (const sxRaw of nozInfo.exhausts) {
        const sx = sxRaw * b25.scaleX;
        const spiral = Math.sin(tPulse * 18 + sxRaw) * 1.4;
        ctx.strokeStyle = abOn ? 'rgba(226, 232, 240, 0.34)' : 'rgba(203, 213, 225, 0.18)';
        ctx.lineWidth = abOn ? 1.8 : 1.2;
        ctx.beginPath();
        ctx.moveTo(sx - 1.5, exY + 3);
        ctx.quadraticCurveTo(sx + spiral, exY + 3 + washLen * 0.55, sx - spiral * 0.6, exY + 3 + washLen);
        ctx.stroke();
      }
      ctx.restore();
    } else if (nozInfo.exhaustKind !== 'gravitic') {
      const isSubsonic = nozInfo.exhaustKind === 'subsonic';
      const flameLen = (abOn
        ? (isSubsonic ? 20 : 34)
        : (isSubsonic ? 10 : 14)) + Math.random() * (abOn ? (isSubsonic ? 4 : 8) : 4);

      for (const sxRaw of nozInfo.exhausts) {
        // Sputtering starboard engine when heavily damaged
        if (!isSuper && damageRatio > 0.68 && sxRaw > 0 && Math.random() < 0.45) continue;
        const sx = sxRaw * b25.scaleX;
        const fl = (!isSuper && damageRatio > 0.65 && sxRaw > 0) ? flameLen * 0.55 : flameLen;
        const useBlueAB = abOn && !isSubsonic && ac.hasAfterburner;

        // 1. Soft nozzle thermal halo shifted slightly aft so it never intrudes into fuselage
        const haloR = abOn ? (isSubsonic ? 6.5 : 9.5) : 5.2;
        const prevComp = ctx.globalCompositeOperation;
        ctx.globalCompositeOperation = 'lighter';
        const haloSpr = FXCache.getGlowSprite(useBlueAB ? 'ab_blue' : 'exhaust_amber');
        ctx.drawImage(haloSpr, sx - haloR, exY + 5 - haloR, haloR * 2, haloR * 2);
        ctx.globalCompositeOperation = prevComp;

        // 2. Outer exhaust flame envelope
        const outerW = abOn ? (isSubsonic ? 2.8 : 3.9) : (isSubsonic ? 2.2 : 2.9);
        ctx.fillStyle = useBlueAB
          ? 'rgba(56, 189, 248, 0.90)'
          : (abOn ? 'rgba(251, 191, 36, 0.86)' : 'rgba(249, 115, 22, 0.80)');
        ctx.beginPath();
        ctx.moveTo(sx - outerW, exY);
        ctx.quadraticCurveTo(sx - outerW * 0.55, exY + fl * 0.52, sx, exY + fl);
        ctx.quadraticCurveTo(sx + outerW * 0.55, exY + fl * 0.52, sx + outerW, exY);
        ctx.closePath();
        ctx.fill();

        // 3. Hot inner core
        ctx.fillStyle = useBlueAB ? '#e0f2fe' : '#fef9c3';
        ctx.beginPath();
        ctx.moveTo(sx - (isSubsonic ? 1.3 : 1.8), exY);
        ctx.lineTo(sx, exY + fl * 0.62);
        ctx.lineTo(sx + (isSubsonic ? 1.3 : 1.8), exY);
        ctx.closePath();
        ctx.fill();

        // 4. Pulsing Mach shock diamonds on supersonic afterburner
        if (abOn && !isSubsonic) {
          const dPhase = 0.85 + 0.15 * Math.sin(tPulse * 38 + sxRaw);
          ctx.fillStyle = useBlueAB ? 'rgba(254, 249, 195, 0.95)' : 'rgba(255, 255, 255, 0.9)';
          for (let di = 0; di < 3; di++) {
            const dy = exY + 6 + di * (fl * 0.22);
            if (dy > exY + fl - 4) break;
            const dw = (2.1 - di * 0.45) * dPhase;
            const dh = (3.4 - di * 0.55) * dPhase;
            ctx.beginPath();
            ctx.moveTo(sx, dy - dh);
            ctx.lineTo(sx + dw, dy);
            ctx.lineTo(sx, dy + dh);
            ctx.lineTo(sx - dw, dy);
            ctx.closePath();
            ctx.fill();
          }
        }
      }
    }
    if (activeIm) {
      const im = activeIm;
      const sw = activeSw;
      const sh = activeSh;
      if ((useSwept || ac.hasLexVapor) && abOn) {
        // Supersonic wingtip / F/A-18 LEX vapor streaks!
        ctx.save();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.48)';
        ctx.lineWidth = 1.6;
        for (const wx of [-sw * 0.44 * b25.scaleX, sw * 0.44 * b25.scaleX]) {
          ctx.beginPath(); ctx.moveTo(wx, 18); ctx.lineTo(wx * 1.05, 42 + Math.random() * 10); ctx.stroke();
        }
        ctx.restore();
      }
      if (isSuper) {
        if (ac.superType === 'vtolBlossom') {
          // Glowing cyan-magenta VTOL lift-fan hover ring beneath F-35B!
          ctx.fillStyle = 'rgba(34, 211, 238, 0.26)';
          ctx.beginPath(); ctx.arc(0, 0, sh * 0.72, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#e879f9'; ctx.lineWidth = 2.6;
          ctx.setLineDash([8, 6]);
          ctx.beginPath(); ctx.arc(0, 0, sh * 0.62, 0, Math.PI * 2); ctx.stroke();
          ctx.setLineDash([]);
        } else {
          // Actual F-14A Belly/Underside (4x AIM-54 Phoenix tunnel!) flying dead straight with golden halo
          ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
          ctx.beginPath(); ctx.arc(0, 0, sh * 0.56, 0, Math.PI * 2); ctx.fill();
        }
      }
      drawBankedAircraftSprite(ctx, im, sw, sh, effBank, {
        spriteKey: activeKey,
        heading: heading + Math.PI / 2,
        time: tPulse,
        theme: _frameAirframeLight.theme,
        threatLvl: _frameAirframeLight.threatLvl,
        isNightOps: !!(state && state.isNightOps),
        abOn,
        isSuper,
        lightning: _frameAirframeLight.lightning,
        lightningDir: _frameAirframeLight.lightningDir
      });

      // Progressive Battle Damage Decals (Player F-14 only; wingmen pass damageRatio = 0)
      if (!isSuper && damageRatio > 0.28) {
        // Light-to-medium flak scorch marks & soot streaks
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
        ctx.beginPath(); ctx.ellipse(9, 4, 4.5, 8.5, 0.25, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(-11, 2, 3.2, 5.5, -0.3, 0, Math.PI * 2); ctx.fill();
        // Bullet hole / scorch streak trailing aft
        ctx.strokeStyle = 'rgba(30, 41, 59, 0.78)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(9, 4); ctx.lineTo(10, 19); ctx.stroke();
      }
      if (!isSuper && damageRatio > 0.58) {
        // Heavy battle damage: torn wing panel, fuselage burn & glowing orange ember hotspots!
        ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
        ctx.beginPath(); ctx.ellipse(-7, -6, 4.2, 6.2, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(14, 10, 5.0, 4.0, 0.4, 0, Math.PI * 2); ctx.fill();
        // Glowing battle-scar sparks / engine fire flicker
        const flick = 0.55 + Math.sin(state.time * 28) * 0.45;
        ctx.fillStyle = `rgba(249, 115, 22, ${flick})`;
        ctx.beginPath(); ctx.arc(9, 6, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-7, -5, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(254, 240, 138, ${flick})`;
        ctx.beginPath(); ctx.arc(9, 6, 1.3, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (state && state.isNightOps && !isSuper) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      if (!useLiveAirframeGL) {
        const wingSpan = 22 - (wingSweep || 0) * 6;
        ctx.fillStyle = 'rgba(244, 63, 94, 0.95)';
        ctx.beginPath(); ctx.arc(-wingSpan, 6, 2.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(52, 211, 153, 0.95)';
        ctx.beginPath(); ctx.arc(wingSpan, 6, 2.6, 0, Math.PI * 2); ctx.fill();
        if ((state.time * 2.4) % 1 < 0.14) {
          ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
          ctx.beginPath(); ctx.arc(0, 14, 3.6, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (Math.hypot(x, y) < 730) {
        const hl = ctx.createLinearGradient(0, -24, 0, -135);
        hl.addColorStop(0, 'rgba(254, 249, 195, 0.34)');
        hl.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = hl;
        ctx.beginPath();
        ctx.moveTo(-4, -22);
        ctx.lineTo(-28, -135);
        ctx.lineTo(28, -135);
        ctx.lineTo(4, -22);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
    if (isSuper) {
      ctx.save();
      ctx.font = '900 9px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      fillOutlinedText(ac.superTag || '★ INVERTED ★', x, y + 48, '#fde047', '#000000', 3.0);
      ctx.restore();
    }
  }

  // Organic water-locked fBm ocean wake + curved historical trail + boiling prop-wash + bow-wave froth!
  function drawOrganicShipWake(hullHalf, wakeLen, wakeW, isCarrier = false, alphaMult = 1.0, escortRef = null, escortIdx = -1) {
    const tex = isCarrier ? FXCache.carrierWakeTex : FXCache.shipWakeTex;
    if (!tex) return;
    const state = getState();
    const t = (state && state.time) ? state.time : 0;
    const _wMult = state && state.wind ? (1 + (state.wind.knots - 18) * 0.014) : 1;
    const drift = (t * (isCarrier ? 46 : 34) * _wMult) % 32;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // 1) Soft, pre-baked organic fBm bow-wave foam blended cleanly into the ocean swells
    if (FXCache.bowWaveTex) {
      const bowY = -hullHalf + (isCarrier ? 8 : 2);
      const baseW = isCarrier ? 270 : Math.max(wakeW * 1.42, hullHalf * 1.32);
      const baseH = hullHalf * (isCarrier ? 2.15 : 2.10);
      for (let bPass = 0; bPass < 2; bPass++) {
        const ph = (t * (isCarrier ? 0.78 : 0.92) * _wMult + bPass * 0.5 + hullHalf * 0.01) % 1;
        const fade = Math.sin(ph * Math.PI);
        const bw = baseW * (0.88 + ph * 0.28);
        const bh = baseH * (0.88 + ph * 0.26);
        ctx.globalAlpha = (isCarrier ? 0.88 : 0.80) * (0.35 + 0.65 * fade) * alphaMult;
        ctx.drawImage(FXCache.bowWaveTex, -bw * 0.5, bowY + ph * (isCarrier ? 22 : 14), bw, bh);
      }
    }

    // 2) Water-locked curved stern wake ribbon (sliced into lightweight strips that lag naturally in the sea!)
    const startY = hullHalf * 0.76;
    // Seamless continuous sheared-strip wake ribbon (zero stair-stepping, zero seams, zero startup kinks!)
    const slices = isCarrier ? 24 : (escortRef ? 14 : 1);
    const nowTurn = getFleetTurn();
    let curEx = 0, curEy = 0;
    if (escortRef) {
      const epNow = getEscortPos(escortRef, escortIdx);
      curEx = epNow.x; curEy = epNow.y;
    }
    const cosN = Math.cos(-nowTurn), sinN = Math.sin(-nowTurn);
    const lagSpan = isCarrier ? 8.0 : 6.0;

    // Precompute continuous centerline X offsets at each slice boundary (0..slices)
    const _ptsX = new Array(slices + 1);
    _ptsX[0] = 0;
    if (slices > 1) {
      const baseStep = wakeLen / slices;
      let cumX = 0;
      for (let s = 1; s <= slices; s++) {
        const u = s / slices;
        const pastT = t - u * lagSpan; // smooth even near t=0 (no clamp kink!)
        const pastTurn = getFleetTurn(pastT);
        cumX += Math.sin(nowTurn - pastTurn) * baseStep * 0.55;
        let px = cumX;
        if (escortRef) {
          const epPast = getEscortPos(escortRef, escortIdx, pastT);
          const wdx = epPast.x - curEx, wdy = epPast.y - curEy;
          const localLagX = wdx * cosN - wdy * sinN;
          px += localLagX * Math.min(1, u * 1.15);
        }
        _ptsX[s] = px;
      }
    }

    const drawSlicedRibbon = (wDraw, lenDraw, yOff, alphaDraw, flipX) => {
      ctx.globalAlpha = alphaDraw;
      if (slices <= 1) {
        if (flipX) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(tex, -wDraw * 0.5, startY + yOff, wDraw, lenDraw); ctx.restore(); }
        else ctx.drawImage(tex, -wDraw * 0.5, startY + yOff, wDraw, lenDraw);
        return;
      }
      const srcStep = tex.height / slices;
      const dstStep = lenDraw / slices;
      const xScale = lenDraw / Math.max(1, wakeLen);
      for (let s = 0; s < slices; s++) {
        const x0 = _ptsX[s] * xScale;
        const x1 = _ptsX[s + 1] * xScale;
        const shear = (x1 - x0) / Math.max(1, dstStep);
        const sy = s * srcStep;
        const dy = startY + yOff + s * dstStep;
        ctx.save();
        // Continuous parallelogram shear connects slice s bottom pixel-for-pixel to slice s+1 top!
        ctx.transform(flipX ? -1 : 1, 0, shear, 1, x0, dy);
        ctx.drawImage(tex, 0, sy, tex.width, srcStep, -wDraw * 0.5, 0, wDraw, dstStep);
        ctx.restore();
      }
    };

    // Primary water-locked wake + counter-flipped live boiling churn pass
    drawSlicedRibbon(wakeW, wakeLen, 0, (isCarrier ? 0.80 : 0.74) * alphaMult, false);
    const churnPhase = (t * (isCarrier ? 0.55 : 0.70) * _wMult) % 1;
    const churnFade = 0.25 + Math.sin(churnPhase * Math.PI) * 0.34;
    drawSlicedRibbon(wakeW * 0.88, wakeLen * 0.92, drift * 1.4, (isCarrier ? 0.52 : 0.44) * churnFade * alphaMult, true);

    // 3) Close-in stern propeller boil pocket right behind the screws
    const boilPh = (t * (isCarrier ? 1.15 : 1.35) * _wMult) % 1;
    const boilW = wakeW * (isCarrier ? 0.50 : 0.56);
    const boilH = (isCarrier ? 340 : 175) * (0.90 + boilPh * 0.22);
    ctx.globalAlpha = (isCarrier ? 0.58 : 0.48) * (0.45 + Math.sin(boilPh * Math.PI) * 0.55) * alphaMult;
    ctx.drawImage(tex, -boilW * 0.5, startY - 6 + boilPh * (isCarrier ? 24 : 15), boilW, boilH);
    ctx.restore();
  }

  function drawMiG28(e, alpha, scale) {
    const state = getState();
    if (!state.player.superActive && e.plane === state.player.plane) {
      const br = e.r * scale + 7 + Math.sin(state.time * 10 + e.id * 5) * 1.5;
      const corner = 5;
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(e.x - br, e.y - br + corner); ctx.lineTo(e.x - br, e.y - br); ctx.lineTo(e.x - br + corner, e.y - br);
      ctx.moveTo(e.x + br - corner, e.y - br); ctx.lineTo(e.x + br, e.y - br); ctx.lineTo(e.x + br, e.y - br + corner);
      ctx.moveTo(e.x - br, e.y + br - corner); ctx.lineTo(e.x - br, e.y + br); ctx.lineTo(e.x - br + corner, e.y + br);
      ctx.moveTo(e.x + br - corner, e.y + br); ctx.lineTo(e.x + br, e.y + br); ctx.lineTo(e.x + br, e.y + br - corner);
      ctx.stroke(); ctx.restore();
    }

    ctx.save();
    const _bossThump = 1;
    ctx.globalAlpha = alpha; ctx.translate(e.x, e.y); ctx.scale(scale * _bossThump, scale * _bossThump);
    ctx.rotate((e.bossKey === 'kosmos' || e.bossKey === 'zetaPrime' || e.bossKey === 'overlordCore' || e.bossKey === 'abductor01' || e.bossKey === 'greyHarvester') ? (state.time * 1.4) : (e.angle + Math.PI / 2));

    if (e.isNaval && !_lastUsedWebGLSea) {
      // Fallback organic fBm bow-wave & turbulent stern wake when WebGL2 GPU wakes are unavailable
      const hullHalf = e.type === 'boss' ? 68 : 34;
      const wakeLen = e.type === 'boss' ? 230 : 120;
      const wakeW = e.type === 'boss' ? 74 : 40;
      drawOrganicShipWake(hullHalf, wakeLen, wakeW, false, 0.85);
    } else if (e.isSurface && !e.isNaval) {
      // Ground contact shadow beneath armored vehicles
      ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
      ctx.beginPath();
      ctx.ellipse(3, 4, e.r * 0.85, e.r * 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    let drawIm = null, drawSpriteKey = null, drawW = 0, drawH = 0;
    if (e.type === 'boss' && e.bossCfg && spriteReady(e.bossCfg.sprite)) {
      drawIm = SPRITES[e.bossCfg.sprite];
      drawSpriteKey = e.bossCfg.sprite;
      drawH = e.bossCfg.drawSize || 130;
      drawW = drawH * (drawIm.naturalWidth / Math.max(1, drawIm.naturalHeight));
      {
        const ph = e.bossPhase || 1;
        const bp = state.bossBeatPulse || 0;
        const pulseA = (ph >= 3 ? 0.30 : (ph === 2 ? 0.24 : 0.16)) + bp * 0.28;
        ctx.fillStyle = ph >= 3 ? `rgba(239, 68, 68, ${pulseA})` : (ph === 2 ? `rgba(245, 158, 11, ${pulseA})` : (e.isSurface ? `rgba(56, 189, 248, ${pulseA})` : `rgba(244, 63, 94, ${pulseA})`));
        ctx.beginPath(); ctx.arc(0, 0, drawH * (0.48 + bp * 0.16 + (ph >= 3 ? 0.06 : 0)), 0, Math.PI * 2); ctx.fill();
        // Bold rotating beat-synced radar reticle around the boss!
        ctx.save();
        ctx.rotate(state.time * (ph >= 3 ? 2.4 : 1.35));
        ctx.strokeStyle = ph >= 3 ? '#f43f5e' : (ph === 2 ? '#fbbf24' : '#38bdf8');
        ctx.lineWidth = (ph >= 3 ? 3.5 : 2.5) + bp * 3.0;
        ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.arc(0, 0, drawH * (0.46 + bp * 0.18), 0, Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        // Dramatic converging Crimson-Gold Telegraph when Boss is charging a Music-Peak Crescendo Super Attack!
        if ((e.crescendoCharge || 0) > 0) {
          const prog = 1 - Math.max(0, Math.min(1, e.crescendoCharge / 1.15));
          const ringR = drawH * (0.95 - prog * 0.52);
          ctx.save();
          ctx.strokeStyle = prog > 0.7 ? '#fef08a' : '#f43f5e';
          ctx.lineWidth = 3.5 + prog * 4.5;
          ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
          for (let ci = 0; ci < 4; ci++) {
            const ca = state.time * 4.5 + (ci * Math.PI) / 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(ca) * (ringR + 18), Math.sin(ca) * (ringR + 18));
            ctx.lineTo(Math.cos(ca) * (ringR - 8), Math.sin(ca) * (ringR - 8));
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    } else if ((e.type === 'bmp' || e.type === 'tank' || e.type === 'frigate' || e.type === 'tarantul' || e.type === 'matryoshkaSkiff' || e.type === 'yak38Forger' || e.type === 'tsybinRsr' || e.type === 'flanker' || e.type === 'foxhound' || e.type === 'berkut' || e.type === 'freestyle' || e.type === 'ka50' || e.type === 'su34' || e.type === 'mig144' || e.type === 'blackjack' || e.type === 'fishbed' || e.type === 'flogger' || e.type === 'frogfoot' || e.type === 'hind' || e.type === 'ekranoplan' || e.type === 'ufo_scout' || e.type === 'ufo_heavy') && spriteReady(e.type)) {
      drawIm = SPRITES[e.type];
      drawSpriteKey = e.type;
      drawH = e.type === 'ekranoplan' ? 102 : (e.type === 'frigate' ? 96 : (e.type === 'tarantul' ? 92 : (e.type === 'tsybinRsr' ? 86 : (e.type === 'yak38Forger' ? 74 : (e.type === 'matryoshkaSkiff' ? 68 : (e.type === 'blackjack' ? 92 : (e.type === 'hind' ? 74 : (e.type === 'tank' || e.type === 'frogfoot' ? 68 : (e.type === 'bmp' || e.type === 'fishbed' ? 60 : (e.type === 'flogger' ? 64 : (e.type === 'berkut' || e.type === 'mig144' || e.type === 'su34' ? 76 : 68)))))))))));
      drawW = drawH * (drawIm.naturalWidth / Math.max(1, drawIm.naturalHeight));
      if (e.type === 'ekranoplan' || e.type === 'tarantul') {
        // Fast surface-skimming whitewater wake behind Tarantul missile corvette / ekranoplan!
        ctx.fillStyle = (state && state.isNightOps) ? 'rgba(125, 211, 252, 0.22)' : 'rgba(224, 242, 254, 0.36)';
        const wSpread = e.type === 'tarantul' ? 24 : 34;
        ctx.beginPath(); ctx.moveTo(-12, drawH * 0.24); ctx.lineTo(-wSpread, drawH * 0.78); ctx.lineTo(wSpread, drawH * 0.78); ctx.lineTo(12, drawH * 0.24); ctx.closePath(); ctx.fill();
      } else if (e.type === 'matryoshkaSkiff') {
        // Foaming hover-skirt air cushion ring under Matryoshka Hover-Skiff!
        ctx.fillStyle = 'rgba(224, 242, 254, 0.30)';
        ctx.beginPath(); ctx.ellipse(0, 2, drawW * 0.62, drawH * 0.58, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (e.type === 'flanker' || e.type === 'foxhound' || e.type === 'berkut' || e.type === 'freestyle' || e.type === 'su34' || e.type === 'mig144' || e.type === 'blackjack' || e.type === 'fishbed' || e.type === 'flogger' || e.type === 'frogfoot') {
        const flk = 0.72 + Math.sin(state.time * 42 + e.id * 10) * 0.28;
        const bCol = (e.type === 'foxhound' || e.type === 'mig144') ? '#c084fc' : (e.type === 'berkut' ? '#f43f5e' : (e.type === 'freestyle' || e.type === 'su34' || e.type === 'fishbed' || e.type === 'flogger' || e.type === 'frogfoot' ? '#f59e0b' : '#38bdf8'));
        const nozzles = (e.type === 'freestyle' || e.type === 'fishbed' || e.type === 'flogger') ? [0] : [-5.5, 5.5];
        const ny = drawH * 0.42;
        for (const bx of nozzles) {
          ctx.fillStyle = bCol;
          ctx.beginPath(); ctx.moveTo(bx - 2.6, ny); ctx.lineTo(bx + 2.6, ny); ctx.lineTo(bx, ny + 14 * flk); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef9c3';
          ctx.beginPath(); ctx.moveTo(bx - 1.3, ny); ctx.lineTo(bx + 1.3, ny); ctx.lineTo(bx, ny + 7.5 * flk); ctx.closePath(); ctx.fill();
        }
      }
    } else if ((e.type === 'boss' || e.type === 'bomber') && spriteReady('boss')) {
      drawIm = SPRITES.boss;
      drawH = e.type === 'boss' ? 106 : 64;
      drawW = drawH;
    } else if (['berkut','freestyle','foxhound','flanker','fishbed','flogger','frogfoot','blackjack','hind','ekranoplan'].includes(e.type)) {
      // Layered 16-bit Top-Down Cold War Soviet Hardware Sprites (shaded wings, canopies, red stars, animated afterburners & rotors!)
      const flk = 0.72 + Math.sin(state.time * 42 + e.id * 10) * 0.28;
      const drawRedStars = (sx, sy, r = 2.6) => {
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(-sx, sy, r, 0, Math.PI * 2); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      };
      const drawBurner = (bx, by, len, col1 = '#fb923c', col2 = '#fef08a') => {
        ctx.fillStyle = col1;
        ctx.beginPath(); ctx.moveTo(bx - 2.6, by); ctx.lineTo(bx + 2.6, by); ctx.lineTo(bx, by + len * flk); ctx.closePath(); ctx.fill();
        ctx.fillStyle = col2;
        ctx.beginPath(); ctx.moveTo(bx - 1.3, by); ctx.lineTo(bx + 1.3, by); ctx.lineTo(bx, by + len * 0.55 * flk); ctx.closePath(); ctx.fill();
      };
      if (e.type === 'berkut') {
        // Su-47 "Berkut" Forward-Swept Stealth Prototype (Carbon-black shaded hull, crimson trim, gold stealth canopy)
        drawBurner(-4.5, 22, 13, '#f43f5e', '#fde047'); drawBurner(4.5, 22, 13, '#f43f5e', '#fde047');
        ctx.fillStyle = '#1e293b'; ctx.beginPath();
        ctx.moveTo(0, -32); ctx.lineTo(6, -12); ctx.lineTo(30, -24); ctx.lineTo(25, -7); ctx.lineTo(9, 4);
        ctx.lineTo(15, 23); ctx.lineTo(6, 19); ctx.lineTo(0, 26); ctx.lineTo(-6, 19); ctx.lineTo(-15, 23);
        ctx.lineTo(-9, 4); ctx.lineTo(-25, -7); ctx.lineTo(-30, -24); ctx.lineTo(-6, -12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(7, 20); ctx.lineTo(-7, 20); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-28, -22); ctx.lineTo(-8, -10); ctx.moveTo(28, -22); ctx.lineTo(8, -10); ctx.stroke();
        ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.ellipse(0, -13, 2.8, 6.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(-1, -17, 1.5, 4);
        drawRedStars(18, -13, 2.8);
      } else if (e.type === 'blackjack') {
        // Tu-160 "Blackjack" White Swan Supersonic Swing-Wing Bomber (Pearl-white hull + 4 roaring burners!)
        [-9, -4, 4, 9].forEach(bx => drawBurner(bx, 24, 14, '#38bdf8', '#fef08a'));
        ctx.fillStyle = '#f1f5f9'; ctx.beginPath();
        ctx.moveTo(0, -36); ctx.lineTo(5, -14); ctx.lineTo(34, 8); ctx.lineTo(31, 16); ctx.lineTo(10, 10);
        ctx.lineTo(14, 28); ctx.lineTo(0, 24); ctx.lineTo(-14, 28); ctx.lineTo(-10, 10);
        ctx.lineTo(-31, 16); ctx.lineTo(-34, 8); ctx.lineTo(-5, -14); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-4, -18, 8, 42);
        ctx.fillStyle = '#334155'; ctx.fillRect(-10, 10, 6, 14); ctx.fillRect(4, 10, 6, 14);
        ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.ellipse(0, -21, 3, 5, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(21, 9, 3.0);
      } else if (e.type === 'frogfoot') {
        // Su-25 "Frogfoot" Armored Ground-Attack Flying Tank (Olive-drab + sand camo + 4 underwing rocket pods)
        drawBurner(-5, 18, 9, '#f97316', '#fde047'); drawBurner(5, 18, 9, '#f97316', '#fde047');
        ctx.fillStyle = '#4d5d42'; ctx.beginPath();
        ctx.moveTo(0, -25); ctx.lineTo(6, -10); ctx.lineTo(27, -2); ctx.lineTo(25, 8); ctx.lineTo(7, 8);
        ctx.lineTo(12, 22); ctx.lineTo(0, 19); ctx.lineTo(-12, 22); ctx.lineTo(-7, 8);
        ctx.lineTo(-25, 8); ctx.lineTo(-27, -2); ctx.lineTo(-6, -10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#a18c5f'; ctx.fillRect(-20, 0, 10, 5); ctx.fillRect(10, -2, 10, 6); ctx.fillRect(-4, -6, 8, 16);
        ctx.fillStyle = '#1e293b'; [-20, -13, 13, 20].forEach(px => ctx.fillRect(px - 1.5, -4, 3, 10));
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(0, -12, 2.5, 5, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(17, 3, 2.4);
      } else if (e.type === 'flogger') {
        // MiG-23 "Flogger" Variable-Sweep Fighter (Soviet camo gray + swept wings + cheek intakes)
        drawBurner(0, 21, 11, '#fb923c', '#fef08a');
        ctx.fillStyle = '#64748b'; ctx.beginPath();
        ctx.moveTo(0, -26); ctx.lineTo(5, -10); ctx.lineTo(22, 6); ctx.lineTo(18, 12); ctx.lineTo(6, 9);
        ctx.lineTo(11, 21); ctx.lineTo(0, 19); ctx.lineTo(-11, 21); ctx.lineTo(-6, 9);
        ctx.lineTo(-18, 12); ctx.lineTo(-22, 6); ctx.lineTo(-5, -10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(-3.5, -20, 7, 38);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-6, -8, 2.5, 9); ctx.fillRect(3.5, -8, 2.5, 9);
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(0, -12, 2.2, 5, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(13, 7, 2.2);
      } else if (e.type === 'fishbed') {
        // MiG-21bis "Fishbed" Polished Silver-Aluminum Delta Interceptor with Red Nose Cone!
        drawBurner(0, 20, 10, '#f97316', '#fef08a');
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath();
        ctx.moveTo(0, -24); ctx.lineTo(4, -8); ctx.lineTo(18, 10); ctx.lineTo(4, 11); ctx.lineTo(9, 19);
        ctx.lineTo(0, 18); ctx.lineTo(-9, 19); ctx.lineTo(-4, 11); ctx.lineTo(-18, 10); ctx.lineTo(-4, -8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(-2.5, -18, 5, 34);
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(3, -18); ctx.lineTo(-3, -18); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0284c7'; ctx.beginPath(); ctx.ellipse(0, -9, 2, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(11, 7, 2.1);
      } else if (e.type === 'flanker') {
        // Su-27 "Flanker" Blue-Gray Air-Superiority Twin-Tail Fighter!
        drawBurner(-4.5, 22, 12, '#38bdf8', '#fef08a'); drawBurner(4.5, 22, 12, '#38bdf8', '#fef08a');
        ctx.fillStyle = '#60a5fa'; ctx.beginPath();
        ctx.moveTo(0, -29); ctx.lineTo(6, -10); ctx.lineTo(25, 6); ctx.lineTo(22, 13); ctx.lineTo(8, 12);
        ctx.lineTo(13, 23); ctx.lineTo(4, 20); ctx.lineTo(0, 24); ctx.lineTo(-4, 20); ctx.lineTo(-13, 23);
        ctx.lineTo(-8, 12); ctx.lineTo(-22, 13); ctx.lineTo(-25, 6); ctx.lineTo(-6, -10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#93c5fd'; ctx.fillRect(-4, -20, 8, 36);
        ctx.fillStyle = '#1e3a8a'; ctx.fillRect(-7, 10, 2.5, 11); ctx.fillRect(4.5, 10, 2.5, 11);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.ellipse(0, -14, 2.5, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(16, 8, 2.4);
      } else if (e.type === 'foxhound') {
        // MiG-31 "Foxhound" Mach-2.8 Heavy Steel Interceptor with Violet Afterburners!
        drawBurner(-5, 23, 15, '#c084fc', '#f5d0fe'); drawBurner(5, 23, 15, '#c084fc', '#f5d0fe');
        ctx.fillStyle = '#475569'; ctx.beginPath();
        ctx.moveTo(0, -30); ctx.lineTo(7, -8); ctx.lineTo(24, 9); ctx.lineTo(20, 16); ctx.lineTo(9, 15);
        ctx.lineTo(12, 24); ctx.lineTo(0, 21); ctx.lineTo(-12, 24); ctx.lineTo(-9, 15);
        ctx.lineTo(-20, 16); ctx.lineTo(-24, 9); ctx.lineTo(-7, -8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(-5, -22, 10, 40);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-8, -7, 3, 14); ctx.fillRect(5, -7, 3, 14);
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(0, -14, 2.6, 6, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(15, 10, 2.4);
      } else if (e.type === 'freestyle') {
        // Yak-141 "Freestyle" Armored Twin-Boom VTOL Gunship
        drawBurner(0, 18, 12, '#f59e0b', '#fef08a');
        ctx.fillStyle = '#334155'; ctx.beginPath();
        ctx.moveTo(0, -28); ctx.lineTo(9, -10); ctx.lineTo(26, 2); ctx.lineTo(23, 11); ctx.lineTo(11, 11);
        ctx.lineTo(12, 26); ctx.lineTo(6, 26); ctx.lineTo(6, 13); ctx.lineTo(-6, 13); ctx.lineTo(-6, 26);
        ctx.lineTo(-12, 26); ctx.lineTo(-11, 11); ctx.lineTo(-23, 11); ctx.lineTo(-26, 2); ctx.lineTo(-9, -10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#64748b'; ctx.fillRect(-6, -16, 12, 26);
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(0, -4, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(0, -15, 2.6, 5, 0, 0, Math.PI * 2); ctx.fill();
        drawRedStars(17, 6, 2.4);
      } else if (e.type === 'hind') {
        // Mi-24 "Hind" Soviet Attack Helicopter (Tandem bubble canopy + weaponized stub wings + spinning 5-blade rotor!)
        ctx.fillStyle = '#4d5d42';
        ctx.beginPath(); ctx.ellipse(0, -2, 7.5, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(-2.5, 10, 5, 19); // tail boom
        ctx.fillStyle = '#78716c'; ctx.fillRect(-19, -2, 38, 6); // stub weapon wings
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-17, -4, 4, 8); ctx.fillRect(13, -4, 4, 8); // rocket pods
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(0, -12, 3.8, 5.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(226, 232, 240, 0.18)'; ctx.beginPath(); ctx.arc(0, -1, 24, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)'; ctx.lineWidth = 2.0;
        const hr = state.time * 28 + e.id * 6;
        for (let b = 0; b < 5; b++) {
          const a = hr + b * (Math.PI * 2 / 5);
          ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(Math.cos(a) * 24, -1 + Math.sin(a) * 24); ctx.stroke();
        }
      } else if (e.type === 'ekranoplan') {
        // KM "Caspian Sea Monster" Soviet 8-Engine Ekranoplan (Ground-Effect Wing-in-Ground Monster + Sea Spray Wake!)
        ctx.fillStyle = 'rgba(224, 242, 254, 0.34)';
        ctx.beginPath(); ctx.moveTo(-18, 12); ctx.lineTo(-34, 46); ctx.lineTo(34, 46); ctx.lineTo(18, 12); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-26, -6, 52, 16); // massive short stubby WIG wing
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.ellipse(0, 2, 8.5, 32, 0, 0, Math.PI * 2); ctx.fill(); // huge hull
        ctx.fillStyle = '#475569';
        ctx.fillRect(-20, -24, 40, 7); // iconic forward 8-jet engine rack!
        ctx.fillRect(-18, 25, 36, 7); // high T-tail
        ctx.fillStyle = '#0284c7'; ctx.fillRect(-4, -16, 8, 5);
        drawRedStars(18, 2, 2.8);
      }
      if (e.hitFlash > 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.beginPath(); ctx.arc(0, 0, e.r * 1.05, 0, Math.PI * 2); ctx.fill();
      }
    } else if (spriteReady('mig28')) {
      drawIm = SPRITES.mig28;
      drawSpriteKey = 'mig28';
      drawH = e.type === 'scout' ? 44 : (e.type === 'ace' ? 58 : 52);
      drawW = drawH * (drawIm.naturalWidth / Math.max(1, drawIm.naturalHeight));
      if (e.type === 'ace') {
        ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
        ctx.beginPath(); ctx.arc(0, 0, drawH * 0.45, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (drawIm) {
      const hasLiveLightRig = !e.isSurface && !e.isNaval && Boolean(drawSpriteKey && AIRFRAME_LIGHT_RIGS[drawSpriteKey]);
      if (state && state.isNightOps && !hasLiveLightRig) {
        const _nightPairs = [
          ['mig28','mig28Night'], ['bear','bearNight'], ['foxbat','foxbatNight'], ['buran','buranNight'],
          ['kosmos','kosmosNight'], ['frigate','frigateNight'], ['moskva','moskvaNight'],
          ['backfire','backfireNight'], ['mainstay','mainstayNight'], ['blackjack','blackjackNight'],
          ['ferret','ferretNight'], ['zubr','zubrNight'], ['typhoon','typhoonNight'], ['tbilisi','tbilisiNight'],
          ['fishbed','fishbedNight'], ['flogger','floggerNight'], ['frogfoot','frogfootNight'],
          ['hind','hindNight'], ['ekranoplan','ekranoplanNight'], ['flanker','flankerNight'],
          ['foxhound','foxhoundNight'], ['berkut','berkutNight'], ['ka50','ka50Night'],
          ['su34','su34Night'], ['mig144','mig144Night'], ['tank','tankNight'],
          ['halo','haloNight'], ['tunguska','tunguskaNight'], ['mriya','mriyaNight'],
          ['obj279','obj279Night'], ['firefox','firefoxNight'], ['tsar86','tsar86Night'],
          ['bmp','bmpNight'], ['groundBoss','groundBossNight'], ['lun','lunNight'],
          ['felon','felonNight'], ['oscar','oscarNight'], ['tu2000','tu2000Night'],
          ['ulyanovsk','ulyanovskNight'], ['mig41','mig41Night'], ['s400','s400Night'],
          ['katyusha','katyushaNight'], ['freestyle','freestyleNight'],
          ['ufo_scout','ufo_scoutNight'], ['ufo_heavy','ufo_heavyNight'],
          ['alien_harvester','alien_harvesterNight'], ['alien_crystal','alien_crystalNight'],
          ['alien_mothership','alien_mothershipNight']
        ];
        for (let _ni = 0; _ni < _nightPairs.length; _ni++) {
          if (drawIm === SPRITES[_nightPairs[_ni][0]] && spriteReady(_nightPairs[_ni][1])) {
            drawIm = SPRITES[_nightPairs[_ni][1]];
            break;
          }
        }
      }
      if (!e.isSurface && !e.isNaval) {
        const sil = getSpriteShadowCanvas(drawIm);
        if (sil) {
          const rot = (e.bossKey === 'kosmos' || e.bossKey === 'zetaPrime' || e.bossKey === 'overlordCore' || e.bossKey === 'abductor01' || e.bossKey === 'greyHarvester')
            ? (state.time * 1.4)
            : (e.angle + Math.PI / 2);
          const cosR = Math.cos(-rot);
          const sinR = Math.sin(-rot);
          const offX = e.plane === 0 ? 11 : 18;
          const offY = e.plane === 0 ? 13 : 22;
          const invSc = 1 / Math.max(0.2, scale);
          const lx = (offX * cosR - offY * sinR) * invSc;
          const ly = (offX * sinR + offY * cosR) * invSc;
          const shSc = e.plane === 0 ? 0.92 : 0.85;
          const prevA = ctx.globalAlpha;
          ctx.globalAlpha = prevA * (e.plane === 0 ? 0.34 : 0.24);
          ctx.drawImage(sil, lx - drawW * 0.5 * shSc, ly - drawH * 0.5 * shSc, drawW * shSc, drawH * shSc);
          ctx.globalAlpha = prevA;
        }
      }
      if (hasLiveLightRig) {
        // Live WebGL2 2.5D airframe banking, sheen, Night Ops moonlight, wingtip nav light spill & nozzle glow
        const prevAng = typeof e._prevLightAng === 'number' ? e._prevLightAng : e.angle;
        let dAng = e.angle - prevAng;
        while (dAng > Math.PI) dAng -= Math.PI * 2;
        while (dAng < -Math.PI) dAng += Math.PI * 2;
        e._prevLightAng = e.angle;
        const targetBank = Math.max(-0.55, Math.min(0.55, dAng * 12));
        e._visBank = (e._visBank || 0) * 0.82 + targetBank * 0.18;
        const rigDef = AIRFRAME_LIGHT_RIGS[drawSpriteKey];
        const isPropOrHeli = Boolean(rigDef && rigDef.defaults && rigDef.defaults.isProp);
        drawBankedAircraftSprite(ctx, drawIm, drawW, drawH, e._visBank, {
          spriteKey: drawSpriteKey,
          heading: e.angle + Math.PI / 2,
          time: (state ? state.time : 0) + (e.id || 0) * 0.37,
          theme: _frameAirframeLight.theme,
          threatLvl: _frameAirframeLight.threatLvl,
          isNightOps: !!(state && state.isNightOps),
          abOn: !isPropOrHeli && drawSpriteKey !== 'mainstay',
          isSuper: false,
          lightning: _frameAirframeLight.lightning,
          lightningDir: _frameAirframeLight.lightningDir
        });
      } else if (e.isNaval) {
        drawHydroHullSprite(ctx, drawIm, drawW, drawH, getNavalEnemyHydro(e), !!(state && state.isNightOps));
      } else {
        ctx.drawImage(drawIm, -drawW / 2, -drawH / 2, drawW, drawH);
      }
      // Visible persistent Phase 2 & Phase 3 battle damage / hull fires directly on Boss sprites!
      if (e.type === 'boss' && (e.bossPhase || 1) >= 2) {
        const ph = e.bossPhase;
        const fl = 0.65 + Math.sin(state.time * 26 + e.id) * 0.35;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.beginPath(); ctx.ellipse(-drawW * 0.22, -drawH * 0.06, 9, 13, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(249, 115, 22, ${fl})`;
        ctx.beginPath(); ctx.arc(-drawW * 0.22, -drawH * 0.06, 6.5 + fl * 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = `rgba(254, 240, 138, ${fl})`;
        ctx.beginPath(); ctx.arc(-drawW * 0.22, -drawH * 0.06, 3.2, 0, Math.PI * 2); ctx.fill();
        if (ph >= 3) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
          ctx.beginPath(); ctx.ellipse(drawW * 0.20, drawH * 0.08, 10, 14, -0.35, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(239, 68, 68, ${fl})`;
          ctx.beginPath(); ctx.arc(drawW * 0.20, drawH * 0.08, 8.5 + fl * 3, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = `rgba(254, 240, 138, ${fl})`;
          ctx.beginPath(); ctx.arc(drawW * 0.20, drawH * 0.08, 4.2, 0, Math.PI * 2); ctx.fill();
        }
      }
      if (e.hitFlash > 0) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha * 0.65;
        ctx.drawImage(drawIm, -drawW / 2, -drawH / 2, drawW, drawH);
      }
    }
    ctx.restore();

    if (e.hp < e.maxHp || e.type === 'boss') {
      const bw = e.type === 'boss' ? 78 : 28, bh = e.type === 'boss' ? 5 : 3;
      ctx.save(); ctx.globalAlpha = Math.min(1, alpha + 0.25);
      ctx.fillStyle = 'rgba(15,23,42,0.85)'; ctx.fillRect(e.x - bw / 2, e.y - e.r * scale - 14, bw, bh);
      ctx.fillStyle = e.type === 'boss' ? '#ef4444' : '#facc15';
      ctx.fillRect(e.x - bw / 2, e.y - e.r * scale - 14, bw * Math.max(0, e.hp / e.maxHp), bh);
      ctx.restore();
    }
    if (!state.player.superActive && e.plane !== state.player.plane) {
      ctx.save(); ctx.globalAlpha = 0.82; ctx.font = '700 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = PLANE_CFG[e.plane].color;
      ctx.fillText(e.plane === 1 ? '▲ 20K' : '▼ DECK', e.x, e.y + e.r * scale + 13);
      ctx.restore();
    }
  }

  const arcadeSeaScape = getSharedSeaScapeEngine('arcade', {
    renderScale: 1.0,
    maxWidth: 1440,
    maxHeight: 864,
    worldToSea: 0.020
  });
  const arcadeStormLightning = createStormLightningController();

  function drawWorldOceanAndCarrier(distNM, threat) {
    const state = getState();
    const { W, H, viewW, viewH } = getViewport();
    const p = state.player;
    const curMap = getCurrentMap();
    const _curMapTh = curMap.theme || 'ocean';
    const _csgSteam = (curMap.baseType !== 'airbase') ? 54 : 0;
    const _w = state.wind || { offsetX: 0, offsetY: 0, knots: 18 };
    const _isOceanTheater = isOceanTheaterTheme(_curMapTh);
    const _isNightOcean = !!(state.isNightOps && !p.superActive);
    const _altBlend = (!p.superActive && p.plane >= 1) ? 1.0 : 0.0;
    const _usesRings = curMap.usesRingZones !== false;

    const _seaDistNM = isTrueScaleOceanTheme(_curMapTh) ? mapOceanNmToSeaScapeNm(distNM) : distNM;
    const _steamOffX = _csgSteam > 0 ? (_w.steamOffX || 0) : 0;
    const _steamOffY = _csgSteam > 0 ? (_w.steamOffY || 0) : 0;

    // WebGL2 Procedural Sea-Scape Engine for all Ocean & Coastal Theaters (with automatic Canvas 2D fallback)
    // Skip rendering the occluded Arcade ocean while the full-screen Pit Boss overlay owns the GPU!
    const _pbOverlay = typeof document !== 'undefined' ? document.getElementById('pitBossOverlay') : null;
    const _pitBossOccluding = Boolean(_pbOverlay && !_pbOverlay.classList.contains('hidden'));
    const _stormFlash = (_isOceanTheater && !_pitBossOccluding)
      ? arcadeStormLightning.step({
          time: state.time,
          camX: state.camX,
          camY: state.camY,
          W,
          H,
          theme: _curMapTh,
          distNM: _seaDistNM,
          threatLvl: threat ? threat.lvl : 0,
          isNight: _isNightOcean,
          usesRingZones: _usesRings,
          altBlend: _altBlend
        })
      : { flashPos: [0, 0], flashAmt: 0, flashCol: [0.72, 0.90, 1.00] };

    _frameAirframeLight.theme = _curMapTh;
    _frameAirframeLight.threatLvl = threat ? threat.lvl : 0;
    _frameAirframeLight.lightning = _stormFlash.flashAmt || 0;
    if (_stormFlash.flashAmt > 0.01 && Array.isArray(_stormFlash.flashPos)) {
      const lx = _stormFlash.flashPos[0] - p.x;
      const ly = _stormFlash.flashPos[1] - p.y;
      const lLen = Math.hypot(lx, ly, 360) || 1;
      _frameAirframeLight.lightningDir = [lx / lLen, ly / lLen, 360 / lLen];
    }

    // Bi-Directional Surface Vessel Hydrodynamics: step 4-point wave buoyancy for visible ships & collect GPU wake descriptors
    const gpuShips = [];
    if (_isOceanTheater && !_pitBossOccluding) {
      const seaSmooth = arcadeSeaScape.getSmoothState();
      const seaStateVal = seaSmooth ? seaSmooth.seaState : 0.44;
      const rollerAmtVal = seaSmooth ? seaSmooth.rollerAmt : 0.0;
      const hydroBaseOpts = {
        dt: _flavorFrameDt,
        frameId: _flavorFrameId,
        time: state.time,
        seaState: seaStateVal,
        rollerAmt: rollerAmtVal,
        steamOffX: _steamOffX,
        steamOffY: _steamOffY,
        waveScale: 1.0
      };
      const _fleetTurnNow = state.wind ? (state.wind.angle - Math.PI * 0.5) : 0;
      const maxCullR = Math.max(W, H) * 1.15 + 3600;

      if (curMap.baseType !== 'airbase') {
        const cvnCamD = Math.hypot(state.camX, state.camY);
        if (cvnCamD < maxCullR) {
          const cvnHeading = _fleetTurnNow - Math.PI * 0.5;
          const sp = stepVesselHydrodynamics(carrierHydro, {
            ...hydroBaseOpts,
            x: 0,
            y: 0,
            heading: cvnHeading,
            halfLen: CVN65_WORLD_H * 0.48,
            halfBeam: CVN65_WORLD_W * 0.30,
            speedNorm: 0.72
          });
          if (sp.emitSpray) {
            pushBowSprayBurst(vesselBowSprays, {
              x: sp.bowX, y: sp.bowY, heading: cvnHeading,
              intensity: sp.sprayIntensity, scale: sp.sprayScale, isNight: _isNightOcean
            });
          }
          gpuShips.push({
            camDist: cvnCamD,
            x: 0,
            y: 0,
            heading: cvnHeading,
            halfLen: CVN65_WORLD_H * 0.48,
            halfBeam: CVN65_WORLD_W * 0.28,
            speedNorm: 0.72,
            roll: carrierHydro.roll,
            bowSlam: carrierHydro.bowSlam
          });
        }

        for (let ei = 0; ei < escortOffsets.length; ei++) {
          const es = escortOffsets[ei];
          const ep = getEscortPos(es, ei);
          const eh = es.lengthPx || Math.round(180 * (es.scale || 1.0));
          const esCamD = Math.hypot(ep.x - state.camX, ep.y - state.camY);
          if (esCamD > Math.max(W, H) * 1.05 + eh * 4.5 + 400) continue;
          const esHydro = getEscortHydro(ei);
          const esHeading = _fleetTurnNow + (ep.yaw || 0) - Math.PI * 0.5;
          const halfLen = eh * 0.48;
          const halfBeam = eh * 0.13;
          const sp = stepVesselHydrodynamics(esHydro, {
            ...hydroBaseOpts,
            x: ep.x,
            y: ep.y,
            heading: esHeading,
            halfLen,
            halfBeam,
            speedNorm: 0.80
          });
          if (sp.emitSpray) {
            pushBowSprayBurst(vesselBowSprays, {
              x: sp.bowX, y: sp.bowY, heading: esHeading,
              intensity: sp.sprayIntensity, scale: sp.sprayScale * Math.max(0.85, eh / 360), isNight: _isNightOcean
            });
          }
          gpuShips.push({
            camDist: esCamD,
            x: ep.x,
            y: ep.y,
            heading: esHeading,
            halfLen,
            halfBeam,
            speedNorm: 0.80,
            roll: esHydro.roll,
            bowSlam: esHydro.bowSlam
          });
        }
      }

      if (state.enemies && state.enemies.length > 0) {
        const enemyCull = Math.max(W, H) * 0.95 + 480;
        for (let i = 0; i < state.enemies.length; i++) {
          const e = state.enemies[i];
          if (!e || e.hp <= 0 || !e.isNaval) continue;
          const ed = Math.hypot(e.x - state.camX, e.y - state.camY);
          if (ed > enemyCull) continue;
          const eHydro = getNavalEnemyHydro(e);
          const halfLen = e.type === 'boss' ? Math.max(60, (e.bossCfg && e.bossCfg.drawSize ? e.bossCfg.drawSize * 0.42 : 95)) : 46;
          const halfBeam = e.type === 'boss' ? halfLen * 0.30 : 14;
          const spdNorm = Math.max(0.25, Math.min(1.15, (e.speed || 50) / 95));
          const sp = stepVesselHydrodynamics(eHydro, {
            ...hydroBaseOpts,
            x: e.x,
            y: e.y,
            heading: e.angle || 0,
            halfLen,
            halfBeam,
            speedNorm: spdNorm
          });
          if (sp.emitSpray) {
            pushBowSprayBurst(vesselBowSprays, {
              x: sp.bowX, y: sp.bowY, heading: e.angle || 0,
              intensity: sp.sprayIntensity, scale: sp.sprayScale, isNight: _isNightOcean
            });
          }
          gpuShips.push({
            camDist: ed,
            x: e.x,
            y: e.y,
            heading: e.angle || 0,
            halfLen,
            halfBeam,
            speedNorm: spdNorm,
            roll: eHydro.roll,
            bowSlam: eHydro.bowSlam
          });
        }
      }
      if (gpuShips.length > 8) {
        gpuShips.sort((a, b) => a.camDist - b.camDist);
        gpuShips.length = 8;
      }
    }

    let usedWebGLSea = false;
    if (_isOceanTheater && !_pitBossOccluding) {
      usedWebGLSea = arcadeSeaScape.renderToCanvas2D(ctx, W, H, {
        pixelW: viewW,
        pixelH: viewH,
        camX: state.camX,
        camY: state.camY,
        viewWorldH: H,
        time: state.time,
        theme: _curMapTh,
        distNM: _seaDistNM,
        threatLvl: threat ? threat.lvl : 0,
        isNight: _isNightOcean,
        usesRingZones: _usesRings,
        altBlend: _altBlend,
        windKnots: _w.knots || 18,
        steamOffX: _steamOffX,
        steamOffY: _steamOffY,
        flashPos: _stormFlash.flashPos,
        flashAmt: _stormFlash.flashAmt,
        flashCol: _stormFlash.flashCol,
        ships: gpuShips,
        wakeGain: 1.0
      });
      if (usedWebGLSea && p.superActive) {
        ctx.fillStyle = 'rgba(48, 16, 108, 0.22)';
        ctx.fillRect(0, 0, W, H);
      }
    }
    _lastUsedWebGLSea = usedWebGLSea;

    if (!usedWebGLSea) {
      // Land theaters (Miramar, China Lake, Area 51) or Canvas 2D fallback ocean backdrop
      BgCache.blitBackdrop(threat, p.superActive);
    }

    // Enter World Space!
    ctx.save();
    ctx.translate(W * 0.5 - state.camX, H * 0.5 - state.camY);

    // Draw world-anchored Z3/Z4 forked lightning bolts & sheet arcs right above the illuminated sea
    if (_isOceanTheater && !_pitBossOccluding && _stormFlash.flashAmt > 0.005) {
      arcadeStormLightning.drawWorld(ctx, { H });
    }

    if (!usedWebGLSea) {
      // Fallback 2-Layer Living Ocean Swells & Sunlit Shimmer when WebGL2 is unavailable
      if (_curMapTh !== 'miramar' && _curMapTh !== 'chinalake' && _curMapTh !== 'area51' && FXCache.oceanTile) {
        if (!FXCache._oceanPat) FXCache._oceanPat = ctx.createPattern(FXCache.oceanTile, 'repeat');
        if (!FXCache._shimmerPat) FXCache._shimmerPat = ctx.createPattern(FXCache.oceanShimmerTile, 'repeat');
        const vw = W + 260, vh = H + 260;
        const vx0 = state.camX - vw * 0.5, vy0 = state.camY - vh * 0.5;
        const _stX = _csgSteam > 0 ? (_w.steamOffX || 0) : 0;
        const _stY = _csgSteam > 0 ? (_w.steamOffY || 0) : 0;
        const ox1 = ((_w.offsetX * 0.55 + _stX) % 256 + 256) % 256;
        const oy1 = ((_w.offsetY * 0.55 + _stY) % 256 + 256) % 256;
        ctx.save();
        ctx.translate(ox1, oy1);
        ctx.globalAlpha = 0.68;
        ctx.fillStyle = FXCache._oceanPat;
        ctx.fillRect(vx0 - ox1, vy0 - oy1, vw, vh);
        ctx.restore();
        const ox2 = ((_w.offsetX * 0.72 + _stX * 1.12 - state.time * 4) % 256 + 256) % 256;
        const oy2 = ((_w.offsetY * 0.72 + _stY * 1.12) % 256 + 256) % 256;
        ctx.save();
        ctx.translate(ox2, oy2);
        ctx.globalAlpha = 0.52;
        ctx.fillStyle = FXCache._shimmerPat;
        ctx.fillRect(vx0 - ox2, vy0 - oy2, vw, vh);
        ctx.restore();
      }

      const tile = 96;
      const startX = Math.floor((state.camX - W * 0.6) / tile) * tile;
      const endX = state.camX + W * 0.6 + tile;
      const startY = Math.floor((state.camY - H * 0.6) / tile) * tile;
      const endY = state.camY + H * 0.6 + tile;
      const _pal = getActivePalette();
      if (_curMapTh !== 'miramar' && _curMapTh !== 'chinalake' && _curMapTh !== 'area51' && FXCache.oceanFoamTile) {
        if (!FXCache._foamPat) FXCache._foamPat = ctx.createPattern(FXCache.oceanFoamTile, 'repeat');
        const vw = W + 260, vh = H + 260;
        const vx0 = state.camX - vw * 0.5, vy0 = state.camY - vh * 0.5;
        const _stFX = _csgSteam > 0 ? (_w.steamOffX || 0) * 1.24 : 0;
        const _stFY = _csgSteam > 0 ? (_w.steamOffY || 0) * 1.24 : 0;
        const fx = ((_w.offsetX * 1.15 + _stFX) % 256 + 256) % 256;
        const fy = ((_w.offsetY * 1.15 + _stFY) % 256 + 256) % 256;
        const windFoamBoost = Math.max(-0.10, Math.min(0.22, (_w.knots - 20) * 0.022));
        ctx.save();
        ctx.translate(fx, fy);
        ctx.globalAlpha = Math.min(0.80, 0.48 + windFoamBoost + 0.10 * Math.sin(state.time * 1.4));
        ctx.fillStyle = FXCache._foamPat;
        ctx.fillRect(vx0 - fx, vy0 - fy, vw, vh);
        ctx.restore();
      }

      if (state.isNightOps && !p.superActive) {
        const vwN = W + 320, vhN = H + 320;
        const vxN = state.camX - vwN * 0.5, vyN = state.camY - vhN * 0.5;
        ctx.fillStyle = 'rgba(1, 3, 14, 0.91)';
        ctx.fillRect(vxN, vyN, vwN, vhN);
        const moonSpr = getMoonSheenSprite();
        if (moonSpr) {
          const moonR = Math.max(W, H) * 0.64;
          const moonWX = state.camX + Math.sin(state.time * 0.28) * 48;
          const moonWY = state.camY - H * 0.14;
          ctx.drawImage(moonSpr, moonWX - moonR, moonWY - moonR, moonR * 2, moonR * 2);
        }
      } else {
        const sunSpr = getSunSheenSprite();
        if (sunSpr) {
          const sunR = Math.max(W, H) * 0.66;
          const sunWX = state.camX + Math.sin(state.time * 0.14) * 34;
          const sunWY = state.camY - H * 0.18;
          ctx.drawImage(sunSpr, sunWX - sunR, sunWY - sunR, sunR * 2, sunR * 2);
        }
      }

      drawOceanSwellsAndCaustics(ctx, {
        startX,
        endX,
        startY,
        endY,
        tile,
        time: state.time,
        isNight: state.isNightOps,
        theme: _curMapTh,
        glintColor: state.isNightOps ? 'rgba(125, 211, 252, 0.34)' : _pal.glint
      });
      drawPacificCloudShadows(ctx, {
        camX: state.camX,
        camY: state.camY,
        viewW,
        viewH,
        time: state.time,
        isNight: state.isNightOps,
        playerPlane: p.plane,
        theme: _curMapTh
      });
    }

    // Nautical Threat Rings (only show unlocked corridors!) + Glowing AWACS ROE Boundary Ring
    const _dfOcean = getDevFlags();
    const _roeVis = (state && state.storyMode && state.storyMode.active)
      ? { maxPx: Infinity, maxZone: -1 }
      : ((_dfOcean && _dfOcean.noRoeWall) ? { maxPx: Infinity, maxZone: 4 } : getClearedAirspaceInfo());
    const _camDist = Math.hypot(state.camX, state.camY);
    const _viewDiag = Math.hypot(W, H) * 0.6 + 60;
    const _ringRads = [SAFE_ZONE_PX, 2240, 5040, 10640];
    const _ringCols = ['rgba(74,222,128,0.16)', 'rgba(56,189,248,0.15)', 'rgba(250,204,21,0.16)', 'rgba(244,63,94,0.2)'];
    if (curMap.usesRingZones !== false) {
      ctx.setLineDash([14, 14]); ctx.lineWidth = 2;
      for (let idx = 0; idx < 4; idx++) {
        if (idx > _roeVis.maxZone) continue; // Keep future locked zones hidden!
        const rad = _ringRads[idx];
        if (Math.abs(_camDist - rad) > _viewDiag) continue;
        ctx.strokeStyle = _ringCols[idx];
        ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    if (curMap.theme === 'hormuz') {
      const isNightH = !!(state && state.isNightOps && !p.superActive);
      const cor = getActiveCorridor();
      const landThemeH = (threat && threat.landTheme) ? threat.landTheme : 'hormuz';
      const hormuzLandPat = FXCache.getLandPattern(ctx, landThemeH, isNightH);
      if (cor) {
        drawCorridorWorld(ctx, cor, state.camX, state.camY, W, H, hormuzLandPat, state.time, {
          isNight: isNightH,
          playerPlane: p.plane,
          nearWall: !!state._corridorNearWall,
          speedMult: (threat && threat.speedMult) || 1.0,
          inBreakoutBasin: !!(state && state._hormuzBreakoutUnlocked),
          trenchBonusActive: !!(state.hormuzTactics && state.hormuzTactics.trenchBonusActive),
          tactics: state.hormuzTactics || null,
          playerX: p.x,
          playerY: p.y,
          activeHoldY: computeHormuzActiveBossHoldY(cor, state.enemies),
          oilRigImg: SPRITES.hormuzOilRig,
          radarImg: SPRITES.hormuzRadar,
          deferOverhead: true
        });
      } else {
        drawHormuzWorld(ctx, state.camX, state.camY, W, H, hormuzLandPat, state.time, isNightH);
      }
    }

    if (curMap.theme === 'coronado') {
      RealWorldGeo.drawSanDiegoWorld(state.camX, state.camY, p, state.time);
    } else if (curMap.baseType === 'airbase') {
      const th = curMap.theme;
      const isNight = !!(state && state.isNightOps && !p.superActive);
      const dayColors = {
        miramar:   { bg: '#5b4037', patch: 'rgba(146, 94, 68, 0.36)', accent: 'rgba(110, 76, 114, 0.22)', tower: '#f5b971' },
        pax:       { bg: '#264440', patch: 'rgba(46, 112, 102, 0.34)', accent: 'rgba(128, 158, 92, 0.22)', tower: '#a8d5a2' },
        chinalake: { bg: '#573c46', patch: 'rgba(136, 86, 104, 0.34)', accent: 'rgba(92, 134, 152, 0.22)', tower: '#e5a4b8' },
        area51:    { bg: '#2b2b36', patch: 'rgba(74, 72, 94, 0.36)', accent: 'rgba(84, 136, 108, 0.20)', tower: '#86efac' }
      };
      const nightColors = {
        miramar:   { bg: '#100d18', patch: 'rgba(30, 27, 46, 0.55)', accent: 'rgba(24, 34, 54, 0.48)', tower: '#fde047' },
        pax:       { bg: '#09161b', patch: 'rgba(12, 34, 42, 0.55)', accent: 'rgba(14, 42, 36, 0.45)', tower: '#4ade80' },
        chinalake: { bg: '#110d17', patch: 'rgba(34, 24, 38, 0.55)', accent: 'rgba(22, 32, 48, 0.45)', tower: '#f97316' },
        area51:    { bg: '#060a10', patch: 'rgba(14, 24, 32, 0.62)', accent: 'rgba(10, 42, 34, 0.42)', tower: '#4ade80' }
      };
      const landColors = (isNight ? nightColors[th] : dayColors[th]) || { bg: '#475741', patch: 'rgba(100,100,80,0.3)', accent: 'rgba(40,80,50,0.3)', tower: '#fde047' };

      ctx.save();
      const landPat = FXCache.getLandPattern(ctx, th, isNight);
      if (th === 'pax') {
        // LEVEL 4: NAS PATUXENT RIVER — Seamless fBm Chesapeake Peninsula + 3-Band Surf/Sand Shoreline + Test Piers!
        ctx.beginPath();
        ctx.moveTo(-3200, -2400); ctx.lineTo(180, -1450); ctx.lineTo(310, -220);
        ctx.lineTo(260, 240); ctx.lineTo(-140, 1020); ctx.lineTo(-760, 2600);
        ctx.lineTo(-3200, 2600); ctx.closePath();
        ctx.lineJoin = 'round';
        ctx.strokeStyle = isNight ? 'rgba(56, 189, 248, 0.14)' : 'rgba(14, 165, 233, 0.28)';
        ctx.lineWidth = 34; ctx.stroke();
        ctx.strokeStyle = isNight ? 'rgba(186, 230, 253, 0.20)' : 'rgba(224, 242, 254, 0.42)';
        ctx.lineWidth = 21; ctx.stroke();
        ctx.strokeStyle = isNight ? 'rgba(71, 85, 105, 0.52)' : '#e2c286';
        ctx.lineWidth = 13; ctx.stroke();
        ctx.fillStyle = landPat || landColors.bg;
        ctx.fill();

        // Naval Test Piers + moored telemetry craft + Chesapeake lighted channel buoys
        ctx.fillStyle = isNight ? '#334155' : '#475569';
        ctx.fillRect(225, -45, 84, 18); ctx.fillRect(225, 22, 72, 14);
        ctx.fillStyle = isNight ? '#64748b' : '#cbd5e1';
        ctx.fillRect(262, -55, 24, 8); ctx.fillRect(256, 38, 22, 7);
        if (isNight) {
          ctx.fillStyle = '#fde047';
          ctx.beginPath(); ctx.arc(306, -36, 3, 0, Math.PI * 2); ctx.arc(294, 29, 3, 0, Math.PI * 2); ctx.fill();
        }
        for (let b = 0; b < 6; b++) {
          const bx = 420 + b * 115, by = -260 + b * 140;
          const blink = Math.sin(state.time * 4.5 + b * 1.3) > -0.2;
          ctx.fillStyle = b % 2 === 0 ? (blink ? '#ef4444' : '#7f1d1d') : (blink ? '#4ade80' : '#14532d');
          ctx.beginPath(); ctx.arc(bx, by, isNight ? 5.2 : 4.5, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Seamless pre-baked fBm topographic biome tile (1 GPU blit — zero flat fill or blocky ellipses!)
        ctx.fillStyle = landPat || landColors.bg;
        ctx.fillRect(state.camX - W, state.camY - H, W * 2, H * 2);
      }

      // Sparse Theater-Specific Tactical Range Markings (Bombing Bullseyes, Alien Anomalies, Miramar Blocks)
      const gTile = 340;
      const gx0 = Math.floor((state.camX - W * 0.7) / gTile) * gTile;
      const gy0 = Math.floor((state.camY - H * 0.7) / gTile) * gTile;
      for (let gy = gy0; gy < state.camY + H * 0.7 + gTile; gy += gTile) {
        for (let gx = gx0; gx < state.camX + W * 0.7 + gTile; gx += gTile) {
          const h = Math.sin(gx * 0.017 + gy * 0.031) * 43758.5453;
          const frac = h - Math.floor(h);
          if (th === 'miramar' && frac > 0.68) {
            ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.62)' : 'rgba(30, 41, 59, 0.26)';
            ctx.fillRect(gx + 55, gy + 60, 74, 42);
            ctx.fillStyle = isNight ? 'rgba(251, 191, 36, 0.68)' : 'rgba(253, 224, 71, 0.24)';
            ctx.fillRect(gx + 65, gy + 70, 10, 6); ctx.fillRect(gx + 92, gy + 82, 10, 6);
            if (isNight) {
              ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
              ctx.fillRect(gx + 108, gy + 68, 6, 4);
            }
          } else if (th === 'chinalake' && frac > 0.68) {
            ctx.strokeStyle = isNight ? 'rgba(251, 146, 60, 0.36)' : 'rgba(254, 240, 138, 0.38)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(gx + 140, gy + 140, 46, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(gx + 140, gy + 140, 20, 0, Math.PI * 2); ctx.stroke();
            ctx.fillStyle = isNight ? 'rgba(239, 68, 68, 0.78)' : 'rgba(251, 146, 60, 0.58)';
            ctx.beginPath(); ctx.arc(gx + 140, gy + 140, 4.2, 0, Math.PI * 2); ctx.fill();
          } else if (th === 'area51' && frac > 0.72) {
            const aPulse = isNight ? (0.35 + Math.sin(state.time * 3 + gx * 0.01) * 0.22) : 0.28;
            ctx.strokeStyle = `rgba(74, 222, 128, ${aPulse.toFixed(2)})`; ctx.lineWidth = 1.7;
            ctx.beginPath(); ctx.arc(gx + 140, gy + 140, 38, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(gx + 140, gy + 140, 18, 0, Math.PI * 2); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(gx + 95, gy + 140); ctx.lineTo(gx + 185, gy + 140); ctx.stroke();
          }
        }
      }

      // THEATER-SPECIFIC ICONIC LANDMARKS & FUN DETAILS!
      if (th === 'miramar') {
        // I-15 Freeway west of NAS Miramar with live moving California traffic headlights & taillights!
        ctx.strokeStyle = isNight ? '#1e293b' : '#334155'; ctx.lineWidth = 20;
        ctx.beginPath(); ctx.moveTo(-340, state.camY - H); ctx.lineTo(-340, state.camY + H); ctx.stroke();
        ctx.strokeStyle = isNight ? 'rgba(251, 191, 36, 0.55)' : 'rgba(253, 224, 71, 0.5)'; ctx.lineWidth = 2; ctx.setLineDash([12, 12]);
        ctx.beginPath(); ctx.moveTo(-340, state.camY - H); ctx.lineTo(-340, state.camY + H); ctx.stroke();
        ctx.setLineDash([]);
        const carSpan = H * 1.6;
        for (let ci = 0; ci < 9; ci++) {
          const cyN = state.camY - carSpan * 0.5 + (((ci * 185 - state.time * 130) % carSpan) + carSpan) % carSpan;
          const cyS = state.camY - carSpan * 0.5 + (((ci * 210 + state.time * 115) % carSpan) + carSpan) % carSpan;
          ctx.fillStyle = isNight ? '#fef08a' : '#f8fafc'; ctx.fillRect(-336, cyN - 5, 4, 8);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-336, cyN + 3, 4, 2.5);
          ctx.fillStyle = isNight ? '#fef08a' : '#e2e8f0'; ctx.fillRect(-346, cyS + 3, 4, 8);
          ctx.fillStyle = '#ef4444'; ctx.fillRect(-346, cyS - 1, 4, 2.5);
        }
        // Iconic TOPGUN O'Club & Sandy Beach Volleyball Court beside the Miramar apron!
        ctx.fillStyle = isNight ? '#7c5d36' : '#e7c68c';
        ctx.fillRect(-220, 48, 56, 32);
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 1.4;
        ctx.strokeRect(-218, 50, 52, 28);
        ctx.beginPath(); ctx.moveTo(-192, 50); ctx.lineTo(-192, 78); ctx.stroke();
      } else if (th === 'pax') {
        // Shore-Based TC-7 Steam Catapult & Arresting Gear Test Track + Rotating Telemetry Dish!
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-198, -110, 26, 175);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(-185, -100); ctx.lineTo(-185, 55); ctx.stroke();
        ctx.save(); ctx.translate(155, -88); ctx.rotate(state.time * 1.6);
        ctx.fillStyle = isNight ? 'rgba(56, 189, 248, 0.16)' : 'rgba(56, 189, 248, 0.10)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 140, -0.3, 0.3); ctx.closePath(); ctx.fill();
        ctx.restore();
      } else if (th === 'chinalake') {
        // China Lake Dry Alkali Lakebed + SNORT Supersonic Rocket Sled Track (periodic Mach-5 test streak!)
        ctx.fillStyle = isNight ? 'rgba(71, 85, 105, 0.24)' : 'rgba(235, 214, 180, 0.36)';
        ctx.beginPath(); ctx.ellipse(340, -260, 290, 195, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = isNight ? '#475569' : '#64748b'; ctx.lineWidth = 7;
        ctx.beginPath(); ctx.moveTo(230, -520); ctx.lineTo(230, 520); ctx.stroke();
        ctx.strokeStyle = isNight ? '#f97316' : '#fef08a'; ctx.lineWidth = 1.6; ctx.setLineDash([8, 12]);
        ctx.beginPath(); ctx.moveTo(230, -520); ctx.lineTo(230, 520); ctx.stroke();
        ctx.setLineDash([]);
        const sledPhase = (state.time * 0.24) % 1;
        if (sledPhase < 0.38) {
          const sy = 500 - (sledPhase / 0.38) * 1000;
          ctx.fillStyle = '#f97316';
          ctx.beginPath(); ctx.moveTo(226, sy + 8); ctx.lineTo(234, sy + 8); ctx.lineTo(230, sy + 58); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(227, sy - 6, 6, 16);
        }
      } else if (th === 'area51') {
        // Groom Dry Lake Salt Flat + Rotating Emerald Radar Dome Sweep + Sector S-4 Underground Vaults!
        ctx.fillStyle = isNight ? 'rgba(51, 65, 85, 0.28)' : 'rgba(226, 222, 205, 0.45)';
        ctx.beginPath(); ctx.ellipse(275, -180, 280, 200, -0.25, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a'; ctx.fillRect(148, 36, 48, 42);
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.6; ctx.strokeRect(148, 36, 48, 42);
        ctx.fillStyle = Math.floor(state.time * 5) % 2 === 0 ? '#4ade80' : '#ef4444';
        ctx.beginPath(); ctx.arc(172, 57, 4, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.translate(82, -62); ctx.rotate(state.time * 1.4);
        ctx.fillStyle = isNight ? 'rgba(74, 222, 128, 0.22)' : 'rgba(74, 222, 128, 0.14)';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 210, 0, 0.65); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // MAIN AIRBASE APRON, RUNWAYS, PIANO-KEY THRESHOLDS & NIGHT LIGHTING PACKAGE
      ctx.fillStyle = isNight ? '#1e293b' : '#475569';
      ctx.fillRect(-142, -125, 275, 240);
      if (isNight) {
        const apCol = th === 'area51' ? 'rgba(74, 222, 128, 0.22)' : 'rgba(251, 191, 36, 0.22)';
        const apGrad = ctx.createRadialGradient(-90, 0, 12, -90, 0, 105);
        apGrad.addColorStop(0, apCol);
        apGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = apGrad;
        ctx.fillRect(-160, -130, 210, 260);
      }

      ctx.fillStyle = '#0f172a';
      const rwLen = th === 'area51' ? 400 : 305;
      ctx.fillRect(-26, -rwLen / 2, 52, rwLen);
      if (th === 'miramar' || th === 'chinalake') {
        ctx.fillRect(42, -rwLen / 2 + 25, 44, rwLen - 50);
      } else {
        ctx.save(); ctx.rotate(-0.48); ctx.fillRect(-148, -19, 296, 38); ctx.restore();
      }
      ctx.fillStyle = th === 'area51' ? 'rgba(74, 222, 128, 0.78)' : 'rgba(248, 250, 252, 0.78)';
      for (const ty of [-rwLen / 2 + 8, rwLen / 2 - 19]) {
        for (let px = -20; px <= 16; px += 6) ctx.fillRect(px, ty, 3, 11);
      }
      ctx.strokeStyle = th === 'area51' ? 'rgba(74, 222, 128, 0.85)' : 'rgba(248, 250, 252, 0.82)';
      ctx.lineWidth = 2.2; ctx.setLineDash([12, 10]);
      ctx.beginPath(); ctx.moveTo(0, -rwLen / 2 + 24); ctx.lineTo(0, rwLen / 2 - 24); ctx.stroke();
      ctx.setLineDash([]);

      if (isNight) {
        for (let ry = -rwLen / 2 + 12; ry <= rwLen / 2 - 12; ry += 24) {
          ctx.fillStyle = th === 'area51' ? '#4ade80' : (Math.abs(ry) > rwLen / 2 - 36 ? '#4ade80' : '#fde047');
          ctx.beginPath(); ctx.arc(-26, ry, 2.4, 0, Math.PI * 2); ctx.arc(26, ry, 2.4, 0, Math.PI * 2); ctx.fill();
        }
        const rabIdx = Math.floor(state.time * 9) % 5;
        for (let ri = 0; ri < 5; ri++) {
          const ry = rwLen / 2 + 92 - ri * 18;
          const lit = ri === rabIdx;
          ctx.fillStyle = lit ? '#ffffff' : (th === 'area51' ? 'rgba(74, 222, 128, 0.65)' : 'rgba(74, 222, 128, 0.45)');
          ctx.beginPath(); ctx.arc(0, ry, lit ? 4.4 : 2.2, 0, Math.PI * 2); ctx.fill();
        }
        for (let pi = 0; pi < 4; pi++) {
          ctx.fillStyle = pi < 2 ? '#ef4444' : '#ffffff';
          ctx.beginPath(); ctx.arc(-48 + pi * 5.5, rwLen / 2 - 42, 2.2, 0, Math.PI * 2); ctx.fill();
        }
      }

      ctx.fillStyle = th === 'area51' ? '#0f172a' : (isNight ? '#475569' : '#cbd5e1');
      ctx.fillRect(-126, -80, 58, 36); ctx.fillRect(-126, -24, 58, 36); ctx.fillRect(-126, 32, 58, 36);
      if (th === 'miramar') {
        ctx.font = '800 8px Orbitron, sans-serif'; ctx.fillStyle = isNight ? '#fde047' : '#1e293b'; ctx.textAlign = 'center';
        ctx.fillText('TOPGUN', -97, -59);
      } else if (th === 'area51') {
        ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 1.6;
        ctx.strokeRect(-126, -80, 58, 36); ctx.strokeRect(-126, -24, 58, 36); ctx.strokeRect(-126, 32, 58, 36);
        ctx.font = '800 8px Orbitron, sans-serif'; ctx.fillStyle = '#4ade80'; ctx.textAlign = 'center';
        ctx.fillText('HGR 18', -97, -59);
        ctx.fillStyle = '#4ade80'; ctx.globalAlpha = 0.85;
        ctx.beginPath(); ctx.arc(82, -62, 14, 0, Math.PI * 2); ctx.arc(82, -20, 11, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
      }
      if (th !== 'area51') {
        if (isNight) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.62)';
          ctx.fillRect(-70, -76, 3, 28); ctx.fillRect(-70, -20, 3, 28); ctx.fillRect(-70, 36, 3, 28);
          const bAng = state.time * 2.2;
          ctx.save(); ctx.translate(84, -44); ctx.rotate(bAng);
          ctx.fillStyle = 'rgba(74, 222, 128, 0.24)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(135, -18); ctx.lineTo(135, 18); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(248, 250, 252, 0.18)';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-135, -16); ctx.lineTo(-135, 16); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.fillStyle = isNight ? '#334155' : '#64748b'; ctx.fillRect(72, -56, 24, 24);
        ctx.fillStyle = Math.floor(state.time * 4) % 2 === 0 ? '#ef4444' : landColors.tower;
        ctx.beginPath(); ctx.arc(84, -44, 4.2, 0, Math.PI * 2); ctx.fill();
      }

      if (state.mode === 'playing' && state.trapGrace <= 0) {
        const canTrap = canLandAtBase(p);
        const pulse = 0.55 + Math.sin(state.time * 8) * 0.35;
        if (canTrap && !state.allBossesCleared) {
          for (let ch = 0; ch < 3; ch++) {
            const cy = rwLen / 2 + 28 + ch * 32;
            const cAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(state.time * 7 - ch * 1.1));
            ctx.strokeStyle = (isNight || th === 'area51') ? `rgba(74, 222, 128, ${cAlpha})` : `rgba(253, 224, 71, ${cAlpha})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-22 - ch * 4, cy + 12); ctx.lineTo(0, cy); ctx.lineTo(22 + ch * 4, cy + 12);
            ctx.stroke();
          }
        }
        ctx.strokeStyle = canTrap ? `rgba(74, 222, 128, ${pulse})` : `rgba(251, 191, 36, ${pulse})`;
        ctx.lineWidth = 2.8; ctx.setLineDash([7, 5]);
        ctx.strokeRect(-42, -92, 84, 184); ctx.setLineDash([]);
        if (state.trapProgress > 0) {
          ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + state.trapProgress * Math.PI * 2); ctx.stroke();
        }
        ctx.font = '800 10px Orbitron, sans-serif'; ctx.textAlign = 'center';
        const msg = state.trapProgress > 0
          ? `TOUCHDOWN ${curMap.baseCall}... ${Math.round(state.trapProgress * 100)}%`
          : (canTrap ? `★ LAND AT ${curMap.baseCall} TO BANK` : '▼ SWAP TO HARD DECK TO LAND');
        fillOutlinedText(msg, 0, -rwLen / 2 - 14, canTrap ? '#4ade80' : '#fde047', '#000000', 3.4);
      }
      ctx.restore();
    } else {
      // ============================================================
      // CARRIER THEATERS: USS ENTERPRISE (CVN-65) & REALISTIC CSG SCREEN
      // 3-Pass Water-Wake Interaction: (1) Ship Wakes -> (2) Live Ocean Whitecaps & Swell Shimmer over Wakes -> (3) Ship Hulls!
      // ============================================================
      const _fleetTurn = state.wind ? (state.wind.angle - Math.PI * 0.5) : 0;

      // PASS 1 & 2: Legacy Canvas 2D Ship Wakes + Whitecap Veil (only when WebGL2 GPU wakes are unavailable)
      if (!usedWebGLSea) {
        for (let ei = 0; ei < escortOffsets.length; ei++) {
          const es = escortOffsets[ei];
          const ep = getEscortPos(es, ei);
          const _wl = es.wakeLen || 1250;
          if (Math.abs(ep.x - state.camX) > W * 0.75 + _wl * 0.40 + 260) continue;
          if (state.camY < ep.y - (H * 0.75 + 280) || state.camY > ep.y + _wl + H * 0.75 + 160) continue;
          ctx.save(); ctx.translate(ep.x, ep.y);
          ctx.rotate(_fleetTurn + ep.yaw);
          const eh = es.lengthPx || Math.round(112 * (es.scale || 1.0));
          drawOrganicShipWake(eh * 0.50, _wl, es.wakeW || 78, false, es.role === 'aegis' ? 0.94 : 0.86, es, ei);
          ctx.restore();
        }
        ctx.save();
        ctx.rotate(_fleetTurn);
        drawOrganicShipWake(610, 5400, 460, true, 1.0);
        ctx.restore();

        if (FXCache._foamPat && FXCache._shimmerPat) {
          const vwI = W + 260, vhI = H + 260;
          const vxI = state.camX - vwI * 0.5, vyI = state.camY - vhI * 0.5;
          const _wI = state.wind || { offsetX: 0, offsetY: 0, knots: 18, steamOffX: 0, steamOffY: 0 };
          const _stX = _wI.steamOffX || 0, _stY = _wI.steamOffY || 0;
          const sxI = ((_wI.offsetX * 0.72 + _stX * 1.12 - state.time * 4) % 256 + 256) % 256;
          const syI = ((_wI.offsetY * 0.72 + _stY * 1.12) % 256 + 256) % 256;
          ctx.save();
          ctx.globalCompositeOperation = 'soft-light';
          ctx.translate(sxI, syI);
          ctx.globalAlpha = 0.34;
          ctx.fillStyle = FXCache._shimmerPat;
          ctx.fillRect(vxI - sxI, vyI - syI, vwI, vhI);
          ctx.restore();

          const fxI = ((_wI.offsetX * 1.15 + _stX * 1.24) % 256 + 256) % 256;
          const fyI = ((_wI.offsetY * 1.15 + _stY * 1.24) % 256 + 256) % 256;
          ctx.save();
          ctx.translate(fxI, fyI);
          ctx.globalAlpha = 0.28 + Math.max(0, (_wI.knots - 18) * 0.012);
          ctx.fillStyle = FXCache._foamPat;
          ctx.fillRect(vxI - fxI, vyI - fyI, vwI, vhI);
          ctx.restore();
        }
      }

      // PASS 3: Draw True-Scale Escort & Carrier hulls with live 2.5D hydrodynamic pitch/roll/heave & roll specular glint!
      for (let ei = 0; ei < escortOffsets.length; ei++) {
        const es = escortOffsets[ei];
        const ep = getEscortPos(es, ei);
        const scE = es.scale || 1.0;
        const eh = es.lengthPx || Math.round(180 * scE);
        const navSc = eh / 180;
        if (Math.abs(ep.x - state.camX) > W * 0.75 + eh + 240 || Math.abs(ep.y - state.camY) > H * 0.75 + eh + 240) continue;
        const esHydro = getEscortHydro(ei);
        ctx.save(); ctx.translate(ep.x, ep.y);
        ctx.rotate(_fleetTurn + ep.yaw);
        if (spriteReady('escort')) {
          const im = (state.isNightOps && spriteReady('escortNight')) ? SPRITES.escortNight : SPRITES.escort;
          const ew = eh * (im.naturalWidth / Math.max(1, im.naturalHeight));
          drawHydroHullSprite(ctx, im, ew, eh, esHydro, state.isNightOps);
        } else {
          ctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
          ctx.beginPath(); ctx.moveTo(0, -32 * navSc); ctx.lineTo(7 * navSc, -8 * navSc); ctx.lineTo(6 * navSc, 30 * navSc); ctx.lineTo(-6 * navSc, 30 * navSc); ctx.lineTo(-7 * navSc, -8 * navSc); ctx.closePath(); ctx.fill();
        }
        if (es.role === 'aegis') {
          const rPulse = 0.28 + Math.sin(state.time * 3.6) * 0.14;
          ctx.strokeStyle = `rgba(56, 189, 248, ${rPulse})`;
          ctx.lineWidth = Math.max(1.4, 1.2 * navSc);
          ctx.beginPath(); ctx.arc(0, -10 * navSc, (14 + Math.sin(state.time * 3.6) * 2.5) * navSc, 0, Math.PI * 2); ctx.stroke();
        }
        if (state.isNightOps) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = 'rgba(244, 63, 94, 0.92)';
          ctx.beginPath(); ctx.arc(-9 * navSc, -8 * navSc, Math.max(2.4, 1.5 * navSc), 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(52, 211, 153, 0.92)';
          ctx.beginPath(); ctx.arc(9 * navSc, -8 * navSc, Math.max(2.4, 1.5 * navSc), 0, Math.PI * 2); ctx.fill();
          if (Math.sin(state.time * 5.2 + ei * 1.7) > 0.2) {
            ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
            ctx.beginPath(); ctx.arc(0, -18 * navSc, Math.max(2.0, 1.3 * navSc), 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        if (es.hull) {
          ctx.font = `800 ${Math.round(Math.max(9, Math.min(13, 8 + navSc * 1.2)))}px Orbitron, sans-serif`;
          ctx.textAlign = 'center';
          ctx.fillStyle = es.role === 'aegis' ? 'rgba(125, 211, 252, 0.88)' : 'rgba(203, 213, 225, 0.72)';
          ctx.fillText(es.hull, 0, eh * 0.5 + 16);
        }
        ctx.restore();
      }

      // Helper: Draw full 1:1 true-scale USS Enterprise CVN-65 (1260 x 446 px) via 4 native HD tiles!
      const _getNightCarrierTile = (tile, idx) => {
        if (!tile || !tile.complete || tile.naturalWidth <= 0) return tile;
        const cached = _nightCarrierTileCache[idx];
        if (cached && cached._src === tile) return cached;
        const c = document.createElement('canvas');
        c.width = tile.naturalWidth;
        c.height = tile.naturalHeight;
        const g = c.getContext('2d');
        g.drawImage(tile, 0, 0);
        // Alpha-locked multiply: grades ONLY opaque hull pixels, keeping ocean alpha 100% untouched!
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = 'rgba(18, 34, 68, 0.54)';
        g.fillRect(0, 0, c.width, c.height);
        c._src = tile;
        _nightCarrierTileCache[idx] = c;
        return c;
      };
      const drawFullSizeCarrierHull = () => {
        const ch = CVN65_WORLD_H;
        const cw = CVN65_WORLD_W;
        const tilesReady = spriteReady('carrierTile0') && spriteReady('carrierTile1')
          && spriteReady('carrierTile2') && spriteReady('carrierTile3');
        if (tilesReady) {
          const tiles = [SPRITES.carrierTile0, SPRITES.carrierTile1, SPRITES.carrierTile2, SPRITES.carrierTile3];
          const totNatH = tiles.reduce((s, t) => s + Math.max(1, t.naturalHeight), 0);
          let curY = -ch * 0.5;
          for (let ti = 0; ti < tiles.length; ti++) {
            const tile = tiles[ti];
            const sliceH = ch * (tile.naturalHeight / totNatH);
            const drawSrc = state.isNightOps ? _getNightCarrierTile(tile, ti) : tile;
            // Tiny 0.6px bleed eliminates hairline subpixel seams at fractional camera zoom
            ctx.drawImage(drawSrc, -cw * 0.5, curY - (ti > 0 ? 0.4 : 0), cw, sliceH + (ti < 3 ? 0.8 : 0));
            curY += sliceH;
          }
        } else if (spriteReady('carrier')) {
          const im = (state.isNightOps && spriteReady('carrierNight')) ? SPRITES.carrierNight : SPRITES.carrier;
          ctx.drawImage(im, -cw / 2, -ch / 2, cw, ch);
        }
      };

      ctx.save();
      ctx.rotate(_fleetTurn);
      if (usedWebGLSea) {
        const cvnTf = computeVesselTransform25D(carrierHydro);
        ctx.transform(
          cvnTf.scaleX * cvnTf.heaveScale,
          cvnTf.skewY * cvnTf.heaveScale,
          0,
          cvnTf.scaleY * cvnTf.heaveScale,
          cvnTf.shiftX,
          cvnTf.shiftY
        );
      }
      drawFullSizeCarrierHull();

      const catVis = Math.abs(state.camX) < W * 0.85 + 780 && Math.abs(state.camY) < H * 0.85 + 780;
      if (catVis) {
        const cs = state.catShot;
        const stState = state.catSteam || { shuttleT: 0, strokeActive: 0, residual: 0 };
        const isStaging = (state.mode === 'catshot' || state.mode === 'preflight') && cs && !cs.fired;
        const catPhase = isStaging
          ? (cs.phase || 'overview')
          : ((state.launchTimer || 0) > 0 ? 'fired' : 'idle');
        const phaseT = isStaging ? (cs.phaseT || 0) : ((state.launchTimer || 0) > 0 ? 1.0 : 0);
        const spoolIntensity = isStaging
          ? (cs.spool || 0)
          : ((state.launchTimer || 0) > 0 ? Math.min(1, state.launchTimer) : 0);

        const _pDistDeck = Math.hypot(p.x, p.y);
        const _playerOnApproach = Boolean(
          state.mode === 'playing' &&
          !p.superActive &&
          (p.plane === 0 || !sessionUnlocks.altitude) &&
          (state.trapGrace || 0) <= 0 &&
          (_pDistDeck < 1250 || (state.trapProgress || 0) > 0)
        );

        // LIVING WORKING FLIGHT DECK (Late-80s High-Tempo Cyclic Ops: Elevators #1/#2, Cat 2 Launches, 3-Wire Traps, MD-3 Tug, Articulated Skittles!)
        const _deckOpsRes = drawLivingCarrierDeck(ctx, {
          sprites: SPRITES,
          time: state.time,
          theme: _frameAirframeLight.theme,
          threatLvl: _frameAirframeLight.threatLvl,
          isNightOps: !!(state && state.isNightOps),
          lightning: _frameAirframeLight.lightning,
          lightningDir: _frameAirframeLight.lightningDir,
          fleetTurn: _fleetTurn,
          catPhase,
          phaseT,
          spoolIntensity,
          playerOnApproach: _playerOnApproach
        }) || null;

        // LIVE WEBGL2 LINEAR VOLUMETRIC CATAPULT STEAM SHADER (Catapult 1 player + Catapult 2 live cyclic launches!)
        const steamRenderer = getSharedCatapultSteamRenderer();
        const spoolSteam = isStaging ? (0.42 + spoolIntensity * 0.88) : 0.28;
        const windK = state.wind ? (state.wind.knots || 18) : 18;
        const windDriftX = 0.16 + Math.sin(state.time * 0.24) * 0.08 + (windK - 18) * 0.005;
        const windDriftY = -0.32 - (windK - 18) * 0.008;
        const steamOptsBase = {
          time: state.time,
          theme: _frameAirframeLight.theme,
          threatLvl: _frameAirframeLight.threatLvl,
          isNightOps: !!(state && state.isNightOps),
          lightning: _frameAirframeLight.lightning,
          windX: windDriftX,
          windY: windDriftY
        };
        // Catapult 1 (Starboard Bow — player active launch rail!)
        steamRenderer.drawTrackSteam(
          ctx,
          CVN65_DECK.cat1.start.x,
          CVN65_DECK.cat1.start.y,
          CVN65_DECK.cat1.end.x,
          CVN65_DECK.cat1.end.y,
          {
            ...steamOptsBase,
            preSteam: spoolSteam,
            shuttleT: stState.shuttleT || 0,
            strokeActive: stState.strokeActive || 0,
            residual: stState.residual || 0
          }
        );
        // Catapult 2 (Port Bow — live cyclic CVW-11 launch strokes + residual track steam!)
        const _c2St = (_deckOpsRes && _deckOpsRes.cat2Steam) || null;
        const _c2Spool = (_deckOpsRes && _deckOpsRes.cat2Spool) || 0;
        steamRenderer.drawTrackSteam(
          ctx,
          CVN65_DECK.cat2.start.x,
          CVN65_DECK.cat2.start.y,
          CVN65_DECK.cat2.end.x,
          CVN65_DECK.cat2.end.y,
          {
            ...steamOptsBase,
            time: state.time + 11.4,
            preSteam: Math.max(isStaging ? 0.34 : 0.18, 0.26 + _c2Spool * 0.72),
            shuttleT: _c2St ? (_c2St.shuttleT || 0) : 0,
            strokeActive: _c2St ? (_c2St.active || 0) : 0,
            residual: _c2St ? (_c2St.residual || 0) : 0
          }
        );
      }

      if (state.isNightOps) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        // Warm amber sodium floodlight spill around the Island Superstructure & Bow Catapults
        const isl = CVN65_DECK.island.center;
        const fl1 = ctx.createRadialGradient(isl.x, isl.y, 16, isl.x, isl.y, 260);
        fl1.addColorStop(0, 'rgba(251, 191, 36, 0.44)');
        fl1.addColorStop(0.5, 'rgba(245, 158, 11, 0.14)');
        fl1.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = fl1;
        ctx.beginPath(); ctx.arc(isl.x, isl.y, 260, 0, Math.PI * 2); ctx.fill();

        const flBow = ctx.createRadialGradient(18, -320, 14, 18, -320, 220);
        flBow.addColorStop(0, 'rgba(251, 191, 36, 0.26)');
        flBow.addColorStop(0.55, 'rgba(186, 224, 255, 0.08)');
        flBow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = flBow;
        ctx.beginPath(); ctx.arc(18, -320, 220, 0, Math.PI * 2); ctx.fill();

        // Animated pulsing green centerline "rabbit" chase strobes along the full-size angled landing deck!
        const stPt = CVN65_DECK.landing.stern;
        const flPt = CVN65_DECK.landing.foulLine;
        const chasePhase = (state.time * 9.5) % 14;
        for (let ci = 0; ci < 14; ci++) {
          const t = ci / 13.0;
          const mx = stPt.x + (flPt.x - stPt.x) * t;
          const my = stPt.y + (flPt.y - stPt.y) * t;
          const distC = Math.abs(((ci - chasePhase) + 14) % 14);
          if (distC < 1.45) {
            ctx.fillStyle = 'rgba(110, 255, 185, 0.96)';
            ctx.beginPath(); ctx.arc(mx, my, 5.2, 0, Math.PI * 2); ctx.fill();
          }
        }
        // Pulsing Port FLOLS Meatball Optical Landing System halo
        const flols = CVN65_DECK.landing.flols;
        const mbGlow = 0.60 + Math.sin(state.time * 8.5) * 0.35;
        const mbR = ctx.createRadialGradient(flols.x, flols.y, 2, flols.x, flols.y, 28);
        mbR.addColorStop(0, `rgba(253, 224, 71, ${mbGlow.toFixed(2)})`);
        mbR.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = mbR;
        ctx.beginPath(); ctx.arc(flols.x, flols.y, 28, 0, Math.PI * 2); ctx.fill();

        // Blinking Red Island Masthead Strobe
        const mast = CVN65_DECK.island.masthead;
        if (Math.sin(state.time * 4.5) > 0.1) {
          ctx.fillStyle = 'rgba(255, 65, 90, 0.96)';
          ctx.beginPath(); ctx.arc(mast.x, mast.y, 6.0, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      if (state.mode === 'playing' && state.trapGrace <= 0) {
        const canTrap = canLandAtBase(p);
        const pulse = 0.55 + Math.sin(state.time * 8) * 0.35;
        const stPt = CVN65_DECK.landing.stern;
        const flPt = CVN65_DECK.landing.foulLine;
        const w3 = CVN65_DECK.landing.wire3;
        // Angled landing deck recovery corridor outline
        ctx.save();
        ctx.translate((stPt.x + flPt.x) * 0.5, (stPt.y + flPt.y) * 0.5);
        ctx.rotate(CVN65_DECK.landing.angle + Math.PI * 0.5);
        const corrLen = Math.hypot(flPt.x - stPt.x, flPt.y - stPt.y);
        ctx.strokeStyle = canTrap ? `rgba(74, 222, 128, ${(pulse * 0.78).toFixed(2)})` : `rgba(251, 191, 36, ${(pulse * 0.72).toFixed(2)})`;
        ctx.lineWidth = 3.0; ctx.setLineDash([12, 8]);
        ctx.strokeRect(-72, -corrLen * 0.5, 144, corrLen);
        ctx.setLineDash([]);
        ctx.restore();

        if (canTrap && !state.allBossesCleared && distNM <= 4.8) {
          const _gLock = state.ballState ? (state.ballState.grooveLock || 0) : 0;
          ctx.save();
          ctx.translate(stPt.x, stPt.y);
          ctx.rotate(CVN65_DECK.landing.angle + Math.PI * 0.5);
          ctx.globalCompositeOperation = 'screen';
          const chevCol = _gLock >= 0.72 ? '253, 224, 71' : '74, 222, 128';
          const phase = (state.time * 3.2) % 1;
          for (let ci = 0; ci < 6; ci++) {
            const cy = 50 + (ci - phase) * 62;
            if (cy < 20) continue;
            const fade = Math.max(0, 1 - (cy - 20) / 360);
            ctx.strokeStyle = `rgba(${chevCol}, ${(fade * (0.30 + _gLock * 0.36)).toFixed(2)})`;
            ctx.lineWidth = 2.8;
            const halfW = 36 + (cy - 20) * 0.14;
            ctx.beginPath();
            ctx.moveTo(-halfW, cy + 16);
            ctx.lineTo(0, cy - 10);
            ctx.lineTo(halfW, cy + 16);
            ctx.stroke();
          }
          ctx.restore();
        }
        if (state.trapProgress > 0) {
          ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 6;
          ctx.beginPath(); ctx.arc(w3.x, w3.y, 92, -Math.PI / 2, -Math.PI / 2 + state.trapProgress * Math.PI * 2); ctx.stroke();
        }
        if (!state.allBossesCleared) {
          ctx.font = '800 11px Orbitron, sans-serif'; ctx.textAlign = 'center';
          if (state._hasActiveBoss) {
            fillOutlinedText('⛔ CARRIER DECK LOCKED DURING BOSS', w3.x, w3.y - 70, '#fca5a5', '#000000', 3.4);
          } else {
            const msg = state.trapProgress > 0
              ? `TRAPPING 3-WIRE... ${Math.round(state.trapProgress * 100)}%`
              : (canTrap ? '⚓ LAND ON ANGLED DECK TO BANK CARGO' : '▼ SWAP TO HARD DECK TO TRAP');
            fillOutlinedText(msg, w3.x, w3.y - 70, canTrap ? '#4ade80' : '#fde047', '#000000', 3.4);
          }
        }
      }
      ctx.restore();

      // Airborne bow-slam V-spray plumes & forecastle green-water wash drifting downwind!
      const windA = state.wind ? state.wind.angle : Math.PI * 0.5;
      const windSpd = state.wind ? (state.wind.knots || 18) * 1.4 : 25;
      stepAndDrawBowSprays(ctx, vesselBowSprays, _flavorFrameDt, Math.cos(windA) * windSpd, Math.sin(windA) * windSpd);
    }

    // GOLDEN TOWER BUZZ FLIGHT TRACE & AFTERBURNER SLAM ZONE (active once all theater bosses are cleared!)
    if (state.mode === 'playing' && state.allBossesCleared) {
      const _hasNextDemoAc = isDemoModeActive(profileStore) && Boolean(grantNextDemoAircraft(profileStore.ownedAircraft, AIRCRAFT).unlockedAircraft);
      if (state.hormuzVictoryCarrier) {
        const vc = state.hormuzVictoryCarrier;
        // Render full-size USS Nimitz (CVN-68) steamed into the Zone 4 Gulf of Oman Breakout Basin!
        ctx.save();
        ctx.translate(vc.x, vc.y);
        const tilesReadyV = spriteReady('carrierTile0') && spriteReady('carrierTile1')
          && spriteReady('carrierTile2') && spriteReady('carrierTile3');
        if (tilesReadyV) {
          const tiles = [SPRITES.carrierTile0, SPRITES.carrierTile1, SPRITES.carrierTile2, SPRITES.carrierTile3];
          const totNatH = tiles.reduce((s, t) => s + Math.max(1, t.naturalHeight), 0);
          let curY = -CVN65_WORLD_H * 0.5;
          for (let ti = 0; ti < tiles.length; ti++) {
            const tile = tiles[ti];
            const sliceH = CVN65_WORLD_H * (tile.naturalHeight / totNatH);
            ctx.drawImage(tile, -CVN65_WORLD_W * 0.5, curY - (ti > 0 ? 0.4 : 0), CVN65_WORLD_W, sliceH + (ti < 3 ? 0.8 : 0));
            curY += sliceH;
          }
        } else if (spriteReady('carrier')) {
          const im = (state.isNightOps && spriteReady('carrierNight')) ? SPRITES.carrierNight : SPRITES.carrier;
          ctx.drawImage(im, -CVN65_WORLD_W / 2, -CVN65_WORLD_H / 2, CVN65_WORLD_W, CVN65_WORLD_H);
        }
        ctx.font = '900 12px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        fillOutlinedText('★ USS NIMITZ CVN-68 • BUZZ TOWER ON BURNER! ★', 0, -CVN65_WORLD_H * 0.5 - 28, '#fde047', '#000000', 3.6);
        drawTowerBuzzWorldGuide(
          ctx,
          { x: p.x - vc.x, y: p.y - vc.y, abActive: p.abActive },
          state.time,
          getActiveGlyphs().abKeycap,
          _hasNextDemoAc
        );
        ctx.restore();
      } else {
        drawTowerBuzzWorldGuide(ctx, p, state.time, getActiveGlyphs().abKeycap, _hasNextDemoAc);
      }
    }

    // SH-3H SEA KING "PLANE GUARD" VERTREP STATION (Launches off deck on Zone 2 unlock!)
    if (!(state.storyMode && state.storyMode.active) && sessionUnlocks.vertrep) {
      const vp = state.vertrepPos || { x: 250, y: -95, t: 1 };
      const vOnCd = (state.vertrepCd || 0) > 0;
      const vCdMax = Math.max(1, state.vertrepCdMax || getVertrepCooldownSec(Boolean(state._hasActiveBoss)));
      const vReadyFrac = vOnCd ? Math.max(0, Math.min(1, 1 - state.vertrepCd / vCdMax)) : 1;
      ctx.save();
      const vx = vp.x, vy = vp.y + Math.sin(state.time * 2.4) * (vp.t >= 0.98 ? 7 : 2);
      ctx.translate(vx, vy);
      if (vp.t >= 0.75) {
        const ringAlpha = Math.min(1, (vp.t - 0.75) / 0.25);
        const vPulse = (0.55 + Math.sin(state.time * 6) * 0.3) * ringAlpha;
        if (vOnCd) {
          ctx.strokeStyle = `rgba(251, 191, 36, ${0.38 * ringAlpha})`;
          ctx.fillStyle = `rgba(15, 23, 42, ${0.14 * ringAlpha})`;
          ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]);
          // Live recharge progress arc
          ctx.strokeStyle = `rgba(52, 211, 153, ${0.85 * ringAlpha})`;
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.arc(0, 0, 86, -Math.PI / 2, -Math.PI / 2 + vReadyFrac * Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.strokeStyle = `rgba(52, 211, 153, ${vPulse})`;
          ctx.fillStyle = `rgba(16, 185, 129, ${0.08 * ringAlpha})`;
          ctx.lineWidth = 2.2; ctx.setLineDash([7, 5]);
          ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      if (spriteReady('seaking')) {
        const sc = 0.85 + Math.sin(Math.min(1, vp.t) * Math.PI) * 0.22 + (vp.t >= 1 ? 0.15 : 0);
        const _skIm = SPRITES.seaking;
        const skH = 74 * sc;
        const skW = skH * (_skIm.naturalWidth / Math.max(1, _skIm.naturalHeight));
        drawBankedAircraftSprite(ctx, _skIm, skW, skH, 0, {
          spriteKey: 'seaking',
          heading: 0,
          time: state.time,
          theme: _frameAirframeLight.theme,
          threatLvl: _frameAirframeLight.threatLvl,
          isNightOps: !!(state && state.isNightOps),
          abOn: false,
          lightning: _frameAirframeLight.lightning,
          lightningDir: _frameAirframeLight.lightningDir
        });
      }
      ctx.font = '800 9px Orbitron, sans-serif'; ctx.textAlign = 'center';
      const vertrepLbl = vp.t < 0.95
        ? '⚓ PLANE GUARD 61 LAUNCHING!'
        : (vOnCd ? `⏳ VERTREP REARMING ${Math.ceil(state.vertrepCd)}s` : (state._hasActiveBoss ? '⚓ VERTREP OPEN (RESUPPLY/BANK)' : '⚓ VERTREP FLYOVER BANK'));
      fillOutlinedText(vertrepLbl, 0, -52, vOnCd ? '#fde047' : '#6ee7b7', '#000000', 3);
      ctx.restore();
    }

    // KC-130F HERCULES "SKYHOOK" AIRBORNE EXTRACTION AIRCRAFT
    if (state.skyhook) {
      const sk = state.skyhook;
      ctx.save();
      ctx.translate(sk.x, sk.y);
      ctx.rotate(sk.angle + Math.PI / 2);
      if (!sk.extracted) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
        ctx.beginPath(); ctx.moveTo(0, 32); ctx.lineTo(0, 95); ctx.stroke(); ctx.setLineDash([]);
        const skPulse = 0.6 + Math.sin(state.time * 9) * 0.35;
        ctx.strokeStyle = `rgba(250, 204, 21, ${skPulse})`;
        ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 95, 76, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // 16-bit Pixel-Art U.S. Navy KC-130F Hercules "SKYKING 01"
      if (spriteReady('skyking')) {
        const im = (state.isNightOps && spriteReady('skykingNight')) ? SPRITES.skykingNight : SPRITES.skyking;
        const sh = 112;
        const sw = sh * (im.naturalWidth / Math.max(1, im.naturalHeight));
        ctx.drawImage(im, -sw / 2, -sh / 2, sw, sh);
      } else {
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(-54, -4, 108, 10);
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.ellipse(0, 2, 11, 42, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (!sk.extracted) {
        const rx = sk.x - Math.cos(sk.angle) * 95;
        const ry = sk.y - Math.sin(sk.angle) * 95;
        ctx.save(); ctx.font = '800 10px Orbitron, sans-serif'; ctx.textAlign = 'center';
        fillOutlinedText('✈ FLY THROUGH SKYHOOK TO BANK!', rx, ry - 86, '#fde047', '#000000', 3.2);
        ctx.restore();
      }
    }

    // ★ PASS 2: UNMARKED OCEAN DISCOVERIES (World Space)
    if (state.discoveries && state.discoveries.length) {
      for (const d of state.discoveries) {
        if (Math.abs(d.x - state.camX) > W * 0.75 + d.r + 120 || Math.abs(d.y - state.camY) > H * 0.75 + d.r + 120) continue;
        ctx.save();
        ctx.translate(d.x, d.y);

        if (d.kind === 'raft') {
          // Bobbing orange-yellow CSAR life raft + smoke/strobe distress flare
          const bob = Math.sin(state.time * 3.8 + d.phase) * 2.5;
          ctx.translate(0, bob);
          // Gentle water ripples
          const rip = (state.time * 1.4 + d.phase) % 1;
          ctx.strokeStyle = `rgba(186, 230, 253, ${(0.45 * (1 - rip)).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, 0, 14 + rip * 26, 0, Math.PI * 2); ctx.stroke();
          // Raft hull
          ctx.fillStyle = '#f97316';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, 12, 8, 0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#1e293b';
          ctx.beginPath(); ctx.ellipse(0, 0, 7, 4.5, 0.25, 0, Math.PI * 2); ctx.fill();
          // Distress flare (orange smoke by day, bright crimson-white strobe at night!)
          const flPulse = 0.65 + Math.sin(state.time * 12) * 0.35;
          ctx.fillStyle = state.isNightOps ? `rgba(255, 70, 95, ${flPulse})` : `rgba(251, 146, 60, ${flPulse})`;
          ctx.beginPath(); ctx.arc(6, -4, state.isNightOps ? 6.5 : 4.2, 0, Math.PI * 2); ctx.fill();
          if (d.progress > 0 && !d.rescued) {
            ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(0, 0, 32, -Math.PI/2, -Math.PI/2 + d.progress * Math.PI * 2); ctx.stroke();
          }
          if (d.rescued && spriteReady('seaking')) {
            const scH = 0.9 + Math.sin(state.time * 6) * 0.08;
            const _csarSkIm = SPRITES.seaking;
            const skH = 82 * scH;
            const skW = skH * (_csarSkIm.naturalWidth / Math.max(1, _csarSkIm.naturalHeight));
            drawBankedAircraftSprite(ctx, _csarSkIm, skW, skH, 0, {
              spriteKey: 'seaking',
              heading: 0,
              time: state.time,
              theme: _frameAirframeLight.theme,
              threatLvl: _frameAirframeLight.threatLvl,
              isNightOps: !!(state && state.isNightOps),
              abOn: false,
              lightning: _frameAirframeLight.lightning,
              lightningDir: _frameAirframeLight.lightningDir
            });
          }
          ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
          fillOutlinedText(d.rescued ? 'CSAR HOISTING!' : 'CSAR RAFT — ORBIT TO RESCUE', 0, -24, '#fde047', '#000000', 2.8);

        } else if (d.kind === 'trawler') {
          // Unmarked Soviet AGI Intelligence Spy Trawler (16-bit Day & Night Pixel-Art Sprites!)
          const tAng = Math.atan2(d.vy || 0.01, d.vx || 1) + Math.PI * 0.5;
          ctx.rotate(tAng);
          // Subtle tapered stern wake
          ctx.fillStyle = state.isNightOps ? 'rgba(125, 211, 252, 0.24)' : 'rgba(224, 242, 254, 0.30)';
          ctx.beginPath(); ctx.moveTo(-10, 46); ctx.lineTo(10, 46); ctx.lineTo(24, 148); ctx.lineTo(-24, 148); ctx.closePath(); ctx.fill();
          const trIm = (state.isNightOps && spriteReady('trawlerNight')) ? SPRITES.trawlerNight : (spriteReady('trawler') ? SPRITES.trawler : null);
          if (trIm) {
            const th = 128;
            const tw = th * (trIm.naturalWidth / Math.max(1, trIm.naturalHeight));
            ctx.drawImage(trIm, -tw * 0.5, -th * 0.5, tw, th);
            if (d.hitFlash > 0) {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
              ctx.beginPath(); ctx.ellipse(0, 0, tw * 0.52, th * 0.48, 0, 0, Math.PI * 2); ctx.fill();
            }
          } else {
            ctx.fillStyle = d.hitFlash > 0 ? '#ffffff' : '#334155';
            ctx.fillRect(-12, -34, 24, 68);
          }
          ctx.restore();
          ctx.save(); ctx.translate(d.x, d.y);
          if (d.hp < d.maxHp) {
            ctx.fillStyle = 'rgba(2,6,23,0.88)'; ctx.fillRect(-26, -56, 52, 5.5);
            ctx.fillStyle = '#f59e0b'; ctx.fillRect(-26, -56, 52 * Math.max(0, d.hp / d.maxHp), 5.5);
          }
          ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
          fillOutlinedText('SOVIET AGI TRAWLER • +2 INTEL', 0, -64, '#fca5a5', '#000000', 2.8);

        } else if (d.kind === 'squall') {
          // Passing Ocean Squall (dark swirling rain cell + diagonal rain streaks + occasional lightning flash)
          const sqGrad = ctx.createRadialGradient(0, 0, 20, 0, 0, d.r);
          sqGrad.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
          sqGrad.addColorStop(0.65, 'rgba(30, 41, 59, 0.44)');
          sqGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
          ctx.fillStyle = sqGrad;
          ctx.beginPath(); ctx.arc(0, 0, d.r, 0, Math.PI * 2); ctx.fill();
          // Diagonal wind-driven rain streaks
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.34)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          for (let ri = 0; ri < 26; ri++) {
            const ang = (ri * 2.399) + d.phase;
            const rad = ((ri * 37 + state.time * 180) % (d.r * 0.92));
            const rx = Math.cos(ang) * rad, ry = Math.sin(ang) * rad;
            ctx.moveTo(rx, ry); ctx.lineTo(rx - 10, ry + 16);
          }
          ctx.stroke();
          // Rare crisp lightning flicker
          if (Math.sin(state.time * 7.3 + d.phase) > 0.975) {
            ctx.fillStyle = 'rgba(224, 242, 254, 0.26)';
            ctx.beginPath(); ctx.arc(0, 0, d.r * 0.65, 0, Math.PI * 2); ctx.fill();
          }

        } else if (d.kind === 'mystery') {
          // One-time-per-pilot "?" Mystery Radar Contact (shimmering emerald/cyan sonar anomaly!)
          const mPulse = 0.55 + Math.sin(state.time * 6 + d.phase) * 0.35;
          const ringR = 26 + ((state.time * 38) % 44);
          ctx.strokeStyle = `rgba(52, 211, 153, ${(0.75 * (1 - (ringR - 26) / 44)).toFixed(2)})`;
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(0, 0, ringR, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = `rgba(16, 185, 129, ${(0.20 * mPulse).toFixed(2)})`;
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          if (d.progress > 0) {
            ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.arc(0, 0, 30, -Math.PI/2, -Math.PI/2 + d.progress * Math.PI * 2); ctx.stroke();
          }
          ctx.font = '900 18px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          fillOutlinedText('?', 0, 1, '#a7f3d0', '#022c22', 3.5);
          ctx.font = '800 8px Orbitron, sans-serif';
          fillOutlinedText('UNKNOWN CONTACT — FLY OVER TO SCAN', 0, -34, '#6ee7b7', '#000000', 2.8);
        }
        ctx.restore();
      }
    }

    // ★ PASS 2: TEXACO 11 (KA-6D INTRUDER AERIAL REFUELING TANKER + BLUE DROGUE BASKET)
    if (state.texaco) {
      const tx = state.texaco;
      ctx.save();
      ctx.translate(tx.x, tx.y);
      ctx.rotate(tx.angle + Math.PI * 0.5);
      if (!tx.completed) {
        // Trailing refueling hose & glowing blue drogue basket
        ctx.strokeStyle = tx.plugged ? '#7dd3fc' : 'rgba(56, 189, 248, 0.85)';
        ctx.lineWidth = tx.plugged ? 3.2 : 2.2;
        ctx.setLineDash(tx.plugged ? [] : [5, 4]);
        ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(0, 86); ctx.stroke();
        ctx.setLineDash([]);
        const bPulse = 0.62 + Math.sin(state.time * 8) * 0.32;
        ctx.strokeStyle = tx.plugged ? '#fde047' : `rgba(56, 189, 248, ${bPulse.toFixed(2)})`;
        ctx.fillStyle = tx.plugged ? 'rgba(56, 189, 248, 0.30)' : 'rgba(14, 165, 233, 0.16)';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(0, 86, 48, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // Drogue cone
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.moveTo(-6, 82); ctx.lineTo(6, 82); ctx.lineTo(0, 92); ctx.closePath(); ctx.fill();
      }
      if (spriteReady('a6')) {
        const im = (state.isNightOps && spriteReady('a6Night')) ? SPRITES.a6Night : SPRITES.a6;
        const sh = 74;
        const sw = sh * (im.naturalWidth / Math.max(1, im.naturalHeight));
        ctx.drawImage(im, -sw / 2, -sh / 2, sw, sh);
      } else {
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(-34, -4, 68, 8);
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(0, 0, 9, 28, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (state.isNightOps) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = 'rgba(244, 63, 94, 0.95)'; ctx.beginPath(); ctx.arc(-28, 4, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(52, 211, 153, 0.95)'; ctx.beginPath(); ctx.arc(28, 4, 2.4, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      if (!tx.completed) {
        const bx = tx.x - Math.cos(tx.angle) * 86;
        const by = tx.y - Math.sin(tx.angle) * 86;
        ctx.save(); ctx.font = '800 9px Orbitron, sans-serif'; ctx.textAlign = 'center';
        fillOutlinedText(tx.plugged ? 'PLUGGED IN — TAKING JP-5!' : 'TEXACO 11 — SIT IN BLUE BASKET', bx, by - 58, tx.plugged ? '#fde047' : '#7dd3fc', '#000000', 3.0);
        ctx.restore();
      }
    }

    ctx.restore(); // Exit World Space
  }

  function renderCombatPlaneWorld(planeIdx) {
    const state = getState();
    const altCam = getAltCam();
    const { W, H } = getViewport();
    const p = state.player;
    const scale = PLANE_CFG[planeIdx].scale;
    const angelsVis = planeIdx === 1 ? computeAngelsLayerVisibility(altCam.camAlt, p.superActive) : 1.0;
    if (planeIdx === 1 && !p.superActive && angelsVis <= 0.005) {
      if (state.mode !== 'csar' && Math.round(p.visualPlane) === planeIdx) drawPlayerFormationWorld();
      return;
    }
    let alpha = 1.0;
    if (p.superActive) alpha = 0.78;
    else if (planeIdx < p.plane) alpha = 0.30;
    else if (planeIdx > p.plane) alpha = 0.22 * angelsVis;
    if (planeIdx === 1 && !p.superActive) alpha *= angelsVis;

    const cullX = W * 0.62 + 90;
    const cullY = H * 0.62 + 90;
    const camX = state.camX, camY = state.camY;

    const _pAlpha = (planeIdx === 1 && !p.superActive)
      ? Math.min(1, alpha + 0.38 * angelsVis)
      : Math.min(1, alpha + 0.38);
    const _intelBlink = Math.floor(state.time * 8) % 2 === 0 ? FXCache.pickupIntelA : FXCache.pickupIntelB;
    const _bobT = state.time * 5;
    ctx.save();
    ctx.globalAlpha = _pAlpha;
    for (let i = 0, n = state.pickups.length; i < n; i++) {
      const g = state.pickups[i];
      if (g.plane !== planeIdx || Math.abs(g.x - camX) > cullX || Math.abs(g.y - camY) > cullY) continue;
      const gy = g.y + Math.sin(_bobT + g.x) * 2;
      if (g.kind === 'boss_relic') {
        const rel = BOSS_RELICS[g.relicId] || { color: '#fbbf24', glow: '#f43f5e', short: 'BOSS RELIC' };
        const pulse = 0.5 + 0.5 * Math.sin(state.time * 7);
        const strobe = Math.floor(state.time * 6) % 2 === 0;
        ctx.save();
        ctx.translate(g.x, gy);

        // Outer radial acquisition aura + pulsing radar ring (pre-baked glow sprite)
        const auraR = 34 + pulse * 8;
        ctx.globalAlpha = 0.36 * alpha;
        ctx.drawImage(FXCache.getGlowSprite(rel.color), -auraR, -auraR, auraR * 2, auraR * 2);

        ctx.strokeStyle = rel.color;
        ctx.lineWidth = 2.0;
        ctx.globalAlpha = (0.45 + pulse * 0.45) * alpha;
        ctx.beginPath(); ctx.arc(0, 0, 22 + pulse * 9, 0, Math.PI * 2); ctx.stroke();

        // 4 rotating corner radar lock-on brackets
        ctx.save();
        ctx.rotate(state.time * 1.35);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.8;
        ctx.globalAlpha = 0.85 * alpha;
        const br = 20 + pulse * 2.5;
        for (let b = 0; b < 4; b++) {
          ctx.rotate(Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(br - 6, -br); ctx.lineTo(br, -br); ctx.lineTo(br, -br + 6);
          ctx.stroke();
        }
        ctx.restore();

        // Machined octagonal dark-titanium naval containment pod
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = rel.color;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(14, -7); ctx.lineTo(14, 7);
        ctx.lineTo(7, 14); ctx.lineTo(-7, 14); ctx.lineTo(-14, 7); ctx.lineTo(-14, -7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Glowing plasma containment core + inner crosshairs
        ctx.fillStyle = rel.glow;
        ctx.beginPath(); ctx.arc(0, 0, 7.5 + pulse * 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, Math.PI * 2); ctx.fill();

        // Dual alternating transponder strobe pips
        ctx.fillStyle = strobe ? '#fef08a' : '#38bdf8';
        ctx.beginPath(); ctx.arc(-9, -9, 2.0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = strobe ? '#38bdf8' : '#fef08a';
        ctx.beginPath(); ctx.arc(9, 9, 2.0, 0, Math.PI * 2); ctx.fill();

        // Floating callout pill
        ctx.font = '900 9px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#0f172a';
        ctx.fillText(`★ ${rel.short} ★`, 1, -27);
        ctx.fillStyle = '#fde047';
        ctx.fillText(`★ ${rel.short} ★`, 0, -28);
        ctx.restore();
      } else if (g.kind === 'part') {
        ctx.save();
        ctx.translate(g.x, gy);
        ctx.rotate(state.time * 2.2);
        ctx.drawImage(FXCache.pickupPart, -24, -24, 48, 48);
        ctx.restore();
      } else {
        const spr = g.kind === 'emblem' ? FXCache.pickupEmblem
          : (g.kind === 'credit' ? FXCache.pickupCredit
          : (g.kind === 'intel' ? _intelBlink : FXCache.pickupXp));
        ctx.drawImage(spr, g.x - 24, gy - 24, 48, 48);
      }
    }
    ctx.restore();

    if (!hasPixi()) {
      ctx.save();
      ctx.lineWidth = 3;
      for (const sw of state.shockwaves) {
        if (sw.plane !== planeIdx || Math.abs(sw.x - camX) > cullX + sw.r || Math.abs(sw.y - camY) > cullY + sw.r) continue;
        ctx.globalAlpha = Math.max(0, (sw.life / sw.maxLife) * alpha);
        ctx.strokeStyle = sw.color;
        ctx.beginPath(); ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.restore();
    }

    // Note: sprite-rendered air enemies now cast exact silhouette drop shadows in drawMiG28!

    for (let i = 0, n = state.enemies.length; i < n; i++) {
      const e = state.enemies[i];
      const pad = (e.isMultiPartZone4 || e.isHormuzBoss) ? 720 : (e.isMultiPartEkranoplan ? 480 : ((e.isMultiPartVlastitel || e.isMultiPartZubr) ? 380 : ((e.isMultiPartBear || e.isMultiPartSokol) ? 240 : 120)));
      if (e.plane !== planeIdx || Math.abs(e.x - camX) > cullX + pad || Math.abs(e.y - camY) > cullY + pad) continue;
      if (e.isHormuzBoss && e.hzSys) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.86, alpha);
        drawHormuzBossVisuals(ctx, e, SPRITES, state.time, {
          playerPlane: state.player ? state.player.plane : 0,
          isNight: !!(state && state.isNightOps && !(state.player && state.player.superActive))
        });
        ctx.restore();
      } else if (e.isMultiPartBear && e.bearSys) {
        drawBearBossVisuals(ctx, e, state.time, SPRITES, alpha, state.bossBeatPulse || 0);
      } else if (e.isMultiPartSokol && e.sokolSys) {
        drawSokolBossVisuals(ctx, e, state.time, SPRITES, alpha, state.bossBeatPulse || 0);
      } else if (e.isMultiPartVlastitel && e.vlastitelSys) {
        ctx.save();
        ctx.globalAlpha = alpha;
        drawVlastitelBossVisuals(ctx, e, SPRITES, state.time, {
          isNightOps: !!(state && state.isNightOps),
          fillOutlinedText
        });
        ctx.restore();
      } else if (e.isMultiPartZubr && e.zubrSys) {
        ctx.save();
        ctx.globalAlpha = alpha;
        drawZubrBossVisuals(ctx, e, SPRITES, state.time, {
          isNightOps: !!(state && state.isNightOps),
          fillOutlinedText
        });
        ctx.restore();
      } else if (e.isMultiPartEkranoplan && e.ekSys) {
        ctx.save();
        ctx.globalAlpha = alpha;
        drawEkranoplanBossVisuals(ctx, e, SPRITES, state.time, {
          isNightOps: !!(state && state.isNightOps),
          fillOutlinedText
        });
        ctx.restore();
      } else if (e.isMultiPartZone4 && e.z4Sys) {
        ctx.save();
        ctx.globalAlpha = alpha;
        drawZone4BossVisuals(ctx, e, SPRITES, state.time, {
          isNightOps: !!(state && state.isNightOps),
          fillOutlinedText
        });
        ctx.restore();
      } else {
        drawMiG28(e, alpha, scale);
      }
    }
    if (planeIdx === 0) {
      for (let i = 0, n = state.enemies.length; i < n; i++) {
        const e = state.enemies[i];
        if (e.isMultiPartEkranoplan && e.ekSys && e.ekSys.cryoMines && e.ekSys.cryoMines.length > 0) {
          ctx.save();
          ctx.globalAlpha = alpha;
          drawEkranoplanCryoMines(ctx, e, state.time, { fillOutlinedText });
          ctx.restore();
        }
      }
    }
    if (planeIdx === 0 && state.sokolWaves && state.sokolWaves.length > 0) {
      drawSokolWaves(ctx, state.sokolWaves, state.time, p.plane, SPRITES);
      if (state._hasActiveBoss && (state.bossBeatPulse || 0) > 0.04) {
        drawSokolWaveBeatLighting(ctx, state.sokolWaves, state.bossBeatPulse, p.plane);
      }
    }
    if (planeIdx === 1 && p.flatSpin && p.flatSpin.phase === 'pull' && p.flatSpin.bear) {
      const fsProg = Math.min(1, p.flatSpin.timer / BEAR_BOSS_CONFIG.flatSpin.pullDurationSec);
      drawBearFlatSpinVortex(ctx, p.flatSpin.bear.x, p.flatSpin.bear.y, p.x, p.y, fsProg, state.time);
    }

    ctx.save();
    const isDilatedPlane = isPlaneTimeDilated(planeIdx, p);
    const ebAlpha = ((!p.superActive && planeIdx === p.plane) ? 1.0 : 0.28) * (planeIdx === 1 && !p.superActive ? angelsVis : 1.0);
    ctx.globalAlpha = ebAlpha;
    const _bBeatScale = 1;
    for (let i = 0, n = state.enemyBullets.length; i < n; i++) {
      const b = state.enemyBullets[i];
      if (b.plane !== planeIdx || Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;
      if (b.ordnanceKind && drawHormuzOrdnance(ctx, b, state.time)) continue;
      ctx.fillStyle = b.color;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r * scale * _bBeatScale, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = (state._hasActiveBoss && state.bossBeatPulse > 0.62) ? '#fef08a' : '#ffffff';
    ctx.beginPath();
    for (let i = 0, n = state.enemyBullets.length; i < n; i++) {
      const b = state.enemyBullets[i];
      if (b.ordnanceKind || b.plane !== planeIdx || Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;
      const cr = b.r * scale * _bBeatScale * 0.48;
      ctx.moveTo(b.x + cr, b.y);
      ctx.arc(b.x, b.y, cr, 0, Math.PI * 2);
    }
    ctx.fill();
    if (isDilatedPlane) {
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      for (let i = 0, n = state.enemyBullets.length; i < n; i++) {
        const b = state.enemyBullets[i];
        if (b.plane !== planeIdx || Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;
        const sr = b.r * scale * _bBeatScale + 2.4;
        ctx.moveTo(b.x + sr, b.y);
        ctx.arc(b.x, b.y, sr, 0, Math.PI * 2);
      }
      ctx.stroke();
    }
    ctx.restore();
    if (state._hasActiveBoss && (state.bossBeatPulse || 0) > 0.04) {
      drawBossShotBeatLighting(ctx, state.enemyBullets, planeIdx, camX, camY, cullX, cullY, scale, state.bossBeatPulse, ebAlpha);
      drawBossParticleBeatLighting(ctx, state.particles, planeIdx, camX, camY, cullX, cullY, state.bossBeatPulse, alpha);
    }

    // Hitscan 20mm Vulcan Tracer Streaks (rendered via PixiJS WebGL when ready; Canvas 2D fallback otherwise)
    if (!hasPixi()) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const tr of state.tracers) {
        if (tr.plane !== planeIdx) continue;
        const a = Math.max(0, tr.life / tr.maxLife);
        ctx.globalAlpha = a * alpha * (tr.glow !== undefined ? tr.glow : 0.38);
        ctx.strokeStyle = tr.color;
        ctx.lineWidth = tr.width * 3.4;
        ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
        ctx.globalAlpha = a * alpha;
        ctx.lineWidth = tr.width * 1.5;
        ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = tr.width * 0.75;
        ctx.beginPath(); ctx.moveTo(tr.x1, tr.y1); ctx.lineTo(tr.x2, tr.y2); ctx.stroke();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(tr.x1, tr.y1, 4.2 * a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Actual 90s Pixel-Art Missiles (AIM-9 Sidewinder, AIM-7 Sparrow, AIM-54 Phoenix) — pure-energy alien orbs/lances render exclusively on PixiJS WebGL!
    const _curAcId = getSelectedAircraftCfg().id;
    for (const b of state.bullets) {
      if (b.plane !== planeIdx || Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;
      if (hasPixi() && (b.vfxStyle === 'foo_orb' || b.vfxStyle === 'tachyon_lance' || _curAcId === 's4')) continue;
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha + 0.35);
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);

      const spKey = (b.kind === 'superPhoenix' || b.kind === 'phoenix') ? 'phoenix'
        : (b.kind === 'sparrow' ? 'sparrow' : 'sidewinder');

      if (spriteReady(spKey)) {
        const im = SPRITES[spKey];
        const mh = spKey === 'phoenix' ? 38 : (spKey === 'sparrow' ? 32 : 28);
        const mw = mh * (im.naturalWidth / Math.max(1, im.naturalHeight));
        if (!hasPixi() && (b.kind === 'superPhoenix' || (b.vfxTier && b.vfxTier >= 3))) {
          ctx.fillStyle = b.kind === 'superPhoenix' ? 'rgba(253, 224, 71, 0.38)' : 'rgba(251, 146, 60, 0.24)';
          ctx.beginPath(); ctx.arc(0, 0, mh * (b.kind === 'superPhoenix' ? 0.52 : 0.38), 0, Math.PI * 2); ctx.fill();
        }
        ctx.drawImage(im, -mw / 2, -mh / 2, mw, mh);
      } else {
        ctx.fillStyle = b.color || '#fde047';
        ctx.beginPath(); ctx.arc(0, 0, b.r * 1.15, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Explosion plumes, streaking sparks & legacy particles (rendered via PixiJS WebGL when ready; Canvas 2D fallback otherwise)
    if (!hasPixi()) {
      ctx.save();
      ctx.lineCap = 'round';
      for (const pt of state.particles) {
        if (pt.plane !== planeIdx || Math.abs(pt.x - camX) > cullX || Math.abs(pt.y - camY) > cullY) continue;
        const lifeRatio = Math.max(0, pt.life / Math.max(0.001, pt.maxLife));
        const prog = 1 - lifeRatio;
        if (pt.kind === 'smoke' && FXCache.smokePuffs) {
          const spr = FXCache.smokePuffs[pt.variant % FXCache.smokePuffs.length];
          const sz = pt.size * (0.72 + prog * (pt.grow || 1.45)) * 2;
          ctx.globalAlpha = Math.min(1, Math.sin(Math.min(1, prog * 3.5) * Math.PI * 0.5) * lifeRatio * 0.85 * alpha);
          ctx.drawImage(spr, pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
        } else if ((pt.kind === 'fire' || pt.kind === 'cyanFire') && FXCache.firePuffs) {
          const set = pt.kind === 'cyanFire' ? FXCache.cyanFirePuffs : FXCache.firePuffs;
          const spr = set[pt.variant % set.length];
          const sz = pt.size * (pt.isFlash ? (0.85 + prog * 0.55) : (0.55 + prog * (pt.grow || 1.4))) * 2;
          ctx.globalAlpha = Math.min(1, Math.pow(lifeRatio, pt.isFlash ? 0.55 : 0.72) * alpha);
          ctx.drawImage(spr, pt.x - sz * 0.5, pt.y - sz * 0.5, sz, sz);
        } else if (pt.kind === 'spark') {
          ctx.globalAlpha = Math.min(1, lifeRatio * alpha);
          ctx.strokeStyle = pt.color;
          ctx.lineWidth = pt.size;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(pt.x - pt.vx * 0.045, pt.y - pt.vy * 0.045);
          ctx.stroke();
        } else {
          ctx.globalAlpha = Math.max(0, lifeRatio * alpha);
          ctx.fillStyle = pt.color;
          if (pt.size <= 3.5) {
            const d = pt.size * 2;
            ctx.fillRect(pt.x - pt.size, pt.y - pt.size, d, d);
          } else {
            ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
          }
        }
      }
      ctx.restore();
    }

    const _shouldStepShells = _flavorShellsSteppedId !== _flavorFrameId;
    if (_shouldStepShells) _flavorShellsSteppedId = _flavorFrameId;
    stepAndDrawShellCasings(ctx, shellCasings, {
      dt: _flavorFrameDt,
      planeIdx,
      stepPhysics: _shouldStepShells,
      planeAlpha: alpha
    });

    if (state.mode !== 'csar' && !p.superActive && Math.round(p.visualPlane) === planeIdx) drawPlayerFormationWorld();
  }

  function drawPlayerFormationWorld() {
    const state = getState();
    const altCam = getAltCam();
    const p = state.player;
    const sc = computePlayerAltitudeScale(p.visualPlane, altCam.camAlt, p.superActive, altCam.deckWeight);
    const accent = p.superActive ? '#fde047' : PLANE_CFG[p.plane].color;

    ctx.save();
    if (p.invuln > 0 && !p.superActive && Math.floor(state.time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
    if (p.weapons.wingman > 0 && !p.superActive) {
      const perp = p.heading + Math.PI / 2;
      const _acWing = getSelectedAircraftCfg();
      const wingScale = sc * 0.62;
      const wingBank = p.bank * 0.7;
      const wingBankScaleX = computeBankTransform25D(wingBank).scaleX;
      const isPlayingMode = state.mode === 'playing';
      const _qPresW = typeof getActiveQualityPreset === 'function' ? getActiveQualityPreset() : null;
      const drawWingVortices = isPlayingMode && (!_qPresW || _qPresW.id !== 'eco');

      // Step scaled-down hanging afterburner / prop-wash / subsonic / gravitic trails once per frame
      if (isPlayingMode && _acWing && _acWing.id !== 's4') {
        if (_wingmanSteppedId !== _flavorFrameId) {
          _wingmanSteppedId = _flavorFrameId;
          _wingmanRoster.length = 0;
          for (let i = 0; i < p.weapons.wingman; i++) {
            const side = i % 2 === 0 ? -1 : 1;
            const tier = Math.floor(i / 2) + 1;
            const wx = p.x + Math.cos(perp) * (50 * tier * side) - Math.cos(p.heading) * (20 * tier);
            const wy = p.y + Math.sin(perp) * (50 * tier * side) - Math.sin(p.heading) * (20 * tier);
            _wingmanRoster.push({
              id: `wing_${i}`,
              hp: 100,
              x: wx,
              y: wy,
              heading: p.heading,
              abActive: Boolean(p.abActive),
              superActive: false,
              wingSweep: p.wingSweep,
              bank: wingBank,
              plane: p.plane,
              hasNapalmWake: Boolean(state.relicOptSet && state.relicOptSet.napalm_wake)
            });
          }
          stepJetTrailRegistry(wingmanTrailRegistry, _wingmanRoster, {
            dt: _flavorFrameDt,
            getAircraftCfg: () => _acWing,
            scaleForJet: () => wingScale,
            bankScaleForJet: () => wingBankScaleX,
            wind: state.wind || null
          });
        }
      }

      for (let i = 0; i < p.weapons.wingman; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const tier = Math.floor(i / 2) + 1;
        const wx = p.x + Math.cos(perp) * (50 * tier * side) - Math.cos(p.heading) * (20 * tier);
        const wy = p.y + Math.sin(perp) * (50 * tier * side) - Math.sin(p.heading) * (20 * tier);
        if (_acWing && _acWing.id === 's4') {
          // S-4 Sport Model: Autonomous Element-115 Foo-Fighter Plasma Orb in formation!
          const orbBob = Math.sin(state.time * 6.5 + i * 2.1) * 3.5;
          const ox = wx + Math.cos(state.time * 3.8 + i * 1.7) * 3.5;
          const oy = wy + orbBob;
          const orbR = 11 * sc;
          const orbGlowR = orbR * 2.1;
          ctx.save();
          ctx.drawImage(FXCache.getGlowSprite('foo_orb'), ox - orbGlowR, oy - orbGlowR, orbGlowR * 2, orbGlowR * 2);
          ctx.strokeStyle = 'rgba(110, 231, 183, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(ox, oy, orbR * 0.95, state.time * 5 + i, state.time * 5 + i + Math.PI * 1.35); ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(ox, oy, orbR * 0.42, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        } else {
          // Scaled-down wingman turn wingtip condensation vortices
          if (drawWingVortices && i < wingmanVortices.length) {
            updateAndDrawWingtipVortices(ctx, wingmanVortices[i], {
              x: wx,
              y: wy,
              angle: p.heading,
              dt: _flavorFrameDt,
              gNorm: _flavorGLoad.norm,
              abActive: Boolean(p.abActive),
              superActive: false,
              wingSpan: 22 * wingScale,
              planeAlpha: 0.92,
              isNight: Boolean(state.isNightOps),
              scale: 0.62
            });
          }
          // Scaled-down wingman hanging afterburner / prop-wash / subsonic trail
          if (isPlayingMode) {
            const wEntry = getJetTrailEntry(wingmanTrailRegistry, `wing_${i}`);
            if (wEntry && wEntry.trailState) {
              drawHangingTrail2D(ctx, wEntry.trailState, wEntry.profile, {
                time: state.time,
                alphaScale: 0.62,
                widthScale: 0.78
              });
            }
          }
          drawF14Tomcat(wx, wy, p.heading, wingScale, wingBank, p.rollTimer, p.wingSweep, false, 0, _acWing);
          if (isPlayingMode && _acWing && _acWing.exhaustKind !== 'propwash') {
            drawMachVaporCone(ctx, {
              x: wx,
              y: wy,
              heading: p.heading,
              time: state.time,
              abActive: Boolean(p.abActive),
              superActive: false,
              speedMult: 1.0,
              abBurstTimer: p._abBurstTimer || 0,
              sizeScale: wingScale
            });
          }
        }
      }
      // Clear unused wingtip vortex buffers if wingman count shrunk
      for (let i = p.weapons.wingman; i < wingmanVortices.length; i++) {
        if (wingmanVortices[i].port.length > 0) clearWingtipVortexBuffer(wingmanVortices[i]);
      }
    } else if (wingmanTrailRegistry.entries.size > 0) {
      resetJetTrailRegistry(wingmanTrailRegistry);
      for (let i = 0; i < wingmanVortices.length; i++) clearWingtipVortexBuffer(wingmanVortices[i]);
    }
    const pDmgRatio = Math.max(0, Math.min(1, 1 - p.hp / Math.max(1, p.maxHp)));
    // Crisp Fighter-HUD Auto-Guns Range Ring (smoothly expands & dissolves when Manual Full-Screen Guns engage)
    const _aimWorld = manualAim.getState();
    if (state.mode === 'playing' && !p.superActive && _aimWorld.rangeRingFade > 0.01) {
      const { gunR: _baseGR } = getCombatRadii();
      const _tbGR = getAircraftTreeBonuses(getSelectedAircraftCfg().id);
      const _fade = _aimWorld.rangeRingFade;
      const _effGunR = _baseGR * (_tbGR.gunRangeMult || 1) + (1 - _fade) * 160;
      const _inRange = _fade > 0.5 && state.enemies.some(en => en.hp > 0 && (en.plane === p.plane || en.dualPlaneTarget) && ((en.x - p.x) * (en.x - p.x) + (en.y - p.y) * (en.y - p.y)) <= (_effGunR + en.r) * (_effGunR + en.r));
      ctx.save();
      ctx.globalAlpha *= _fade;
      // 1. Full 360-degree tactical dashed Guns Ring so close-in Auto-Guns reach is unmistakable
      ctx.strokeStyle = _inRange ? 'rgba(251, 191, 36, 0.58)' : 'rgba(52, 211, 153, 0.42)';
      ctx.lineWidth = _inRange ? 2.0 : 1.75;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, _effGunR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      // 2. Bolder screen-locked 4-corner framing arcs (calm, zero spin while banking)
      ctx.strokeStyle = _inRange ? 'rgba(253, 224, 71, 0.85)' : 'rgba(110, 231, 183, 0.68)';
      ctx.lineWidth = 2.4;
      for (let q = 0; q < 4; q++) {
        const midA = q * (Math.PI * 0.5) + Math.PI * 0.25;
        ctx.beginPath();
        ctx.arc(p.x, p.y, _effGunR, midA - 0.22, midA + 0.22);
        ctx.stroke();
      }
      // 3. Inward HUD range ticks at the 4 diagonals + crisp nose-heading pip on ring rim
      ctx.strokeStyle = _inRange ? 'rgba(254, 240, 138, 0.90)' : 'rgba(167, 243, 208, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let q = 0; q < 4; q++) {
        const ta = q * (Math.PI * 0.5) + Math.PI * 0.25;
        const cx = Math.cos(ta), cy = Math.sin(ta);
        ctx.moveTo(p.x + cx * (_effGunR - 7), p.y + cy * (_effGunR - 7));
        ctx.lineTo(p.x + cx * (_effGunR + 2), p.y + cy * (_effGunR + 2));
      }
      const _nx = Math.cos(p.heading), _ny = Math.sin(p.heading);
      ctx.moveTo(p.x + _nx * (_effGunR - 8), p.y + _ny * (_effGunR - 8));
      ctx.lineTo(p.x + _nx * (_effGunR + 4), p.y + _ny * (_effGunR + 4));
      ctx.stroke();
      ctx.restore();
    }
    const _corSpdDraw = getActiveCorridor();
    const _curCorThreat = _corSpdDraw ? getCorridorThreatInfo(_corSpdDraw, p.x, p.y) : null;
    const _curMachSpeedMult = (_curCorThreat && _curCorThreat.speedMult) ? _curCorThreat.speedMult : 1.0;
    const _playerOnWater = _corSpdDraw ? isCorridorWaterAt(_corSpdDraw, p.x, p.y) : isOceanAt(p.x, p.y);
    if (state.mode === 'playing' && !p.superActive) {
      drawHardDeckDownwash(ctx, {
        x: p.x,
        y: p.y,
        heading: p.heading,
        time: state.time,
        plane: p.plane,
        onWater: _playerOnWater,
        speedMult: _curMachSpeedMult,
        isNight: state.isNightOps
      });
    }
    if (state.mode === 'playing') {
      const _qPres = typeof getActiveQualityPreset === 'function' ? getActiveQualityPreset() : null;
      if (!_qPres || _qPres.id !== 'eco') {
        updateAndDrawWingtipVortices(ctx, wingtipVortices, {
          x: p.x,
          y: p.y,
          angle: p.heading,
          dt: _flavorFrameDt,
          gNorm: _flavorGLoad.norm,
          abActive: Boolean(p.abActive),
          superActive: Boolean(p.superActive),
          wingSpan: 22 * sc,
          planeAlpha: 1,
          isNight: Boolean(state.isNightOps)
        });
      }
    }
    const _curAcDraw = getSelectedAircraftCfg();
    if (state.mode === 'playing') {
      const _drawBankScaleX = computePlayerBankScaleX(p);
      if (!hasPixi()) {
        if (_fallbackTrailSteppedId !== _flavorFrameId) {
          _fallbackTrailSteppedId = _flavorFrameId;
          stepAfterburnerTrails(fallbackTrailState, {
            dt: _flavorFrameDt,
            player: p,
            aircraftCfg: _curAcDraw,
            playerScale: sc,
            bankScaleX: _drawBankScaleX,
            gNorm: _flavorGLoad.norm,
            wind: state.wind || null,
            hasNapalmWake: Boolean(state.relicOptSet && state.relicOptSet.napalm_wake),
            active: true
          });
        }
        drawHangingTrail2D(ctx, fallbackTrailState, fallbackTrailState.activeProfile, {
          time: state.time,
          alphaScale: 1.0
        });
      } else if (fallbackTrailState.ribbons.some((r) => r.count > 0)) {
        resetAfterburnerTrails(fallbackTrailState);
      }
      if (_damageSmokeSteppedId !== _flavorFrameId) {
        _damageSmokeSteppedId = _flavorFrameId;
        stepDamageSmokeRibbon(damageSmokeState, {
          dt: _flavorFrameDt,
          player: p,
          aircraftCfg: _curAcDraw,
          damageRatio: pDmgRatio,
          playerScale: sc,
          bankScaleX: _drawBankScaleX,
          wind: state.wind || null,
          active: true
        });
      }
      drawDamageSmokeRibbon2D(ctx, damageSmokeState, {
        isNightOps: Boolean(state.isNightOps),
        alphaScale: 1.0
      });
      updateAndDrawNavBeaconTrails(ctx, p, sc, _curAcDraw, Boolean(state.isNightOps));
    }
    drawF14Tomcat(p.x, p.y, p.heading, sc, p.bank, p.rollTimer, p.wingSweep, p.superActive, pDmgRatio, _curAcDraw);
    if (state.mode === 'playing' && (_curAcDraw.exhaustKind !== 'propwash' || p.superActive)) {
      drawMachVaporCone(ctx, {
        x: p.x,
        y: p.y,
        heading: p.heading,
        time: state.time,
        abActive: Boolean(p.abActive),
        superActive: Boolean(p.superActive),
        speedMult: _curMachSpeedMult,
        abBurstTimer: p._abBurstTimer || 0,
        sizeScale: sc
      });
    }
    const haloR = 32 * sc;
    const swapCd = getSwapCooldownProgress(p);
    if (!p.superActive && swapCd.onCooldown) {
      // Subtle backing track + crisp clockwise radial altitude-swap cooldown arc
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2); ctx.stroke();

      const startAng = -Math.PI * 0.5;
      const endAng = startAng + Math.PI * 2 * swapCd.readyRatio;
      ctx.strokeStyle = '#fcd34d';
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(p.x, p.y, haloR, startAng, endAng); ctx.stroke();

      // Leading recharge pip
      ctx.fillStyle = '#fef9c3';
      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(p.x + Math.cos(endAng) * haloR, p.y + Math.sin(endAng) * haloR, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (state.mode === 'playing') {
      ctx.strokeStyle = accent; ctx.globalAlpha = p.superActive ? 0.68 : 0.28; ctx.lineWidth = p.superActive ? 2.6 : 1.5;
      ctx.beginPath(); ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2); ctx.stroke();
    }
    if (state.mode === 'playing' && !p.superActive && _aimWorld.active) {
      drawJetSlewChevron(ctx, p.x, p.y, haloR, _aimWorld);
    }
    ctx.restore();
  }

  function drawGlideslopeHudCue(distNM) {
    const state = getState();
    const { W } = getViewport();
    if (state.mode !== 'playing' || state.trapGrace > 0) return;
    if (state._hasActiveBoss) return;
    const p = state.player;
    const _isOceanGs = isTrueScaleOceanTheme(getCurrentMap().theme);
    const _gsDistPx = Math.hypot(p.x, p.y);
    if (!state.allBossesCleared && (_isOceanGs ? (_gsDistPx > 1850) : (distNM > 6.4))) return;
    const pulse = 0.72 + Math.sin(state.time * 10) * 0.28;
    const _gsG = getActiveGlyphs();
    let text = '';
    let bg = 'rgba(6, 78, 59, 0.90)';
    let border = '#4ade80';
    let fg = '#bbf7d0';

    if (state.allBossesCleared) {
      if (p.abActive) {
        text = '☕ BURNERS LIT! SCREAM PAST THE CARRIER TOWER! ☕';
        bg = 'rgba(12, 74, 110, 0.94)';
        border = '#38bdf8';
        fg = '#bae6fd';
      } else if (distNM <= 4.2) {
        text = `🔥 SLAM AFTERBURNER (${_gsG.abKeycap}) NOW! BUZZ THROUGH THE GOLD RING! 🔥`;
        bg = 'rgba(154, 52, 18, 0.95)';
        border = '#fde047';
        fg = '#fef08a';
      } else {
        text = `☕ FOLLOW GOLD TRACE HOME (${distNM.toFixed(1)} NM) • BUZZ TOWER ON ${_gsG.abKeycap} TO UNLOCK! ☕`;
        bg = 'rgba(120, 53, 15, 0.92)';
        border = '#fbbf24';
        fg = '#fef08a';
      }
    } else if (state.trapProgress > 0) {
      const _isAirB = getCurrentMap().baseType === 'airbase';
      text = _isAirB
        ? `✈ TOUCHDOWN! ROLLING OUT ON RUNWAY... ${Math.round(state.trapProgress * 100)}%`
        : `⚓ TRAP NOW! CATCHING 3-WIRE... ${Math.round(state.trapProgress * 100)}%`;
      bg = 'rgba(5, 150, 105, 0.94)';
      border = '#fde047';
      fg = '#ffffff';
    } else if (p.superActive) {
      text = `⚠ PRESS ${_gsG.abKeycap} OR ${_gsG.superKeycap} TO EXIT SUPER & LAND!`;
      bg = 'rgba(120, 53, 15, 0.90)';
      border = '#fbbf24';
      fg = '#fef08a';
    } else if (p.plane !== 0 && sessionUnlocks.altitude) {
      text = `▼ DROP TO HARD DECK (${_gsG.swapPlane}) TO LAND`;
      bg = 'rgba(120, 53, 15, 0.88)';
      border = '#f59e0b';
      fg = '#fde68a';
    } else {
      const _isAirB2 = getCurrentMap().baseType === 'airbase';
      text = _isAirB2
        ? '✦ ON PAPI GLIDESLOPE • FLY OVER RUNWAY 18/36 TO LAND! ✦'
        : '✦ ON GLIDESLOPE • FLY OVER DECK TO TRAP NOW! ✦';
    }

    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.font = '900 12px Orbitron, sans-serif';
    const tw = ctx.measureText(text).width;
    const bw = tw + 34;
    const bh = 32;
    const bx = W * 0.5 - bw * 0.5;
    const by = state.allBossesCleared ? 116 : 82;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, W * 0.5, by + bh * 0.5 + 1);

    // ★ 1986 FLOLS "CALL THE BALL" MEATBALL MINI-GAME (Active on ALL carrier traps — Day & Night!)
    const showBall = !state.allBossesCleared && !p.superActive && (p.plane === 0 || !sessionUnlocks.altitude) && distNM <= 4.8;
    if (showBall) {
      const ap = computeApproachLineup(p);
      const gLock = state.ballState ? Math.max(0, Math.min(1, state.ballState.grooveLock || 0)) : 0;
      const isCentered = ap.status === 'BALL' && ap.wireNum === 3;
      const mbW = 236, mbH = 74;
      const mbX = W * 0.5 - mbW * 0.5;
      const mbY = by + bh + 8;
      ctx.globalAlpha = 0.97;
      ctx.fillStyle = state.isNightOps ? 'rgba(2, 6, 20, 0.94)' : 'rgba(8, 16, 30, 0.91)';
      ctx.strokeStyle = gLock >= 0.72 ? '#fde047' : (isCentered ? '#4ade80' : (ap.status.includes('FAST') || ap.status.includes('LOW') ? '#f43f5e' : '#fbbf24'));
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(mbX, mbY, mbW, mbH, 5);
      ctx.fill();
      ctx.stroke();

      const midX = W * 0.5;
      const wireLabels = ['1W', '2W', '★3W', '4W'];
      for (let wi = 0; wi < 4; wi++) {
        const wNum = wi + 1;
        const activeW = ap.wireNum === wNum;
        const wx = mbX + 12 + wi * 54;
        const wy = mbY + 6;
        ctx.fillStyle = activeW
          ? (wNum === 3 ? 'rgba(16, 185, 129, 0.38)' : 'rgba(245, 158, 11, 0.30)')
          : 'rgba(15, 23, 42, 0.75)';
        ctx.strokeStyle = activeW ? (wNum === 3 ? '#4ade80' : '#fbbf24') : '#334155';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(wx, wy, 48, 14, 3); ctx.fill(); ctx.stroke();
        ctx.font = '900 8px Orbitron, sans-serif';
        ctx.fillStyle = activeW ? (wNum === 3 ? '#bbf7d0' : '#fde68a') : '#64748b';
        ctx.fillText(wireLabels[wi], wx + 24, wy + 7.5);
      }

      const midY = mbY + 34;
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(mbX + 14, midY); ctx.lineTo(midX - 24, midY);
      ctx.moveTo(midX + 24, midY); ctx.lineTo(mbX + mbW - 14, midY);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(midX - 18, midY - 7); ctx.lineTo(midX - 18, midY + 7);
      ctx.moveTo(midX + 18, midY - 7); ctx.lineTo(midX + 18, midY + 7);
      ctx.stroke();

      const ballX = midX + ap.devX * 72;
      const ballY = midY - ap.devSpd * 10;
      const ballCol = isCentered ? '#fde047' : (ap.status.includes('FAST') || ap.status.includes('LOW') ? '#f43f5e' : '#f59e0b');
      const glowCol = isCentered ? '#fde047' : '#f43f5e';
      ctx.drawImage(FXCache.getGlowSprite(glowCol), ballX - 14, ballY - 14, 28, 28);
      ctx.fillStyle = ballCol;
      ctx.beginPath(); ctx.arc(ballX, ballY, 6.0, 0, Math.PI * 2); ctx.fill();

      const barX = mbX + 14, barY = mbY + 49, barW = mbW - 28, barH = 6;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      ctx.fillRect(barX, barY, barW, barH);
      if (gLock > 0.01) {
        ctx.fillStyle = gLock >= 0.72 ? '#fde047' : '#34d399';
        ctx.fillRect(barX, barY, barW * gLock, barH);
      }
      ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.font = '900 8.5px Orbitron, sans-serif';
      ctx.fillStyle = gLock >= 0.72 ? '#fde047' : (isCentered ? '#4ade80' : (ap.status.includes('FAST') || ap.status.includes('LOW') ? '#fda4af' : '#fde047'));
      const bonusPct = Math.round(gLock * 45);
      const lbl = gLock >= 0.72
        ? `★ GROOVE LOCKED (+${bonusPct}% BONUS) • 3-WIRE! ★`
        : (isCentered
            ? `ROGER BALL • HOLD GROOVE (+${bonusPct}%)`
            : `PADDLES: ${ap.status}`);
      ctx.fillText(lbl, midX, mbY + mbH - 8);

      const _inBallRange = _isOceanGs ? (_gsDistPx < 1550) : (distNM < 3.8);
      if (state.ballState && isCentered && !state.ballState.called && _inBallRange) {
        state.ballState.called = true;
        AudioFX.armed();
        addFloatingText(p.x, p.y - 42, 'ROGER BALL!', '#4ade80', 12);
      }
    }
    ctx.restore();
  }

  function drawCarrierHomeBeacon(distNM) {
    const state = getState();
    const { W, H } = getViewport();
    if (state.mode !== 'playing') return;
    const _corBeacon = getActiveCorridor();
    if (_corBeacon && !(state.allBossesCleared && state.hormuzVictoryCarrier)) {
      homeBeaconPos.active = false;
      return;
    }
    const p = state.player;
    const anchorX = (state.allBossesCleared && state.hormuzVictoryCarrier) ? state.hormuzVictoryCarrier.x : 0;
    const anchorY = (state.allBossesCleared && state.hormuzVictoryCarrier) ? state.hormuzVictoryCarrier.y : 0;
    const effDistNM = (state.allBossesCleared && state.hormuzVictoryCarrier)
      ? (Math.hypot(p.x - anchorX, p.y - anchorY) / 140)
      : distNM;
    const screenX = W * 0.5 + (anchorX - state.camX);
    const screenY = H * 0.5 + (anchorY - state.camY);
    homeBeaconPos.active = false;
    // Never draw an "off-screen" home compass arrow while launching or while the full-size carrier deck is visibly on screen!
    if ((state.launchTimer || 0) > 0) return;
    const isCarrierBase = getCurrentMap().baseType !== 'airbase';
    const hullPadX = isCarrierBase ? CVN65_WORLD_W * 0.52 : 70;
    const hullPadY = isCarrierBase ? CVN65_WORLD_H * 0.52 : 70;
    if (Math.abs(anchorX - state.camX) < W * 0.5 + hullPadX - 70 && Math.abs(anchorY - state.camY) < H * 0.5 + hullPadY - 70) return;
    if (screenX > 70 && screenX < W - 70 && screenY > 70 && screenY < H - 70) return;

    // Compute bearing strictly from player position (no camera-lag jitter!)
    const ang = Math.atan2(anchorY - p.y, anchorX - p.x);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const halfW = Math.max(80, W * 0.5 - 52);
    const halfH = Math.max(80, H * 0.5 - 88);
    const scaleEdge = Math.min(
      Math.abs(cosA) > 0.001 ? halfW / Math.abs(cosA) : 1e9,
      Math.abs(sinA) > 0.001 ? halfH / Math.abs(sinA) : 1e9
    );
    const bx = W * 0.5 + cosA * scaleEdge;
    const by = H * 0.5 + sinA * scaleEdge;
    homeBeaconPos.active = true;
    homeBeaconPos.x = bx;
    homeBeaconPos.y = by;

    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = 'rgba(6, 78, 59, 0.90)';
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 21, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#4ade80';
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(4, -7); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill();
    ctx.restore();

    if (state.allBossesCleared) {
      // ☕ COFFEE CUP HOME INDICATOR FOR TOWER BUZZ!
      ctx.font = '20px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('☕', 0, 1);
      ctx.font = '900 9px Orbitron, sans-serif'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#fde047'; ctx.fillText(`${effDistNM.toFixed(1)} NM`, 0, 34);
      ctx.fillStyle = '#fbbf24'; ctx.fillText(state.hormuzVictoryCarrier ? 'BUZZ NIMITZ!' : 'BUZZ TOWER!', 0, -26);
    } else {
      ctx.font = '800 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
      ctx.fillText(`${effDistNM.toFixed(1)} NM`, 0, 33);
      ctx.fillStyle = '#4ade80';
      const cm = getCurrentMap(); ctx.fillText((cm.baseType === 'airbase' ? '★' : '⚓') + cm.baseShort, 0, -25);
    }
    ctx.restore();
  }

  function drawBossGuidanceArrow() {
    const state = getState();
    const altCam = getAltCam();
    const { W, H } = getViewport();
    if (state.mode !== 'playing' || state.allBossesCleared) return;
    const p = state.player;
    const activeBoss = getPrimaryBoss();
    if (!activeBoss) return;
    if (!p.superActive && activeBoss.plane === 1 && computeAngelsLayerVisibility(altCam.camAlt, p.superActive) <= 0.01) return;
    const sx = W * 0.5 + (activeBoss.x - state.camX);
    const sy = H * 0.5 + (activeBoss.y - state.camY);
    if (sx > 60 && sx < W - 60 && sy > 60 && sy < H - 60) return;

    const ang = Math.atan2(activeBoss.y - p.y, activeBoss.x - p.x);
    const cosA = Math.cos(ang), sinA = Math.sin(ang);
    const halfW = Math.max(80, W * 0.5 - 56);
    const halfH = Math.max(80, H * 0.5 - 92);
    const sc = Math.min(Math.abs(cosA) > 0.001 ? halfW / Math.abs(cosA) : 1e9, Math.abs(sinA) > 0.001 ? halfH / Math.abs(sinA) : 1e9);
    let bx = W * 0.5 + cosA * sc, by = H * 0.5 + sinA * sc;
    if (homeBeaconPos.active && Math.hypot(bx - homeBeaconPos.x, by - homeBeaconPos.y) < 54) {
      // Offset along screen-edge tangent so boss arrow never overlaps home beacon
      const tx = -sinA, ty = cosA;
      bx = Math.max(54, Math.min(W - 54, bx + tx * 58));
      by = Math.max(90, Math.min(H - 90, by + ty * 58));
    }
    const bNM = (Math.hypot(activeBoss.x - p.x, activeBoss.y - p.y) / getTheaterPxPerNm(getCurrentMap().theme)).toFixed(1);

    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = 'rgba(136, 19, 55, 0.90)';
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(ang);
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(13, 0); ctx.lineTo(3, -6); ctx.lineTo(3, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047'; ctx.fillText(`★ BOSS ${bNM}NM`, 0, 32);
    if (sessionUnlocks.altitude) {
      ctx.fillStyle = PLANE_CFG[activeBoss.plane].color;
      ctx.fillText(activeBoss.plane === 0 ? 'HARD DECK' : 'ANGELS 20', 0, -24);
    }
    ctx.restore();
  }

  function drawTowerBuzzCutscene() {
    const state = getState();
    const { W, H } = getViewport();
    const tb = state.towerBuzz;
    if (!tb) return;
    const t = tb.timer;
    ctx.save();

    // Dark vignette backdrop
    ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.fillRect(0, 0, W, H);

    // Center 16-bit Arcade Cutscene Frame (Control Tower Window)
    const fw = Math.min(540, W - 32);
    const fh = Math.min(320, H - 64);
    const fx = (W - fw) * 0.5;
    const fy = (H - fh) * 0.5;

    ctx.save();
    if (t >= 0.85 && t <= 1.85) {
      const sh = (1.85 - t) * 14;
      ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
    }

    // Sunset sky outside tower glass
    const sky = ctx.createLinearGradient(fx, fy, fx, fy + fh);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.55, '#c2410c');
    sky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = sky;
    ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 18); ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 18); ctx.clip();

    // Swept-wing F-14A screaming past outside the tower window (0.75s -> 1.55s)!
    if (t >= 0.72 && t <= 1.65) {
      const prog = (t - 0.72) / 0.85;
      const jx = fx - 120 + prog * (fw + 280);
      const jy = fy + fh * 0.36;
      // Roaring sonic afterburner trail
      ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.fillRect(fx, jy - 12, Math.max(0, jx - fx), 24);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
      ctx.fillRect(fx, jy - 5, Math.max(0, jx - fx), 10);
      ctx.save();
      ctx.translate(jx, jy);
      ctx.rotate(Math.PI / 2);
      if (spriteReady('f14Swept')) {
        ctx.drawImage(SPRITES.f14Swept, -46, -68, 92, 136);
      } else if (spriteReady('f14')) {
        ctx.drawImage(SPRITES.f14, -52, -56, 104, 112);
      }
      ctx.restore();
    }

    // Control tower window mullions & radar console desk
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(fx + fw * 0.33, fy); ctx.lineTo(fx + fw * 0.33, fy + fh); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(fx + fw * 0.67, fy); ctx.lineTo(fx + fw * 0.67, fy + fh); ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(fx, fy + fh * 0.74, fw, fh * 0.26);

    // NAVY AIR BOSS IN KHAKIS!
    const cx = fx + fw * 0.5;
    const cy = fy + fh * 0.64;
    const spilled = t >= 1.35;
    const mad = t >= 2.2;

    // Khaki Uniform Torso (#c8ad7f)
    ctx.fillStyle = '#c8ad7f';
    ctx.beginPath(); ctx.roundRect(cx - 46, cy - 10, 92, 76, 12); ctx.fill();
    ctx.strokeStyle = '#785a32'; ctx.lineWidth = 2.5; ctx.stroke();
    // Khaki shirt pockets & black Navy tie
    ctx.fillStyle = '#1e293b';
    ctx.beginPath(); ctx.moveTo(cx - 7, cy - 10); ctx.lineTo(cx + 7, cy - 10); ctx.lineTo(cx + 4, cy + 44); ctx.lineTo(cx, cy + 52); ctx.lineTo(cx - 4, cy + 44); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#927245'; ctx.lineWidth = 2;
    ctx.strokeRect(cx - 36, cy + 12, 22, 18);
    ctx.strokeRect(cx + 14, cy + 12, 22, 18);
    // Gold collar rank bars
    ctx.fillStyle = '#facc15'; ctx.fillRect(cx - 18, cy - 6, 8, 4); ctx.fillRect(cx + 10, cy - 6, 8, 4);

    // HOT COFFEE STAIN SPREADING ON KHAKIS!
    if (spilled) {
      const stain = Math.min(1, (t - 1.35) / 0.5);
      ctx.fillStyle = 'rgba(78, 42, 16, 0.88)';
      ctx.beginPath(); ctx.ellipse(cx + 6, cy + 20, 26 * stain, 32 * stain, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx - 18, cy + 32, 14 * stain, 18 * stain, -0.3, 0, Math.PI * 2); ctx.fill();
      if (t < 2.35) {
        const sp = (t - 1.35);
        ctx.fillStyle = '#451a03';
        for (let d = 0; d < 9; d++) {
          const da = -Math.PI * 0.85 + d * 0.24;
          const dx = cx + Math.cos(da) * (25 + sp * 95);
          const dy = cy - 15 + Math.sin(da) * (25 + sp * 75) + sp * sp * 80;
          ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, Math.PI * 2); ctx.fill();
        }
      }
    }

    // Head (turns bright angry red when mad!)
    ctx.fillStyle = mad ? '#ef4444' : '#f1c29b';
    ctx.beginPath(); ctx.arc(cx, cy - 38, 28, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2; ctx.stroke();

    // Steam shooting out of ears when furious!
    if (mad) {
      const puff = ((t * 5) % 1);
      ctx.fillStyle = `rgba(248, 250, 252, ${(1 - puff) * 0.9})`;
      ctx.beginPath(); ctx.arc(cx - 34 - puff * 26, cy - 42 - puff * 10, 7 + puff * 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 34 + puff * 26, cy - 42 - puff * 10, 7 + puff * 8, 0, Math.PI * 2); ctx.fill();
    }

    // Khaki Navy Officer Garrison Cap
    ctx.fillStyle = '#b89a67';
    ctx.beginPath(); ctx.roundRect(cx - 30, cy - 72, 60, 18, 6); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.fillRect(cx - 28, cy - 56, 56, 5);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cx, cy - 63, 4, 0, Math.PI * 2); ctx.fill();

    // Eyes & Eyebrows & Mouth (calm -> shocked -> furious!)
    ctx.fillStyle = '#0f172a';
    if (!spilled) {
      ctx.beginPath(); ctx.arc(cx - 10, cy - 40, 3, 0, Math.PI * 2); ctx.arc(cx + 10, cy - 40, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - 28, 7, 0.1, Math.PI - 0.1); ctx.stroke();
    } else if (!mad) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(cx - 10, cy - 40, 6, 0, Math.PI * 2); ctx.arc(cx + 10, cy - 40, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(cx - 10, cy - 40, 2.5, 0, Math.PI * 2); ctx.arc(cx + 10, cy - 40, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx, cy - 24, 7, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.moveTo(cx - 18, cy - 48); ctx.lineTo(cx - 5, cy - 42); ctx.moveTo(cx + 18, cy - 48); ctx.lineTo(cx + 5, cy - 42); ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(cx - 10, cy - 39, 3, 0, Math.PI * 2); ctx.arc(cx + 10, cy - 39, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath(); ctx.roundRect(cx - 12, cy - 28, 24, 12, 4); ctx.fill();
    }

    // White USN Coffee Mug (held calmly -> tumbling in the air!)
    const mugX = !spilled ? cx + 36 : cx + 52 + (t - 1.35) * 45;
    const mugY = !spilled ? cy - 16 : cy - 26 - Math.sin(Math.min(1, (t - 1.35) * 1.4) * Math.PI) * 55 + (t - 1.35) * 28;
    ctx.save();
    ctx.translate(mugX, mugY);
    if (spilled) ctx.rotate((t - 1.35) * 6.5);
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
    ctx.fillRect(-10, -12, 20, 24); ctx.strokeRect(-10, -12, 20, 24);
    ctx.beginPath(); ctx.arc(10, 0, 6, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
    ctx.fillStyle = '#0ea5e9'; ctx.font = '800 6px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('USN', 0, 2);
    ctx.restore();

    // Angry Shaking Fists!
    if (mad) {
      const shake = Math.sin(t * 36) * 5;
      ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx - 56, cy - 18 + shake, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 56, cy - 18 - shake, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Arcade Speech Bubble!
    if (t >= 1.75) {
      const line1 = mad ? `"I WANT SOME BUTTS!!"` : `"WHOA!! MY COFFEE!!"`;
      const line2 = mad ? `DAMMIT ${tb.callsign} — MY KHAKIS!!` : `NEGATIVE, GHOST RIDER!`;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(fx + 28, fy + 16, fw - 56, 54, 12); ctx.fill(); ctx.stroke();
      ctx.font = '900 15px Orbitron, sans-serif'; ctx.fillStyle = mad ? '#dc2626' : '#0f172a'; ctx.textAlign = 'center';
      ctx.fillText(line1, cx, fy + 39);
      ctx.font = '800 10px Orbitron, sans-serif'; ctx.fillStyle = '#334155';
      ctx.fillText(line2, cx, fy + 58);
    }

    ctx.restore(); // end clip

    // Gold Arcade Cutscene Frame Border
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 18); ctx.stroke();

    ctx.font = '900 12px Orbitron, sans-serif'; ctx.fillStyle = '#fde047'; ctx.textAlign = 'center';
    ctx.fillText('★ TOWER BUZZED — THEATER CLEARED! ★', W * 0.5, fy + fh + 24);
    ctx.restore();
    ctx.restore();
  }

  function render(frameDt = 1 / 60) {
    _flavorFrameId++;
    _flavorFrameDt = Number.isFinite(frameDt) && frameDt > 0 ? Math.min(0.08, frameDt) : 0.016;
    if (setLastRenderDt) setLastRenderDt(frameDt);
    syncDynamicCameraTransform();
    const state = getState();
    if (state && state.mode === 'playing' && state.player) {
      const _fp = state.player;
      if (_flavorPrevHeading !== null) {
        let dAng = _fp.heading - _flavorPrevHeading;
        while (dAng > Math.PI) dAng -= Math.PI * 2;
        while (dAng < -Math.PI) dAng += Math.PI * 2;
        const instRate = dAng / Math.max(0.008, _flavorFrameDt);
        const alpha = 1 - Math.exp(-10 * _flavorFrameDt);
        _flavorTurnRate += (instRate - _flavorTurnRate) * alpha;
      }
      _flavorPrevHeading = _fp.heading;
      const _corFl = getActiveCorridor();
      const _thrFl = _corFl ? getCorridorThreatInfo(_corFl, _fp.x, _fp.y) : null;
      _flavorGLoad = computeCockpitGLoad({
        turnRateRad: _flavorTurnRate,
        speedMult: (_thrFl && _thrFl.speedMult) ? _thrFl.speedMult : 1.0,
        abActive: Boolean(_fp.abActive),
        superActive: Boolean(_fp.superActive)
      });
    } else {
      _flavorPrevHeading = null;
      _flavorTurnRate = 0;
      _flavorGLoad = { displayG: 1.0, norm: 0 };
    }
    let { W, H, viewW, viewH, camZoom, baseCamZoom, DPR } = getViewport();
    if (!state || state.mode !== 'playing') {
      resetDamageSmokeState(damageSmokeState);
      resetAfterburnerTrails(fallbackTrailState);
      resetJetTrailRegistry(wingmanTrailRegistry);
      navBeaconTrails.port.length = 0;
      navBeaconTrails.stbd.length = 0;
      for (let i = 0; i < wingmanVortices.length; i++) {
        if (wingmanVortices[i].port.length > 0) clearWingtipVortexBuffer(wingmanVortices[i]);
      }
      resetFlirRadarState(flirRadarState);
      if (canvas.classList.contains('manual-aim-cursor')) {
        canvas.classList.remove('manual-aim-cursor');
      }
      if (manualAim.getState().firing) {
        manualAim.clearTriggers();
      }
    }
    if (state && (state.mode === 'story_cutscene' || state.mode === 'minigame_ninja' || state.mode === 'minigame_volleyball' || state.mode === 'minigame_oclub')) {
      if (hasPixi()) pixiVfx.syncFrame({ W, H, viewW, viewH, camZoom, dt: frameDt, time: state.time, active: false });
      if (state.mode === 'story_cutscene') { renderStoryCutscene(); return; }
      if (state.mode === 'minigame_ninja') {
        if (renderNinjaMiniGame) renderNinjaMiniGame();
        else if (ninjaMiniGame && ninjaMiniGame.render) ninjaMiniGame.render();
        return;
      }
      if (state.mode === 'minigame_volleyball') {
        if (renderVolleyballMiniGame) renderVolleyballMiniGame();
        else if (volleyballMiniGame && volleyballMiniGame.render) volleyballMiniGame.render();
        return;
      }
      if (state.mode === 'minigame_oclub') {
        if (renderOClubMiniGame) renderOClubMiniGame();
        else if (oClubMiniGame && oClubMiniGame.render) oClubMiniGame.render();
        return;
      }
    }
    const altCam = getAltCam();
    const softBoundary = getSoftBoundary();
    const engageCue = getEngageCue();
    const weakspotGlint = getWeakspotGlint();
    const runtimeSettings = getRuntimeSettings ? getRuntimeSettings() : deps.runtimeSettings;
    const activeQualityPreset = getActiveQualityPreset ? getActiveQualityPreset() : deps.activeQualityPreset;
    const gpFrame = getGamepadFrame ? getGamepadFrame() : { connected: false };

    const p = state.player;
    const _curMapRw = getCurrentMap();
    const distNM = Math.hypot(p.x, p.y) / getTheaterPxPerNm(_curMapRw.theme);
    const threat = getEffectiveThreatInfo(distNM);

    let _shakeX = 0, _shakeY = 0;
    if (!runtimeSettings || runtimeSettings.screenShake !== false) {
      if (state.screenShake > 0.2) {
        _shakeX += (Math.random() - 0.5) * state.screenShake;
        _shakeY += (Math.random() - 0.5) * state.screenShake;
      }
      if (state.camKickX || state.camKickY) {
        _shakeX += state.camKickX || 0;
        _shakeY += state.camKickY || 0;
      }
      if (altCam && altCam.verticalKickPx) {
        _shakeY += altCam.verticalKickPx;
      }
    }

    ctx.save();
    if (_shakeX || _shakeY) ctx.translate(_shakeX, _shakeY);

    drawWorldOceanAndCarrier(distNM, threat);

    // World-space combat planes
    ctx.save();
    ctx.translate(W * 0.5 - state.camX, H * 0.5 - state.camY);

    if (getSelectedAircraftCfg().hasAwacsAura && state.mode === 'playing') {
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.30)';
      ctx.fillStyle = 'rgba(6, 182, 212, 0.04)';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.beginPath(); ctx.arc(p.x, p.y, 265, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      const swAng = state.time * 3.4;
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.55)';
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(swAng) * 265, p.y + Math.sin(swAng) * 265); ctx.stroke();
      ctx.restore();
    }
    if (state.sonobuoys && state.sonobuoys.length) {
      ctx.save();
      for (const m of state.sonobuoys) {
        const pR = 14 + ((state.time * 28) % 24);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(m.x, m.y, pR, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(m.x, m.y, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (getSelectedAircraftCfg().hasEwJammer && state.mode === 'playing') {
      const ewPulse = 0.5 + 0.5 * Math.sin(state.time * 5.5);
      ctx.save();
      ctx.strokeStyle = `rgba(167, 139, 250, ${0.24 + ewPulse * 0.22})`;
      ctx.fillStyle = `rgba(139, 92, 246, ${0.04 + ewPulse * 0.03})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(p.x, p.y, 240, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    // Player aircraft shadow is now rendered as an exact cached sprite silhouette inside drawF14Tomcat().

    // Carrier CIWS Perimeter Ring (encloses full-size 1260px CVN-65 hull cleanly) + Aegis Escort CIWS Bubbles
    const _carrierCiwsVisR = getTheaterCarrierCiwsPx(_curMapRw.theme, _curMapRw.baseType);
    if (state._hasActiveBoss) {
      const lockoutPhoto = spriteReady('bossCiwsLockout') ? SPRITES.bossCiwsLockout : null;
      if (Math.abs(-state.camX) <= W * 0.85 + _carrierCiwsVisR + 120 && Math.abs(-state.camY) <= H * 0.85 + _carrierCiwsVisR + 120) {
        drawBossCiwsLockoutBubble(ctx, {
          x: 0,
          y: 0,
          r: _carrierCiwsVisR,
          time: state.time,
          photo: lockoutPhoto,
          isCarrier: true
        });
      }
      if (getCurrentMap().baseType !== 'airbase') {
        for (let ei = 0; ei < escortOffsets.length; ei++) {
          const es = escortOffsets[ei];
          const ep = getEscortPos(es, ei);
          const _cr = es.ciwsR || ESCORT_CIWS_PX;
          if (Math.abs(ep.x - state.camX) > W * 0.85 + _cr + 120 || Math.abs(ep.y - state.camY) > H * 0.85 + _cr + 120) continue;
          drawBossCiwsLockoutBubble(ctx, {
            x: ep.x,
            y: ep.y,
            r: _cr,
            time: state.time + ei * 0.9,
            photo: lockoutPhoto,
            isCarrier: false
          });
        }
      }
    } else if (state.mode !== 'catshot' && state.mode !== 'preflight') {
      ctx.save();
      ctx.strokeStyle = 'rgba(74, 222, 128, 0.34)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(0, 0, _carrierCiwsVisR, 0, Math.PI * 2);
      ctx.stroke();
      if (getCurrentMap().baseType !== 'airbase') {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.26)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 7]);
        for (let ei = 0; ei < escortOffsets.length; ei++) {
          const es = escortOffsets[ei];
          const ep = getEscortPos(es, ei);
          const _cr = es.ciwsR || ESCORT_CIWS_PX;
          if (Math.abs(ep.x - state.camX) > W * 0.75 + _cr + 60 || Math.abs(ep.y - state.camY) > H * 0.75 + _cr + 60) continue;
          ctx.strokeStyle = es.role === 'aegis' ? 'rgba(56, 189, 248, 0.34)' : 'rgba(74, 222, 128, 0.24)';
          ctx.lineWidth = es.role === 'aegis' ? 1.9 : 1.5;
          ctx.beginPath();
          ctx.arc(ep.x, ep.y, es.ciwsR || ESCORT_CIWS_PX, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
      ctx.font = '800 9px Orbitron, sans-serif';
      ctx.fillStyle = 'rgba(74, 222, 128, 0.65)';
      ctx.textAlign = 'center';
      ctx.fillText('⚓ CARRIER CIWS PERIMETER', 0, -_carrierCiwsVisR - 10);
      ctx.restore();
    }

    // Catapult Deck Crew & Jet Blast Deflector
    drawCatShotDeckCrewWorld();
    // Persistent Sea-Surface World Landmarks (e.g., Ditched Tu-95 Bear with waving Russian crew!)
    if (state.worldLandmarks && state.worldLandmarks.length) {
      const lmAlpha = (!p.superActive && p.plane === 0) ? 1.0 : 0.72;
      for (let li = 0; li < state.worldLandmarks.length; li++) {
        const lm = state.worldLandmarks[li];
        const pdx = p.x - lm.x, pdy = p.y - lm.y;
        const pRad = lm.proximityRadius || BEAR_BOSS_CONFIG.ditchedLandmark.proximityRadius;
        lm.nearPlayer = (pdx * pdx + pdy * pdy) <= pRad * pRad;
        if (Math.abs(lm.x - state.camX) > W * 0.75 + 260 || Math.abs(lm.y - state.camY) > H * 0.75 + 260) continue;
        if (lm.kind === 'ditched_bear') {
          drawDitchedBearLandmark(ctx, lm, state.time, SPRITES.bearDitched, lmAlpha);
        } else if (lm.kind === 'sunk_sokol') {
          drawSunkSokolLandmark(ctx, lm, state.time, SPRITES, lmAlpha);
        } else if (lm.kind === 'vlastitel_wreck') {
          ctx.save();
          ctx.globalAlpha = lmAlpha;
          drawVlastitelWreckLandmark(ctx, lm, SPRITES, state.time);
          ctx.restore();
        } else if (lm.kind === 'zubr_wreck') {
          ctx.save();
          ctx.globalAlpha = lmAlpha;
          drawZubrWreckLandmark(ctx, lm, SPRITES, state.time);
          ctx.restore();
        } else if (lm.kind === 'lun_wreck' || lm.kind === 'be2500_wreck') {
          ctx.save();
          ctx.globalAlpha = lmAlpha;
          drawEkranoplanWreckLandmark(ctx, lm, SPRITES, state.time);
          ctx.restore();
        } else if (lm.kind === 'vvp6_wreck' || lm.kind === 'a57_wreck') {
          ctx.save();
          ctx.globalAlpha = lmAlpha;
          drawZone4WreckLandmark(ctx, lm, SPRITES, state.time);
          ctx.restore();
        } else if (lm.kind === 'hormuz_platform_wreck') {
          ctx.save();
          ctx.globalAlpha = lmAlpha;
          drawHormuzPlatformWreckLandmark(ctx, lm, SPRITES, state.time, !!(state && state.isNightOps && !p.superActive));
          ctx.restore();
        }
      }
    }
    // PLANE 1: HARD DECK
    renderCombatPlaneWorld(0);

    // Overhead Hormuz canyon oil-pipeline trusses layered above Hard Deck (plane 0) and below Angels 20 (plane 1)
    if (getCurrentMap().theme === 'hormuz') {
      const _ovCor = getActiveCorridor();
      if (_ovCor) {
        drawCorridorOverheadSpans(ctx, _ovCor, state.camX, state.camY, W, H, state.time, {
          isNight: !!(state && state.isNightOps && !p.superActive),
          playerPlane: p.plane
        });
      }
    }

    // Parallax Volumetric Cloud Deck separating Hard Deck (500 FT) & Angels 20 (20,000 FT)!
    // Visual Altitude Cue:
    //  - On ANGELS 20 (visualPlane >= 0.5): Bright sunlit white-gold cumulus BELOW your wings + soft shadows cast on ocean/terrain!
    //  - On HARD DECK (visualPlane < 0.5): Larger, translucent cool-underbelly clouds drifting OVERHEAD above your jet!
    const altBlend = p.superActive ? 1.0 : Math.max(0, Math.min(1, altCam.camAlt));
    const cm = computeCloudLayerMetrics(altBlend, p.superActive, state.isNightOps, altCam.deckWeight);
    const _cw = state.wind || { offsetX: 0, offsetY: 0 };
    const windX = _cw.offsetX * 0.92;
    const windY = _cw.offsetY * 0.92;
    const parFactor = cm.parFactor;
    const parX = state.camX * parFactor + windX;
    const parY = state.camY * parFactor + windY;
    const cTile = 440;
    const viewCamX = state.camX - parX;
    const viewCamY = state.camY - parY;
    const cStartX = Math.floor((viewCamX - W * 0.85) / cTile) * cTile;
    const cStartY = Math.floor((viewCamY - H * 0.85) / cTile) * cTile;
    const cScale = cm.cScale;
    const cloudAlpha = cm.cloudAlpha;

    ctx.save();
    const _ch = (gx, gy, s) => {
      let n = Math.imul(gx, 374761393) + Math.imul(gy, 668265263) + Math.imul(s, 1442695041);
      n = (n ^ (n >>> 13)) * 1274126177;
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const _blitCloudSprite = (img, x, y, w, h, flipX) => {
      if (flipX) {
        ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1);
        ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
        ctx.restore();
      } else {
        ctx.drawImage(img, x - w * 0.5, y - h * 0.5, w, h);
      }
    };
    const _drawCloudOne = (rawX, rawY, w, h, variant, flipX, alphaScale) => {
      // Radial perspective parting: clouds expand gently outward around your jet as you punch through the ceiling!
      const ox = cm.radialPartScale !== 1 ? (state.camX + (rawX - state.camX) * cm.radialPartScale) : rawX;
      const oy = cm.radialPartScale !== 1 ? (state.camY + (rawY - state.camY) * cm.radialPartScale) : rawY;
      if (cm.shadowAlpha > 0.01) {
        ctx.globalAlpha = cm.shadowAlpha * alphaScale;
        _blitCloudSprite(FXCache.cloudShadows[variant], ox + 42, oy + 52, w * 1.08, h * 1.06, flipX);
      }
      const baseA = Math.min(1, cloudAlpha * alphaScale);
      if (p.superActive) {
        ctx.globalAlpha = baseA;
        _blitCloudSprite(FXCache.cloudsSuper[variant], ox, oy, w, h, flipX);
      } else {
        if (cm.underWeight > 0.01) {
          ctx.globalAlpha = baseA * cm.underWeight;
          _blitCloudSprite(FXCache.cloudsUnder[variant], ox, oy, w, h, flipX);
        }
        if (cm.topWeight > 0.01) {
          ctx.globalAlpha = baseA * cm.topWeight;
          _blitCloudSprite(FXCache.cloudsTop[variant], ox, oy, w, h, flipX);
        }
      }
    };

    const _cloudThreshold = 1 - (0.73 * (activeQualityPreset ? activeQualityPreset.cloudDensity : 1.0));
    for (let cy = cStartY; cy < viewCamY + H * 0.85 + cTile; cy += cTile) {
      const gy = Math.round(cy / cTile);
      for (let cx = cStartX; cx < viewCamX + W * 0.85 + cTile; cx += cTile) {
        const gx = Math.round(cx / cTile);
        const presence = _ch(gx, gy, 1);
        if (presence < _cloudThreshold) continue; // Natural open-sky clearings!

        const jx = (_ch(gx, gy, 2) - 0.5) * cTile * 0.92;
        const jy = (_ch(gx, gy, 3) - 0.5) * cTile * 0.92;
        const ox = cx + jx + parX;
        const oy = cy + jy + parY;

        // Wide organic size range: small wispy puffs (145px) to sweeping banks (470px)
        const szRoll = _ch(gx, gy, 4);
        const baseW = (145 + Math.pow(szRoll, 1.35) * 325) * cScale;
        const aspect = 0.56 + _ch(gx, gy, 5) * 0.28;
        const baseH = baseW * aspect;
        const variant = Math.floor(_ch(gx, gy, 6) * 3) % 3;
        const flipX = _ch(gx, gy, 7) > 0.5;
        const aScale = 0.78 + _ch(gx, gy, 8) * 0.28;

        _drawCloudOne(ox, oy, baseW, baseH, variant, flipX, aScale);

        // ~22% of cells spawn a smaller offset companion wisp to form natural cloud clusters!
        if (presence > 0.78) {
          const ang2 = _ch(gx, gy, 9) * Math.PI * 2;
          const dist2 = baseW * (0.38 + _ch(gx, gy, 10) * 0.34);
          const w2 = baseW * (0.42 + _ch(gx, gy, 11) * 0.28);
          const h2 = w2 * (0.58 + _ch(gx, gy, 12) * 0.24);
          const v2 = (variant + 1 + (Math.floor(_ch(gx, gy, 13) * 2))) % 3;
          _drawCloudOne(ox + Math.cos(ang2) * dist2, oy + Math.sin(ang2) * dist2, w2, h2, v2, !flipX, aScale * 0.85);
        }
      }
    }
    ctx.restore();

    // PLANE 2: ANGELS 20
    renderCombatPlaneWorld(1);
    if (state.mode === 'boss_death_cinematic' && state.bearDeathSeq) {
      drawBearDeathCinematic(ctx, state.bearDeathSeq, state.time, SPRITES);
    }
    if (state.mode === 'boss_death_cinematic' && state.sokolDeathSeq) {
      drawSokolDeathCinematic(ctx, state.sokolDeathSeq, state.time, SPRITES);
    }
    if (state.mode === 'boss_death_cinematic' && state.vlastitelDeathSeq) {
      drawVlastitelDeathCinematic(ctx, state.vlastitelDeathSeq, SPRITES, state.time);
    }
    if (state.mode === 'boss_death_cinematic' && state.zubrDeathSeq) {
      drawZubrDeathCinematic(ctx, state.zubrDeathSeq, SPRITES, state.time);
    }
    if (state.mode === 'boss_death_cinematic' && state.ekranoplanDeathSeq) {
      drawEkranoplanDeathCinematic(ctx, state.ekranoplanDeathSeq, SPRITES, state.time);
    }
    if (state.mode === 'boss_death_cinematic' && state.zone4DeathSeq) {
      drawZone4DeathCinematic(ctx, state.zone4DeathSeq, SPRITES, state.time);
    }
    if (state.storyMode && state.storyMode.active && state.storyMode.cougar && !state.storyMode.cougarLanded) {
      const cg = state.storyMode.cougar;
      const distToBoatNM = (Math.hypot(cg.x, cg.y) / getTheaterPxPerNm(getCurrentMap().theme)).toFixed(1);
      const escortPulse = 0.5 + 0.5 * Math.sin(state.time * 5.2);
      const nearPlayer = Math.hypot(p.x - cg.x, p.y - cg.y) < 420;
      ctx.save();
      ctx.translate(cg.x, cg.y);
      // Escort radius halo
      ctx.strokeStyle = nearPlayer ? `rgba(56, 189, 248, ${0.42 + escortPulse * 0.25})` : `rgba(251, 191, 36, ${0.35 + escortPulse * 0.2})`;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, 44 + escortPulse * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.save();
      ctx.rotate(cg.heading + Math.PI / 2);
      // Twin jet exhaust plumes
      const plLen = 14 + Math.sin(state.time * 36) * 3;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.beginPath(); ctx.ellipse(-6, 32, 3.2, plLen, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6, 32, 3.2, plLen, 0, 0, Math.PI * 2); ctx.fill();
      if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -30, -32, 60, 64);
      ctx.restore();
      ctx.font = '900 9px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = nearPlayer ? '#38bdf8' : '#fde047';
      ctx.fillText(`★ COUGAR • ${distToBoatNM} NM TO BOAT`, 0, -44);
      ctx.restore();
    }
    if (state.storyMode && state.storyMode.active && state.storyMode.iceman) {
      const ic = state.storyMode.iceman;
      const wingPulse = 0.5 + 0.5 * Math.sin(state.time * 6.0);
      ctx.save();
      ctx.translate(ic.x, ic.y);
      // Subtle cyan allied wingman halo
      ctx.strokeStyle = `rgba(56, 189, 248, ${0.32 + wingPulse * 0.22})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 36 + wingPulse * 3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.save();
      ctx.rotate(ic.heading + Math.PI / 2);
      const abLen = (ic.abOn ? 20 : 12) + Math.sin(state.time * 42) * 3.5;
      ctx.fillStyle = ic.abOn ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 146, 60, 0.7)';
      ctx.beginPath(); ctx.ellipse(-6.5, 32, 3.4, abLen, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6.5, 32, 3.4, abLen, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(240, 249, 255, 0.92)';
      ctx.beginPath(); ctx.ellipse(-6.5, 29, 1.5, abLen * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6.5, 29, 1.5, abLen * 0.45, 0, 0, Math.PI * 2); ctx.fill();
      if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -30, -32, 60, 64);
      ctx.restore();
      ctx.font = '900 9px Orbitron, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('★ ICEMAN (WINGMAN)', 0, -40);
      ctx.restore();
    }

    // Boss fight edge vignette disabled (no beat-synced visual effects)

    drawRelicPowers(ctx);

    // PLANE 3: ★ MACH 2+ SUPER PLANE
    if (p.superActive) {
      renderCombatPlaneWorld(2);
      drawPlayerFormationWorld();
    }

    if (state.mode === 'csar' && state.csar) {
      const c = state.csar;
      for (const pl of c.pilots) {
        if (pl.rescued) continue;
        ctx.save(); ctx.translate(pl.x, pl.y);
        const sway = Math.sin(state.time * 5 + pl.x) * 4;
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(sway, -8, 12, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(sway, -8, 6, Math.PI, 0); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(sway - 10, -8); ctx.lineTo(0, 6); ctx.moveTo(sway + 10, -8); ctx.lineTo(0, 6); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(0, 7, 3.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      if (c.phase !== 'eject') {
        const h = c.heli;
        ctx.save(); ctx.translate(h.x, h.y);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
        ctx.beginPath(); ctx.ellipse(18, 22, 28, 18, 0, 0, Math.PI * 2); ctx.fill();
        if (c.phase === 'hoist') {
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.75)'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.rotate(h.heading + Math.PI / 2);
        if (spriteReady('seaking')) {
          const im = SPRITES.seaking;
          const skH = 92;
          const skW = skH * (im.naturalWidth / Math.max(1, im.naturalHeight));
          drawBankedAircraftSprite(ctx, im, skW, skH, 0, {
            spriteKey: 'seaking',
            heading: h.heading + Math.PI / 2,
            time: state.time,
            theme: _frameAirframeLight.theme,
            threatLvl: _frameAirframeLight.threatLvl,
            isNightOps: !!(state && state.isNightOps),
            abOn: false,
            lightning: _frameAirframeLight.lightning,
            lightningDir: _frameAirframeLight.lightningDir
          });
        }
        ctx.restore();
      }
    }

    for (const ft of state.floatingTexts) {
      ctx.save(); ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `800 ${ft.size || 11}px Orbitron, sans-serif`; ctx.textAlign = 'center';
      fillOutlinedText(ft.text, ft.x, ft.y, ft.color, '#000000', 3.0);
      ctx.restore();
    }
    // High-Contrast Weakspot Glint Star & Rippling Domino AoE Shockwaves / Lightning Arcs
    if (state.mode === 'playing') {
      drawWeakspotGlintWorld(
        ctx,
        weakspotGlint,
        state.time,
        computeAngelsLayerVisibility(altCam.camAlt, p.superActive),
        { isTouch: isMobileTouchViewport() && !gpFrame.connected }
      );
      // FLIR Gun-Cam Rotating Radar Sweep Phosphor Returns (phase-locked to PixiPostShaders 5F)
      const _isFlirRadar = ((runtimeSettings && runtimeSettings.shaderOptics) || 'panavision') === 'flir';
      stepFlirRadarReturns(flirRadarState, {
        active: _isFlirRadar,
        time: state.time,
        dt: frameDt,
        enemies: state.enemies,
        corridor: getActiveCorridor(),
        camX: state.camX,
        camY: state.camY,
        W,
        H,
        playerPlane: p.plane,
        isSuper: Boolean(p.superActive)
      });
      if (_isFlirRadar) {
        drawFlirRadarReturns(ctx, flirRadarState, {
          time: state.time,
          camX: state.camX,
          camY: state.camY,
          W,
          H,
          fallbackSweep: !hasPixi()
        });
      }
    }
    // Pit-style Soft Restricted-Airspace Perimeter (world-space crimson exterior haze + marching dashed border)
    const _dfVis = getDevFlags();
    const _roeSoftVis = ((_dfVis && _dfVis.noRoeWall) || (state && state.storyMode && state.storyMode.active))
      ? { maxPx: Infinity, maxZone: 4 }
      : getClearedAirspaceInfo();
    if (_roeSoftVis.maxPx < Infinity) {
      drawArcadeSoftBoundaryWorld(ctx, {
        camX: state.camX,
        camY: state.camY,
        viewW: W,
        viewH: H,
        maxPx: _roeSoftVis.maxPx,
        maxZone: _roeSoftVis.maxZone,
        time: state.time,
        isOutside: softBoundary.outsideDepth > 0 || softBoundary.autopilotActive,
        fillOutlinedText
      });
    }
    ctx.restore(); // Exit World Space

    // Subdued 80s/90s hardware palette-register shift (dirty-checked so DOM only updates on level/theater change!)
    const _wPal = getActivePalette();
    const _lvlDrift = Math.min(18, Math.max(0, Math.round(((p.level || 1) - 1) * 2.5)));
    const _totHue = (_wPal.baseHue || 0) + _lvlDrift;
    const _cFilter = _totHue === 0 ? '' : `hue-rotate(${_totHue}deg) saturate(0.96)`;
    if (canvas.dataset.palFilter !== _cFilter) {
      canvas.dataset.palFilter = _cFilter;
      canvas.style.filter = _cFilter;
    }
    if (!p.superActive && _wPal.wash) {
      ctx.fillStyle = _wPal.wash;
      ctx.fillRect(0, 0, W, H);
    }
    if (state.isNightOps && !p.superActive) {
      const nvSpr = getNightVignetteSprite();
      if (nvSpr) {
        ctx.drawImage(nvSpr, 0, 0, W, H);
      }
    }
    if ((state.rasputinTintAlpha || 0) > 0.01) {
      const _raspBoss = state.enemies.find((en) => en.isMultiPartSokol && en.sokolSys && en.sokolSys.enraged);
      const _raspFlash = (_raspBoss && _raspBoss.sokolSys) ? (_raspBoss.sokolSys.wavePulseFlash || 0) : 0;
      drawRasputinScreenTint(ctx, W, H, state.time, state.rasputinTintAlpha, _raspFlash, state.bossBeatPulse || 0);
    }
    // Screen-space Super Plane golden vignette (cached offscreen!)
    if (p.superActive) {
      BgCache.blitSuperVignette();
    }
    // Brief (~140ms) translucent Panavision anamorphic glint cue centered over active weakspot spark
    if (state.mode === 'playing') {
      drawWeakspotGlintScreenCue(ctx, weakspotGlint, {
        W,
        H,
        camX: state.camX,
        camY: state.camY,
        angelsVis: computeAngelsLayerVisibility(altCam.camAlt, p.superActive)
      });
    }

    // Always-on Home Bearing Beacon back to home base
    drawCarrierHomeBeacon(distNM);
    drawBossGuidanceArrow();
    // Off-screen blue TEXACO 11 directional indicator when tanker is active & off-screen
    if (state.mode === 'playing' && state.texaco && !state.texaco.completed) {
      const tx = state.texaco;
      const sx = W * 0.5 + (tx.x - state.camX);
      const sy = H * 0.5 + (tx.y - state.camY);
      const pad = 54;
      if (sx < pad || sx > W - pad || sy < pad || sy > H - pad) {
        const ang = Math.atan2(sy - H * 0.5, sx - W * 0.5);
        const ix = Math.max(pad, Math.min(W - pad, W * 0.5 + Math.cos(ang) * (W * 0.44)));
        const iy = Math.max(pad + 28, Math.min(H - pad - 24, H * 0.5 + Math.sin(ang) * (H * 0.42)));
        const dTxNM = (Math.hypot(tx.x - p.x, tx.y - p.y) / getTheaterPxPerNm(getCurrentMap().theme)).toFixed(1);
        ctx.save();
        ctx.translate(ix, iy);
        ctx.fillStyle = 'rgba(8, 25, 48, 0.90)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(-48, -14, 96, 28, 6); ctx.fill(); ctx.stroke();
        ctx.font = '900 8.5px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText(`TEXACO 11 ${dTxNM}NM`, 0, 1);
        ctx.restore();
      }
    }
    // Rock-steady Screen-Space Cockpit HUD & Cloud-Punch Lens Veil (unaffected by altitude dive zoom!)
    const _worldW = W, _worldH = H, _worldZoom = camZoom;
    W = viewW / baseCamZoom;
    H = viewH / baseCamZoom;
    if (setViewport) setViewport({ W, H });
    ctx.save();
    ctx.setTransform(DPR * baseCamZoom, 0, 0, DPR * baseCamZoom, 0, 0);

    if (state.mode === 'playing') {
      drawAltitudeAtmosphereGrade(ctx, W, H, altCam.camAlt, p.superActive, state.isNightOps);
      if (altCam.cloudPunchAlpha > 0.01) {
        drawCloudPunchVeil(ctx, W, H, altCam.cloudPunchAlpha, altCam.cloudPunchDir, state.time, state.isNightOps);
      }
      drawArcadeEngageCueOverlay(ctx, W, H, engageCue, state.time, {
        avoidTopBanner: (softBoundary.lolNopeTimer > 0.05) || (!p.superActive && p.fuel <= 10 && p.fuel > 0)
      });
      drawArcadeSoftBoundaryOverlay(ctx, W, H, softBoundary, state.time);
    }

    drawGlideslopeHudCue(distNM);
    if (state.mode === 'playing' && state.multiKill && state.multiKill.count >= 2 && state.multiKill.timer > 0) {
      const mk = state.multiKill;
      const pct = Math.max(0, Math.min(1, mk.timer / Math.max(0.1, mk.maxTimer)));
      const bw = 208, bh = 42;
      const bx = W - bw - 14, by = 82;
      ctx.save();
      ctx.fillStyle = 'rgba(7, 15, 30, 0.88)';
      ctx.strokeStyle = mk.tierColor || '#fde047';
      ctx.lineWidth = mk.flash > 0.1 ? 2.6 : 1.6;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();
      ctx.font = '900 11px Orbitron, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = mk.tierColor || '#fde047';
      ctx.fillText(`${mk.count}× ${mk.tierLabel}`, bx + 10, by + 16);
      ctx.font = '700 9px Orbitron, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(`+${Math.round((mk.mult - 1) * 100)}% PTS/XP`, bx + bw - 10, by + 16);
      // Countdown bar
      ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
      ctx.fillRect(bx + 10, by + 26, bw - 20, 6);
      ctx.fillStyle = pct < 0.28 ? '#f43f5e' : (mk.tierColor || '#fde047');
      ctx.fillRect(bx + 10, by + 26, (bw - 20) * pct, 6);
      ctx.restore();
    }
    drawCatShotOverlay();
    // Escalating BINGO FUEL Warning (starts at <= 10%, flashes faster as it nears 0%)
    if (state.mode === 'playing' && !p.superActive && p.fuel <= 10 && p.fuel > 0) {
      const urgency = 1 - (p.fuel / 10); // 0.0 at 10% -> 1.0 near 0%
      const freq = 6 + urgency * 20;
      const flashOn = Math.sin(state.time * freq) > -0.15;
      if (flashOn) {
        ctx.save();
        // Subtle red cockpit edge vignette pulse when critically low
        ctx.strokeStyle = `rgba(244, 63, 94, ${(0.25 + urgency * 0.55).toFixed(2)})`;
        ctx.lineWidth = 6 + urgency * 10;
        ctx.strokeRect(0, 0, W, H);

        const bw = 270, bh = 52;
        const bx = W * 0.5 - bw * 0.5;
        const by = 124;
        ctx.fillStyle = urgency > 0.55 ? 'rgba(159, 18, 57, 0.94)' : 'rgba(127, 29, 29, 0.88)';
        ctx.strokeStyle = urgency > 0.55 ? '#fde047' : '#fb7185';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();

        ctx.font = '900 22px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        fillOutlinedText('⚠ BINGO ⚠', W * 0.5, by + 25, '#fef08a', '#881337', 4.0);

        ctx.font = '800 10px Orbitron, sans-serif';
        ctx.fillStyle = '#fecdd3';
        ctx.fillText(`FUEL CRITICAL: ${p.fuel.toFixed(1)}% — RTB IMMEDIATELY!`, W * 0.5, by + 43);
        ctx.restore();
      }
    }

    // Subtle 1986 F-14 Cockpit Edge Avionics HUD (Mach, G-Load, Altitude + FLIR/VHS stamps)
    if (state.mode === 'playing' && p) {
      const _rtCfg = typeof getRuntimeSettings === 'function' ? getRuntimeSettings() : null;
      const _qPresHud = typeof getActiveQualityPreset === 'function' ? getActiveQualityPreset() : null;
      if (!_qPresHud || _qPresHud.id !== 'eco') {
        const _hudCor = getActiveCorridor();
        const _hudThr = _hudCor ? getCorridorThreatInfo(_hudCor, p.x, p.y) : null;
        const _hudSpdMult = (_hudThr && _hudThr.speedMult) ? _hudThr.speedMult : 1.0;
        const _hudMach = (p.superActive ? 2.15 : (p.abActive ? 1.48 : 0.86)) * _hudSpdMult;
        const _hudAcCfg = getSelectedAircraftCfg();
        drawCockpitEdgeHud(ctx, {
          W,
          H,
          time: state.time,
          mach: _hudMach,
          displayG: _flavorGLoad.displayG,
          altBlend: Math.max(0, Math.min(1, altCam.camAlt || 0)),
          superActive: Boolean(p.superActive),
          abActive: Boolean(p.abActive),
          opticsMode: (_rtCfg && _rtCfg.shaderOptics) || 'panavision',
          isNight: Boolean(state.isNightOps),
          isGlassCannon: Boolean(_hudAcCfg && _hudAcCfg.isGlassCannon),
          speedDmgMult: Number.isFinite(p.speedDmgMult) ? p.speedDmgMult : 1.0
        });
      }
    }

    // Floating Virtual Flight Stick visual for mobile/touch play (pure CSS pixels under thumb)
    if (pointer.active && state.mode === 'playing') {
      const dx = pointer.x - pointer.startX;
      const dy = pointer.y - pointer.startY;
      const d = Math.hypot(dx, dy);
      const maxR = 46;
      const kx = pointer.startX + (d > maxR ? (dx / d) * maxR : dx);
      const ky = pointer.startY + (d > maxR ? (dy / d) * maxR : dy);
      ctx.save();
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pointer.startX, pointer.startY, maxR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.beginPath(); ctx.arc(kx, ky, 18, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    W = _worldW; H = _worldH; camZoom = _worldZoom;
    if (setViewport) setViewport({ W, H, camZoom });
    ctx.setTransform(DPR * camZoom, 0, 0, DPR * camZoom, 0, 0);

    if (state.mode === 'playing' && state.player) {
      const _aimDraw = manualAim.getState();
      if (_aimDraw.active) {
        const _pSX = W * 0.5 + (state.player.x - state.camX);
        const _pSY = H * 0.5 + (state.player.y - state.camY);
        if (!hasPixi()) {
          drawFallbackPipper(ctx, _aimDraw, _pSX, _pSY, state.camX, state.camY, W, H, state.time, state.player.superActive);
        }
        if (!state.player.superActive) {
          drawPipperAltTag(ctx, _aimDraw, W, H, state.time, state.camX, state.camY);
        }
      }
    }

    if (state.mode === 'towerBuzz') {
      drawTowerBuzzCutscene();
    }
    ctx.restore();

    if (hasPixi()) {
      const _rtPost = typeof getRuntimeSettings === 'function' ? getRuntimeSettings() : null;
      const _curAcCfg = getSelectedAircraftCfg();
      const _curPlayerSc = p
        ? computePlayerAltitudeScale(p.visualPlane, altCam.camAlt, p.superActive, altCam.deckWeight)
        : 1;
      const _curBankScaleX = computePlayerBankScaleX(p);
      const _curDmgRatio = p
        ? Math.max(0, Math.min(1, 1 - p.hp / Math.max(1, p.maxHp)))
        : 0;
      const _nozInfo = resolveAircraftNozzles(_curAcCfg, p ? (p.wingSweep || 0) : 0);
      const _isPropwash = _nozInfo.exhaustKind === 'propwash';

      const _pfCor = getActiveCorridor();
      const _pfCorThr = (_pfCor && p) ? getCorridorThreatInfo(_pfCor, p.x, p.y) : null;
      const _pfMachSpd = (_pfCorThr && _pfCorThr.speedMult) ? _pfCorThr.speedMult : 1.0;
      const _pfSamLock = (state.hormuzTactics && state.hormuzTactics.samLockProgress) || 0;
      const _pfNearWall = state._corridorNearWall ? 0.58 : 0;
      const _pfLowHp = (p && p.maxHp > 0 && p.hp < p.maxHp * 0.28) ? 0.52 : 0;
      const _pfMachWarp = (p && p.superActive)
        ? 0.92
        : ((p && p.abActive) ? (_isPropwash ? 0.28 : 0.78) : (_pfMachSpd > 1.06 ? Math.min(0.68, (_pfMachSpd - 1.0) * 1.45) : 0));
      const _pfHeatHaze = (p && p.superActive)
        ? (_isPropwash ? 0.42 : 0.85)
        : ((p && p.abActive) ? (_isPropwash ? 0.26 : 0.72) : (_pfMachSpd > 1.08 ? 0.34 : (_isPropwash ? 0.08 : 0.14)));

      // Anchor heat-haze ripple strictly aft behind the calibrated tailpipe / prop-wash wake, never overlapping the jet
      const _hazeDist = (_nozInfo.exhaustY + (_isPropwash ? 50 : 48)) * _curPlayerSc;
      const _hazeX = p ? (p.x - Math.cos(p.heading) * _hazeDist) : state.camX;
      const _hazeY = p ? (p.y - Math.sin(p.heading) * _hazeDist) : state.camY;
      const _pfJetU = p ? ((_hazeX - state.camX + _shakeX) / Math.max(1, W) + 0.5) : 0.5;
      const _pfJetV = p ? ((_hazeY - state.camY + _shakeY) / Math.max(1, H) + 0.5) : 0.5;

      pixiVfx.syncFrame({
        W, H, viewW, viewH, camZoom,
        dt: frameDt,
        time: state.time,
        camX: state.camX,
        camY: state.camY,
        shakeX: _shakeX,
        shakeY: _shakeY,
        state,
        aircraftId: _curAcCfg.id,
        aircraftCfg: _curAcCfg,
        playerScale: _curPlayerSc,
        bankScaleX: _curBankScaleX,
        damageRatio: _curDmgRatio,
        gForce: _flavorGLoad.norm,
        wind: state.wind || null,
        hasNapalmWake: Boolean(state.relicOptSet && state.relicOptSet.napalm_wake),
        aim: manualAim.getState(),
        angelsVis: computeAngelsLayerVisibility(altCam.camAlt, p.superActive),
        sourceCanvas: canvas,
        postFx: {
          clockTime: state.time,
          gradeMode: resolveTheaterGradeMode({
            theme: getCurrentMap().theme || 'ocean',
            isNight: Boolean(state.isNightOps),
            superActive: Boolean(p && p.superActive)
          }),
          gradeStrength: 0.88,
          bloomLift: state.isNightOps ? 0.28 : 0.22,
          nightFactor: state.isNightOps ? 1.0 : 0.0,
          machWarp: _pfMachWarp,
          heatHaze: _pfHeatHaze,
          dangerPulse: Math.max(_pfSamLock, _pfNearWall, _pfLowHp),
          superGlow: (p && p.superActive) ? 1.0 : 0.0,
          jetScreenU: _pfJetU,
          jetScreenV: _pfJetV,
          opticsMode: (_rtPost && _rtPost.shaderOptics) || 'panavision',
          gForce: _flavorGLoad.norm,
          altBlend: Math.max(0, Math.min(1, altCam.camAlt || 0)),
          scanlinesEnabled: _rtPost ? (_rtPost.scanlines !== false) : true
        },
        active: state.mode === 'playing' || state.mode === 'catshot' || state.mode === 'csar'
      });
    }
  }

  return {
    drawF14Tomcat,
    drawOrganicShipWake,
    drawMiG28,
    drawWorldOceanAndCarrier,
    renderCombatPlaneWorld,
    drawPlayerFormationWorld,
    drawGlideslopeHudCue,
    drawCarrierHomeBeacon,
    drawBossGuidanceArrow,
    drawTowerBuzzCutscene,
    emitShellCasing,
    resetFlavorVfx,
    getFlirRadarState: () => flirRadarState,
    render
  };
}
