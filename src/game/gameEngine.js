// Coronado Cowboys Core Engine (extracted for Vite + PixiJS WebGL Renderer)
import {
  isMobileTouchViewport,
  resolveActiveScheme,
  normalizeControlSettings,
  computeCameraZoom,
  getGlyphs
} from '../input/controlSchemes.js';
import { createGamepadManager } from '../input/gamepadManager.js';
import {
  createManualAimController,
  getViewportWorldBounds,
  rayToViewportEdge,
  resolveManualGunTargets
} from '../input/manualAimController.js';
import { createMenuNavigator } from '../input/menuNavigator.js';
import {
  drawJetSlewChevron,
  drawPipperAltTag,
  drawFallbackPipper
} from "../input/pipperRenderer.js";
import { createSaveService, GRAPHICS_QUALITY_PRESETS } from "../platform/saveService.js";
import { createPlatformBridge } from "../platform/platformBridge.js";
import { createAudioManager } from "../audio/audioManager.js";
import { createFXCache } from "../engine/fxCache.js";
import { createRealWorldGeo } from "../engine/realWorldGeo.js";
import {
  getBossMaxRadius,
  clampBossSpawnPos,
  enforceBossAirspaceBoundary,
  selectZoneBossToSpawn
} from "../engine/bossBounds.js";
import {
  createSpawnDirectorState,
  recordDirectorKill,
  tickSpawnDirector,
  computeArcadeSpawnPlan
} from "../engine/spawnDirector.js";
import {
  ENEMY_FIRE_CONFIG,
  pushEnemyBullet,
  fireEnemyWeapon
} from "../engine/enemyFireSystem.js";
import {
  computeAircraftTreeBonuses,
  computePilotTalentBonuses,
  computePilotAircraftSynergy
} from "../engine/progressionCalc.js";
import {
  createSpawnedEnemy,
  enforceEnemyMinZoneBoundary
} from "../engine/enemySpawner.js";
import {
  renderGreenieBoardHTML,
  computeApproachLineup as computeCarrierApproachLineup,
  evaluateCarrierTrap as evaluateCarrierTrapGrade
} from "../engine/carrierOps.js";
import { createRelicSimulation } from "../engine/relicSimulation.js";
import {
  ALTITUDE_CONFIG,
  getPlaneTimeScale,
  getPlaneDelta,
  isPlaneTimeDilated,
  getSwapCooldownProgress
} from "../engine/altitudeSystem.js";
import {
  CARD_RARITIES,
  GRAIL_CAPSTONES,
  createInflightCardMods,
  createInflightCapstones,
  getCardRerollStatus,
  consumeCardReroll,
  dealInflightCardHand,
  applyInflightCardChoice
} from "../engine/inflightCardsSystem.js";
import { createPitHubController } from "../pit/pitHubView.js";
import {
  SECONDARY_ORDNANCE_CONFIG,
  getAirframeMunitionPlanePolicy,
  canMunitionTargetEnemy,
  computeSecondarySalvoPlan,
  getSecondaryDetonationProfile
} from "../engine/secondaryOrdnanceSystem.js";
import {
  getBallisticManeuver,
  computeBallisticPlan
} from "../engine/ballisticManeuverSystem.js";
import {
  swapRemove,
  countLivingEnemies,
  selectNearestEnemies,
  clearBulletsInRadius
} from "../engine/entityUtils.js";
import {
  BEAR_BOSS_CONFIG,
  initBearBossState,
  syncBearTurretWorldPositions,
  getAliveBearTurrets,
  getTurretDamageStage,
  getBearHullDamageStage,
  findClosestLivingBearTurret,
  resolveBearHit,
  stepBearBossBehavior,
  computeBearDeathPose,
  computeEnrageTransformState
} from "../engine/bearBossSystem.js";
import {
  PLAYTEST_WALL_ENABLED,
  PLAYTEST_MAX_LEVEL_IDX,
  isDevOverrideActive,
  isDemoModeActive,
  isStoryModeUnlockedForPlayer,
  shouldAllowUnlockPastLevel1,
  isTheaterUnlockedForPlayer,
  clampSelectedMapIdx,
  shouldLoopLevel1OnClear,
  normalizeDemoOwnedAircraft,
  getDemoVisibleAircraft,
  grantNextDemoAircraft,
  resetDemoLevelState
} from "../engine/playtestWall.js";
import { renderRelicPowersWorld } from "../vfx/relicRenderer.js";
import {
  SOKOL_BOSS_CONFIG,
  initSokolBossState,
  syncSokolTurretWorldPositions,
  getAliveSokolTurrets,
  getSokolTurretDamageStage,
  getSokolHullDamageStage,
  getSokolBgmPlaybackRate,
  findNearestAliveSokolTurret,
  resolveSokolHit,
  stepSokolBossBehavior,
  stepSokolWaves,
  computeSokolDeathPose
} from "../engine/sokolBossSystem.js";
import {
  drawBearBossVisuals,
  drawBearFlatSpinVortex,
  drawDitchedBearLandmark,
  drawBearDeathCinematic
} from "../vfx/bearBossRenderer.js";
import {
  drawSokolBossVisuals,
  drawSokolWaves,
  drawRasputinScreenTint,
  drawSokolDeathCinematic,
  drawSunkSokolLandmark
} from "../vfx/sokolBossRenderer.js";
import {
  VLASTITEL_BOSS_CONFIG,
  initVlastitelBossState,
  getAliveVlastitelSubsystems,
  getVlastitelSubsystemStage,
  findNearestAliveVlastitelSubsystem,
  resolveVlastitelHit,
  damageVlastitelGasMine,
  stepVlastitelBossBehavior,
  computeVlastitelDeathPose
} from "../engine/vlastitelBossSystem.js";
import {
  drawVlastitelBossVisuals,
  drawVlastitelDeathCinematic,
  drawVlastitelWreckLandmark
} from "../vfx/vlastitelBossRenderer.js";
import {
  ZUBR_BOSS_CONFIG,
  initZubrBossState,
  getAliveZubrSubsystems,
  getZubrSubsystemStage,
  findNearestAliveZubrSubsystem,
  resolveZubrHit,
  damageZubrSeaMine,
  stepZubrBossBehavior,
  computeZubrDeathPose
} from "../engine/zubrBossSystem.js";
import {
  drawZubrBossVisuals,
  drawZubrDeathCinematic,
  drawZubrWreckLandmark
} from "../vfx/zubrBossRenderer.js";
import {
  EKRANOPLAN_BOSS_CONFIG,
  getEkranoplanConfig,
  initEkranoplanBossState,
  getAliveEkranoplanSubsystems,
  getEkranoplanSubsystemStage,
  findNearestAliveEkranoplanSubsystem,
  resolveEkranoplanHit,
  damageEkranoplanCryoMine,
  stepEkranoplanBossBehavior,
  computeEkranoplanDeathPose
} from "../engine/ekranoplanBossSystem.js";
import {
  drawEkranoplanBossVisuals,
  drawEkranoplanCryoMines,
  drawEkranoplanDeathCinematic,
  drawEkranoplanWreckLandmark
} from "../vfx/ekranoplanBossRenderer.js";
import {
  drawBossShotBeatLighting,
  drawBossParticleBeatLighting,
  drawSokolWaveBeatLighting
} from "../vfx/bossBeatLighting.js";
import {
  getSunSheenSprite,
  getMoonSheenSprite,
  getNightVignetteSprite
} from "../vfx/screenGlowCache.js";
import { drawTowerBuzzWorldGuide } from "../vfx/towerBuzzRenderer.js";
import {
  drawBossCiwsLockoutBubble,
  enforcePlayerBossCiwsLockout,
  getVertrepCooldownSec
} from "../vfx/bossCiwsLockout.js";
import {
  getSpriteShadowCanvas,
  computeAltitudeShadowStyle,
  computeBankTransform25D,
  drawSpriteSilhouetteShadow,
  drawBankedAircraftSprite
} from "../vfx/spriteBankShadow.js";
import {
  ALTITUDE_CAMERA_CFG,
  createAltitudeCameraState,
  computeFlightDeckProximity,
  stepAltitudeCameraState,
  computePlayerAltitudeScale,
  getAltitudeSpeedMultiplier,
  computeCloudLayerMetrics,
  computeAngelsLayerVisibility,
  drawAltitudeAtmosphereGrade,
  drawCloudPunchVeil
} from "../engine/altitudeCamera.js";
import { stepRelativeKeyboardSteering } from "../engine/keyboardSteering.js";
import {
  createArcadeBoundaryState,
  clampDistNMToClearedAirspace,
  stepArcadeSoftBoundary,
  drawArcadeSoftBoundaryWorld,
  drawArcadeSoftBoundaryOverlay
} from "../engine/arcadeSoftBoundary.js";
import {
  createArcadeEngageCueState,
  stepArcadeEngageCue,
  drawArcadeEngageCueOverlay
} from "../engine/arcadeEngageCue.js";
import {
  WEAKSPOT_GLINT_CFG,
  createWeakspotGlintState,
  evaluateWeakspotGlintShot,
  evaluateWeakspotGlintTouchTap,
  triggerWeakspotGlintPop,
  stepWeakspotGlintState,
  drawWeakspotGlintWorld
} from "../engine/weakspotGlint.js";
import {
  THEATER_PALETTES,
  MAPS,
  PAX_LAND_POLY,
  SAFE_ZONE_NM,
  SAFE_ZONE_PX,
  ESCORT_CIWS_PX,
  getThreatInfo,
  PLANE_CFG,
  UPGRADE_POOL
} from "../data/theaters.js";
import { UI_ICONS, getRelicIconSvg } from "../data/icons.js";
import {
  BOSS_RELICS,
  LEVEL1_EPIC_BOSS_KEYS,
  STAGE_BOSSES,
  SURFACE_BOSSES_OCEAN,
  SURFACE_BOSSES_LAND,
  STAGE_BOSSES_L2,
  SURFACE_BOSSES_L2,
  STAGE_BOSSES_L3,
  SURFACE_BOSSES_L3,
  STAGE_BOSSES_L4,
  SURFACE_BOSSES_L4,
  STAGE_BOSSES_L5,
  SURFACE_BOSSES_L5,
  STAGE_BOSSES_L6,
  SURFACE_BOSSES_L6
} from "../data/bosses.js";
import {
  HANGAR_UPGRADES,
  AIRCRAFT_SYSTEM_SKINS,
  AIRCRAFT,
  AIRCRAFT_TREES
} from "../data/aircraft.js";
import {
  SPECIALTIES,
  BUILTIN_PILOTS,
  PILOT_TALENT_TREES,
  SQUADRON_BENCHMARKS,
  defaultPilotRecord
} from "../data/pilots.js";
import { renderLeaderboardTable } from "../ui/leaderboardView.js";
import { renderShadowbox } from "../ui/shadowboxView.js";
import { createSettingsView } from "../ui/settingsView.js";
import {
  STORY_CHAPTERS,
  getStoryChapterById,
  isStoryChapterUnlocked,
  computeStoryMissionGrade,
  pickBestStoryGrade,
  summarizeStoryCampaign,
  formatStoryDuration
} from "../data/storyMissions.js";
import {
  wrapCanvasText,
  stepIcemanWingman,
  computeNinjaGrade,
  computeVolleyballGrade,
  computeOClubGrade
} from "../story/storyHelpers.js";

export function startCoronadoGame(pixiVfx, services = {}) {
  const saveService = services.saveService || createSaveService();
  const platformBridge = services.platformBridge || createPlatformBridge();
  let runtimeSettings = saveService.loadSettings();
  const hasPixi = () => Boolean(pixiVfx && pixiVfx.ready);
  let _lastRenderDt = 1 / 60;

      // ============================================================
      // CANVAS & VIEWPORT
      // ============================================================
      const canvas = document.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      let viewW = window.innerWidth;
      let viewH = window.innerHeight;
      let baseCamZoom = computeCameraZoom(viewW, viewH, isMobileTouchViewport());
      let altCam = createAltitudeCameraState(1);
      let softBoundary = createArcadeBoundaryState();
      let engageCue = createArcadeEngageCueState();
      let weakspotGlint = createWeakspotGlintState();
      let camZoom = baseCamZoom;
      let W = viewW / camZoom;
      let H = viewH / camZoom;
      // ============================================================
      // ENGINE PERFORMANCE CONFIG & PRE-BAKED FX CACHE (FUTURE-READY)
      // ============================================================
      const ENGINE_CFG = {
        maxDpr: 1.5,
        renderScales: [1, 0.75, 0.5],
        slowFrameMs: 22,
        fastFrameMs: 14,
        stepDownFrames: 45,
        stepUpFrames: 180,
        maxParticles: 150,
        maxShockwaves: 24,
        maxFloatingTexts: 22,
        maxTracers: 64,
        maxEnemyBullets: ENEMY_FIRE_CONFIG.maxEnemyBullets,
        maxPickups: 110,
        hudRefreshInterval: 0.085
      };

      const FXCache = createFXCache();
      // THEATER_PALETTES imported from ../data/theaters.js

      function getActivePalette() {
        const cm = (typeof getCurrentMap === 'function') ? getCurrentMap() : { theme: 'ocean' };
        return THEATER_PALETTES[cm.theme] || THEATER_PALETTES.ocean;
      }

      // Offscreen backdrop cache: rebuilds ocean, sunset glow/disc, and super vignette only on resize, theater, level, or zone change
      const BgCache = (() => {
        const oceanC = document.createElement('canvas');
        const sunC = document.createElement('canvas');
        const vigC = document.createElement('canvas');
        const bossVigC = document.createElement('canvas');
        let oceanKey = '';
        let sunKey = '';
        let vigKey = '';
        let bossVigKey = '';

        function invalidate() { oceanKey = ''; sunKey = ''; vigKey = ''; bossVigKey = ''; }

        function ensureOcean(w, h, topCol, botCol, weirdHueDeg) {
          const k = `${w}x${h}|${topCol}|${botCol}|${weirdHueDeg}`;
          if (oceanKey === k) return oceanC;
          oceanC.width = Math.max(1, w);
          oceanC.height = Math.max(1, h);
          const g = oceanC.getContext('2d');
          g.save();
          if (weirdHueDeg !== 0) g.filter = `hue-rotate(${weirdHueDeg}deg) saturate(${(1 + Math.abs(weirdHueDeg) / 420).toFixed(2)})`;
          const grad = g.createLinearGradient(0, 0, 0, h);
          grad.addColorStop(0, topCol);
          grad.addColorStop(1, botCol);
          g.fillStyle = grad;
          g.fillRect(0, 0, w, h);
          g.restore();
          oceanKey = k;
          return oceanC;
        }

        const ZONE_SUN_THEMES = {
          0: null, // Safe Zone: default warm golden Pacific sunset
          1: { sunInner: 'rgba(253, 224, 71, 0.55)', sunMid: 'rgba(249, 115, 22, 0.28)', disc0: '#fef08a', disc1: '#f97316', disc2: '#dc2626', stripe: 'rgba(69, 10, 10, 0.42)' },
          2: { sunInner: 'rgba(56, 189, 248, 0.62)', sunMid: 'rgba(37, 99, 235, 0.30)', disc0: '#e0f2fe', disc1: '#38bdf8', disc2: '#1d4ed8', stripe: 'rgba(15, 23, 42, 0.48)' },
          3: { sunInner: 'rgba(232, 121, 249, 0.64)', sunMid: 'rgba(147, 51, 234, 0.32)', disc0: '#fae8ff', disc1: '#e879f9', disc2: '#7e22ce', stripe: 'rgba(30, 10, 56, 0.50)' },
          4: { sunInner: 'rgba(244, 63, 94, 0.72)', sunMid: 'rgba(159, 18, 57, 0.36)', disc0: '#ffe4e6', disc1: '#f43f5e', disc2: '#881337', stripe: 'rgba(24, 5, 12, 0.56)' },
          super: { sunInner: 'rgba(254, 249, 195, 0.78)', sunMid: 'rgba(251, 146, 60, 0.38)', disc0: '#ffffff', disc1: '#fde047', disc2: '#ea580c', stripe: 'rgba(67, 20, 7, 0.42)' }
        };

        function ensureSun(w, h, pal, weirdHueDeg, zoneLvl = 0, isSuper = false) {
          const sh = Math.max(1, Math.ceil(h * 0.55));
          const zKey = isSuper ? 'super' : Math.min(4, Math.max(0, zoneLvl || 0));
          const zTheme = ZONE_SUN_THEMES[zKey] || pal;
          const k = `${w}x${sh}|${zKey}|${zTheme.disc0}|${zTheme.disc2}`;
          if (sunKey === k) return sunC;
          sunC.width = Math.max(1, w);
          sunC.height = sh;
          const g = sunC.getContext('2d');
          g.clearRect(0, 0, w, sh);
          g.save();
          const sunX = w * 0.5;
          const sunR = Math.min(w, h) * 0.21;
          const sunGlow = g.createRadialGradient(sunX, -10, sunR * 0.15, sunX, -10, sunR * 2.15);
          sunGlow.addColorStop(0, zTheme.sunInner);
          sunGlow.addColorStop(0.45, zTheme.sunMid);
          sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          g.fillStyle = sunGlow;
          g.fillRect(0, 0, w, sh);

          g.save();
          g.beginPath(); g.arc(sunX, 12, sunR * 0.5, 0, Math.PI * 2); g.clip();
          const discGrad = g.createLinearGradient(0, 0, 0, sunR * 0.7);
          discGrad.addColorStop(0, zTheme.disc0);
          discGrad.addColorStop(0.6, zTheme.disc1);
          discGrad.addColorStop(1, zTheme.disc2);
          g.fillStyle = discGrad;
          g.fillRect(sunX - sunR, 0, sunR * 2, sunR);
          g.fillStyle = zTheme.stripe;
          for (let sy = 16; sy < sunR * 0.65; sy += 10) g.fillRect(sunX - sunR, sy, sunR * 2, 2.8);
          g.restore();
          g.restore();
          sunKey = k;
          return sunC;
        }

        function ensureVig(w, h) {
          const k = `${w}x${h}`;
          if (vigKey === k) return vigC;
          vigC.width = Math.max(1, w);
          vigC.height = Math.max(1, h);
          const g = vigC.getContext('2d');
          g.clearRect(0, 0, w, h);
          const vig = g.createRadialGradient(w * 0.5, h * 0.5, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
          vig.addColorStop(0, 'rgba(253, 224, 71, 0.1)');
          vig.addColorStop(0.55, 'rgba(239, 68, 68, 0.08)');
          vig.addColorStop(1, 'rgba(15, 23, 42, 0.32)');
          g.fillStyle = vig;
          g.fillRect(0, 0, w, h);
          vigKey = k;
          return vigC;
        }

        function ensureBossVig(w, h) {
          const k = `${w}x${h}`;
          if (bossVigKey === k) return bossVigC;
          bossVigC.width = Math.max(1, w);
          bossVigC.height = Math.max(1, h);
          const g = bossVigC.getContext('2d');
          g.clearRect(0, 0, w, h);
          const vg = g.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.34, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
          vg.addColorStop(0, 'rgba(0,0,0,0)');
          vg.addColorStop(1, 'rgba(244, 63, 94, 1)');
          g.fillStyle = vg;
          g.fillRect(0, 0, w, h);
          bossVigKey = k;
          return bossVigC;
        }

        return {
          invalidate,
          blitBackdrop(threat, isSuper) {
            const pal = getActivePalette();
            const pLvl = (state && state.player) ? (state.player.level || 1) : 1;
            const weirdHueDeg = Math.min(32, Math.max(0, Math.round((pLvl - 1) * 4.5)));
            const topCol = isSuper ? '#1e1038' : (threat.lvl >= 3 ? threat.seaTop : pal.seaTop);
            const botCol = isSuper ? '#091632' : (threat.lvl >= 3 ? threat.seaBot : pal.seaBot);
            const cw = Math.max(1, Math.round(viewW));
            const ch = Math.max(1, Math.round(viewH));
            ctx.drawImage(ensureOcean(cw, ch, topCol, botCol, weirdHueDeg), 0, 0, W, H);
            ctx.drawImage(ensureSun(cw, ch, pal, weirdHueDeg, threat.lvl, isSuper), 0, 0, W, Math.ceil(H * 0.55));
          },
          blitSuperVignette() {
            const cw = Math.max(1, Math.round(viewW));
            const ch = Math.max(1, Math.round(viewH));
            ctx.drawImage(ensureVig(cw, ch), 0, 0, W, H);
          },
          blitBossVignette(alpha) {
            if (alpha <= 0.01) return;
            const cw = Math.max(1, Math.round(viewW));
            const ch = Math.max(1, Math.round(viewH));
            ctx.save();
            ctx.setTransform(DPR * camZoom, 0, 0, DPR * camZoom, 0, 0);
            ctx.globalAlpha = Math.min(0.45, alpha);
            ctx.drawImage(ensureBossVig(cw, ch), 0, 0, W, H);
            ctx.restore();
          }
        };
      })();

      // Fast outlined canvas text (replaces expensive shadowBlur!)
      function fillOutlinedText(text, x, y, fill, stroke = '#000000', lineWidth = 3.2) {
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
        ctx.lineWidth = lineWidth;
        ctx.strokeStyle = stroke;
        ctx.strokeText(text, x, y);
        ctx.fillStyle = fill;
        ctx.fillText(text, x, y);
      }

      let renderScaleIdx = 0;
      let frameTimeEma = 16.67;
      let slowFrameStreak = 0;
      let fastFrameStreak = 0;
      let DPR = Math.min(window.devicePixelRatio || 1, ENGINE_CFG.maxDpr);

      function syncDynamicCameraTransform() {
        const isFlightZoomMode = Boolean(state && (state.mode === 'playing' || state.mode === 'catshot' || state.mode === 'preflight'));
        const zMult = isFlightZoomMode ? (altCam.zoomMult || 1.0) : 1.0;
        camZoom = baseCamZoom * zMult;
        W = viewW / camZoom;
        H = viewH / camZoom;
        ctx.setTransform(DPR * camZoom, 0, 0, DPR * camZoom, 0, 0);
      }

      function applyCanvasScale() {
        const baseDpr = Math.min(window.devicePixelRatio || 1, ENGINE_CFG.maxDpr);
        DPR = Math.max(0.5, baseDpr * ENGINE_CFG.renderScales[renderScaleIdx]);
        canvas.width = Math.max(1, Math.floor(viewW * DPR));
        canvas.height = Math.max(1, Math.floor(viewH * DPR));
        canvas.style.width = viewW + 'px';
        canvas.style.height = viewH + 'px';
        syncDynamicCameraTransform();
      }

      let activeQualityPreset = GRAPHICS_QUALITY_PRESETS.high;
      function applyGraphicsQuality(qualityId = 'high') {
        const key = typeof qualityId === 'string' ? qualityId.toLowerCase() : 'high';
        const preset = GRAPHICS_QUALITY_PRESETS[key] || GRAPHICS_QUALITY_PRESETS.high;
        activeQualityPreset = preset;
        ENGINE_CFG.maxDpr = preset.maxDpr;
        ENGINE_CFG.maxParticles = Math.max(48, Math.round(150 * preset.vfxScale));
        ENGINE_CFG.maxShockwaves = Math.max(10, Math.round(24 * preset.vfxScale));
        ENGINE_CFG.maxTracers = Math.max(32, Math.round(64 * preset.vfxScale));
        renderScaleIdx = 0;
        applyCanvasScale();
        BgCache.invalidate();
        if (pixiVfx && typeof pixiVfx.setQualityPreset === 'function') {
          pixiVfx.setQualityPreset(preset);
        }
      }

      function noteFrameTime(frameDt) {
        if (!state || state.mode !== 'playing') return;
        const ms = frameDt * 1000;
        if (ms > 120) return; // ignore tab-switch spikes
        frameTimeEma = frameTimeEma * 0.9 + ms * 0.1;
        if (frameTimeEma > ENGINE_CFG.slowFrameMs) {
          slowFrameStreak++;
          fastFrameStreak = 0;
          if (slowFrameStreak >= ENGINE_CFG.stepDownFrames && renderScaleIdx < ENGINE_CFG.renderScales.length - 1) {
            renderScaleIdx++;
            slowFrameStreak = 0;
            applyCanvasScale();
          }
        } else if (frameTimeEma < ENGINE_CFG.fastFrameMs) {
          fastFrameStreak++;
          slowFrameStreak = 0;
          if (fastFrameStreak >= ENGINE_CFG.stepUpFrames && renderScaleIdx > 0) {
            renderScaleIdx--;
            fastFrameStreak = 0;
            applyCanvasScale();
          }
        } else {
          slowFrameStreak = Math.max(0, slowFrameStreak - 1);
          fastFrameStreak = Math.max(0, fastFrameStreak - 1);
        }
      }

      function resizeCanvas() {
        viewW = window.innerWidth;
        viewH = window.innerHeight;
        baseCamZoom = computeCameraZoom(viewW, viewH, isMobileTouchViewport());
        applyCanvasScale();
        BgCache.invalidate();
        if (typeof manualAim !== 'undefined' && manualAim) {
          const st = manualAim.getState();
          st.screenX = Math.max(0, Math.min(W, st.screenX));
          st.screenY = Math.max(0, Math.min(H, st.screenY));
        }
        if (altSwapBtn) {
          altSwapBtn.classList.toggle('hidden', !(sessionUnlocks.altitude && isMobileTouchViewport() && !gpFrame.connected));
        }
        if (typeof syncMobileGunPadUI === 'function') syncMobileGunPadUI();
        if (state && state.mode === 'title') render();
      }

      // ============================================================
      // 90s ARCADE PIXEL-ART SPRITE ATLAS
      // ============================================================
      const SPRITE_URLS = {
        f14: "assets/sprite_f14.png",
        f14Night: "assets/sprite_f14_night.png",
        f14Swept: "assets/sprite_f14_swept.png",
        f14SweptNight: "assets/sprite_f14_swept_night.png",
        f14Belly: "assets/sprite_f14_belly.png",
        f18: "assets/sprite_f18.png",
        a6: "assets/sprite_a6.png",
        mig28: "assets/sprite_mig28.png",
        boss: "assets/sprite_boss.png",
        carrier: "assets/sprite_carrier.png",
        carrierNight: "assets/sprite_carrier_night.png",
        bossCiwsLockout: "assets/boss_ciws_lockout.png",
        bear: "assets/sprite_bear.png",
        bearBoss: "assets/sprite_bear_boss.png",
        bearEnraged: "assets/sprite_bear_enraged.png",
        bearDitched: "assets/sprite_bear_ditched.png",
        bearTurret: "assets/sprite_bear_turret.png",
        bearTurretDamaged: "assets/sprite_bear_turret_damaged.png",
        bearTurretDestroyed: "assets/sprite_bear_turret_destroyed.png",
        sokolBoss: "assets/sprite_sokol_boss.png",
        sokolRasputin: "assets/sprite_sokol_rasputin.png",
        sokolSunk: "assets/sprite_sokol_sunk.png",
        sokolTurret: "assets/sprite_sokol_turret.png",
        sokolTurretDamaged: "assets/sprite_sokol_turret_damaged.png",
        sokolTurretDestroyed: "assets/sprite_sokol_turret_destroyed.png",
        sokolWaveA: "assets/sprite_sokol_wave_a.png",
        sokolWaveB: "assets/sprite_sokol_wave_b.png",
        vlastitelBoss: "assets/sprite_vlastitel_boss.png",
        vlastitelBabaYaga: "assets/sprite_vlastitel_babayaga.png",
        vlastitelWreck: "assets/sprite_vlastitel_wreck.png",
        zubrBoss: "assets/sprite_zubr_boss.png",
        zubrMatryoshka: "assets/sprite_zubr_matryoshka.png",
        zubrWreck: "assets/sprite_zubr_wreck.png",
        matryoshkaSkiff: "assets/sprite_matryoshka_skiff.png",
        tarantul: "assets/sprite_tarantul.png",
        lunBoss: "assets/sprite_lun_boss.png",
        lunZmey: "assets/sprite_lun_zmey.png",
        lunWreck: "assets/sprite_lun_wreck.png",
        be2500Boss: "assets/sprite_be2500_boss.png",
        be2500Frost: "assets/sprite_be2500_frost.png",
        be2500Wreck: "assets/sprite_be2500_wreck.png",
        foxbat: "assets/sprite_foxbat.png",
        buran: "assets/sprite_buran.png",
        kosmos: "assets/sprite_kosmos.png",
        sidewinder: "assets/sprite_sidewinder.png",
        sparrow: "assets/sprite_sparrow.png",
        phoenix: "assets/sprite_phoenix.png",
        seaking: "assets/sprite_seaking.png",
        bmp: "assets/sprite_bmp.png",
        tank: "assets/sprite_tank.png",
        groundBoss: "assets/sprite_ground_boss.png",
        frigate: "assets/sprite_frigate.png",
        moskva: "assets/sprite_moskva.png",
        flanker: "assets/sprite_flanker.png",
        foxhound: "assets/sprite_foxhound.png",
        berkut: "assets/sprite_berkut.png",
        freestyle: "assets/sprite_freestyle.png",
        skyking: "assets/sprite_skyking.png",
        escort: "assets/sprite_escort.png",
        escortNight: "assets/sprite_escort_night.png",
        f18Night: "assets/sprite_f18_night.png",
        a6Night: "assets/sprite_a6_night.png",
        ea6bNight: "assets/sprite_ea6b_night.png",
        f35Night: "assets/sprite_f35_night.png",
        f22Night: "assets/sprite_f22_night.png",
        sr71Night: "assets/sprite_sr71_night.png",
        s4saucerNight: "assets/sprite_s4saucer_night.png",
        seakingNight: "assets/sprite_seaking_night.png",
        skykingNight: "assets/sprite_skyking_night.png",
        mig28Night: "assets/sprite_mig28_night.png",
        bearNight: "assets/sprite_bear_night.png",
        frigateNight: "assets/sprite_frigate_night.png",
        foxbatNight: "assets/sprite_foxbat_night.png",
        buranNight: "assets/sprite_buran_night.png",
        kosmosNight: "assets/sprite_kosmos_night.png",
        moskvaNight: "assets/sprite_moskva_night.png",
        trawler: "assets/sprite_trawler.png",
        trawlerNight: "assets/sprite_trawler_night.png",
        e2c: "assets/sprite_e2c.png",
        e2cNight: "assets/sprite_e2c_night.png",
        s3b: "assets/sprite_s3b.png",
        s3bNight: "assets/sprite_s3b_night.png",
        x29: "assets/sprite_x29.png",
        x29Night: "assets/sprite_x29_night.png",
        ac130: "assets/sprite_ac130.png",
        ac130Night: "assets/sprite_ac130_night.png",
        backfire: "assets/sprite_backfire.png",
        backfireNight: "assets/sprite_backfire_night.png",
        mainstay: "assets/sprite_mainstay.png",
        mainstayNight: "assets/sprite_mainstay_night.png",
        typhoon: "assets/sprite_typhoon.png",
        typhoonNight: "assets/sprite_typhoon_night.png",
        tbilisi: "assets/sprite_tbilisi.png",
        tbilisiNight: "assets/sprite_tbilisi_night.png",
        zubr: "assets/sprite_zubr.png",
        zubrNight: "assets/sprite_zubr_night.png",
        ferret: "assets/sprite_ferret.png",
        ferretNight: "assets/sprite_ferret_night.png",
        ka50: "assets/sprite_ka50.png",
        ka50Night: "assets/sprite_ka50_night.png",
        su34: "assets/sprite_su34.png",
        su34Night: "assets/sprite_su34_night.png",
        mig144: "assets/sprite_mig144.png",
        mig144Night: "assets/sprite_mig144_night.png",
        blackjack: "assets/sprite_blackjack.png",
        blackjackNight: "assets/sprite_blackjack_night.png",
        fishbed: "assets/sprite_fishbed.png",
        fishbedNight: "assets/sprite_fishbed_night.png",
        flogger: "assets/sprite_flogger.png",
        floggerNight: "assets/sprite_flogger_night.png",
        frogfoot: "assets/sprite_frogfoot.png",
        frogfootNight: "assets/sprite_frogfoot_night.png",
        hind: "assets/sprite_hind.png",
        hindNight: "assets/sprite_hind_night.png",
        ekranoplan: "assets/sprite_ekranoplan.png",
        ekranoplanNight: "assets/sprite_ekranoplan_night.png",
        flankerNight: "assets/sprite_flanker_night.png",
        foxhoundNight: "assets/sprite_foxhound_night.png",
        berkutNight: "assets/sprite_berkut_night.png",
        tankNight: "assets/sprite_tank_night.png",
        halo: "assets/sprite_halo.png",
        tunguska: "assets/sprite_tunguska.png",
        mriya: "assets/sprite_mriya.png",
        obj279: "assets/sprite_obj279.png",
        firefox: "assets/sprite_firefox.png",
        tsar86: "assets/sprite_tsar86.png",
        f35: "assets/sprite_f35.png",
        lun: "assets/sprite_lun.png",
        felon: "assets/sprite_felon.png",
        oscar: "assets/sprite_oscar.png",
        tu2000: "assets/sprite_tu2000.png",
        ulyanovsk: "assets/sprite_ulyanovsk.png",
        f22: "assets/sprite_f22.png",
        mig41: "assets/sprite_mig41.png",
        s400: "assets/sprite_s400.png",
        katyusha: "assets/sprite_katyusha.png",
        ea6b: "assets/sprite_ea6b.png",
        sr71: "assets/sprite_sr71.png",
        s4saucer: "assets/sprite_s4saucer.png",
        ufo_scout: "assets/sprite_ufo_scout.png",
        ufo_heavy: "assets/sprite_ufo_heavy.png",
        alien_harvester: "assets/sprite_alien_harvester.png",
        alien_crystal: "assets/sprite_alien_crystal.png",
        alien_mothership: "assets/sprite_alien_mothership.png",
        haloNight: "assets/sprite_halo_night.png",
        tunguskaNight: "assets/sprite_tunguska_night.png",
        mriyaNight: "assets/sprite_mriya_night.png",
        obj279Night: "assets/sprite_obj279_night.png",
        firefoxNight: "assets/sprite_firefox_night.png",
        tsar86Night: "assets/sprite_tsar86_night.png",
        bmpNight: "assets/sprite_bmp_night.png",
        groundBossNight: "assets/sprite_ground_boss_night.png",
        lunNight: "assets/sprite_lun_night.png",
        felonNight: "assets/sprite_felon_night.png",
        oscarNight: "assets/sprite_oscar_night.png",
        tu2000Night: "assets/sprite_tu2000_night.png",
        ulyanovskNight: "assets/sprite_ulyanovsk_night.png",
        mig41Night: "assets/sprite_mig41_night.png",
        s400Night: "assets/sprite_s400_night.png",
        katyushaNight: "assets/sprite_katyusha_night.png",
        freestyleNight: "assets/sprite_freestyle_night.png",
        ufo_scoutNight: "assets/sprite_ufo_scout_night.png",
        ufo_heavyNight: "assets/sprite_ufo_heavy_night.png",
        alien_harvesterNight: "assets/sprite_alien_harvester_night.png",
        alien_crystalNight: "assets/sprite_alien_crystal_night.png",
        alien_mothershipNight: "assets/sprite_alien_mothership_night.png",
        lmHotelDel: "assets/landmark_hotel_del.png",
        lmSdStadium: "assets/landmark_sd_stadium.png",
        lmPointLoma: "assets/landmark_point_loma.png",
        lmEmbarcadero: "assets/landmark_embarcadero.png"
      };
      const PORTRAIT_URLS = {
        maverick:  "assets/portrait_maverick.png",
        iceman:    "assets/portrait_iceman.png",
        viper:     "assets/portrait_viper.png",
        hollywood: "assets/portrait_hollywood.png",
        sparks:    "assets/portrait_sparks.png",
        paddles:   "assets/portrait_paddles.png",
        ghost:     "assets/portrait_ghost.png",
        spooky:    "assets/portrait_spooky.png"
      };
      const SPRITES = {};
      Object.keys(SPRITE_URLS).forEach((k) => {
        const img = new Image();
        img.src = SPRITE_URLS[k];
        SPRITES[k] = img;
      });
      function spriteReady(key) {
        const im = SPRITES[key];
        return im && im.complete && im.naturalWidth > 0;
      }
      const PORTRAIT_IMGS = {};
      Object.keys(PORTRAIT_URLS).forEach((k) => {
        const img = new Image();
        img.src = PORTRAIT_URLS[k];
        PORTRAIT_IMGS[k] = img;
      });
      function portraitReady(key) {
        const im = PORTRAIT_IMGS[key];
        return im && im.complete && im.naturalWidth > 0;
      }

      // ============================================================
      // 90s TOP GUN MIDI SCORE + CLASSIC 90s ARCADE SFX ENGINE
      // ============================================================
      const AudioFX = createAudioManager({
        bgmElement: document.getElementById("bgmAudio"),
        saveService,
        isPlaying: () => Boolean(state && state.mode === "playing")
      });
      // MAPS imported from ../data/theaters.js
      let selectedMapIdx = 0;
      function getCurrentMap() { return MAPS[selectedMapIdx] || MAPS[0]; }

      // ============================================================
      // REAL-WORLD GEOGRAPHIC PROJECTION + LIVE OSM OVERPASS STREAMER
      // & PROCEDURAL 90s ARCADE TERRAIN STYLER
      // ============================================================
      const RealWorldGeo = createRealWorldGeo({
        getCtx: () => ctx,
        getViewport: () => ({ W, H }),
        getState: () => state,
        getFXCache: () => FXCache,
        getSprites: () => SPRITES,
        spriteReady,
        canLandAtBase,
        fillOutlinedText,
        isLiveOverpassAllowed: () => Boolean(saveService.loadSettings().allowLiveOverpass)
      });

      // ============================================================
      // STAGE BOSSES (1 UNIQUE COLD WAR / SECRET SOVIET BOSS PER STAGE!)
      // ============================================================
      // ============================================================
      // CLASSIFIED BOSS RELICS (UNIQUE DROPPABLE BOSS TROPHIES!)
      // Extensible registry: every boss can drop a signature sortie-stacking tech relic.
      // ============================================================
      // BOSS_RELICS imported from ../data/bosses.js


      function hasRelic(id) { return !!(state && state.relics && state.relics[id]); }
      function getRelicOpt(id) { return (state && state.relics && typeof state.relics[id] === 'string') ? state.relics[id] : null; }
      function hasRelicOpt(optKey) { return !!(state && state.relicOptSet && state.relicOptSet[optKey]); }
      function getRelicOptCfg(relicId, optKey) {
        const rel = BOSS_RELICS[relicId];
        if (!rel || !rel.options) return null;
        return rel.options.find(o => o.key === optKey) || null;
      }
      function createRelicFxState() {
        return {
          timers: {
            decoy: 4.5, orbital: 3.0, overPulse: 0.4, sonar: 2.5, droneShot: 0.9,
            ciws: 0.25, nukeTick: 0.2, flak: 1.2, empChaff: 2.5, gravWell: 3.5,
            repulsor: 2.0, astralNova: 4.0, omegaCd: 2.5, napalmDrop: 0.1,
            abMissileCd: 0, machBoomCd: 0, echoShot: 0.45, mirrorTick: 0.15
          },
          decoys: [], firePools: [], wells: [], chaff: [], arcs: [], beams: [],
          aegisCd: 0, bulletTime: 0, bulletTimeCd: 0,
          stealthTimer: 0, stealthReady: false,
          hoverShield: 0, hoverShieldMax: 0, hoverShieldCd: 0,
          killCounter: 0, hitCounter: 0, burstCounter: 0, crAccum: 0,
          phaseDashTimer: 0, evadeSpeedTimer: 0, omegaBeamTimer: 0,
          droneAngle: 0, trailHist: []
        };
      }
      // Level 1 boss tables & PAX_LAND_POLY imported from ../data/bosses.js & ../data/theaters.js

      function isOceanAt(x, y) {
        const cm = getCurrentMap();
        if (cm.theme === 'ocean') return true;
        if (cm.theme === 'coronado') return RealWorldGeo.isWaterAt(x, y);
        if (cm.theme === 'pax') return !RealWorldGeo.pointInPoly(x, y, PAX_LAND_POLY);
        return false;
      }

      // AWACS ROE Cleared-Airspace Corridor: locks outer zones until current zone's Air & Naval bosses are splashed!
      function getClearedAirspaceInfo() {
        if (!state) return { maxZone: 1, maxNM: 15.6, maxPx: 15.6 * 140, lockedNext: 2 };
        const z1Done = !!(state.bossDefeatedStages[1] && state.surfaceBossDefeatedStages[1]);
        if (!z1Done) return { maxZone: 1, maxNM: 15.6, maxPx: 15.6 * 140, lockedNext: 2 };
        const z2Done = !!(state.bossDefeatedStages[2] && state.surfaceBossDefeatedStages[2]);
        if (!z2Done) return { maxZone: 2, maxNM: 35.6, maxPx: 35.6 * 140, lockedNext: 3 };
        const z3Done = !!(state.bossDefeatedStages[3] && state.surfaceBossDefeatedStages[3]);
        if (!z3Done) return { maxZone: 3, maxNM: 75.6, maxPx: 75.6 * 140, lockedNext: 4 };
        return { maxZone: 4, maxNM: Infinity, maxPx: Infinity, lockedNext: null };
      }

      function getActiveRoeMaxPx() {
        const df = getDevFlags();
        if ((df && df.noRoeWall) || (state && state.storyMode && state.storyMode.active)) return Infinity;
        return getClearedAirspaceInfo().maxPx;
      }

      function getEffectiveThreatInfo(distNM) {
        return getThreatInfo(clampDistNMToClearedAirspace(distNM, getActiveRoeMaxPx(), 140));
      }

      // Levels 2-6 boss tables & epic scaling imported from ../data/bosses.js

      function updateRelicsHudStrip() {
        const strip = document.getElementById('relicsHudStrip');
        if (!strip) return;
        const rels = (state && state.relics) ? Object.keys(state.relics).filter(k => state.relics[k] && BOSS_RELICS[k]) : [];
        strip.classList.toggle('hidden', rels.length === 0);
        if (!rels.length) { strip.innerHTML = ''; return; }
        strip.innerHTML = rels.map(id => {
          const r = BOSS_RELICS[id];
          const optKey = getRelicOpt(id);
          const opt = optKey ? getRelicOptCfg(id, optKey) : null;
          const lbl = opt ? `${r.short.split(' ')[0]}: ${opt.short}` : r.short;
          const tip = opt ? `${r.name} [${opt.name}]: ${opt.desc}` : `${r.name}: ${r.desc}`;
          const col = (opt && opt.color) || r.color || '#fbbf24';
          const ico = getRelicIconSvg(optKey || id, 'w-2.5 h-2.5');
          return `<span title="${tip.replace(/"/g, '&quot;')}" style="border-color:${col};color:${col}" class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/90 border font-arcade text-[7px] font-black leading-none">${ico}<span>${lbl}</span></span>`;
        }).join('');
      }

      function getStageBossCfg(stageLvl) {
        const th = getCurrentMap().theme;
        if (th === 'area51') return STAGE_BOSSES_L6[stageLvl];
        if (th === 'chinalake') return STAGE_BOSSES_L5[stageLvl];
        if (th === 'pax') return STAGE_BOSSES_L4[stageLvl];
        if (th === 'miramar') return STAGE_BOSSES_L3[stageLvl];
        if (th === 'coronado') return STAGE_BOSSES_L2[stageLvl];
        return STAGE_BOSSES[stageLvl];
      }

      function getSurfaceBossCfg(stageLvl, x, y) {
        const th = getCurrentMap().theme;
        if (th === 'area51') return SURFACE_BOSSES_L6[stageLvl];
        if (th === 'chinalake') return SURFACE_BOSSES_L5[stageLvl];
        if (th === 'pax') return SURFACE_BOSSES_L4[stageLvl];
        if (th === 'miramar') return SURFACE_BOSSES_L3[stageLvl];
        if (th === 'coronado') return SURFACE_BOSSES_L2[stageLvl];
        return isOceanAt(x, y) ? SURFACE_BOSSES_OCEAN[stageLvl] : SURFACE_BOSSES_LAND[stageLvl];
      }

      // ============================================================
      // PERSISTENT CARRIER VAULT & HANGAR INVENTORY
      // ============================================================
      // ============================================================
      // 1986 U.S. NAVY AVIONICS VECTOR ICON LIBRARY (ZERO EMOJI CLUTTER)
      // ============================================================
      // UI_ICONS imported from ../data/icons.js
      function getUiIcon(key) {
        if (key === 'wingman') {
          try {
            const _acI = (typeof getSelectedAircraftCfg === 'function') ? getSelectedAircraftCfg() : null;
            if (_acI && _acI.id === 's4') {
              return '<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none"><defs><radialGradient id="s4OrbG" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="#ffffff"/><stop offset="45%" stop-color="#34d399"/><stop offset="100%" stop-color="#06b6d4" stop-opacity="0"/></radialGradient></defs><circle cx="12" cy="12" r="10" fill="url(#s4OrbG)"/><circle cx="12" cy="12" r="6.2" stroke="#6ee7b7" stroke-width="1.3" stroke-dasharray="3 2"/><circle cx="12" cy="12" r="3.4" fill="#ecfdf5"/></svg>';
            }
            const _spKey = _acI && (_acI.spriteKey || _acI.sprite || _acI.id);
            const _spUrl = (_spKey && typeof SPRITE_URLS !== 'undefined' && SPRITE_URLS[_spKey]) ? SPRITE_URLS[_spKey] : null;
            if (_spUrl) {
              return `<img src="${_spUrl}" alt="${_acI.name || 'Wingman'}" class="w-5 h-5 object-contain inline-block" style="image-rendering:pixelated">`;
            }
          } catch (_) {}
        }
        return UI_ICONS[key] || UI_ICONS.vulcan;
      }
      function setMuteIcon(muted) {
        if (muteIcon) muteIcon.innerHTML = muted ? UI_ICONS.audioOff : UI_ICONS.audioOn;
      }

      // HANGAR_UPGRADES & AIRCRAFT_SYSTEM_SKINS imported from ../data/aircraft.js

      function getAircraftSystemSkin(acId = null) {
        const id = acId || getSelectedAircraftCfg().id;
        return AIRCRAFT_SYSTEM_SKINS[id] || AIRCRAFT_SYSTEM_SKINS.f14;
      }

      // SPECIALTIES & BUILTIN_PILOTS imported from ../data/pilots.js

      // ============================================================
      // CARRIER AIR WING AIRCRAFT INVENTORY (EXTENSIBLE REGISTRY)
      // ============================================================
      // AIRCRAFT imported from ../data/aircraft.js

      function getDevFlags() {
        if (typeof profileStore === 'undefined' || !profileStore || !profileStore.devMode) return null;
        return profileStore.devFlags || null;
      }
      function getOwnedAircraft() {
        const df = getDevFlags();
        if (df && df.unlockAllAircraft) return AIRCRAFT.map(a => a.id);
        profileStore.ownedAircraft = normalizeDemoOwnedAircraft(profileStore.ownedAircraft);
        return profileStore.ownedAircraft;
      }

      // Progressive Zero-Spoiler Unlocks (gated past Level 1 by Demo Mode wall unless Dev Mode is active):
      function isLevel2Unlocked() {
        if (!shouldAllowUnlockPastLevel1(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level2Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.indian_ocean) return true;
        return false;
      }
      function isLevel3Unlocked() {
        if (!shouldAllowUnlockPastLevel1(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level3Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.coronado) return true;
        return false;
      }
      function isLevel4Unlocked() {
        if (!shouldAllowUnlockPastLevel1(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level4Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.miramar) return true;
        return false;
      }
      function isLevel5Unlocked() {
        if (!shouldAllowUnlockPastLevel1(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level5Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.pax_river) return true;
        return false;
      }
      function isLevel6Unlocked() {
        if (!shouldAllowUnlockPastLevel1(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level6Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.china_lake) return true;
        return false;
      }
      function getMaxUnlockedMapIdx() {
        if (isLevel6Unlocked()) return 5;
        if (isLevel5Unlocked()) return 4;
        if (isLevel4Unlocked()) return 3;
        if (isLevel3Unlocked()) return 2;
        if (isLevel2Unlocked()) return 1;
        return 0;
      }
      function getVisibleAircraft() {
        const df = getDevFlags();
        if (df && df.unlockAllAircraft) return AIRCRAFT.slice();
        if (isDemoModeActive(typeof profileStore !== 'undefined' ? profileStore : null)) {
          return getDemoVisibleAircraft(getOwnedAircraft(), AIRCRAFT);
        }
        const byId = (ids) => ids.map(id => AIRCRAFT.find(a => a.id === id)).filter(Boolean);
        if (profile && profile.clearedMaps && profile.clearedMaps.area51) return AIRCRAFT.slice();
        if (isLevel6Unlocked()) return byId(['f14', 'f18', 'a6', 'ea6b', 'f35', 'f22', 'sr71', 's4']);
        if (isLevel5Unlocked()) return byId(['f14', 'f18', 'a6', 'ea6b', 'f35', 'f22', 'sr71']);
        if (isLevel4Unlocked()) return byId(['f14', 'f18', 'a6', 'ea6b', 'f35', 'sr71']);
        if (isLevel3Unlocked()) return byId(['f14', 'f18', 'a6', 'ea6b']);
        return isLevel2Unlocked() ? byId(['f14', 'f18', 'ea6b']) : byId(['f14']);
      }
      function getVisiblePilots() {
        const df = getDevFlags();
        if (df && df.unlockAllPilots) return BUILTIN_PILOTS.slice();
        if (isLevel6Unlocked()) return BUILTIN_PILOTS.slice();
        if (isLevel5Unlocked()) return BUILTIN_PILOTS.slice(0, 7);
        if (isLevel4Unlocked()) return BUILTIN_PILOTS.slice(0, 6);
        if (isLevel3Unlocked()) return [BUILTIN_PILOTS[0], BUILTIN_PILOTS[1], BUILTIN_PILOTS[2], BUILTIN_PILOTS[4]];
        return isLevel2Unlocked() ? [BUILTIN_PILOTS[0], BUILTIN_PILOTS[1]] : [BUILTIN_PILOTS[0]];
      }
      function unlockCoronadoAndHornet() {
        profileStore.level2Unlocked = true;
        const owned = getOwnedAircraft();
        if (!owned.includes('f18')) profileStore.ownedAircraft = [...owned, 'f18'];
        if (!profile.freeMissilePickByAc) profile.freeMissilePickByAc = {};
        if (!hasFittedMissileTree('f18')) profile.freeMissilePickByAc.f18 = true;
        profile.selectedAircraft = 'f18';
        _acCacheKey = '';
        selectedMapIdx = 1;
        profile.currentCampaignIdx = 1;
        saveProfile();
      }
      function unlockMiramarAndIntruder() {
        profileStore.level2Unlocked = true;
        profileStore.level3Unlocked = true;
        const owned = getOwnedAircraft();
        if (!owned.includes('a6')) profileStore.ownedAircraft = [...owned, 'a6'];
        if (!profile.freeMissilePickByAc) profile.freeMissilePickByAc = {};
        if (!hasFittedMissileTree('a6')) profile.freeMissilePickByAc.a6 = true;
        profile.selectedAircraft = 'a6';
        _acCacheKey = '';
        selectedMapIdx = 2;
        profile.currentCampaignIdx = 2;
        saveProfile();
      }
      function unlockPaxAndF35() {
        profileStore.level2Unlocked = true;
        profileStore.level3Unlocked = true;
        profileStore.level4Unlocked = true;
        const owned = getOwnedAircraft();
        if (!owned.includes('f35')) profileStore.ownedAircraft = [...owned, 'f35'];
        if (!profile.freeMissilePickByAc) profile.freeMissilePickByAc = {};
        if (!hasFittedMissileTree('f35')) profile.freeMissilePickByAc.f35 = true;
        profile.selectedAircraft = 'f35';
        _acCacheKey = '';
        selectedMapIdx = 3;
        profile.currentCampaignIdx = 3;
        saveProfile();
      }
      function unlockChinaLakeAndF22() {
        profileStore.level2Unlocked = true;
        profileStore.level3Unlocked = true;
        profileStore.level4Unlocked = true;
        profileStore.level5Unlocked = true;
        const owned = getOwnedAircraft();
        if (!owned.includes('f22')) profileStore.ownedAircraft = [...owned, 'f22'];
        if (!profile.freeMissilePickByAc) profile.freeMissilePickByAc = {};
        if (!hasFittedMissileTree('f22')) profile.freeMissilePickByAc.f22 = true;
        profile.selectedAircraft = 'f22';
        _acCacheKey = '';
        selectedMapIdx = 4;
        profile.currentCampaignIdx = 4;
        saveProfile();
      }
      function unlockArea51AndS4() {
        profileStore.level2Unlocked = true;
        profileStore.level3Unlocked = true;
        profileStore.level4Unlocked = true;
        profileStore.level5Unlocked = true;
        profileStore.level6Unlocked = true;
        const owned = getOwnedAircraft();
        if (!owned.includes('s4')) profileStore.ownedAircraft = [...owned, 's4'];
        if (!profile.freeMissilePickByAc) profile.freeMissilePickByAc = {};
        if (!hasFittedMissileTree('s4')) profile.freeMissilePickByAc.s4 = true;
        profile.selectedAircraft = 's4';
        _acCacheKey = '';
        selectedMapIdx = 5;
        profile.currentCampaignIdx = 5;
        saveProfile();
      }

      // ============================================================
      // PER-AIRCRAFT DUAL WEAPON UPGRADE TREES (GUNS & MISSILES)
      // Extensible registry: F-14A active now, F/A-18C & A-6E plug in later!
      // ============================================================
      // AIRCRAFT_TREES imported from ../data/aircraft.js

      function getAircraftTreeOwned(acId = 'f14') {
        if (!profile.aircraftTrees) profile.aircraftTrees = {};
        const _treeRef = AIRCRAFT_TREES[acId] || AIRCRAFT_TREES.f14;
        const defaultNode = (_treeRef && _treeRef.guns && _treeRef.guns[0]) ? _treeRef.guns[0].id : 'g1_rotary';
        if (!profile.aircraftTrees[acId]) profile.aircraftTrees[acId] = { [defaultNode]: true };
        profile.aircraftTrees[acId][defaultNode] = true;
        return profile.aircraftTrees[acId];
      }

      function hasFittedMissileTree(acId = 'f14') {
        const owned = getAircraftTreeOwned(acId);
        if (acId === 'f18') return !!(owned.h_m1_aim9x || owned.h_m1_amraam);
        if (acId === 'a6') return !!(owned.a_m1_zuni || owned.a_m1_maverick);
        if (acId === 'f35') return !!(owned.f_m1_aim9x || owned.f_m1_aim120d);
        if (acId === 'f22') return !!(owned.r_m1_aim9x || owned.r_m1_aim260);
        if (acId === 'ea6b') return !!(owned.e_m1_harm || owned.e_m1_shrike);
        if (acId === 'sr71') return !!(owned.sr_m1_falcon || owned.sr_m1_paint);
        if (acId === 's4')    return !!(owned.s_m1_foo || owned.s_m1_tachyon);
        if (acId === 'e2c')   return !!(owned.e2_m1_relay || owned.e2_m1_aps);
        if (acId === 's3b')   return !!(owned.s3_m1_mk46 || owned.s3_m1_mav);
        if (acId === 'x29')   return !!(owned.x2_m1_9x || owned.x2_m1_vec);
        if (acId === 'ac130') return !!(owned.ac_m1_105 || owned.ac_m1_pods);
        return !!(owned.m1_sidewinder || owned.m1_sparrow);
      }

      let _acBonusCache = {};
      function invalidateAircraftBonusCache() { _acBonusCache = {}; }
      function getAircraftTreeBonuses(acId = 'f14') {
        if (_acBonusCache[acId]) return _acBonusCache[acId];
        const _res = _computeAircraftTreeBonuses(acId);
        _acBonusCache[acId] = _res;
        return _res;
      }
      function _computeAircraftTreeBonuses(acId = 'f14') {
        return computeAircraftTreeBonuses(acId, getAircraftTreeOwned(acId));
      }

      let _acCacheKey = '';
      let _acCacheVal = AIRCRAFT[0];
      function getSelectedAircraftCfg() {
        const id = (profile && profile.selectedAircraft) || 'f14';
        const owned = getOwnedAircraft();
        const k = id + '|' + owned.join(',');
        if (_acCacheKey === k) return _acCacheVal;
        const validId = owned.includes(id) ? id : 'f14';
        _acCacheVal = AIRCRAFT.find(a => a.id === validId) || AIRCRAFT[0];
        _acCacheKey = k;
        return _acCacheVal;
      }


      // ============================================================
      // PERMANENT PILOT TALENT TREES (DIABLO 2 / WOW STYLE BUILDS)
      // Managed strictly between sorties in the Ready Room! Free Respec anytime.
      // ============================================================
      // PILOT_TALENT_TREES imported from ../data/pilots.js

      function getPilotTotalTalentPoints(pd = null) {
        const p = pd || getSelectedPilotData();
        const clears = Object.keys(p.clearedMaps || {}).length;
        return 1 + Math.max(0, (p.level || 1) - 1) + clears;
      }
      function getPilotSpentTalentPoints(pd = null) {
        const p = pd || getSelectedPilotData();
        const t = p.pilotTalents || {};
        let sum = 0;
        for (const k in t) sum += (t[k] || 0);
        return sum;
      }
      function getPilotAvailableTalentPoints(pd = null) {
        return Math.max(0, getPilotTotalTalentPoints(pd) - getPilotSpentTalentPoints(pd));
      }

      let _ptCacheKey = '';
      let _ptCacheVal = null;
      let _ptRev = 1;
      function invalidatePilotTalentCache() { _ptRev++; _ptCacheKey = ''; }

      function getPilotTalentBonuses(pilotCfg = null, pd = null, acCfg = null) {
        const pl = pilotCfg || getSelectedPilotCfg();
        const pData = pd || getSelectedPilotData();
        const ac = acCfg || getSelectedAircraftCfg();
        const key = `${pl.id}|${ac.id}|${_ptRev}`;
        if (key === _ptCacheKey && _ptCacheVal) return _ptCacheVal;
        const b = computePilotTalentBonuses(pl, pData, ac, PILOT_TALENT_TREES);
        _ptCacheKey = key;
        _ptCacheVal = b;
        return b;
      }

      const _synergyCache = new Map();
      function getPilotAircraftSynergy(pilotCfg = null, acCfg = null) {
        const pl = pilotCfg || getSelectedPilotCfg();
        const ac = acCfg || getSelectedAircraftCfg();
        const key = `${pl.id}|${ac.id}`;
        let cached = _synergyCache.get(key);
        if (!cached) {
          cached = computePilotAircraftSynergy(pl, ac);
          _synergyCache.set(key, cached);
        }
        return cached;
      }


      function loadProfileStore() {
        return saveService.loadProfileStore({
          builtinPilots: BUILTIN_PILOTS,
          defaultPilotRecord,
          normalizeControlSettings
        });
      }
      const profileStore = loadProfileStore();

      function getAllPilots() {
        const customs = (profileStore.customPilots || []).map(cp => ({
          ...cp,
          ...(SPECIALTIES[cp.specialty] || SPECIALTIES.hotshot),
          isCustom: true
        }));
        return [...BUILTIN_PILOTS, ...customs];
      }

      // Live proxy object `profile` always points to the currently selected pilot's individual saved profile!
      let profile = profileStore.profiles[profileStore.selectedPilot] || defaultPilotRecord();
      profileStore.profiles[profileStore.selectedPilot] = profile;

      let selectedPilotCfgCache = null;

      function switchActivePilot(pilotId) {
        if (!isLevel2Unlocked()) pilotId = BUILTIN_PILOTS[0].id;
        profileStore.selectedPilot = pilotId;
        selectedPilotCfgCache = null;
        invalidatePilotTalentCache();
        if (!profileStore.profiles[pilotId]) profileStore.profiles[pilotId] = defaultPilotRecord();
        profile = profileStore.profiles[pilotId];
        selectedMapIdx = clampSelectedMapIdx(profile.currentCampaignIdx || 0, profileStore, getMaxUnlockedMapIdx());
        profile.currentCampaignIdx = selectedMapIdx;
        saveProfile();
        if (typeof refreshRecordLine === "function") refreshRecordLine();
        if (typeof renderMapSelector === "function") renderMapSelector();
        if (typeof renderPilotSelector === "function") renderPilotSelector();
        if (typeof renderAircraftBayUI === "function") renderAircraftBayUI();
      }

      function saveProfile() {
        invalidateAircraftBonusCache();
        profileStore.profiles[profileStore.selectedPilot] = profile;
        saveService.saveProfileStore(profileStore);
      }

      // ============================================================
      // TOPGUN "BEST OF THE BEST" ALL-TIME LEADERBOARD (SaveService-backed)
      // ============================================================
      let lbActiveTab = "all";
      let lbLastEntryId = null;

      function loadLeaderboard() {
        const userRows = saveService.loadLeaderboardUserRows();
        return [...SQUADRON_BENCHMARKS, ...userRows].sort((a, b) => b.score - a.score);
      }

      function recordLeaderboardRun(outcome = "TRAPPED") {
        if (!state || state.score <= 0) return null;
        const pc = getSelectedPilotCfg();
        const ac = getSelectedAircraftCfg();
        const cm = getCurrentMap();
        const entry = {
          id: "run_" + Date.now() + "_" + Math.floor(Math.random() * 999),
          callsign: pc.callsign || "PILOT",
          helmet: pc.helmet || "maverick",
          aircraft: ac.short || "F-14A",
          theater: cm.short || "IND OCEAN",
          score: Math.round(state.score),
          kills: state.kills || 0,
          maxNM: +(state.maxDistNM || 0).toFixed(1),
          outcome,
          isSeed: false,
          ts: Date.now()
        };
        const userRows = saveService.loadLeaderboardUserRows();
        userRows.push(entry);
        userRows.sort((a, b) => b.score - a.score);
        saveService.saveLeaderboardUserRows(userRows.slice(0, 50));
        lbLastEntryId = entry.id;
        platformBridge.unlockAchievement('ACH_FIRST_SORTIE');
        if (entry.kills >= 5) platformBridge.unlockAchievement('ACH_ACE_FIVE_SPLASHES');
        if (entry.maxNM >= 20) platformBridge.unlockAchievement('ACH_DEEP_STRIKE_20NM');
        if (outcome === 'TRAPPED') platformBridge.unlockAchievement('ACH_CARRIER_TRAP');
        if (outcome === 'TOWER BUZZED' || (state && state.allBossesCleared)) {
          platformBridge.unlockAchievement('ACH_TOWER_BUZZ');
          platformBridge.unlockAchievement('ACH_THEATER_CLEAR');
        }
        const all = loadLeaderboard();
        const rank = all.findIndex(r => r.id === entry.id) + 1;
        return { entry, rank };
      }

      // ============================================================
      // U.S. NAVY CAREER SHADOWBOX (PILOTS, AIRCRAFT, THEATERS, MEDALS)
      // ============================================================
      function renderShadowboxUI() {
        renderShadowbox({
          builtinPilots: BUILTIN_PILOTS,
          aircraftList: AIRCRAFT,
          mapsList: MAPS,
          pilotTalentTrees: PILOT_TALENT_TREES,
          portraitUrls: PORTRAIT_URLS,
          spriteUrls: SPRITE_URLS,
          visPilotIds: getVisiblePilots().map(p => p.id),
          ownedAcIds: getOwnedAircraft(),
          visAcIds: getVisibleAircraft().map(a => a.id),
          clearedMaps: (profile && profile.clearedMaps) ? profile.clearedMaps : {},
          profileStore,
          activePilotData: getSelectedPilotData(),
          activePilotCfg: getSelectedPilotCfg(),
          levelUnlocks: [true, isLevel2Unlocked(), isLevel3Unlocked(), isLevel4Unlocked(), isLevel5Unlocked(), isLevel6Unlocked()],
          storyCleared: !!(typeof getStoryProgress === "function" && getStoryProgress().campaignCleared),
          renderNavyRibbonBar,
          renderGreenieBoardHTML
        });
      }

      function openShadowbox() {
        AudioFX.click();
        renderShadowboxUI();
        const ov = document.getElementById('shadowboxOverlay');
        if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
      }
      function closeShadowbox() {
        AudioFX.click();
        const ov = document.getElementById('shadowboxOverlay');
        if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
      }
      const _openSbBtn = document.getElementById('openShadowboxTitleBtn');
      if (_openSbBtn) _openSbBtn.addEventListener('click', openShadowbox);
      const _closeSbBtn = document.getElementById('closeShadowboxBtn');
      if (_closeSbBtn) _closeSbBtn.addEventListener('click', closeShadowbox);

      function renderLeaderboardUI() {
        renderLeaderboardTable({
          rows: loadLeaderboard(),
          activeTab: lbActiveTab,
          lastEntryId: lbLastEntryId,
          portraitUrls: PORTRAIT_URLS
        });
      }

      function openLeaderboard() {
        const ov = document.getElementById('leaderboardOverlay');
        if (!ov) return;
        renderLeaderboardUI();
        ov.classList.remove('hidden');
        ov.classList.add('flex');
      }
      function closeLeaderboard() {
        const ov = document.getElementById('leaderboardOverlay');
        if (!ov) return;
        ov.classList.add('hidden');
        ov.classList.remove('flex');
      }
      selectedMapIdx = clampSelectedMapIdx(profile.currentCampaignIdx || 0, profileStore, getMaxUnlockedMapIdx());
      profile.currentCampaignIdx = selectedMapIdx;

      function getSelectedPilotCfg() {
        if (selectedPilotCfgCache && selectedPilotCfgCache.id === profileStore.selectedPilot) {
          return selectedPilotCfgCache;
        }
        selectedPilotCfgCache = !isLevel2Unlocked()
          ? BUILTIN_PILOTS[0]
          : (getVisiblePilots().find(pl => pl.id === profileStore.selectedPilot) || BUILTIN_PILOTS[0]);
        return selectedPilotCfgCache;
      }
      function getSelectedPilotData() {
        return profile;
      }
      function bankMissionCareerXP(amount) {
        if (!state || amount <= 0) return;
        const _dfCxp = getDevFlags();
        state.pendingCareerXp = (state.pendingCareerXp || 0) + amount * (_dfCxp && _dfCxp.xp10x ? 10 : 1);
      }

      function flushPendingCareerXP(bonusAmount = 0) {
        const rawTotal = (state ? (state.pendingCareerXp || 0) : 0) + (bonusAmount || 0);
        if (state) state.pendingCareerXp = 0;
        const pd = getSelectedPilotData();
        const pc = getSelectedPilotCfg();
        const _synLoot = getPilotAircraftSynergy();
        const _ptLoot = getPilotTalentBonuses(pc, pd);
        const awarded = Math.round(rawTotal * (pc.lootMult || 1) * (_synLoot ? _synLoot.loot : 1) * _ptLoot.lootMult);
        const startLvl = pd.level || 1;
        pd.xp = (pd.xp || 0) + awarded;
        let _pdGuard = 0;
        while (pd.xpNext > 0 && pd.xp >= pd.xpNext && _pdGuard++ < 50) {
          pd.xp -= pd.xpNext;
          pd.level++;
          pd.xpNext = Math.round(120 * Math.pow(1.32, pd.level - 1));
        }
        const levelsGained = Math.max(0, (pd.level || 1) - startLvl);
        saveProfile();
        return { awarded, levelsGained, newLevel: pd.level, callsign: pc.callsign, availPts: getPilotAvailableTalentPoints(pd) };
      }

      function addCareerXP(amount) {
        // During active combat, stack Career XP cleanly for end-of-mission debrief!
        if (state && (state.mode === 'playing' || state.mode === 'catshot' || state.mode === 'upgrade' || state.mode === 'pitstop')) {
          bankMissionCareerXP(amount);
          return null;
        }
        return flushPendingCareerXP(amount);
      }

      // ============================================================
      // 2 NORMAL COMBAT PLANES + 1 EXCLUSIVE SUPER PLANE
      // ============================================================
      // PLANE_CFG & UPGRADE_POOL imported from ../data/theaters.js

      // ============================================================
      // GAME STATE (OPEN-PACIFIC WORLD COORDINATES, CVN-65 AT 0,0)
      // ============================================================
      let state = null;
      let animFrameId = null;
      let lastTime = null;
      const SIM_HZ = 60;
      const SIM_DT = 1 / SIM_HZ;
      const MAX_FRAME_DT = 0.05;
      const MAX_SIM_STEPS = 3;
      let simAccum = 0;
      const keys = {};
      const pointer = { active: false, id: null, startX: 0, startY: 0, x: 0, y: 0 };
      const homeBeaconPos = { active: false, x: 0, y: 0 };

      // Modular Gamepad, Steam Deck & Full-Screen Manual Gun Aiming Layer
      const controlSettings = normalizeControlSettings(profileStore.controlSettings);
      profileStore.controlSettings = controlSettings;
      const gamepadManager = createGamepadManager();
      const manualAim = createManualAimController();
      manualAim.setGamepadAimMode((runtimeSettings && runtimeSettings.gamepadAimMode) || 'directional');
      const menuNavigator = createMenuNavigator();
      let gpFrame = gamepadManager.getLastSnapshot();
      let lastInputDevice = 'kbm';
      let activeScheme = resolveActiveScheme({
        preferredScheme: controlSettings.preferredScheme,
        lastInputDevice,
        gamepadConnected: false,
        gamepadBrand: 'xbox'
      });
      let _lastGpConnected = false;
      let _lastGpBrand = 'xbox';
      let _mouseOverCanvas = true;
      let _lastGunPillSig = '';

      function getActiveGlyphs() {
        return getGlyphs(activeScheme, gpFrame.brand || 'xbox');
      }

      function setPreferredControlScheme(scheme) {
        const next = normalizeControlSettings({ preferredScheme: scheme }).preferredScheme;
        controlSettings.preferredScheme = next;
        profileStore.controlSettings = { ...controlSettings };
        activeScheme = resolveActiveScheme({
          preferredScheme: controlSettings.preferredScheme,
          lastInputDevice,
          gamepadConnected: gpFrame.connected,
          gamepadBrand: gpFrame.brand
        });
        manualAim.setAltHintLabel(getActiveGlyphs().altKeycap);
        saveProfile();
        syncControlSchemeUI(true);
        syncGunControlHudPill(true);
        return activeScheme;
      }

      // Permanent Per-Session System Unlock Progression (Starts Guns-Only -> unlocks big mechanics with Instructor UHF Comms!)
      const sessionUnlocks = {
        afterburner: false,
        missiles: false,
        altitude: false,
        ballisticManeuver: false,
        superState: false,
        vertrep: false,
        skyhook: false
      };
      let sessionSplashes = 0;
      let sessionCombatSec = 0;
      let radioCommTimer = 0;
      let radioCommBlocking = false;
      const radioCommQueue = [];

      // Level 1 Progression Order:
      // Z1 Air-Only -> Z1 Bear Spawns: AFTERBURNER -> Z1 Bear Down: ALTITUDE SWAP (HARD DECK) + MISSILES -> Z4: SUPER MODE!
      const SESSION_MILESTONES = [
        {
          key: 'afterburner', zoneReq: 1, zoneKillsReq: 68, shortLabel: 'BURNER', blocking: true,
          portrait: 'viper', sender: 'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
          line: () => `"I know she looks like a big fat slow ugly commie Bear, and it is, but rumors are she can really move when pissed off."`,
          badge: () => getSelectedAircraftCfg().hasAfterburner
            ? '★ UNLOCKED: AFTERBURNER (HOLD SHIFT / BURNER BTN)'
            : '★ UNLOCKED: MIL-POWER OVERDRIVE (HOLD SHIFT / BTN)'
        },
        {
          key: 'superState', zoneReq: 4, zoneKillsReq: 68, shortLabel: 'SUPER MODE', blocking: true,
          portrait: 'viper', sender: 'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
          line: () => {
            const sName = (getSelectedAircraftCfg().superName || '★ INVERTED').replace(/^★\s*/, '');
            return `"Kosmos-86 orbital platform detected, throwing everything at us! Full squadron authority granted: build 100% Burn + 10× streak, then Space for ${sName}!"`;
          },
          badge: () => `★ UNLOCKED: ${(getSelectedAircraftCfg().superName || '★ INVERTED').replace(/^★\s*/, '')} (SPACE / SUPER BTN)`
        }
      ];

      let tutorialWelcomeSent = false;
      function queueInstructorNote(portrait, sender, lineText, badgeText, blocking = false) {
        const msg = { portrait, sender, line: () => lineText, badge: () => badgeText, blocking };
        if (radioCommBlocking || radioCommTimer > 0) radioCommQueue.push(msg);
        else showRadioComm(msg);
      }

      function canLandAtBase(p) {
        if (state && state._hasActiveBoss) return false;
        return !p.superActive && (p.plane === 0 || !sessionUnlocks.altitude);
      }

      function checkZone1MunitionsUnlock({ announce = false } = {}) {
        const stAir = !!(state && state.bossDefeatedStages && state.bossDefeatedStages[1]);
        const stSurf = !!(state && state.surfaceBossDefeatedStages && state.surfaceBossDefeatedStages[1]);
        const sv = profile && profile.missionSave;
        const svAir = !!(sv && sv.bossDefeatedStages && sv.bossDefeatedStages[1]);
        const svSurf = !!(sv && sv.surfaceBossDefeatedStages && sv.surfaceBossDefeatedStages[1]);
        const z1BothCleared = (stAir && stSurf) || (svAir && svSurf);
        if (!z1BothCleared) return false;

        const firstMissileUnlock = !profile.missilesTreeUnlocked;
        const wasSessionLocked = !sessionUnlocks.missiles;
        profile.missilesTreeUnlocked = true;
        sessionUnlocks.missiles = true;
        if (firstMissileUnlock && !hasFittedMissileTree('f14')) {
          profile.freeMissilePick = true;
        }
        if (firstMissileUnlock || wasSessionLocked) {
          saveProfile();
          if (typeof syncUnlockHud === 'function') syncUnlockHud();
        }
        if (announce) {
          if (firstMissileUnlock && !hasFittedMissileTree('f14')) {
            showBanner('★ MUNITIONS TREE UNLOCKED! RTB TO USS ENTERPRISE FOR YOUR FREE MUNITIONS FIT! ★', 'border-amber-300 text-amber-200');
            queueInstructorNote(
              'hollywood',
              'UHF 255.4 • LCDR "JESTER" • WEAPONS',
              `"Zone 1 threats neutralized! Command just authorized your wing pylons. The Munitions Tree is open, return to USS Enterprise to fit your first munitions system FREE OF CHARGE!"`,
              '★ RTB TO BASE: CLAIM FREE MUNITIONS TREE UPGRADE ★',
              true
            );
          } else {
            queueInstructorNote('viper', 'UHF 243.0 • CDR "VIPER" • TOPGUN CO', `"Zone 1 bosses cleared! Push outward past 16 NM into Contested Waters, faster bogeys waiting out there."`, 'NEXT SECTOR: ZONE 2 CONTESTED WATERS (16+ NM)');
          }
        }
        return true;
      }

      const HUD_DOM = {
        bankSummary: document.getElementById('bankSummary'),
        holdRow: document.getElementById('holdRow'),
        zoneBossProgress: document.getElementById('zoneBossProgress'),
        geoStatusText: document.getElementById('geoStatusText'),
        nightOpsBadge: document.getElementById('nightOpsBadge'),
        nextUnlockHud: document.getElementById('nextUnlockHud'),
        goSupersCard: document.getElementById('goSupersCard'),
        titleControlsGrid: document.getElementById('titleControlsGrid'),
        ctrlSwapCard: document.getElementById('ctrlSwapCard'),
        ctrlSuperCard: document.getElementById('ctrlSuperCard'),
        ctrlFlightTitle: document.getElementById('ctrlFlightTitle'),
        ctrlFlightKeys: document.getElementById('ctrlFlightKeys'),
        ctrlFlightSub: document.getElementById('ctrlFlightSub'),
        skyhookKeyHint: document.getElementById('skyhookKeyHint'),
        afterburnerKeyHint: document.getElementById('afterburnerKeyHint'),
        gunControlHudPill: document.getElementById('gunControlHudPill'),
        gunControlModeLabel: document.getElementById('gunControlModeLabel'),
        gunControlSourceBadge: document.getElementById('gunControlSourceBadge'),
        gunControlRangeSub: document.getElementById('gunControlRangeSub'),
        gunControlExitHint: document.getElementById('gunControlExitHint'),
        titlePadStatusBadge: document.getElementById('titlePadStatusBadge'),
        pausePadStatusBadge: document.getElementById('pausePadStatusBadge'),
        pauseManualAimStateText: document.getElementById('pauseManualAimStateText'),
        radioCommFooterText: document.querySelector('#radioCommFooter > span')
      };

      function syncGunControlHudPill(force = false) {
        const pill = HUD_DOM.gunControlHudPill;
        const aim = manualAim.getState();
        const g = getActiveGlyphs();
        const isPlaying = Boolean(state && state.mode === 'playing');
        const showCursorNone = Boolean(
          isPlaying &&
          aim.active &&
          aim.source === 'mouse' &&
          _mouseOverCanvas &&
          (!isMobileTouchViewport() || gpFrame.connected)
        );
        canvas.classList.toggle('manual-aim-cursor', showCursorNone);

        const isPureTouchMobile = isMobileTouchViewport() && !gpFrame.connected;
        const isDirectional = aim.aimStyle === 'directional';
        const isPadSource = aim.source === 'gamepad' || aim.source === 'touchpad';
        const padModePref = (runtimeSettings && runtimeSettings.gamepadAimMode) || 'directional';
        const deviceTag = aim.active
          ? (aim.source === 'touchpad'
              ? 'D-PAD'
              : (activeScheme === 'steamdeck'
                  ? 'STEAM DECK'
                  : (aim.source === 'gamepad' ? (gpFrame.connected ? g.sourceBadge : 'PAD') : 'MOUSE')))
          : (gpFrame.connected ? g.sourceBadge : 'AUTO');

        const sig = `${aim.active ? 1 : 0}|${aim.source}|${aim.aimStyle}|${padModePref}|${deviceTag}|${g.toggleKeycap}|${activeScheme}|${isPureTouchMobile ? 1 : 0}`;
        if (!force && sig === _lastGunPillSig) return;
        _lastGunPillSig = sig;

        if (pill) {
          pill.style.display = isPureTouchMobile ? 'none' : '';
          pill.classList.toggle('is-manual', Boolean(aim.active));
          pill.classList.toggle('is-gamepad', Boolean(aim.active && (isPadSource || activeScheme === 'steamdeck')));
          if (HUD_DOM.gunControlModeLabel) {
            HUD_DOM.gunControlModeLabel.textContent = aim.active ? 'MANUAL GUNS' : 'AUTO GUNS';
            HUD_DOM.gunControlModeLabel.className = aim.active
              ? 'font-arcade text-[9px] font-black tracking-wider text-amber-300'
              : 'font-arcade text-[9px] font-black tracking-wider text-emerald-300';
          }
          if (HUD_DOM.gunControlSourceBadge) {
            HUD_DOM.gunControlSourceBadge.textContent = deviceTag;
            HUD_DOM.gunControlSourceBadge.className = aim.active
              ? 'font-arcade text-[7px] font-black px-1.5 py-0.5 rounded bg-amber-400/20 border border-amber-300/75 text-amber-200 tracking-wider'
              : 'font-arcade text-[7px] font-black px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-600/70 text-slate-300 tracking-wider';
          }
          if (HUD_DOM.gunControlRangeSub) {
            HUD_DOM.gunControlRangeSub.textContent = aim.active
              ? (aim.source === 'gamepad'
                  ? (isDirectional ? 'CHUD POINTS WAY • DIRECTIONAL' : 'CRACKED DRONE OP • LCOS PIPPER')
                  : (isDirectional ? 'DIRECTIONAL AIM • FULL SCREEN' : 'RANGE LIMIT OFF • FULL SCREEN'))
              : (activeScheme === 'kbm'
                  ? 'STD RANGE • MOVE MOUSE TO AIM'
                  : (padModePref === 'pipper' ? `STD RANGE • ${g.aim} PIPPER` : `STD RANGE • ${g.aim} DIRECTIONAL`));
            HUD_DOM.gunControlRangeSub.className = aim.active
              ? 'font-arcade text-[7.5px] font-bold text-emerald-200 tracking-wider whitespace-nowrap'
              : 'font-arcade text-[7.5px] font-bold text-slate-400 tracking-wider whitespace-nowrap';
          }
          if (HUD_DOM.gunControlExitHint) {
            HUD_DOM.gunControlExitHint.textContent = aim.active ? `${g.toggleKeycap}: AUTO` : g.toggleKeycap;
            HUD_DOM.gunControlExitHint.className = aim.active
              ? 'font-arcade text-[7px] font-black px-1 py-0.5 rounded bg-slate-900/90 border border-amber-400/60 text-amber-200 shrink-0'
              : 'font-arcade text-[7px] font-black px-1 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-300 shrink-0';
          }
        }

        if (HUD_DOM.pauseManualAimStateText) {
          HUD_DOM.pauseManualAimStateText.textContent = aim.active
            ? (aim.source === 'gamepad'
                ? (isDirectional ? 'CHUD POINTS WAY' : 'CRACKED DRONE OP')
                : (isDirectional ? 'MANUAL • DIRECTIONAL' : 'MANUAL • FULL SCREEN'))
            : 'AUTO • STD RANGE';
          HUD_DOM.pauseManualAimStateText.className = aim.active ? 'text-emerald-300' : 'text-amber-300';
        }
      }

      function syncControlSchemeUI(force = false) {
        const g = getActiveGlyphs();
        const isPureTouchMobile = isMobileTouchViewport() && !gpFrame.connected;
        if (typeof document !== 'undefined' && document.documentElement) {
          document.documentElement.classList.toggle('gamepad-connected', Boolean(gpFrame.connected));
        }

        // Update active scheme buttons on Title & Pause screens
        document.querySelectorAll('[data-control-scheme]').forEach((btn) => {
          btn.classList.toggle('is-active', btn.dataset.controlScheme === controlSettings.preferredScheme);
        });

        // Update Pad Connection Status LED badge
        const padText = gpFrame.connected
          ? (gpFrame.brand === 'steamdeck' ? 'STEAM DECK' : (gpFrame.brand === 'playstation' ? 'PS PAD' : 'GAMEPAD'))
          : 'NO PAD';
        const padClass = gpFrame.connected
          ? 'font-arcade text-[7.5px] font-black px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/70 text-emerald-300 tracking-wider whitespace-nowrap'
          : 'font-arcade text-[7.5px] font-bold px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700 text-slate-400 tracking-wider whitespace-nowrap';
        if (HUD_DOM.titlePadStatusBadge) {
          HUD_DOM.titlePadStatusBadge.textContent = padText;
          HUD_DOM.titlePadStatusBadge.className = padClass;
        }
        if (HUD_DOM.pausePadStatusBadge) {
          HUD_DOM.pausePadStatusBadge.textContent = padText;
          HUD_DOM.pausePadStatusBadge.className = padClass;
        }

        // Dynamic HUD Keycap Badges (kept as :last-child spans so mobile CSS still hides them automatically)
        if (HUD_DOM.skyhookKeyHint) HUD_DOM.skyhookKeyHint.textContent = g.skyhookKeycap;
        if (HUD_DOM.afterburnerKeyHint) HUD_DOM.afterburnerKeyHint.textContent = g.abKeycap;
        if (HUD_DOM.radioCommFooterText) {
          HUD_DOM.radioCommFooterText.textContent = isPureTouchMobile
            ? 'COMMS PAUSED • TAP ROGER THAT'
            : `COMMS PAUSED • PRESS ${g.confirm}`;
        }

        // Dynamic Title Controls Cards (leave mobile touch copy untouched on phones without a gamepad)
        if (isPureTouchMobile) {
          if (HUD_DOM.ctrlFlightTitle) {
            HUD_DOM.ctrlFlightTitle.textContent = sessionUnlocks.afterburner ? 'JET FLIGHT + BURNER' : 'JET FLIGHT & GUNS';
          }
          if (HUD_DOM.ctrlFlightKeys) {
            HUD_DOM.ctrlFlightKeys.textContent = 'WASD / Arrows • Drag Thumb on Mobile';
          }
          if (HUD_DOM.ctrlFlightSub) {
            HUD_DOM.ctrlFlightSub.textContent = 'Auto-cruise & auto-guns • Unlock more systems in combat';
          }
          if (HUD_DOM.ctrlSwapCard) {
            const swapKeysEl = HUD_DOM.ctrlSwapCard.children[1];
            const swapSubEl = HUD_DOM.ctrlSwapCard.children[2];
            if (swapKeysEl) swapKeysEl.textContent = 'E / TAP JET';
            if (swapSubEl) swapSubEl.textContent = 'Tap jet on mobile';
          }
        } else {
          if (HUD_DOM.ctrlFlightTitle) {
            HUD_DOM.ctrlFlightTitle.textContent = sessionUnlocks.afterburner
              ? 'JET FLIGHT + MANUAL GUNS'
              : 'JET FLIGHT & MANUAL GUNS';
          }
          if (HUD_DOM.ctrlFlightKeys) {
            if (activeScheme === 'kbm') {
              HUD_DOM.ctrlFlightKeys.textContent = sessionUnlocks.afterburner
                ? 'WASD Fly • SHIFT Burner • Mouse Aim Guns'
                : 'WASD / Arrows • Mouse Full-Screen Aim';
            } else {
              HUD_DOM.ctrlFlightKeys.textContent = sessionUnlocks.afterburner
                ? `${g.move} • ${g.afterburner} Burner • ${g.aim}`
                : `${g.move} • ${g.aim} Full-Screen Guns`;
            }
          }
          if (HUD_DOM.ctrlFlightSub) {
            HUD_DOM.ctrlFlightSub.textContent = `Manual guns remove range cap • ${g.toggleManual} for Auto`;
          }
          if (HUD_DOM.ctrlSwapCard) {
            const swapKeysEl = HUD_DOM.ctrlSwapCard.children[1];
            const swapSubEl = HUD_DOM.ctrlSwapCard.children[2];
            if (swapKeysEl) swapKeysEl.textContent = activeScheme === 'kbm' ? 'E / RMB / TAP JET' : g.swapPlane;
            if (swapSubEl) swapSubEl.textContent = activeScheme === 'kbm' ? 'Swap Angels 20 & Hard Deck' : `${g.schemeLabel} altitude swap`;
          }
          if (HUD_DOM.ctrlSuperCard) {
            const supKeysEl = HUD_DOM.ctrlSuperCard.children[1];
            if (supKeysEl) supKeysEl.textContent = g.superMode;
          }
        }

        if (force) syncGunControlHudPill(true);
      }

      function updateNextUnlockPill() {
        const nxtEl = HUD_DOM.nextUnlockHud;
        if (!nxtEl || !state) return;
        if (profile.freeMissilePick && !hasFittedMissileTree('f14')) {
          nxtEl.classList.remove('hidden');
          setHudText(nxtEl, '• ★ RTB: FREE MISSILE FIT AT BASE!');
          return;
        }
        const nextM = SESSION_MILESTONES.find(m => !sessionUnlocks[m.key]);
        if (nextM) {
          const zk = (state.zoneKills && state.zoneKills[nextM.zoneReq]) || 0;
          nxtEl.classList.remove('hidden');
          setHudText(nxtEl, `• Z${nextM.zoneReq} ${nextM.shortLabel}: ${Math.min(zk, nextM.zoneKillsReq)}/${nextM.zoneKillsReq}`);
        } else {
          nxtEl.classList.add('hidden');
        }
      }

      function syncUnlockHud() {
        if (afterburnerBtn) afterburnerBtn.classList.toggle('hidden', !sessionUnlocks.afterburner);
        if (altSwapBtn) altSwapBtn.classList.toggle('hidden', !(sessionUnlocks.altitude && isMobileTouchViewport() && !gpFrame.connected));
        if (typeof syncMobileGunPadUI === 'function') syncMobileGunPadUI();
        if (superBtn) superBtn.classList.toggle('hidden', !sessionUnlocks.superState);
        if (streakPill) streakPill.classList.toggle('hidden', !sessionUnlocks.superState);
        if (altInlineBadge) altInlineBadge.classList.toggle('hidden', !sessionUnlocks.altitude);
        if (bossPlaneLabel) bossPlaneLabel.classList.toggle('hidden', !sessionUnlocks.altitude);
        if (HUD_DOM.goSupersCard) HUD_DOM.goSupersCard.classList.toggle('hidden', !sessionUnlocks.superState);
        if (HUD_DOM.ctrlSwapCard) HUD_DOM.ctrlSwapCard.classList.toggle('hidden', !sessionUnlocks.altitude);
        if (HUD_DOM.ctrlSuperCard) HUD_DOM.ctrlSuperCard.classList.toggle('hidden', !sessionUnlocks.superState);
        if (HUD_DOM.titleControlsGrid) {
          const cols = 1 + (sessionUnlocks.altitude ? 1 : 0) + (sessionUnlocks.superState ? 1 : 0);
          HUD_DOM.titleControlsGrid.className = `grid ${cols === 3 ? 'grid-cols-3' : (cols === 2 ? 'grid-cols-2' : 'grid-cols-1')} gap-2 text-left mb-4`;
        }
        syncControlSchemeUI(false);
        updateNextUnlockPill();
      }

      function showRadioComm(m) {
        const pop = document.getElementById('radioCommPopup');
        if (!pop) return;
        const img = document.getElementById('radioCommPortrait');
        const snd = document.getElementById('radioCommSender');
        const ln  = document.getElementById('radioCommLine');
        const bdg = document.getElementById('radioCommUnlock');
        const ftr = document.getElementById('radioCommFooter');
        const bkd = document.getElementById('radioCommBackdrop');
        if (img) img.src = PORTRAIT_URLS[m.portrait] || PORTRAIT_URLS.viper;
        if (snd) snd.textContent = m.sender;
        if (ln)  ln.textContent = m.line();
        if (bdg) bdg.textContent = m.badge();

        const shouldBlock = !!(m.blocking && state && (state.mode === 'playing' || state.mode === 'radiocomm'));
        radioCommBlocking = shouldBlock;
        if (shouldBlock) {
          state.mode = 'radiocomm';
          for (const k in keys) keys[k] = false;
          holdAfterburnerBtn = false;
          pointer.active = false;
          pop.classList.remove('pointer-events-none', 'top-14', 'sm:top-16');
          pop.classList.add('pointer-events-auto', 'top-1/2', '-translate-y-1/2');
          if (ftr) ftr.classList.remove('hidden');
          if (bkd) bkd.classList.remove('hidden');
          radioCommTimer = 0;
        } else {
          pop.classList.remove('pointer-events-auto', 'top-1/2', '-translate-y-1/2');
          pop.classList.add('pointer-events-none', 'top-14', 'sm:top-16');
          if (ftr) ftr.classList.add('hidden');
          if (bkd) bkd.classList.add('hidden');
          radioCommTimer = 5.6;
        }
        pop.classList.remove('opacity-0', '-translate-y-3');
        pop.classList.add('opacity-100');
        if (!shouldBlock) pop.classList.add('translate-y-0');
        else pop.classList.remove('translate-y-0');
        AudioFX.armed();
      }

      function dismissRadioComm() {
        const pop = document.getElementById('radioCommPopup');
        const ftr = document.getElementById('radioCommFooter');
        const bkd = document.getElementById('radioCommBackdrop');
        radioCommBlocking = false;
        radioCommTimer = 0;
        if (pop) {
          pop.classList.add('opacity-0', '-translate-y-3', 'pointer-events-none', 'top-14', 'sm:top-16');
          pop.classList.remove('opacity-100', 'translate-y-0', 'pointer-events-auto', 'top-1/2', '-translate-y-1/2');
        }
        if (ftr) ftr.classList.add('hidden');
        if (bkd) bkd.classList.add('hidden');
        if (radioCommQueue.length) {
          const nextMsg = radioCommQueue.shift();
          if (state && state.mode === 'radiocomm' && !nextMsg.blocking) state.mode = 'playing';
          showRadioComm(nextMsg);
          return;
        }
        if (state && state.radioCamFocus) {
          if (state.radioCamFocus.type === 'vertrep' && state.vertrepPos) {
            state.vertrepPos.x = 250; state.vertrepPos.y = -95; state.vertrepPos.t = 1;
          }
          if (state.player) {
            state.camX = state.player.x;
            state.camY = state.player.y;
          }
          state.radioCamFocus = null;
        }
        if (state && state.mode === 'radiocomm') {
          state.mode = 'playing';
        }
      }

      const radioCommDismissBtnEl = document.getElementById('radioCommDismissBtn');
      if (radioCommDismissBtnEl) {
        radioCommDismissBtnEl.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          dismissRadioComm();
        });
      }

      function tickRadioComm(dt) {
        if (radioCommBlocking) return;
        if (radioCommTimer > 0) {
          radioCommTimer -= dt;
          if (radioCommTimer <= 0) {
            const pop = document.getElementById('radioCommPopup');
            if (pop) {
              pop.classList.add('opacity-0', '-translate-y-3');
              pop.classList.remove('opacity-100', 'translate-y-0');
            }
            if (radioCommQueue.length) {
              showRadioComm(radioCommQueue.shift());
            }
          }
        } else if (radioCommQueue.length) {
          showRadioComm(radioCommQueue.shift());
        }
      }

      function checkSessionUnlocks(activeZone = 0, forceKey = null) {
        if (!state || state.mode !== 'playing') return;
        const p = state.player;
        let unlockedAny = false;
        for (const m of SESSION_MILESTONES) {
          if (sessionUnlocks[m.key]) continue;
          const zk = (state.zoneKills && state.zoneKills[m.zoneReq]) || 0;
          const bossGateOk = !m.requiresBoss1 || !!state.bossDefeatedStages[1];
          const hitZonePrelude = bossGateOk && ((zk >= m.zoneKillsReq) || (forceKey === m.key));
          const jumpedAhead = bossGateOk && activeZone > m.zoneReq && ((state.zoneKills && state.zoneKills[activeZone]) || 0) >= 14;
          if (hitZonePrelude || jumpedAhead) {
            sessionUnlocks[m.key] = true;
            unlockedAny = true;
            if (m.key === 'missiles') {
              const startSw = 1 + (profile.upgrades.startSidewinder || 0);
              p.weapons.sidewinder = Math.max(p.weapons.sidewinder || 0, startSw);
            }
            if (m.key === 'afterburner') {
              p.abFuel = 100;
            }
            spawnRing(p.x, p.y, '#4ade80', 20, 210, p.plane);
            addFloatingText(p.x, p.y - 44, `★ ${m.shortLabel} AUTHORIZED!`, '#fde047', 13);
            if (radioCommBlocking || radioCommTimer > 0) radioCommQueue.push(m);
            else showRadioComm(m);
            break;
          }
        }
        if (unlockedAny) {
          syncUnlockHud();
          updateWeaponsHud();
        }
      }
      let holdAfterburnerBtn = false;

      // Forward-Deployed Carrier Strike Group Picket Fleet (unmarked on HUD — discoverable mini safe zones out at sea!):
      // - Zone 1 (266–2240px):  1x Ticonderoga-class Aegis Cruiser (CG-52) at ~9.1 NM
      // - Zone 2 (2240–5040px): 2x Arleigh Burke-class Destroyers (DDG-51, DDG-52) at ~25–26 NM
      // - Zone 3 (5040–10640px): 1x Arleigh Burke-class Destroyer (DDG-53) at ~54 NM
      // - Zone 4 (>10640px):    1x Arleigh Burke-class Destroyer (DDG-54) at ~88 NM
      const escortOffsets = [
        { x:   860, y:  -950, zone: 1, role: 'aegis', hull: 'USS BUNKER HILL',     scale: 1.20, ciwsR: 185, wakeLen: 1450, wakeW: 92 },
        { x: -2550, y: -2420, zone: 2, role: 'ddg',   hull: 'USS ARLEIGH BURKE',   scale: 0.98, ciwsR: 165, wakeLen: 1250, wakeW: 78 },
        { x:  2880, y:  2240, zone: 2, role: 'ddg',   hull: 'USS BARRY',           scale: 0.98, ciwsR: 165, wakeLen: 1250, wakeW: 78 },
        { x:  5250, y: -5480, zone: 3, role: 'ddg',   hull: 'USS JOHN PAUL JONES', scale: 0.98, ciwsR: 165, wakeLen: 1250, wakeW: 78 },
        { x: -8650, y:  8880, zone: 4, role: 'ddg',   hull: 'USS CURTIS WILBUR',   scale: 0.98, ciwsR: 165, wakeLen: 1250, wakeW: 78 }
      ];
      // Zero-GC station-keeping sea drift (each warship gently surges, sways & corrects rudder in ocean swells!)
      function getFleetTurn(tOpt) {
        if (getCurrentMap().baseType === 'airbase' || !state || !state.wind) return 0;
        if (tOpt === undefined) return state.wind.angle - Math.PI * 0.5;
        const wt = tOpt + state.wind.seed;
        return Math.sin(wt * 0.14) * 0.23 + Math.cos(wt * 0.061) * 0.09;
      }
      const _esPosTmp = { x: 0, y: 0, yaw: 0 };
      function getEscortPos(es, idx, tOpt) {
        const t = (tOpt !== undefined) ? tOpt : ((state && state.time) ? state.time : 0);
        const ph = idx * 1.87 + 0.6;
        const swayAmp = es.role === 'aegis' ? 145 : 225;
        const surgeAmp = es.role === 'aegis' ? 175 : 265;
        const wx = 0.19, wy = 0.14;
        const dx = Math.sin(t * wx + ph) * swayAmp + Math.cos(t * 0.085 + ph * 1.7) * (swayAmp * 0.42);
        const dy = Math.cos(t * wy + ph * 1.3) * surgeAmp + Math.sin(t * 0.072 + ph * 0.9) * (surgeAmp * 0.35);
        _esPosTmp.x = es.x + dx;
        _esPosTmp.y = es.y + dy;
        _esPosTmp.yaw = 0;
        return _esPosTmp;
      }

      let enemyUid = 1;

      function createInitialState(mode = 'title') {
        const up = profile.upgrades;
        const pCfg = getSelectedPilotCfg();
        const pData = getSelectedPilotData();
        const careerLvlBonus = Math.max(0, (pData.level || 1) - 1);
        const acCfg = getSelectedAircraftCfg();
        const syn = getPilotAircraftSynergy(pCfg, acCfg);
        const pt = getPilotTalentBonuses(pCfg, pData, acCfg);
        const baseMaxHp = Math.max(45, 100 + up.titanium * 20 + (pCfg.hullBonus || 0) + (acCfg.hullBonus || 0) + (syn ? syn.hull : 0) + pt.hullBonus + careerLvlBonus * 5);
        const baseMaxFuel = Math.max(60, (acCfg.fuelMax || 100) + (up.engines || 0) * 10 + pt.maxFuelBonus);
        const startLvl = Math.max(1, (profile.carriedLevel || 1) + ((profile.carriedLevel || 1) <= 1 ? pt.startLevelBonus : 0));
        const _curMap = getCurrentMap();
        const _ms = (mode === 'playing' || mode === 'catshot' || mode === 'preflight') && profile.missionSave && profile.missionSave.mapId === _curMap.id
          ? profile.missionSave
          : null;
        if (_ms && _ms.sessionUnlocks) {
          Object.assign(sessionUnlocks, _ms.sessionUnlocks);
          if (typeof _ms.sessionSplashes === 'number') sessionSplashes = Math.max(sessionSplashes, _ms.sessionSplashes);
          if (typeof _ms.sessionCombatSec === 'number') sessionCombatSec = Math.max(sessionCombatSec, _ms.sessionCombatSec);
        }
        const _initState = {
          mode,
          time: 0,
          score: 0,
          kills: 0,
          superCount: 0,
          maxDistNM: 0,
          lastThreatLvl: 0,
          zoneKills: { 1: 0, 2: 0, 3: 0, 4: 0 },
          bossSpawnedStages: {},
          bossDefeatedStages: {},
          surfaceBossSpawnedStages: {},
          surfaceBossDefeatedStages: {},
          allBossesCleared: false,
          buzzPhase: null, // 'buggedOut' -> 'permission'
          buzzPhaseTimer: 0,
          towerBuzz: null,
          screenShake: 0,
          camKickX: 0,
          camKickY: 0,
          bossSlowMoTimer: 0,
          isNightOps: (() => {
            if (mode === 'title') return false;
            // Night Mode active across all 6 Arcade Mode theaters (5% rare launch roll + Dev Console Force Night Ops)
            const _dfN = (typeof getDevFlags === 'function') ? getDevFlags() : null;
            if (_dfN && _dfN.forceNightOps) return true;
            if (_ms && typeof _ms.isNightOps === 'boolean') return _ms.isNightOps;
            return Math.random() < 0.05;
          })(),
          ballState: { active: false, called: false, status: 'BALL', devX: 0, devSpd: 0, grooveLock: 0, wireNum: 3, lastGrade: null },
          texaco: null,
          texacoCd: 26,
          discoveries: [],
          worldLandmarks: (_ms && Array.isArray(_ms.worldLandmarks)) ? _ms.worldLandmarks.map(l => ({ ...l })) : [],
          bearDeathSeq: null,
          sokolDeathSeq: null,
          vlastitelDeathSeq: null,
          zubrDeathSeq: null,
          ekranoplanDeathSeq: null,
          bossEnrageSeq: null,
          sokolWaves: [],
          rasputinTintAlpha: 0,
          discoveryCd: 14,
          inSquall: false,
          sonobuoys: [],
          xpCombo: 0,
          xpComboTimer: 0,
          multiKill: { count: 0, timer: 0, maxTimer: 4.2, tierLabel: '', tierColor: '#fde047', mult: 1.0, flash: 0 },
          bestMultiKill: 0,
          bannerTimer: 0,
          camX: 0,
          camY: 0,

          cargo: { credits: 0, intel: 0, parts: 0 },
          relics: {},
          relicOptSet: {},
          pendingRelics: [],
          relicFx: createRelicFxState(),
          pendingCareerXp: 0,
          // Interactive Catapult Shot Mini-Game state + post-launch boost & climb-out!
          catShot: (mode === 'catshot' || mode === 'preflight') ? { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null, targetPlane: 1 } : null,
          catBoostTimer: 0,
          catBoostMult: 1.0,
          catClimbTimer: 0,
          catClimbTargetPlane: 1,
          catClimbRibbonTimer: 0,
          // Catapult launch boost timer (prevents immediate re-landing for 3.5s after launch!)
          launchTimer: (mode === 'playing' || mode === 'catshot') ? 1.25 : 0,
          trapGrace: (mode === 'playing' || mode === 'catshot') ? 4.5 : 0,
          trapProgress: 0, vertrepCd: 0, vertrepPos: { x: 250, y: -95, t: 1 }, skyhookCd: 0, skyhook: null, radioCamFocus: null,
          // Lightweight Global Wind (Carrier Strike Group steams North into the wind for flight ops!)
          wind: { seed: Math.random() * 100, angle: Math.PI * 0.5, knots: 18, speed: 20, vx: 0, vy: 20, offsetX: 0, offsetY: 0 },
          ciwsTimer: 0,
          hudTimer: 0,
          levelUpDelay: 0,
          pendingLevelUps: 0,
          activeUpgradeHand: [],
          lastUpgradeCardIds: [],

          player: {
            x: 0, y: -10, // Starts right on USS Enterprise Catapult 1!
            heading: -Math.PI / 2, // Pointing North (up) off the bow!
            bank: 0,
            plane: (mode === 'catshot' || mode === 'preflight') ? 0 : 1,
            visualPlane: (mode === 'catshot' || mode === 'preflight') ? 0 : 1,
            savedPlane: 1,
            wingSweep: 0.25,
            hp: baseMaxHp, maxHp: baseMaxHp,
            level: startLvl, xp: 0, xpNext: Math.round(58 * Math.pow(1.45, Math.max(0, startLvl - 1))),
            fuel: baseMaxFuel, maxFuel: baseMaxFuel, bingoBeepTimer: 0,
            invuln: 2.0,
            rollTimer: 0, rollDir: 1, swapCooldown: 0, swapCooldownMax: ALTITUDE_CONFIG.swapCooldownSec,

            burnCharge: pt.startSuperCharge || 0, aceStreak: 0,
            killCounter: 0, hitCounter: 0, overdriveTimer: 0, retaliateTimer: 0,
            lvlOverchargeTimer: 0, streakShieldCd: 0, cheatDeathUsed: false,
            abFuel: 100, abActive: false, abSoundTimer: 0,
            superArmed: false, superActive: false, superCooldown: 0, superCooldownMax: 24,
            superTimer: 0, superMaxDuration: 9.5,
            cardMods: createInflightCardMods(),
            capstones: createInflightCapstones(),
            cardRerollsFree: 2,
            cardRerollsPaid: 0,
            postRollRofTimer: 0,
            killOverclockTimer: 0,
            killOverclockCount: 0,
            guardianAutoFlareCd: 0,

            weapons: (() => {
              const tb = getAircraftTreeBonuses(acCfg.id);
              const baseW = {
                vulcan: 1 + tb.vulcanBonus,
                sidewinder: tb.sidewinderBonus + (hasFittedMissileTree(acCfg.id) ? (up.startSidewinder || 0) : 0),
                sparrow: tb.sparrowBonus,
                phoenix: tb.phoenixBonus,
                wingman: 0,
                flares: up.startFlares || 0,
                afterburner: 0,
                sweep: 0
              };
              if (!profile.carriedWeapons) return baseW;
              return {
                vulcan: Math.max(baseW.vulcan, profile.carriedWeapons.vulcan || 1),
                sidewinder: Math.max(baseW.sidewinder, profile.carriedWeapons.sidewinder || 0),
                sparrow: Math.max(baseW.sparrow, profile.carriedWeapons.sparrow || 0),
                phoenix: Math.max(baseW.phoenix, profile.carriedWeapons.phoenix || 0),
                wingman: profile.carriedWeapons.wingman || 0,
                flares: Math.max(baseW.flares, profile.carriedWeapons.flares || 0),
                afterburner: profile.carriedWeapons.afterburner || 0,
                sweep: profile.carriedWeapons.sweep || 0
              };
            })(),
            gunBurstCount: 0, gunFrenzyStacks: 0, gunFrenzyTimer: 0, missileKillCounter: 0, _rioRippleCd: 0,
            timers: { vulcan: 0, sidewinder: 1.4, sparrow: 2.8, phoenix: 4.2, wingman: 0, flares: 0, superPhoenix: 0, superBoom: 0 },
            wingAngle: 0
          },

          enemies: [], bullets: [], tracers: [], enemyBullets: [], pickups: [],
          particles: [], shockwaves: [], floatingTexts: [],
          spawnTimer: 0.45,
          spawnDirector: createSpawnDirectorState(),
          resumedCheckpoint: false
        };
        if (_ms) {
          _initState.resumedCheckpoint = true;
          _initState.time = _ms.time || 0;
          _initState.score = _ms.score || 0;
          _initState.kills = _ms.kills || 0;
          _initState.maxDistNM = _ms.maxDistNM || 0;
          _initState.superCount = _ms.superCount || 0;
          _initState.zoneKills = { 1: 0, 2: 0, 3: 0, 4: 0, ...(_ms.zoneKills || {}) };
          _initState.bossDefeatedStages = { ...(_ms.bossDefeatedStages || {}) };
          _initState.surfaceBossDefeatedStages = { ...(_ms.surfaceBossDefeatedStages || {}) };
          _initState.bossSpawnedStages = { ...(_ms.bossDefeatedStages || {}) };
          _initState.surfaceBossSpawnedStages = { ...(_ms.surfaceBossDefeatedStages || {}) };
          _initState.player.level = Math.max(1, _ms.level || _initState.player.level);
          _initState.player.xp = _ms.xp || 0;
          _initState.player.xpNext = _ms.xpNext || Math.round(58 * Math.pow(1.45, _initState.player.level - 1));
          if (_ms.weapons) {
            const _baseW = _initState.player.weapons;
            _initState.player.weapons = {
              vulcan: Math.max(_baseW.vulcan || 1, _ms.weapons.vulcan || 1),
              sidewinder: Math.max(_baseW.sidewinder || 0, _ms.weapons.sidewinder || 0),
              sparrow: Math.max(_baseW.sparrow || 0, _ms.weapons.sparrow || 0),
              phoenix: Math.max(_baseW.phoenix || 0, _ms.weapons.phoenix || 0),
              wingman: Math.max(_baseW.wingman || 0, _ms.weapons.wingman || 0),
              flares: Math.max(_baseW.flares || 0, _ms.weapons.flares || 0),
              afterburner: Math.max(_baseW.afterburner || 0, _ms.weapons.afterburner || 0),
              sweep: Math.max(_baseW.sweep || 0, _ms.weapons.sweep || 0)
            };
          }
        }
        return _initState;
      }

      // ============================================================
      // DOM REFERENCES
      // ============================================================
      const hudLayer = document.getElementById('hudLayer');
      const titleOverlay = document.getElementById('titleOverlay');
      const hangarOverlay = document.getElementById('hangarOverlay');
      const upgradeOverlay = document.getElementById('upgradeOverlay');
      const pauseOverlay = document.getElementById('pauseOverlay');
      const gameOverOverlay = document.getElementById('gameOverOverlay');
      const upgradeCards = document.getElementById('upgradeCards');
      const rerollUpgradeBtn = document.getElementById('rerollUpgradeBtn');
      if (rerollUpgradeBtn) {
        rerollUpgradeBtn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          triggerUpgradeReroll();
        });
      }
      const hpBar = document.getElementById('hpBar');
      const hpText = document.getElementById('hpText');
      const fuelBar = document.getElementById('fuelBar');
      const fuelText = document.getElementById('fuelText');
      const xpBar = document.getElementById('xpBar');
      const xpText = document.getElementById('xpText');
      const levelBadge = document.getElementById('levelBadge');
      const cargoSummary = document.getElementById('cargoSummary');
      const distBadge = document.getElementById('distBadge');
      const distBadgeMobile = document.getElementById('distBadgeMobile');
      const threatZoneText = document.getElementById('threatZoneText');
      const lootMultText = document.getElementById('lootMultText');
      const timerText = document.getElementById('timerText');
      const streakPill = document.getElementById('streakPill');
      const scoreText = document.getElementById('scoreText');
      const scoreTextMobile = document.getElementById('scoreTextMobile');
      const killsText = document.getElementById('killsText');
      const superBtn = document.getElementById('superBtn');
      const afterburnerBtn = document.getElementById('afterburnerBtn');
      const altSwapBtn = document.getElementById('altSwapBtn');
      const altSwapFill = document.getElementById('altSwapFill');
      const altSwapModeText = document.getElementById('altSwapModeText');
      const altSwapIcon = document.getElementById('altSwapIcon');
      const mobileGunPadToggleBtn = document.getElementById('mobileGunPadToggleBtn');
      const mobileGunPadModeText = document.getElementById('mobileGunPadModeText');
      const mobileGunPadIcon = document.getElementById('mobileGunPadIcon');
      const mobileGunDpad = document.getElementById('mobileGunDpad');
      const mobileGunDpadRing = document.getElementById('mobileGunDpadRing');
      const mobileGunDpadKnob = document.getElementById('mobileGunDpadKnob');
      const mobileGunDpadTag = document.getElementById('mobileGunDpadTag');
      const dpadArrowN = document.getElementById('dpadArrowN');
      const dpadArrowS = document.getElementById('dpadArrowS');
      const dpadArrowW = document.getElementById('dpadArrowW');
      const dpadArrowE = document.getElementById('dpadArrowE');
      let mobileGunPadEnabled = false;
      const gunPadTouch = { active: false, id: null, ux: 0, uy: -1, mag: 0 };
      const skyhookBtn = document.getElementById('skyhookBtn');
      const skyhookFill = document.getElementById('skyhookFill');
      const skyhookStatus = document.getElementById('skyhookStatus');

      function bankCargoInFlight(label, fuelBoost = 25, hullBoost = 0) {
        if (!state) return false;
        const c = state.cargo;
        const hasCargo = (c.credits > 0 || c.intel > 0 || c.parts > 0);
        if (!hasCargo) return false;
        const p = state.player;
        const rangeBonus = Math.round((state.maxDistNM || 0) * 2.5);
        const syn = getPilotAircraftSynergy(getSelectedPilotCfg(), getSelectedAircraftCfg());
        const _ptExt1 = getPilotTalentBonuses();
        const totalCr = Math.round((c.credits + rangeBonus) * (getSelectedPilotCfg().lootMult || 1) * (syn ? syn.loot : 1) * _ptExt1.lootMult);
        profile.credits += totalCr;
        profile.intel += c.intel;
        profile.parts += c.parts;
        state.cargo = { credits: 0, intel: 0, parts: 0 };
        if (fuelBoost > 0) p.fuel = Math.min(p.maxFuel, p.fuel + fuelBoost);
        if (hullBoost > 0) p.hp = Math.min(p.maxHp, p.hp + hullBoost);
        saveProfile();
        AudioFX.levelUp();
        spawnRing(p.x, p.y, '#4ade80', 18, 125, p.plane);
        const haulStr = `+${totalCr} CR` + (c.intel > 0 ? ` • +${c.intel} INT` : '') + (c.parts > 0 ? ` • +${c.parts} PRT` : '');
        showBanner(`${label} BANKED: ${haulStr}!`, 'border-emerald-400 text-emerald-200');
        addFloatingText(p.x, p.y - 34, `${label} ${haulStr}`, '#4ade80', 12);
        return true;
      }



      function callSkyhook() {
        if (!state || state.mode !== 'playing' || !sessionUnlocks.skyhook) return;
        const c = state.cargo;
        const hasCargo = (c.credits > 0 || c.intel > 0 || c.parts > 0);
        if (!hasCargo) {
          addFloatingText(state.player.x, state.player.y - 26, 'NO CARGO TO EXTRACT', '#94a3b8', 10);
          return;
        }
        if (state.skyhook || state.skyhookCd > 0) return;
        const p = state.player;
        const crossAng = p.heading + (Math.random() < 0.5 ? 0.55 : -0.55);
        const startDist = 520;
        const sx = p.x + Math.cos(p.heading) * 210 - Math.cos(crossAng) * startDist;
        const sy = p.y + Math.sin(p.heading) * 210 - Math.sin(crossAng) * startDist;
        state.skyhook = {
          x: sx, y: sy, angle: crossAng, speed: 128, plane: p.plane,
          life: 24, extracted: false
        };
        state.skyhookCd = 36;
        AudioFX.armed();
        showBanner('✈ KC-130F "SKYHOOK" ON STATION — FLY THROUGH THE GOLD PICKUP RING TO BANK!', 'border-emerald-400 text-amber-200');
        addFloatingText(p.x, p.y - 30, '✈ SKYHOOK INBOUND!', '#4ade80', 11);
      }
      if (skyhookBtn) {
        skyhookBtn.addEventListener('click', (e) => { e.stopPropagation(); AudioFX.unlock(); callSkyhook(); });
      }
      const abFill = document.getElementById('abFill');
      const abPct = document.getElementById('abPct');
      const superFill = document.getElementById('superFill');
      const superLabel = document.getElementById('superLabel');
      const condCharge = document.getElementById('condCharge');
      const condStreak = document.getElementById('condStreak');
      const superKeyHint = document.getElementById('superKeyHint');
      const altInlineBadge = document.getElementById('altInlineBadge');
      const weaponsHud = document.getElementById('weaponsHud');
      const bannerToast = document.getElementById('bannerToast');
      const bannerToastInner = document.getElementById('bannerToastInner');
      const bossHudBar = document.getElementById('bossHudBar');
      const bossNameLabel = document.getElementById('bossNameLabel');
      const bossPlaneLabel = document.getElementById('bossPlaneLabel');
      const bossHpFill = document.getElementById('bossHpFill');
      const highScoreLine = document.getElementById('highScoreLine');
      const muteIcon = document.getElementById('muteIcon');



      function formatTime(sec) {
        return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
      }

      function showBanner(text, colorClass = 'border-amber-400/80 text-amber-300') {
        bannerToastInner.textContent = text;
        bannerToastInner.className = 'font-arcade text-xs sm:text-base font-black tracking-widest px-5 py-1.5 rounded-full border shadow-xl bg-slate-950/90 ' + colorClass;
        bannerToast.classList.remove('opacity-0', '-translate-y-2');
        bannerToast.classList.add('opacity-100', 'translate-y-0');
        state.bannerTimer = 2.6;
      }

      function refreshRecordLine() {
        const _hasCkpt = !!(profile.missionSave && profile.missionSave.mapId === getCurrentMap().id);
        const _startBtn = document.getElementById('startBtn');
        const _hangarLaunchBtn = document.getElementById('launchFromHangarBtn');
        if (_startBtn) _startBtn.textContent = _hasCkpt ? 'RESUME MISSION ▶' : 'LAUNCH SORTIE ▶';
        if (_hangarLaunchBtn) _hangarLaunchBtn.textContent = _hasCkpt ? 'RESUME SAVED MISSION — CATAPULT 1 ▶' : 'LAUNCH NEXT SORTIE — CATAPULT 1 ▶';
        highScoreLine.textContent = `BANKED VAULT: ${profile.credits} CR • ${profile.intel} INTEL • ${profile.parts} PARTS${_hasCkpt ? '  |  ★ MISSION SAVED' : ''}  |  BEST: ${profile.highScore.toLocaleString()} PTS`;
      }

      // ============================================================
      // CARRIER EXTRACTION & HANGAR INVENTORY
      // ============================================================
      function startTowerBuzzCutscene() {
        state.mode = 'towerBuzz';
        state.towerBuzz = {
          timer: 0,
          boomPlayed: false,
          spillPlayed: false,
          callsign: getSelectedPilotCfg().callsign
        };
        AudioFX.planeSwap(true);
      }

      function finishTowerBuzz() {
        const curMap = getCurrentMap();
        const _mintAc = getSelectedAircraftCfg();
        const _mintPilot = getSelectedPilotCfg();
        const _pMint = state.player;
        const mintSnapshot = {
          aircraftId: _mintAc.id,
          aircraftName: _mintAc.name,
          pilotId: _mintPilot.id,
          pilotCallsign: _mintPilot.callsign || 'MAVERICK',
          mapName: curMap.name,
          maxHp: Math.round(_pMint.maxHp || 120),
          level: _pMint.level || 1,
          score: Math.round(state.score || 0),
          kills: Math.round(state.kills || 0),
          weapons: { ..._pMint.weapons },
          cardMods: _pMint.cardMods ? JSON.parse(JSON.stringify(_pMint.cardMods)) : {},
          capstones: _pMint.capstones ? { ..._pMint.capstones } : { guns: null, flight: null, defense: null, munitions: null }
        };
        const c = state.cargo;
        const clearBonusCr = 500;
        const rangeBonus = Math.round(state.maxDistNM * 2.5);
        const totalCr = c.credits + rangeBonus + clearBonusCr;

        profile.credits += totalCr;
        profile.intel += c.intel + 2;
        profile.parts += c.parts + 2;
        profile.extractions += 1;
        profile.clearedMaps[curMap.id] = true;
        const pd = getSelectedPilotData();
        pd.clears = (pd.clears || 0) + 1;
        const careerDebrief = flushPendingCareerXP(250);

        // Theater cleared — clear mid-mission checkpoint & carry over ordnance into the next theater!
        profile.missionSave = null;
        profile.carriedWeapons = { ...state.player.weapons };
        profile.carriedLevel = state.player.level || 1;
        const wasLockedL2 = !isLevel2Unlocked();
        const loopLevel1 = shouldLoopLevel1OnClear(curMap.id, profileStore);
        let unlockedDemoAc = null;
        if (loopLevel1) {
          const grantRes = grantNextDemoAircraft(profileStore.ownedAircraft, AIRCRAFT);
          profileStore.ownedAircraft = grantRes.ownedAircraft;
          unlockedDemoAc = grantRes.unlockedAircraft;
          _acCacheKey = '';
          selectedMapIdx = 0;
          resetDemoLevelState(profile, sessionUnlocks, false);
          sessionSplashes = 0;
          sessionCombatSec = 0;
          if (typeof invalidateAircraftBonusCache === 'function') invalidateAircraftBonusCache();
          if (typeof syncUnlockHud === 'function') syncUnlockHud();
        } else if (curMap.id === 'indian_ocean') {
          unlockCoronadoAndHornet();
        } else if (curMap.id === 'coronado') {
          unlockMiramarAndIntruder();
        } else if (curMap.id === 'miramar') {
          unlockPaxAndF35();
        } else if (curMap.id === 'pax_river') {
          unlockChinaLakeAndF22();
        } else if (curMap.id === 'china_lake') {
          unlockArea51AndS4();
        } else {
          selectedMapIdx = clampSelectedMapIdx(selectedMapIdx, profileStore, getMaxUnlockedMapIdx());
          profile.currentCampaignIdx = selectedMapIdx;
        }
        if (state.score > profile.highScore) profile.highScore = state.score;
        saveProfile();
        recordLeaderboardRun('BUZZED');
        refreshRecordLine();
        renderMapSelector();
        renderPilotSelector();
        renderAircraftBayUI();

        AudioFX.playTrack('menu', false);
        openHangar({
          credits: totalCr, intel: c.intel + 2, parts: c.parts + 2,
          maxNM: state.maxDistNM,
          buzzCleared: true,
          mintSnapshot,
          level1Loop: loopLevel1,
          unlockedAircraftName: unlockedDemoAc ? unlockedDemoAc.name : null,
          rescuedIceman: !loopLevel1 && wasLockedL2 && curMap.id === 'indian_ocean',
          nextMapName: getCurrentMap().name,
          careerDebrief
        });
      }

      // ============================================================
      // LSO "PADDLES" TRAP GRADING & SQUADRON GREENIE BOARD (LAST 5)
      // ============================================================
      function recordGreenieTrap(entry) {
        const pd = getSelectedPilotData();
        if (!pd) return;
        if (!Array.isArray(pd.greenieBoard)) pd.greenieBoard = [];
        pd.greenieBoard.unshift(entry);
        if (pd.greenieBoard.length > 5) pd.greenieBoard.length = 5;
        saveProfile();
      }

      function computeApproachLineup(p) {
        return computeCarrierApproachLineup(p, getFleetTurn());
      }

      function evaluateCarrierTrap(p) {
        return evaluateCarrierTrapGrade({
          player: p,
          fleetTurn: getFleetTurn(),
          isNightOps: !!state.isNightOps,
          grooveLock: state.ballState ? (state.ballState.grooveLock || 0) : 0,
          isLsoSpecialty: getSelectedPilotCfg().specialty === 'lso',
          allBossesCleared: !!state.allBossesCleared
        });
      }

      function completeExtraction() {
        const c = state.cargo;
        const rangeBonus = Math.round(state.maxDistNM * 2.5);
        const _extSyn = getPilotAircraftSynergy();
        const _ptExt2 = getPilotTalentBonuses();
        const _trapGrade = state._pendingTrapGrade || evaluateCarrierTrap(state.player);
        state._pendingTrapGrade = null;
        if (_trapGrade) recordGreenieTrap(_trapGrade);
        const _trapBonusCr = _trapGrade ? (_trapGrade.bonus || 0) : 0;
        const _trapBonusXp = _trapGrade ? (_trapGrade.xp || 0) : 0;
        if (_trapBonusXp > 0) bankMissionCareerXP(_trapBonusXp);
        const totalCr = Math.round((c.credits + rangeBonus) * (getSelectedPilotCfg().lootMult || 1) * (_extSyn ? _extSyn.loot : 1) * _ptExt2.lootMult * (hasRelicOpt('caterpillar_bounty') ? 1.45 : 1.0) * (hasRelicOpt('ascendant_protocol') ? 1.40 : 1.0)) + _trapBonusCr;

        const _ftT = getFleetTurn();
        state.camKickX = Math.sin(_ftT) * 18;
        state.camKickY = -Math.cos(_ftT) * 18;
        state.screenShake = Math.max(state.screenShake, 12);
        if (_trapGrade) {
          showBanner(`PADDLES: "${_trapGrade.label}!${_trapBonusCr ? ` +${_trapBonusCr} CR` : ''}"`, _trapGrade.night ? 'border-amber-300 text-amber-200' : 'border-emerald-400 text-emerald-200');
        }

        profile.credits += totalCr;
        profile.intel += c.intel;
        profile.parts += c.parts;
        profile.extractions += 1;
        profile.carriedWeapons = { ...state.player.weapons };
        profile.carriedLevel = state.player.level || 1;
        let careerDebrief = null;
        if (state.allBossesCleared) {
          careerDebrief = flushPendingCareerXP(60 + Math.round(state.maxDistNM * 2));
        } else {
          bankMissionCareerXP(30 + Math.round(state.maxDistNM));
        }
        if (state.score > profile.highScore) profile.highScore = state.score;
        saveProfile();
        recordLeaderboardRun('TRAPPED');
        refreshRecordLine();
        renderPilotSelector();

        let savedMidMission = false;
        let level1LoopCleared = false;
        if (state.allBossesCleared) {
          profile.missionSave = null;
          const clearedId = getCurrentMap().id;
          profile.clearedMaps[clearedId] = true;
          level1LoopCleared = shouldLoopLevel1OnClear(clearedId, profileStore);
          if (level1LoopCleared) {
            selectedMapIdx = 0;
            resetDemoLevelState(profile, sessionUnlocks, false);
            sessionSplashes = 0;
            sessionCombatSec = 0;
            if (typeof invalidateAircraftBonusCache === 'function') invalidateAircraftBonusCache();
            if (typeof syncUnlockHud === 'function') syncUnlockHud();
          } else if (clearedId === 'indian_ocean') {
            unlockCoronadoAndHornet();
          } else if (clearedId === 'coronado') {
            unlockMiramarAndIntruder();
          } else if (clearedId === 'miramar') {
            unlockPaxAndF35();
          } else if (clearedId === 'pax_river') {
            unlockChinaLakeAndF22();
          } else if (clearedId === 'china_lake') {
            unlockArea51AndS4();
          } else {
            selectedMapIdx = clampSelectedMapIdx(selectedMapIdx, profileStore, getMaxUnlockedMapIdx());
            profile.currentCampaignIdx = selectedMapIdx;
          }
          saveProfile();
          renderMapSelector();
          renderPilotSelector();
          renderAircraftBayUI();
        } else {
          // Save full mid-mission state at base so landing lets you refit or return later right where you left off!
          savedMidMission = true;
          profile.missionSave = {
            mapId: getCurrentMap().id,
            isNightOps: !!state.isNightOps,
            time: state.time || 0,
            score: Math.round(state.score || 0),
            kills: state.kills || 0,
            maxDistNM: state.maxDistNM || 0,
            superCount: state.superCount || 0,
            zoneKills: { ...(state.zoneKills || { 1: 0, 2: 0, 3: 0, 4: 0 }) },
            bossDefeatedStages: { ...(state.bossDefeatedStages || {}) },
            worldLandmarks: Array.isArray(state.worldLandmarks) ? state.worldLandmarks.map(l => ({ ...l })) : [],
            surfaceBossDefeatedStages: { ...(state.surfaceBossDefeatedStages || {}) },
            weapons: { ...state.player.weapons },
            level: state.player.level || 1,
            xp: state.player.xp || 0,
            xpNext: state.player.xpNext || 58,
            sessionUnlocks: { ...sessionUnlocks },
            sessionSplashes,
            sessionCombatSec,
            savedAt: Date.now()
          };
          saveProfile();
        }
        AudioFX.carrierTrap();
        const haulObj = {
          credits: totalCr,
          intel: c.intel,
          parts: c.parts,
          maxNM: state.maxDistNM,
          checkpointSaved: savedMidMission,
          level1Loop: level1LoopCleared,
          nextMapName: getCurrentMap().name,
          careerDebrief
        };
        if (savedMidMission) {
          // MID-MISSION TRAP: Keep the ENTIRE live mission intact, park jet on deck, refuel/repair 100%, and open Lite Flight Deck Pit-Stop!
          state.cargo = { credits: 0, intel: 0, parts: 0 };
          state.trapProgress = 0;
          if (state.ballState) { state.ballState.grooveLock = 0; state.ballState.called = false; }
          if (state.sonobuoys) state.sonobuoys.length = 0;
          state.player.x = 0;
          state.player.y = 0;
          state.player.heading = -Math.PI / 2;
          state.player.bank = 0;
          state.player.hp = state.player.maxHp;
          state.player.fuel = state.player.maxFuel;
          state.camX = 0;
          state.camY = 85;
          state.midMissionDocked = true;
          state._lastHaul = haulObj;
          state.mode = 'pitstop';
          updateHud(0, getThreatInfo(0));
          openFlightDeckPitstop(haulObj);
        } else {
          AudioFX.playTrack('menu', false);
          openHangar(haulObj);
        }
      }

      function syncLivePlayerUpgrades() {
        if (!state || !state.player) return;
        invalidateAircraftBonusCache();
        const p = state.player;
        const up = profile.upgrades;
        const pCfg = getSelectedPilotCfg();
        const pData = getSelectedPilotData();
        const careerLvlBonus = Math.max(0, (pData.level || 1) - 1);
        const acCfg = getSelectedAircraftCfg();
        const syn = getPilotAircraftSynergy(pCfg, acCfg);
        const pt = getPilotTalentBonuses(pCfg, pData, acCfg);
        const newMaxHp = Math.max(45, 100 + up.titanium * 20 + (pCfg.hullBonus || 0) + (acCfg.hullBonus || 0) + (syn ? syn.hull : 0) + pt.hullBonus + careerLvlBonus * 5);
        p.maxHp = Math.max(p.maxHp, newMaxHp);
        p.hp = p.maxHp;
        p.maxFuel = Math.max(p.maxFuel, (acCfg.fuelMax || 100) + (up.engines || 0) * 10 + pt.maxFuelBonus);
        p.fuel = p.maxFuel;
        const tb = getAircraftTreeBonuses(acCfg.id);
        p.weapons.vulcan = Math.max(p.weapons.vulcan, 1 + (tb.vulcanBonus || 0));
        p.weapons.sidewinder = Math.max(p.weapons.sidewinder, (tb.sidewinderBonus || 0) + (up.startSidewinder || 0));
        p.weapons.sparrow = Math.max(p.weapons.sparrow, tb.sparrowBonus || 0);
        p.weapons.phoenix = Math.max(p.weapons.phoenix, tb.phoenixBonus || 0);
        p.weapons.flares = Math.max(p.weapons.flares, up.startFlares || 0);
        updateWeaponsHud();
        if (typeof updateRelicsHudStrip === 'function') updateRelicsHudStrip();
        updateHud(0, getThreatInfo(0));
      }

      function renderPitstopRecs() {
        const grid = document.getElementById('pitstopRecsGrid');
        const vault = document.getElementById('pitstopVaultBadge');
        if (!grid) return;
        if (vault) vault.textContent = `${profile.credits} CR • ${profile.intel} INT • ${profile.parts} PRT`;
        grid.innerHTML = '';

        const ac = getSelectedAircraftCfg();
        const tree = AIRCRAFT_TREES[ac.id] || AIRCRAFT_TREES.f14;
        const owned = getAircraftTreeOwned(ac.id);
        const recs = [];
        checkZone1MunitionsUnlock({ announce: false });
        const freeMslAvail = !!(profile.freeMissilePick || (profile.freeMissilePickByAc && profile.freeMissilePickByAc[ac.id])) && !hasFittedMissileTree(ac.id);
        const missilesOpen = !!(profile.missilesTreeUnlocked || sessionUnlocks.missiles);

        const checkNodes = (nodes, isMsl) => {
          for (const n of nodes) {
            if (owned[n.id]) continue;
            if (isMsl && !missilesOpen && !freeMslAvail) continue;
            const reqOk = (!n.req || n.req.every(r => owned[r])) && (!n.reqAny || n.reqAny.some(r => owned[r]));
            if (!reqOk) continue;
            const isFree = isMsl && n.tier === 1 && freeMslAvail;
            const crCost = isFree ? 0 : n.cr;
            const prtCost = isFree ? 0 : n.prt;
            const canBuy = profile.credits >= crCost && profile.parts >= prtCost;
            recs.push({
              priority: isFree ? 0 : (canBuy ? 1 : 3),
              badge: isFree ? '★ FREE MISSILE FIT' : (isMsl ? `T${n.tier} MISSILES` : `T${n.tier} GUNS`),
              name: n.name,
              desc: n.desc,
              costText: isFree ? 'FREE INSTALL ▶' : `${crCost} CR${prtCost ? ` + ${prtCost} PRT` : ''}`,
              canBuy, isFree,
              onBuy: () => {
                if (isFree) {
                  profile.freeMissilePick = false;
                  if (profile.freeMissilePickByAc) profile.freeMissilePickByAc[ac.id] = false;
                } else {
                  profile.credits -= crCost;
                  profile.parts -= prtCost;
                }
                owned[n.id] = true;
                saveProfile();
                syncLivePlayerUpgrades();
                AudioFX.levelUp();
                renderPitstopRecs();
              }
            });
          }
        };
        checkNodes(tree.missiles, true);
        checkNodes(tree.guns, false);

        const _pSkins = getAircraftSystemSkin(ac.id).hangar || {};
        for (const rawU of HANGAR_UPGRADES) {
          const u = _pSkins[rawU.id] ? { ...rawU, name: _pSkins[rawU.id].name, desc: _pSkins[rawU.id].desc } : rawU;
          const lvl = profile.upgrades[u.id] || 0;
          if (lvl >= u.maxLvl) continue;
          const crNeed = u.baseCr + lvl * u.stepCr;
          const prtNeed = u.basePart + lvl * u.stepPart;
          const canBuy = profile.credits >= crNeed && profile.parts >= prtNeed;
          recs.push({
            priority: canBuy ? 2 : 4,
            badge: `AIRFRAME LVL ${lvl + 1}/${u.maxLvl}`,
            name: u.name,
            desc: u.desc,
            costText: `${crNeed} CR${prtNeed ? ` + ${prtNeed} PRT` : ''}`,
            canBuy, isFree: false,
            onBuy: () => {
              profile.credits -= crNeed;
              profile.parts -= prtNeed;
              profile.upgrades[u.id] = lvl + 1;
              saveProfile();
              syncLivePlayerUpgrades();
              AudioFX.levelUp();
              renderPitstopRecs();
            }
          });
        }

        recs.sort((a, b) => a.priority - b.priority);
        const topRecs = recs.slice(0, 4);
        if (!topRecs.length) {
          grid.innerHTML = '<div class="col-span-2 text-center py-3 text-xs text-emerald-300 font-arcade">ALL RECOMMENDED SYSTEMS MAXED — READY FOR TAKEOFF!</div>';
          return;
        }
        topRecs.forEach(item => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `mfd-card w-full text-left rounded-xl p-3 transition flex flex-col justify-between gap-2 ${
            item.canBuy ? 'cursor-pointer border-amber-400/60 hover:border-amber-300' : 'opacity-65 cursor-not-allowed'
          }`;
          btn.innerHTML = `
            <div class="pointer-events-none">
              <div class="flex items-center justify-between gap-1 mb-1">
                <span class="font-arcade text-[9px] font-black px-1.5 py-0.5 rounded ${item.isFree ? 'bg-amber-400 text-slate-950' : 'bg-sky-950 text-sky-300 border border-sky-400/40'}">${item.badge}</span>
                <span class="font-arcade text-[10px] font-black ${item.canBuy ? 'text-amber-300' : 'text-slate-400'}">${item.costText}</span>
              </div>
              <div class="font-arcade text-xs font-black text-white">${item.name}</div>
              <p class="text-[11px] text-slate-300 leading-snug mt-0.5 line-clamp-2">${item.desc}</p>
            </div>
          `;
          if (item.canBuy) {
            btn.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); item.onBuy(); });
            btn.addEventListener('click', (ev) => { if (ev.detail === 0) item.onBuy(); });
          }
          grid.appendChild(btn);
        });
      }

      function openFlightDeckPitstop(haul) {
        const ov = document.getElementById('pitstopOverlay');
        const haulLine = document.getElementById('pitstopHaulLine');
        if (haulLine && haul) {
          haulLine.textContent = `BANKED: +${haul.credits} CR • +${haul.intel} INTEL • +${haul.parts} PARTS  (MAX ${haul.maxNM.toFixed(1)} NM)`;
        }
        renderPitstopRecs();
        if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
      }

      function resumeFromFlightDeck() {
        const pfPit = document.getElementById('pitstopOverlay');
        if (pfPit) { pfPit.classList.add('hidden'); pfPit.classList.remove('flex'); }
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        hudLayer.classList.remove('hidden'); hudLayer.classList.add('flex');
        if (!state || !state.midMissionDocked) { startGame(); return; }
        syncLivePlayerUpgrades();
        state.midMissionDocked = false;
        state.trapGrace = 4.5;
        state.trapProgress = 0;
        state.player.heading = -Math.PI / 2;
        state.player.y = -48;
        state.mode = 'playing';
        lastTime = null;
        simAccum = 0;
        AudioFX.catapult();
        // Keep live mission music playing seamlessly without restarting!
        showBanner('⚡ LAUNCHED OFF THE DECK — MISSION CONTINUES!', 'border-emerald-400 text-emerald-200');
      }


      function updateReadyRoomBadges() {
        const avail = getPilotAvailableTalentPoints();
        const label = avail > 0 ? `★ READY ROOM (${avail})` : '★ READY ROOM';
        ['openReadyRoomTitleBtn', 'openReadyRoomHangarBtn', 'openReadyRoomGoBtn'].forEach((id) => {
          const b = document.getElementById(id);
          if (!b) return;
          b.textContent = label;
          b.classList.toggle('animate-pulse', avail > 0);
        });
        // Keep Ready Room strictly between missions — hide Hangar's Ready Room button while docked mid-mission!
        const hBtn = document.getElementById('openReadyRoomHangarBtn');
        if (hBtn) {
          const midDocked = !!(state && state.midMissionDocked);
          hBtn.classList.toggle('hidden', midDocked);
        }
      }

      function openReadyRoom() {
        if (state && state.midMissionDocked) return; // Strictly between missions
        if (state) state.mode = 'readyroom';
        titleOverlay.classList.add('hidden');
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        gameOverOverlay.classList.add('hidden'); gameOverOverlay.classList.remove('flex');
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        renderReadyRoomUI();
        const ov = document.getElementById('readyRoomOverlay');
        if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
      }

      function closeReadyRoomToTitle() {
        openArcadeTitle();
        updateReadyRoomBadges();
      }

      // Authentic U.S. Navy Ribbon & Medal stripe palettes (real USN patterns + on-theme Naval Aviation honors!)
      const USN_RIBBON_STYLES = {
        // Hotshot / Valor & Air Combat
        hs_redline:  { bg: 'linear-gradient(90deg, #1d3557 0 24%, #eab308 24% 38%, #1d3557 38% 62%, #eab308 62% 76%, #1d3557 76% 100%)', dev: '' },
        hs_danger:   { bg: 'linear-gradient(90deg, #facc15 0 26%, #1d4ed8 26% 40%, #dc2626 40% 48%, #f8fafc 48% 52%, #1d4ed8 52% 60%, #dc2626 60% 74%, #facc15 74% 100%)', dev: '' },
        hs_buzz:     { bg: 'linear-gradient(90deg, #1e3a8a 0 18%, #f59e0b 18% 32%, #1e3a8a 32% 68%, #f59e0b 68% 82%, #1e3a8a 82% 100%)', dev: '★' },
        hs_reflex:   { bg: 'linear-gradient(90deg, #065f46 0 14%, #f97316 14% 24%, #065f46 24% 76%, #f97316 76% 86%, #065f46 86% 100%)', dev: '' },
        hs_blood:    { bg: 'linear-gradient(90deg, #1e3a8a 0 22%, #f8fafc 22% 36%, #dc2626 36% 64%, #f8fafc 64% 78%, #1e3a8a 78% 100%)', dev: '★', devCol: '#e2e8f0' },
        hs_streak:   { bg: 'linear-gradient(90deg, #1e3a8a 0 12%, #f8fafc 12% 18%, #1e3a8a 18% 41%, #f8fafc 41% 46%, #dc2626 46% 54%, #f8fafc 54% 59%, #1e3a8a 59% 82%, #f8fafc 82% 88%, #1e3a8a 88% 100%)', dev: '★', devCol: '#fde047' },
        hs_keystone: { bg: 'linear-gradient(90deg, #172554 0 38%, #f8fafc 38% 62%, #172554 62% 100%)', dev: '★', devCol: '#facc15' },

        // Tactician / Precision & Command
        tc_firectl:  { bg: 'linear-gradient(90deg, #1e3a8a 0 18%, #15803d 18% 30%, #1e3a8a 30% 70%, #15803d 70% 82%, #1e3a8a 82% 100%)', dev: 'E', devCol: '#e2e8f0' },
        tc_telem:    { bg: 'linear-gradient(90deg, #1d4ed8 0 14%, #f8fafc 14% 86%, #1d4ed8 86% 100%)', dev: 'E', devCol: '#0f172a' },
        tc_econ:     { bg: 'linear-gradient(90deg, #065f46 0 16%, #f8fafc 16% 24%, #065f46 24% 76%, #f8fafc 76% 84%, #065f46 84% 100%)', dev: '' },
        tc_alpha:    { bg: 'linear-gradient(90deg, #1d4ed8 0 14%, #f8fafc 14% 22%, #0d9488 22% 78%, #f8fafc 78% 86%, #1d4ed8 86% 100%)', dev: '' },
        tc_wing:     { bg: 'linear-gradient(90deg, #9f1239 0 14%, #f8fafc 14% 22%, #9f1239 22% 78%, #f8fafc 78% 86%, #9f1239 86% 100%)', dev: '' },
        tc_exec:     { bg: 'linear-gradient(90deg, #f8fafc 0 10%, #be123c 10% 90%, #f8fafc 90% 100%)', dev: 'V', devCol: '#fbbf24' },
        tc_keystone: { bg: 'linear-gradient(90deg, #38bdf8 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '★', devCol: '#fef08a' },

        // Veteran / Endurance & Combat Fortitude
        vt_bulkhead: { bg: 'linear-gradient(90deg, #dc2626 0 28%, #facc15 28% 36%, #1e3a8a 36% 42%, #f8fafc 42% 46%, #dc2626 46% 54%, #f8fafc 54% 58%, #1e3a8a 58% 64%, #facc15 64% 72%, #dc2626 72% 100%)', dev: '' },
        vt_mud:      { bg: 'linear-gradient(90deg, #eab308 0 34%, #1e3a8a 34% 43%, #dc2626 43% 57%, #1e3a8a 57% 66%, #eab308 66% 100%)', dev: '' },
        vt_patch:    { bg: 'linear-gradient(90deg, #f8fafc 0 12%, #6d28d9 12% 88%, #f8fafc 88% 100%)', dev: '' },
        vt_flak:     { bg: 'linear-gradient(90deg, #dc2626 0 40%, #f8fafc 40% 45%, #1e3a8a 45% 55%, #f8fafc 55% 60%, #dc2626 60% 100%)', dev: 'V', devCol: '#fbbf24' },
        vt_tanker:   { bg: 'linear-gradient(90deg, #991b1b 0 100%)', dev: '★', devCol: '#f59e0b' },
        vt_jugger:   { bg: 'linear-gradient(90deg, #1e3a8a 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '' },
        vt_keystone: { bg: 'linear-gradient(90deg, #60a5fa 0 100%)', dev: '★★★', devCol: '#ffffff' },

        // Scavenger / Unit Citations & Naval Aviation Logistics
        sv_magnet:   { bg: 'linear-gradient(90deg, #15803d 0 14%, #dc2626 14% 26%, #facc15 26% 38%, #1d4ed8 38% 62%, #facc15 62% 74%, #dc2626 74% 86%, #15803d 86% 100%)', dev: '' },
        sv_fast:     { bg: 'linear-gradient(90deg, #15803d 0 28%, #1d4ed8 28% 36%, #facc15 36% 44%, #dc2626 44% 56%, #facc15 56% 64%, #1d4ed8 64% 72%, #15803d 72% 100%)', dev: '' },
        sv_cargo:    { bg: 'linear-gradient(180deg, #1d4ed8 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '' },
        sv_payroll:  { bg: 'linear-gradient(90deg, #15803d 0 16%, #eab308 16% 24%, #78350f 24% 32%, #0f172a 32% 40%, #38bdf8 40% 47%, #1d4ed8 47% 53%, #f8fafc 53% 57%, #dc2626 57% 64%, #38bdf8 64% 72%, #eab308 72% 84%, #15803d 84% 100%)', dev: '' },
        sv_jackpot:  { bg: 'linear-gradient(90deg, #0f172a 0 20%, #eab308 20% 34%, #059669 34% 66%, #eab308 66% 80%, #0f172a 80% 100%)', dev: '★', devCol: '#fef08a' },
        sv_overchg:  { bg: 'linear-gradient(90deg, #ca8a04 0 24%, #1e3a8a 24% 42%, #dc2626 42% 58%, #1e3a8a 58% 76%, #ca8a04 76% 100%)', dev: '★', devCol: '#fde047' },
        sv_keystone: { bg: 'linear-gradient(90deg, #1e3a8a 0 34%, #facc15 34% 66%, #1e3a8a 66% 100%)', dev: '★', devCol: '#fef08a' },
        // EW Jammer (SPARKS)
        ew_band:     { bg: 'linear-gradient(90deg, #4c1d95 0 28%, #38bdf8 28% 72%, #4c1d95 72% 100%)', dev: 'E', devCol: '#f8fafc' },
        ew_chaff:    { bg: 'linear-gradient(90deg, #1d4ed8 0 18%, #facc15 18% 36%, #dc2626 36% 64%, #facc15 64% 82%, #1d4ed8 82% 100%)', dev: '' },
        ew_pulse:    { bg: 'linear-gradient(90deg, #1e3a8a 0 22%, #f59e0b 22% 40%, #1e3a8a 40% 60%, #f59e0b 60% 78%, #1e3a8a 78% 100%)', dev: '' },
        ew_shield:   { bg: 'linear-gradient(90deg, #15803d 0 26%, #f8fafc 26% 36%, #15803d 36% 64%, #f8fafc 64% 74%, #15803d 74% 100%)', dev: 'V', devCol: '#fde047' },
        ew_jam:      { bg: 'linear-gradient(90deg, #991b1b 0 14%, #f8fafc 14% 24%, #991b1b 24% 76%, #f8fafc 76% 86%, #991b1b 86% 100%)', dev: 'V', devCol: '#fde047' },
        ew_surge:    { bg: 'linear-gradient(90deg, #1e3a8a 0 28%, #f8fafc 28% 38%, #dc2626 38% 62%, #f8fafc 62% 72%, #1e3a8a 72% 100%)', dev: '★', devCol: '#fde047' },
        ew_keystone: { bg: 'linear-gradient(90deg, #1e3a8a 0 34%, #facc15 34% 66%, #1e3a8a 66% 100%)', dev: '★', devCol: '#fef08a' },
        // Deck LSO (PADDLES)
        lso_fuel:    { bg: 'linear-gradient(90deg, #0f172a 0 22%, #38bdf8 22% 38%, #facc15 38% 62%, #38bdf8 62% 78%, #0f172a 78% 100%)', dev: '' },
        lso_deck:    { bg: 'linear-gradient(90deg, #15803d 0 24%, #facc15 24% 40%, #dc2626 40% 60%, #facc15 60% 76%, #15803d 76% 100%)', dev: '' },
        lso_night:   { bg: 'linear-gradient(90deg, #020617 0 25%, #facc15 25% 42%, #1d4ed8 42% 58%, #facc15 58% 75%, #020617 75% 100%)', dev: '' },
        lso_ball:    { bg: 'linear-gradient(90deg, #065f46 0 24%, #facc15 24% 40%, #065f46 40% 60%, #facc15 60% 76%, #065f46 76% 100%)', dev: '' },
        lso_wire:    { bg: 'linear-gradient(90deg, #dc2626 0 34%, #f8fafc 34% 44%, #1d4ed8 44% 56%, #f8fafc 56% 66%, #dc2626 66% 100%)', dev: 'V', devCol: '#fde047' },
        lso_sar:     { bg: 'linear-gradient(90deg, #1e3a8a 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '★', devCol: '#fef08a' },
        lso_keystone:{ bg: 'linear-gradient(90deg, #38bdf8 0 100%)', dev: '★★★', devCol: '#ffffff' },
        // Test Pilot (GHOST)
        tp_mach:     { bg: 'linear-gradient(90deg, #dc2626 0 26%, #f8fafc 26% 34%, #1d4ed8 34% 42%, #facc15 42% 58%, #1d4ed8 58% 66%, #f8fafc 66% 74%, #dc2626 74% 100%)', dev: '' },
        tp_crit:     { bg: 'linear-gradient(90deg, #0f172a 0 24%, #f8fafc 24% 42%, #1e3a8a 42% 58%, #f8fafc 58% 76%, #0f172a 76% 100%)', dev: '' },
        tp_evade:    { bg: 'linear-gradient(90deg, #1e3a8a 0 28%, #f8fafc 28% 38%, #dc2626 38% 62%, #f8fafc 62% 72%, #1e3a8a 72% 100%)', dev: '' },
        tp_kinetic:  { bg: 'linear-gradient(90deg, #1e3a8a 0 22%, #f59e0b 22% 40%, #1e3a8a 40% 60%, #f59e0b 60% 78%, #1e3a8a 78% 100%)', dev: '' },
        tp_4th:      { bg: 'linear-gradient(90deg, #1d4ed8 0 24%, #f8fafc 24% 38%, #dc2626 38% 62%, #f8fafc 62% 76%, #1d4ed8 76% 100%)', dev: '★', devCol: '#f8fafc' },
        tp_super:    { bg: 'linear-gradient(90deg, #0284c7 0 26%, #f8fafc 26% 36%, #dc2626 36% 64%, #f8fafc 64% 74%, #0284c7 74% 100%)', dev: '★', devCol: '#fde047' },
        tp_keystone: { bg: 'linear-gradient(90deg, #1e3a8a 0 38%, #f8fafc 38% 62%, #1e3a8a 62% 100%)', dev: '★', devCol: '#fde047' },
        // Fire Control (SPOOKY)
        gs_splash:   { bg: 'linear-gradient(90deg, #dc2626 0 24%, #f59e0b 24% 42%, #1e293b 42% 58%, #f59e0b 58% 76%, #dc2626 76% 100%)', dev: '' },
        gs_armor:    { bg: 'linear-gradient(180deg, #1d4ed8 0 33%, #facc15 33% 67%, #dc2626 67% 100%)', dev: '' },
        gs_rof:      { bg: 'linear-gradient(90deg, #b45309 0 26%, #facc15 26% 42%, #7f1d1d 42% 58%, #facc15 58% 74%, #b45309 74% 100%)', dev: '' },
        gs_repair:   { bg: 'linear-gradient(90deg, #15803d 0 26%, #f8fafc 26% 36%, #15803d 36% 64%, #f8fafc 64% 74%, #15803d 74% 100%)', dev: '' },
        gs_boss:     { bg: 'linear-gradient(90deg, #1d4ed8 0 24%, #f8fafc 24% 38%, #dc2626 38% 62%, #f8fafc 62% 76%, #1d4ed8 76% 100%)', dev: '★', devCol: '#fde047' },
        gs_retal:    { bg: 'linear-gradient(90deg, #f8fafc 0 12%, #6b21a8 12% 88%, #f8fafc 88% 100%)', dev: '★', devCol: '#fde047' },
        gs_keystone: { bg: 'linear-gradient(90deg, #0284c7 0 28%, #facc15 28% 42%, #dc2626 42% 58%, #facc15 58% 72%, #0284c7 72% 100%)', dev: '★', devCol: '#fef08a' }
      };

      function renderNavyRibbonBar(nodeId, curRank = 0, maxRank = 1, compact = false) {
        const cfg = USN_RIBBON_STYLES[nodeId] || { bg: 'linear-gradient(90deg, #1e3a8a 0 33%, #facc15 33% 67%, #1e3a8a 67% 100%)', dev: '' };
        const w = compact ? '38px' : '54px';
        const h = compact ? '13px' : '18px';
        let devTxt = cfg.dev || '';
        // Multi-rank ribbons earn a Gold Award Star at Rank 2+!
        if (curRank >= 2 && !devTxt) devTxt = '★';
        const devCol = cfg.devCol || (curRank >= 2 ? '#fde047' : '#f8fafc');
        const fontSz = compact ? '7px' : '9px';
        const dimStyle = (!compact && curRank === 0) ? 'opacity:0.65; filter:saturate(0.7);' : '';
        return `<span class="usn-ribbon" style="width:${w};height:${h};background:${cfg.bg};${dimStyle}">${devTxt ? `<span class="usn-ribbon-dev" style="color:${devCol};font-size:${fontSz};letter-spacing:0.5px;">${devTxt}</span>` : ''}</span>`;
      }

      function renderPilotRibbonRack(pl, pd, mode = 'full') {
        const tree = PILOT_TALENT_TREES[pl.specialty] || PILOT_TALENT_TREES.hotshot;
        const earned = [...tree.nodes]
          .filter(n => ((pd.pilotTalents || {})[n.id] || 0) > 0)
          .sort((a, b) => b.tier - a.tier);
        if (!earned.length) {
          if (mode === 'strip') return '';
          return `<div class="mt-1.5 px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/70 font-arcade text-[7px] text-slate-500 tracking-wider">RIBBON RACK EMPTY</div>`;
        }
        // Build authentic 3-across Dress Blues rows (top row centered when 1-2 ribbons, bottom rows 3-wide!)
        const rows = [];
        const rem = earned.length % 3;
        let idx = 0;
        if (rem > 0) { rows.push(earned.slice(0, rem)); idx = rem; }
        while (idx < earned.length) { rows.push(earned.slice(idx, idx + 3)); idx += 3; }

        const isMini = mode !== 'full';
        const rw = mode === 'strip' ? '22px' : (mode === 'card' ? '30px' : '40px');
        const rh = mode === 'strip' ? '7px'  : (mode === 'card' ? '10px' : '13px');
        const fsz = mode === 'strip' ? '5px' : (mode === 'card' ? '6.5px' : '7.5px');

        const rackRowsHtml = rows.map(row => `
          <div class="flex items-center justify-center gap-[2px]">
            ${row.map(n => {
              const rk = (pd.pilotTalents || {})[n.id] || 1;
              const cfg = USN_RIBBON_STYLES[n.id] || { bg: 'linear-gradient(90deg,#1e3a8a,#facc15,#1e3a8a)', dev: '' };
              let devTxt = cfg.dev || '';
              if (rk >= 2 && !devTxt) devTxt = '★';
              const devCol = cfg.devCol || (rk >= 2 ? '#fde047' : '#f8fafc');
              return `<span class="usn-ribbon" title="${n.name}${rk >= 2 ? ' (Gold Star)' : ''}" style="width:${rw};height:${rh};background:${cfg.bg};">${devTxt ? `<span class="usn-ribbon-dev" style="color:${devCol};font-size:${fsz};letter-spacing:0.3px;">${devTxt}</span>` : ''}</span>`;
            }).join('')}
          </div>
        `).join('');

        // On full Ready Room header, also show hanging metallic medal pendants for Tier 3 & 4 high decorations!
        const highMedals = mode === 'full' ? earned.filter(n => n.tier >= 3) : [];
        const medalsHtml = highMedals.length ? `
          <div class="flex items-center justify-center gap-2 mt-1.5 pt-1.5 border-t border-amber-400/20">
            ${highMedals.map(m => {
              const isT4 = m.tier === 4;
              const sym = m.id === 'hs_keystone' ? '✚' : (m.id === 'vt_keystone' ? '★' : (isT4 ? '✦' : '★'));
              const metalBg = isT4
                ? 'radial-gradient(circle at 35% 30%, #fef08a, #eab308 55%, #a16207 100%)'
                : (m.id === 'hs_blood' ? 'radial-gradient(circle at 35% 30%, #f8fafc, #cbd5e1 58%, #64748b 100%)' : 'radial-gradient(circle at 35% 30%, #fde68a, #d97706 60%, #78350f 100%)');
              return `<span title="${m.name}" class="inline-flex flex-col items-center">
                <span style="width:10px;height:6px;background:${(USN_RIBBON_STYLES[m.id]||{}).bg || '#1e3a8a'};border:1px solid rgba(255,255,255,0.28);border-radius:1px;"></span>
                <span class="inline-flex items-center justify-center rounded-full font-black leading-none shadow-md" style="width:${isT4 ? 17 : 14}px;height:${isT4 ? 17 : 14}px;margin-top:-1px;background:${metalBg};color:#0f172a;font-size:${isT4 ? 10 : 8}px;border:1px solid rgba(255,255,255,0.55);">${sym}</span>
              </span>`;
            }).join('')}
          </div>
        ` : '';

        return `
          <div class="${isMini ? 'mt-1.5' : ''} inline-flex flex-col items-center bg-slate-950/90 ${isMini ? 'px-1.5 py-1' : 'px-2.5 py-1.5'} rounded border border-amber-400/35 shadow-inner">
            ${mode === 'full' ? '<div class="font-arcade text-[7px] text-amber-300/90 font-bold tracking-widest mb-1">DRESS BLUES RIBBON RACK</div>' : ''}
            <div class="flex flex-col gap-[2px]">${rackRowsHtml}</div>
            ${medalsHtml}
          </div>
        `;
      }

      function renderReadyRoomUI() {
        const panel = document.getElementById('readyRoomTreePanel');
        const strip = document.getElementById('readyRoomPilotStrip');
        if (!panel) return;
        const visPilots = getVisiblePilots();
        if (strip) {
          strip.classList.toggle('hidden', visPilots.length <= 1);
          strip.innerHTML = '';
          if (visPilots.length > 1) {
            visPilots.forEach((pl) => {
              const active = pl.id === profileStore.selectedPilot;
              const pRec = profileStore.profiles[pl.id] || defaultPilotRecord();
              const av = getPilotAvailableTalentPoints(pRec);
              const btn = document.createElement('button');
              btn.type = 'button';
              btn.className = `rounded-xl p-2 border font-arcade text-left flex items-center gap-2 transition cursor-pointer ${
                active ? 'bg-emerald-500/20 border-amber-300 text-white' : 'bg-slate-900/80 border-slate-700 text-slate-300 hover:border-sky-400'
              }`;
              btn.innerHTML = `
                <img src="${PORTRAIT_URLS[pl.helmet] || PORTRAIT_URLS.maverick}" alt="${pl.callsign}" class="w-9 h-9 rounded-lg bg-slate-950 border border-slate-700 object-contain shrink-0" />
                <div class="min-w-0">
                  <div class="text-[10px] font-black truncate">${pl.callsign}</div>
                  <div class="text-[8px] ${av > 0 ? 'text-amber-300 font-black' : 'text-slate-400'}">LV.${pRec.level} • ${av > 0 ? `${av} PT READY` : `${getPilotSpentTalentPoints(pRec)} RIBBONS`}</div>
                  ${renderPilotRibbonRack(pl, pRec, 'strip')}
                </div>
              `;
              btn.addEventListener('click', () => {
                AudioFX.click();
                switchActivePilot(pl.id);
                renderReadyRoomUI();
              });
              strip.appendChild(btn);
            });
          }
        }

        const pl = getSelectedPilotCfg();
        const pd = getSelectedPilotData();
        const ac = getSelectedAircraftCfg();
        const tree = PILOT_TALENT_TREES[pl.specialty] || PILOT_TALENT_TREES.hotshot;
        if (!pd.pilotTalents) pd.pilotTalents = {};
        const totalPts = getPilotTotalTalentPoints(pd);
        const spentPts = getPilotSpentTalentPoints(pd);
        const availPts = Math.max(0, totalPts - spentPts);
        const xpPct = Math.min(100, Math.round(((pd.xp || 0) / Math.max(1, pd.xpNext || 120)) * 100));
        const pt = getPilotTalentBonuses(pl, pd, ac);

        // Zero-spoiler favorite airframes display
        const visIds = getVisibleAircraft().map(a => a.id);
        const favNames = tree.favAcIds
          .filter(id => visIds.includes(id))
          .map(id => (AIRCRAFT.find(a => a.id === id) || {}).short || id.toUpperCase());
        const favLabel = favNames.length ? favNames.join(' / ') : ac.short;

        const stats = [];
        const fmtPct = (v) => `${v >= 0 ? '+' : ''}${Math.round(v * 100)}%`;
        if (Math.abs(pt.speedMult - 1) > 0.005) stats.push({ k: 'SPD', v: fmtPct(pt.speedMult - 1), good: pt.speedMult >= 1 });
        if (pt.hullBonus !== 0) stats.push({ k: 'HULL', v: `${pt.hullBonus > 0 ? '+' : ''}${pt.hullBonus}`, good: pt.hullBonus > 0 });
        if (Math.abs(pt.armorMitigation) > 0.005) stats.push({ k: 'ARMOR', v: fmtPct(pt.armorMitigation), good: pt.armorMitigation > 0 });
        if (pt.evasionChance > 0) stats.push({ k: 'EVADE', v: `${Math.round(pt.evasionChance * 100)}%`, good: true });
        if (Math.abs(pt.gunDmgMult - 1) > 0.005) stats.push({ k: 'GUNS', v: fmtPct(pt.gunDmgMult - 1), good: pt.gunDmgMult >= 1 });
        if (Math.abs(pt.missileDmgMult - 1) > 0.005) stats.push({ k: 'MSLS', v: fmtPct(pt.missileDmgMult - 1), good: pt.missileDmgMult >= 1 });
        if (pt.critChance > 0) stats.push({ k: 'CRIT', v: `${Math.round(pt.critChance * 100)}%`, good: true });
        if (Math.abs(pt.fuelBurnMult - 1) > 0.005) stats.push({ k: 'FUEL BURN', v: fmtPct(pt.fuelBurnMult - 1), good: pt.fuelBurnMult <= 1 });
        if (Math.abs(pt.lootMult - 1) > 0.005) stats.push({ k: 'LOOT', v: fmtPct(pt.lootMult - 1), good: pt.lootMult >= 1 });
        if (pt.xpGainMult > 1.005) stats.push({ k: 'EGO XP', v: fmtPct(pt.xpGainMult - 1), good: true });

        panel.innerHTML = `
          <div class="rounded-2xl p-3.5 bg-slate-950/90 border border-emerald-400/45 mb-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-3 min-w-0">
                <img src="${PORTRAIT_URLS[pl.helmet] || PORTRAIT_URLS.maverick}" alt="${pl.callsign}" class="w-14 h-14 rounded-xl bg-slate-900 border border-amber-400/60 object-contain shrink-0" />
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-arcade text-sm font-black text-white">${pl.callsign}</span>
                    <span class="font-arcade text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-black">CAREER LV.${pd.level}</span>
                    <span class="font-arcade text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-black">${tree.title}</span>
                  </div>
                  <div class="text-[11px] text-slate-300 mt-0.5">${tree.subtitle}</div>
                  <div class="mt-1.5 flex items-center gap-2 max-w-xs">
                    <div class="flex-1 h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-700/80">
                      <div class="h-full bg-amber-400" style="width:${xpPct}%"></div>
                    </div>
                    <span class="font-arcade text-[8px] text-amber-200 tabular-nums shrink-0">${pd.xp || 0}/${pd.xpNext || 120} XP</span>
                  </div>
                  <div class="font-arcade text-[9px] mt-1 ${pt.isFavAc ? 'text-amber-300' : 'text-slate-400'}">
                    ★ FAVORITE AIRFRAME SYNERGY: ${favLabel} ${pt.isFavAc ? '(ACTIVE ✓)' : '(EQUIP IN HANGAR FOR KEYSTONE BONUS)'}
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 ml-auto">
                <div class="px-3 py-1.5 rounded-xl font-arcade text-xs font-black ${availPts > 0 ? 'bg-amber-400 text-slate-950 shadow-lg shadow-amber-400/25' : 'bg-slate-900 text-slate-300 border border-slate-700'}">
                  ${availPts} ${availPts === 1 ? 'PT' : 'PTS'} READY <span class="opacity-70 text-[9px]">(${spentPts}/${totalPts})</span>
                </div>
                <button id="respecPilotTalentsBtn" type="button" ${spentPts === 0 ? 'disabled' : ''} class="px-2.5 py-1.5 rounded-xl font-arcade text-[10px] font-black bg-slate-900 hover:bg-rose-950/90 text-rose-300 border border-rose-400/45 transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed">
                  ↺ FREE RESPEC
                </button>
              </div>
            </div>
            <div class="mt-2.5 pt-2 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-1.5 text-[9px] font-arcade">
                <span class="text-slate-400 mr-1">ACTIVE BUILD:</span>
                ${stats.length
                  ? stats.map(s => `<span class="px-1.5 py-0.5 rounded ${s.good ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/35' : 'bg-rose-950/80 text-rose-300 border border-rose-500/35'}">${s.k} ${s.v}</span>`).join('')
                  : '<span class="text-slate-400">No ribbons pinned yet — earn Tier 1 service ribbons below!</span>'}
              </div>
              ${renderPilotRibbonRack(pl, pd, 'full')}
            <div class="mt-2.5 pt-2 border-t border-slate-700/60">${renderGreenieBoardHTML(pd, false)}</div>
            </div>
          </div>
          <div id="pilotTreeTiersWrap" class="flex flex-col gap-2.5"></div>
        `;

        const respecBtn = document.getElementById('respecPilotTalentsBtn');
        if (respecBtn) {
          respecBtn.addEventListener('click', () => {
            pd.pilotTalents = {};
            invalidatePilotTalentCache();
            saveProfile();
            AudioFX.click();
            updateReadyRoomBadges();
            renderReadyRoomUI();
          });
        }

        const tiersWrap = document.getElementById('pilotTreeTiersWrap');
        const tierLabels = {
          1: 'TIER 1 • SERVICE & QUALIFICATION RIBBONS (0 PTS REQ)',
          2: 'TIER 2 • COMMENDATION & AIR MEDALS (2 PTS REQ)',
          3: 'TIER 3 • COMBAT VALOR MEDALS (4 PTS REQ)',
          4: 'TIER 4 • ★ HIGHEST NAVAL DECORATIONS (6 PTS REQ)'
        };

        [1, 2, 3, 4].forEach((tierNum) => {
          const tNodes = tree.nodes.filter(n => n.tier === tierNum);
          const reqPts = tNodes[0] ? tNodes[0].reqPts : 0;
          const tierUnlocked = spentPts >= reqPts;

          const tierBox = document.createElement('div');
          tierBox.className = 'rounded-xl p-2.5 bg-slate-900/55 border ' + (tierNum === 4 ? 'border-amber-400/50 bg-amber-950/15' : (tierUnlocked ? 'border-slate-700/80' : 'border-slate-800/70 opacity-75'));
          tierBox.innerHTML = `
            <div class="flex items-center justify-between mb-2">
              <span class="font-arcade text-[9px] font-black tracking-widest ${tierNum === 4 ? 'text-amber-300' : (tierUnlocked ? 'text-sky-300' : 'text-slate-500')}">${tierLabels[tierNum]}</span>
              <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded ${tierUnlocked ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/35' : 'bg-slate-950 text-slate-400 border border-slate-700'}">
                ${tierUnlocked ? 'UNLOCKED' : `SPEND ${reqPts - spentPts} MORE PT${reqPts - spentPts === 1 ? '' : 'S'}`}
              </span>
            </div>
            <div class="grid ${tierNum === 4 ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'} gap-2.5"></div>
          `;
          const grid = tierBox.querySelector('.grid');

          tNodes.forEach((n) => {
            const curRank = pd.pilotTalents[n.id] || 0;
            const maxed = curRank >= n.maxRank;
            const canInvest = tierUnlocked && !maxed && availPts > 0;
            const isActive = curRank > 0;

            const card = document.createElement('button');
            card.type = 'button';
            card.className = `text-left rounded-xl p-3 border transition flex flex-col justify-between gap-2 ${
              maxed
                ? (tierNum === 4 ? 'bg-amber-950/50 border-amber-300 shadow-lg shadow-amber-400/15 cursor-default' : 'bg-emerald-950/45 border-emerald-400/80 cursor-default')
                : canInvest
                  ? 'bg-slate-950/90 border-sky-400/75 hover:border-amber-300 hover:bg-sky-950/45 cursor-pointer shadow-md'
                  : isActive
                    ? 'bg-emerald-950/30 border-emerald-500/55 cursor-default'
                    : 'bg-slate-950/75 border-slate-800 cursor-not-allowed opacity-80'
            }`;

            const pips = Array.from({ length: n.maxRank }, (_, idx) =>
              `<span class="inline-block w-2.5 h-2.5 rounded-full border ${idx < curRank ? 'bg-amber-400 border-amber-200' : 'bg-slate-900 border-slate-600'}"></span>`
            ).join('');

            card.innerHTML = `
              <div>
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderNavyRibbonBar(n.id, curRank, n.maxRank, false)}
                    <span class="font-arcade text-xs font-black ${tierNum === 4 ? 'text-amber-200' : 'text-white'} truncate">${n.name}</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <div class="flex items-center gap-1">${pips}</div>
                    <span class="font-arcade text-[9px] font-black px-1.5 py-0.5 rounded ${maxed ? 'bg-emerald-500/25 text-emerald-300' : 'bg-slate-900 text-slate-300'}">${curRank}/${n.maxRank}</span>
                  </div>
                </div>
                <div class="text-[11px] font-semibold text-emerald-300 leading-snug">+ ${n.buff}</div>
                <div class="text-[10px] font-semibold text-rose-300/95 leading-snug mt-1">− ${n.drawback}</div>
              </div>
              <div class="pt-1.5 border-t border-slate-800/80 flex items-center justify-between font-arcade text-[9px] font-black">
                <span class="${maxed ? 'text-emerald-300' : (canInvest ? 'text-amber-300' : 'text-slate-500')}">
                  ${maxed ? '✓ PINNED TO RACK' : (canInvest ? 'CLICK TO AWARD RIBBON (1 PT) ▶' : (!tierUnlocked ? `LOCKED (${reqPts} PTS REQ)` : 'FINISH SORTIES TO EARN PTS'))}
                </span>
              </div>
            `;

            if (canInvest) {
              card.addEventListener('click', () => {
                pd.pilotTalents[n.id] = curRank + 1;
                invalidatePilotTalentCache();
                saveProfile();
                AudioFX.levelUp();
                updateReadyRoomBadges();
                renderReadyRoomUI();
              });
            }
            grid.appendChild(card);
          });

          tiersWrap.appendChild(tierBox);
        });
      }

      function openHangar(haul = null) {
        if (state) state.mode = 'hangar';
        titleOverlay.classList.add('hidden');
        gameOverOverlay.classList.add('hidden'); gameOverOverlay.classList.remove('flex');
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');

        const haulBox = document.getElementById('extractionHaulBox');
        const mintBtn = document.getElementById('mintBuzzCardBtn');
        if (haul) {
          haulBox.classList.remove('hidden');
          const cdTxt = haul.careerDebrief && haul.careerDebrief.awarded > 0
            ? ` • ★ +${haul.careerDebrief.awarded} CAREER XP${haul.careerDebrief.levelsGained > 0 ? ` (PROMOTED TO LV.${haul.careerDebrief.newLevel} • +${haul.careerDebrief.levelsGained} TALENT PT!)` : ''}`
            : '';
          document.getElementById('haulText').textContent = haul.level1Loop
            ? (haul.unlockedAircraftName
              ? `☕ TOWER BUZZED! ★ NEW AIRFRAME UNLOCKED: ${haul.unlockedAircraftName}! Pilot Career saved • Level & Upgrades reset → ${haul.nextMapName}${cdTxt}`
              : `${haul.buzzCleared ? '☕ TOWER BUZZED! ' : '★ '}DEMO LEVEL 1 CLEARED! Pilot Career saved • Level & Upgrades reset → ${haul.nextMapName}${cdTxt}`)
            : (haul.rescuedIceman
              ? `★ LT "ICEMAN" RESCUED! RTB TO NASNI CORONADO — F/A-18C HORNET & LEVEL 2 UNLOCKED! (+${haul.credits} CR${cdTxt})`
              : (haul.buzzCleared
                ? `☕ TOWER BUZZED! +${haul.credits} CR • +${haul.intel} INTEL • +${haul.parts} PARTS → NEXT: ${haul.nextMapName}${cdTxt}`
                : `+${haul.credits} CR • +${haul.intel} INTEL • +${haul.parts} PARTS (Peak ${haul.maxNM.toFixed(1)} NM)${haul.checkpointSaved ? ' • ✓ MISSION STATE SAVED AT BASE!' : ''}${cdTxt}`));
          if (mintBtn) {
            const canMint = Boolean(haul.buzzCleared && haul.mintSnapshot);
            mintBtn.classList.toggle('hidden', !canMint);
            if (canMint) lastTowerBuzzMintSnapshot = haul.mintSnapshot;
          }
        } else {
          haulBox.classList.add('hidden');
          if (mintBtn) mintBtn.classList.add('hidden');
        }
        renderHangarUI();
        hangarOverlay.classList.remove('hidden'); hangarOverlay.classList.add('flex');
        if (haul && haul.buzzCleared && haul.mintSnapshot) {
          openPitMintModal(haul.mintSnapshot);
        }
      }

      function renderWeaponTreesUI() {
        const wrap = document.getElementById('hangarWeaponTrees');
        const freeBanner = document.getElementById('freeMissileBanner');
        const hdr = document.getElementById('hangarTreeHeader');
        if (!wrap) return;
        const ac = getSelectedAircraftCfg();
        const tree = AIRCRAFT_TREES[ac.id] || AIRCRAFT_TREES.f14;
        const owned = getAircraftTreeOwned(ac.id);
        checkZone1MunitionsUnlock({ announce: false });
        const missilesOpen = !!(profile.missilesTreeUnlocked || sessionUnlocks.missiles);
        const acFreeFlag = ac.id === 'f18'
          ? !!(profile.freeMissilePickByAc && profile.freeMissilePickByAc.f18)
          : !!profile.freeMissilePick;
        const hasFreePick = missilesOpen && acFreeFlag && !hasFittedMissileTree(ac.id);

        if (hdr) hdr.textContent = `${ac.name} — WEAPON UPGRADE TREES`;
        if (freeBanner) freeBanner.classList.toggle('hidden', !hasFreePick);

        const renderBranch = (title, accentCls, borderCls, nodes, isMissileTree) => {
          const lockedTree = isMissileTree && !missilesOpen;
          const col = document.createElement('div');
          col.className = `rounded-xl p-3 bg-slate-950/85 border ${borderCls} flex flex-col gap-2`;
          col.innerHTML = `
            <div class="flex items-center justify-between pb-1.5 border-b border-slate-800">
              <span class="font-arcade text-[10px] font-black tracking-widest ${accentCls}">${title}</span>
              <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded ${lockedTree ? 'bg-slate-900 text-slate-400 border border-slate-700' : (isMissileTree && hasFreePick ? 'bg-amber-400 text-slate-950 font-black' : 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40')}">
                ${lockedTree ? 'LOCKED • BEAT Z1 SURFACE BOSS' : (isMissileTree && hasFreePick ? 'FREE FIRST PICK!' : 'ACTIVE TREE')}
              </span>
            </div>
          `;
          if (lockedTree) {
            const lockBox = document.createElement('div');
            lockBox.className = 'rounded-lg p-4 bg-slate-900/65 border border-slate-800 text-center space-y-1.5 my-auto';
            lockBox.innerHTML = `
              <div class="font-arcade text-xs font-black text-slate-300 tracking-wider">WING PYLONS LOCKED</div>
              <p class="text-[11px] text-slate-400 leading-snug">Clear the <strong class="text-amber-300">Tu-95 Bear</strong> and the <strong class="text-sky-300">Zone 1 Surface Boss</strong> on Guns Only to unlock the Munitions Tree and earn your first munitions system <strong class="text-emerald-300">FREE</strong> at base.</p>
            `;
            col.appendChild(lockBox);
            return col;
          }

          let hiddenCount = 0;
          nodes.forEach(n => {
            const isOwned = !!owned[n.id];
            const reqMet = (n.req ? n.req.every(r => owned[r]) : true) && (n.reqAny ? n.reqAny.some(r => owned[r]) : true);
            if (!isOwned && !reqMet) { hiddenCount++; return; }
            const isFreeNow = isMissileTree && hasFreePick && n.tier === 1 && !isOwned;
            const crCost = isFreeNow ? 0 : n.cr;
            const prtCost = isFreeNow ? 0 : n.prt;
            const canBuy = !isOwned && reqMet && profile.credits >= crCost && profile.parts >= prtCost;

            const row = document.createElement('div');
            row.className = `mfd-card rounded-lg p-2.5 flex flex-col gap-1.5 ${isFreeNow ? 'border-amber-400/80 ring-1 ring-amber-400/40' : ''}`;
            row.innerHTML = `
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="mfd-icon-badge shrink-0">${getUiIcon(n.icon)}</span>
                  <div class="min-w-0">
                    <div class="font-arcade text-[10px] font-black text-white leading-tight">${n.name}</div>
                    <div class="font-arcade text-[8px] text-slate-400">TIER ${n.tier}${n.branch ? ' • CHOICE' : ''}</div>
                  </div>
                </div>
                <span class="font-arcade text-[8px] px-1.5 py-0.5 rounded shrink-0 ${
                  isOwned ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40' : (isFreeNow ? 'bg-amber-400 text-slate-950 font-black' : 'bg-slate-900 text-slate-400 border border-slate-700')
                }">${isOwned ? 'FITTED ✓' : (isFreeNow ? 'FREE' : (reqMet ? 'READY' : 'LOCKED'))}</span>
              </div>
              <p class="text-[10px] text-slate-300 leading-snug">${n.desc}</p>
              ${isOwned ? '' : `
                <button type="button" class="w-full py-1.5 rounded-lg font-arcade text-[9px] font-black tracking-wider transition ${
                  canBuy ? 'btn-catapult cursor-pointer' : 'bg-slate-900/90 text-slate-500 border border-slate-800 cursor-not-allowed'
                }">
                  ${!reqMet ? 'UNLOCK PREVIOUS TIER FIRST' : (isFreeNow ? '★ FIT FREE MISSILE SYSTEM ★' : `FIT SYSTEM (${crCost} CR + ${prtCost} PRT)`)}
                </button>
              `}
            `;
            const btn = row.querySelector('button');
            if (btn && canBuy) {
              btn.addEventListener('click', () => {
                if (!isFreeNow) {
                  profile.credits -= crCost;
                  profile.parts -= prtCost;
                } else {
                  if (ac.id === 'f18') {
                    if (!profile.freeMissilePickByAc) profile.freeMissilePickByAc = {};
                    profile.freeMissilePickByAc.f18 = false;
                  } else {
                    profile.freeMissilePick = false;
                  }
                }
                owned[n.id] = true;
                if (isMissileTree) sessionUnlocks.missiles = true;
                // Also carry newly fitted pylon directly into any saved mid-mission checkpoint!
                if (profile.missionSave && profile.missionSave.weapons) {
                  const tb = getAircraftTreeBonuses(ac.id);
                  profile.missionSave.weapons.vulcan = Math.max(profile.missionSave.weapons.vulcan || 1, 1 + tb.vulcanBonus);
                  profile.missionSave.weapons.sidewinder = Math.max(profile.missionSave.weapons.sidewinder || 0, tb.sidewinderBonus);
                  profile.missionSave.weapons.sparrow = Math.max(profile.missionSave.weapons.sparrow || 0, tb.sparrowBonus);
                  profile.missionSave.weapons.phoenix = Math.max(profile.missionSave.weapons.phoenix || 0, tb.phoenixBonus);
                }
                saveProfile();
                AudioFX.levelUp();
                renderHangarUI();
              });
            }
            col.appendChild(row);
          });
          if (hiddenCount > 0) {
            const hint = document.createElement('div');
            hint.className = 'rounded-lg px-2.5 py-2 bg-slate-900/60 border border-dashed border-slate-700/80 text-center font-arcade text-[8px] text-slate-400 tracking-wider';
            hint.textContent = `CLASSIFIED • ${hiddenCount} FURTHER SYSTEM${hiddenCount > 1 ? 'S' : ''} REVEAL AS YOU FIT UPGRADES`;
            col.appendChild(hint);
          }
          return col;
        };

        const _tbStats = getAircraftTreeBonuses(ac.id);
        const statsStrip = document.createElement('div');
        statsStrip.className = 'sm:col-span-2 rounded-lg px-3 py-1.5 bg-slate-950/90 border border-slate-700/80 flex flex-wrap items-center justify-between gap-2 font-arcade text-[9px] text-slate-300';
        statsStrip.innerHTML = `
          <span>GUN DMG <strong class="text-amber-300">+${Math.round((_tbStats.gunDmgMult - 1) * 100)}%</strong> • ROF <strong class="text-amber-300">+${Math.round((_tbStats.gunRofMult - 1) * 100)}%</strong> • REACH <strong class="text-amber-300">+${Math.round((_tbStats.gunRangeMult - 1) * 100)}%</strong></span>
          <span>MUNITION DMG <strong class="text-sky-300">+${Math.round((_tbStats.missileDmgMult - 1) * 100)}%</strong> • CD <strong class="text-sky-300">-${Math.round((1 - _tbStats.missileCdMult) * 100)}%</strong> • CAP <strong class="text-emerald-300">L12 GUN / L10 MUN</strong></span>
        `;
        wrap.innerHTML = '';
        wrap.appendChild(statsStrip);
        wrap.appendChild(renderBranch('GUNS TREE (CLOSE-IN)', 'text-amber-300', 'border-amber-500/40', tree.guns, false));
        wrap.appendChild(renderBranch('MUNITIONS TREE (STAND-OFF)', 'text-sky-300', 'border-sky-500/40', tree.missiles, true));
      }

      function renderHangarUI() {
        document.getElementById('vaultCredits').innerHTML = `<span class="inline-flex items-center gap-1">${UI_ICONS.credits}<span>${profile.credits} CR</span></span>`;
        document.getElementById('vaultIntel').innerHTML = `<span class="inline-flex items-center gap-1">${UI_ICONS.intel}<span>${profile.intel} INTEL</span></span>`;
        document.getElementById('vaultParts').innerHTML = `<span class="inline-flex items-center gap-1">${UI_ICONS.parts}<span>${profile.parts} PARTS</span></span>`;

        const sellBtn = document.getElementById('sellIntelBtn');
        sellBtn.disabled = profile.intel <= 0;
        sellBtn.textContent = profile.intel > 0 ? `DEBRIEF ${profile.intel} INTEL (+${profile.intel * 60} CR)` : 'NO INTEL TO DEBRIEF';

        renderAircraftBayUI();
        renderWeaponTreesUI();
        updateReadyRoomBadges();
        const grid = document.getElementById('hangarUpgradesGrid');
        grid.innerHTML = '';
        const _hSkins = getAircraftSystemSkin().hangar || {};
        HANGAR_UPGRADES.filter(u => u.id !== 'startSidewinder' || sessionUnlocks.missiles).forEach((rawU) => {
          const sk = _hSkins[rawU.id];
          const u = sk ? { ...rawU, name: sk.name, desc: sk.desc } : rawU;
          const lvl = profile.upgrades[u.id] || 0;
          const maxed = lvl >= u.maxLvl;
          const crNeed = u.crCost * (lvl + 1);
          const partNeed = u.partCost * (lvl + 1);
          const canAfford = !maxed && profile.credits >= crNeed && profile.parts >= partNeed;

          const card = document.createElement('div');
          card.className = 'mfd-card rounded-xl p-3 flex flex-col justify-between gap-2 transition';
          card.innerHTML = `
            <div>
              <div class="flex items-center justify-between mb-1.5">
                <span class="mfd-icon-badge">${getUiIcon(u.icon)}</span>
                <span class="font-arcade text-[10px] font-bold px-2 py-0.5 rounded bg-sky-950/80 border border-sky-400/35 text-sky-300">LVL ${lvl}/${u.maxLvl}</span>
              </div>
              <div class="font-arcade text-xs font-black text-white tracking-wide">${u.name}</div>
              <p class="text-[11px] text-slate-300 mt-1 leading-snug">${u.desc}</p>
            </div>
            <button class="w-full py-1.5 rounded-lg font-arcade text-[10px] font-black transition cursor-pointer ${
              maxed ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 cursor-default'
                    : (canAfford ? 'btn-catapult' : 'bg-slate-900/90 text-slate-400 border border-slate-700 cursor-not-allowed')
            }">
              ${maxed ? 'MAXED OUT ✓' : `INSTALL (${crNeed} CR + ${partNeed} PRT)`}
            </button>
          `;
          const btn = card.querySelector('button');
          if (canAfford) {
            btn.addEventListener('click', () => {
              profile.credits -= crNeed; profile.parts -= partNeed;
              profile.upgrades[u.id] = lvl + 1;
              saveProfile(); AudioFX.levelUp(); renderHangarUI();
            });
          }
          grid.appendChild(card);
        });
      }

      // ============================================================
      // 1-BUTTON HIGH <-> LOW PLANE SWAP + SUPER STATE
      // ============================================================
      function checkSuperArmed(suppressAudio = false) {
        if (!sessionUnlocks.superState) return;
        const p = state.player;
        if (p.superActive || p.superArmed || p.superCooldown > 0) return;
        if (p.burnCharge >= 100 && p.aceStreak >= 10) {
          p.superArmed = true;
          if (!suppressAudio) AudioFX.armed();
          const sName = (getSelectedAircraftCfg().superName || '★ INVERTED').replace(/^★\s*/, '');
          showBanner(`★ ${sName} ARMED — PRESS SPACE! ★`, 'border-amber-400 text-amber-300');
          addFloatingText(p.x, p.y - 34, `${sName} READY!`, '#fde047', 12);
        }
      }

      function exitSuperState(targetPlane = null, opts = {}) {
        if (!state) return;
        const p = state.player;
        if (!p.superActive) return;
        const next = targetPlane !== null ? targetPlane : p.savedPlane;
        const ac = getSelectedAircraftCfg();
        const sName = (ac.superName || '★ INVERTED').replace(/^★\s*/, '');
        const cdSec = p.superCooldownMax || 24;
        p.superActive = false;
        p.superTimer = 0;
        p.superCooldown = cdSec;
        p.superArmed = false;
        p.burnCharge = 0;
        p.plane = next;
        p.swapCooldownMax = ALTITUDE_CONFIG.exitSuperCooldownSec;
        p.swapCooldown = p.swapCooldownMax;
        p.rollTimer = 0.38;
        p.invuln = Math.max(p.invuln, opts.expired ? 2.0 : 1.35);
        AudioFX.planeSwap(next === 1);
        spawnRing(p.x, p.y, PLANE_CFG[next].color, 18, 64, next);
        const bannerText = opts.expired
          ? `DESCENDING TO ${PLANE_CFG[next].name} • ${sName} COOLDOWN ${Math.ceil(cdSec)}s`
          : `EXITED ${sName} → ${PLANE_CFG[next].name} • COOLDOWN ${Math.ceil(cdSec)}s`;
        showBanner(bannerText, 'border-sky-400 text-sky-200');
        addFloatingText(p.x, p.y - 32, PLANE_CFG[next].name, PLANE_CFG[next].color, 11);
      }


      // ============================================================
      // CLASSIFIED RELIC ACTIVE POWER-UP ENGINE (48 UNIQUE MODES!)
      // ============================================================
      const {
        fireRelicHomingBolt,
        triggerMachBoomShockwave,
        triggerRelicOnSwap,
        triggerRelicOnHit,
        triggerRelicOnKill,
        updateRelicPowers
      } = createRelicSimulation({
        getState: () => state,
        hasRelicOpt,
        damageEnemy,
        spawnRing,
        spawnExplosion,
        addFloatingText,
        swapRemove
      });

      function drawRelicPowers(ctx) {
        const acCfg = getSelectedAircraftCfg();
        const sprKey = (acCfg && acCfg.sprite) || 'f14';
        renderRelicPowersWorld({
          ctx,
          state,
          hasRelicOpt,
          FXCache,
          playerSprite: SPRITES[sprKey] || SPRITES.f14
        });
      }

      function swapPlane() {
        if (!state || state.mode !== 'playing') return;
        if (!sessionUnlocks.altitude) return;
        const p = state.player;
        if (p.swapCooldown > 0) {
          if (!p._swapCdClickAt || (state.time - p._swapCdClickAt) > 0.28) {
            p._swapCdClickAt = state.time;
            AudioFX.click();
          }
          return;
        }
        if (p.superActive) {
          exitSuperState(0); // Shift / tap jet drops straight onto Hard Deck so you can trap!
          return;
        }

        const prevPlane = p.plane;
        const next = prevPlane === 0 ? 1 : 0;

        let dodged = false;
        for (const b of state.enemyBullets) {
          if (b.plane === prevPlane && Math.hypot(b.x - p.x, b.y - p.y) < 80) { dodged = true; break; }
        }

        p.plane = next;
        const _cmRoll = p.cardMods || null;
        const _rollCdMult = Math.max(0.35, 1 - ((_cmRoll && _cmRoll.rollCdReduction) || 0));
        p.swapCooldownMax = ALTITUDE_CONFIG.swapCooldownSec * _rollCdMult;
        p.swapCooldown = p.swapCooldownMax;
        updateAltSwapBtnHud(p);
        triggerRelicOnSwap(next);
        // Punch-through Cloud Deck vapor burst so altitude transition feels tactile!
        for (let vi = 0; vi < 14; vi++) {
          const vang = (Math.PI * 2 * vi) / 14 + (Math.random() - 0.5) * 0.35;
          const vspd = 55 + Math.random() * 95;
          pushParticle({
            x: p.x + Math.cos(vang) * (10 + Math.random() * 14),
            y: p.y + Math.sin(vang) * (10 + Math.random() * 14),
            plane: p.plane,
            vx: Math.cos(vang) * vspd,
            vy: Math.sin(vang) * vspd,
            life: 0.36 + Math.random() * 0.16,
            maxLife: 0.52,
            size: 11 + Math.random() * 10,
            color: p.plane === 1 ? 'rgba(240, 249, 255, 0.72)' : 'rgba(148, 175, 205, 0.55)'
          });
        }
        p.rollTimer = 0.36;
        p.rollDir = next > prevPlane ? 1 : -1;
        p.invuln = Math.max(p.invuln, 0.3 + p.weapons.sweep * 0.06);
        const _isMachGhost = !!(p.capstones && p.capstones.flight === 'mach_ghost');
        if (_isMachGhost || (_cmRoll && _cmRoll.postRollRofBonus > 0)) {
          p.postRollRofTimer = _isMachGhost ? 3.0 : 2.4;
          addFloatingText(p.x, p.y - 44, _isMachGhost ? '★ MACH GHOST SONIC BOOM!' : 'SNAP-ROLL HYPER-FIRE!', '#fde047', 11);
        }
        if (_isMachGhost) {
          spawnRing(p.x, p.y, '#fde047', 18, 190, next);
          clearBulletsInRadius(state.enemyBullets, p.x, p.y, 190, next);
          const mgDmg = 54 + p.level * 6;
          for (let mi = 0, mn = state.enemies.length; mi < mn; mi++) {
            const me = state.enemies[mi];
            if (me.hp > 0 && me.plane === next) {
              const mdx = me.x - p.x, mdy = me.y - p.y;
              if (mdx * mdx + mdy * mdy <= 190 * 190) damageEnemy(me, mgDmg, true, 'missile');
            }
          }
          AudioFX.goingBallistic('f14');
        }
        AudioFX.planeSwap(next === 1);
        spawnRing(p.x, p.y, PLANE_CFG[next].color, 18, 54, next);
        addFloatingText(p.x, p.y - 26, PLANE_CFG[next].name, PLANE_CFG[next].color, 11);
        // Per-aircraft altitude-swap active attack (disabled at initial altitude unlock; enabled once ballisticManeuver unlocks)
        const _acSwap = getSelectedAircraftCfg();
        const ballisticPlan = sessionUnlocks.ballisticManeuver
          ? computeBallisticPlan({
              aircraftId: _acSwap.id,
              player: p,
              enemies: state.enemies,
              enemyBullets: state.enemyBullets,
              nextPlane: next
            })
          : { triggered: false };

        if (ballisticPlan.triggered) {
          AudioFX.goingBallistic(_acSwap.id);
          const vis = ballisticPlan.visuals;
          const fx = ballisticPlan.playerEffects;
          state.screenShake = Math.max(state.screenShake || 0, vis.screenShake);

          for (const r of vis.rings) {
            spawnRing(r.x, r.y, r.color, r.startR, r.maxR, r.plane);
          }
          for (const tr of vis.tracers) {
            pushTracer(tr);
          }

          if (ballisticPlan.clusterBlasts.length > 0) {
            for (const cb of ballisticPlan.clusterBlasts) {
              spawnExplosion(cb.x, cb.y, cb.plane, vis.primaryColor, 16, cb.radius >= 130);
              if (hasPixi()) {
                pixiVfx.spawnBurst({
                  kind: vis.burstKind === 'chaff' ? 'detonation' : vis.burstKind,
                  x: cb.x, y: cb.y, plane: cb.plane,
                  color: vis.primaryColor, color2: vis.secondaryColor,
                  radius: cb.radius * 0.9, life: 0.34, screenPulse: 0.06
                });
              }
            }
            if (vis.burstKind === 'chaff' && hasPixi()) {
              pixiVfx.spawnBurst({ kind: 'chaff', x: p.x, y: p.y, plane: next, radius: 110, life: 0.48 });
            }
          } else {
            spawnExplosion(p.x, p.y, next, vis.primaryColor, 18, false);
            if (hasPixi()) {
              pixiVfx.spawnBurst({
                kind: vis.burstKind || 'detonation',
                x: p.x, y: p.y, plane: next,
                color: vis.primaryColor, color2: vis.secondaryColor,
                radius: Math.min(180, (ballisticPlan.spec.effectRadius || 150) * 0.85),
                life: 0.34, screenPulse: 0.06
              });
            }
          }

          // Clear nearby incoming enemy projectiles (reverse order for swapRemove safety)
          for (let bi = ballisticPlan.clearedBulletIndices.length - 1; bi >= 0; bi--) {
            const idx = ballisticPlan.clearedBulletIndices[bi];
            if (idx >= 0 && idx < state.enemyBullets.length) {
              swapRemove(state.enemyBullets, idx);
            }
          }

          // Apply damage, target marks, and knockback/pull impulses
          for (const hit of ballisticPlan.hits) {
            const en = hit.enemy;
            if (!en || en.hp <= 0) continue;
            if (hit.markDurationSec > 0) {
              en.sonarMarkTimer = Math.max(en.sonarMarkTimer || 0, hit.markDurationSec);
              spawnRing(en.x, en.y, vis.primaryColor, 8, (en.r || 18) + 26, en.plane);
            }
            if (hit.knockDx || hit.knockDy) {
              en.x += hit.knockDx;
              en.y += hit.knockDy;
            }
            if (hit.dmg > 0) {
              damageEnemy(en, hit.dmg, false, 'missile');
            }
          }

          // Deploy tactical Sonobuoy Shock-Mines (S-3B Viking ACTIVE PING)
          if (ballisticPlan.sonobuoySpawns.length > 0) {
            if (!state.sonobuoys) state.sonobuoys = [];
            for (const sb of ballisticPlan.sonobuoySpawns) {
              if (state.sonobuoys.length < 9) {
                state.sonobuoys.push({ x: sb.x, y: sb.y, life: sb.life, r: sb.r });
              }
            }
          }

          // Apply player buffs / defense / burn charge
          if (fx.overdriveSec > 0) {
            p.overdriveTimer = Math.max(p.overdriveTimer || 0, fx.overdriveSec);
          }
          if (fx.invulnBonusSec > 0) {
            p.invuln = Math.max(p.invuln, 0.3 + p.weapons.sweep * 0.06 + fx.invulnBonusSec);
          }
          if (fx.hullHeal > 0) {
            p.hp = Math.min(p.maxHp, p.hp + fx.hullHeal);
            addFloatingText(p.x, p.y - 66, `+${fx.hullHeal} HULL`, '#4ade80', 11);
          }
          if (fx.empJamSec > 0) {
            state.empJamTimer = Math.max(state.empJamTimer || 0, fx.empJamSec);
          }
          const boost = 1 + p.weapons.afterburner * 0.3 + profile.upgrades.engines * 0.15;
          p.burnCharge = Math.min(100, p.burnCharge + fx.burnChargeBase * boost);
          state.score += fx.scoreGain;
          showBanner(vis.bannerText, vis.bannerClass);
          addFloatingText(p.x, p.y - 48, vis.floatingText, vis.primaryColor, 13);
          checkSuperArmed();
        } else if (dodged) {
          const boost = 1 + p.weapons.afterburner * 0.3 + profile.upgrades.engines * 0.15;
          p.burnCharge = Math.min(100, p.burnCharge + 8 * boost);
          AudioFX.dodgeBonus();
          addFloatingText(p.x, p.y - 44, sessionUnlocks.superState ? 'GHOST RIDER DODGE! +BURN' : 'GHOST RIDER DODGE!', '#fde047', 11);
          checkSuperArmed();
        }
      }

      function igniteSuperState() {
        if (!state || state.mode !== 'playing') return;
        if (!sessionUnlocks.superState) return;
        const p = state.player;
        if (p.superActive) {
          const nearBase = Math.hypot(p.x, p.y) / 140 < 5.5;
          exitSuperState(nearBase ? 0 : p.savedPlane);
          return;
        }
        if (p.superCooldown > 0) {
          const sName = (getSelectedAircraftCfg().superName || '★ INVERTED').replace(/^★\s*/, '');
          addFloatingText(p.x, p.y - 34, `${sName} COOLDOWN ${Math.ceil(p.superCooldown)}s`, '#fbbf24', 11);
          return;
        }
        if (!p.superArmed) return;

        p.superActive = true; p.superArmed = false; p.burnCharge = 0;
        if (getSelectedAircraftCfg().superType === 'empBlackout') {
          state.enemyBullets.length = 0;
          state.empJamTimer = 5.0;
        }
        p.savedPlane = p.plane; p.plane = 2;
        const _ptSup = getPilotTalentBonuses();
        p.superMaxDuration = Math.max(5.0, 9.5 + p.weapons.afterburner * 2.2 + (_ptSup.superDurBonus || 0) + (hasRelicOpt('vampiric_siphon') ? 4.5 : 0) + (hasRelicOpt('ascendant_protocol') ? 6.0 : 0));
        p.superTimer = p.superMaxDuration; p.rollTimer = 0.45;
        state.superCount++; state.screenShake = 14;

        const ac = getSelectedAircraftCfg();
        AudioFX.superIgnite();
        showBanner(ac.superBanner || '★ SUPER STATE ENGAGED! ★', 'border-rose-400 text-amber-300');
        addFloatingText(p.x, p.y - 42, ac.superTag || '★ SUPER ★', '#38bdf8', 13);
        spawnRing(p.x, p.y, '#fde047', 24, 280, 2);
        spawnRing(p.x, p.y, '#38bdf8', 16, 200, 2);
        state.enemyBullets.length = 0;
      }

      // ============================================================
      // FX HELPERS (WORLD COORDINATES)
      // ============================================================
      let _ptCursor = 0, _trCursor = 0, _swCursor = 0, _ftCursor = 0;
      function pushParticle(pt) {
        const arr = state.particles;
        if (arr.length < ENGINE_CFG.maxParticles) arr.push(pt);
        else { arr[_ptCursor % arr.length] = pt; _ptCursor = (_ptCursor + 1) % ENGINE_CFG.maxParticles; }
      }
      function pushTracer(tr, y1, x2, y2, color, width, plane, life) {
        let item = tr;
        if (typeof tr === 'number') {
          const l = life || 0.14;
          item = { x1: tr, y1, x2, y2, color: color || '#fde047', width: width || 2.4, plane: plane ?? 0, life: l, maxLife: l };
        }
        const arr = state.tracers;
        if (arr.length < ENGINE_CFG.maxTracers) arr.push(item);
        else { arr[_trCursor % arr.length] = item; _trCursor = (_trCursor + 1) % ENGINE_CFG.maxTracers; }
      }
      function spawnExplosion(x, y, plane, color, count = 16, big = false) {
        // Multi-layered pre-baked fBm Fireball + Billowing JP-5 Soot Smoke + Hot Flash + Streaking Sparks!
        const load = state.particles.length / ENGINE_CFG.maxParticles;
        const scale = load > 0.75 ? 0.45 : (load > 0.45 ? 0.72 : 1.0);
        const isCool = typeof color === 'string' && (color.includes('38bdf8') || color.includes('22d3ee') || color.includes('c084fc') || color.includes('e879f9') || color.includes('34d399'));
        const fireKind = isCool ? 'cyanFire' : 'fire';

        if (hasPixi()) {
          pixiVfx.spawnBurst({
            kind: 'detonation',
            x, y, plane,
            color: (typeof color === 'string' ? color : '#fde047'),
            color2: isCool ? '#38bdf8' : '#f97316',
            radius: big ? 86 : 44,
            life: big ? 0.44 : 0.26,
            screenPulse: big ? 0.11 : 0
          });
        }

        // 1) Lingering billowing JP-5 jet-fuel smoke plumes (drifts downwind with state.wind!)
        const smokeN = Math.max(1, Math.round((big ? 5 : 2) * scale));
        for (let i = 0; i < smokeN; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (big ? 28 : 16) + Math.random() * (big ? 56 : 34);
          const life = (big ? 0.85 : 0.58) + Math.random() * (big ? 0.45 : 0.28);
          pushParticle({
            kind: 'smoke', variant: i % 3,
            x: x + (Math.random() - 0.5) * (big ? 24 : 12),
            y: y + (Math.random() - 0.5) * (big ? 24 : 12),
            plane, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            life, maxLife: life,
            size: (big ? 34 : 20) + Math.random() * (big ? 22 : 12),
            grow: big ? 1.65 : 1.45,
            color: '#334155'
          });
        }

        // 2) Ragged billowing fireball plumes (expand smoothly as they burn!)
        const fireN = Math.max(2, Math.round((big ? 6 : 3) * scale));
        for (let i = 0; i < fireN; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (big ? 36 : 20) + Math.random() * (big ? 82 : 48);
          const life = (big ? 0.36 : 0.24) + Math.random() * (big ? 0.22 : 0.14);
          pushParticle({
            kind: fireKind, variant: i % (isCool ? 2 : 3),
            x: x + (Math.random() - 0.5) * (big ? 20 : 10),
            y: y + (Math.random() - 0.5) * (big ? 20 : 10),
            plane, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            life, maxLife: life,
            size: (big ? 30 : 18) + Math.random() * (big ? 22 : 12),
            grow: big ? 1.50 : 1.38,
            color: color || '#fb923c'
          });
        }

        // 3) Brief white-hot detonation flash core so every splash pops!
        pushParticle({
          kind: fireKind, variant: 0, isFlash: true,
          x, y, plane, vx: 0, vy: 0,
          life: big ? 0.14 : 0.10, maxLife: big ? 0.14 : 0.10,
          size: big ? 58 : 34, grow: 1.25,
          color: '#ffffff'
        });

        // 4) Fast streaking incandescent sparks & shrapnel (crisp velocity streaks, zero flat dots!)
        const sparkN = Math.max(3, Math.round(Math.min(14, count * 0.65) * scale));
        for (let i = 0; i < sparkN; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = (big ? 140 : 95) + Math.random() * (big ? 240 : 165);
          const life = 0.20 + Math.random() * (big ? 0.34 : 0.22);
          pushParticle({
            kind: 'spark',
            x, y, plane, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
            life, maxLife: life,
            size: (big ? 2.4 : 1.7) + Math.random() * 1.1,
            color: i % 3 === 0 ? '#ffffff' : (i % 2 === 0 ? '#fde047' : (color || '#fb923c'))
          });
        }
        if (big) { spawnRing(x, y, color, 10, 100, plane); state.screenShake = Math.max(state.screenShake, 9); }
      }
      function spawnRing(x, y, color, startR, maxR, plane) {
        const arr = state.shockwaves;
        const item = { x, y, plane, color, r: startR, maxR, life: 0.34, maxLife: 0.34 };
        if (arr.length < ENGINE_CFG.maxShockwaves) arr.push(item);
        else { arr[_swCursor % arr.length] = item; _swCursor = (_swCursor + 1) % ENGINE_CFG.maxShockwaves; }
      }
      function addFloatingText(x, y, text, color = '#ffffff', size = 11) {
        const arr = state.floatingTexts;
        const item = { x, y, text, color, size, life: 0.85, maxLife: 0.85 };
        if (arr.length < ENGINE_CFG.maxFloatingTexts) arr.push(item);
        else { arr[_ftCursor % arr.length] = item; _ftCursor = (_ftCursor + 1) % ENGINE_CFG.maxFloatingTexts; }
      }

      // ============================================================
      // RADIAL DISTANCE-SCALED ENEMY SPAWNING (GNARLIER FURTHER OUT!)
      // ============================================================
      function spawnEnemy(typeOverride = null, planeOverride = null) {
        const enemy = createSpawnedEnemy({
          player: state.player,
          state,
          worldW: W,
          worldH: H,
          selectedMapIdx,
          currentMap: getCurrentMap(),
          altitudeUnlocked: !!sessionUnlocks.altitude,
          getThreatInfo: getEffectiveThreatInfo,
          isOceanAt,
          safeZonePx: SAFE_ZONE_PX,
          typeOverride,
          planeOverride
        });
        if (enemy) state.enemies.push(enemy);
      }

      function clearArenaForBoss(bossMusicKey) {
        state.enemies = state.enemies.filter(en => en.type === 'boss' && en.hp > 0);
        state.enemyBullets.length = 0;
        state.screenShake = Math.max(state.screenShake, 16);
        if (bossMusicKey) AudioFX.playTrack(bossMusicKey, true, null);
      }

      function spawnBossBreakoffDebris(e, count = 8, col = '#94a3b8') {
        for (let d = 0; d < count; d++) {
          const a = Math.random() * Math.PI * 2;
          const spd = 80 + Math.random() * 145;
          pushParticle({
            x: e.x + (Math.random() - 0.5) * e.r, y: e.y + (Math.random() - 0.5) * e.r,
            plane: e.plane, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
            life: 1.15 + Math.random() * 0.55, maxLife: 1.7,
            size: 6 + Math.random() * 6, color: d % 2 === 0 ? col : '#f97316'
          });
        }
        spawnExplosion(e.x, e.y, e.plane, '#f97316', 28, true);
        spawnRing(e.x, e.y, '#ef4444', 20, e.r * 2.8, e.plane);
        state.screenShake = 18;
        AudioFX.explode(true);
      }

      function setCinematicHudVisible(visible) {
        const hudEl = document.getElementById('hudLayer');
        const bossEl = document.getElementById('bossHudBar');
        const dpadEl = document.getElementById('mobileGunDpad');
        const bannerEl = document.getElementById('bannerToast');
        const vis = visible ? '' : 'hidden';
        if (hudEl) hudEl.style.visibility = vis;
        if (bossEl) bossEl.style.visibility = vis;
        if (dpadEl) dpadEl.style.visibility = vis;
        if (bannerEl) bannerEl.style.visibility = vis;
      }

      function applyDamageToBearAt(bear, dmg, hitX, hitY, hitRadius = 18, hitKind = 'gun', explicitTurret = null) {
        if (!bear || !bear.isMultiPartBear) {
          damageEnemy(bear, dmg, false, hitKind);
          return { ricochet: false };
        }
        const res = resolveBearHit(bear, { hitX, hitY, hitRadius, dmg, explicitTurret });
        if (res.ricochet) {
          AudioFX.ricochet();
          const rx = hitX !== null && hitX !== undefined ? hitX : bear.x;
          const ry = hitY !== null && hitY !== undefined ? hitY : bear.y;
          for (let k = 0; k < 4; k++) {
            const sa = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 140;
            pushParticle({
              kind: 'spark',
              x: rx, y: ry, plane: bear.plane,
              vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
              life: 0.22, maxLife: 0.22, size: 2.2,
              color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
            });
          }
          if (bear.bearSys && bear.bearSys.ricochetCueCd <= 0) {
            bear.bearSys.ricochetCueCd = 1.65;
            addFloatingText(rx, ry - 20, 'ARMORED! HIT TURRETS', '#cbd5e1', 10);
          }
          return res;
        }
        if (res.target === 'turret' && res.turret) {
          const t = res.turret;
          AudioFX.hit(hitKind);
          for (let k = 0; k < 3; k++) {
            const sa = Math.random() * Math.PI * 2;
            pushParticle({
              kind: 'spark',
              x: t.wx, y: t.wy, plane: bear.plane,
              vx: Math.cos(sa) * 110, vy: Math.sin(sa) * 110,
              life: 0.18, maxLife: 0.18, size: 2.0, color: '#fde047'
            });
          }
          if (res.destroyedNow) {
            spawnExplosion(t.wx, t.wy, bear.plane, '#f97316', 26, true);
            spawnRing(t.wx, t.wy, '#fde047', 12, 95, bear.plane);
            AudioFX.explode(true);
            state.screenShake = Math.max(state.screenShake || 0, 14);
            addFloatingText(t.wx, t.wy - 26, `${t.label} DESTROYED!`, '#fde047', 12);
          }
          if (res.allTurretsDown) {
            // Brief 1.15s accelerating Normal <-> MAMA BEAR sprite flash pause before high-speed chase!
            bear.bossPhase = 3;
            startBossEnrageTransform(bear, 'bear');
          }
          return res;
        }
        // Enraged MAMA BEAR main hull hit
        damageEnemy(bear, res.appliedDmg, false, hitKind);
        return res;
      }

      function startBossEnrageTransform(boss, kind) {
        if (!state || !boss) return;
        const isEk = (kind === 'lun' || kind === 'be2500');
        const ekCfg = isEk ? getEkranoplanConfig(kind) : null;
        const dur = ekCfg
          ? ekCfg.enrageTransformDurationSec
          : (kind === 'sokol'
              ? SOKOL_BOSS_CONFIG.enrageTransformDurationSec
              : (kind === 'vlastitel'
                  ? VLASTITEL_BOSS_CONFIG.enrageTransformDurationSec
                  : (kind === 'zubr' ? ZUBR_BOSS_CONFIG.enrageTransformDurationSec : BEAR_BOSS_CONFIG.enrageTransformDurationSec)));
        state.enemyBullets.length = 0;
        state.mode = 'boss_enrage_transform';
        const initTf = computeEnrageTransformState(0, dur);
        boss._enrageTransform = initTf;
        state.bossEnrageSeq = {
          boss,
          kind,
          elapsed: 0,
          duration: dur,
          lastShowEnraged: initTf.showEnraged
        };
        AudioFX.bossPhaseHorn();
        if (kind === 'sokol') AudioFX.waterSplash();
        if (kind === 'vlastitel') AudioFX.vlastitelGeigerWarn();
        if (kind === 'zubr') AudioFX.zubrHoverDrift();
        if (kind === 'lun') AudioFX.ekranoplanDragonSweep();
        if (kind === 'be2500') AudioFX.ekranoplanBlizzardBlast();
        state.screenShake = 18;
        const ringCol = kind === 'be2500' ? '#7dd3fc' : (kind === 'vlastitel' ? '#38bdf8' : (kind === 'zubr' || kind === 'lun' ? '#fb923c' : '#ef4444'));
        spawnRing(boss.x, boss.y, ringCol, 26, 340, boss.plane);
        spawnRing(boss.x, boss.y, '#fde047', 16, 230, boss.plane);
        showBanner(
          ekCfg
            ? ekCfg.enrageBannerText
            : (kind === 'sokol'
                ? SOKOL_BOSS_CONFIG.enrageBannerText
                : (kind === 'vlastitel'
                    ? VLASTITEL_BOSS_CONFIG.enrageBannerText
                    : (kind === 'zubr' ? ZUBR_BOSS_CONFIG.enrageBannerText : BEAR_BOSS_CONFIG.enrageBannerText))),
          kind === 'be2500' || kind === 'vlastitel'
            ? 'border-sky-400 text-sky-100'
            : (kind === 'zubr' || kind === 'lun' ? 'border-amber-400 text-amber-100' : 'border-rose-500 text-rose-200')
        );
        addFloatingText(
          boss.x,
          boss.y - 72,
          ekCfg
            ? ekCfg.enrageCallout
            : (kind === 'sokol'
                ? 'RA-RA-RASPUTIN!'
                : (kind === 'vlastitel'
                    ? 'BABA YAGA AWAKENS!'
                    : (kind === 'zubr' ? 'MATRYOSHKA WARLORD!' : 'MAMA BEAR ENRAGED!'))),
          kind === 'be2500' ? '#bae6fd' : (kind === 'vlastitel' ? '#38bdf8' : (kind === 'zubr' || kind === 'lun' ? '#fde047' : '#fb7185')),
          16
        );
      }

      function startBearDeathCinematic(bear) {
        if (!state || !bear) return;
        const p = state.player;
        if (p) p.flatSpin = null;
        state.mode = 'boss_death_cinematic';
        state.enemyBullets.length = 0;
        // Clear other enemies so the ditching sequence plays cleanly
        state.enemies.length = 0;
        state.bullets.length = 0;
        state.floatingTexts.length = 0;
        state.screenShake = 18;
        setCinematicHudVisible(false);
        AudioFX.explode(true);
        AudioFX.bossVictoryFanfare();
        state.bearDeathSeq = {
          elapsed: 0,
          duration: BEAR_BOSS_CONFIG.deathSequence.durationSec,
          startX: bear.x,
          startY: bear.y,
          startAngle: bear.angle || 0,
          drawSize: bear.drawSize || BEAR_BOSS_CONFIG.drawSize,
          bossCfg: bear.bossCfg,
          bossStageLvl: bear.bossStageLvl || 1,
          splashPlayed: false,
          expTimer: 0.05,
          smokeTimer: 0
        };
      }

      function finishBearDeathCinematic() {
        const seq = state && state.bearDeathSeq;
        if (!seq) return;
        const pose = computeBearDeathPose({ ...seq, elapsed: seq.duration });
        state.bearDeathSeq = null;
        state.mode = 'playing';
        setCinematicHudVisible(true);

        // Permanently place the bespoke Ditched Bear landmark on the sea surface (Hard Deck)
        if (!state.worldLandmarks) state.worldLandmarks = [];
        state.worldLandmarks.push({
          id: 'ditched_bear',
          kind: 'ditched_bear',
          x: pose.crashX,
          y: pose.crashY,
          plane: 0,
          drawSize: BEAR_BOSS_CONFIG.ditchedLandmark.drawSize,
          proximityRadius: BEAR_BOSS_CONFIG.ditchedLandmark.proximityRadius,
          eventHookReady: true,
          nearPlayer: false
        });

        // Mark Zone 1 Bear defeated and restore ocean patrol BGM
        state.bossDefeatedStages[1] = true;
        AudioFX.playTrack(getCurrentMap().theme, false, null);

        // Drop Bear-H rewards & Black-Box Transponder relic cleanly near the player
        const p = state.player;
        p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
        addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
        const cfg = seq.bossCfg || getStageBossCfg(1);
        const dropX = p.x + Math.cos(p.heading) * 60;
        const dropY = p.y + Math.sin(p.heading) * 60;
        addCareerXP(45);
        recordDirectorKill(state.spawnDirector, 3);
        state.score += (cfg && cfg.score) || 3600;
        state.kills += 1;
        state.zoneKills[1] = (state.zoneKills[1] || 0) + 1;
        if (cfg) {
          state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 240, r: 10, life: 45 });
          for (let k = 0; k < (cfg.intelDrop || 2); k++) {
            state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          for (let k = 0; k < (cfg.partDrop || 3); k++) {
            state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          const relicId = cfg.relicId;
          if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
            state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
          }
        }

        // Unlock Altitude Swap (Hard Deck) with Der Schnitzel cooldown warning; keep player Guns-Only and Going Ballistic bonuses disabled for now
        sessionUnlocks.altitude = true;
        sessionUnlocks.ballisticManeuver = false;
        syncUnlockHud();
        showBanner('★ ALTITUDE SWAP UNLOCKED! HARD DECK HOSTILES DETECTED! ★', 'border-amber-400 text-amber-200');
        queueInstructorNote(
          'iceman',
          'UHF 305.2 • LT "ICEMAN" — FLIGHT LEAD',
          `"Tally-Ho great work on the Bear, you really stuffed her good! We've got a whole new can of worms down low you'd better take a look at. Press E or tap ALT to drop to Hard Deck (slows the altitude you leave to near-stasis). Remember dude, you can't just be spamming this one... last time you yakked all over the VFDs and the entire cockpit smelled like Der Schnitzel for the rest of the hop."`,
          '★ UNLOCKED: HARD DECK / ALTITUDE SWAP (E / ALT BTN) ★',
          true
        );
        checkZone1MunitionsUnlock({ announce: true });
      }

      function applyDamageToSokolAt(sokol, dmg, hitX, hitY, hitRadius = 18, hitKind = 'gun', explicitTurret = null) {
        if (!sokol || !sokol.isMultiPartSokol) {
          damageEnemy(sokol, dmg, false, hitKind);
          return { ricochet: false };
        }
        const res = resolveSokolHit(sokol, { hitX, hitY, hitRadius, dmg, explicitTurret });
        if (res.ricochet) {
          AudioFX.ricochet();
          const rx = hitX !== null && hitX !== undefined ? hitX : sokol.x;
          const ry = hitY !== null && hitY !== undefined ? hitY : sokol.y;
          for (let k = 0; k < 4; k++) {
            const sa = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 140;
            pushParticle({
              kind: 'spark',
              x: rx, y: ry, plane: 0,
              vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
              life: 0.22, maxLife: 0.22, size: 2.2,
              color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
            });
          }
          if (sokol.sokolSys && sokol.sokolSys.ricochetCueCd <= 0) {
            sokol.sokolSys.ricochetCueCd = 1.65;
            addFloatingText(rx, ry - 20, 'ARMORED HULL! HIT TURRETS', '#cbd5e1', 10);
          }
          return res;
        }
        if (res.target === 'turret' && res.turret) {
          const t = res.turret;
          AudioFX.hit(hitKind);
          for (let k = 0; k < 3; k++) {
            const sa = Math.random() * Math.PI * 2;
            pushParticle({
              kind: 'spark',
              x: t.wx, y: t.wy, plane: 0,
              vx: Math.cos(sa) * 110, vy: Math.sin(sa) * 110,
              life: 0.18, maxLife: 0.18, size: 2.0, color: '#fde047'
            });
          }
          if (res.destroyedNow) {
            spawnExplosion(t.wx, t.wy, 0, '#f97316', 26, true);
            spawnRing(t.wx, t.wy, '#fde047', 12, 95, 0);
            AudioFX.explode(true);
            state.screenShake = Math.max(state.screenShake || 0, 14);
            addFloatingText(t.wx, t.wy - 26, `${t.label} DESTROYED!`, '#fde047', 12);
          }
          if (res.allTurretsDown) {
            // Brief 1.15s accelerating Normal <-> RA-RA-RASPUTIN sprite flash pause before foil-orbit!
            sokol.bossPhase = 3;
            startBossEnrageTransform(sokol, 'sokol');
          }
          return res;
        }
        // Enraged RA-RA-RASPUTIN main hull hit
        damageEnemy(sokol, res.appliedDmg, false, hitKind);
        return res;
      }

      function startSokolDeathCinematic(sokol) {
        if (!state || !sokol) return;
        state.mode = 'boss_death_cinematic';
        state.enemyBullets.length = 0;
        if (state.sokolWaves) state.sokolWaves.length = 0;
        state.enemies.length = 0;
        state.bullets.length = 0;
        state.floatingTexts.length = 0;
        state.screenShake = 18;
        setCinematicHudVisible(false);
        AudioFX.setBgmSpeedMultiplier(1.0);
        AudioFX.explode(true);
        AudioFX.bossVictoryFanfare();
        state.sokolDeathSeq = {
          elapsed: 0,
          duration: SOKOL_BOSS_CONFIG.deathSequence.durationSec,
          startX: sokol.x,
          startY: sokol.y,
          startAngle: sokol.angle || 0,
          drawSize: sokol.drawSize || SOKOL_BOSS_CONFIG.drawSize,
          bossCfg: sokol.bossCfg,
          bossStageLvl: sokol.bossStageLvl || 1,
          splashPlayed: false,
          expTimer: 0.05,
          smokeTimer: 0
        };
      }

      function finishSokolDeathCinematic() {
        const seq = state && state.sokolDeathSeq;
        if (!seq) return;
        const pose = computeSokolDeathPose({ ...seq, elapsed: seq.duration });
        state.sokolDeathSeq = null;
        state.rasputinTintAlpha = 0;
        state.mode = 'playing';
        setCinematicHudVisible(true);

        if (!state.worldLandmarks) state.worldLandmarks = [];
        state.worldLandmarks.push({
          id: 'sunk_sokol',
          kind: 'sunk_sokol',
          x: pose.wreckX,
          y: pose.wreckY,
          angle: pose.angle,
          plane: 0,
          drawSize: SOKOL_BOSS_CONFIG.sunkLandmark.drawSize,
          proximityRadius: SOKOL_BOSS_CONFIG.sunkLandmark.proximityRadius,
          eventHookReady: true,
          nearPlayer: false
        });

        state.surfaceBossDefeatedStages[1] = true;
        AudioFX.playTrack(getCurrentMap().theme, false, null);

        const p = state.player;
        p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
        addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
        const cfg = seq.bossCfg || getSurfaceBossCfg(1, pose.wreckX, pose.wreckY);
        const dropX = p.x + Math.cos(p.heading) * 60;
        const dropY = p.y + Math.sin(p.heading) * 60;
        addCareerXP(45);
        recordDirectorKill(state.spawnDirector, 3);
        state.score += (cfg && cfg.score) || 3800;
        state.kills += 1;
        state.zoneKills[1] = (state.zoneKills[1] || 0) + 1;
        if (cfg) {
          state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 240, r: 10, life: 45 });
          for (let k = 0; k < (cfg.intelDrop || 2); k++) {
            state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          for (let k = 0; k < (cfg.partDrop || 3); k++) {
            state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          const relicId = cfg.relicId;
          if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
            state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
          }
        }
        showBanner('★ P-1141 SOKOL SUNK • RASPUTIN EXORCISED! ★', 'border-emerald-400 text-emerald-200');
        checkZone1MunitionsUnlock({ announce: true });
        const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
        if (clearedCount >= 8 && !state.allBossesCleared) {
          state.allBossesCleared = true;
          state.buzzPhase = 'buggedOut';
          state.buzzPhaseTimer = 2.8;
          state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
          state.enemyBullets.length = 0;
          AudioFX.levelUp();
          showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
        }
      }

      function triggerVlastitelGasMineHit(vlastitel, mine, dmg) {
        const out = damageVlastitelGasMine(vlastitel, mine, dmg);
        if (!out.detonated) {
          AudioFX.hit('gun');
          return out;
        }
        AudioFX.vlastitelMineDetonate();
        state.screenShake = Math.max(state.screenShake || 0, 15);
        for (let i = 0; i < out.blasts.length; i++) {
          const bl = out.blasts[i];
          spawnExplosion(bl.x, bl.y, 1, '#f97316', 24, true);
          spawnRing(bl.x, bl.y, '#fde047', 16, bl.radius, 1);
          spawnRing(bl.x, bl.y, '#38bdf8', 10, bl.radius * 0.72, 1);
          addFloatingText(bl.x, bl.y - 24, bl.hullDmg > 0 ? `GAS CHAIN! -${bl.hullDmg}` : 'GAS MINE BOOM!', '#fde047', 12);
          for (let ei = 0; ei < state.enemies.length; ei++) {
            const en = state.enemies[ei];
            if (!en || en === vlastitel || en.hp <= 0 || en.plane !== 1) continue;
            if (Math.hypot(en.x - bl.x, en.y - bl.y) <= bl.radius) {
              damageEnemy(en, 320, true, 'heavyMissile');
            }
          }
        }
        if (out.totalHullDmg > 0 && vlastitel && vlastitel.hp > 0) {
          damageEnemy(vlastitel, out.totalHullDmg, true, 'heavyMissile');
        }
        return out;
      }

      function applyDamageToVlastitelAt(vlastitel, dmg, hitX, hitY, hitRadius = 20, hitKind = 'gun', explicitSubsystem = null) {
        if (!vlastitel || !vlastitel.isMultiPartVlastitel) {
          damageEnemy(vlastitel, dmg, false, hitKind);
          return { ricochet: false };
        }
        const res = resolveVlastitelHit(vlastitel, { hitX, hitY, hitRadius, dmg, explicitSubsystem });
        if (res.ricochet) {
          AudioFX.ricochet();
          const rx = hitX !== null && hitX !== undefined ? hitX : vlastitel.x;
          const ry = hitY !== null && hitY !== undefined ? hitY : vlastitel.y;
          for (let k = 0; k < 4; k++) {
            const sa = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 140;
            pushParticle({
              kind: 'spark',
              x: rx, y: ry, plane: 1,
              vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
              life: 0.22, maxLife: 0.22, size: 2.2,
              color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
            });
          }
          if (vlastitel.vlastitelSys && vlastitel.vlastitelSys.ricochetCueCd <= 0) {
            vlastitel.vlastitelSys.ricochetCueCd = 1.65;
            addFloatingText(rx, ry - 20, 'ARMORED ENVELOPE! HIT SUBSYSTEMS', '#cbd5e1', 10);
          }
          return res;
        }
        if (res.target === 'subsystem' && res.subsystem) {
          const s = res.subsystem;
          AudioFX.hit(hitKind);
          for (let k = 0; k < 3; k++) {
            const sa = Math.random() * Math.PI * 2;
            pushParticle({
              kind: 'spark',
              x: s.wx, y: s.wy, plane: 1,
              vx: Math.cos(sa) * 115, vy: Math.sin(sa) * 115,
              life: 0.18, maxLife: 0.18, size: 2.2, color: s.id === 'reactor' ? '#38bdf8' : '#fde047'
            });
          }
          if (res.destroyedNow) {
            spawnExplosion(s.wx, s.wy, 1, s.id === 'reactor' ? '#38bdf8' : '#f97316', 28, true);
            spawnRing(s.wx, s.wy, '#fde047', 12, 108, 1);
            AudioFX.explode(true);
            state.screenShake = Math.max(state.screenShake || 0, 14);
            addFloatingText(s.wx, s.wy - 26, `${s.label} DESTROYED!`, '#fde047', 12);
          }
          if (res.allSubsystemsDown) {
            vlastitel.bossPhase = 3;
            startBossEnrageTransform(vlastitel, 'vlastitel');
          }
          return res;
        }
        damageEnemy(vlastitel, res.appliedDmg, false, hitKind);
        return res;
      }

      function startVlastitelDeathCinematic(vlastitel) {
        if (!state || !vlastitel) return;
        state.mode = 'boss_death_cinematic';
        state.enemyBullets.length = 0;
        state.enemies.length = 0;
        state.bullets.length = 0;
        state.floatingTexts.length = 0;
        state.screenShake = 20;
        setCinematicHudVisible(false);
        AudioFX.explode(true);
        AudioFX.vlastitelShockwave();
        AudioFX.bossVictoryFanfare();
        state.vlastitelDeathSeq = {
          elapsed: 0,
          duration: VLASTITEL_BOSS_CONFIG.deathSequence.durationSec,
          startX: vlastitel.x,
          startY: vlastitel.y,
          startAngle: vlastitel.angle || 0,
          drawSize: vlastitel.drawSize || VLASTITEL_BOSS_CONFIG.drawSize,
          bossCfg: vlastitel.bossCfg,
          bossStageLvl: vlastitel.bossStageLvl || 2,
          splashPlayed: false,
          expTimer: 0.05,
          smokeTimer: 0
        };
      }

      function finishVlastitelDeathCinematic() {
        const seq = state && state.vlastitelDeathSeq;
        if (!seq) return;
        const pose = computeVlastitelDeathPose({ ...seq, elapsed: seq.duration });
        state.vlastitelDeathSeq = null;
        state.mode = 'playing';
        setCinematicHudVisible(true);

        if (!state.worldLandmarks) state.worldLandmarks = [];
        state.worldLandmarks.push({
          id: 'vlastitel_wreck',
          kind: 'vlastitel_wreck',
          x: pose.wreckX,
          y: pose.wreckY,
          angle: pose.angle,
          plane: 0,
          drawSize: VLASTITEL_BOSS_CONFIG.wreckLandmark.drawSize,
          proximityRadius: VLASTITEL_BOSS_CONFIG.wreckLandmark.proximityRadius,
          eventHookReady: true,
          nearPlayer: false
        });

        const stLvl = seq.bossStageLvl || 2;
        state.bossDefeatedStages[stLvl] = true;
        AudioFX.playTrack(getCurrentMap().theme, false, null);

        const p = state.player;
        p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
        addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
        const cfg = seq.bossCfg || getStageBossCfg(stLvl);
        const dropX = p.x + Math.cos(p.heading) * 60;
        const dropY = p.y + Math.sin(p.heading) * 60;
        addCareerXP(65);
        recordDirectorKill(state.spawnDirector, 4);
        state.score += (cfg && cfg.score) || 5800;
        state.kills += 1;
        state.zoneKills[stLvl] = (state.zoneKills[stLvl] || 0) + 1;
        if (cfg) {
          state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 340, r: 10, life: 45 });
          for (let k = 0; k < (cfg.intelDrop || 2); k++) {
            state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          for (let k = 0; k < (cfg.partDrop || 3); k++) {
            state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          const relicId = cfg.relicId;
          if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
            state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
          }
        }
        showBanner('★ BABA YAGA BANISHED • P-66 "VLASTITEL" DOWN! ★', 'border-sky-400 text-sky-100');
        if (stLvl === 2) {
          if (state.surfaceBossDefeatedStages[2]) {
            queueInstructorNote(
              'hollywood',
              'UHF 255.4 • LCDR "JESTER" • WEAPONS',
              `"Vlastitel is in the drink and Zone 2 is clear! Push past 36 NM into the Danger Zone, stay sharp."`,
              'NEXT SECTOR: ZONE 3 DANGER ZONE (36+ NM)'
            );
          } else {
            queueInstructorNote(
              'hollywood',
              'UHF 255.4 • LCDR "JESTER" • WEAPONS',
              `"Baba Yaga's atomic blimp is splashing down! That clears the skies over Zone 2. Drop to Hard Deck and sink the Zubr assault hovercraft to open Zone 3."`,
              'ZONE 2 OBJECTIVE: SINK P-12322 "ZUBR" ON HARD DECK'
            );
          }
        }
        const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
        if (clearedCount >= 8 && !state.allBossesCleared) {
          state.allBossesCleared = true;
          state.buzzPhase = 'buggedOut';
          state.buzzPhaseTimer = 2.8;
          state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
          state.enemyBullets.length = 0;
          AudioFX.levelUp();
          showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
        }
      }

      function triggerZubrSeaMineHit(zubr, mine, dmg) {
        const out = damageZubrSeaMine(zubr, mine, dmg);
        if (!out.detonated) {
          AudioFX.hit('gun');
          return out;
        }
        AudioFX.zubrMineDetonate();
        state.screenShake = Math.max(state.screenShake || 0, 15);
        for (let i = 0; i < out.blasts.length; i++) {
          const bl = out.blasts[i];
          spawnExplosion(bl.x, bl.y, 0, '#f97316', 24, true);
          spawnRing(bl.x, bl.y, '#fde047', 16, bl.radius, 0);
          spawnRing(bl.x, bl.y, '#e0f2fe', 10, bl.radius * 0.72, 0);
          addFloatingText(bl.x, bl.y - 24, bl.hullDmg > 0 ? `MINE CHAIN! -${bl.hullDmg}` : 'SEA MINE BOOM!', '#fde047', 12);
          for (let ei = 0; ei < state.enemies.length; ei++) {
            const en = state.enemies[ei];
            if (!en || en === zubr || en.hp <= 0 || en.plane !== 0) continue;
            if (Math.hypot(en.x - bl.x, en.y - bl.y) <= bl.radius) {
              damageEnemy(en, 300, true, 'heavyMissile');
            }
          }
        }
        if (out.totalHullDmg > 0 && zubr && zubr.hp > 0) {
          damageEnemy(zubr, out.totalHullDmg, true, 'heavyMissile');
        }
        return out;
      }

      function applyDamageToZubrAt(zubr, dmg, hitX, hitY, hitRadius = 22, hitKind = 'gun', explicitSubsystem = null) {
        if (!zubr || !zubr.isMultiPartZubr) {
          damageEnemy(zubr, dmg, false, hitKind);
          return { ricochet: false };
        }
        const res = resolveZubrHit(zubr, { hitX, hitY, hitRadius, dmg, explicitSubsystem });
        if (res.ricochet) {
          AudioFX.ricochet();
          const rx = hitX !== null && hitX !== undefined ? hitX : zubr.x;
          const ry = hitY !== null && hitY !== undefined ? hitY : zubr.y;
          for (let k = 0; k < 4; k++) {
            const sa = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 140;
            pushParticle({
              kind: 'spark',
              x: rx, y: ry, plane: 0,
              vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
              life: 0.22, maxLife: 0.22, size: 2.2,
              color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
            });
          }
          if (zubr.zubrSys && zubr.zubrSys.ricochetCueCd <= 0) {
            zubr.zubrSys.ricochetCueCd = 1.65;
            addFloatingText(rx, ry - 20, 'ARMORED SKIRT! HIT DECK SYSTEMS', '#cbd5e1', 10);
          }
          return res;
        }
        if (res.target === 'subsystem' && res.subsystem) {
          const s = res.subsystem;
          AudioFX.hit(hitKind);
          for (let k = 0; k < 3; k++) {
            const sa = Math.random() * Math.PI * 2;
            pushParticle({
              kind: 'spark',
              x: s.wx, y: s.wy, plane: 0,
              vx: Math.cos(sa) * 115, vy: Math.sin(sa) * 115,
              life: 0.18, maxLife: 0.18, size: 2.2, color: '#fde047'
            });
          }
          if (res.destroyedNow) {
            spawnExplosion(s.wx, s.wy, 0, '#f97316', 28, true);
            spawnRing(s.wx, s.wy, '#fde047', 12, 108, 0);
            AudioFX.explode(true);
            state.screenShake = Math.max(state.screenShake || 0, 14);
            addFloatingText(s.wx, s.wy - 26, `${s.label} DESTROYED!`, '#fde047', 12);
          }
          if (res.allSubsystemsDown) {
            zubr.bossPhase = 3;
            startBossEnrageTransform(zubr, 'zubr');
          }
          return res;
        }
        damageEnemy(zubr, res.appliedDmg, false, hitKind);
        return res;
      }

      function startZubrDeathCinematic(zubr) {
        if (!state || !zubr) return;
        state.mode = 'boss_death_cinematic';
        state.enemyBullets.length = 0;
        state.enemies.length = 0;
        state.bullets.length = 0;
        state.floatingTexts.length = 0;
        state.screenShake = 20;
        setCinematicHudVisible(false);
        AudioFX.explode(true);
        AudioFX.zubrMineDetonate();
        AudioFX.bossVictoryFanfare();
        state.zubrDeathSeq = {
          elapsed: 0,
          duration: ZUBR_BOSS_CONFIG.deathSequence.durationSec,
          startX: zubr.x,
          startY: zubr.y,
          startAngle: zubr.angle || 0,
          drawSize: zubr.drawSize || ZUBR_BOSS_CONFIG.drawSize,
          bossCfg: zubr.bossCfg,
          bossStageLvl: zubr.bossStageLvl || 2,
          collapsePlayed: false,
          expTimer: 0.05,
          smokeTimer: 0
        };
      }

      function finishZubrDeathCinematic() {
        const seq = state && state.zubrDeathSeq;
        if (!seq) return;
        const pose = computeZubrDeathPose({ ...seq, elapsed: seq.duration });
        state.zubrDeathSeq = null;
        state.mode = 'playing';
        setCinematicHudVisible(true);

        if (!state.worldLandmarks) state.worldLandmarks = [];
        state.worldLandmarks.push({
          id: 'zubr_wreck',
          kind: 'zubr_wreck',
          x: pose.wreckX,
          y: pose.wreckY,
          angle: pose.angle,
          plane: 0,
          drawSize: ZUBR_BOSS_CONFIG.wreckLandmark.drawSize,
          proximityRadius: ZUBR_BOSS_CONFIG.wreckLandmark.proximityRadius,
          eventHookReady: true,
          nearPlayer: false
        });

        const stLvl = seq.bossStageLvl || 2;
        state.surfaceBossDefeatedStages[stLvl] = true;
        AudioFX.playTrack(getCurrentMap().theme, false, null);

        const p = state.player;
        p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
        addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
        const cfg = seq.bossCfg || getSurfaceBossCfg(stLvl, pose.wreckX, pose.wreckY);
        const dropX = p.x + Math.cos(p.heading) * 60;
        const dropY = p.y + Math.sin(p.heading) * 60;
        addCareerXP(68);
        recordDirectorKill(state.spawnDirector, 4);
        state.score += (cfg && cfg.score) || 6200;
        state.kills += 1;
        state.zoneKills[stLvl] = (state.zoneKills[stLvl] || 0) + 1;
        if (cfg) {
          state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 350, r: 10, life: 45 });
          for (let k = 0; k < (cfg.intelDrop || 2); k++) {
            state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          for (let k = 0; k < (cfg.partDrop || 3); k++) {
            state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          const relicId = cfg.relicId;
          if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
            state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
          }
        }
        showBanner('★ MATRYOSHKA WARLORD SUNK • P-12322 "ZUBR" CRUSHED! ★', 'border-amber-400 text-amber-100');
        if (stLvl === 2 && state.bossDefeatedStages[2] && state.surfaceBossDefeatedStages[2]) {
          queueInstructorNote(
            'hollywood',
            'UHF 255.4 • LCDR "JESTER" • WEAPONS',
            `"Matryoshka Warlord is under the waves and Zone 2 is clear! Airspace authorized past 36 NM into the Danger Zone, stay sharp."`,
            'NEXT SECTOR: ZONE 3 DANGER ZONE (36+ NM)'
          );
        }
        const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
        if (clearedCount >= 8 && !state.allBossesCleared) {
          state.allBossesCleared = true;
          state.buzzPhase = 'buggedOut';
          state.buzzPhaseTimer = 2.8;
          state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
          state.enemyBullets.length = 0;
          AudioFX.levelUp();
          showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
        }
      }

      function triggerEkranoplanCryoMineHit(boss, mine, dmg) {
        const out = damageEkranoplanCryoMine(boss, mine, dmg);
        if (!out.detonated) {
          AudioFX.hit('gun');
          return out;
        }
        AudioFX.ekranoplanBlizzardBlast();
        state.screenShake = Math.max(state.screenShake || 0, 15);
        for (let i = 0; i < out.blasts.length; i++) {
          const bl = out.blasts[i];
          spawnExplosion(bl.x, bl.y, 0, '#38bdf8', 24, true);
          spawnRing(bl.x, bl.y, '#bae6fd', 16, bl.radius, 0);
          spawnRing(bl.x, bl.y, '#ffffff', 10, bl.radius * 0.72, 0);
          addFloatingText(bl.x, bl.y - 24, bl.hullDmg > 0 ? `CRYO SHATTER! -${bl.hullDmg}` : 'ICE MINE SHATTER!', '#bae6fd', 12);
          for (let ei = 0; ei < state.enemies.length; ei++) {
            const en = state.enemies[ei];
            if (!en || en === boss || en.hp <= 0 || en.plane !== 0) continue;
            if (Math.hypot(en.x - bl.x, en.y - bl.y) <= bl.radius) {
              damageEnemy(en, 320, true, 'heavyMissile');
            }
          }
        }
        if (out.totalHullDmg > 0 && boss && boss.hp > 0) {
          damageEnemy(boss, out.totalHullDmg, true, 'heavyMissile');
        }
        return out;
      }

      function applyDamageToEkranoplanAt(boss, dmg, hitX, hitY, hitRadius = 24, hitKind = 'gun', explicitSubsystem = null) {
        if (!boss || !boss.isMultiPartEkranoplan) {
          damageEnemy(boss, dmg, false, hitKind);
          return { ricochet: false };
        }
        const res = resolveEkranoplanHit(boss, { hitX, hitY, hitRadius, dmg, explicitSubsystem });
        if (res.ricochet) {
          AudioFX.ricochet();
          const rx = hitX !== null && hitX !== undefined ? hitX : boss.x;
          const ry = hitY !== null && hitY !== undefined ? hitY : boss.y;
          for (let k = 0; k < 4; k++) {
            const sa = Math.random() * Math.PI * 2;
            const spd = 120 + Math.random() * 140;
            pushParticle({
              kind: 'spark',
              x: rx, y: ry, plane: boss.plane,
              vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
              life: 0.22, maxLife: 0.22, size: 2.2,
              color: k % 2 === 0 ? '#ffffff' : '#cbd5e1'
            });
          }
          if (boss.ekSys && boss.ekSys.ricochetCueCd <= 0) {
            boss.ekSys.ricochetCueCd = 1.65;
            addFloatingText(rx, ry - 20, 'ARMORED WIG HULL! HIT SUBSYSTEMS', '#cbd5e1', 10);
          }
          return res;
        }
        if (res.target === 'subsystem' && res.subsystem) {
          const s = res.subsystem;
          AudioFX.hit(hitKind);
          for (let k = 0; k < 3; k++) {
            const sa = Math.random() * Math.PI * 2;
            pushParticle({
              kind: 'spark',
              x: s.wx, y: s.wy, plane: boss.plane,
              vx: Math.cos(sa) * 115, vy: Math.sin(sa) * 115,
              life: 0.18, maxLife: 0.18, size: 2.2, color: boss.ekranoplanVariant === 'be2500' ? '#7dd3fc' : '#fde047'
            });
          }
          if (res.destroyedNow) {
            spawnExplosion(s.wx, s.wy, boss.plane, boss.ekranoplanVariant === 'be2500' ? '#38bdf8' : '#f97316', 28, true);
            spawnRing(s.wx, s.wy, '#fde047', 12, 118, boss.plane);
            AudioFX.explode(true);
            state.screenShake = Math.max(state.screenShake || 0, 15);
            addFloatingText(s.wx, s.wy - 26, `${s.label} DESTROYED!`, '#fde047', 12);
          }
          if (res.allSubsystemsDown) {
            boss.bossPhase = 3;
            startBossEnrageTransform(boss, boss.ekranoplanVariant || 'lun');
          }
          return res;
        }
        damageEnemy(boss, res.appliedDmg, false, hitKind);
        return res;
      }

      function startEkranoplanDeathCinematic(boss) {
        if (!state || !boss) return;
        const variant = boss.ekranoplanVariant || 'lun';
        const ekCfg = getEkranoplanConfig(variant);
        state.mode = 'boss_death_cinematic';
        state.enemyBullets.length = 0;
        state.enemies.length = 0;
        state.bullets.length = 0;
        state.floatingTexts.length = 0;
        state.screenShake = 22;
        setCinematicHudVisible(false);
        AudioFX.explode(true);
        if (variant === 'be2500') AudioFX.ekranoplanBlizzardBlast();
        else AudioFX.ekranoplanDragonSweep();
        AudioFX.bossVictoryFanfare();
        state.ekranoplanDeathSeq = {
          variant,
          isSurfaceSlot: !!boss.isSurface,
          elapsed: 0,
          duration: ekCfg.deathSequence.durationSec,
          startX: boss.x,
          startY: boss.y,
          startAngle: boss.angle || 0,
          drawSize: boss.drawSize || ekCfg.drawSize,
          bossCfg: boss.bossCfg,
          bossStageLvl: boss.bossStageLvl || 3,
          splashPlayed: false,
          expTimer: 0.05,
          smokeTimer: 0
        };
      }

      function finishEkranoplanDeathCinematic() {
        const seq = state && state.ekranoplanDeathSeq;
        if (!seq) return;
        const variant = seq.variant || 'lun';
        const ekCfg = getEkranoplanConfig(variant);
        const pose = computeEkranoplanDeathPose({ ...seq, elapsed: seq.duration });
        state.ekranoplanDeathSeq = null;
        state.mode = 'playing';
        setCinematicHudVisible(true);

        if (!state.worldLandmarks) state.worldLandmarks = [];
        state.worldLandmarks.push({
          id: ekCfg.wreckLandmark.id,
          kind: ekCfg.wreckLandmark.kind,
          x: pose.wreckX,
          y: pose.wreckY,
          angle: pose.angle,
          plane: 0,
          drawSize: ekCfg.wreckLandmark.drawSize,
          proximityRadius: ekCfg.wreckLandmark.proximityRadius,
          eventHookReady: true,
          nearPlayer: false
        });

        const stLvl = seq.bossStageLvl || 3;
        if (seq.isSurfaceSlot) state.surfaceBossDefeatedStages[stLvl] = true;
        else state.bossDefeatedStages[stLvl] = true;
        AudioFX.playTrack(getCurrentMap().theme, false, null);

        const p = state.player;
        p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
        addFloatingText(p.x, p.y - 42, '+1 FREE CARD RE-ROLL!', '#fde047', 12);
        const cfg = seq.bossCfg || (seq.isSurfaceSlot ? getSurfaceBossCfg(stLvl, pose.wreckX, pose.wreckY) : getStageBossCfg(stLvl));
        const dropX = p.x + Math.cos(p.heading) * 60;
        const dropY = p.y + Math.sin(p.heading) * 60;
        addCareerXP(85);
        recordDirectorKill(state.spawnDirector, 5);
        state.score += (cfg && cfg.score) || 9600;
        state.kills += 1;
        state.zoneKills[stLvl] = (state.zoneKills[stLvl] || 0) + 1;
        if (cfg) {
          state.pickups.push({ kind: 'credit', x: dropX - 24, y: dropY, plane: p.plane, val: cfg.crDrop || 450, r: 10, life: 45 });
          for (let k = 0; k < (cfg.intelDrop || 3); k++) {
            state.pickups.push({ kind: 'intel', x: dropX + (k - 0.5) * 28, y: dropY - 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          for (let k = 0; k < (cfg.partDrop || 4); k++) {
            state.pickups.push({ kind: 'part', x: dropX + (k - 1) * 24, y: dropY + 18, plane: p.plane, val: 1, r: 10, life: 45 });
          }
          const relicId = cfg.relicId;
          if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
            state.pickups.push({ kind: 'boss_relic', relicId, x: dropX, y: dropY - 10, plane: p.plane, val: 1, r: 16, life: 65 });
          }
        }
        if (variant === 'lun') {
          showBanner('★ ZMEY GORYNYCH SLAIN • P-903 "LUN" CASPIAN MONSTER DOWN! ★', 'border-amber-400 text-amber-100');
          if (stLvl === 3 && !state.surfaceBossDefeatedStages[3]) {
            queueInstructorNote(
              'iceman',
              'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD',
              `"Caspian Sea Monster is scrap metal! Heads up, massive radar return inbound across BOTH altitudes: the Beriev Be-2500 Neptun is closing in!"`,
              'ZONE 3 APEX TITAN: BERIEV Be-2500 "NEPTUN"'
            );
          }
        } else {
          showBanner('★ FROST EMPRESS SHATTERED • BERIEV Be-2500 "NEPTUN" SUNK! ★', 'border-sky-300 text-sky-100');
          if (stLvl === 3 && state.bossDefeatedStages[3] && state.surfaceBossDefeatedStages[3]) {
            queueInstructorNote(
              'iceman',
              'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD',
              `"Both Zone 3 ekranoplan titans are down! Airspace cleared past 76 NM into Black-Ops territory for the final orbital threat."`,
              'FINAL SECTOR: ZONE 4 BLACK-OPS (76+ NM)'
            );
          }
        }
        const clearedCount = [1, 2, 3, 4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
        if (clearedCount >= 8 && !state.allBossesCleared) {
          state.allBossesCleared = true;
          state.buzzPhase = 'buggedOut';
          state.buzzPhaseTimer = 2.8;
          state.enemies.forEach((en) => { if (en.hp > 0) en.fleeing = true; });
          state.enemyBullets.length = 0;
          AudioFX.levelUp();
          showBanner('★ ALL 8 BOSSES DOWN! FOLLOW THE GOLD TRACE & BUZZ THE TOWER FOR A NEW JET! ★', 'border-amber-400 text-amber-200');
        }
      }

      function spawnStageBoss(stageLvl) {
        const cfg = getStageBossCfg(stageLvl);
        if (!cfg) return;
        const bossTrack = cfg.key === 'bear'
          ? 'bear_boss'
          : (cfg.bossMusic || ('boss_air' + Math.min(4, Math.max(1, stageLvl))));
        clearArenaForBoss(bossTrack);
        const p = state.player;
        const ang = p.heading + (Math.random() - 0.5) * 0.5;
        const spawnR = Math.max(W, H) * 0.48 + 50;
        const clamped = clampBossSpawnPos(
          p.x + Math.cos(ang) * spawnR,
          p.y + Math.sin(ang) * spawnR,
          getActiveRoeMaxPx(),
          cfg.r || 42,
          SAFE_ZONE_PX + (cfg.r || 42) + 36
        );
        const x = clamped.x;
        const y = clamped.y;
        const plane = 1;

        const bossObj = {
          id: Math.random(),
          type: 'boss',
          isSurface: false, isNaval: false,
          bossKey: cfg.key,
          bossStageLvl: stageLvl,
          bossCfg: cfg,
          bossPhase: 1,
          attackSeq: 0,
          x, y, plane,
          hp: cfg.hp, maxHp: cfg.hp,
          speed: cfg.speed, r: cfg.r,
          score: cfg.score, xp: cfg.xp,
          fireRate: cfg.fireRate, fireTimer: 1.2,
          emblemDrop: 1.0, hitFlash: 0, phaseTimer: 0,
          angle: Math.atan2(p.y - y, p.x - x),
          spinAngle: 0,
          lootMult: 1 + stageLvl * 0.8
        };

        if (cfg.key === 'bear') {
          // Cruise perpendicular to radial vector so the Bear sweeps majestically instead of pointing straight at player
          bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
          initBearBossState(bossObj);
          // Unlock Afterburner right when the Tu-95 Bear shows up!
          if (!sessionUnlocks.afterburner) {
            sessionUnlocks.afterburner = true;
            syncUnlockHud();
            queueInstructorNote(
              'viper',
              'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
              `"I know she looks like a big fat slow ugly commie Bear, and it is, but rumors are she can really move when pissed off."`,
              getSelectedAircraftCfg().hasAfterburner
                ? '★ UNLOCKED: AFTERBURNER (HOLD SHIFT / BURNER BTN)'
                : '★ UNLOCKED: MIL-POWER OVERDRIVE (HOLD SHIFT / BTN)',
              true
            );
          }
        } else if (cfg.key === 'vlastitel') {
          bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
          initVlastitelBossState(bossObj);
        } else if (cfg.key === 'lunEkranoplan') {
          bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
          initEkranoplanBossState(bossObj, 'lun');
        }

        state.enemies.push(bossObj);

        AudioFX.armed();
        showBanner(`⚠ BOSS ENCOUNTER • ${cfg.title} ⚠`, 'border-rose-500 text-rose-300');
      }

      function spawnSurfaceBoss(stageLvl) {
        const p = state.player;
        const ang = p.heading + (Math.random() - 0.5) * 0.6;
        const spawnR = Math.max(W, H) * 0.48 + 55;
        const spawnRadEst = stageLvl === 3 ? 168 : (stageLvl === 2 ? 128 : 52);
        const clamped = clampBossSpawnPos(
          p.x + Math.cos(ang) * spawnR,
          p.y + Math.sin(ang) * spawnR,
          getActiveRoeMaxPx(),
          spawnRadEst,
          SAFE_ZONE_PX + spawnRadEst + 36
        );
        const x = clamped.x;
        const y = clamped.y;
        const cfg = getSurfaceBossCfg(stageLvl, x, y);
        if (!cfg) return;
        clearArenaForBoss(cfg.bossMusic || ('boss_naval' + Math.min(4, Math.max(1, stageLvl))));

        const bossObj = {
          id: Math.random(),
          type: 'boss',
          isSurface: true,
          isNaval: !!cfg.isNaval,
          bossKey: cfg.key,
          bossStageLvl: stageLvl,
          bossCfg: cfg,
          bossPhase: 1,
          attackSeq: 0,
          x, y, plane: 0,
          hp: cfg.hp, maxHp: cfg.hp,
          speed: cfg.speed, r: cfg.r,
          score: cfg.score, xp: cfg.xp,
          fireRate: cfg.fireRate, fireTimer: 1.2,
          emblemDrop: 1.0, hitFlash: 0, phaseTimer: 0,
          angle: Math.atan2(p.y - y, p.x - x),
          spinAngle: 0,
          lootMult: 1 + stageLvl * 0.85
        };
        if (cfg.key === 'sokolHydrofoil') {
          initSokolBossState(bossObj);
        } else if (cfg.key === 'zubrHovercraft') {
          bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
          initZubrBossState(bossObj);
        } else if (cfg.key === 'be2500Neptun') {
          bossObj.angle = Math.atan2(y, x) + (Math.random() < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5);
          initEkranoplanBossState(bossObj, 'be2500');
        }
        state.enemies.push(bossObj);

        AudioFX.armed();
        showBanner(`⚠ BOSS ENCOUNTER • ${cfg.title} ⚠`, 'border-amber-500 text-amber-300');
      }

      // ============================================================
      // 360° F-14 TOMCAT AUTO-FIRE ARSENAL
      // ============================================================
      function getCombatRadii() {
        // Inner circle = 1/3 of screen combat area (r = R * sqrt(1/3) ≈ 0.5774 * R); Outer ring = 2/3 area (MISSILES)
        const outerR = Math.max(240, Math.min(W, H) * 0.46);
        const gunR = outerR * 0.5774;
        return { gunR, outerR };
      }

      function findTarget(x, y, plane, mode = 'same', minDist = 0, maxDist = Infinity) {
        let best = null, bestDistSq = Infinity;
        const minSq = minDist * minDist;
        const maxSq = maxDist === Infinity ? Infinity : maxDist * maxDist;
        const enemies = state.enemies;
        for (let i = 0, n = enemies.length; i < n; i++) {
          const e = enemies[i];
          if (e.hp <= 0) continue;
          if (mode === 'same' && e.plane !== plane) continue;
          if (mode === 'other' && e.plane === plane) continue;
          const dx = e.x - x, dy = e.y - y;
          const dSq = dx * dx + dy * dy;
          if (dSq < minSq || dSq > maxSq) continue;
          if (dSq < bestDistSq) { bestDistSq = dSq; best = e; }
        }
        if (state.discoveries && state.discoveries.length) {
          for (let i = 0; i < state.discoveries.length; i++) {
            const d = state.discoveries[i];
            if (d.kind !== 'trawler' || d.hp <= 0) continue;
            const dx = d.x - x, dy = d.y - y;
            const dSq = dx * dx + dy * dy;
            if (dSq < minSq || dSq > maxSq) continue;
            if (dSq < bestDistSq) { bestDistSq = dSq; best = d; }
          }
        }
        return best;
      }
      const _gunScratch = [];
      const _mslScratch = [];
      const _superTargetScratch = [];
      const _airEnemyScratch = [];
      const ZONE_REQ_NM = Object.freeze([0, 5.5, 16, 36, 76]);

      function updateWeapons(dt) {
        const p = state.player;
        const w = p.weapons;
        const t = p.timers;
        const _curAc = getSelectedAircraftCfg();
        const _pc = getSelectedPilotCfg();
        const _pd = getSelectedPilotData();
        const _tb = getAircraftTreeBonuses(_curAc.id);
        if (p.gunFrenzyTimer > 0) {
          p.gunFrenzyTimer -= dt;
          if (p.gunFrenzyTimer <= 0) p.gunFrenzyStacks = 0;
        }
        if ((p.postRollRofTimer || 0) > 0) p.postRollRofTimer = Math.max(0, p.postRollRofTimer - dt);
        if ((p.killOverclockTimer || 0) > 0) p.killOverclockTimer = Math.max(0, p.killOverclockTimer - dt);
        if ((p.guardianAutoFlareCd || 0) > 0) p.guardianAutoFlareCd = Math.max(0, p.guardianAutoFlareCd - dt);
        const _cmWep = p.cardMods || null;
        const _pt = getPilotTalentBonuses(_pc, _pd);
        const vaultPayrollBonus = (_pt.vaultDmgRank > 0 && (profile.credits || 0) >= 200)
          ? Math.min(0.35 * _pt.vaultDmgRank, Math.floor((profile.credits || 0) / 40) * 0.01)
          : (_pt.vaultDmgRank > 0 ? Math.min(0.10 * _pt.vaultDmgRank, Math.floor((profile.credits || 0) / 40) * 0.01) : 0);
        const snowballDmgBonus = _pt.creditSnowball ? Math.floor((state.cargo.credits || 0) / 100) * 0.05 : 0;
        const lowHpDmg = (p.hp < p.maxHp * 0.50) ? _pt.lowHpDmgMult : 1.0;
        const tempDmgBuff = (p.overdriveTimer > 0 ? 1.35 : 1.0) * (p.retaliateTimer > 0 ? 1.25 : 1.0);
        const _relAllDmg = (hasRelicOpt('twin_core') ? 0.22 : 0) + (hasRelicOpt('caterpillar_bounty') ? 0.25 : 0) + (hasRelicOpt('ascendant_protocol') ? 0.50 : 0);
        const baseDmgMult = (1 + profile.upgrades.vulcanCore * 0.18 + Math.max(0, (_pd.level || 1) - 1) * 0.03) * (_pc.dmgMult || 1) * (_pt.allDmgMult + vaultPayrollBonus + snowballDmgBonus + _relAllDmg) * lowHpDmg * tempDmgBuff;
        const frenzyDmgMult = 1 + (p.gunFrenzyStacks || 0) * 0.06;
        const abBoostActive = p.abActive || p.overdriveTimer > 0;
        const _bearRelicRof = (hasRelicOpt('swing_wing_fury') ? (p.abActive || p.plane === 1 ? 0.55 : 0.20) : 0) + (hasRelicOpt('cooldown_warp') ? 0.45 : 0);
        const _cardRofBonus = _cmWep ? ((_cmWep.gunRofBonus || 0) + (p.killOverclockTimer > 0 ? (_cmWep.killOverclockRof || 0) : 0) + (p.postRollRofTimer > 0 ? (_cmWep.postRollRofBonus || 0) : 0)) : 0;
        const frenzyRofMult = Math.max(0.65, (1 + (p.gunFrenzyStacks || 0) * 0.05 + (_tb.hasGunOverclock && abBoostActive ? 0.25 : 0) + (abBoostActive ? _pt.abRofBonus : 0) + (p.lvlOverchargeTimer > 0 ? 0.40 : 0) + _bearRelicRof + _cardRofBonus) * _pt.rofMult);
        let gunDmgMult = baseDmgMult * _tb.gunDmgMult * _pt.gunDmgMult * frenzyDmgMult * (1 + (_cmWep ? (_cmWep.gunDmgBonus || 0) : 0));
        let mslDmgMult = baseDmgMult * _tb.missileDmgMult * _pt.missileDmgMult * (1 + (_cmWep ? (_cmWep.munitionDmgBonus || 0) : 0)) * (hasRelicOpt('sniper_pierce') ? 1.40 : 1.0);
        const _tgTrophyDmg = (typeof getStoryProgress === 'function' && getStoryProgress().campaignCleared && !(state && state.storyMode && state.storyMode.active)) ? 1.12 : 1.0;
        gunDmgMult *= _tgTrophyDmg; mslDmgMult *= _tgTrophyDmg;
        const dmgMult = Math.max(gunDmgMult, mslDmgMult);

        if (abFill && abPct) {
          setHudWidth(abFill, p.abFuel.toFixed(1) + '%');
          setHudText(abPct, p.abActive ? 'ENGAGED!' : (p.abFuel >= 99 ? '100% READY' : `${Math.floor(p.abFuel)}% RECHARGE`));
          if (afterburnerBtn) {
            setHudShadow(afterburnerBtn, p.abActive ? '0 0 18px rgba(56,189,248,0.9)' : 'none');
          }
        }

        if (p.superActive) {
          const ac = _curAc;
          if (ac.superType === 'amraam') {
            // F/A-18C HORNET: ★ ALPHA STRIKE (mixed dual-altitude AMRAAM + AGM-88/Mk-83 strike salvo across BOTH planes!)
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.24;
              const airTgts = state.enemies.filter((en) => en.hp > 0 && en.plane === 1);
              const gndTgts = state.enemies.filter((en) => en.hp > 0 && en.plane === 0);
              const allSorted = selectNearestEnemies(state.enemies, p.x, p.y, 4, _superTargetScratch);
              for (let k = 0; k < 4; k++) {
                const isAgm = k % 2 === 1;
                const preferredPool = isAgm ? gndTgts : airTgts;
                const target = preferredPool.length
                  ? preferredPool[Math.floor(k / 2) % preferredPool.length]
                  : (allSorted.length ? allSorted[k % allSorted.length] : null);
                const spread = (k - 1.5) * 0.36;
                const ang = p.heading + spread;
                state.bullets.push({
                  kind: isAgm ? 'phoenix' : 'sparrow',
                  isMissile: true,
                  groundBonusMult: isAgm ? 1.28 : 1.0,
                  trailColor: isAgm ? '#f97316' : '#38bdf8',
                  x: p.x + Math.cos(ang) * 16, y: p.y + Math.sin(ang) * 16,
                  vx: Math.cos(ang) * (isAgm ? 340 : 410), vy: Math.sin(ang) * (isAgm ? 340 : 410),
                  plane: target ? target.plane : (isAgm ? 0 : 1), hitsAllPlanes: true, target,
                  dmg: ((isAgm ? 48 : 42) + p.level * 5) * dmgMult,
                  blastR: isAgm ? 96 : 78, splashDmgRatio: isAgm ? 0.72 : 0.65,
                  ringColor: isAgm ? '#f97316' : '#38bdf8',
                  burstColor: isAgm ? '#f97316' : '#38bdf8',
                  burstColor2: isAgm ? '#fde047' : '#bae6fd',
                  r: isAgm ? 8 : 7, color: isAgm ? '#f97316' : '#38bdf8', life: 2.4
                });
              }
              AudioFX.sparrow();
            }
            t.superBoom -= dt;
            if (t.superBoom <= 0) {
              t.superBoom = 0.65;
              spawnRing(p.x, p.y, '#38bdf8', 20, 230, 1);
              spawnRing(p.x, p.y, '#f97316', 16, 210, 0);
              if (Math.random() < 0.45) {
                const quips = ['ALPHA STRIKE! FOX THREE + MAGNUM!', 'AMRAAM + AGM AWAY!', 'HORNET STING!'];
                addFloatingText(p.x, p.y - 34, quips[Math.floor(Math.random() * quips.length)], '#7dd3fc', 11);
              }
            }
            return;
          }

          if (ac.superType === 'alphaStrike') {
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.24;
              const tgts = selectNearestEnemies(state.enemies, p.x, p.y, 5, _superTargetScratch);
              for (let k = 0; k < 5; k++) {
                const target = tgts.length ? tgts[(k + Math.floor(state.time * 7)) % tgts.length] : null;
                const ang = target ? Math.atan2(target.y - p.y, target.x - p.x) : (p.heading + (k - 2) * 0.4);
                state.bullets.push({
                  kind: 'superPhoenix', isMissile: true,
                  x: p.x + Math.cos(ang + 0.4) * 24, y: p.y + Math.sin(ang + 0.4) * 24,
                  vx: Math.cos(ang) * 520, vy: Math.sin(ang) * 520,
                  plane: target ? target.plane : p.plane, hitsAllPlanes: true, target,
                  dmg: (56 + p.level * 6) * dmgMult, r: 8, color: '#38bdf8', life: 2.2
                });
              }
              AudioFX.sparrow();
            }
            t.superBoom -= dt;
            if (t.superBoom <= 0) {
              t.superBoom = 0.7;
              spawnRing(p.x, p.y, '#22d3ee', 22, 280, 2);
            }
            return;
          }

          if (ac.superType === 'madBoom') {
            for (let i = 0, n = state.enemies.length; i < n; i++) {
              const e = state.enemies[i];
              if (e.hp <= 0 || e.type === 'boss') continue;
              const dx = p.x - e.x, dy = p.y - e.y, dSq = dx * dx + dy * dy;
              if (dSq > 4225 && dSq < 129600) {
                const d = Math.sqrt(dSq);
                e.x += (dx / d) * 145 * dt;
                e.y += (dy / d) * 145 * dt;
              }
            }
            t.superBoom -= dt;
            if (t.superBoom <= 0) {
              t.superBoom = 0.34;
              spawnRing(p.x, p.y, '#38bdf8', 18, 255, 2);
              spawnRing(p.x, p.y, '#fde047', 12, 185, 0);
              for (let i = 0, n = state.enemies.length; i < n; i++) {
                const e = state.enemies[i];
                if (e.hp > 0) {
                  const dx = e.x - p.x, dy = e.y - p.y;
                  if (dx * dx + dy * dy < 67600) {
                    damageEnemy(e, (68 + p.level * 7) * dmgMult * (e.isSurface ? 1.4 : 1.0));
                  }
                }
              }
              AudioFX.explode(false);
            }
            return;
          }

          if (ac.superType === 'unstableMach') {
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.14;
              const tgts = selectNearestEnemies(state.enemies, p.x, p.y, 3, _superTargetScratch);
              for (let k = 0; k < tgts.length; k++) {
                const tgt = tgts[k];
                damageEnemy(tgt, (44 + p.level * 5) * dmgMult);
                pushTracer({ x1: p.x, y1: p.y, x2: tgt.x, y2: tgt.y, color: '#fb7185', width: 3.4, plane: p.plane, life: 0.22, maxLife: 0.22, vfxStyle: 'x29_snap' });
              }
              AudioFX.vulcan();
            }
            t.superBoom -= dt;
            if (t.superBoom <= 0) {
              t.superBoom = 0.42;
              spawnRing(p.x, p.y, '#fb7185', 16, 210, 2);
            }
            return;
          }

          if (ac.superType === 'angelOfDeath') {
            state.enemyBullets.length = 0;
            t.superBoom -= dt;
            if (t.superBoom <= 0) {
              t.superBoom = 0.28;
              for (let s = -1; s <= 1; s += 2) {
                const ang = p.heading + s * 1.95;
                for (let f = 0; f < 4; f++) {
                  pushParticle({
                    x: p.x + Math.cos(ang) * (20 + f * 16), y: p.y + Math.sin(ang) * (20 + f * 16), plane: p.plane,
                    vx: Math.cos(ang) * (150 + f * 35), vy: Math.sin(ang) * (150 + f * 35),
                    life: 0.55, maxLife: 0.55, size: 5.5, color: '#fde047'
                  });
                }
              }
              if (hasPixi()) {
                pixiVfx.spawnBurst({ kind: 'chaff', x: p.x, y: p.y, plane: p.plane, radius: 95, life: 0.42 });
              }
              const tgt = findTarget(p.x, p.y, p.plane, 'any', 0, 520);
              if (tgt) {
                pushTracer({ x1: p.x, y1: p.y, x2: tgt.x, y2: tgt.y, color: '#fbbf24', width: 4.2, plane: tgt.plane, life: 0.2, maxLife: 0.2, vfxStyle: 'howitzer_broadside' });
                spawnExplosion(tgt.x, tgt.y, tgt.plane, '#fbbf24', 18, true);
                spawnRing(tgt.x, tgt.y, '#fbbf24', 12, 130, tgt.plane);
                for (const e of state.enemies) {
                  if (e.hp > 0 && Math.hypot(e.x - tgt.x, e.y - tgt.y) < 135) {
                    damageEnemy(e, (92 + p.level * 9) * dmgMult);
                  }
                }
                AudioFX.explode(true);
              }
            }
            return;
          }

          if (ac.superType === 'empBlackout') {
            // EA-6B PROWLER: ★ TOTAL BLACKOUT — clears bullets, freezes enemy fire for 5s, chains EMP lightning across BOTH planes!
            state.enemyBullets.length = 0;
            state.empJamTimer = Math.max(state.empJamTimer || 0, 1.5);
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.34;
              spawnRing(p.x, p.y, '#a78bfa', 18, 280, p.plane);
              let hitCnt = 0;
              for (const en of state.enemies) {
                if (en.hp > 0 && hitCnt < 6 && ((en.x - p.x) * (en.x - p.x) + (en.y - p.y) * (en.y - p.y)) < 211600) {
                  hitCnt++;
                  damageEnemy(en, (48 + p.level * 7) * dmgMult, true, 'missile');
                  pushTracer({ x1: p.x, y1: p.y, x2: en.x, y2: en.y, plane: en.plane, color: '#a78bfa', width: 2.8, life: 0.18, maxLife: 0.18, vfxStyle: 'emp_tesla' });
                  spawnExplosion(en.x, en.y, en.plane, '#38bdf8', 5, false);
                }
              }
              AudioFX.sparrow();
            }
          } else if (ac.superType === 'sonicBoom') {
            // SR-71A BLACKBIRD: ★ MACH 3.5 SONIC BOOM — plasma wake + Orbital Recon Laser Strikes on up to 3 targets!
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.36;
              spawnRing(p.x, p.y, '#38bdf8', 16, 210, p.plane);
              let _srHits = 0;
              for (let si = 0; si < state.enemies.length && _srHits < 3; si++) {
                const tg = state.enemies[si];
                if (tg.hp <= 0 || ((tg.x - p.x) * (tg.x - p.x) + (tg.y - p.y) * (tg.y - p.y)) >= 270400) continue;
                _srHits++;
                damageEnemy(tg, (68 + p.level * 9) * dmgMult, false, 'missile');
                pushTracer({ x1: tg.x, y1: tg.y - 360, x2: tg.x, y2: tg.y, plane: tg.plane, color: '#e0f2fe', width: 3.4, life: 0.28, maxLife: 0.28, vfxStyle: 'orbital_strike' });
                spawnRing(tg.x, tg.y, '#38bdf8', 10, 86, tg.plane);
                spawnExplosion(tg.x, tg.y, tg.plane, '#38bdf8', 12, true);
              }
              AudioFX.phoenix();
            }
          } else if (ac.superType === 'singularity') {
            // ★ S-4 SPORT MODEL ELEMENT-115 SINGULARITY: Gravity well pulls enemies, erases bullets & fires 16-spoke cosmic tachyon storm!
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.12;
              const singR = 470;
              const spokes = 16;
              const rot = state.time * 5.2;
              for (let s = 0; s < spokes; s++) {
                const a = rot + (s / spokes) * Math.PI * 2;
                pushTracer({
                  x1: p.x + Math.cos(a) * 16, y1: p.y + Math.sin(a) * 16,
                  x2: p.x + Math.cos(a) * singR, y2: p.y + Math.sin(a) * singR,
                  plane: s % 2, color: s % 2 === 0 ? '#34d399' : '#c084fc', width: 3.6, glow: 0.78, life: 0.14, maxLife: 0.14, vfxStyle: 'singularity_spoke'
                });
              }
              if (hasPixi()) {
                pixiVfx.spawnBurst({ kind: 'singularity', x: p.x, y: p.y, plane: p.plane, color: '#a855f7', color2: '#34d399', radius: 145, life: 0.26 });
              }
              spawnRing(p.x, p.y, '#34d399', 22, singR * 0.9, p.plane);
              const sRSq = singR * singR;
              const tickDmg = (34 + p.level * 5) * dmgMult;
              for (let i = state.enemies.length - 1; i >= 0; i--) {
                const e = state.enemies[i];
                if (e.hp <= 0) continue;
                const dx = p.x - e.x, dy = p.y - e.y;
                const dSq = dx * dx + dy * dy;
                if (dSq <= sRSq) {
                  if (e.type !== 'boss' && dSq > 110 * 110) {
                    const d = Math.sqrt(dSq) || 1;
                    e.x += (dx / d) * 38; e.y += (dy / d) * 38;
                  }
                  damageEnemy(e, tickDmg, true, 'heavyMissile');
                }
              }
              for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
                const b = state.enemyBullets[i];
                const dx = b.x - p.x, dy = b.y - p.y;
                if (dx * dx + dy * dy <= 340 * 340) swapRemove(state.enemyBullets, i);
              }
              AudioFX.phoenix();
            }
            return;
          }
          if (ac.superType === 'raptorApex') {
            // ★ F-22A RAPTOR SUPERCRUISE: Blistering 6-target simultaneous stealth JATM + AIM-9X alpha barrages across BOTH planes!
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.18;
              const alive = selectNearestEnemies(state.enemies, p.x, p.y, 6, _superTargetScratch);
              for (let k = 0; k < 6; k++) {
                const target = alive.length ? alive[k % alive.length] : null;
                const ang = p.heading + (k - 2.5) * 0.24;
                state.bullets.push({
                  kind: k % 2 === 0 ? 'superPhoenix' : 'sparrow', isMissile: true,
                  speedMult: 1.45, trailColor: '#e879f9', vfxTier: 5, vfxStyle: 'tachyon_lance',
                  x: p.x + Math.cos(ang) * 16, y: p.y + Math.sin(ang) * 16,
                  vx: Math.cos(ang) * 480, vy: Math.sin(ang) * 480,
                  plane: target ? target.plane : p.plane, hitsAllPlanes: true, target,
                  dmg: (56 + p.level * 6) * dmgMult, blastR: 82, r: 7.5, color: '#e879f9', life: 2.4
                });
              }
              AudioFX.sparrow();
            }
            return;
          }
          if (ac.superType === 'vtolBlossom') {
            // ★ F-35B VTOL DEATH BLOSSOM: 360° omnidirectional AE laser storm hitting EVERY direction across BOTH planes!
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.11;
              const blossomR = 440;
              const spokes = 12;
              const baseRot = state.time * 4.6;
              for (let s = 0; s < spokes; s++) {
                const a = baseRot + (s / spokes) * Math.PI * 2;
                const col = s % 2 === 0 ? '#22d3ee' : '#e879f9';
                pushTracer({
                  x1: p.x + Math.cos(a) * 14, y1: p.y + Math.sin(a) * 14,
                  x2: p.x + Math.cos(a) * blossomR, y2: p.y + Math.sin(a) * blossomR,
                  plane: s % 2, color: col, width: 3.4, glow: 0.72, life: 0.13, maxLife: 0.13, vfxStyle: 'vtol_blossom'
                });
              }
              spawnRing(p.x, p.y, '#22d3ee', 26, blossomR * 0.92, p.plane);
              // Vaporize nearby enemy bullets & scorch ALL enemies in 360° radius on BOTH planes!
              const bRSq = blossomR * blossomR;
              const tickDmg = (26 + p.level * 4) * dmgMult;
              for (let i = state.enemies.length - 1; i >= 0; i--) {
                const e = state.enemies[i];
                if (e.hp <= 0) continue;
                const dx = e.x - p.x, dy = e.y - p.y;
                if (dx * dx + dy * dy <= bRSq) {
                  damageEnemy(e, tickDmg, true, 'missile');
                  if (Math.random() < 0.35) spawnRing(e.x, e.y, '#e879f9', 6, 36, e.plane);
                }
              }
              for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
                const b = state.enemyBullets[i];
                const dx = b.x - p.x, dy = b.y - p.y;
                if (dx * dx + dy * dy <= 280 * 280) swapRemove(state.enemyBullets, i);
              }
              AudioFX.sparrow();
            }
            return;
          }
          if (ac.superType === 'carpetBomb') {
            // A-6E INTRUDER: IRON HAND CARPET BOMB & AGM-65 MAVERICK SATURATION RUN!
            t.superPhoenix -= dt;
            if (t.superPhoenix <= 0) {
              t.superPhoenix = 0.24;
              // Drop twin staggered heavy Mk-82 carpet bomb blasts behind/under the Intruder!
              const perp = p.heading + Math.PI / 2;
              for (const side of [-1, 1]) {
                const bx = p.x - Math.cos(p.heading) * 26 + Math.cos(perp) * (side * (24 + Math.random() * 24));
                const by = p.y - Math.sin(p.heading) * 26 + Math.sin(perp) * (side * (24 + Math.random() * 24));
                spawnExplosion(bx, by, 0, '#f97316', 14, true);
                spawnRing(bx, by, '#fb923c', 12, 138, 0);
                for (const e of state.enemies) {
                  if (e.hp > 0 && Math.hypot(e.x - bx, e.y - by) < 142) {
                    const groundMult = (e.plane === 0 || e.isSurface) ? 1.35 : 0.8;
                    damageEnemy(e, (52 + p.level * 6) * dmgMult * groundMult, true);
                  }
                }
              }
              // Plus fire an AGM-65 Maverick at the nearest surface/boss target!
              const surfTgt = findTarget(p.x, p.y, 0, 'same') || findTarget(p.x, p.y, 1, 'any');
              if (surfTgt) {
                state.bullets.push({
                  kind: 'phoenix',
                  x: p.x, y: p.y,
                  vx: Math.cos(p.heading) * 320, vy: Math.sin(p.heading) * 320,
                  plane: surfTgt.plane, hitsAllPlanes: true, target: surfTgt,
                  dmg: (62 + p.level * 6) * dmgMult, r: 9, blastR: 96, life: 2.4
                });
              }
              AudioFX.explode(true);
            }
            t.superBoom -= dt;
            if (t.superBoom <= 0) {
              t.superBoom = 0.72;
              if (Math.random() < 0.5) {
                const quips = ['BOMBS AWAY!', 'SHACK! DIRECT HIT!', 'IRON HAND RUN!'];
                addFloatingText(p.x, p.y - 34, quips[Math.floor(Math.random() * quips.length)], '#fdba74', 11);
              }
            }
            return;
          }

          // F-14A TOMCAT: ★ INVERTED MODE (4G Negative Dive — Angels 20 Air-to-Air ONLY!)
          t.superPhoenix -= dt;
          if (t.superPhoenix <= 0) {
            t.superPhoenix = 0.13;
            const airEnemies = state.enemies.filter((en) => en.hp > 0 && en.plane === 1);
            if (airEnemies.length > 0) {
              for (let side = -1; side <= 1; side += 2) {
                const target = airEnemies[Math.floor(Math.random() * airEnemies.length)];
                const perp = p.heading + (Math.PI / 2) * side;
                state.bullets.push({
                  kind: 'superPhoenix', isMissile: true, airOnly: true,
                  x: p.x + Math.cos(perp) * 18, y: p.y + Math.sin(perp) * 18,
                  vx: Math.cos(p.heading) * 340 + Math.cos(perp) * 120,
                  vy: Math.sin(p.heading) * 340 + Math.sin(perp) * 120,
                  plane: 1, hitsAllPlanes: false, target,
                  dmg: (54 + p.level * 6) * dmgMult, r: 9, life: 2.4
                });
              }
              AudioFX.phoenix();
            }
          }
          t.superBoom -= dt;
          if (t.superBoom <= 0) {
            t.superBoom = 0.52;
            spawnRing(p.x, p.y, '#fde047', 22, 245, 1);
            spawnRing(p.x, p.y, '#38bdf8', 14, 185, 1);
            let stuntedAny = false;
            for (const e of state.enemies) {
              if (e.plane !== 1) continue;
              if (Math.hypot(e.x - p.x, e.y - p.y) < 255) {
                damageEnemy(e, (40 + p.level * 4) * dmgMult);
                stuntedAny = true;
              }
            }
            if (stuntedAny && Math.random() < 0.45) {
              const quips = ['📸 POLAROID! +150', 'KEEPING UP FOREIGN RELATIONS!', 'INVERTED STUNT!', '4G NEGATIVE!'];
              state.score += 150;
              addFloatingText(p.x, p.y - 36, quips[Math.floor(Math.random() * quips.length)], '#fef08a', 11);
            }
          }
          return;
        }

        const { gunR: baseGunR, outerR } = getCombatRadii();
        const gunR = baseGunR * _tb.gunRangeMult;
        const missileMaxR = Math.max(outerR * 1.45, 560) * _tb.missileRangeMult;

        const _acPass = getSelectedAircraftCfg();
        if (_acPass.hasSonobuoyMines && !p.superActive) {
          p._mineTimer = (p._mineTimer || 0) - dt;
          if (p._mineTimer <= 0) {
            p._mineTimer = 1.65;
            if (!state.sonobuoys) state.sonobuoys = [];
            if (state.sonobuoys.length < 7) {
              state.sonobuoys.push({ x: p.x - Math.cos(p.heading) * 26, y: p.y - Math.sin(p.heading) * 26, life: 9.0, r: 95 });
            }
          }
          if (state.sonobuoys && state.sonobuoys.length) {
            for (let mi = state.sonobuoys.length - 1; mi >= 0; mi--) {
              const m = state.sonobuoys[mi];
              m.life -= dt;
              let det = false;
              for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
                const e = state.enemies[ei];
                if (e.hp > 0) {
                  const sdx = e.x - m.x, sdy = e.y - m.y;
                  if (sdx * sdx + sdy * sdy < 7744) { det = true; break; }
                }
              }
              if (det) {
                spawnRing(m.x, m.y, '#38bdf8', 10, 125, 0);
                for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
                  const e = state.enemies[ei];
                  if (e.hp > 0) {
                    const sdx = e.x - m.x, sdy = e.y - m.y;
                    if (sdx * sdx + sdy * sdy < 16384) {
                      damageEnemy(e, (52 + p.level * 5) * dmgMult * (e.isSurface ? 1.45 : 1.0));
                    }
                  }
                }
                AudioFX.explode(false);
                swapRemove(state.sonobuoys, mi);
              } else if (m.life <= 0) {
                swapRemove(state.sonobuoys, mi);
              }
            }
          }
        }
        const _aimW = manualAim.getState();
        let _vpBounds = null;
        let _manualRes = null;
        if (_aimW.active && !p.superActive) {
          _vpBounds = getViewportWorldBounds(state.camX, state.camY, W, H, 14);
          const _mOrigX = p.x + Math.cos(p.heading) * 10 + Math.cos(_aimW.angle) * 10;
          const _mOrigY = p.y + Math.sin(p.heading) * 10 + Math.sin(_aimW.angle) * 10;
          _manualRes = resolveManualGunTargets({
            originX: _mOrigX,
            originY: _mOrigY,
            aimWorldX: _aimW.worldX,
            aimWorldY: _aimW.worldY,
            aimAngle: _aimW.angle,
            bounds: _vpBounds,
            enemies: state.enemies,
            discoveries: state.discoveries,
            playerPlane: p.plane,
            gunRangeMult: _tb.gunRangeMult,
            directionalOnly: _aimW.aimStyle === 'directional'
          });
          _aimW.lockedTarget = _manualRes.lockedTarget;
          _aimW.altMismatchTarget = _manualRes.altMismatchTarget;
        }

        if (_acPass.hasBroadsideGuns && !p.superActive) {
          p._broadTimer = (p._broadTimer || 0) - dt;
          if (p._broadTimer <= 0) {
            let bTgt = null;
            let isDryBroadside = false;
            if (_aimW.active) {
              bTgt = _aimW.lockedTarget || _aimW.altMismatchTarget || null;
              if (!bTgt && _aimW.firing) {
                bTgt = { x: _aimW.worldX, y: _aimW.worldY, plane: p.plane };
                isDryBroadside = true;
              }
            } else {
              bTgt = findTarget(p.x, p.y, p.plane, 'any', 0, 390);
            }
            if (bTgt) {
              p._broadTimer = 0.62;
              const portX = p.x - Math.sin(p.heading) * 18;
              const portY = p.y + Math.cos(p.heading) * 18;
              const bPlane = bTgt.plane ?? p.plane;
              pushTracer({
                x1: portX, y1: portY, x2: bTgt.x, y2: bTgt.y,
                color: '#fbbf24', width: 3.6, glow: 0.55,
                plane: bPlane, life: 0.22, maxLife: 0.22,
                vfxStyle: 'howitzer_broadside'
              });
              if (!isDryBroadside) {
                spawnRing(bTgt.x, bTgt.y, '#f59e0b', 6, 72, bPlane);
                for (const e of state.enemies) {
                  if (e.hp <= 0) continue;
                  if (_aimW.active && _vpBounds && (e.x < _vpBounds.minX - (e.r || 18) || e.x > _vpBounds.maxX + (e.r || 18) || e.y < _vpBounds.minY - (e.r || 18) || e.y > _vpBounds.maxY + (e.r || 18))) continue;
                  if (Math.hypot(e.x - bTgt.x, e.y - bTgt.y) < 76) {
                    damageEnemy(e, (46 + p.level * 4.5) * dmgMult);
                  }
                }
                AudioFX.explode(false);
              } else {
                AudioFX.vulcan();
              }
            }
          }
        }

        // 1. PRIMARY GUNS ZONE (Auto-Guns use stock gunR; Manual Control unlocks full visible screen!)
        t.vulcan -= dt;
        if (t.vulcan <= 0) {
          let samePlane = _gunScratch;
          const isManualFire = Boolean(_aimW.active && _manualRes);

          if (isManualFire) {
            samePlane = _manualRes.targets;
          } else {
            _gunScratch.length = 0;
            const _enList = state.enemies;
            for (let i = 0, n = _enList.length; i < n; i++) {
              const e = _enList[i];
              if (e.hp <= 0 || e.plane !== p.plane) continue;
              const dx = e.x - p.x, dy = e.y - p.y;
              const lim = gunR + e.r;
              const dSq = dx * dx + dy * dy;
              if (dSq <= lim * lim) { e._tmpDistSq = dSq; _gunScratch.push(e); }
            }
            if (state.discoveries && state.discoveries.length) {
              for (let i = 0; i < state.discoveries.length; i++) {
                const d = state.discoveries[i];
                if (d.kind !== 'trawler' || d.hp <= 0) continue;
                const dx = d.x - p.x, dy = d.y - p.y;
                const lim = gunR + (d.r || 42) + 24;
                const dSq = dx * dx + dy * dy;
                if (dSq <= lim * lim) { d._tmpDistSq = dSq; _gunScratch.push(d); }
              }
            }
            if (_gunScratch.length > 1) _gunScratch.sort((a, b) => a._tmpDistSq - b._tmpDistSq);
            samePlane = _gunScratch;
          }

          const shouldFireTargets = samePlane.length > 0 && (!isManualFire || _aimW.firing || _aimW.autoFireOnLock);
          const shouldDryFire = isManualFire && samePlane.length === 0 && _aimW.firing;

          if (shouldFireTargets || shouldDryFire) {
            // Meek stock 0.33s rhythm -> accelerates dramatically with rank, 6,000 RPM Drive & TF30 Overclock!
            const rawCd = Math.max(0.068, 0.33 * Math.pow(0.89, w.vulcan - 1));
            t.vulcan = Math.max(0.052, rawCd / (_tb.gunRofMult * frenzyRofMult));
            const shots = Math.min(7, 1 + Math.floor((w.vulcan - 1) / 2) + _tb.extraGunBeams);
            const frenzyRatio = Math.min(1, (p.gunFrenzyStacks || 0) / 12);
            const gunVfxTier = Math.min(5, Math.floor((w.vulcan - 1) / 2) + _tb.gunTierCount);
            const _acIdGun = _acPass.id || 'f14';

            if (shouldDryFire) {
              // Empty-sky manual fire: emit live full-screen tracers without triggering on-hit splash/chain procs
              const col = frenzyRatio >= 0.5 ? '#fbbf24'
                : (gunVfxTier <= 0 ? '#cbd5e1' : (gunVfxTier <= 2 ? (p.plane === 0 ? '#fde047' : '#7dd3fc') : '#38bdf8'));
              const trWidth = 1.35 + Math.min(2.4, gunVfxTier * 0.36 + frenzyRatio * 0.9);
              const trGlow = 0.18 + Math.min(0.42, gunVfxTier * 0.065 + frenzyRatio * 0.16);
              const _gunStyle = frenzyRatio >= 0.45 ? 'vulcan_overclock'
                : (_acIdGun === 'ea6b' ? 'emp_tesla'
                : (_acIdGun === 'sr71' ? 'sr71_rail'
                : (_acIdGun === 's4' ? 'grav_beam'
                : (_acIdGun === 'ac130' ? 'howitzer_broadside'
                : (_acIdGun === 'x29' ? 'x29_snap'
                : (_acIdGun === 'e2c' ? 'awacs_link'
                : (_tb.hasSapheiSplash || _acIdGun === 'a6' ? 'saphei_flak' : 'vulcan_rotary')))))));

              const dryCount = Math.min(3, shots);
              const baseEnd = (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad')
                ? rayToViewportEdge(_manualRes.startX, _manualRes.startY, _manualRes.ux, _manualRes.uy, _vpBounds)
                : { x: _aimW.worldX, y: _aimW.worldY, dist: Math.hypot(_aimW.worldX - _manualRes.startX, _aimW.worldY - _manualRes.startY) };
              const baseAng = Math.atan2(baseEnd.y - _manualRes.startY, baseEnd.x - _manualRes.startX);
              const baseDist = Math.max(60, baseEnd.dist);

              for (let i = 0; i < dryCount; i++) {
                const fan = dryCount === 1 ? 0 : ((i / (dryCount - 1)) - 0.5) * 0.065;
                const a = baseAng + fan + (Math.random() - 0.5) * 0.015;
                pushTracer({
                  x1: _manualRes.startX,
                  y1: _manualRes.startY,
                  x2: _manualRes.startX + Math.cos(a) * baseDist,
                  y2: _manualRes.startY + Math.sin(a) * baseDist,
                  plane: p.plane,
                  color: col,
                  width: trWidth,
                  glow: trGlow,
                  life: 0.095,
                  maxLife: 0.095,
                  vfxStyle: _gunStyle
                });
              }
              manualAim.notifyFired();
              AudioFX.vulcan();
            } else {
              p.gunBurstCount = (p.gunBurstCount || 0) + 1;
              const isTcsCrit = _tb.hasTcsCrit && (p.gunBurstCount % 4 === 0);
              const baseShotDmg = (9.5 + w.vulcan * 3.3) * gunDmgMult * (isTcsCrit ? 2.2 : 1.0);
              const _isAnvil = !!(p.capstones && p.capstones.guns === 'devils_anvil');
              // Visual progression: meek pale steel -> crisp sky/amber -> blazing gold -> white-hot plasma overdrive!
              const col = (isTcsCrit || _isAnvil) ? '#fde047'
                : (frenzyRatio >= 0.5 ? '#fbbf24'
                : (gunVfxTier <= 0 ? '#cbd5e1' : (gunVfxTier <= 2 ? (p.plane === 0 ? '#fde047' : '#7dd3fc') : '#38bdf8')));
              const trWidth = isTcsCrit ? 3.8 : ((_isAnvil ? 2.5 : 1.35) + Math.min(2.4, gunVfxTier * 0.36 + frenzyRatio * 0.9));
              const trGlow = isTcsCrit ? 0.62 : ((_isAnvil ? 0.45 : 0.18) + Math.min(0.42, gunVfxTier * 0.065 + frenzyRatio * 0.16));

              const muzX = isManualFire ? _manualRes.startX : (p.x + Math.cos(p.heading) * 18);
              const muzY = isManualFire ? _manualRes.startY : (p.y + Math.sin(p.heading) * 18);

              if (frenzyRatio >= 0.5 || isTcsCrit) {
                spawnRing(muzX, muzY, isTcsCrit ? '#fde047' : '#38bdf8', 3, 18 + frenzyRatio * 12, p.plane);
              }

              let landedAny = false;
              for (let i = 0; i < shots; i++) {
                const tgt = samePlane[i % samePlane.length];
                if (!tgt || tgt.hp <= 0) continue;
                landedAny = true;
                const jx = (Math.random() - 0.5) * 10;
                const jy = (Math.random() - 0.5) * 10;
                const startX = muzX;
                const startY = muzY;
                let endX = tgt.x + jx;
                let endY = tgt.y + jy;

                const shotDmg = baseShotDmg * (_tb.hasSapheiSplash && tgt.type === 'boss' ? 1.35 : 1.0);
                const preHp = tgt.hp;
                const isGlintHit = evaluateWeakspotGlintShot(weakspotGlint, {
                  target: tgt,
                  isManualFire,
                  aimStyle: _aimW ? _aimW.aimStyle : 'directional',
                  aimWorldX: _aimW ? _aimW.worldX : 0,
                  aimWorldY: _aimW ? _aimW.worldY : 0,
                  playerX: p.x,
                  playerY: p.y,
                  playerHeading: p.heading
                });
                const glintPop = isGlintHit
                  ? triggerWeakspotGlintPop(weakspotGlint, state.enemies, {
                      baseCritDmg: Math.max(220, baseShotDmg * 14),
                      camX: state.camX,
                      viewW: W
                    })
                  : null;
                const totalShotDmg = glintPop ? (shotDmg + glintPop.originDmg) : shotDmg;
                if (tgt.isMultiPartBear && tgt.bearSys && !tgt.bearSys.enraged) {
                  let aimedTurret = null;
                  if (isManualFire) {
                    if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                      // Directional cone: lock closest living turret to player
                      aimedTurret = findClosestLivingBearTurret(tgt, p.x, p.y, Infinity);
                    } else {
                      // Mouse / Cracked Drone pipper: hit turret under pipper, or ricochet if aiming at armored hull
                      aimedTurret = findClosestLivingBearTurret(tgt, _aimW.worldX, _aimW.worldY, 44);
                    }
                  } else {
                    // Auto-guns: target closest living turret
                    aimedTurret = findClosestLivingBearTurret(tgt, p.x, p.y, gunR + 60);
                  }
                  if (aimedTurret) {
                    endX = aimedTurret.wx + jx * 0.45;
                    endY = aimedTurret.wy + jy * 0.45;
                    applyDamageToBearAt(tgt, totalShotDmg, endX, endY, 22, 'gun', aimedTurret);
                  } else {
                    const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                    const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                    endX = rx; endY = ry;
                    applyDamageToBearAt(tgt, totalShotDmg, rx, ry, 10, 'gun', null);
                  }
                } else if (tgt.isMultiPartSokol && tgt.sokolSys && !tgt.sokolSys.enraged) {
                  let aimedTurret = null;
                  if (isManualFire) {
                    if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                      aimedTurret = findNearestAliveSokolTurret(tgt, p.x, p.y, Infinity);
                    } else {
                      aimedTurret = findNearestAliveSokolTurret(tgt, _aimW.worldX, _aimW.worldY, 44);
                    }
                  } else {
                    aimedTurret = findNearestAliveSokolTurret(tgt, p.x, p.y, gunR + 70);
                  }
                  if (aimedTurret) {
                    endX = aimedTurret.wx + jx * 0.45;
                    endY = aimedTurret.wy + jy * 0.45;
                    applyDamageToSokolAt(tgt, totalShotDmg, endX, endY, 22, 'gun', aimedTurret);
                  } else {
                    const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                    const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                    endX = rx; endY = ry;
                    applyDamageToSokolAt(tgt, totalShotDmg, rx, ry, 10, 'gun', null);
                  }
                } else if (tgt.isMultiPartVlastitel && tgt.vlastitelSys && !tgt.vlastitelSys.enraged) {
                  let aimedSub = null;
                  if (isManualFire) {
                    if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                      aimedSub = findNearestAliveVlastitelSubsystem(tgt, p.x, p.y, Infinity);
                    } else {
                      aimedSub = findNearestAliveVlastitelSubsystem(tgt, _aimW.worldX, _aimW.worldY, 52);
                    }
                  } else {
                    aimedSub = findNearestAliveVlastitelSubsystem(tgt, p.x, p.y, gunR + 90);
                  }
                  if (aimedSub) {
                    endX = aimedSub.wx + jx * 0.45;
                    endY = aimedSub.wy + jy * 0.45;
                    applyDamageToVlastitelAt(tgt, totalShotDmg, endX, endY, 24, 'gun', aimedSub);
                  } else {
                    const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                    const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                    endX = rx; endY = ry;
                    applyDamageToVlastitelAt(tgt, totalShotDmg, rx, ry, 12, 'gun', null);
                  }
                } else if (tgt.isMultiPartZubr && tgt.zubrSys && !tgt.zubrSys.enraged) {
                  let aimedSub = null;
                  if (isManualFire) {
                    if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                      aimedSub = findNearestAliveZubrSubsystem(tgt, p.x, p.y, Infinity);
                    } else {
                      aimedSub = findNearestAliveZubrSubsystem(tgt, _aimW.worldX, _aimW.worldY, 56);
                    }
                  } else {
                    aimedSub = findNearestAliveZubrSubsystem(tgt, p.x, p.y, gunR + 95);
                  }
                  if (aimedSub) {
                    endX = aimedSub.wx + jx * 0.45;
                    endY = aimedSub.wy + jy * 0.45;
                    applyDamageToZubrAt(tgt, totalShotDmg, endX, endY, 26, 'gun', aimedSub);
                  } else {
                    const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                    const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                    endX = rx; endY = ry;
                    applyDamageToZubrAt(tgt, totalShotDmg, rx, ry, 12, 'gun', null);
                  }
                } else if (tgt.isMultiPartEkranoplan && tgt.ekSys && !tgt.ekSys.enraged) {
                  let aimedSub = null;
                  if (isManualFire) {
                    if (_aimW.aimStyle === 'directional' || _aimW.source === 'gamepad' || _aimW.source === 'touchpad') {
                      aimedSub = findNearestAliveEkranoplanSubsystem(tgt, p.x, p.y, Infinity);
                    } else {
                      aimedSub = findNearestAliveEkranoplanSubsystem(tgt, _aimW.worldX, _aimW.worldY, 64);
                    }
                  } else {
                    aimedSub = findNearestAliveEkranoplanSubsystem(tgt, p.x, p.y, gunR + 115);
                  }
                  if (aimedSub) {
                    endX = aimedSub.wx + jx * 0.45;
                    endY = aimedSub.wy + jy * 0.45;
                    applyDamageToEkranoplanAt(tgt, totalShotDmg, endX, endY, 28, 'gun', aimedSub);
                  } else {
                    const rx = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldX : endX;
                    const ry = isManualFire && _aimW.aimStyle === 'pipper' ? _aimW.worldY : endY;
                    endX = rx; endY = ry;
                    applyDamageToEkranoplanAt(tgt, totalShotDmg, rx, ry, 14, 'gun', null);
                  }
                } else {
                  let hitMine = null;
                  let hitMineKind = null;
                  const aimX = (isManualFire && _aimW && _aimW.aimStyle === 'pipper') ? _aimW.worldX : endX;
                  const aimY = (isManualFire && _aimW && _aimW.aimStyle === 'pipper') ? _aimW.worldY : endY;
                  if (tgt.isMultiPartVlastitel && tgt.vlastitelSys && tgt.vlastitelSys.gasMines && tgt.vlastitelSys.gasMines.length > 0) {
                    for (let mi = 0; mi < tgt.vlastitelSys.gasMines.length; mi++) {
                      const gm = tgt.vlastitelSys.gasMines[mi];
                      if (Math.hypot(gm.x - aimX, gm.y - aimY) <= gm.r + 36) { hitMine = gm; hitMineKind = 'vlastitel'; break; }
                    }
                  } else if (tgt.isMultiPartZubr && tgt.zubrSys && tgt.zubrSys.seaMines && tgt.zubrSys.seaMines.length > 0) {
                    for (let mi = 0; mi < tgt.zubrSys.seaMines.length; mi++) {
                      const sm = tgt.zubrSys.seaMines[mi];
                      if (Math.hypot(sm.x - aimX, sm.y - aimY) <= sm.r + 36) { hitMine = sm; hitMineKind = 'zubr'; break; }
                    }
                  } else if (tgt.isMultiPartEkranoplan && tgt.ekSys && tgt.ekSys.cryoMines && tgt.ekSys.cryoMines.length > 0) {
                    for (let mi = 0; mi < tgt.ekSys.cryoMines.length; mi++) {
                      const cm = tgt.ekSys.cryoMines[mi];
                      if (Math.hypot(cm.x - aimX, cm.y - aimY) <= cm.r + 38) { hitMine = cm; hitMineKind = 'ekranoplan'; break; }
                    }
                  }
                  if (hitMine && hitMineKind === 'vlastitel') {
                    endX = hitMine.x;
                    endY = hitMine.y;
                    triggerVlastitelGasMineHit(tgt, hitMine, totalShotDmg);
                  } else if (hitMine && hitMineKind === 'zubr') {
                    endX = hitMine.x;
                    endY = hitMine.y;
                    triggerZubrSeaMineHit(tgt, hitMine, totalShotDmg);
                  } else if (hitMine && hitMineKind === 'ekranoplan') {
                    endX = hitMine.x;
                    endY = hitMine.y;
                    triggerEkranoplanCryoMineHit(tgt, hitMine, totalShotDmg);
                  } else {
                    damageEnemy(tgt, totalShotDmg);
                  }
                }
                if (glintPop) {
                  AudioFX.glintDetonate(0, glintPop.pan);
                  state.screenShake = Math.max(state.screenShake, 11);
                  spawnRing(glintPop.originX, glintPop.originY, '#fef08a', 10, 125, glintPop.plane);
                  addFloatingText(glintPop.originX, glintPop.originY - 26, '★ GLINT CRIT! ★', '#fef08a', 13);
                  for (let gp = 0; gp < 14; gp++) {
                    const ga = (Math.PI * 2 * gp) / 14 + Math.random() * 0.25;
                    const gs = 140 + Math.random() * 210;
                    pushParticle({
                      x: glintPop.originX, y: glintPop.originY, plane: glintPop.plane,
                      vx: Math.cos(ga) * gs, vy: Math.sin(ga) * gs,
                      life: 0.34, maxLife: 0.34, size: 4.2,
                      color: gp % 2 === 0 ? '#fef08a' : '#38bdf8'
                    });
                  }
                  if (hasPixi()) {
                    pixiVfx.spawnBurst({ kind: 'flash', x: glintPop.originX, y: glintPop.originY, plane: glintPop.plane, color: '#fef08a', radius: 95, life: 0.30 });
                  }
                }
                if (preHp > 0 && tgt.hp <= 0 && _tb.hasGunOverclock) {
                  p.gunFrenzyStacks = Math.min(12, (p.gunFrenzyStacks || 0) + 1);
                  p.gunFrenzyTimer = 5.5;
                  if (_tb.fuelPerGunKill > 0) p.fuel = Math.min(p.maxFuel, p.fuel + _tb.fuelPerGunKill);
                  if (p.gunFrenzyStacks % 4 === 0) {
                    addFloatingText(p.x, p.y - 28, _tb.fuelPerGunKill > 0 ? `STINGER ×${p.gunFrenzyStacks} +FUEL!` : `OVERCLOCK ×${p.gunFrenzyStacks}!`, _tb.fuelPerGunKill > 0 ? '#34d399' : '#fbbf24', 10);
                  }
                }
                if (isTcsCrit && i === 0) {
                  spawnRing(tgt.x, tgt.y, '#fde047', 6, 36, p.plane);
                  addFloatingText(tgt.x, tgt.y - 18, 'TCS CRIT!', '#fde047', 10);
                  if (hasPixi()) {
                    pixiVfx.spawnBurst({ kind: 'flash', x: tgt.x, y: tgt.y, plane: p.plane, color: '#fde047', radius: 48, life: 0.24 });
                  }
                }
                // F/A-18C AN/AAS-38 NITE Hawk FLIR Cross-Plane Laser Strike (every 3rd burst!)
                if (_tb.hasFlirCrossPlane && i === 0 && (p.gunBurstCount % 3 === 0)) {
                  let flirTgt = null;
                  if (isManualFire && _vpBounds) {
                    if (_aimW.altMismatchTarget && _aimW.altMismatchTarget.hp > 0) {
                      flirTgt = _aimW.altMismatchTarget;
                    } else {
                      let bestSq = Infinity;
                      for (let fi = 0; fi < state.enemies.length; fi++) {
                        const fe = state.enemies[fi];
                        if (fe.hp <= 0 || fe.plane === p.plane) continue;
                        const fer = fe.r || 18;
                        if (fe.x < _vpBounds.minX - fer || fe.x > _vpBounds.maxX + fer || fe.y < _vpBounds.minY - fer || fe.y > _vpBounds.maxY + fer) continue;
                        const fdx = fe.x - _aimW.worldX, fdy = fe.y - _aimW.worldY;
                        const fSq = fdx * fdx + fdy * fdy;
                        if (fSq < bestSq) { bestSq = fSq; flirTgt = fe; }
                      }
                    }
                  } else {
                    flirTgt = findTarget(p.x, p.y, p.plane, 'other', 0, gunR * 1.35);
                  }
                  if (flirTgt) {
                    damageEnemy(flirTgt, shotDmg * 1.45, true);
                    pushTracer({ x1: startX, y1: startY, x2: flirTgt.x, y2: flirTgt.y, plane: flirTgt.plane, color: '#4ade80', width: 2.8, glow: 0.55, life: 0.14, maxLife: 0.14, vfxStyle: 'flir_laser' });
                    spawnRing(flirTgt.x, flirTgt.y, '#4ade80', 5, 30, flirTgt.plane);
                    addFloatingText(flirTgt.x, flirTgt.y - 18, 'FLIR LOCK!', '#4ade80', 9);
                  }
                }
                // Devil's Anvil Guns Grail: ignite hit targets for molten-gold burn DPS!
                const _cmGunHit = p.cardMods || null;
                if (_cmGunHit && _cmGunHit.gunBurnDps > 0 && tgt.hp > 0) {
                  tgt.burnTimer = Math.max(tgt.burnTimer || 0, 3.0);
                  tgt.burnDps = Math.max(tgt.burnDps || 0, _cmGunHit.gunBurnDps);
                }
                // PGU-28/B SAPHEI (Tree or In-Flight Card) / Mk-20 Rockeye / Devil's Anvil 20mm Explosive Shrapnel Splash
                const _cardSplashR = (_cmGunHit && _cmGunHit.gunSplashR) || 0;
                if (_tb.hasSapheiSplash || _cardSplashR > 0) {
                  const spRad = Math.max(_tb.hasSapheiSplash ? (_tb.splashRadius || 46) : 0, _cardSplashR);
                  const spRatio = Math.max(_tb.hasSapheiSplash ? 0.45 : 0, (_cmGunHit && _cmGunHit.gunSplashRatio) || 0.30);
                  const spCol = (p.capstones && p.capstones.guns === 'devils_anvil') ? '#fde047' : (_tb.groundBonusMult > 1 ? '#2dd4bf' : '#fb923c');
                  spawnRing(endX, endY, spCol, 5, spRad, p.plane);
                  if (hasPixi()) {
                    pixiVfx.spawnBurst({ kind: 'flak', x: endX, y: endY, plane: p.plane, color: spCol, color2: '#fde047', radius: spRad * 0.9, life: 0.24 });
                  }
                  const spRadSq = spRad * spRad;
                  for (const other of state.enemies) {
                    if (other !== tgt && other.hp > 0 && (other.plane === p.plane || _tb.groundBonusMult > 1)) {
                      const odx = other.x - endX, ody = other.y - endY;
                      if (odx * odx + ody * ody <= spRadSq) {
                        const gMult = (other.plane === 0 || other.isSurface) ? (_tb.groundBonusMult || 1) : 1;
                        damageEnemy(other, shotDmg * spRatio * gMult, true);
                      }
                    }
                  }
                }
                // AN/AVG-12 Lead HUD or F/A-18C JHMCS Off-Boresight Multi-Chain Sweep
                if (_tb.hasHudChain) {
                  const maxChains = _tb.chainCount || 1;
                  const hitSet = new Set([tgt]);
                  let srcObj = tgt;
                  for (let ch = 0; ch < maxChains; ch++) {
                    let bestChain = null, bestD = 175;
                    for (const other of state.enemies) {
                      if (!hitSet.has(other) && other.hp > 0 && other.plane === p.plane) {
                        const cd = Math.hypot(other.x - srcObj.x, other.y - srcObj.y);
                        if (cd < bestD) { bestD = cd; bestChain = other; }
                      }
                    }
                    if (!bestChain) break;
                    hitSet.add(bestChain);
                    damageEnemy(bestChain, shotDmg * 0.65, true);
                    pushTracer({ x1: srcObj.x, y1: srcObj.y, x2: bestChain.x, y2: bestChain.y, plane: p.plane, color: maxChains > 1 ? '#34d399' : '#22d3ee', width: 2.3, glow: 0.55, life: 0.12, maxLife: 0.12, vfxStyle: 'chain_lightning' });
                    spawnRing(bestChain.x, bestChain.y, maxChains > 1 ? '#34d399' : '#22d3ee', 4, 22, p.plane);
                    srcObj = bestChain;
                  }
                }

                const _gunStyle = isTcsCrit ? 'tcs_optical_crit'
                  : (frenzyRatio >= 0.45 ? 'vulcan_overclock'
                  : (_acIdGun === 'ea6b' ? 'emp_tesla'
                  : (_acIdGun === 'sr71' ? 'sr71_rail'
                  : (_acIdGun === 's4' ? 'grav_beam'
                  : (_acIdGun === 'ac130' ? 'howitzer_broadside'
                  : (_acIdGun === 'x29' ? 'x29_snap'
                  : (_acIdGun === 'e2c' ? 'awacs_link'
                  : (_tb.hasSapheiSplash || _acIdGun === 'a6' ? 'saphei_flak' : 'vulcan_rotary'))))))));
                pushTracer({
                  x1: startX, y1: startY, x2: endX, y2: endY,
                  plane: p.plane, color: col, width: trWidth, glow: trGlow,
                  life: isTcsCrit ? 0.13 : 0.095, maxLife: isTcsCrit ? 0.13 : 0.095,
                  vfxStyle: _gunStyle
                });
                const sparkCount = gunVfxTier <= 0 ? 2 : (isTcsCrit ? 7 : Math.min(6, 2 + Math.floor(gunVfxTier / 2)));
                for (let sp = 0; sp < sparkCount; sp++) {
                  const sa = Math.random() * Math.PI * 2;
                  pushParticle({
                    kind: 'spark',
                    x: endX, y: endY, plane: p.plane,
                    vx: Math.cos(sa) * (95 + Math.random() * 135),
                    vy: Math.sin(sa) * (95 + Math.random() * 135),
                    life: 0.16, maxLife: 0.16, size: isTcsCrit ? 3.2 : (1.8 + gunVfxTier * 0.24),
                    color: isTcsCrit ? '#fde047' : (gunVfxTier <= 0 ? '#fbbf24' : '#fef9c3')
                  });
                }
              }
              if (isManualFire) {
                manualAim.notifyFired();
                if (landedAny) manualAim.notifyHit(isTcsCrit);
                if (isTcsCrit && gpFrame.connected) gamepadManager.rumble(0.28, 60);
              }
              AudioFX.vulcan();
            }
          }
        }

        if ((p._rioRippleCd || 0) > 0) p._rioRippleCd = Math.max(0, p._rioRippleCd - dt);

        const _munitionPolicy = getAirframeMunitionPlanePolicy(_acPass.id);
        const _airOnlyMunitions = _munitionPolicy.airOnly;

        // 2. PASSIVE SECONDARY SLOT 1 — FRAGMENTATION HEAT-SEEKER (low frequency, crisp AoE pocket-clear)
        const _cmMun = p.cardMods || null;
        const _munExtraVolley = (_cmMun && _cmMun.munitionBonusVolley) || 0;
        const _munBlastMult = 1 + ((_cmMun && _cmMun.munitionBlastBonus) || 0);
        const _munCdMult = Math.max(0.45, 1 - ((_cmMun && _cmMun.munitionCdReduction) || 0));
        if (w.sidewinder > 0) {
          t.sidewinder -= dt;
          if (t.sidewinder <= 0) {
            const swPlane = _airOnlyMunitions ? 1 : p.plane;
            const firstTgt = findTarget(p.x, p.y, swPlane, 'same', baseGunR * 0.85, missileMaxR);
            if (firstTgt) {
              const salvo = computeSecondarySalvoPlan({
                slot: 'sidewinder',
                level: w.sidewinder,
                treeBonuses: _tb,
                mslDmgMult,
                aircraftId: _acPass.id
              });
              const swCount = salvo.count + _munExtraVolley;
              const swBlastR = Math.round(salvo.blastR * _munBlastMult);
              t.sidewinder = salvo.cooldownSec * _munCdMult;
              const mslTrailCol = _tb.hasSixShooter ? '#fde047' : '#fb923c';
              const _swStyle = _acPass.id === 's4' ? 'foo_orb' : (_acPass.id === 'a6' ? 'zuni_rocket' : 'sidewinder');
              for (let i = 0; i < swCount; i++) {
                const target = i === 0 ? firstTgt : findTarget(p.x, p.y, swPlane, 'same', baseGunR * 0.85, missileMaxR);
                if (!target) break;
                if (_tb.extraTwsSalvo > 0) spawnRing(target.x, target.y, '#4ade80', 18, 6, target.plane);
                const side = i % 2 === 0 ? -1 : 1;
                const perp = p.heading + (Math.PI / 2) * side;
                state.bullets.push({
                  kind: 'sidewinder', isMissile: true, airOnly: _airOnlyMunitions, groundBonusMult: salvo.groundBonusMult, speedMult: _tb.missileSpeedMult,
                  trailColor: mslTrailCol, vfxTier: _tb.missileTierCount, vfxStyle: _swStyle,
                  x: p.x + Math.cos(perp) * 16, y: p.y + Math.sin(perp) * 16,
                  vx: Math.cos(p.heading) * 240 + Math.cos(perp) * 110,
                  vy: Math.sin(p.heading) * 240 + Math.sin(perp) * 110,
                  plane: _airOnlyMunitions ? 1 : p.plane, target, dmg: salvo.directDmg,
                  blastR: swBlastR, splashDmgRatio: salvo.splashDmgRatio,
                  ringColor: salvo.ringColor, burstColor: salvo.burstColor,
                  burstColor2: salvo.burstColor2, burstKind: salvo.burstKind,
                  screenPulse: salvo.screenPulse,
                  r: 5.8, color: '#fb923c', life: 3.1
                });
              }
              AudioFX.foxTwo();
            }
          }
        }

        // 3. PASSIVE SECONDARY SLOT 2 — RADAR SHOCKWAVE (Angels 20 ONLY on F-14, cross-plane on hybrid/attack airframes)
        if (w.sparrow > 0) {
          t.sparrow -= dt;
          if (t.sparrow <= 0) {
            const pickSparrowTgt = () => _airOnlyMunitions
              ? findTarget(p.x, p.y, 1, 'same', baseGunR * 0.85, missileMaxR)
              : (findTarget(p.x, p.y, p.plane, 'other', baseGunR * 0.85, missileMaxR) || findTarget(p.x, p.y, p.plane, 'same', baseGunR * 0.85, missileMaxR));
            const firstTgt = pickSparrowTgt();
            if (firstTgt) {
              const salvo = computeSecondarySalvoPlan({
                slot: 'sparrow',
                level: w.sparrow,
                treeBonuses: _tb,
                mslDmgMult,
                aircraftId: _acPass.id
              });
              const spCount = salvo.count + _munExtraVolley;
              const spBlastR = Math.round(salvo.blastR * _munBlastMult);
              t.sparrow = salvo.cooldownSec * _munCdMult;
              const otherPlane = _airOnlyMunitions ? 1 : (p.plane === 0 ? 1 : 0);
              const spTrailCol = _tb.hasSixShooter ? '#fde047' : '#38bdf8';
              const _spStyle = _acPass.id === 's4' ? 'tachyon_lance' : 'sparrow';
              for (let i = 0; i < spCount; i++) {
                const target = i === 0 ? firstTgt : pickSparrowTgt();
                if (!target) break;
                if (_tb.extraTwsSalvo > 0) spawnRing(target.x, target.y, '#38bdf8', 20, 6, target.plane);
                state.bullets.push({
                  kind: 'sparrow', isMissile: true, airOnly: _airOnlyMunitions, groundBonusMult: salvo.groundBonusMult, speedMult: _tb.missileSpeedMult,
                  trailColor: spTrailCol, vfxTier: _tb.missileTierCount, vfxStyle: _spStyle,
                  x: p.x, y: p.y,
                  vx: Math.cos(p.heading) * 280, vy: Math.sin(p.heading) * 280,
                  plane: _airOnlyMunitions ? 1 : target.plane, target, dmg: salvo.directDmg,
                  blastR: spBlastR, splashDmgRatio: salvo.splashDmgRatio,
                  ringColor: salvo.ringColor, burstColor: salvo.burstColor,
                  burstColor2: salvo.burstColor2, burstKind: salvo.burstKind,
                  screenPulse: salvo.screenPulse,
                  r: 6.4, color: otherPlane === 1 ? '#38bdf8' : '#f59e0b', life: 3.3
                });
              }
              AudioFX.foxTwo();
            }
          }
        }

        // 4. PASSIVE SECONDARY SLOT 3 — HEAVY THERMOBARIC PHOENIX / AGM STRIKE (Angels 20 ONLY on F-14)
        if (w.phoenix > 0) {
          t.phoenix -= dt;
          if (t.phoenix <= 0) {
            const salvo = computeSecondarySalvoPlan({
              slot: 'phoenix',
              level: w.phoenix,
              treeBonuses: _tb,
              mslDmgMult,
              aircraftId: _acPass.id
            });
            const phCount = salvo.count + _munExtraVolley;
            const phBlastR = Math.round(salvo.blastR * _munBlastMult);
            _mslScratch.length = 0;
            const _minMSq = (baseGunR * 0.75) * (baseGunR * 0.75);
            const _maxMSq = (missileMaxR * 1.2) * (missileMaxR * 1.2);
            for (let i = 0, n = state.enemies.length; i < n; i++) {
              const e = state.enemies[i];
              if (e.hp <= 0) continue;
              if (_airOnlyMunitions && !canMunitionTargetEnemy(_acPass.id, e.plane)) continue;
              const dx = e.x - p.x, dy = e.y - p.y;
              const dSq = dx * dx + dy * dy;
              if (dSq > _minMSq && dSq <= _maxMSq) _mslScratch.push(e);
            }
            for (let i = Math.min(phCount, _mslScratch.length) - 1; i >= 0; i--) {
              const j = i + Math.floor(Math.random() * (_mslScratch.length - i));
              const tmp = _mslScratch[i]; _mslScratch[i] = _mslScratch[j]; _mslScratch[j] = tmp;
            }
            const targets = _mslScratch.slice(0, phCount);
            if (targets.length > 0) {
              t.phoenix = salvo.cooldownSec * _munCdMult;
              const _phStyle = _acPass.id === 's4' ? 'foo_orb' : (_acPass.id === 'x29' ? 'tachyon_lance' : 'phoenix');
              targets.forEach((target) => {
                spawnRing(target.x, target.y, '#facc15', 24, 8, target.plane);
                state.bullets.push({
                  kind: 'phoenix', isMissile: true, airOnly: _airOnlyMunitions, groundBonusMult: salvo.groundBonusMult, speedMult: _tb.missileSpeedMult,
                  trailColor: _tb.hasSixPallet ? '#facc15' : '#fb923c', vfxTier: Math.max(2, _tb.missileTierCount),
                  vfxStyle: _phStyle,
                  spawnSubs: salvo.spawnSubs,
                  subSeekerCount: salvo.subSeekerCount,
                  x: p.x, y: p.y,
                  vx: Math.cos(p.heading) * 230, vy: Math.sin(p.heading) * 230,
                  plane: _airOnlyMunitions ? 1 : target.plane, target, dmg: salvo.directDmg,
                  blastR: phBlastR, splashDmgRatio: salvo.splashDmgRatio,
                  ringColor: salvo.ringColor, burstColor: salvo.burstColor,
                  burstColor2: salvo.burstColor2, burstKind: salvo.burstKind,
                  screenPulse: salvo.screenPulse,
                  r: 8.0, color: '#facc15', life: 3.4
                });
              });
              AudioFX.phoenix();
            }
          }
        }

        // 5. VF-1 TOMCAT WINGMEN
        if (w.wingman > 0) {
          p.wingAngle += dt * 1.9;
          t.wingman -= dt;
          if (t.wingman <= 0) {
            t.wingman = Math.max(0.26, 0.58 - w.wingman * 0.08);
            const perp = p.heading + Math.PI / 2;
            for (let i = 0; i < w.wingman; i++) {
              const side = i % 2 === 0 ? -1 : 1;
              const tier = Math.floor(i / 2) + 1;
              const wx = p.x + Math.cos(perp) * (50 * tier * side) - Math.cos(p.heading) * (20 * tier);
              const wy = p.y + Math.sin(perp) * (50 * tier * side) - Math.sin(p.heading) * (20 * tier);
              const wTgt = findTarget(wx, wy, p.plane, 'same');
              if (wTgt && Math.hypot(wTgt.x - wx, wTgt.y - wy) < 480) {
                damageEnemy(wTgt, (11 + w.wingman * 3) * dmgMult);
                pushTracer({ x1: wx, y1: wy, x2: wTgt.x, y2: wTgt.y, plane: p.plane, color: '#7dd3fc', width: 1.9, life: 0.09, maxLife: 0.09, vfxStyle: 'wingman_tracer' });
              }
            }
          }
        }

        // 6. GOOSE CHAFF & FLARES
        if (w.flares > 0) {
          t.flares -= dt;
          if (t.flares <= 0) {
            t.flares = Math.max(1.4, 3.4 - w.flares * 0.4);
            const radius = 115 + w.flares * 24;
            spawnRing(p.x, p.y, '#fbbf24', 18, radius, p.plane);
            if (hasPixi()) {
              pixiVfx.spawnBurst({ kind: 'chaff', x: p.x, y: p.y, plane: p.plane, radius: radius * 0.92, life: 0.56 });
            }
            AudioFX.chaff();
            for (let k = 0; k < 10; k++) {
              const a = (k / 10) * Math.PI * 2;
              pushParticle({ kind: 'spark', x: p.x, y: p.y, plane: p.plane, vx: Math.cos(a) * 190, vy: Math.sin(a) * 190, life: 0.45, maxLife: 0.45, size: 3.4, color: '#fef08a' });
            }
            const radiusSq = radius * radius;
            const flareDmg = (26 + w.flares * 10) * dmgMult;
            for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
              const e = state.enemies[ei];
              if (e.hp > 0 && e.plane === p.plane) {
                const fdx = e.x - p.x, fdy = e.y - p.y;
                if (fdx * fdx + fdy * fdy <= radiusSq) damageEnemy(e, flareDmg);
              }
            }
            clearBulletsInRadius(state.enemyBullets, p.x, p.y, radius, p.plane);
          }
        }
      }

      // ============================================================
      // DAMAGE, SPLASHES & DISTANCE-SCALED SALVAGE LOOT
      // ============================================================
      function damageEnemy(e, amount, isSplash = false, hitKind = 'gun') {
        if (e && e.kind === 'trawler') {
          if (e.hp <= 0) return;
          e.hp -= amount;
        triggerRelicOnHit(e, amount, typeof isCrit !== 'undefined' ? isCrit : false, isSplash, hitKind);
          e.hitFlash = 0.14;
          if (e.hp <= 0) {
            spawnExplosion(e.x, e.y, 0, true);
            state.cargo.intel += 2;
            state.cargo.credits += 110;
            state.score += 350;
            gainXP(55);
            AudioFX.explode(true);
            addFloatingText(e.x, e.y - 32, 'SPY TRAWLER SUNK! +2 INTEL +110 CR', '#fde047', 13);
            showBanner('SOVIET AGI SPY TRAWLER DESTROYED — +2 INTEL & +110 CR SALVAGED!', 'border-amber-400 text-amber-200');
            if (state.discoveries) {
              const idx = state.discoveries.indexOf(e);
              if (idx >= 0) state.discoveries.splice(idx, 1);
            }
          }
          return;
        }
        if (e.hp <= 0) return;
        if (e.isMultiPartBear && e.bearSys && e.bearSys.hullProtected && getAliveBearTurrets(e).length > 0) {
          AudioFX.ricochet();
          return;
        }
        if (e.isMultiPartSokol && e.sokolSys && e.sokolSys.hullProtected && getAliveSokolTurrets(e).length > 0) {
          AudioFX.ricochet();
          return;
        }
        if (e.isMultiPartVlastitel && e.vlastitelSys && e.vlastitelSys.hullProtected && getAliveVlastitelSubsystems(e).length > 0) {
          AudioFX.ricochet();
          return;
        }
        if (e.isMultiPartZubr && e.zubrSys && e.zubrSys.hullProtected && getAliveZubrSubsystems(e).length > 0) {
          AudioFX.ricochet();
          return;
        }
        if (e.isMultiPartEkranoplan && e.ekSys && e.ekSys.hullProtected && getAliveEkranoplanSubsystems(e).length > 0) {
          AudioFX.ricochet();
          return;
        }
        const ac = getSelectedAircraftCfg();
        const syn = getPilotAircraftSynergy();
        const pt = getPilotTalentBonuses();
        const isSurf = (e.plane === 0 || e.isSurface);
        const synMult = syn ? (isSurf ? syn.groundDmg : syn.airDmg) : 1;
        const ptRoleMult = isSurf ? pt.groundDmgMult : pt.airDmgMult;
        const isBossOrElite = (e.type === 'boss' || e.type === 'ace' || e.type === 'berkut' || e.type === 'blackjack' || e.type === 'ekranoplan' || e.type === 'tarantul' || e.type === 'ufo_heavy');
        const _cmDmg = (state && state.player && state.player.cardMods) || null;
        const _bearRelicBoss = (isBossOrElite && hasRelicOpt('lock_execute') && e.hp <= e.maxHp * 0.40) ? 1.40 : 1.0;
        const _bearRelicCrit = (hasRelicOpt('ricochet_rounds') ? 0.15 : 0) + (hasRelicOpt('crit_cascade') ? 0.22 : 0) + (hasRelicOpt('chain_freeze') ? 0.20 : 0);
        const bossMult = (isBossOrElite ? (pt.bossDmgMult * (1 + (_cmDmg ? _cmDmg.bossDmgBonus : 0))) : 1.0) * _bearRelicBoss;
        let openerMult = 1.0;
        if (pt.openerBonus && e.maxHp > 0) {
          const frac = e.hp / e.maxHp;
          if (frac > 0.75) openerMult = 1.50;
          else if (frac < 0.35) openerMult = 0.85;
        }
        let critMult = 1.0;
        let wasCrit = false;
        if (!isSplash && state && state.player) {
          const pl = state.player;
          pl.hitCounter = (pl.hitCounter || 0) + 1;
          const cardCritDmg = (hitKind === 'gun' && _cmDmg) ? (_cmDmg.gunCritDmg || 0) : 0;
          const cardCritCh = (hitKind === 'gun' && _cmDmg) ? (_cmDmg.gunCritChance || 0) : 0;
          if (pt.every4thCrit && (pl.hitCounter % 4 === 0)) {
            critMult = Math.max(2.5, pt.critDmgMult) + cardCritDmg;
            wasCrit = true;
          } else {
            const effCrit = pt.critChance + _bearRelicCrit + cardCritCh + ((pl.abActive || pl.overdriveTimer > 0) ? pt.abCritBonus : 0);
            if (effCrit > 0 && Math.random() < effCrit) {
              critMult = pt.critDmgMult + cardCritDmg;
              wasCrit = true;
            }
          }
        }
        const _relSurfDmg = isSurf ? (hasRelicOpt('thermobaric') ? 1.40 : 1.0) : 1.0;
        const _sonarMarkMult = (e.sonarMarkTimer > 0) ? 1.35 : 1.0;
        let _ambushMult = 1.0;
        if (!isSplash && hitKind !== 'relic' && state.relicFx && state.relicFx.stealthReady) {
          state.relicFx.stealthReady = false;
          state.relicFx.stealthTimer = 0;
          _ambushMult = 2.6;
          spawnRing(e.x, e.y, '#c084fc', 20, 220, e.plane);
          addFloatingText(e.x, e.y - 38, 'AMBUSH CRIT 2.6×!', '#c084fc', 13);
          for (const cand of state.enemies) {
            if (cand !== e && cand.hp > 0 && Math.hypot(cand.x - e.x, cand.y - e.y) <= 220) {
              damageEnemy(cand, Math.max(25, Math.round(amount * 0.9)), true, 'relic');
            }
          }
        }
        const roleMult = (isSurf ? (ac.groundDmgMult || 1) : (ac.airDmgMult || 1)) * synMult * ptRoleMult * bossMult * openerMult * _relSurfDmg * _sonarMarkMult * _ambushMult;
        const _phaseDamp = (e.type === 'boss' && (e.phaseShieldTimer || 0) > 0) ? 0.25 : 1.0;
        const _sr71Kin = (ac.hasSonicWake && state && state.player) ? (1 + (state.player.abActive || state.player.superActive ? 0.55 : 0.24)) : 1.0;
        const finalDmg = amount * (isSplash ? 1 : roleMult) * critMult * _phaseDamp * _sr71Kin;
        // EA-6B Prowler ALQ-99 Chain-Arc EMP lightning on non-splash hits!
        if (!isSplash && ac.hasEwJammer && finalDmg >= 6 && Math.random() < 0.35) {
          for (const other of state.enemies) {
            if (other !== e && other.hp > 0) {
              const _cdx = other.x - e.x, _cdy = other.y - e.y;
              if (_cdx * _cdx + _cdy * _cdy < 36100) {
              state.tracers.push({ x1: e.x, y1: e.y, x2: other.x, y2: other.y, plane: other.plane, color: '#a78bfa', life: 0.14, maxLife: 0.14 });
              damageEnemy(other, finalDmg * 0.45, true, 'gun');
              break;
              }
            }
          }
        }
        if (wasCrit && finalDmg >= 18 && Math.random() < 0.45) {
          addFloatingText(e.x, e.y - 22, `CRIT ${Math.round(finalDmg)}!`, '#fde047', 10);
        }
        e.hp -= finalDmg; e.hitFlash = 0.09;
        if (e.type === 'boss' && e.hp > 0) {
          const hpFrac = e.hp / Math.max(1, e.maxHp);
          if ((e.bossPhase || 1) < 2 && hpFrac <= 0.66) {
            e.bossPhase = 2;
            e.phaseShieldTimer = 1.25;
            e.speed *= 1.15;
            e.fireRate *= 0.85;
            e.fireTimer = Math.max(e.fireTimer, 0.75);
            state.enemyBullets.length = 0; // Dramatic phase-break bullet clear!
            spawnBossBreakoffDebris(e, 14, '#cbd5e1');
            spawnRing(e.x, e.y, '#fbbf24', 24, 240, e.plane);
            AudioFX.bossPhaseHorn();
            const p2Msg = e.isSurface ? 'TURRET DESTROYED — PHASE 2!' : 'ARMOR SHEARED & ENGINE ON FIRE — PHASE 2!';
            showBanner(`🔥 ${e.bossCfg ? e.bossCfg.shortName : 'BOSS'}: ${p2Msg}`, 'border-amber-400 text-amber-200');
            addFloatingText(e.x, e.y - 52, '★ PHASE 2/3 • ARMOR BREACHED! ★', '#fbbf24', 15);
          }
          if ((e.bossPhase || 1) < 3 && hpFrac <= 0.33) {
            e.bossPhase = 3;
            e.phaseShieldTimer = 1.25;
            e.speed *= 1.18;
            e.fireRate *= 0.80;
            e.fireTimer = Math.max(e.fireTimer, 0.75);
            state.enemyBullets.length = 0; // Dramatic phase-break bullet clear!
            spawnBossBreakoffDebris(e, 18, '#f43f5e');
            spawnRing(e.x, e.y, '#f43f5e', 28, 280, e.plane);
            AudioFX.bossPhaseHorn();
            showBanner(`☠ ${e.bossCfg ? e.bossCfg.shortName : 'BOSS'}: CRITICAL OVERDRIVE — PHASE 3!`, 'border-rose-500 text-rose-200');
            addFloatingText(e.x, e.y - 56, '☠ PHASE 3/3 • CRITICAL OVERDRIVE! ☠', '#f43f5e', 16);
          }
        }
        // A-6E Intruder signature Air-to-Ground HE splash on Hard Deck surface targets!
        if (!isSplash && (ac.hasGroundSplash || pt.splashRMult > 1.01 || hasRelicOpt('thermobaric')) && (e.plane === 0 || e.isSurface) && finalDmg >= 6) {
          const spRad = Math.round(46 * (syn ? syn.splashR : 1) * pt.splashRMult * (hasRelicOpt('thermobaric') ? 1.85 : 1.0));
          spawnRing(e.x, e.y, '#fb923c', 6, spRad, 0);
          for (const other of state.enemies) {
            if (other !== e && other.hp > 0 && (other.plane === 0 || other.isSurface) && Math.hypot(other.x - e.x, other.y - e.y) < spRad + 4) {
              damageEnemy(other, finalDmg * 0.35, true);
            }
          }
        }
        if (e.hp <= 0) {
          if (e.isMultiPartBear) {
            startBearDeathCinematic(e);
            return;
          }
          if (e.isMultiPartSokol) {
            startSokolDeathCinematic(e);
            return;
          }
          if (e.isMultiPartVlastitel) {
            startVlastitelDeathCinematic(e);
            return;
          }
          if (e.isMultiPartZubr) {
            startZubrDeathCinematic(e);
            return;
          }
          if (e.isMultiPartEkranoplan) {
            startEkranoplanDeathCinematic(e);
            return;
          }
          killEnemy(e);
        } else {
          AudioFX.hit((wasCrit && hitKind === 'gun') ? 'gunCrit' : hitKind);
        }
      }

      function killEnemy(e) {
        const p = state.player;
        const mult = (p.superActive ? 2 : 1) * (e.lootMult || 1) * (state.isNightOps ? 1.35 : 1.0);
        state.score += Math.round(e.score * mult);
        if (e.type === 'boss') {
          state.bossSlowMoTimer = 0.45;
          state.screenShake = Math.max(state.screenShake, 18);
        }
        state.kills++; sessionSplashes++;
        const _tbKill = getAircraftTreeBonuses(getSelectedAircraftCfg().id);
        const _ptKill = getPilotTalentBonuses();
        const killHeal = ((_tbKill.hullPerGunKill || 0) + (_ptKill.hullOnKill || 0)) * _ptKill.healMult;
        if (killHeal > 0 && p.hp > 0 && p.hp < p.maxHp) {
          p.hp = Math.min(p.maxHp, p.hp + killHeal);
        }
        p.killCounter = (p.killCounter || 0) + 1;
        if (p.cardMods && p.cardMods.killOverclockRof > 0) {
          p.killOverclockCount = (p.killOverclockCount || 0) + 1;
          if (p.killOverclockCount % 3 === 0) {
            p.killOverclockTimer = 3.2;
            addFloatingText(p.x, p.y - 46, 'DRUM OVERCLOCK!', '#fbbf24', 10);
          }
        }
        if (_ptKill.every5thOverdrive && (p.killCounter % 5 === 0)) {
          p.overdriveTimer = 3.0;
          spawnRing(p.x, p.y, '#38bdf8', 12, 95, p.plane);
          addFloatingText(p.x, p.y - 34, '★ OVERDRIVE! ★', '#38bdf8', 12);
        }

        const _isL1Arcade = (getCurrentMap().id === 'indian_ocean') && !(state.storyMode && state.storyMode.active);
        const _isL1SwarmFodder = _isL1Arcade && e.type !== 'boss' && (e.homeZone || 1) === 1;
        const _isL1Elite = _isL1Arcade && e.type !== 'boss' && (e.homeZone || 1) >= 2;
        const isBig = !_isL1SwarmFodder && (e.type === 'bomber' || e.type === 'boss' || e.type === 'tank' || e.type === 'frigate' || e.type === 'tarantul' || e.type === 'berkut' || e.type === 'freestyle' || e.type === 'blackjack' || e.type === 'ekranoplan' || e.type === 'frogfoot');
        if (state.storyMode && state.storyMode.active) {
          handleStoryKill(e);
        } else if (e.type !== 'boss') {
          const zLvl = getEffectiveThreatInfo(Math.hypot(p.x, p.y) / 140).lvl;
          if (zLvl >= 1) {
            state.zoneKills[zLvl] = (state.zoneKills[zLvl] || 0) + 1;
            checkSessionUnlocks(zLvl, null);
            const z1BearCfg = getStageBossCfg(1);
            const bCfg = getStageBossCfg(zLvl);
            const sCfg = getSurfaceBossCfg(zLvl, p.x, p.y);
            const nextBoss = selectZoneBossToSpawn({
              zLvl,
              kills: state.kills,
              zoneKills: state.zoneKills,
              altitudeUnlocked: !!sessionUnlocks.altitude,
              hasActiveBoss: state.enemies.some(en => en.type === 'boss' && en.hp > 0),
              bossSpawnedStages: state.bossSpawnedStages,
              bossDefeatedStages: state.bossDefeatedStages,
              surfaceBossSpawnedStages: state.surfaceBossSpawnedStages,
              surfaceBossDefeatedStages: state.surfaceBossDefeatedStages,
              z1AirKillsNeeded: z1BearCfg ? z1BearCfg.killsNeeded : null,
              airKillsNeeded: bCfg ? bCfg.killsNeeded : null,
              surfaceKillsNeeded: sCfg ? sCfg.killsNeeded : null
            });
            if (nextBoss && nextBoss.kind === 'air') {
              const zoneKey = [null, null, 'missiles', null, 'superState'][nextBoss.stageLvl];
              if (zoneKey) checkSessionUnlocks(nextBoss.stageLvl, zoneKey);
              state.bossSpawnedStages[nextBoss.stageLvl] = true;
              spawnStageBoss(nextBoss.stageLvl);
            } else if (nextBoss && nextBoss.kind === 'surface') {
              state.surfaceBossSpawnedStages[nextBoss.stageLvl] = true;
              spawnSurfaceBoss(nextBoss.stageLvl);
            }
          }
        } else if (e.bossStageLvl) {
          if (e.isSurface) state.surfaceBossDefeatedStages[e.bossStageLvl] = true;
          else state.bossDefeatedStages[e.bossStageLvl] = true;
          if (!state.enemies.some(en => en !== e && en.type === 'boss' && en.hp > 0)) {
            AudioFX.playTrack(getCurrentMap().theme, false, null);
          }
          if (e.bossStageLvl === 1) {
            checkZone1MunitionsUnlock({ announce: true });
          } else if (e.bossStageLvl === 2 && state.bossDefeatedStages[2] && state.surfaceBossDefeatedStages[2]) {
            queueInstructorNote('hollywood', 'UHF 255.4 • LCDR "JESTER" • WEAPONS', `"Zone 2 air and surface threats are down! Airspace cleared past 36 NM into the Danger Zone, stay sharp."`, 'NEXT SECTOR: ZONE 3 DANGER ZONE (36+ NM)');
          } else if (e.bossStageLvl === 3 && state.bossDefeatedStages[3] && state.surfaceBossDefeatedStages[3]) {
            queueInstructorNote('iceman', 'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD', `"Zone 3 cleared! One last sector, push past 76 NM into Black-Ops airspace for the final orbital threat."`, 'FINAL SECTOR: ZONE 4 BLACK-OPS (76+ NM)');
          } else if (!e.isSurface && e.bossStageLvl === 3) {
            queueInstructorNote('iceman', 'UHF 305.2 • LT "ICEMAN" • FLIGHT LEAD', `"Buran-X neutralized. Drop to Hard Deck and sink Zone 3's battlecruiser to open Black-Ops airspace."`, 'ZONE 3 OBJECTIVE: SINK HARD DECK BOSS');
          }
          // Check if ALL 8 theater bosses (Zones 1-4 Surface + Air) are now cleared!
          const clearedCount = [1,2,3,4].reduce((acc, z) => acc + (state.surfaceBossDefeatedStages[z] ? 1 : 0) + (state.bossDefeatedStages[z] ? 1 : 0), 0);
          if (clearedCount >= 8 && !state.allBossesCleared) {
            state.allBossesCleared = true;
            state.buzzPhase = 'buggedOut';
            state.buzzPhaseTimer = 2.8;
            // All remaining bogeys bug out and flee off-screen!
            state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
            state.enemyBullets.length = 0;
            AudioFX.levelUp();
            const _nextDemoUnlock = isDemoModeActive(profileStore)
              ? grantNextDemoAircraft(profileStore.ownedAircraft, AIRCRAFT).unlockedAircraft
              : null;
            const _abKey = getActiveGlyphs().abKeycap;
            showBanner(
              _nextDemoUnlock
                ? `☕ ALL BOSSES CLEARED! FOLLOW THE GOLD TRACE & BUZZ THE TOWER ON ${_abKey} TO UNLOCK SOMETHING COOL! ☕`
                : '★ BOGEYS BUGGED OUT! ALL BOSSES CLEARED! BUZZ THE TOWER! ★',
              'border-amber-300 text-amber-200'
            );
            queueInstructorNote(
              'viper',
              'UHF 243.0 • CDR "VIPER" • TOPGUN CO',
              _nextDemoUnlock
                ? `"All hostiles are bugging out! Airspace is yours, Maverick! Follow the gold flight trace back to USS Enterprise and SLAM THE AFTERBURNER (${_abKey}) right through the glowing ring by the tower. Buzz the Air Boss's coffee to unlock something very cool back in the Hangar!"`
                : `"All hostiles are bugging out! Follow the gold flight trace back to base and slam the afterburner (${_abKey}) right past the tower to bring it home in style!"`,
              _nextDemoUnlock
                ? `☕ BUZZ THE TOWER ON AFTERBURNER (${_abKey}) TO UNLOCK A NEW AIRCRAFT! ☕`
                : `☕ BUZZ THE TOWER ON AFTERBURNER (${_abKey}) PAST BASE! ☕`,
              true
            );
          }
        }
        // Grant permanent Career Pilot XP saved across rounds!
        addCareerXP(e.type === 'boss' ? 45 : (isBig ? 8 : 3));
        recordDirectorKill(state.spawnDirector, e.type === 'boss' ? 3 : (isBig ? 1.5 : 1));
        spawnExplosion(e.x, e.y, e.plane, '#f97316', isBig ? 30 : 15, isBig);
        AudioFX.explode(isBig);
        if (e.type === 'boss' && e.bossCfg) {
          p.cardRerollsFree = (p.cardRerollsFree || 0) + 1;
          addFloatingText(e.x, e.y - 24, `${e.bossCfg.shortName} DESTROYED! +1 FREE RE-ROLL`, '#fde047', 13);
          showBanner(`✓ ${e.bossCfg.shortName} SPLASHED! GRAB THE SALVAGE!`, 'border-emerald-400 text-emerald-300');
          // Guaranteed Stage Boss Salvage Jackpot!
          state.pickups.push({ kind: 'credit', x: e.x - 24, y: e.y, plane: e.plane, val: e.bossCfg.crDrop, r: 10, life: 35 });
          for (let k = 0; k < e.bossCfg.intelDrop; k++) {
            state.pickups.push({ kind: 'intel', x: e.x + (k - 0.5) * 28, y: e.y - 20, plane: e.plane, val: 1, r: 10, life: 35 });
          }
          for (let k = 0; k < e.bossCfg.partDrop; k++) {
            state.pickups.push({ kind: 'part', x: e.x + (k - 1) * 24, y: e.y + 20, plane: e.plane, val: 1, r: 10, life: 35 });
          }
          // Dramatic staggered chain-explosion finale for major Boss kills!
          const bx = e.x, by = e.y, bpl = e.plane;
          state.screenShake = Math.max(state.screenShake, 18);
          spawnRing(bx, by, '#fde047', 22, 260, bpl);
          setTimeout(() => {
            if (!state) return;
            spawnExplosion(bx + (Math.random() * 64 - 32), by + (Math.random() * 64 - 32), bpl, '#f43f5e', 28, true);
            spawnRing(bx, by, '#f97316', 18, 220, bpl);
            AudioFX.explode(true);
            state.screenShake = Math.max(state.screenShake, 14);
          }, 220);
          setTimeout(() => {
            if (!state) return;
            spawnExplosion(bx + (Math.random() * 72 - 36), by + (Math.random() * 72 - 36), bpl, '#fde047', 34, true);
            spawnRing(bx, by, '#fbbf24', 24, 300, bpl);
            AudioFX.superIgnite();
            state.screenShake = Math.max(state.screenShake, 16);
          }, 480);

          // Unique Special Boss Relic Drop (if defined on this boss)!
          const relicId = e.bossCfg.relicId;
          if (relicId && BOSS_RELICS[relicId] && !(state.relics && state.relics[relicId])) {
            state.pickups.push({
              kind: 'boss_relic', relicId,
              x: bx, y: by - 10, plane: bpl, val: 1, r: 16, life: 65
            });
            addFloatingText(bx, by - 52, `★ CLASSIFIED RELIC DROPPED! ★`, '#fde047', 14);
          }
        } else if (isBig) {
          addFloatingText(e.x, e.y - 20, 'SPLASH ONE!', '#fde047', 12);
        }

        // Level 1 swarm economy tuning: Zone 1 swarm fodder drops at ~2.5x-3x lower per-kill rate to keep total drops steady,
        // while rarer Zone 2-4 elites stay rewarding and Levels 2-6 remain completely untouched.
        const _l1EliteTier = _isL1Elite ? Math.max(0, (e.homeZone || 2) - 2) : 0; // 0=Z2, 1=Z3, 2=Z4
        const _xpDropChance = _isL1SwarmFodder ? 0.18 : (_isL1Elite ? 0.60 : 0.72);
        if (isBig || e.type === 'boss' || Math.random() < _xpDropChance) {
          const _z1XpBoost = (p.level <= 3 && !state.bossDefeatedStages[1]) ? 1.18 : 1.0;
          const _fillerXpMult = _isL1SwarmFodder ? 1.35 : ((_isL1Elite && !isBig) ? 1.55 : 1.0);
          state.pickups.push({ kind: 'xp', x: e.x, y: e.y, plane: e.plane, val: Math.round(e.xp * _fillerXpMult * (p.superActive ? 2 : 1) * _z1XpBoost), r: isBig ? 9.5 : (_isL1Arcade ? 7.2 : 6), life: _isL1Arcade ? 24 : 22 });
        }

        // Balanced drop rates (Level 1 tuned for large swarms & juicy elites; bosses still drop full jackpots!)
        const scan = (1 + profile.upgrades.salvageRig * 0.22) * _ptKill.dropRateMult;
        const lm = e.lootMult || 1;
        const jackMult = (_ptKill.bossJackpot && (isBig || e.type === 'boss')) ? 2 : 1;
        if (_ptKill.bossJackpot && (isBig || e.type === 'boss')) {
          p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.15 * _ptKill.healMult));
          p.fuel = Math.min(p.maxFuel, p.fuel + p.maxFuel * 0.15);
          addFloatingText(p.x, p.y - 36, '★ JACKPOT +15% HULL/FUEL!', '#fde047', 11);
        }
        const _crChance = isBig
          ? (_isL1Arcade ? 0.55 : 0.62) * _ptKill.dropRateMult
          : (_isL1SwarmFodder
              ? 0.038 * scan * Math.sqrt(lm)
              : (_isL1Elite
                  ? (0.28 + _l1EliteTier * 0.08) * _ptKill.dropRateMult
                  : 0.17 * scan * Math.sqrt(lm)));
        const _crBase = isBig ? (_isL1Arcade ? 32 : 24) : (_isL1SwarmFodder ? 16 : (_isL1Elite ? (24 + _l1EliteTier * 6) : 10));
        if (!(state.storyMode && state.storyMode.active) && Math.random() < Math.min(0.95, _crChance)) {
          state.pickups.push({ kind: 'credit', x: e.x + (Math.random() * 24 - 12), y: e.y - 8, plane: e.plane, val: Math.round(_crBase * lm * jackMult), r: _isL1Arcade ? 8.5 : 8, life: 25 });
        }
        const _intelChance = e.type === 'boss'
          ? 1.0
          : (isBig
              ? (_isL1Arcade ? 0.25 : 0.30) * _ptKill.dropRateMult
              : (_isL1SwarmFodder
                  ? 0.008 * scan * lm
                  : (_isL1Elite
                      ? (0.10 + _l1EliteTier * 0.06) * _ptKill.dropRateMult
                      : 0.035 * scan * lm)));
        if (!(state.storyMode && state.storyMode.active) && Math.random() < Math.min(0.95, _intelChance)) {
          state.pickups.push({ kind: 'intel', x: e.x - 14, y: e.y + 8, plane: e.plane, val: jackMult, r: 9, life: 25 });
        }
        const _partChance = e.type === 'boss'
          ? 1.0
          : ((e.type === 'ace' || e.type === 'berkut' || e.type === 'blackjack')
              ? 0.24 * _ptKill.dropRateMult
              : (_isL1SwarmFodder
                  ? 0.006 * scan * lm
                  : (_isL1Elite
                      ? (0.09 + _l1EliteTier * 0.06) * _ptKill.dropRateMult
                      : 0.024 * scan * lm)));
        if (!(state.storyMode && state.storyMode.active) && Math.random() < Math.min(0.95, _partChance)) {
          state.pickups.push({ kind: 'part', x: e.x + 14, y: e.y + 8, plane: e.plane, val: (e.type === 'boss' ? 2 : 1) * jackMult, r: 9, life: 25 });
        }
        const _emblemChance = _isL1SwarmFodder
          ? (e.emblemDrop * 0.32)
          : (_isL1Elite ? (e.emblemDrop * 0.90) : e.emblemDrop);
        if (Math.random() < _emblemChance) {
          state.pickups.push({ kind: 'emblem', x: e.x, y: e.y - 14, plane: e.plane, val: e.type === 'boss' ? 45 : (_isL1Arcade ? 28 : 22), r: 11, life: 25 });
        }

        // ★ TOP GUN MULTI-KILL SPLASH CHAIN REWARD SYSTEM!
        if (state.multiKill && !(state.storyMode && state.storyMode.active)) {
          const mk = state.multiKill;
          mk.count = (mk.timer > 0 ? mk.count : 0) + 1;
          mk.maxTimer = (isBig || e.type === 'boss') ? 4.8 : 4.2;
          mk.timer = mk.maxTimer;
          if (mk.count > (state.bestMultiKill || 0)) state.bestMultiKill = mk.count;
          let tier = null;
          if (mk.count >= 10) tier = { label: 'TOP GUN FURBALL!', color: '#f43f5e', mult: 2.50, cr: 85, ab: 25, chg: 20, hp: 0, ring: '#f43f5e', milestone: (mk.count === 10 || mk.count % 5 === 0) };
          else if (mk.count >= 7) tier = { label: 'GUNS! GUNS! GUNS!', color: '#f97316', mult: 2.00, cr: 50, ab: 20, chg: 15, hp: 0, ring: '#fb923c', milestone: (mk.count === 7) };
          else if (mk.count >= 5) tier = { label: 'ACE IN A DAY!', color: '#fde047', mult: 1.75, cr: 30, ab: 15, chg: 8, hp: 10, ring: '#fde047', milestone: (mk.count === 5) };
          else if (mk.count >= 4) tier = { label: 'FOUR-SHIP SWEEP!', color: '#38bdf8', mult: 1.50, cr: 18, ab: 8, chg: 0, hp: 0, ring: '#38bdf8', milestone: (mk.count === 4) };
          else if (mk.count >= 3) tier = { label: 'HAT TRICK!', color: '#4ade80', mult: 1.30, cr: 10, ab: 0, chg: 0, hp: 0, ring: '#4ade80', milestone: (mk.count === 3) };
          else if (mk.count >= 2) tier = { label: 'DOUBLE SPLASH!', color: '#bae6fd', mult: 1.15, cr: 4, ab: 0, chg: 0, hp: 0, ring: null, milestone: (mk.count === 2) };
          if (tier) {
            mk.tierLabel = tier.label;
            mk.tierColor = tier.color;
            mk.mult = tier.mult;
            const bonusPts = Math.round((e.score || 60) * (tier.mult - 1));
            const bonusXp = Math.max(1, Math.round((e.xp || 6) * (tier.mult - 1)));
            state.score += bonusPts;
            gainXP(bonusXp);
            if (tier.milestone) {
              mk.flash = 1.0;
              state.cargo.credits += tier.cr;
              if (tier.ab > 0) p.abFuel = Math.min(100, p.abFuel + tier.ab);
              if (tier.hp > 0) p.hp = Math.min(p.maxHp, p.hp + tier.hp);
              if (tier.chg > 0 && !p.superActive) p.burnCharge = Math.min(100, p.burnCharge + tier.chg);
              if (tier.ring) spawnRing(p.x, p.y, tier.ring, 14, 115, p.plane);
              if (mk.count >= 3) AudioFX.coinLoot(mk.count >= 5);
              addFloatingText(e.x, e.y - 34, `${mk.count}× ${tier.label} +${tier.cr} CR`, tier.color, mk.count >= 5 ? 13 : 11);
            }
          }
        }

        triggerRelicOnKill(e);
        if (!p.superActive) {
          const prevSt = p.aceStreak;
          p.aceStreak += (_ptKill.streakPerKill || 1);
          const chargeBoost = (1 + p.weapons.afterburner * 0.3 + profile.upgrades.engines * 0.15) * _ptKill.superChargeMult * (hasRelicOpt('overcharge_super') ? 1.65 : 1.0) * (hasRelicOpt('cooldown_warp') ? 1.65 : 1.0);
          p.burnCharge = Math.min(100, p.burnCharge + (isBig ? 5.5 : 1.9) * chargeBoost);
          const poppedStreak = sessionUnlocks.superState && prevSt < 10 && p.aceStreak >= 10 && !p.superArmed;
          if (sessionUnlocks.superState && prevSt < 10 && !p.superArmed) {
            AudioFX.streakStep(Math.min(10, p.aceStreak), 10);
          }
          if (prevSt < 10 && p.aceStreak >= 10 && !p.superArmed) addFloatingText(p.x, p.y - 30, '10× ACE STREAK!', '#4ade80', 11);
          checkSuperArmed(poppedStreak);
        }
      }

      function damagePlayer(amount) {
        const p = state.player;
        const _dfGod = getDevFlags();
        if (_dfGod && _dfGod.godMode) return;
        if (p.invuln > 0 || p.superActive) return;
        const _acArm = getSelectedAircraftCfg();
        const _ptDef = getPilotTalentBonuses();
        const _effEvade = Math.min(0.65, (_ptDef.evasionChance || 0) + (hasRelicOpt('phase_dodge') ? 0.24 : 0));
        if (_effEvade > 0 && Math.random() < _effEvade) {
          p.invuln = 0.45;
          AudioFX.dodgeBonus();
          spawnRing(p.x, p.y, '#38bdf8', 10, 62, p.plane);
          addFloatingText(p.x, p.y - 28, 'EVADED!', '#38bdf8', 12);
          if (hasRelicOpt('phase_dodge') && state.relicFx) {
            state.relicFx.evadeSpeedTimer = 1.5;
            for (let di = 0; di < 3; di++) fireRelicHomingBolt(p.x, p.y, p.plane, 52, '#c084fc', 600, 0);
          }
          return;
        }
        if (hasRelicOpt('wing_cushions') && state.relicFx && state.relicFx.hoverShield > 0) {
          const absorb = Math.min(state.relicFx.hoverShield, amount);
          state.relicFx.hoverShield -= absorb;
          state.relicFx.hoverShieldCd = 0;
          p.invuln = 0.45;
          spawnRing(p.x, p.y, '#22d3ee', 12, 72, p.plane);
          addFloatingText(p.x, p.y - 28, `SHIELD -${Math.round(absorb)}`, '#22d3ee', 11);
          return;
        }
        const _cmArm = (p.cardMods && p.cardMods.armorMitBonus) || 0;
        const totalMit = Math.max(-0.55, Math.min(0.78, (_acArm.armorMitigation || 0) + (_ptDef.armorMitigation || 0) + _cmArm + (hasRelicOpt('tidal_wave') && p.plane === 0 ? 0.25 : 0)));
        const mitigated = Math.max(1, Math.round(amount * (1 - totalMit)));
        p.hp = Math.max(0, p.hp - mitigated);
        p.lastHitTime = state.time || 0;
        p.invuln = 0.8 + (_ptDef.invulnBonus || 0);
        if (_ptDef.hitDrainsSuper > 0 && !p.superArmed) {
          p.burnCharge = Math.max(0, p.burnCharge - _ptDef.hitDrainsSuper);
        }
        if (!p.superArmed && p.aceStreak > 0) {
          if (_ptDef.smallHitStreakImmune && mitigated < 15) {
            addFloatingText(p.x, p.y - 42, 'ARMOR HELD!', '#4ade80', 10);
          } else if (_ptDef.streakShieldCd > 0 && (p.streakShieldCd || 0) <= 0) {
            p.streakShieldCd = _ptDef.streakShieldCd;
            addFloatingText(p.x, p.y - 42, 'STREAK HELD!', '#38bdf8', 10);
          } else {
            p.aceStreak = 0;
            if (sessionUnlocks.superState) addFloatingText(p.x, p.y - 42, 'STREAK BROKEN', '#fb7185', 10);
          }
        }
        state.screenShake = 11; AudioFX.playerHit();
        spawnExplosion(p.x, p.y, p.plane, '#ef4444', 14, false);
        addFloatingText(p.x, p.y - 24, `-${mitigated}`, '#fb7185', 11);
        if (hasRelicOpt('thorn_nova') && p.hp > 0) {
          spawnRing(p.x, p.y, '#f43f5e', 20, 280, p.plane);
          for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
            if (Math.hypot(state.enemyBullets[bi].x - p.x, state.enemyBullets[bi].y - p.y) <= 280) swapRemove(state.enemyBullets, bi);
          }
          for (const en of state.enemies) {
            if (en.hp > 0 && Math.hypot(en.x - p.x, en.y - p.y) <= 280) damageEnemy(en, 220, true, 'relic');
          }
          addFloatingText(p.x, p.y - 44, 'THERMAL NOVA!', '#f43f5e', 12);
        }
        if (p.hp <= 0 && hasRelicOpt('phoenix_aegis') && state.relicFx && state.relicFx.aegisCd <= 0) {
          state.relicFx.aegisCd = 45.0;
          p.hp = Math.round(p.maxHp * 0.55);
          p.invuln = 3.0;
          state.enemyBullets.length = 0;
          spawnRing(p.x, p.y, '#fbbf24', 26, 360, p.plane);
          addFloatingText(p.x, p.y - 46, '★ RE-ENTRY SECOND WIND! ★', '#fde047', 14);
          showBanner('★ BURAN RE-ENTRY AEGIS ACTIVATED — 55% HULL RESTORED! ★', 'border-amber-300 text-amber-200');
          return;
        }
        if (_ptDef.retaliateRank > 0 && p.hp > 0) {
          const retDmg = 90 * _ptDef.retaliateRank;
          p.retaliateTimer = 4.0;
          spawnRing(p.x, p.y, '#34d399', 18, 220, p.plane);
          for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
            const eb = state.enemyBullets[bi];
            const dx = eb.x - p.x, dy = eb.y - p.y;
            if (dx * dx + dy * dy <= 220 * 220) swapRemove(state.enemyBullets, bi);
          }
          for (const en of state.enemies) {
            if (en.hp > 0) {
              const dx = en.x - p.x, dy = en.y - p.y;
              if (dx * dx + dy * dy <= 220 * 220) damageEnemy(en, retDmg, true, 'missile');
            }
          }
          addFloatingText(p.x, p.y - 46, '★ FLAK RETALIATION (+25% DMG)!', '#34d399', 11);
        }
        if (p.hp > 0 && !profile.damageBriefed) {
          profile.damageBriefed = true;
          saveProfile();
          queueInstructorNote(
            'hollywood',
            'UHF 255.4 • LCDR "JESTER" — DAMAGE CONTROL',
            `"Taking fire! Watch your HULL BAR—your jet will visibly spark, trail smoke, and burn as airframe integrity drops. Grab Airframe repair cards on level-up or swing back to base to patch up before you go down!"`,
            '★ HULL INTEGRITY & BATTLE DAMAGE SYSTEM ★',
            true
          );
        }
        if (p.hp <= 0) {
          if (_ptDef.cheatDeath && !p.cheatDeathUsed) {
            p.cheatDeathUsed = true;
            p.hp = Math.max(20, Math.round(p.maxHp * 0.45));
            p.invuln = 3.0;
            state.enemyBullets.length = 0;
            spawnRing(p.x, p.y, '#34d399', 26, 320, p.plane);
            AudioFX.superIgnite();
            addFloatingText(p.x, p.y - 48, '★ EMERGENCY BULKHEADS! ★', '#4ade80', 14);
            showBanner('★ EMERGENCY BULKHEADS — UNKILLABLE IRON HAND HOLDS (45% HULL)! ★', 'border-emerald-400 text-emerald-200');
            return;
          }
          startCsarRescue();
        }
      }

      function gainXP(amount) {
        const p = state.player;
        const _ptXp = getPilotTalentBonuses();
        const _dfXp = getDevFlags();
        const _cardXpMult = 1 + ((p.cardMods && p.cardMods.xpBonus) || 0);
        p.xp += Math.round(amount * _ptXp.xpGainMult * _cardXpMult * (_dfXp && _dfXp.xp10x ? 10 : 1)); state.xpCombo++; state.xpComboTimer = 0.8;
        AudioFX.pickup(state.xpCombo);
        let _pGuard = 0;
        while (p.xpNext > 0 && p.xp >= p.xpNext && _pGuard++ < 50) {
          p.xp -= p.xpNext; p.level++;
          p.xpNext = Math.round(58 * Math.pow(1.45, p.level - 1));
          if (!(state && state.storyMode && state.storyMode.active)) state.pendingLevelUps++;
          if (_ptXp.lvlUpOvercharge) {
            p.lvlOverchargeTimer = 5.0;
            addFloatingText(p.x, p.y - 52, '★ GOLDEN OVERCHARGE (5s)!', '#fde047', 12);
          }
          if (state.levelUpDelay <= 0) {
            state.levelUpDelay = 0.55;
            p.invuln = Math.max(p.invuln, 0.9);
            AudioFX.levelUp();
            spawnRing(p.x, p.y, '#fde047', 16, 120, p.plane);
            addFloatingText(p.x, p.y - 38, '★ LEVEL UP! GET READY...', '#fde047', 13);
            showBanner('★ LEVEL UP — PREPARING ORDNANCE CARDS...', 'border-amber-400 text-amber-200');
          }
        }
      }

      function syncUpgradeRerollButton() {
        const btn = document.getElementById('rerollUpgradeBtn');
        if (!btn || !state || !state.player) return;
        const st = getCardRerollStatus(state.player, state.cargo ? state.cargo.credits : 0);
        if (st.freeLeft > 0) {
          btn.textContent = `↻ RE-ROLL [R] • ${st.freeLeft} FREE`;
          btn.disabled = false;
          btn.classList.remove('opacity-45', 'cursor-not-allowed');
        } else if (st.canReroll) {
          btn.textContent = `↻ RE-ROLL [R] • ${st.nextCost} CR (HAVE ${state.cargo.credits || 0})`;
          btn.disabled = false;
          btn.classList.remove('opacity-45', 'cursor-not-allowed');
        } else {
          btn.textContent = `↻ RE-ROLL [R] • NEED ${st.nextCost} CR`;
          btn.disabled = true;
          btn.classList.add('opacity-45', 'cursor-not-allowed');
        }
      }

      function triggerUpgradeReroll() {
        if (!state || state.mode !== 'upgrade' || !state.player) return false;
        if (!consumeCardReroll(state.player, state.cargo)) {
          AudioFX.click();
          syncUpgradeRerollButton();
          return false;
        }
        openUpgradeModal(true);
        return true;
      }

      function openUpgradeModal(isReroll = false, forcedGrailId = null) {
        state.mode = 'upgrade';
        const p = state.player;
        const ac = getSelectedAircraftCfg();
        const upTitle = document.getElementById('upgradeModalTitle');
        const upBadge = document.getElementById('upgradeModalBadge');
        if (upTitle) upTitle.textContent = `ARM ${ac.name} LOADOUT`;
        const ars = ac.arsenal || {};
        const sysSkin = getAircraftSystemSkin(ac.id).inflight || {};
        const missilesFitted = hasFittedMissileTree(ac.id);
        const mappedPool = UPGRADE_POOL.map(u => {
          const custom = ars[u.id];
          if (u.id === 'vulcan' && custom) {
            return { ...u, name: custom.name, icon: custom.icon, tag: 'GUNS ZONE', desc: custom.desc };
          }
          if ((u.id === 'sidewinder' || u.id === 'sparrow' || u.id === 'phoenix') && custom) {
            return { ...u, name: custom.name, icon: custom.icon, tag: 'MUNITIONS', desc: custom.desc };
          }
          const sk = sysSkin[u.id];
          if (sk) {
            return { ...u, name: sk.name, tag: sk.tag || u.tag, desc: sk.desc };
          }
          if (u.id === 'afterburner') {
            return { ...u, name: `${ac.short} ${ac.superName.replace('★ ', '')} Core`, tag: 'FLIGHT', desc: (lvl) => `Lvl ${lvl+1}: +30% faster charge & +2.2s longer ${ac.superName}.` };
          }
          if (u.id === 'hull') {
            return { ...u, name: `${ac.short} Airframe`, tag: 'REPAIR', desc: () => `Repairs +35 ${ac.short} Hull immediately and boosts Max Hull by +20.` };
          }
          return u;
        });
        const coreCandidates = mappedPool.filter(u => {
          // Keep Wingmen & Munition pylons gated behind fitting the Munitions Tree at base
          if (!missilesFitted) {
            if (u.id !== 'vulcan' && u.id !== 'hull' && u.id !== 'flares' && u.id !== 'sweep') return false;
          }
          const _tOwned = getAircraftTreeOwned(ac.id);
          if (u.id === 'sidewinder' && !(_tOwned.m1_sidewinder || _tOwned.h_m1_aim9x || _tOwned.a_m1_zuni || _tOwned.f_m1_aim9x || _tOwned.r_m1_aim9x || _tOwned.s_m1_foo)) return false;
          if (u.id === 'sparrow' && !(_tOwned.m1_sparrow || _tOwned.h_m1_amraam || _tOwned.a_m1_maverick || _tOwned.f_m1_aim120d || _tOwned.r_m1_aim260 || _tOwned.s_m1_tachyon)) return false;
          if (u.id === 'phoenix' && !(_tOwned.m3_phoenix || _tOwned.h_m3_harm || _tOwned.a_m3_harpoon || _tOwned.f_m3_jsm || _tOwned.r_m3_jatm_heavy || _tOwned.s_m3_novabomb)) return false;
          if (u.id === 'sparrow' && !sessionUnlocks.altitude) return false;
          if (u.id === 'afterburner' && !sessionUnlocks.superState) return false;
          return u.id === 'hull' || (p.weapons[u.id] || 0) < u.maxLvl;
        });

        const threatLvl = getEffectiveThreatInfo(Math.hypot(p.x, p.y) / 140).lvl;
        const hand = dealInflightCardHand({
          coreCandidates,
          player: p,
          missilesFitted,
          aceStreak: p.aceStreak || 0,
          threatLvl,
          prevCardIds: isReroll ? (state.lastUpgradeCardIds || []) : []
        });

        if (forcedGrailId) {
          const fg = GRAIL_CAPSTONES.find((g) => g.id === forcedGrailId);
          if (fg) {
            hand[0] = {
              id: fg.id,
              kind: 'grail',
              isGrail: true,
              grail: fg,
              rarity: CARD_RARITIES.topgun,
              rarityLabel: '★ GRAIL',
              name: fg.name,
              icon: fg.icon,
              tag: fg.category,
              desc: fg.desc,
              chips: fg.chips,
              ctaText: 'CLAIM GRAIL CAPSTONE ▶'
            };
          }
        }

        state.activeUpgradeHand = hand;
        state.lastUpgradeCardIds = hand.map((c) => c.id);

        const hasGrail = hand.some((c) => c.isGrail);
        if (hasGrail) AudioFX.grailPull();
        else if (isReroll) AudioFX.cardReroll();
        else AudioFX.levelUp();

        if (upBadge) {
          upBadge.textContent = hasGrail
            ? '★ LEGENDARY GRAIL CAPSTONE DETECTED • CHOOSE CAREFULLY ★'
            : `U.S. NAVY PROMOTION • LEVEL ${p.level} ORDNANCE DRAW`;
          upBadge.style.borderColor = hasGrail ? 'rgba(250, 204, 21, 0.9)' : '';
          upBadge.style.color = hasGrail ? '#fef08a' : '';
        }

        upgradeCards.className = hand.length <= 2
          ? 'grid grid-cols-1 sm:grid-cols-2 max-w-lg mx-auto gap-3'
          : 'grid grid-cols-1 sm:grid-cols-3 gap-3';
        upgradeCards.innerHTML = '';

        hand.forEach((cardData, idx) => {
          const rar = cardData.rarity || CARD_RARITIES.standard;
          const rarCls = cardData.isGrail ? 'card-rarity-grail' : `card-rarity-${rar.id}`;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `mfd-card ${rarCls} w-full text-left rounded-xl p-4 transition flex flex-col justify-between gap-3 cursor-pointer select-none`;
          const chipsHtml = (cardData.chips || []).map((ch) => (
            `<span class="card-stat-chip font-arcade" style="border-color:${rar.border};color:${rar.color}">${ch}</span>`
          )).join('');
          card.innerHTML = `
            <div class="pointer-events-none flex flex-col gap-2">
              <div class="flex items-center justify-between gap-1.5">
                <span class="font-arcade text-[8.5px] font-black px-2 py-0.5 rounded tracking-wider whitespace-nowrap" style="background:${rar.badgeBg};border:1px solid ${rar.border};color:${rar.color}">[${idx + 1}] ${cardData.rarityLabel}</span>
                <span class="font-arcade text-[8px] font-bold px-1.5 py-0.5 rounded bg-slate-950/80 border border-slate-600/70 text-slate-300 tracking-wider whitespace-nowrap">${cardData.tag}</span>
              </div>
              <div class="flex items-center gap-2.5 mt-0.5">
                <span class="mfd-icon-badge shrink-0" style="border-color:${rar.border} !important;box-shadow:inset 0 0 12px ${rar.glow} !important">${getUiIcon(cardData.icon)}</span>
                <div class="font-arcade text-[13px] font-black tracking-wide leading-tight" style="color:${cardData.isGrail || rar.id === 'topgun' ? '#fef08a' : '#ffffff'}">${cardData.name}</div>
              </div>
              <p class="text-[11.5px] text-slate-200/95 leading-relaxed">${cardData.desc}</p>
              <div class="flex flex-wrap gap-1 pt-0.5">${chipsHtml}</div>
            </div>
            <div class="pointer-events-none font-arcade text-[10px] font-black pt-2.5 border-t border-slate-700/70 tracking-wider" style="color:${rar.ctaColor}">
              ${cardData.ctaText}
            </div>
          `;
          card.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyUpgrade(idx); });
          card.addEventListener('click', (ev) => { if (ev.detail === 0) applyUpgrade(idx); });
          upgradeCards.appendChild(card);
        });

        syncUpgradeRerollButton();
        manualAim.clearTriggers();
        canvas.classList.remove('manual-aim-cursor');
        upgradeOverlay.classList.remove('hidden'); upgradeOverlay.classList.add('flex');
      }

      function applyUpgrade(cardOrIdx) {
        const p = state.player;
        const card = typeof cardOrIdx === 'number'
          ? (state.activeUpgradeHand && state.activeUpgradeHand[cardOrIdx])
          : (typeof cardOrIdx === 'string'
              ? ((state.activeUpgradeHand || []).find((c) => c.id === cardOrIdx) || { id: cardOrIdx, kind: cardOrIdx === 'hull' ? 'hull_repair' : 'core', rarity: CARD_RARITIES.standard })
              : cardOrIdx);
        const res = applyInflightCardChoice(p, card);
        state.activeUpgradeHand = [];
        upgradeOverlay.classList.add('hidden'); upgradeOverlay.classList.remove('flex');
        p.invuln = Math.max(p.invuln, 0.95); // Brief resume grace while keeping held keys active!
        lastTime = null;
        simAccum = 0;
        state.mode = 'playing'; updateWeaponsHud();
        if (res && res.isGrail) {
          AudioFX.grailPull();
          spawnRing(p.x, p.y, '#fde047', 16, 175, p.plane);
          addFloatingText(p.x, p.y - 38, `★ ${res.capstoneName} ARMED! ★`, '#fde047', 14);
          showBanner(`★ GRAIL CAPSTONE CLAIMED: ${res.capstoneName}! ★`, 'border-amber-300 text-amber-200');
        } else {
          const rarCol = (card && card.rarity && card.rarity.color) || '#fde047';
          const lbl = card && card.rarity && card.rarity.id !== 'standard'
            ? `${card.rarity.label}: ${card.name.toUpperCase()}!`
            : 'ORDNANCE ARMED!';
          addFloatingText(p.x, p.y - 30, lbl, rarCol, 12);
        }
        if (state.pendingLevelUps > 0) state.levelUpDelay = 0.45;
      }

      function openRelicChoiceModal(relicId) {
        const rel = BOSS_RELICS[relicId];
        if (!rel || !rel.options || !rel.options.length) return;
        const overlay = document.getElementById('relicChoiceOverlay');
        const cards = document.getElementById('relicChoiceCards');
        const titleEl = document.getElementById('relicChoiceTitle');
        const subEl = document.getElementById('relicChoiceSub');
        const badgeEl = document.getElementById('relicChoiceBadge');
        if (!overlay || !cards) {
          applyRelicChoice(relicId, rel.options[0].key);
          return;
        }
        state.activeRelicChoiceId = relicId;
        state.mode = 'relic_choice';
        manualAim.clearTriggers();
        canvas.classList.remove('manual-aim-cursor');
        if (badgeEl) {
          badgeEl.textContent = `★ CLASSIFIED BOSS RELIC • +${rel.bonusCr || 0} CR • +${rel.bonusParts || 0} PARTS ★`;
          badgeEl.style.borderColor = rel.color || '#fbbf24';
          badgeEl.style.color = rel.color || '#fde047';
        }
        if (titleEl) titleEl.textContent = rel.name;
        if (subEl) subEl.textContent = `Select 1 of 3 experimental weaponization modes for this sortie (${getActiveGlyphs().menuNavHint}).`;
        cards.innerHTML = '';
        rel.options.forEach((opt, idx) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'mfd-card w-full text-left rounded-xl p-4 transition flex flex-col justify-between gap-3 cursor-pointer select-none';
          card.style.borderColor = opt.color || rel.color || '#fbbf24';
          const optColor = opt.color || rel.color || '#fbbf24';
          const optIcon = getRelicIconSvg(opt.key, 'w-5 h-5');
          card.innerHTML = `
            <div class="pointer-events-none">
              <div class="flex items-center justify-between gap-2 mb-2.5">
                <span class="font-arcade text-[10px] font-black px-2 py-0.5 rounded bg-slate-900/90 border text-white" style="border-color:${optColor};color:${optColor}">MODE ${idx + 1}</span>
                <span class="font-arcade text-[9px] font-bold px-2 py-0.5 rounded border tracking-wider" style="border-color:${optColor};color:${optColor};background:rgba(15,23,42,0.85)">${opt.tag}</span>
              </div>
              <div class="flex items-center gap-2.5 mb-2">
                <div class="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border bg-slate-950/90 shadow-inner" style="border-color:${optColor};color:${optColor};box-shadow:0 0 12px ${optColor}33">${optIcon}</div>
                <div class="font-arcade text-sm font-black text-white tracking-wide leading-tight">${opt.name}</div>
              </div>
              <p class="text-xs text-slate-200 leading-relaxed">${opt.desc}</p>
            </div>
            <div class="pointer-events-none font-arcade text-[10px] font-bold pt-2 border-t border-slate-700/70 tracking-wider" style="color:${optColor}">
              [${idx + 1}] CALIBRATE ${opt.short} ▶
            </div>
          `;
          card.addEventListener('pointerup', (ev) => { ev.preventDefault(); ev.stopPropagation(); applyRelicChoice(relicId, opt.key); });
          card.addEventListener('click', (ev) => { if (ev.detail === 0) applyRelicChoice(relicId, opt.key); });
          cards.appendChild(card);
        });
        overlay.classList.remove('hidden');
        overlay.classList.add('flex');
      }

      function applyRelicChoice(relicId, optKey) {
        const rel = BOSS_RELICS[relicId];
        if (!rel) return;
        const opt = getRelicOptCfg(relicId, optKey) || rel.options[0];
        if (!state.relics) state.relics = {};
        if (!state.relicOptSet) state.relicOptSet = {};
        if (!state.relicFx) state.relicFx = createRelicFxState();
        state.relics[relicId] = opt.key;
        state.relicOptSet[opt.key] = true;
        state.activeRelicChoiceId = null;

        const p = state.player;
        const rfx = state.relicFx;
        // Instant calibration effects
        if (opt.key === 'thorn_nova') { p.maxHp += 35; p.hp = Math.min(p.maxHp, p.hp + 35); }
        else if (opt.key === 'ramming_prow') { p.maxHp += 65; p.hp = Math.min(p.maxHp, p.hp + 65); }
        else if (opt.key === 'wing_cushions') { rfx.hoverShieldMax = 60; rfx.hoverShield = 60; rfx.hoverShieldCd = 0; }
        else if (opt.key === 'subspace_dome') { p.maxHp += 60; p.hp = Math.min(p.maxHp, p.hp + 60); }
        else if (opt.key === 'ascendant_protocol') { p.weapons.wingman = (p.weapons.wingman || 0) + 1; updateWeaponsHud(); }

        const overlay = document.getElementById('relicChoiceOverlay');
        if (overlay) { overlay.classList.add('hidden'); overlay.classList.remove('flex'); }
        updateRelicsHudStrip();
        spawnRing(p.x, p.y, opt.color || '#fde047', 18, 195, p.plane);
        if (AudioFX.superIgnite) AudioFX.superIgnite();
        addFloatingText(p.x, p.y - 40, `★ ${opt.name} ONLINE! ★`, opt.color || '#fde047', 13);
        showBanner(`★ ${rel.short} CALIBRATED → ${opt.name}: ${opt.desc} ★`, 'border-amber-300 text-amber-200');
        p.invuln = Math.max(p.invuln, 0.95);
        lastTime = null;
        simAccum = 0;
        if (state.pendingRelics && state.pendingRelics.length > 0) {
          const nextId = state.pendingRelics.shift();
          openRelicChoiceModal(nextId);
          return;
        }
        state.mode = 'playing';
        if (state.pendingLevelUps > 0) state.levelUpDelay = 0.45;
      }

      function startCsarRescue(reason = 'hull') {
        state.mode = 'csar';
        const p = state.player;
        p.plane = 0; // Ditching on surface!
        p.abActive = false;
        if (reason === 'bingo') {
          const onWater = isOceanAt(p.x, p.y);
          spawnExplosion(p.x, p.y, 0, onWater ? '#7dd3fc' : '#d6d3d1', 34, true);
          spawnRing(p.x, p.y, onWater ? '#e0f2fe' : '#fbbf24', 14, 130, 0);
          AudioFX.explode(true);
          addFloatingText(p.x, p.y - 34, 'BINGO FUEL — DITCHED!', '#fb7185', 14);
          showBanner('⚠ BINGO FUEL! DITCHED — EJECT! SH-3 SEA KING INBOUND! ⚠', 'border-rose-500 text-rose-200');
        } else {
          spawnExplosion(p.x, p.y, p.plane, '#f97316', 36, true);
          AudioFX.explode(true);
          showBanner('EJECT! EJECT! — SH-3 SEA KING CSAR DISPATCHED!', 'border-amber-400 text-amber-300');
        }

        const entryAng = Math.random() * Math.PI * 2;
        const entryDist = Math.max(W, H) * 0.65;
        state.csar = {
          phase: 'eject', timer: 0, rotorTimer: 0,
          pilots: [
            { x: p.x - 16, y: p.y - 8, vx: -18, vy: -12, rescued: false },
            { x: p.x + 16, y: p.y + 6, vx: 18,  vy: 8,   rescued: false }
          ],
          heli: {
            x: p.x + Math.cos(entryAng) * entryDist,
            y: p.y + Math.sin(entryAng) * entryDist,
            heading: entryAng + Math.PI, rotorAngle: 0
          }
        };
      }

      function triggerGameOver() {
        if (state && state.storyMode && state.storyMode.active) {
          failStoryMission();
          return;
        }
        state.mode = 'gameover';
        // Roguelike Death Reset: Keep Pilot Progression (Career LVL/XP, Pilot Talents, Theater/Aircraft/Pilot unlocks)
        // and Banked Vault Currency (Credits/Intel/Parts) SAFE — reset airframe upgrades, weapon trees & sortie unlocks to fresh start!
        profile.missionSave = null;
        profile.carriedWeapons = null;
        profile.carriedLevel = 1;
        profile.missilesTreeUnlocked = false;
        profile.freeMissilePick = false;
        profile.freeMissilePickByAc = {};
        profile.aircraftTrees = { f14: { g1_rotary: true } };
        profile.upgrades = { engines: 0, vulcanCore: 0, titanium: 0, startSidewinder: 0, startFlares: 0, salvageRig: 0 };
        if (typeof invalidateAircraftBonusCache === 'function') invalidateAircraftBonusCache();
        const _dfDeath = getDevFlags();
        const _keepSys = !!(_dfDeath && _dfDeath.unlockAllSystems);
        sessionUnlocks.altitude = _keepSys;
        sessionUnlocks.missiles = _keepSys;
        sessionUnlocks.afterburner = _keepSys;
        sessionUnlocks.superState = _keepSys;
        sessionUnlocks.ballisticManeuver = _keepSys;
        sessionUnlocks.vertrep = _keepSys;
        sessionUnlocks.skyhook = _keepSys;
        sessionSplashes = 0;
        sessionCombatSec = 0;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();
        if (state.score > profile.highScore) profile.highScore = state.score;
        const _goCareer = flushPendingCareerXP(Math.round(state.maxDistNM * 2));
        saveProfile();
        const _lbRes = recordLeaderboardRun('EJECTED');
        const _goCBox = document.getElementById('goCareerBox');
        const _goCSum = document.getElementById('goCareerSummary');
        const _goCPts = document.getElementById('goCareerPtsBadge');
        if (_goCBox && _goCSum && _goCareer) {
          _goCBox.classList.remove('hidden');
          _goCSum.textContent = _goCareer.levelsGained > 0
            ? `${_goCareer.callsign} banked +${_goCareer.awarded} Career XP & promoted to LV.${_goCareer.newLevel}! Visit the Ready Room to spend Talent Points.`
            : `${_goCareer.callsign} banked +${_goCareer.awarded} Career XP (LV.${_goCareer.newLevel} • ${profile.xp}/${profile.xpNext} XP).`;
          if (_goCPts) {
            _goCPts.classList.toggle('hidden', _goCareer.availPts <= 0);
            _goCPts.textContent = `${_goCareer.availPts} ${_goCareer.availPts === 1 ? 'PT' : 'PTS'} READY`;
          }
        }
        const _goGb = document.getElementById('goGreenieBoard');
        if (_goGb) {
          _goGb.classList.remove('hidden');
          _goGb.innerHTML = renderGreenieBoardHTML(getSelectedPilotData(), true);
        }
        updateReadyRoomBadges();
        const _goRank = document.getElementById('goRankCallout');
        if (_goRank) {
          if (_lbRes && _lbRes.rank > 0 && _lbRes.rank <= 10) {
            _goRank.textContent = _lbRes.rank === 1
              ? '★ NEW #1 ALL-TIME TOPGUN RECORD! BEST OF THE BEST! ★'
              : `★ RANKED #${_lbRes.rank} ON THE ALL-TIME TOPGUN PLAQUE! ★`;
            _goRank.classList.remove('hidden');
          } else {
            _goRank.classList.add('hidden');
          }
        }
        refreshRecordLine();
        const c = state.cargo;
        const lostAny = c.credits > 0 || c.intel > 0 || c.parts > 0;
        document.getElementById('lostCargoNote').textContent = lostAny
          ? `Airframe refits & sortie unlocks reset; unbanked cargo lost (${c.credits} CR, ${c.intel} Intel, ${c.parts} Parts). Banked Vault (${profile.credits} CR) & Pilot Progression remain safe!`
          : `Airframe refits & sortie unlocks reset to fresh launch. Banked Vault (${profile.credits} CR) & Pilot Progression remain safe!`;

        document.getElementById('goScore').textContent = state.score.toLocaleString();
        document.getElementById('goMaxDist').textContent = state.maxDistNM.toFixed(1) + ' NM';
        document.getElementById('goKills').textContent = String(state.kills);
        document.getElementById('goSupers').textContent = String(state.superCount);
        gameOverOverlay.classList.remove('hidden'); gameOverOverlay.classList.add('flex');
      }

      // ============================================================
      // MAIN UPDATE LOOP (OPEN-PACIFIC WORLD + CATAPULT LAUNCH)
      // ============================================================
      function triggerCatapultShot(forceAuto = false) {
        if (!state || state.mode !== 'catshot' || !state.catShot || state.catShot.fired) return;
        const cs = state.catShot;
        if (!forceAuto && cs.timer < 0.40) return;
        const p = state.player;
        cs.fired = true;
        cs.shooterPose = 1; // Shooter drops to one knee & points down the bow!
        const r = cs.rpm;
        // SICK TRANSITION: White-gold catapult flash -> snap out of sepia into full 1986 Technicolor -> blast combat soundtrack!
        const fl = document.getElementById('launchFlashOverlay');
        if (fl) {
          fl.classList.remove('launch-flash-active');
          void fl.offsetWidth;
          fl.classList.add('launch-flash-active');
        }
        AudioFX.catapult();
        const _mTheme = getCurrentMap().theme;
        if (_mTheme === 'ocean') {
          AudioFX.playTrack('dangerzone', true, 'ocean');
        } else {
          AudioFX.playTrack(_mTheme, true, null);
          if (_mTheme === 'coronado' && !profile.coronadoBriefed) {
            profile.coronadoBriefed = true;
            saveProfile();
            setTimeout(() => {
              if (state && state.mode === 'playing') {
                queueInstructorNote(
                  'viper',
                  'UHF 243.0 • CDR "VIPER" — NASNI CORONADO',
                  `"Welcome home to NAS North Island! You pulled Iceman out of the Indian Ocean—now train up in the F/A-18C Hornet. San Diego Bay and the coast are a 50/50 mix of MiGs and surface armor. Own both altitudes!"`,
                  '★ LEVEL 2: CORONADO • F/A-18C HORNET HYBRID TRAINING ★',
                  true
                );
              }
            }, 950);
          }
        }
        state.mode = 'playing';
        if (!tutorialWelcomeSent && !sessionUnlocks.altitude) {
          tutorialWelcomeSent = true;
          setTimeout(() => {
            if (state && state.mode === 'playing') {
              queueInstructorNote(
                'viper',
                'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
                `"Good shot off Catapult 1, kid. You're at Angels 20 on Close-In Guns—fly past the 5.5 NM perimeter and splash bogeys. Land over Enterprise anytime to bank and save!"`,
                'OBJECTIVE: CLEAR ZONE 1 BOGEYS (5.5+ NM)'
              );
            }
          }, 2200);
        }
        state.launchTimer = 1.25;
        state.trapGrace = 4.6;
        // Start blast-off down the bow at Hard Deck, then pitch up into an Angels 20 climb-out!
        p.plane = 0;
        p.visualPlane = 0;
        const _climbTgt = (typeof cs.targetPlane === 'number') ? cs.targetPlane : 1;
        state.catClimbTargetPlane = _climbTgt;
        state.catClimbTimer = _climbTgt === 1 ? ALTITUDE_CAMERA_CFG.catClimbDelaySec : 0;
        state.catClimbRibbonTimer = _climbTgt === 1 ? 1.05 : 0.45;
        if (r >= 0.76 && r <= 0.94) {
          cs.grade = 'PERFECT';
          state.catBoostTimer = 5.0;
          state.catBoostMult = 1.26;
          state.screenShake = 14;
          gainXP(15);
          spawnRing(p.x, p.y, '#fde047', 16, 160, 0);
          spawnRing(p.x, p.y, '#38bdf8', 10, 110, 0);
          addFloatingText(p.x, p.y - 46, '★ PERFECT CAT SHOT! +15 EGO', '#fde047', 14);
          showBanner('★ PERFECT CAT SHOT! GOOD TONE — MACH SURGE! ★', 'border-amber-300 text-amber-200');
        } else if (r >= 0.55) {
          cs.grade = 'GOOD';
          state.catBoostTimer = 3.0;
          state.catBoostMult = 1.14;
          state.screenShake = 9;
          spawnRing(p.x, p.y, '#4ade80', 12, 110, 0);
          addFloatingText(p.x, p.y - 44, '★ CLEAN CAT SHOT!', '#4ade80', 13);
          showBanner('★ CLEAN LAUNCH — GOOD SPEED OFF THE BOW! ★', 'border-emerald-400 text-emerald-200');
        } else {
          cs.grade = 'COLD';
          state.catBoostTimer = 0;
          state.catBoostMult = 1.0;
          state.screenShake = 6;
          addFloatingText(p.x, p.y - 42, 'COLD CAT — FULL THROTTLE!', '#fb923c', 12);
          showBanner('COLD CAT LAUNCH — PUSH FULL THROTTLE!', 'border-orange-400 text-orange-200');
        }
        // Massive catapult steam blast aligned flush with the carrier's into-the-wind catapult track!
        const _ftLaunch = getFleetTurn();
        p.heading = -Math.PI / 2 + _ftLaunch;
        state.camKickX = -Math.cos(p.heading) * 26;
        state.camKickY = -Math.sin(p.heading) * 26;
        const _aftX = -Math.cos(p.heading), _aftY = -Math.sin(p.heading);
        const _latX = -_aftY, _latY = _aftX;
        for (let i = 0; i < 26; i++) {
          const lat = (Math.random() - 0.5) * 34;
          const aft = 18 + Math.random() * 14;
          const spdAft = 95 + Math.random() * 130;
          const spdLat = (Math.random() - 0.5) * 90;
          pushParticle({
            x: p.x + _aftX * aft + _latX * lat,
            y: p.y + _aftY * aft + _latY * lat,
            plane: 0,
            vx: _aftX * spdAft + _latX * spdLat,
            vy: _aftY * spdAft + _latY * spdLat,
            life: 0.45 + Math.random() * 0.35, maxLife: 0.8, size: 6 + Math.random() * 7, color: '#f1f5f9'
          });
        }
      }

      function updateCatShot(dt) {
        const cs = state.catShot;
        if (!cs) return;
        const p = state.player;
        if (!cs._deckInit) {
          cs._deckInit = true;
          if (typeof cs.targetPlane !== 'number') {
            cs.targetPlane = (state.storyMode && state.storyMode.active && p.plane === 0) ? 0 : 1;
          }
          p.plane = 0;
          p.visualPlane = 0;
        }
        p.plane = 0;
        p.visualPlane = 0;
        cs.timer += dt;
        state.time += dt;
        const sweepSpeed = 1.18 + Math.min(0.45, cs.timer * 0.08);
        cs.rpm += cs.dir * sweepSpeed * dt;
        if (cs.rpm >= 1.0) { cs.rpm = 1.0; cs.dir = -1; }
        if (cs.rpm <= 0.08) { cs.rpm = 0.08; cs.dir = 1; }
        const _ftCat = getFleetTurn();
        const _catY = -6 + Math.sin(cs.timer * 42) * (0.6 + cs.rpm * 1.4);
        p.x = -Math.sin(_ftCat) * _catY;
        p.y = Math.cos(_ftCat) * _catY;
        p.heading = -Math.PI / 2 + _ftCat;
        state.camX += (p.x - state.camX) * 0.14;
        state.camY += ((p.y - 22) - state.camY) * 0.14;
        stepAltitudeCameraState(altCam, dt, {
          targetPlane: 0,
          deckWeightTarget: 1.0,
          catRpm: cs.rpm,
          abActive: false,
          superActive: false,
          isMobile: isMobileTouchViewport(),
          isFlightActive: true
        });
        syncDynamicCameraTransform();
        if (Math.random() < 0.45 + cs.rpm * 0.4) {
          const _ax = -Math.cos(p.heading), _ay = -Math.sin(p.heading);
          const _lx = -_ay, _ly = _ax;
          const lat = (Math.random() - 0.5) * 28;
          const sAft = 36 + cs.rpm * 65;
          const sLat = (Math.random() - 0.5) * 38;
          pushParticle({
            x: p.x + _ax * 22 + _lx * lat, y: p.y + _ay * 22 + _ly * lat, plane: 0,
            vx: _ax * sAft + _lx * sLat, vy: _ay * sAft + _ly * sLat,
            life: 0.45 + Math.random() * 0.3, maxLife: 0.75, size: 5 + Math.random() * 5,
            color: cs.rpm > 0.76 ? '#fef3c7' : '#e2e8f0'
          });
        }
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
          if (pt.life <= 0) swapRemove(state.particles, i);
        }
        if (cs.timer >= 5.2) triggerCatapultShot(true);
      }

      function drawCatShotDeckCrewWorld() {
        if (!state || (!state.catShot && state.launchTimer <= 0)) return;
        const cs = state.catShot;
        const isFired = !cs || cs.fired;
        ctx.save();
        ctx.rotate(getFleetTurn());
        // Raised Jet Blast Deflector (JBD) behind Catapult 1!
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-26, 26, 52, 10);
        ctx.strokeRect(-26, 26, 52, 10);
        // Yellow-Shirt Catapult Shooter beside the bow!
        const sx = 34, sy = -18;
        ctx.fillStyle = '#facc15';
        if (isFired) {
          // Iconic one-knee salute pointing down the bow!
          ctx.beginPath(); ctx.arc(sx, sy + 2, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(sx, sy + 2); ctx.lineTo(sx - 4, sy - 10); ctx.stroke();
        } else {
          // Standing spinning arm signal ("Spool up!")
          const armAng = state.time * 12;
          ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(armAng) * 9, sy + Math.sin(armAng) * 9); ctx.stroke();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(sx, sy - 4, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      function drawCatShotOverlay() {
        if (!state || state.mode !== 'catshot' || !state.catShot) return;
        const cs = state.catShot;
        const cm = getCurrentMap();
        const isCarrier = cm.baseType !== 'airbase';
        const gw = Math.min(380, W - 32);
        const gh = 92;
        const gx = W * 0.5 - gw * 0.5;
        const gy = Math.min(H - gh - 42, Math.max(H * 0.72, H * 0.76));

        ctx.save();
        ctx.fillStyle = 'rgba(6, 15, 32, 0.92)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(gx, gy, gw, gh, 14); ctx.fill(); ctx.stroke();

        ctx.font = '900 11px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        fillOutlinedText(isCarrier ? '★ CATAPULT 1 • SPOOL UP & SALUTE ★' : `★ ${cm.baseCall} • SCRAMBLE LAUNCH ★`, W * 0.5, gy + 20, '#fde047', '#000', 3.0);

        const bx = gx + 18, by = gy + 32, bw = gw - 36, bh = 18;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.fill();

        ctx.fillStyle = 'rgba(74, 222, 128, 0.34)';
        ctx.fillRect(bx + bw * 0.55, by + 2, bw * 0.45, bh - 4);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.85)';
        ctx.fillRect(bx + bw * 0.76, by + 1, bw * 0.18, bh - 2);

        const nx = bx + cs.rpm * bw;
        const inGold = cs.rpm >= 0.76 && cs.rpm <= 0.94;
        ctx.fillStyle = inGold ? '#ffffff' : '#38bdf8';
        ctx.fillRect(nx - 3, by - 4, 6, bh + 8);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 1.2;
        ctx.strokeRect(nx - 3, by - 4, 6, bh + 8);

        ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 6); ctx.stroke();

        const pulse = 0.7 + Math.sin(state.time * 12) * 0.3;
        ctx.globalAlpha = pulse;
        ctx.font = '800 10px Orbitron, sans-serif';
        const _catG = getActiveGlyphs();
        const _catKey = _catG.scheme === 'kbm' ? 'TAP OR PRESS SPACE' : `PRESS ${_catG.confirm} OR ${_catG.fire}`;
        fillOutlinedText(inGold ? `▶ FIRE NOW! ${_catKey}! ◀` : `${_catKey} IN THE GOLD ZONE`, W * 0.5, gy + 72, inGold ? '#fde047' : '#bae6fd', '#000', 2.8);
        ctx.restore();
      }

      // ============================================================
      // TEXACO 11 AERIAL REFUELING & UNMARKED OCEAN DISCOVERIES
      // ============================================================
      function updateTexacoAndDiscoveries(dt) {
        const p = state.player;


        // ★ PASS 2: TEXACO 11 (KA-6D AERIAL REFUELING TANKER) & UNMARKED OCEAN DISCOVERIES (ARCADE ONLY)
        if (!(state.storyMode && state.storyMode.active) && state.mode === 'playing') {
          const _pDistNM = Math.hypot(p.x, p.y) / 140;
          const _fuelRatio = p.fuel / Math.max(1, p.maxFuel);

          // 1) TEXACO 11 KA-6D TANKER
          if (state.texacoCd > 0) state.texacoCd = Math.max(0, state.texacoCd - dt);
          if (!state.texaco && state.texacoCd <= 0 && _pDistNM >= 3.4 && (_fuelRatio <= 0.62 || state.time > 55)) {
            const angOff = (Math.random() < 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.34);
            const spawnAng = p.heading + angOff;
            const spawnDist = 660 + Math.random() * 180;
            const tx = p.x + Math.cos(spawnAng) * spawnDist;
            const ty = p.y + Math.sin(spawnAng) * spawnDist;
            state.texaco = {
              x: tx, y: ty,
              angle: p.heading + (Math.random() - 0.5) * 0.35,
              turnRate: (Math.random() < 0.5 ? 1 : -1) * 0.14,
              speed: 118,
              life: 36,
              plugged: false,
              fueledAmt: 0,
              completed: false
            };
            state.texacoCd = 68;
            showBanner('TEXACO 11 (KA-6D): "ON STATION — SIT IN THE BLUE BASKET FOR JP-5!"', 'border-sky-400 text-sky-200');
            AudioFX.armed();
          }
          if (state.texaco) {
            const tx = state.texaco;
            tx.life -= dt;
            tx.angle += tx.turnRate * dt;
            tx.x += Math.cos(tx.angle) * tx.speed * dt;
            tx.y += Math.sin(tx.angle) * tx.speed * dt;
            const bx = tx.x - Math.cos(tx.angle) * 86;
            const by = tx.y - Math.sin(tx.angle) * 86;
            const dBasket = Math.hypot(p.x - bx, p.y - by);
            if (!tx.completed && dBasket < 62) {
              tx.plugged = true;
              const addF = Math.min(p.maxFuel - p.fuel, p.maxFuel * 0.30 * dt);
              p.fuel = Math.min(p.maxFuel, p.fuel + addF);
              tx.fueledAmt += addF;
              if (Math.random() < 0.45) {
                pushParticle({
                  x: bx + (Math.random() - 0.5) * 14, y: by + (Math.random() - 0.5) * 14, plane: p.plane,
                  vx: (p.x - bx) * 2.5, vy: (p.y - by) * 2.5, life: 0.22, maxLife: 0.22, size: 3.2, color: '#38bdf8'
                });
              }
              if (p.fuel >= p.maxFuel * 0.98) {
                tx.completed = true;
                tx.plugged = false;
                tx.speed = 230;
                tx.life = Math.min(tx.life, 3.5);
                state.cargo.credits += 25;
                gainXP(20);
                addFloatingText(p.x, p.y - 36, 'TEXACO 11: TANK FULL! +25 CR', '#38bdf8', 12);
                showBanner('TEXACO 11: "FULL JP-5 — BREAK AWAY & GOOD HUNTING!"', 'border-sky-300 text-sky-200');
                AudioFX.levelUp();
              }
            } else {
              tx.plugged = false;
            }
            if (tx.life <= 0) state.texaco = null;
          }

          // 2) UNMARKED OCEAN DISCOVERIES (Ocean & Coastal Pacific theaters, strictly forward/flanking cone over water!)
          state.inSquall = false;
          const _isOceanTheater = getCurrentMap().baseType !== 'airbase' || getCurrentMap().id === 'coronado' || getCurrentMap().id === 'pax_river';
          if (_isOceanTheater) {
            if (state.discoveryCd > 0) state.discoveryCd = Math.max(0, state.discoveryCd - dt);
            if (state.discoveryCd <= 0 && state.discoveries.length < 2 && _pDistNM >= 3.6) {
              const pd = getSelectedPilotData();
              const canMystery = !!(pd && !pd.mysteryFound && _pDistNM >= 5.2 && !state.discoveries.some(d => d.kind === 'mystery'));
              const pool = ['raft', 'trawler', 'squall'];
              if (canMystery && Math.random() < 0.30) pool.push('mystery', 'mystery');
              const pick = pool[Math.floor(Math.random() * pool.length)];
              const coneAng = p.heading + (Math.random() - 0.5) * 1.65; // ±47° forward/flanking arc!
              const sDist = 920 + Math.random() * 580;
              const dx = p.x + Math.cos(coneAng) * sDist;
              const dy = p.y + Math.sin(coneAng) * sDist;
              if (Math.hypot(dx, dy) > SAFE_ZONE_PX + 280 && (pick === 'squall' || isOceanAt(dx, dy))) {
                state.discoveries.push({
                  kind: pick,
                  x: dx, y: dy,
                  vx: pick === 'trawler' ? (Math.random() - 0.5) * 22 : (pick === 'squall' ? (state.wind ? state.wind.vx * 0.35 : 8) : 0),
                  vy: pick === 'trawler' ? (Math.random() - 0.5) * 22 : (pick === 'squall' ? (state.wind ? state.wind.vy * 0.35 : 14) : 0),
                  heading: Math.random() * Math.PI * 2,
                  r: pick === 'squall' ? 235 : (pick === 'trawler' ? 38 : 34),
                  hp: pick === 'trawler' ? 145 : 1,
                  maxHp: pick === 'trawler' ? 145 : 1,
                  hitFlash: 0,
                  progress: 0,
                  rescued: false,
                  heliTimer: 0,
                  life: 75,
                  phase: Math.random() * 10
                });
                state.discoveryCd = 24 + Math.random() * 14;
              }
            }

            for (let di = state.discoveries.length - 1; di >= 0; di--) {
              const d = state.discoveries[di];
              d.life -= dt;
              d.x += (d.vx || 0) * dt;
              d.y += (d.vy || 0) * dt;
              if (d.hitFlash > 0) d.hitFlash = Math.max(0, d.hitFlash - dt);
              const distP = Math.hypot(p.x - d.x, p.y - d.y);

              if (d.kind === 'raft') {
                if (!d.rescued && distP < 118) {
                  d.progress += dt / 1.1;
                  if (d.progress >= 1) {
                    d.rescued = true;
                    d.heliTimer = 2.6;
                    state.cargo.credits += 95;
                    gainXP(60);
                    bankMissionCareerXP(45);
                    AudioFX.levelUp();
                    addFloatingText(d.x, d.y - 34, 'CSAR RESCUE! +95 CR', '#4ade80', 13);
                    showBanner('CSAR PICKUP COMPLETE — SEA KING HOISTING DOWNED AVIATOR! (+95 CR)', 'border-emerald-400 text-emerald-200');
                  }
                } else if (!d.rescued) {
                  d.progress = Math.max(0, d.progress - dt * 0.45);
                } else {
                  d.heliTimer -= dt;
                  if (d.heliTimer <= 0) d.life = 0;
                }
              } else if (d.kind === 'squall') {
                if (distP < d.r) {
                  state.inSquall = true;
                  state.screenShake = Math.max(state.screenShake, 1.35);
                }
              } else if (d.kind === 'mystery') {
                if (!d.rescued && distP < 126) {
                  d.progress += dt / 1.25;
                  if (d.progress >= 1) {
                    d.rescued = true;
                    const pdM = getSelectedPilotData();
                    if (pdM) { pdM.mysteryFound = true; saveProfile(); }
                    state.cargo.credits += 250;
                    state.cargo.intel += 3;
                    gainXP(120);
                    bankMissionCareerXP(150);
                    spawnRing(d.x, d.y, '#34d399', 18, 220, 0);
                    spawnRing(d.x, d.y, '#38bdf8', 12, 160, 0);
                    AudioFX.levelUp();
                    addFloatingText(d.x, d.y - 36, 'CLASSIFIED CONTACT! +250 CR +3 INTEL', '#34d399', 13);
                    showBanner('★ CLASSIFIED DISCOVERY LOGGED — SILENT ANOMALY SCANNED! (+250 CR • +3 INTEL) ★', 'border-emerald-300 text-emerald-200');
                    d.life = 0.6;
                  }
                } else if (!d.rescued) {
                  d.progress = Math.max(0, d.progress - dt * 0.4);
                }
              }

              if (d.life <= 0 || distP > 3400) {
                state.discoveries.splice(di, 1);
              }
            }
          }
        }
      }

      function update(dt) {
        if (!state) return;
        if (state.mode === 'story_cutscene') { updateStoryCutscene(dt); return; }
        if (state.wind) {
          const w = state.wind;
          const wt = state.time + w.seed;
          // Lively, realistic carrier flight-ops wind: shifts smoothly ±18° around South while breathing 15–30 kts!
          w.angle = Math.PI * 0.5 + Math.sin(wt * 0.14) * 0.23 + Math.cos(wt * 0.061) * 0.09;
          w.knots = 22 + Math.sin(wt * 0.19 + 1.1) * 5.5 + Math.cos(wt * 0.073) * 2.5; // ~14–30 kts
          w.speed = w.knots * 1.95; // ~28–58 px/s so clouds, whitecaps & smoke visibly flow downwind!
          w.vx = Math.cos(w.angle) * w.speed;
          w.vy = Math.sin(w.angle) * w.speed;
          w.offsetX += w.vx * dt;
          w.offsetY += w.vy * dt;
          // True steaming vector opposite the fleet's into-the-wind heading (so water streams straight past the bows!)
          w.steamOffX = (w.steamOffX || 0) + Math.cos(w.angle) * 54 * dt;
          w.steamOffY = (w.steamOffY || 0) + Math.sin(w.angle) * 54 * dt;
        }
        if (state.mode === 'minigame_ninja') { updateNinjaMiniGame(dt); return; }
        if (state.mode === 'minigame_volleyball') { updateVolleyballMiniGame(dt); return; }
        if (state.mode === 'minigame_oclub') { updateOClubMiniGame(dt); return; }
        if (state.mode === 'catshot') { updateCatShot(dt); return; }
        if (state.mode === 'towerBuzz' && state.towerBuzz) {
          state.time += dt;
          state.towerBuzz.timer += dt;
          const tb = state.towerBuzz;
          if (!tb.boomPlayed && tb.timer >= 0.85) {
            tb.boomPlayed = true;
            state.screenShake = 18;
            AudioFX.superIgnite();
            AudioFX.goingBallistic(getSelectedAircraftCfg().id);
          }
          if (!tb.spillPlayed && tb.timer >= 1.55) {
            tb.spillPlayed = true;
            AudioFX.explode(false);
          }
          state.screenShake = Math.max(0, state.screenShake - dt * 16);
          if (tb.timer >= 4.1) {
            finishTowerBuzz();
          }
          return;
        }
        if (state.mode === 'csar' && state.csar) {
          state.time += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 24);
          const c = state.csar;
          c.timer += dt; c.heli.rotorAngle += dt * 24; c.rotorTimer -= dt;

          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i]; pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vx *= 0.95; pt.vy *= 0.95;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
            const ft = state.floatingTexts[i]; ft.life -= dt; ft.y -= 28 * dt;
            if (ft.life <= 0) swapRemove(state.floatingTexts, i);
          }

          for (const pl of c.pilots) {
            if (!pl.rescued) { pl.x += pl.vx * dt; pl.y += pl.vy * dt; pl.vx *= 0.96; pl.vy *= 0.96; }
          }
          const midX = (c.pilots[0].x + c.pilots[1].x) * 0.5;
          const midY = (c.pilots[0].y + c.pilots[1].y) * 0.5;

          if (c.phase === 'eject' && c.timer >= 1.1) {
            c.phase = 'inbound';
            addFloatingText(midX, midY - 30, '🚁 SH-3 SEA KING INBOUND!', '#fde047', 12);
          } else if (c.phase === 'inbound') {
            if (c.rotorTimer <= 0) { c.rotorTimer = 0.14; AudioFX.heliRotor(); }
            const dx = midX - c.heli.x, dy = midY - c.heli.y, d = Math.hypot(dx, dy) || 1;
            c.heli.heading = Math.atan2(dy, dx);
            c.heli.x += (dx / d) * 290 * dt; c.heli.y += (dy / d) * 290 * dt;
            state.camX += (midX - state.camX) * Math.min(1, dt * 4);
            state.camY += (midY - state.camY) * Math.min(1, dt * 4);
            if (d < 22) {
              c.phase = 'hoist'; c.timer = 0;
              addFloatingText(midX, midY - 36, 'RESCUE HOIST — GOT MAVERICK & GOOSE!', '#4ade80', 11);
              AudioFX.coinLoot();
            }
          } else if (c.phase === 'hoist') {
            if (c.rotorTimer <= 0) { c.rotorTimer = 0.15; AudioFX.heliRotor(); }
            for (const pl of c.pilots) {
              pl.x += (c.heli.x - pl.x) * Math.min(1, dt * 5);
              pl.y += (c.heli.y - pl.y) * Math.min(1, dt * 5);
            }
            if (c.timer >= 1.05) {
              c.pilots.forEach(pl => pl.rescued = true);
              c.phase = 'rtb'; c.timer = 0;
              addFloatingText(c.heli.x, c.heli.y - 36, `RTB → ${getCurrentMap().baseCall}!`, '#38bdf8', 12);
            }
          } else if (c.phase === 'rtb') {
            if (c.rotorTimer <= 0) { c.rotorTimer = 0.14; AudioFX.heliRotor(); }
            const dx = -c.heli.x, dy = -c.heli.y, d = Math.hypot(dx, dy) || 1;
            c.heli.heading = Math.atan2(dy, dx);
            c.heli.x += (dx / d) * 340 * dt; c.heli.y += (dy / d) * 340 * dt;
            state.camX += (c.heli.x - state.camX) * Math.min(1, dt * 5);
            state.camY += (c.heli.y - state.camY) * Math.min(1, dt * 5);
            if (c.timer >= 1.45 || d < 45) {
              state.csar = null;
              triggerGameOver();
            }
          }
          return;
        }
        if (state.mode === 'boss_death_cinematic' && state.bearDeathSeq) {
          const seq = state.bearDeathSeq;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 16);

          const pose = computeBearDeathPose(seq);
          // Smoothly track the Bear as it spirals into the ocean and settles
          const focusX = pose.phase === 'ditched_reveal' || pose.phase === 'splash' ? pose.crashX : pose.x;
          const focusY = pose.phase === 'ditched_reveal' || pose.phase === 'splash' ? pose.crashY : pose.y;
          state.camX += (focusX - state.camX) * Math.min(1, dt * 4.2);
          state.camY += (focusY - state.camY) * Math.min(1, dt * 4.2);

          if (pose.phase === 'breakup' || pose.phase === 'spiral') {
            seq.expTimer -= dt;
            if (seq.expTimer <= 0) {
              seq.expTimer = pose.phase === 'breakup' ? 0.34 : 0.65;
              const spread = 85 * pose.scale;
              const ex = pose.x + (Math.random() - 0.5) * spread;
              const ey = pose.y + (Math.random() - 0.5) * spread;
              spawnExplosion(ex, ey, 1, Math.random() < 0.5 ? '#f97316' : '#fde047', 16, pose.phase === 'breakup');
              if (pose.phase === 'breakup') {
                AudioFX.explode(false);
                state.screenShake = Math.max(state.screenShake, 10);
              }
            }
            seq.smokeTimer -= dt;
            if (seq.smokeTimer <= 0) {
              seq.smokeTimer = 0.055;
              pushParticle({
                kind: 'smoke', variant: Math.floor(Math.random() * 3),
                x: pose.x + (Math.random() - 0.5) * 28 * pose.scale,
                y: pose.y + (Math.random() - 0.5) * 28 * pose.scale,
                plane: 1,
                vx: (Math.random() - 0.5) * 24,
                vy: (Math.random() - 0.5) * 24,
                life: 1.15, maxLife: 1.15,
                size: (26 + Math.random() * 14) * Math.max(0.45, pose.scale),
                grow: 1.55,
                color: '#1e293b'
              });
            }
          } else if (pose.phase === 'splash' && !seq.splashPlayed) {
            seq.splashPlayed = true;
            AudioFX.waterSplash();
            state.screenShake = Math.max(state.screenShake, 12);
            spawnRing(pose.crashX, pose.crashY, '#e0f2fe', 20, 185, 0);
            spawnRing(pose.crashX, pose.crashY, '#7dd3fc', 12, 130, 0);
          }

          // Tick active particles & shockwaves smoothly during the cinematic pause
          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            pt.vx *= 0.96; pt.vy *= 0.96;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.shockwaves.length - 1; i >= 0; i--) {
            const sw = state.shockwaves[i];
            sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10);
            if (sw.life <= 0) swapRemove(state.shockwaves, i);
          }

          if (seq.elapsed >= seq.duration) {
            finishBearDeathCinematic();
          }
          return;
        }
        if (state.mode === 'boss_death_cinematic' && state.sokolDeathSeq) {
          const seq = state.sokolDeathSeq;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 16);

          const pose = computeSokolDeathPose(seq);
          state.rasputinTintAlpha = pose.crimsonAlpha * 0.75;
          const focusX = pose.phase === 'sunk_reveal' || pose.phase === 'splash' ? pose.wreckX : pose.x;
          const focusY = pose.phase === 'sunk_reveal' || pose.phase === 'splash' ? pose.wreckY : pose.y;
          state.camX += (focusX - state.camX) * Math.min(1, dt * 4.2);
          state.camY += (focusY - state.camY) * Math.min(1, dt * 4.2);

          if (pose.phase === 'breakup' || pose.phase === 'capsize') {
            seq.expTimer -= dt;
            if (seq.expTimer <= 0) {
              seq.expTimer = pose.phase === 'breakup' ? 0.34 : 0.62;
              const spread = 95 * pose.scale;
              const ex = pose.x + (Math.random() - 0.5) * spread;
              const ey = pose.y + (Math.random() - 0.5) * spread;
              const expCol = pose.phase === 'breakup' && Math.random() < 0.55 ? '#ef4444' : (Math.random() < 0.5 ? '#f97316' : '#fde047');
              spawnExplosion(ex, ey, 0, expCol, 18, pose.phase === 'breakup');
              if (pose.phase === 'breakup') {
                AudioFX.explode(false);
                state.screenShake = Math.max(state.screenShake, 10);
              }
            }
            seq.smokeTimer -= dt;
            if (seq.smokeTimer <= 0) {
              seq.smokeTimer = 0.055;
              pushParticle({
                kind: 'smoke', variant: Math.floor(Math.random() * 3),
                x: pose.x + (Math.random() - 0.5) * 42 * pose.scale,
                y: pose.y + (Math.random() - 0.5) * 42 * pose.scale,
                plane: 0,
                vx: (Math.random() - 0.5) * 28,
                vy: (Math.random() - 0.5) * 28,
                life: 1.15, maxLife: 1.15,
                size: (26 + Math.random() * 14) * Math.max(0.55, pose.scale),
                grow: 1.55,
                color: pose.crimsonAlpha > 0.25 ? '#7f1d1d' : '#1e293b'
              });
            }
          } else if (pose.phase === 'splash' && !seq.splashPlayed) {
            seq.splashPlayed = true;
            AudioFX.waterSplash();
            state.screenShake = Math.max(state.screenShake, 13);
            spawnRing(pose.wreckX, pose.wreckY, '#e0f2fe', 24, 210, 0);
            spawnRing(pose.wreckX, pose.wreckY, '#7dd3fc', 14, 145, 0);
          }

          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            pt.vx *= 0.96; pt.vy *= 0.96;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.shockwaves.length - 1; i >= 0; i--) {
            const sw = state.shockwaves[i];
            sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10);
            if (sw.life <= 0) swapRemove(state.shockwaves, i);
          }

          if (seq.elapsed >= seq.duration) {
            finishSokolDeathCinematic();
          }
          return;
        }
        if (state.mode === 'boss_death_cinematic' && state.vlastitelDeathSeq) {
          const seq = state.vlastitelDeathSeq;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 16);

          const pose = computeVlastitelDeathPose(seq);
          const focusX = (pose.phase === 'wreck_reveal' || pose.phase === 'splash') ? pose.wreckX : pose.x;
          const focusY = (pose.phase === 'wreck_reveal' || pose.phase === 'splash') ? pose.wreckY : pose.y;
          state.camX += (focusX - state.camX) * Math.min(1, dt * 4.2);
          state.camY += (focusY - state.camY) * Math.min(1, dt * 4.2);

          if (pose.phase === 'breakup' || pose.phase === 'plunge') {
            seq.expTimer -= dt;
            if (seq.expTimer <= 0) {
              seq.expTimer = pose.phase === 'breakup' ? 0.28 : 0.56;
              const spread = 120 * pose.scale;
              const ex = pose.x + (Math.random() - 0.5) * spread;
              const ey = pose.y + (Math.random() - 0.5) * spread;
              const expCol = Math.random() < 0.45 ? '#38bdf8' : (Math.random() < 0.5 ? '#f97316' : '#fde047');
              spawnExplosion(ex, ey, 1, expCol, 20, pose.phase === 'breakup');
              if (pose.phase === 'breakup') {
                AudioFX.explode(false);
                state.screenShake = Math.max(state.screenShake, 12);
              }
            }
            seq.smokeTimer -= dt;
            if (seq.smokeTimer <= 0) {
              seq.smokeTimer = 0.05;
              pushParticle({
                kind: 'smoke', variant: Math.floor(Math.random() * 3),
                x: pose.x + (Math.random() - 0.5) * 52 * pose.scale,
                y: pose.y + (Math.random() - 0.5) * 52 * pose.scale,
                plane: 1,
                vx: (Math.random() - 0.5) * 32,
                vy: (Math.random() - 0.5) * 32,
                life: 1.2, maxLife: 1.2,
                size: (28 + Math.random() * 14) * Math.max(0.5, pose.scale),
                grow: 1.55,
                color: '#1e293b'
              });
            }
          } else if (pose.phase === 'splash' && !seq.splashPlayed) {
            seq.splashPlayed = true;
            AudioFX.waterSplash();
            state.screenShake = Math.max(state.screenShake, 15);
            spawnRing(pose.wreckX, pose.wreckY, '#e0f2fe', 26, 235, 0);
            spawnRing(pose.wreckX, pose.wreckY, '#38bdf8', 14, 165, 0);
          }

          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            pt.vx *= 0.96; pt.vy *= 0.96;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.shockwaves.length - 1; i >= 0; i--) {
            const sw = state.shockwaves[i];
            sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10);
            if (sw.life <= 0) swapRemove(state.shockwaves, i);
          }

          if (seq.elapsed >= seq.duration) {
            finishVlastitelDeathCinematic();
          }
          return;
        }
        if (state.mode === 'boss_death_cinematic' && state.zubrDeathSeq) {
          const seq = state.zubrDeathSeq;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 16);

          const pose = computeZubrDeathPose(seq);
          state.camX += (pose.x - state.camX) * Math.min(1, dt * 4.2);
          state.camY += (pose.y - state.camY) * Math.min(1, dt * 4.2);

          if (pose.phase === 'rupture' || pose.phase === 'collapse') {
            seq.expTimer -= dt;
            if (seq.expTimer <= 0) {
              seq.expTimer = pose.phase === 'rupture' ? 0.28 : 0.52;
              const spread = 135 * pose.scale;
              const ex = pose.x + (Math.random() - 0.5) * spread;
              const ey = pose.y + (Math.random() - 0.5) * spread;
              const expCol = Math.random() < 0.45 ? '#fde047' : '#f97316';
              spawnExplosion(ex, ey, 0, expCol, 22, pose.phase === 'rupture');
              if (pose.phase === 'rupture') {
                AudioFX.explode(false);
                state.screenShake = Math.max(state.screenShake, 12);
              }
            }
            seq.smokeTimer -= dt;
            if (seq.smokeTimer <= 0) {
              seq.smokeTimer = 0.05;
              pushParticle({
                kind: 'smoke', variant: Math.floor(Math.random() * 3),
                x: pose.x + (Math.random() - 0.5) * 68 * pose.scale,
                y: pose.y + (Math.random() - 0.5) * 68 * pose.scale,
                plane: 0,
                vx: (Math.random() - 0.5) * 35,
                vy: (Math.random() - 0.5) * 35,
                life: 1.15, maxLife: 1.15,
                size: (28 + Math.random() * 14) * Math.max(0.5, pose.scale),
                grow: 1.5,
                color: '#1e293b'
              });
            }
          }
          if (pose.phase === 'collapse' && !seq.collapsePlayed) {
            seq.collapsePlayed = true;
            AudioFX.waterSplash();
            state.screenShake = Math.max(state.screenShake, 16);
            spawnRing(pose.wreckX, pose.wreckY, '#e0f2fe', 26, 260, 0);
            spawnRing(pose.wreckX, pose.wreckY, '#38bdf8', 14, 185, 0);
          }

          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            pt.vx *= 0.96; pt.vy *= 0.96;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.shockwaves.length - 1; i >= 0; i--) {
            const sw = state.shockwaves[i];
            sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10);
            if (sw.life <= 0) swapRemove(state.shockwaves, i);
          }

          if (seq.elapsed >= seq.duration) {
            finishZubrDeathCinematic();
          }
          return;
        }
        if (state.mode === 'boss_death_cinematic' && state.ekranoplanDeathSeq) {
          const seq = state.ekranoplanDeathSeq;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 16);

          const pose = computeEkranoplanDeathPose(seq);
          state.camX += (pose.x - state.camX) * Math.min(1, dt * 4.2);
          state.camY += (pose.y - state.camY) * Math.min(1, dt * 4.2);

          if (pose.phase === 'breakup' || pose.phase === 'splash') {
            seq.expTimer -= dt;
            if (seq.expTimer <= 0) {
              seq.expTimer = pose.phase === 'breakup' ? 0.26 : 0.48;
              const spread = 165 * pose.scale;
              const ex = pose.x + (Math.random() - 0.5) * spread;
              const ey = pose.y + (Math.random() - 0.5) * spread;
              const expCol = seq.variant === 'be2500'
                ? (Math.random() < 0.5 ? '#38bdf8' : '#e0f2fe')
                : (Math.random() < 0.5 ? '#fde047' : '#f97316');
              spawnExplosion(ex, ey, 0, expCol, 24, pose.phase === 'breakup');
              if (pose.phase === 'breakup') {
                AudioFX.explode(false);
                state.screenShake = Math.max(state.screenShake, 13);
              }
            }
            seq.smokeTimer -= dt;
            if (seq.smokeTimer <= 0) {
              seq.smokeTimer = 0.05;
              pushParticle({
                kind: 'smoke', variant: Math.floor(Math.random() * 3),
                x: pose.x + (Math.random() - 0.5) * 85 * pose.scale,
                y: pose.y + (Math.random() - 0.5) * 85 * pose.scale,
                plane: 0,
                vx: (Math.random() - 0.5) * 38,
                vy: (Math.random() - 0.5) * 38,
                life: 1.2, maxLife: 1.2,
                size: (30 + Math.random() * 16) * Math.max(0.5, pose.scale),
                grow: 1.55,
                color: '#1e293b'
              });
            }
          }
          if (pose.phase === 'splash' && !seq.splashPlayed) {
            seq.splashPlayed = true;
            AudioFX.waterSplash();
            state.screenShake = Math.max(state.screenShake, 18);
            spawnRing(pose.wreckX, pose.wreckY, '#e0f2fe', 28, 310, 0);
            spawnRing(pose.wreckX, pose.wreckY, '#38bdf8', 16, 220, 0);
          }

          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            pt.vx *= 0.96; pt.vy *= 0.96;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.shockwaves.length - 1; i >= 0; i--) {
            const sw = state.shockwaves[i];
            sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10);
            if (sw.life <= 0) swapRemove(state.shockwaves, i);
          }

          if (seq.elapsed >= seq.duration) {
            finishEkranoplanDeathCinematic();
          }
          return;
        }
        if (state.mode === 'boss_enrage_transform' && state.bossEnrageSeq) {
          const seq = state.bossEnrageSeq;
          const boss = seq.boss;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 18);

          const tf = computeEnrageTransformState(seq.elapsed, seq.duration);
          if (boss) {
            boss._enrageTransform = tf;
            // Nudge camera gently toward the transforming boss so the flash is unmistakable
            const p = state.player;
            const focusX = p ? (p.x * 0.40 + boss.x * 0.60) : boss.x;
            const focusY = p ? (p.y * 0.40 + boss.y * 0.60) : boss.y;
            state.camX += (focusX - state.camX) * Math.min(1, dt * 5.5);
            state.camY += (focusY - state.camY) * Math.min(1, dt * 5.5);
            if (seq.kind === 'sokol') {
              state.rasputinTintAlpha = Math.min(1, tf.progress * (tf.showEnraged ? 1.0 : 0.42));
            }
            if (tf.showEnraged && !seq.lastShowEnraged) {
              state.screenShake = Math.max(state.screenShake, 7 + tf.progress * 7);
              spawnRing(boss.x, boss.y, '#ef4444', 20, 210 + tf.progress * 110, boss.plane);
            }
            seq.lastShowEnraged = tf.showEnraged;
          }

          for (let i = state.particles.length - 1; i >= 0; i--) {
            const pt = state.particles[i];
            pt.life -= dt;
            pt.x += pt.vx * dt; pt.y += pt.vy * dt;
            pt.vx *= 0.96; pt.vy *= 0.96;
            if (pt.life <= 0) swapRemove(state.particles, i);
          }
          for (let i = state.shockwaves.length - 1; i >= 0; i--) {
            const sw = state.shockwaves[i];
            sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 10);
            if (sw.life <= 0) swapRemove(state.shockwaves, i);
          }

          if (seq.elapsed >= seq.duration) {
            if (boss) {
              boss._enrageTransform = null;
              spawnRing(boss.x, boss.y, '#ef4444', 28, 340, boss.plane);
              spawnRing(boss.x, boss.y, '#fef08a', 18, 250, boss.plane);
            }
            state.screenShake = Math.max(state.screenShake, 18);
            AudioFX.bossPhaseHorn();
            state.bossEnrageSeq = null;
            state.mode = 'playing';
          }
          return;
        }
        if (state.mode !== 'playing') {
          state.time += dt;
          if (state.mode === 'title' && state.player) {
            const _ftTitle = getFleetTurn();
            state.player.heading = -Math.PI / 2 + _ftTitle;
          }
          if (state.mode === 'radiocomm' && state.radioCamFocus) {
            const rf = state.radioCamFocus;
            if (rf.type === 'vertrep') {
              // Pan smoothly back to Carrier / NASNI and animate SH-3H Sea King lifting off deck onto station!
              state.camX += (rf.x - state.camX) * Math.min(1, dt * 4.5);
              state.camY += (rf.y - state.camY) * Math.min(1, dt * 4.5);
              if (state.vertrepPos && state.vertrepPos.t < 1) {
                state.vertrepPos.t = Math.min(1, state.vertrepPos.t + dt * 0.42);
                const ease = 1 - Math.pow(1 - state.vertrepPos.t, 3);
                state.vertrepPos.x = 0 + (250 - 0) * ease;
                state.vertrepPos.y = 18 + (-95 - 18) * ease;
              }
            } else if (rf.type === 'skyhook' && state.skyhook) {
              const midX = (state.player.x + state.skyhook.x) * 0.5;
              const midY = (state.player.y + state.skyhook.y) * 0.5;
              state.camX += (midX - state.camX) * Math.min(1, dt * 3.8);
              state.camY += (midY - state.camY) * Math.min(1, dt * 3.8);
            }
          }
          return;
        }

        const p = state.player;
        state.time += dt;
        state.screenShake = Math.max(0, state.screenShake - dt * 28);

        // Weakspot Glint Crit & Staggered Domino AoE Wave (with 45ms impact hitstop!)
        const _glintStep = stepWeakspotGlintState(weakspotGlint, dt, {
          enemies: state.enemies,
          playerX: p.x,
          playerY: p.y,
          playerPlane: p.plane,
          camX: state.camX,
          camY: state.camY,
          viewW: W,
          viewH: H,
          isSuper: p.superActive,
          allowSpawn: true
        });
        if (_glintStep.spawnedGlint) {
          AudioFX.glintCue(_glintStep.spawnedGlint.pan);
        }
        if (_glintStep.firedHops.length > 0) {
          const splashR = WEAKSPOT_GLINT_CFG.splashDamageRadiusPx;
          const splashRSq = splashR * splashR;
          for (let hi = 0; hi < _glintStep.firedHops.length; hi++) {
            const hop = _glintStep.firedHops[hi];
            AudioFX.glintDetonate(hop.hopIdx, hop.pan);
            state.screenShake = Math.max(state.screenShake, 7.5);
            if (hop.target && hop.target.hp > 0) {
              const preH = hop.target.hp;
              damageEnemy(hop.target, hop.baseDmg, true, 'glint');
              if (preH > 0 && hop.target.hp <= 0) weakspotGlint.stats.chainKills++;
            }
            // Secondary AoE shockwave splash around each domino node
            for (let ei = state.enemies.length - 1; ei >= 0; ei--) {
              const other = state.enemies[ei];
              if (!other || other.hp <= 0 || other === hop.target || other.plane !== hop.plane) continue;
              const dx = other.x - hop.x;
              const dy = other.y - hop.y;
              if (dx * dx + dy * dy <= splashRSq) {
                const preO = other.hp;
                damageEnemy(other, Math.round(hop.baseDmg * 0.58), true, 'glint');
                if (preO > 0 && other.hp <= 0) weakspotGlint.stats.chainKills++;
              }
            }
            spawnRing(hop.x, hop.y, hop.hopIdx % 2 === 0 ? '#38bdf8' : '#fef08a', 8, 108, hop.plane);
            addFloatingText(hop.x, hop.y - 20, `CHAIN ×${hop.hopIdx + 1}!`, hop.hopIdx % 2 === 0 ? '#7dd3fc' : '#fde047', 11);
            for (let sp = 0; sp < 10; sp++) {
              const sa = (Math.PI * 2 * sp) / 10 + Math.random() * 0.3;
              const spd = 110 + Math.random() * 170;
              pushParticle({
                x: hop.x, y: hop.y, plane: hop.plane,
                vx: Math.cos(sa) * spd, vy: Math.sin(sa) * spd,
                life: 0.28, maxLife: 0.28, size: 3.6,
                color: sp % 2 === 0 ? '#fef08a' : '#38bdf8'
              });
            }
            if (hasPixi()) {
              pixiVfx.spawnBurst({ kind: 'flash', x: hop.x, y: hop.y, plane: hop.plane, color: hop.hopIdx % 2 === 0 ? '#38bdf8' : '#fde047', radius: 74, life: 0.24 });
            }
          }
        }
        if (_glintStep.inHitstop) {
          return;
        }

        const distNM = Math.hypot(p.x, p.y) / 140;
        state.maxDistNM = Math.max(state.maxDistNM, distNM);
        const threat = getEffectiveThreatInfo(distNM);

        // Announce Threat Zone transitions as you fly further out!
        if (threat.lvl !== state.lastThreatLvl) {
          const deeper = threat.lvl > state.lastThreatLvl;
          state.lastThreatLvl = threat.lvl;
          if (deeper) {
            showBanner(`⚠ ENTERING ${threat.name} • LOOT ${threat.lootMult.toFixed(1)}×! ⚠`, 'border-rose-400 text-amber-300');
            // ZONE 2 UNLOCK: SH-3H Sea King VERTREP launches off the Carrier / NASNI deck onto starboard station!
            if (!(state.storyMode && state.storyMode.active) && threat.lvl >= 2 && !sessionUnlocks.vertrep) {
              sessionUnlocks.vertrep = true;
              state.vertrepPos = { x: 0, y: 18, t: 0 };
              state.radioCamFocus = { type: 'vertrep', x: 115, y: -35, savedCamX: state.camX, savedCamY: state.camY };
              const _cs = getSelectedPilotCfg().callsign;
              const _baseNm = getCurrentMap().baseCall;
              queueInstructorNote(
                'hollywood',
                `UHF 277.8 • AIR BOSS (${_baseNm})`,
                `"${_cs}, Air Boss! Plane Guard 61 Sea King just lifted off the deck onto starboard VERTREP station. Swing over its emerald ring at any altitude to bank cargo and grab fuel mid-flight—no landing required!"`,
                '★ UNLOCKED: SEA KING VERTREP FLYOVER BANKING (NEAR BASE) ★',
                true
              );
            }
            // ZONE 4 (FINAL ZONE) UNLOCK: KC-130F "SKYKING 01" Mid-Air Extraction!
            if (threat.lvl >= 4 && !sessionUnlocks.skyhook) {
              sessionUnlocks.skyhook = true;
              const crossAng = p.heading + 0.45;
              state.skyhook = {
                x: p.x + Math.cos(p.heading) * 145 - Math.cos(crossAng) * 90,
                y: p.y + Math.sin(p.heading) * 145 - Math.sin(crossAng) * 90,
                angle: crossAng, speed: 122, plane: p.plane, life: 26, extracted: false
              };
              state.skyhookCd = 0;
              state.radioCamFocus = { type: 'skyhook', savedCamX: state.camX, savedCamY: state.camY };
              queueInstructorNote(
                'viper',
                'UHF 311.0 • KC-130F "SKYKING 01"',
                `"Skyking 01 checking in over Black-Ops airspace! You're too deep to RTB—press R or tap SKYHOOK anytime you're hauling cargo. Fly through our trailing gold Fulton ring to bank loot and refuel mid-air!"`,
                '★ UNLOCKED: KC-130F SKYKING MID-AIR EXTRACTION (PRESS R) ★',
                true
              );
            }
          } else if (threat.lvl === 0) {
            showBanner(sessionUnlocks.altitude ? '⚓ HOME PERIMETER — DROP TO HARD DECK TO LAND!' : '⚓ HOME PERIMETER — FLY OVER BASE TO BANK CARGO!', 'border-emerald-400 text-emerald-300');
          }
        }

        // Session Progression & UHF Instructor Radio Comm Timer
        tickRadioComm(dt);
        if (threat.lvl > 0 || state.enemies.length > 0) {
          sessionCombatSec += dt;
        }

        // Top Gun 90s MIDI Score (tempos up slightly in deeper Threat Zones!)
        AudioFX.tickMidiScore(dt, p.superActive, threat.lvl);

        if (state.bannerTimer > 0) {
          state.bannerTimer -= dt;
          if (state.bannerTimer <= 0) {
            bannerToast.classList.add('opacity-0', '-translate-y-2');
            bannerToast.classList.remove('opacity-100', 'translate-y-0');
          }
        }

        // 360° Flight Controls (or initial Catapult 1 Steam Launch Boost!)
        const _ac = getSelectedAircraftCfg();
        const _pcSpd = getSelectedPilotCfg().speedMult || 1.0;
        const _ptMov = getPilotTalentBonuses();
        if (p.overdriveTimer > 0) p.overdriveTimer = Math.max(0, p.overdriveTimer - dt);
        if (p.retaliateTimer > 0) p.retaliateTimer = Math.max(0, p.retaliateTimer - dt);
        if (p.lvlOverchargeTimer > 0) p.lvlOverchargeTimer = Math.max(0, p.lvlOverchargeTimer - dt);
        if (p.streakShieldCd > 0) p.streakShieldCd = Math.max(0, p.streakShieldCd - dt);
        if ((state.empJamTimer || 0) > 0) state.empJamTimer = Math.max(0, state.empJamTimer - dt);
        // SR-71A Blackbird Afterburner Supersonic Shock-Cone Wake!
        if (_ac.hasSonicWake && (p.abActive || p.superActive)) {
          p.sonicWakeCd = (p.sonicWakeCd || 0) - dt;
          if (p.sonicWakeCd <= 0) {
            p.sonicWakeCd = 0.14;
            const wx = p.x - Math.cos(p.heading) * 30;
            const wy = p.y - Math.sin(p.heading) * 30;
            spawnRing(wx, wy, '#38bdf8', 10, 115, p.plane);
            for (let bi = state.enemyBullets.length - 1; bi >= 0; bi--) {
              const eb = state.enemyBullets[bi];
              const bdx = eb.x - wx, bdy = eb.y - wy;
              if (bdx * bdx + bdy * bdy < 110 * 110) swapRemove(state.enemyBullets, bi);
            }
            for (const en of state.enemies) {
              if (en.hp > 0 && en.plane === p.plane) {
                const edx = en.x - wx, edy = en.y - wy;
                if (edx * edx + edy * edy < 120 * 120) damageEnemy(en, 38 + p.level * 6, true, 'gun');
              }
            }
          }
        }
        if (state.catBoostTimer > 0) { state.catBoostTimer -= dt; if (state.catBoostTimer <= 0) state.catBoostMult = 1.0; }
        const _snowSpd = _ptMov.creditSnowball ? (1 + Math.min(0.30, Math.floor((state.cargo.credits || 0) / 100) * 0.02)) : 1.0;
        const _lowSpd = (p.hp < p.maxHp * 0.50) ? _ptMov.lowHpSpeedMult : 1.0;
        const _ovSpd = (p.overdriveTimer > 0 ? 1.25 : 1.0) * (p.lvlOverchargeTimer > 0 ? 1.30 : 1.0);
        const _rfxSpd = state.relicFx;
        const _relSpd = (hasRelicOpt('napalm_wake') ? 1.15 : 1.0) * (hasRelicOpt('swing_wing_fury') ? 1.20 : 1.0) * (hasRelicOpt('zero_g_drift') ? 1.35 : 1.0) * (_rfxSpd && _rfxSpd.phaseDashTimer > 0 ? 1.55 : 1.0) * (_rfxSpd && _rfxSpd.evadeSpeedTimer > 0 ? 1.30 : 1.0);
        const _altSpdMult = p.superActive ? 1.0 : (p.plane === 1 ? 1.13 : 0.90);
        const _cardSpdMult = 1 + ((p.cardMods && p.cardMods.speedBonus) || 0);
        const speed = (255 + p.weapons.sweep * 34) * (1 + profile.upgrades.engines * 0.1) * _pcSpd * _ptMov.speedMult * _snowSpd * _lowSpd * _ovSpd * _relSpd * _cardSpdMult * (_ac.speedMult || 1.0) * _altSpdMult * (p.superActive ? 1.32 : 1.0) * (state.catBoostMult || 1.0);
        if (state.launchTimer > 0) {
          state.launchTimer -= dt;
          p.heading = -Math.PI / 2 + getFleetTurn();
          const _fx = Math.cos(p.heading), _fy = Math.sin(p.heading);
          p.x += _fx * speed * 1.45 * dt;
          p.y += _fy * speed * 1.45 * dt;
          // Catapult steam puffs trailing straight aft down the rotated bow track
          if (Math.random() < 0.8) {
            const _lx = _fy, _ly = -_fx;
            const lat = Math.random() * 14 - 7;
            const sLat = (Math.random() - 0.5) * 40;
            pushParticle({
              x: p.x - _fx * 24 + _lx * lat, y: p.y - _fy * 24 + _ly * lat, plane: 0,
              vx: -_fx * 80 + _lx * sLat, vy: -_fy * 80 + _ly * sLat,
              life: 0.45, maxLife: 0.45, size: 7, color: '#e2e8f0'
            });
          }
        } else if (p.flatSpin) {
          const fs = p.flatSpin;
          const fsCfg = BEAR_BOSS_CONFIG.flatSpin;
          fs.timer += dt;
          const bearRef = fs.bear;
          if (fs.phase === 'pull') {
            if (!bearRef || bearRef.hp <= 0) {
              p.flatSpin = null;
            } else {
              const prog = Math.min(1, fs.timer / fsCfg.pullDurationSec);
              // Tractor pull smoothly toward center of MAMA BEAR while spinning faster & faster
              const pullRate = 5.5 + prog * 8.5;
              p.x += (bearRef.x - p.x) * Math.min(1, dt * pullRate);
              p.y += (bearRef.y - p.y) * Math.min(1, dt * pullRate);
              p.heading += (9.0 + prog * 28.0) * dt;
              p.bank = Math.sin(fs.timer * 24) * 1.0;
              state.screenShake = Math.max(state.screenShake || 0, 5 + prog * 7);
              if (fs.timer >= fsCfg.pullDurationSec) {
                fs.phase = 'fling';
                fs.timer = 0;
                let flingAng = (bearRef.angle || 0) + (Math.random() < 0.5 ? 1 : -1) * (1.1 + Math.random() * 0.7);
                const _roeMax = getActiveRoeMaxPx();
                const _bearDist = Math.hypot(bearRef.x, bearRef.y);
                if (Number.isFinite(_roeMax) && _bearDist > _roeMax * 0.62) {
                  // Bias long-range throw cleanly toward open airspace instead of straight into the ROE edge
                  const inwardAng = Math.atan2(-bearRef.y, -bearRef.x);
                  flingAng = inwardAng + (Math.random() - 0.5) * 1.4;
                }
                fs.flingVx = Math.cos(flingAng) * fsCfg.flingSpeed;
                fs.flingVy = Math.sin(flingAng) * fsCfg.flingSpeed;
                p.invuln = 0;
                damagePlayer(fsCfg.flingDamage);
                p.invuln = Math.max(p.invuln, fsCfg.postFlingInvulnSec);
                if (bearRef.bearSys) {
                  bearRef.bearSys.recoveryTimer = fsCfg.bearRecoveryPauseSec;
                  bearRef.bearSys.grabCd = fsCfg.grabCooldownSec;
                }
                spawnRing(bearRef.x, bearRef.y, '#fb7185', 22, 260, p.plane);
                spawnRing(bearRef.x, bearRef.y, '#fde047', 14, 165, p.plane);
                AudioFX.goingBallistic('f14');
                state.screenShake = Math.max(state.screenShake || 0, 18);
                addFloatingText(p.x, p.y - 42, 'FLUNG OUT! RECOVER!', '#fde047', 13);
              }
            }
          } else if (fs.phase === 'fling') {
            const prog = Math.min(1, fs.timer / fsCfg.flingDurationSec);
            const damp = Math.max(0.18, 1 - prog * 0.76);
            p.x += fs.flingVx * damp * dt;
            p.y += fs.flingVy * damp * dt;
            p.heading += (26.0 * (1 - prog * 0.68)) * dt;
            p.bank = Math.sin(fs.timer * 18) * (1 - prog * 0.85);
            if (Math.random() < 0.85) {
              pushParticle({
                kind: 'smoke', variant: 0,
                x: p.x, y: p.y, plane: p.plane,
                vx: (Math.random() - 0.5) * 45, vy: (Math.random() - 0.5) * 45,
                life: 0.52, maxLife: 0.52, size: 18, grow: 1.5, color: '#cbd5e1'
              });
            }
            if (fs.timer >= fsCfg.flingDurationSec) {
              p.flatSpin = null;
              p.bank = 0;
            }
          }
        } else {
          let ix = 0, iy = 0;
          if (keys['ArrowLeft'] || keys['KeyA']) ix -= 1;
          if (keys['ArrowRight'] || keys['KeyD']) ix += 1;
          if (keys['ArrowUp'] || keys['KeyW']) iy -= 1;
          if (keys['ArrowDown'] || keys['KeyS']) iy += 1;
          if (gpFrame.connected && (Math.abs(gpFrame.moveX) > 0.001 || Math.abs(gpFrame.moveY) > 0.001)) {
            ix += gpFrame.moveX;
            iy += gpFrame.moveY;
          }

          // Floating Virtual Flight Stick (touch anywhere on screen & slide thumb to steer!)
          if (pointer.active) {
            const dx = pointer.x - pointer.startX;
            const dy = pointer.y - pointer.startY;
            const d = Math.hypot(dx, dy);
            const tSens = Math.max(0.5, Math.min(2.0, Number(runtimeSettings && runtimeSettings.touchSensitivity) || 1.0));
            const deadzone = Math.max(6, 10 / tSens);
            const fullThrow = Math.max(22, 42 / tSens);
            if (d > deadzone) {
              const mag = Math.min(1, (d - deadzone) / Math.max(1, fullThrow - deadzone));
              ix = (dx / d) * mag;
              iy = (dy / d) * mag;
            }
          } else if (ix !== 0 || iy !== 0) {
            const im = Math.hypot(ix, iy);
            if (im > 1) { ix /= im; iy /= im; }
          } else if (ix === 0 && iy === 0 && mobileAutopilotMode > 0) {
            // Ultra-lightweight Mobile Autopilot (zero allocations, O(N) vector sum)
            let ax = 0, ay = 0;
            // 1. Find closest threat enemy & closest dangerous bullet on active plane
            let nearEn = null, nearEnSq = Infinity;
            for (let i = 0; i < state.enemies.length; i++) {
              const en = state.enemies[i];
              if (en.hp <= 0) continue;
              const dx = en.x - p.x, dy = en.y - p.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < nearEnSq) { nearEnSq = dSq; nearEn = en; }
            }
            // Bullet avoidance (repel from close enemy bullets on active plane)
            for (let i = 0; i < state.enemyBullets.length; i++) {
              const eb = state.enemyBullets[i];
              if (eb.plane !== p.plane && !p.superActive) continue;
              const dx = p.x - eb.x, dy = p.y - eb.y;
              const dSq = dx * dx + dy * dy;
              const dodgeR = mobileAutopilotMode === 2 ? 132 : 175;
              if (dSq > 1 && dSq < dodgeR * dodgeR) {
                const inv = 1 / Math.sqrt(dSq);
                const w = (dodgeR - (1 / inv)) / dodgeR;
                const dWeight = mobileAutopilotMode === 2 ? 2.15 : 2.8;
                ax += dx * inv * w * dWeight;
                ay += dy * inv * w * dWeight;
              }
            }

            if (mobileAutopilotMode === 1) {
              // MODE 1: EVADE — Fly cleanly away from closest enemy & incoming bullets
              if (nearEn && nearEnSq < 460 * 460) {
                const d = Math.sqrt(nearEnSq) || 1;
                ax += ((p.x - nearEn.x) / d) * 1.9;
                ay += ((p.y - nearEn.y) / d) * 1.9;
              } else {
                // Cruise smoothly forward along current heading
                ax += Math.cos(p.heading) * 0.6;
                ay += Math.sin(p.heading) * 0.6;
              }
            } else {
              // MODE 2: SMART — Optimal standoff combat orbit + loot vacuum + low-fuel/hull RTB!
              const needRtb = (p.fuel < p.maxFuel * 0.25) || (p.hp < p.maxHp * 0.28);
              if (needRtb) {
                const hd = Math.hypot(p.x, p.y) || 1;
                ax += (-p.x / hd) * 2.2;
                ay += (-p.y / hd) * 2.2;
              } else if (nearEn) {
                const d = Math.sqrt(nearEnSq) || 1;
                const ux = (nearEn.x - p.x) / d, uy = (nearEn.y - p.y) / d;
                // Brave guns-range engagement bands (pulls right inside Vulcan Guns Ring!)
                const optMin = nearEn.type === 'boss' ? 142 : 88;
                const optMax = nearEn.type === 'boss' ? 210 : 148;
                if (d < optMin) {
                  // Just inside minimum — smooth tight combat strafe while peeling slightly
                  ax += (-ux * 1.15 - uy * 1.05);
                  ay += (-uy * 1.15 + ux * 1.05);
                } else if (d > optMax) {
                  // Aggressively close straight into Vulcan guns range!
                  ax += ux * 1.55 - uy * 0.25;
                  ay += uy * 1.55 + ux * 0.25;
                } else {
                  // Sweet-spot guns-range dogfight orbit (slight inward lean keeps nose on target!)
                  ax += -uy * 1.2 + ux * 0.28;
                  ay += ux * 1.2 + uy * 0.28;
                }
              } else {
                // Patrol gently outward into combat zone
                const hd = Math.hypot(p.x, p.y) || 1;
                if (hd < SAFE_ZONE_PX + 220) {
                  ax += (p.x / hd || 0) * 0.9;
                  ay += (p.y / hd || -1) * 0.9;
                } else {
                  ax += Math.cos(p.heading) * 0.7;
                  ay += Math.sin(p.heading) * 0.7;
                }
              }
              // Gentle pull toward nearby high-value pickups (Boss Relics, Credits, Parts, Intel, XP)
              let bestP = null, bestScore = 0;
              for (let i = 0; i < state.pickups.length; i++) {
                const pk = state.pickups[i];
                const dx = pk.x - p.x, dy = pk.y - p.y;
                const dSq = dx * dx + dy * dy;
                if (dSq > 360 * 360) continue;
                const prio = pk.kind === 'boss_relic' ? 5.0 : (pk.kind === 'emblem' || pk.kind === 'part' || pk.kind === 'intel' ? 2.2 : 1.0);
                const sc = prio / (Math.sqrt(dSq) + 40);
                if (sc > bestScore) { bestScore = sc; bestP = pk; }
              }
              if (bestP && !needRtb) {
                const dx = bestP.x - p.x, dy = bestP.y - p.y;
                const pd = Math.hypot(dx, dy) || 1;
                const pullW = bestP.kind === 'boss_relic' ? 2.4 : 0.85;
                ax += (dx / pd) * pullW;
                ay += (dy / pd) * pullW;
              }
            }

            // Softly bank inward if approaching AWACS ROE boundary
            const _apRoe = getClearedAirspaceInfo();
            if (_apRoe.maxPx < Infinity) {
              const pDist = Math.hypot(p.x, p.y) || 1;
              if (pDist > _apRoe.maxPx - 140) {
                ax += (-p.x / pDist) * 2.5;
                ay += (-p.y / pDist) * 2.5;
              }
            }

            const am = Math.hypot(ax, ay);
            if (am > 0.05) { ix = ax / am; iy = ay / am; }
          }

          // AFTERBURNER TURBO BOOST (Hold SHIFT / On-Screen Button / Gamepad LT — gated by sessionUnlocks.afterburner!)
          const wantAb = sessionUnlocks.afterburner && Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || holdAfterburnerBtn || (gpFrame.connected && gpFrame.held.afterburner));
          if (wantAb && p.abFuel > 1) {
            p.abActive = true;
            p.abFuel = Math.max(0, p.abFuel - 32 * (_ptMov.abBurnMult || 1.0) * dt); // ~3.1s full continuous burn
            p.abSoundTimer -= dt;
            if (p.abSoundTimer <= 0) {
              p.abSoundTimer = 0.12;
              AudioFX.afterburnerPulse();
            }
            // Supersonic blue-white afterburner vapor sparks
            if (Math.random() < 0.85) {
              pushParticle({
                x: p.x - Math.cos(p.heading) * 26 + (Math.random() * 8 - 4),
                y: p.y - Math.sin(p.heading) * 26 + (Math.random() * 8 - 4),
                plane: p.plane,
                vx: -Math.cos(p.heading) * 180 + (Math.random() - 0.5) * 35,
                vy: -Math.sin(p.heading) * 180 + (Math.random() - 0.5) * 35,
                life: 0.24, maxLife: 0.24, size: 3.8,
                color: Math.random() < 0.6 ? '#38bdf8' : '#fef08a'
              });
            }
          } else {
            p.abActive = false;
            // Recharges slowly over time (~11%/sec, slightly faster with F110 Engines hangar upgrade + cardMods)
            const _cmAb = p.cardMods || null;
            const rechargeRate = (10.5 + profile.upgrades.engines * 1.8) * (1 + (_cmAb ? _cmAb.abChargeBonus : 0));
            const _abSyn = getPilotAircraftSynergy();
            p.abFuel = Math.min(100, p.abFuel + rechargeRate * (_abSyn ? _abSyn.abCharge : 1) * _ptMov.abChargeMult * (hasRelicOpt('missile_barrage') ? 1.35 : 1.0) * dt);
          }

          const _gpStickActive = gpFrame.connected && (Math.abs(gpFrame.moveX) > 0.001 || Math.abs(gpFrame.moveY) > 0.001);
          const _kbLeft = Boolean(keys['ArrowLeft'] || keys['KeyA']);
          const _kbRight = Boolean(keys['ArrowRight'] || keys['KeyD']);
          const _kbUp = Boolean(keys['ArrowUp'] || keys['KeyW']);
          const _kbDown = Boolean(keys['ArrowDown'] || keys['KeyS']);
          const _kbAny = _kbLeft || _kbRight || _kbUp || _kbDown;
          const _useRelativeKb = Boolean(
            runtimeSettings &&
            runtimeSettings.keyboardSteerMode === 'relative' &&
            !pointer.active &&
            !_gpStickActive &&
            (mobileAutopilotMode === 0 || _kbAny)
          );

          if (p.superActive && _ac.reversesControls && !_useRelativeKb) {
            // F-14A Inverted Mode reverses flight controls!
            ix = -ix;
            iy = -iy;
          }

          const _dfRun = getDevFlags();
          if (_dfRun && _dfRun.unlockAllSystems) {
            const _changedUnlock = !sessionUnlocks.altitude || !sessionUnlocks.missiles || !sessionUnlocks.afterburner || !sessionUnlocks.superState;
            sessionUnlocks.altitude = true;
            sessionUnlocks.missiles = true;
            sessionUnlocks.afterburner = true;
            sessionUnlocks.superState = true;
            if (_changedUnlock) syncUnlockHud();
          }
          if (_dfRun && _dfRun.instantSuper && !p.superActive) {
            p.burnCharge = 100;
            p.aceStreak = Math.max(p.aceStreak, 10);
            p.superCooldown = 0;
            checkSuperArmed();
          }
          const _roe = ((_dfRun && _dfRun.noRoeWall) || (state && state.storyMode && state.storyMode.active))
            ? { maxPx: Infinity, maxNM: Infinity, maxZone: 4, lockedNext: null }
            : getClearedAirspaceInfo();
          const _sbRes = stepArcadeSoftBoundary(softBoundary, {
            x: p.x,
            y: p.y,
            heading: p.heading,
            bank: p.bank,
            maxPx: _roe.maxPx,
            maxZone: _roe.maxZone,
            baseSpeed: speed * getAltitudeSpeedMultiplier(p.plane, p.superActive),
            bypassBoundary: false,
            dt
          });
          if (_sbRes.triggered) {
            AudioFX.dodgeBonus();
          }
          const _frontierInfo = getClearedAirspaceInfo();
          const _engageActive = !(state.storyMode && state.storyMode.active) && !state.allBossesCleared;
          const _ecRes = stepArcadeEngageCue(engageCue, {
            x: p.x,
            y: p.y,
            heading: p.heading,
            currentZoneLvl: threat.lvl,
            frontierZone: _frontierInfo.maxZone,
            nextZoneNM: ZONE_REQ_NM[_frontierInfo.maxZone] || 0,
            active: _engageActive,
            dt
          });
          if (_ecRes.alertPing) {
            AudioFX.engageAlert(_ecRes.urgency);
          }

          if (_sbRes.overrideControl) {
            // Soft Pit-style boundary: hidden high-G autopilot banks the jet cleanly back inbounds with short lockout!
            p._kbYawHold = 0;
            p.x = _sbRes.x;
            p.y = _sbRes.y;
            p.heading = _sbRes.heading;
            p.bank = _sbRes.bank;
            p._moveMult = _sbRes.moveMult;
            // Crisp high-G wingtip vapor puffs during the turnback arc
            if (Math.random() < 0.72) {
              const _perp = p.heading + Math.PI * 0.5;
              const _side = Math.random() < 0.5 ? 1 : -1;
              pushParticle({
                x: p.x + Math.cos(_perp) * 18 * _side,
                y: p.y + Math.sin(_perp) * 18 * _side,
                plane: p.plane,
                vx: -Math.cos(p.heading) * 65,
                vy: -Math.sin(p.heading) * 65,
                life: 0.28, maxLife: 0.28, size: 3.4,
                color: '#f8fafc'
              });
            }
          } else if (p.superActive && _ac.superType === 'vtolBlossom') {
            // ★ F-35B VTOL HOVER MODE: Stops forward auto-cruise completely, hovers dead-still (or gentle omnidirectional strafe), and spins in 360° Death Blossom!
            const hoverSpd = speed * 0.45;
            p.x += ix * hoverSpd * dt;
            p.y += iy * hoverSpd * dt;
            p.heading += dt * 7.8;
            p.bank = 0;
            p._moveMult = 0.0;
          } else if (_useRelativeKb) {
            // Relative Keyboard Flight: A/D smooth bank & yaw (with sensitivity slider), W military thrust, S approach airbrake!
            const _cmMov = p.cardMods || null;
            const abSpd = (_ac.abMult || 1.85) * (1 + (_cmMov ? _cmMov.abSpeedBonus : 0));
            const altSpdMult = getAltitudeSpeedMultiplier(p.plane, p.superActive);
            const rel = stepRelativeKeyboardSteering({
              heading: p.heading,
              bank: p.bank,
              yawHoldTime: p._kbYawHold || 0,
              left: _kbLeft,
              right: _kbRight,
              up: _kbUp,
              down: _kbDown,
              abActive: p.abActive,
              inverted: Boolean(p.superActive && _ac.reversesControls),
              yawSens: runtimeSettings.keyboardYawSens,
              turnMult: (_ac.turnMult || 1.0) * (1 + (_cmMov ? _cmMov.turnBonus : 0)),
              baseSpeed: speed * altSpdMult,
              abMult: abSpd,
              abFuelMult: _ac.abFuelMult || 1.0,
              dt
            });
            p.heading = rel.heading;
            p.bank = rel.bank;
            p._kbYawHold = rel.yawHoldTime;
            p.x += rel.dx;
            p.y += rel.dy;
            p._moveMult = rel.moveMult;
          } else if (ix !== 0 || iy !== 0) {
            // Active steering: bank smoothly toward input & fly at full combat airspeed!
            p._kbYawHold = 0;
            const targetAngle = Math.atan2(iy, ix);
            let diff = targetAngle - p.heading;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            const _cmMov = p.cardMods || null;
            const turnRate = 10 * (_ac.turnMult || 1.0) * (1 + (_cmMov ? _cmMov.turnBonus : 0));
            p.heading += diff * Math.min(1, dt * turnRate);
            const rawTargetBank = Math.max(-1, Math.min(1, diff * 3.4));
            const bankRate = Math.abs(rawTargetBank) > Math.abs(p.bank) ? 16.0 : 4.4;
            p.bank += (rawTargetBank - p.bank) * Math.min(1, dt * bankRate);

            const abSpd = (_ac.abMult || 1.85) * (1 + (_cmMov ? _cmMov.abSpeedBonus : 0));
            const altSpdMult = getAltitudeSpeedMultiplier(p.plane, p.superActive);
            const curSpeed = speed * altSpdMult * (p.abActive ? abSpd : 1.0);
            p.x += Math.cos(p.heading) * curSpeed * dt;
            p.y += Math.sin(p.heading) * curSpeed * dt;
            p._moveMult = p.abActive ? (2.15 * (_ac.abFuelMult || 1.0)) : (0.78 * (_ac.abFuelMult || 1.0));
          } else {
            // Fighter Jet Physics: Always cruising forward smoothly along current heading!
            p._kbYawHold = 0;
            const _cmMov = p.cardMods || null;
            const abSpd = (_ac.abMult || 1.85) * (1 + (_cmMov ? _cmMov.abSpeedBonus : 0));
            const altSpdMult = getAltitudeSpeedMultiplier(p.plane, p.superActive);
            const cruiseSpeed = speed * altSpdMult * (p.abActive ? abSpd : 0.42);
            p.x += Math.cos(p.heading) * cruiseSpeed * dt;
            p.y += Math.sin(p.heading) * cruiseSpeed * dt;
            p.bank *= Math.pow(0.04, dt);
            p._moveMult = p.abActive ? (2.15 * (_ac.abFuelMult || 1.0)) : (0.42 * (_ac.abFuelMult || 1.0));
          }
          if (state.roeWarnCd > 0) state.roeWarnCd = Math.max(0, state.roeWarnCd - dt);

          // ⛽ SPEED-BASED FUEL CONSUMPTION (Paused during ★ Inverted Mode!)
          const _dfFuel = getDevFlags();
          if (_dfFuel && _dfFuel.infFuel) {
            p.fuel = p.maxFuel;
          } else if (!p.superActive && !(p.overdriveTimer > 0)) {
            const _fMult = (getSelectedPilotCfg().fuelMult || 1.0) * _ptMov.fuelBurnMult * (hasRelicOpt('zero_g_drift') ? 0.50 : 1.0) * Math.max(0.65, 1 - Math.max(0, (getSelectedPilotData().level || 1) - 1) * 0.02);
            p.fuel = Math.max(0, p.fuel - (p._moveMult || 0.42) * _fMult * dt);
            if (p.fuel <= 10 && p.fuel > 0) {
              p.bingoBeepTimer -= dt;
              const beepInterval = Math.max(0.22, 0.22 + (p.fuel / 10) * 0.68);
              if (p.bingoBeepTimer <= 0) {
                p.bingoBeepTimer = beepInterval;
                AudioFX.dodgeBonus();
              }
            }
            if (p.fuel <= 0) {
              startCsarRescue('bingo');
              return;
            }
          }
        }

        // 🔥 PROGRESSIVE BATTLE DAMAGE SMOKE & ENGINE SPARKS (Player F-14 only)
        const dmgRatio = Math.max(0, Math.min(1, 1 - p.hp / Math.max(1, p.maxHp)));
        if (dmgRatio > 0.32 && !p.superActive) {
          const smokeChance = dmgRatio > 0.65 ? 0.85 : 0.38;
          if (Math.random() < smokeChance) {
            const perp = p.heading + Math.PI / 2;
            const ex = p.x - Math.cos(p.heading) * 18 + Math.cos(perp) * 7;
            const ey = p.y - Math.sin(p.heading) * 18 + Math.sin(perp) * 7;
            pushParticle({
              x: ex, y: ey, plane: p.plane,
              vx: -Math.cos(p.heading) * 45 + (Math.random() - 0.5) * 24,
              vy: -Math.sin(p.heading) * 45 + (Math.random() - 0.5) * 24,
              life: 0.48, maxLife: 0.48,
              size: dmgRatio > 0.65 ? (5 + Math.random() * 4) : (3 + Math.random() * 2.5),
              color: dmgRatio > 0.65 ? 'rgba(51, 65, 85, 0.85)' : 'rgba(148, 163, 184, 0.62)'
            });
            if (dmgRatio > 0.65 && Math.random() < 0.45) {
              pushParticle({
                x: ex, y: ey, plane: p.plane,
                vx: -Math.cos(p.heading) * 70 + (Math.random() - 0.5) * 35,
                vy: -Math.sin(p.heading) * 70 + (Math.random() - 0.5) * 35,
                life: 0.24, maxLife: 0.24, size: 2.8 + Math.random() * 2,
                color: Math.random() < 0.5 ? '#f97316' : '#fde047'
              });
            }
          }
        }

        // Smooth camera tracking F-14 across infinite open Pacific
        state.camX += (p.x - state.camX) * Math.min(1, dt * 8);
        state.camY += (p.y - state.camY) * Math.min(1, dt * 8);

        if (mobileGunPadEnabled && gunPadTouch.active && isMobileTouchViewport() && !gpFrame.connected) {
          const pSX = W * 0.5 + (p.x - state.camX);
          const pSY = H * 0.5 + (p.y - state.camY);
          manualAim.onTouchAim(gunPadTouch.ux, gunPadTouch.uy, gunPadTouch.mag, true, pSX, pSY, W, H, dt);
        }

        manualAim.update(dt, {
          mode: state.mode,
          superActive: p.superActive,
          playerX: p.x,
          playerY: p.y,
          playerHeading: p.heading,
          camX: state.camX,
          camY: state.camY,
          W, H
        });
        emitManualModeSwitchBanner(manualAim.consumeModeSwitch());

        // Two-Beat Catapult Launch Climb-Out: sprint off the bow at Hard Deck, then punch up to Angels 20!
        if (state.catClimbTimer > 0) {
          state.catClimbTimer = Math.max(0, state.catClimbTimer - dt);
          if (state.catClimbTimer === 0 && state.catClimbTargetPlane === 1 && p.plane === 0 && !p.superActive) {
            p.plane = 1;
            AudioFX.planeSwap(true);
            spawnRing(p.x, p.y, '#fde047', 16, 175, 1);
            spawnRing(p.x, p.y, '#38bdf8', 10, 125, 1);
            addFloatingText(p.x, p.y - 42, '▲ CLIMBING TO ANGELS 20!', '#7dd3fc', 11);
            for (let ci = 0; ci < 16; ci++) {
              const ang = (Math.PI * 2 * ci) / 16 + (Math.random() - 0.5) * 0.25;
              const spd = 65 + Math.random() * 110;
              pushParticle({
                x: p.x + Math.cos(ang) * 14,
                y: p.y + Math.sin(ang) * 14,
                plane: 1,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                life: 0.42 + Math.random() * 0.18,
                maxLife: 0.60,
                size: 11 + Math.random() * 10,
                color: ci % 2 === 0 ? 'rgba(255, 251, 235, 0.78)' : 'rgba(186, 230, 253, 0.65)'
              });
            }
          }
        }
        if (state.catClimbRibbonTimer > 0) {
          state.catClimbRibbonTimer = Math.max(0, state.catClimbRibbonTimer - dt);
          const _perpR = p.heading + Math.PI * 0.5;
          const _aftX = -Math.cos(p.heading), _aftY = -Math.sin(p.heading);
          for (const side of [-1, 1]) {
            pushParticle({
              x: p.x + Math.cos(_perpR) * (20 * side) + _aftX * 14,
              y: p.y + Math.sin(_perpR) * (20 * side) + _aftY * 14,
              plane: p.plane,
              vx: _aftX * 110 + (Math.random() - 0.5) * 16,
              vy: _aftY * 110 + (Math.random() - 0.5) * 16,
              life: 0.34,
              maxLife: 0.34,
              size: 4.2,
              color: 'rgba(224, 242, 254, 0.72)'
            });
          }
        }

        const _distBasePx = Math.hypot(p.x, p.y);
        const _activeSpeedBoostMult =
          (p.abActive ? ((_ac.abMult || 1.85) * (1 + ((p.cardMods && p.cardMods.abSpeedBonus) || 0))) : 1.0) *
          _ovSpd *
          (state.catBoostMult || 1.0) *
          (_rfxSpd && _rfxSpd.phaseDashTimer > 0 ? 1.55 : 1.0) *
          (_rfxSpd && _rfxSpd.evadeSpeedTimer > 0 ? 1.30 : 1.0);
        const _deckWeightTarget = computeFlightDeckProximity({
          mode: state.mode,
          canLand: canLandAtBase(p),
          distPx: _distBasePx,
          trapGrace: state.trapGrace,
          allBossesCleared: state.allBossesCleared,
          bossLockout: Boolean(state._hasActiveBoss),
          abActive: p.abActive || _activeSpeedBoostMult > 1.20,
          catClimbTimer: state.catClimbTimer || 0
        });
        // On Sortie 1 (before Altitude Swap is unlocked), ease plane onto Hard Deck during close final approach!
        if (!sessionUnlocks.altitude && _deckWeightTarget > 0.55 && p.plane !== 0 && !p.superActive) {
          p.plane = 0;
        }

        p.visualPlane += (p.plane - p.visualPlane) * Math.min(1, dt * 11);
        stepAltitudeCameraState(altCam, dt, {
          targetPlane: p.plane,
          deckWeightTarget: _deckWeightTarget,
          catRpm: 0,
          abActive: p.abActive,
          speedBoostMult: _activeSpeedBoostMult,
          superActive: p.superActive,
          isMobile: isMobileTouchViewport(),
          isFlightActive: state.mode === 'playing'
        });
        syncDynamicCameraTransform();
        const targetSweep = (p.abActive || state.catClimbRibbonTimer > 0) ? 1.0 : 0.0;
        p.wingSweep += (targetSweep - p.wingSweep) * Math.min(1, dt * 11);

        p.invuln = Math.max(0, p.invuln - dt);
        // A-6E Intruder Flying Tank passive self-sealing titanium armor regeneration!
        const _acRegen = ((getSelectedAircraftCfg().hullRegenPerSec || 0) + (_ptMov.hullRegenPerSec || 0) + (hasRelicOpt('nuke_wake') ? 3.5 : 0)) * _ptMov.healMult;
        if (_acRegen > 0 && p.hp > 0 && p.hp < p.maxHp && (state.time - (p.lastHitTime || 0)) >= 3.0) {
          p.hp = Math.min(p.maxHp, p.hp + _acRegen * dt);
        }
        p.rollTimer = Math.max(0, p.rollTimer - dt);
        p.swapCooldown = Math.max(0, p.swapCooldown - dt);
        if (p.superCooldown > 0) {
          p.superCooldown = Math.max(0, p.superCooldown - dt);
          if (p.superCooldown === 0) checkSuperArmed();
        }
        state.trapGrace = Math.max(0, state.trapGrace - dt);

        if (state.xpComboTimer > 0) {
          state.xpComboTimer -= dt;
          if (state.xpComboTimer <= 0) state.xpCombo = 0;
        }
        if (state.multiKill && state.multiKill.timer > 0) {
          state.multiKill.timer -= dt;
          if (state.multiKill.flash > 0) state.multiKill.flash = Math.max(0, state.multiKill.flash - dt * 2.4);
          if (state.multiKill.timer <= 0) {
            state.multiKill.count = 0;
            state.multiKill.timer = 0;
            state.multiKill.tierLabel = '';
            state.multiKill.mult = 1.0;
          }
        }

        // Smooth Level-Up Warning Countdown
        if (state.levelUpDelay > 0) {
          state.levelUpDelay -= dt;
          if (state.levelUpDelay <= 0 && state.pendingLevelUps > 0) {
            state.pendingLevelUps--;
            openUpgradeModal();
            return;
          }
        }

        // TIGHT CARRIER CIWS (266px) + 4 AEGIS ESCORT CRUISER CIWS BUBBLES (132px each)!
        const _isCarrierTheater = getCurrentMap().baseType !== 'airbase';
        let _bossLockout = false;
        for (let bi = 0, bn = state.enemies.length; bi < bn; bi++) {
          const be = state.enemies[bi];
          if (be.type === 'boss' && be.hp > 0) { _bossLockout = true; break; }
        }
        state._hasActiveBoss = _bossLockout;

        if (_bossLockout) {
          // Boss Fight Lockout: Carrier deck & all CIWS bubbles are strictly off limits!
          if (state.ballState) {
            state.ballState.active = false;
            state.ballState.called = false;
            state.ballState.grooveLock = 0;
          }
          state.trapProgress = 0;
          const lockedBubbles = [{ x: 0, y: 0, r: SAFE_ZONE_PX, label: 'CARRIER' }];
          if (_isCarrierTheater) {
            for (let k = 0; k < escortOffsets.length; k++) {
              const es = escortOffsets[k];
              const ep = getEscortPos(es, k);
              lockedBubbles.push({ x: ep.x, y: ep.y, r: es.ciwsR || ESCORT_CIWS_PX, label: es.hull });
            }
          }
          if (state.trapGrace <= 0) {
            const rep = enforcePlayerBossCiwsLockout(p, lockedBubbles, 14);
            if (rep.blocked) {
              for (let sp = 0; sp < 6; sp++) {
                pushParticle({
                  x: p.x - rep.nx * 10 + (Math.random() - 0.5) * 16,
                  y: p.y - rep.ny * 10 + (Math.random() - 0.5) * 16,
                  plane: p.plane,
                  vx: rep.nx * (90 + Math.random() * 90) + (Math.random() - 0.5) * 60,
                  vy: rep.ny * (90 + Math.random() * 90) + (Math.random() - 0.5) * 60,
                  life: 0.28, maxLife: 0.28, size: 3.4, color: '#ef4444'
                });
              }
              if ((state._ciwsLockoutWarnTimer || 0) <= 0) {
                state._ciwsLockoutWarnTimer = 2.2;
                addFloatingText(p.x, p.y - 34, '⛔ CIWS & CARRIER LOCKED DURING BOSS!', '#fca5a5', 11);
                AudioFX.armed();
              }
            }
          }
          if (state._ciwsLockoutWarnTimer > 0) {
            state._ciwsLockoutWarnTimer = Math.max(0, state._ciwsLockoutWarnTimer - dt);
          }
        } else {
          if (distNM < SAFE_ZONE_NM && state.trapGrace <= 0) {
            if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 8 * dt);
            if (p.fuel < p.maxFuel) p.fuel = Math.min(p.maxFuel, p.fuel + 18 * dt);
          }
          state.ciwsTimer -= dt;
          if (state.ciwsTimer <= 0) {
            state.ciwsTimer = 0.065;
            const _cRadSq = (SAFE_ZONE_PX - 12) * (SAFE_ZONE_PX - 12);
            const _eRadSq = (ESCORT_CIWS_PX - 8) * (ESCORT_CIWS_PX - 8);
            // Intercept hostile projectiles entering Carrier OR any Aegis Escort CIWS bubble
            for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
              const b = state.enemyBullets[i];
              let shotDown = (b.x * b.x + b.y * b.y) < _cRadSq;
              if (!shotDown && _isCarrierTheater) {
                for (let k = 0; k < escortOffsets.length; k++) {
                  const es = escortOffsets[k];
                  const ep = getEscortPos(es, k);
                  const er = (es.ciwsR || ESCORT_CIWS_PX) + 14;
                  const dx = b.x - ep.x, dy = b.y - ep.y;
                  if (dx * dx + dy * dy < er * er) { shotDown = true; break; }
                }
              }
              if (shotDown) {
                pushParticle({ x: b.x, y: b.y, plane: b.plane, vx: 0, vy: 0, life: 0.16, maxLife: 0.16, size: 3.8, color: '#fef08a' });
                swapRemove(state.enemyBullets, i);
              }
            }
            // Carrier Quad-Phalanx engages intruders inside tight 266px Carrier bubble
            const intruders = [];
            const _cZoneSq = SAFE_ZONE_PX * SAFE_ZONE_PX;
            for (let i = 0, n = state.enemies.length; i < n; i++) {
              const e = state.enemies[i];
              if (e.hp <= 0) continue;
              const dSq = e.x * e.x + e.y * e.y;
              if (dSq < _cZoneSq) intruders.push({ e, dSq });
            }
            if (intruders.length) {
              intruders.sort((a, b) => a.dSq - b.dSq);
              const mounts = [[-42, -76], [42, -76], [-42, 76], [42, 76]];
              const targets = intruders.slice(0, 2);
              targets.forEach((entry, idx) => {
                const t = entry.e;
                const pair = idx === 0 ? [mounts[0], mounts[1]] : [mounts[2], mounts[3]];
                for (const [mx, my] of pair) {
                  pushTracer({
                    x1: mx, y1: my, x2: t.x + (Math.random() - 0.5) * 12, y2: t.y + (Math.random() - 0.5) * 12,
                    plane: t.plane, color: '#fef08a', width: 2.8, life: 0.08, maxLife: 0.08
                  });
                }
                damageEnemy(t, t.type === 'boss' ? 115 : 165, false, 'gun');
              });
              if (Math.random() < 0.22 && distNM < 6.5) addFloatingText(0, -165, 'CARRIER CIWS ENGAGED!', '#4ade80', 11);
              if (distNM < 5.5) AudioFX.vulcan();
            }
            // Each Aegis Escort Cruiser fires its own tight 132px CIWS defense bubble!
            if (_isCarrierTheater) {
              for (let k = 0; k < escortOffsets.length; k++) {
                const es = escortOffsets[k];
                const ep = getEscortPos(es, k);
                const ex0 = ep.x, ey0 = ep.y;
                const _er = es.ciwsR || ESCORT_CIWS_PX;
                let bestTgt = null, bestSq = _er * _er;
                for (let i = 0, n = state.enemies.length; i < n; i++) {
                  const e = state.enemies[i];
                  if (e.hp <= 0) continue;
                  const dx = e.x - ex0, dy = e.y - ey0;
                  const dSq = dx * dx + dy * dy;
                  if (dSq < bestSq) { bestSq = dSq; bestTgt = e; }
                }
                if (bestTgt) {
                  pushTracer({
                    x1: ex0, y1: ey0 - 16, x2: bestTgt.x + (Math.random() - 0.5) * 10, y2: bestTgt.y + (Math.random() - 0.5) * 10,
                    plane: bestTgt.plane, color: '#4ade80', width: 2.4, life: 0.08, maxLife: 0.08
                  });
                  damageEnemy(bestTgt, bestTgt.type === 'boss' ? 75 : 120, false, 'gun');
                }
              }
            }
          }
        }

        // BOGEYS BUGGED OUT -> PERMISSION TO BUZZ THE TOWER -> AFTERBURNER FLYBY CHECK!
        if (state.allBossesCleared) {
          if (state.buzzPhase === 'buggedOut') {
            state.buzzPhaseTimer -= dt;
            if (state.buzzPhaseTimer <= 0) {
              state.buzzPhase = 'permission';
              AudioFX.armed();
              showBanner('☕ "PERMISSION TO BUZZ THE TOWER" — HIT AFTERBURNER PAST HOME! ☕', 'border-amber-400 text-amber-200');
            }
          }
          // Pass by the home point while on Afterburner to trigger the coffee-spill cutscene!
          if (p.abActive && Math.hypot(p.x, p.y) < 195 && state.trapGrace <= 0) {
            startTowerBuzzCutscene();
            return;
          }
        }

        // USS ENTERPRISE / AIRBASE (0, 0) EXTRACTION TRAP CHECK!
        if (state.ballState && state.trapGrace <= 0 && !state.allBossesCleared && canLandAtBase(p)) {
          const _apDistNM = Math.hypot(p.x, p.y) / 140;
          if (_apDistNM <= 4.8) {
            const _apNow = computeApproachLineup(p);
            state.ballState.active = true;
            state.ballState.status = _apNow.status;
            state.ballState.wireNum = _apNow.wireNum;
            if (_apNow.status === 'BALL' && _apNow.wireNum === 3) {
              state.ballState.grooveLock = Math.min(1, (state.ballState.grooveLock || 0) + dt * 0.78);
            } else {
              state.ballState.grooveLock = Math.max(0, (state.ballState.grooveLock || 0) - dt * 0.35);
            }
          } else {
            state.ballState.active = false;
            state.ballState.called = false;
            state.ballState.grooveLock = Math.max(0, (state.ballState.grooveLock || 0) - dt * 0.6);
          }
        }
        const onDeck = Math.abs(p.x) < 86 && Math.abs(p.y) < 156;
        if (state.trapGrace <= 0 && onDeck && canLandAtBase(p)) {
          state.trapProgress += dt / 0.72;
          if (state.trapProgress >= 1.0) {
            if (!(state.storyMode && state.storyMode.active)) {
              const _trapEval = evaluateCarrierTrap(p);
              if (_trapEval.bolter) {
                recordGreenieTrap(_trapEval);
                state.trapProgress = 0;
                state.trapGrace = 2.0;
                state.screenShake = Math.max(state.screenShake, 11);
                const _ftB = getFleetTurn();
                const _fwdX = Math.sin(_ftB), _fwdY = -Math.cos(_ftB);
                p.vx = _fwdX * 320;
                p.vy = _fwdY * 320;
                state.camKickX = -_fwdX * 16;
                state.camKickY = -_fwdY * 16;
                for (let s = 0; s < 14; s++) {
                  pushParticle({
                    x: p.x + (Math.random() - 0.5) * 14, y: p.y + (Math.random() - 0.5) * 14, plane: 0,
                    vx: -_fwdX * (110 + Math.random() * 140) + (Math.random() - 0.5) * 80,
                    vy: -_fwdY * (110 + Math.random() * 140) + (Math.random() - 0.5) * 80,
                    life: 0.35 + Math.random() * 0.25, maxLife: 0.6, size: 3.5, color: '#fde047'
                  });
                }
                addFloatingText(p.x, p.y - 38, 'BOLTER! BOLTER! GO AROUND!', '#38bdf8', 13);
                showBanner('PADDLES: "BOLTER! BOLTER! FULL MILITARY POWER — COME BACK AROUND!"', 'border-sky-400 text-sky-200');
                AudioFX.armed();
              } else {
                state._pendingTrapGrade = _trapEval;
                completeExtraction();
              }
            }
            return;
          }
        } else {
          state.trapProgress = Math.max(0, state.trapProgress - dt * 1.05);
        }

        // ★ MACH 2+ SUPER PLANE COUNTDOWN
        if (p.superActive) {
          p.superTimer -= dt;
          if (Math.random() < 0.85) {
            pushParticle({
              x: p.x - Math.cos(p.heading) * 24, y: p.y - Math.sin(p.heading) * 24, plane: 2,
              vx: -Math.cos(p.heading) * 160 + (Math.random() - 0.5) * 35,
              vy: -Math.sin(p.heading) * 160 + (Math.random() - 0.5) * 35,
              life: 0.3, maxLife: 0.3, size: 4 + Math.random() * 4,
              color: Math.random() < 0.5 ? '#fde047' : '#38bdf8'
            });
          }
          if (p.superTimer <= 0) {
            exitSuperState(p.savedPlane, { expired: true });
          }
        }

        updateWeapons(dt);

        // Update Carrier-Zone SH-3H Sea King VERTREP Flyover Drop-Off & Deep-Zone KC-130F Skyhook!
        if (state.vertrepCd > 0) state.vertrepCd = Math.max(0, state.vertrepCd - dt);
        if (state.skyhookCd > 0) state.skyhookCd = Math.max(0, state.skyhookCd - dt);
        if (!(state.storyMode && state.storyMode.active) && sessionUnlocks.vertrep && state.vertrepPos && state.vertrepPos.t >= 0.95) {
          // During boss fights, slide Sea King VERTREP safely outside the red Carrier lockout circle!
          const targetVx = _bossLockout ? 368 : 250;
          const targetVy = _bossLockout ? -115 : -95;
          state.vertrepPos.x += (targetVx - state.vertrepPos.x) * Math.min(1, dt * 3.2);
          state.vertrepPos.y += (targetVy - state.vertrepPos.y) * Math.min(1, dt * 3.2);
          const vx = state.vertrepPos.x, vy = state.vertrepPos.y;
          if (Math.hypot(p.x - vx, p.y - vy) < 96 && state.vertrepCd <= 0) {
            const cdSec = getVertrepCooldownSec(_bossLockout);
            const banked = bankCargoInFlight('⚓ SEA KING VERTREP', 25, 15);
            if (banked) {
              state.vertrepCd = cdSec;
              state.vertrepCdMax = cdSec;
            } else if (_bossLockout && (p.hp < p.maxHp || p.fuel < p.maxFuel)) {
              p.fuel = Math.min(p.maxFuel, p.fuel + 25);
              p.hp = Math.min(p.maxHp, p.hp + 15);
              state.vertrepCd = cdSec;
              state.vertrepCdMax = cdSec;
              AudioFX.pickup(3);
              spawnRing(p.x, p.y, '#4ade80', 18, 115, p.plane);
              showBanner(`⚓ SEA KING VERTREP RESUPPLY (+25 FUEL • +15 HULL • ${Math.round(cdSec)}s CD)`, 'border-emerald-400 text-emerald-200');
              addFloatingText(p.x, p.y - 34, '⚓ VERTREP +25 FUEL / +15 HP', '#4ade80', 12);
            }
          }
        }
        if (state.skyhook) {
          const sk = state.skyhook;
          sk.life -= dt;
          sk.x += Math.cos(sk.angle) * sk.speed * dt;
          sk.y += Math.sin(sk.angle) * sk.speed * dt;
          const rx = sk.x - Math.cos(sk.angle) * 95;
          const ry = sk.y - Math.sin(sk.angle) * 95;
          if (!sk.extracted && Math.hypot(p.x - rx, p.y - ry) < 98) {
            sk.extracted = true;
            bankCargoInFlight('✈ KC-130F SKYHOOK', 28, 0);
            sk.speed = 235;
            sk.life = Math.min(sk.life, 3.2);
          }
          if (sk.life <= 0) state.skyhook = null;
        }
        updateTexacoAndDiscoveries(dt);

        // Radial Distance-Scaled Enemy Spawning (PAUSED during active Boss encounters & once all bosses cleared!)
        const hpRatio = p.hp / Math.max(1, p.maxHp);
        if (hpRatio < 0.70) {
          const dmgProb = hpRatio < 0.20 ? 0.85 : (hpRatio < 0.40 ? 0.52 : 0.26);
          if (Math.random() < dmgProb) {
            const backX = p.x - Math.cos(p.heading) * 14 + (Math.random() - 0.5) * 12;
            const backY = p.y - Math.sin(p.heading) * 14 + (Math.random() - 0.5) * 12;
            const dCol = hpRatio < 0.20 ? (Math.random() < 0.55 ? '#f97316' : '#1e293b')
              : (hpRatio < 0.40 ? (Math.random() < 0.35 ? '#fbbf24' : '#475569')
              : (Math.random() < 0.25 ? '#fef08a' : '#94a3b8'));
            pushParticle({
              x: backX, y: backY, plane: p.plane,
              vx: -Math.cos(p.heading) * 45 + (Math.random() - 0.5) * 28,
              vy: -Math.sin(p.heading) * 45 + (Math.random() - 0.5) * 28,
              life: hpRatio < 0.20 ? 0.55 : 0.42, maxLife: 0.55,
              size: hpRatio < 0.20 ? (4.5 + Math.random() * 4) : (3 + Math.random() * 3),
              color: dCol
            });
          }
        }

        let activeBossObj = null;
        for (let i = 0, n = state.enemies.length; i < n; i++) {
          const en = state.enemies[i];
          if (en.type === 'boss' && en.hp > 0) { activeBossObj = en; break; }
        }
        const bossActiveNow = !!activeBossObj;
        state._hasActiveBoss = bossActiveNow;
        if (bossActiveNow) {
          const beat = AudioFX.sampleBossBeat(dt);
          state.bossBeatPulse = beat.pulse;
          state.bossBeatHit = beat.hit;
          state.bossBeatEnergy = beat.energy;
        } else {
          state.bossBeatPulse = Math.max(0, (state.bossBeatPulse || 0) - dt * 4.5);
          state.bossBeatHit = false;
          state.bossBeatEnergy = 0;
        }
        if (state.storyMode && state.storyMode.active) {
          updateStoryMode(dt);
        } else if (threat.spawnMult > 0 && !state.allBossesCleared && !bossActiveNow) {
          const _isL1 = getCurrentMap().id === 'indian_ocean';
          const _isL1Z1 = _isL1 && threat.lvl <= 1;
          // Hidden dynamic spawn director: quietly steps global spawn pacing every ~7s from HP band & kill tempo
          if (!state.spawnDirector) state.spawnDirector = createSpawnDirectorState();
          tickSpawnDirector(state.spawnDirector, dt, p.hp / Math.max(1, p.maxHp));
          // Quick climb-out buffer off USS Enterprise (~1.5 NM) so first radar contacts appear right away!
          if (_isL1Z1 && distNM < 1.5) {
            state.spawnTimer = Math.min(state.spawnTimer, 0.35);
          } else {
            // Brief 0.85s patrol breather after clearing early bogeys so the sky stays lively
            if (_isL1Z1 && state.kills < 10) {
              if (state.enemies.length > 0) {
                state._hadL1Contacts = true;
              } else if (state._hadL1Contacts) {
                state._hadL1Contacts = false;
                state.spawnTimer = Math.max(state.spawnTimer, 0.85 + Math.random() * 0.3);
              }
            }
            state.spawnTimer -= dt;
            const spawnPlan = computeArcadeSpawnPlan({
              isLevel1: _isL1,
              isL1Z1: _isL1Z1,
              threat,
              playerLevel: p.level,
              stateTime: state.time,
              director: state.spawnDirector
            });
            if (state.spawnTimer <= 0 && state.enemies.length < spawnPlan.maxCap) {
              state.spawnTimer = spawnPlan.nextInterval;
              for (let i = 0; i < spawnPlan.pack; i++) spawnEnemy();
            }
          }
        }

        // Zone Bosses now spawn strictly after splashing that zone's normal-enemy kill target!

        // Update Enemies (off-altitude plane runs in near-stasis time dilation!)
        for (let i = state.enemies.length - 1; i >= 0; i--) {
          const e = state.enemies[i];
          if (e.hp <= 0) { swapRemove(state.enemies, i); continue; }
          const eTimeScale = getPlaneTimeScale(e.plane, p);
          const eDt = dt * eTimeScale;
          e.hitFlash = Math.max(0, e.hitFlash - dt);
          e.phaseTimer += eDt;
          if ((e.burnTimer || 0) > 0 && eDt > 0) {
            e.burnTimer = Math.max(0, e.burnTimer - eDt);
            e._burnTick = (e._burnTick || 0) - eDt;
            if (e._burnTick <= 0) {
              e._burnTick = 0.35;
              damageEnemy(e, (e.burnDps || 40) * 0.35, true, 'gun');
              pushParticle({
                kind: 'spark', x: e.x + (Math.random() - 0.5) * 14, y: e.y + (Math.random() - 0.5) * 14,
                plane: e.plane, vx: (Math.random() - 0.5) * 40, vy: -24 - Math.random() * 35,
                life: 0.25, maxLife: 0.25, size: 2.8, color: Math.random() < 0.5 ? '#fde047' : '#f97316'
              });
              if (e.hp <= 0) { swapRemove(state.enemies, i); continue; }
            }
          }

          const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy) || 1;
          // Despawn enemies left far behind across the ocean
          if (dist > Math.max(W, H) * 1.45 && e.type !== 'boss') {
            swapRemove(state.enemies, i); continue;
          }

          if (e.fleeing) {
            const away = Math.atan2(e.y - p.y, e.x - p.x);
            e.angle = away;
            e.x += Math.cos(away) * (e.speed * 2.2) * dt;
            e.y += Math.sin(away) * (e.speed * 2.2) * dt;
            if (dist > Math.max(W, H) * 0.95) swapRemove(state.enemies, i);
            continue;
          }
          if (e.type === 'boss') {
            if (e.isMultiPartBear && e.bearSys) {
              const bearStep = stepBearBossBehavior(e, p, eDt);
              const bSys = e.bearSys;

              // Emit Phase 1 turret bursts (Phase 2 MAMA BEAR fires zero projectiles!)
              if (bearStep.firedShots.length > 0 && !((state.empJamTimer || 0) > 0)) {
                for (let si = 0; si < bearStep.firedShots.length; si++) {
                  const s = bearStep.firedShots[si];
                  pushEnemyBullet(state.enemyBullets, {
                    x: s.x, y: s.y, vx: s.vx, vy: s.vy,
                    plane: 1, r: 4.6, color: '#fb923c', life: 2.6
                  }, true);
                }
              }

              // Emit permanent trailing black smoke from destroyed turrets & wisps from damaged turrets
              for (let ti = 0; ti < bSys.turrets.length; ti++) {
                const t = bSys.turrets[ti];
                const stage = getTurretDamageStage(t);
                if (stage === 'destroyed' || stage === 'damaged') {
                  t.smokeTimer = (t.smokeTimer || 0) - eDt;
                  if (t.smokeTimer <= 0) {
                    t.smokeTimer = stage === 'destroyed' ? 0.11 : 0.28;
                    const backVx = -Math.cos(e.angle) * (stage === 'destroyed' ? 36 : 22) + (Math.random() - 0.5) * 16;
                    const backVy = -Math.sin(e.angle) * (stage === 'destroyed' ? 36 : 22) + (Math.random() - 0.5) * 16;
                    pushParticle({
                      kind: 'smoke', variant: ti % 3,
                      x: t.wx + (Math.random() - 0.5) * 6,
                      y: t.wy + (Math.random() - 0.5) * 6,
                      plane: e.plane,
                      vx: backVx, vy: backVy,
                      life: stage === 'destroyed' ? 0.92 : 0.52,
                      maxLife: stage === 'destroyed' ? 0.92 : 0.52,
                      size: stage === 'destroyed' ? 22 : 13,
                      grow: 1.5,
                      color: stage === 'destroyed' ? '#1e293b' : '#475569'
                    });
                    if (stage === 'destroyed' && Math.random() < 0.35) {
                      pushParticle({
                        kind: 'spark',
                        x: t.wx, y: t.wy, plane: e.plane,
                        vx: backVx * 1.4, vy: backVy * 1.4,
                        life: 0.28, maxLife: 0.28, size: 2.0, color: '#fb923c'
                      });
                    }
                  }
                }
              }

              // MAMA BEAR angry steam puffs + progressive hull smoke/fire as HP drops to zero
              if (bSys.enraged) {
                const hullStage = getBearHullDamageStage(e);
                bSys.damageSmokeTimer = (bSys.damageSmokeTimer || 0) - eDt;
                if (bSys.damageSmokeTimer <= 0) {
                  bSys.damageSmokeTimer = hullStage >= 3 ? 0.06 : (hullStage >= 2 ? 0.09 : (hullStage >= 1 ? 0.14 : 0.22));
                  const backVx = -Math.cos(e.angle) * 65 + (Math.random() - 0.5) * 24;
                  const backVy = -Math.sin(e.angle) * 65 + (Math.random() - 0.5) * 24;
                  const perpX = -Math.sin(e.angle), perpY = Math.cos(e.angle);
                  const sideOff = (Math.random() - 0.5) * 115;
                  pushParticle({
                    kind: hullStage >= 2 && Math.random() < 0.45 ? 'fire' : 'smoke',
                    variant: Math.floor(Math.random() * 3),
                    x: e.x + perpX * sideOff,
                    y: e.y + perpY * sideOff,
                    plane: e.plane,
                    vx: backVx, vy: backVy,
                    life: hullStage >= 2 ? 0.78 : 0.62,
                    maxLife: hullStage >= 2 ? 0.78 : 0.62,
                    size: hullStage >= 3 ? 32 : (hullStage >= 1 ? 24 : 18),
                    grow: 1.55,
                    color: hullStage >= 1 ? '#1e293b' : '#fca5a5'
                  });
                }

                // Trigger MAMA BEAR "блин! блин! FLAT SPIN!" catch-and-throw!
                if (bearStep.caughtPlayer && !p.flatSpin) {
                  p.flatSpin = {
                    phase: 'pull',
                    timer: 0,
                    bear: e,
                    flingVx: 0,
                    flingVy: 0
                  };
                  AudioFX.bossPhaseHorn();
                  state.screenShake = Math.max(state.screenShake || 0, 12);
                  showBanner(BEAR_BOSS_CONFIG.flatSpin.bannerText, 'border-rose-500 text-amber-300');
                  addFloatingText(p.x, p.y - 44, BEAR_BOSS_CONFIG.flatSpin.bannerText, '#fde047', 14);
                }
              }
              continue;
            }
            if (e.isMultiPartSokol && e.sokolSys) {
              const sokolStep = stepSokolBossBehavior(e, p, eDt, dt);
              const sSys = e.sokolSys;

              // Emit Phase 1 naval turret bursts on Hard Deck
              if (sokolStep.bullets.length > 0 && !((state.empJamTimer || 0) > 0)) {
                for (let si = 0; si < sokolStep.bullets.length; si++) {
                  const s = sokolStep.bullets[si];
                  pushEnemyBullet(state.enemyBullets, {
                    x: s.x, y: s.y, vx: s.vx, vy: s.vy,
                    plane: 0, r: s.r || 5.5, color: s.color || '#fb923c', life: s.life || 3.8
                  }, true);
                }
              }

              // Emit Phase 2 RA-RA-RASPUTIN inward cursed wake-waves
              if (sokolStep.waves.length > 0) {
                if (!state.sokolWaves) state.sokolWaves = [];
                for (let wi = 0; wi < sokolStep.waves.length; wi++) {
                  const wv = sokolStep.waves[wi];
                  state.sokolWaves.push(wv);
                  spawnRing(wv.originX, wv.originY, '#f87171', 8, 52, 0);
                }
                AudioFX.waterSplash();
              }

              // Phase 1 turret smoke/sparks
              for (let ti = 0; ti < sSys.turrets.length; ti++) {
                const t = sSys.turrets[ti];
                const stage = getSokolTurretDamageStage(t);
                if (stage === 'destroyed' || stage === 'smoking' || stage === 'burning') {
                  t.smokeTimer = (t.smokeTimer || 0) - eDt;
                  if (t.smokeTimer <= 0) {
                    t.smokeTimer = stage === 'destroyed' ? 0.12 : 0.26;
                    const backVx = -Math.cos(e.angle) * 26 + (Math.random() - 0.5) * 16;
                    const backVy = -Math.sin(e.angle) * 26 + (Math.random() - 0.5) * 16;
                    pushParticle({
                      kind: 'smoke', variant: ti % 3,
                      x: t.wx + (Math.random() - 0.5) * 6,
                      y: t.wy + (Math.random() - 0.5) * 6,
                      plane: 0,
                      vx: backVx, vy: backVy,
                      life: stage === 'destroyed' ? 0.90 : 0.52,
                      maxLife: stage === 'destroyed' ? 0.90 : 0.52,
                      size: stage === 'destroyed' ? 22 : 13,
                      grow: 1.48,
                      color: stage === 'destroyed' ? '#1e293b' : '#475569'
                    });
                  }
                }
              }

              // Phase 2 RA-RA-RASPUTIN progressive hull battle smoke/crimson wisps
              if (sSys.enraged) {
                const hullStage = getSokolHullDamageStage(e);
                sSys.damageSmokeTimer = (sSys.damageSmokeTimer || 0) - eDt;
                if (sSys.damageSmokeTimer <= 0) {
                  sSys.damageSmokeTimer = hullStage >= 3 ? 0.06 : (hullStage >= 2 ? 0.10 : (hullStage >= 1 ? 0.15 : 0.22));
                  const backVx = -Math.cos(e.angle) * 58 + (Math.random() - 0.5) * 22;
                  const backVy = -Math.sin(e.angle) * 58 + (Math.random() - 0.5) * 22;
                  pushParticle({
                    kind: hullStage >= 2 && Math.random() < 0.45 ? 'fire' : 'smoke',
                    variant: Math.floor(Math.random() * 3),
                    x: e.x + (Math.random() - 0.5) * 68,
                    y: e.y + (Math.random() - 0.5) * 68,
                    plane: 0,
                    vx: backVx, vy: backVy,
                    life: hullStage >= 2 ? 0.78 : 0.58,
                    maxLife: hullStage >= 2 ? 0.78 : 0.58,
                    size: hullStage >= 3 ? 30 : (hullStage >= 1 ? 22 : 16),
                    grow: 1.5,
                    color: hullStage >= 1 ? '#1e293b' : '#f87171'
                  });
                }
              }
              continue;
            }
            if (e.isMultiPartVlastitel && e.vlastitelSys) {
              let escortCount = 0;
              for (let ei2 = 0; ei2 < state.enemies.length; ei2++) {
                const other = state.enemies[ei2];
                if (other && other.isVlastitelEscort && other.hp > 0) escortCount++;
              }
              const vStep = stepVlastitelBossBehavior(e, p, eDt, { activeEscortCount: escortCount });
              const vSys = e.vlastitelSys;

              // Enforce AWACS ROE outer airspace bounds cleanly
              enforceBossAirspaceBoundary(e, getActiveRoeMaxPx(), eDt, SAFE_ZONE_PX + (e.r || 112) + 36);

              // Emit Phase 1 subsystem bursts (flak/plasma & stern Cherenkov rings)
              if (vStep.bullets.length > 0 && !((state.empJamTimer || 0) > 0)) {
                for (let bi = 0; bi < vStep.bullets.length; bi++) {
                  const s = vStep.bullets[bi];
                  pushEnemyBullet(state.enemyBullets, {
                    x: s.x, y: s.y, vx: s.vx, vy: s.vy,
                    plane: 1, r: s.r || 5.5, color: s.color || '#fb7185', life: s.life || 4.0
                  }, true);
                }
              }

              // Scramble MiG-25 Foxbat escorts from Belly Hangar Bay!
              if (vStep.launchEscorts.length > 0) {
                AudioFX.afterburnerPulse();
                for (let li = 0; li < vStep.launchEscorts.length; li++) {
                  const le = vStep.launchEscorts[li];
                  spawnRing(le.x, le.y, '#fb7185', 8, 48, 1);
                  state.enemies.push({
                    id: Math.random(),
                    type: 'ace',
                    isVlastitelEscort: true,
                    sprite: 'foxbat',
                    plane: 1,
                    x: le.x,
                    y: le.y,
                    angle: le.angle,
                    hp: 95,
                    maxHp: 95,
                    speed: 178,
                    r: 18,
                    score: 180,
                    xp: 22,
                    fireRate: 1.85,
                    fireTimer: 1.1,
                    hitFlash: 0,
                    lootMult: 1.4
                  });
                }
              }

              // Subsystem smoking/burning damage trails
              for (let si = 0; si < vSys.subsystems.length; si++) {
                const s = vSys.subsystems[si];
                const stage = getVlastitelSubsystemStage(s);
                if (stage === 'destroyed' || stage === 'smoking' || stage === 'burning') {
                  s.smokeTimer = (s.smokeTimer || 0) - eDt;
                  if (s.smokeTimer <= 0) {
                    s.smokeTimer = stage === 'destroyed' ? 0.14 : 0.28;
                    pushParticle({
                      kind: 'smoke', variant: si % 3,
                      x: s.wx + (Math.random() - 0.5) * 10,
                      y: s.wy + (Math.random() - 0.5) * 10,
                      plane: 1,
                      vx: -Math.cos(e.angle) * 28, vy: -Math.sin(e.angle) * 28,
                      life: stage === 'destroyed' ? 0.90 : 0.55,
                      maxLife: stage === 'destroyed' ? 0.90 : 0.55,
                      size: stage === 'destroyed' ? 22 : 14,
                      grow: 1.45,
                      color: stage === 'destroyed' ? '#1e293b' : '#475569'
                    });
                  }
                }
              }

              // Phase 2 Ionized Tail Slipstream burn damage (Angels 20)
              if (vStep.wakeHit) {
                damagePlayer(VLASTITEL_BOSS_CONFIG.wake.damage);
                addFloatingText(p.x, p.y - 26, 'ION WAKE BURN!', '#38bdf8', 10);
              }

              // Phase 2 Cherenkov Shockwave Dome telegraph, detonation & Angels 20 knockback
              if (vStep.shockwaveWarn) {
                AudioFX.vlastitelGeigerWarn();
                showBanner('☢ CHERENKOV BLAST CHARGING • DIVE TO HARD DECK! ☢', 'border-sky-400 text-sky-100');
              }
              if (vStep.shockwaveBlast) {
                AudioFX.vlastitelShockwave();
                state.screenShake = Math.max(state.screenShake || 0, 16);
                spawnRing(e.x, e.y, '#38bdf8', 36, VLASTITEL_BOSS_CONFIG.shockwave.maxRadiusPx, 1);
                if (p.plane === 0) {
                  addFloatingText(p.x, p.y - 34, 'DODGED BELOW DOME!', '#4ade80', 11);
                }
              }
              if (vStep.shockwaveHitPlayer) {
                damagePlayer(VLASTITEL_BOSS_CONFIG.shockwave.damage);
                const pushAng = Math.atan2(p.y - e.y, p.x - e.x);
                p.x += Math.cos(pushAng) * 120;
                p.y += Math.sin(pushAng) * 120;
                state.screenShake = Math.max(state.screenShake || 0, 18);
                addFloatingText(p.x, p.y - 34, '☢ RADIATION BLAST!', '#38bdf8', 13);
              }
              continue;
            }
            if (e.isMultiPartZubr && e.zubrSys) {
              let skiffCount = 0;
              for (let ei2 = 0; ei2 < state.enemies.length; ei2++) {
                const other = state.enemies[ei2];
                if (other && other.isZubrSkiff && other.hp > 0) skiffCount++;
              }
              const zStep = stepZubrBossBehavior(e, p, eDt, { activeSkiffCount: skiffCount });
              const zSys = e.zubrSys;

              enforceBossAirspaceBoundary(e, getActiveRoeMaxPx(), eDt, SAFE_ZONE_PX + (e.r || 128) + 36);

              // Stern 3-fan backblast pushback when tail-chasing on Hard Deck
              if ((zStep.fanPushX || zStep.fanPushY) && p.plane === 0) {
                p.x += zStep.fanPushX;
                p.y += zStep.fanPushY;
                state.screenShake = Math.max(state.screenShake || 0, 4);
              }

              // Emit Phase 1 subsystem salvos & Phase 2 Ogon Ring rockets
              if (zStep.shots.length > 0 && !((state.empJamTimer || 0) > 0)) {
                for (let bi = 0; bi < zStep.shots.length; bi++) {
                  const s = zStep.shots[bi];
                  pushEnemyBullet(state.enemyBullets, {
                    x: s.x, y: s.y, vx: s.vx, vy: s.vy,
                    plane: 0, r: s.r || 5.5, color: s.color || '#fb923c', life: s.life || 3.6
                  }, true);
                }
              }

              // Launch mini Matryoshka Hover-Skiffs out of the Bow Assault Ramp!
              if (zStep.launchSkiffs.length > 0) {
                AudioFX.zubrHoverDrift();
                for (let li = 0; li < zStep.launchSkiffs.length; li++) {
                  const sk = zStep.launchSkiffs[li];
                  spawnRing(sk.x, sk.y, '#fde047', 8, 52, 0);
                  state.enemies.push({
                    id: Math.random(),
                    type: 'matryoshkaSkiff',
                    isZubrSkiff: true,
                    isSurface: true,
                    isNaval: true,
                    plane: 0,
                    x: sk.x,
                    y: sk.y,
                    angle: sk.angle,
                    hp: 96,
                    maxHp: 96,
                    speed: 132,
                    r: 19,
                    score: 165,
                    xp: 18,
                    fireRate: 2.05,
                    fireTimer: 1.0,
                    hitFlash: 0,
                    lootMult: 1.4
                  });
                }
              }

              // Subsystem damage smoke trails
              for (let si = 0; si < zSys.subsystems.length; si++) {
                const s = zSys.subsystems[si];
                const stage = getZubrSubsystemStage(s);
                if (stage === 'destroyed' || stage === 'damaged') {
                  s.smokeTimer = (s.smokeTimer || 0) - eDt;
                  if (s.smokeTimer <= 0) {
                    s.smokeTimer = stage === 'destroyed' ? 0.14 : 0.28;
                    pushParticle({
                      kind: 'smoke', variant: si % 3,
                      x: s.wx + (Math.random() - 0.5) * 12,
                      y: s.wy + (Math.random() - 0.5) * 12,
                      plane: 0,
                      vx: -Math.cos(e.angle) * 26, vy: -Math.sin(e.angle) * 26,
                      life: stage === 'destroyed' ? 0.85 : 0.52,
                      maxLife: stage === 'destroyed' ? 0.85 : 0.52,
                      size: stage === 'destroyed' ? 22 : 14,
                      grow: 1.45,
                      color: stage === 'destroyed' ? '#1e293b' : '#475569'
                    });
                  }
                }
              }

              if (zStep.driftCue) {
                AudioFX.zubrHoverDrift();
                state.screenShake = Math.max(state.screenShake || 0, 8);
              }
              if (zStep.ogonWarn) {
                AudioFX.zubrOgonSalvo();
                showBanner('⚠ 140mm OGON RING BARRAGE INCOMING! ⚠', 'border-amber-400 text-amber-100');
              }
              if (zStep.ogonBurst) {
                AudioFX.zubrOgonSalvo();
                state.screenShake = Math.max(state.screenShake || 0, 14);
                spawnRing(e.x, e.y, '#fbbf24', 22, 260, 0);
              }
              if (zStep.mineHitPlayer) {
                AudioFX.zubrMineDetonate();
                damagePlayer(ZUBR_BOSS_CONFIG.seaMines.playerBlastDamage);
                spawnExplosion(p.x, p.y, 0, '#fb923c', 18, true);
                addFloatingText(p.x, p.y - 30, 'SEA MINE HIT!', '#fda4af', 12);
              }
              continue;
            }
            if (e.isMultiPartEkranoplan && e.ekSys) {
              const ekDt = dt; // Dual-plane bosses shift fluidly across both altitudes in real time
              const ekStep = stepEkranoplanBossBehavior(e, p, ekDt);
              const ekSys = e.ekSys;
              const ekCfg = getEkranoplanConfig(ekSys.variant);

              enforceBossAirspaceBoundary(e, getActiveRoeMaxPx(), ekDt, SAFE_ZONE_PX + (e.r || 148) + 36);

              // Dual-plane climb/plunge telegraphs & cloud-punch shockwaves!
              if (ekStep.planeShiftStart) {
                const climbing = ekStep.planeShiftStart.toPlane === 1;
                AudioFX.ekranoplanPlaneShift(climbing);
                const bNm = ekSys.variant === 'be2500' ? 'BERIEV Be-2500' : 'P-903 LUN';
                showBanner(
                  climbing ? `▲ ${bNm} ZOOM-CLIMBING TO ANGELS 20! ▲` : `▼ ${bNm} PLUNGING TO HARD DECK WIG! ▼`,
                  climbing ? 'border-sky-400 text-sky-100' : 'border-amber-400 text-amber-100'
                );
              }
              if (ekStep.planeShiftComplete) {
                const climbed = ekStep.planeShiftComplete.toPlane === 1;
                state.screenShake = Math.max(state.screenShake || 0, 12);
                spawnRing(e.x, e.y, climbed ? '#38bdf8' : '#e0f2fe', 24, 300, e.plane);
                if (!climbed) AudioFX.waterSplash();
              }

              // Emit Phase 1 subsystem salvos & Phase 2 Zmey Gorynych Triple Dragon Sweeps
              if (ekStep.shots.length > 0 && !((state.empJamTimer || 0) > 0)) {
                for (let bi = 0; bi < ekStep.shots.length; bi++) {
                  const s = ekStep.shots[bi];
                  pushEnemyBullet(state.enemyBullets, {
                    x: s.x, y: s.y, vx: s.vx, vy: s.vy,
                    plane: s.plane, r: s.r || 6, color: s.color || '#fb923c', life: s.life || 3.6
                  }, true);
                }
              }
              if (ekStep.dragonSweepFired) {
                AudioFX.ekranoplanDragonSweep();
                state.screenShake = Math.max(state.screenShake || 0, 11);
                spawnRing(e.x, e.y, '#fb923c', 18, 220, e.plane);
              }

              // Subsystem damage smoke trails
              for (let si = 0; si < ekSys.subsystems.length; si++) {
                const s = ekSys.subsystems[si];
                const stage = getEkranoplanSubsystemStage(s);
                if (stage === 'destroyed' || stage === 'damaged') {
                  s.smokeTimer = (s.smokeTimer || 0) - ekDt;
                  if (s.smokeTimer <= 0) {
                    s.smokeTimer = stage === 'destroyed' ? 0.14 : 0.28;
                    pushParticle({
                      kind: 'smoke', variant: si % 3,
                      x: s.wx + (Math.random() - 0.5) * 14,
                      y: s.wy + (Math.random() - 0.5) * 14,
                      plane: e.plane,
                      vx: -Math.cos(e.angle) * 30, vy: -Math.sin(e.angle) * 30,
                      life: stage === 'destroyed' ? 0.85 : 0.52,
                      maxLife: stage === 'destroyed' ? 0.85 : 0.52,
                      size: stage === 'destroyed' ? 24 : 15,
                      grow: 1.45,
                      color: stage === 'destroyed' ? '#1e293b' : '#475569'
                    });
                  }
                }
              }

              if (ekStep.wakeHit) {
                damagePlayer(ekCfg.wake.damage);
                addFloatingText(
                  p.x, p.y - 26,
                  ekSys.variant === 'be2500' ? 'CRYO WAKE FREEZE!' : 'DRAGON WAKE BURN!',
                  ekSys.variant === 'be2500' ? '#7dd3fc' : '#fb923c',
                  10
                );
              }
              if (ekStep.blizzardWarn) {
                AudioFX.vlastitelGeigerWarn();
                showBanner('❄ STRATOSPHERIC BLIZZARD CHARGING • DIVE TO HARD DECK! ❄', 'border-sky-300 text-sky-100');
              }
              if (ekStep.blizzardBlast) {
                AudioFX.ekranoplanBlizzardBlast();
                state.screenShake = Math.max(state.screenShake || 0, 17);
                spawnRing(e.x, e.y, '#bae6fd', 36, ekCfg.blizzardDome.maxRadiusPx, 1);
                if (p.plane === 0) {
                  addFloatingText(p.x, p.y - 34, 'DODGED BELOW BLIZZARD!', '#4ade80', 11);
                }
              }
              if (ekStep.blizzardHitPlayer) {
                damagePlayer(ekCfg.blizzardDome.damage);
                const pushAng = Math.atan2(p.y - e.y, p.x - e.x);
                p.x += Math.cos(pushAng) * 130;
                p.y += Math.sin(pushAng) * 130;
                state.screenShake = Math.max(state.screenShake || 0, 18);
                addFloatingText(p.x, p.y - 34, '❄ CRYO SHOCKWAVE!', '#bae6fd', 13);
              }
              if (ekStep.mineHitPlayer) {
                AudioFX.ekranoplanBlizzardBlast();
                damagePlayer(ekCfg.cryoMines.playerBlastDamage);
                spawnExplosion(p.x, p.y, 0, '#38bdf8', 18, true);
                addFloatingText(p.x, p.y - 30, 'CRYO MINE HIT!', '#bae6fd', 12);
              }
              continue;
            }
            const bk = e.bossKey || 'bear';
            if ((e.bossPhase || 1) >= 2 && Math.random() < ((e.bossPhase || 1) >= 3 ? 0.65 : 0.35) * eTimeScale) {
              pushParticle({
                x: e.x + (Math.random() - 0.5) * e.r * 1.1, y: e.y + (Math.random() - 0.5) * e.r * 1.1,
                plane: e.plane, vx: (Math.random() - 0.5) * 28, vy: (Math.random() - 0.5) * 28,
                life: 0.65, maxLife: 0.65, size: 5 + Math.random() * 5,
                color: (e.bossPhase || 1) >= 3 ? (Math.random() < 0.5 ? '#f97316' : '#334155') : '#475569'
              });
            }
            if (e.isSurface) {
              // Naval Capital Ships & Heavy Armored Ground Bosses stay locked on Hard Deck (plane 0)
              e.plane = 0;
              const desiredAngle = Math.atan2(dy, dx) + (dist < 220 ? Math.PI * 0.42 : 0.14);
              let aDiff = desiredAngle - e.angle;
              while (aDiff > Math.PI) aDiff -= Math.PI * 2;
              while (aDiff < -Math.PI) aDiff += Math.PI * 2;
              const maxTurn = (e.isNaval ? 0.55 : 0.85) * eDt;
              e.angle += Math.max(-maxTurn, Math.min(maxTurn, aDiff));
              const lookD = e.r + 22;
              const _surfMaxR = getBossMaxRadius(getActiveRoeMaxPx(), e.r || 44, SAFE_ZONE_PX + (e.r || 44) + 36);
              const okAt = (tx, ty) => (isOceanAt(tx, ty) === !!e.isNaval) && (!Number.isFinite(_surfMaxR) || (tx * tx + ty * ty) <= _surfMaxR * _surfMaxR);
              if (!okAt(e.x + Math.cos(e.angle) * lookD, e.y + Math.sin(e.angle) * lookD)) {
                const tries = [0.65, -0.65, 1.35, -1.35, 2.2, -2.2, Math.PI];
                for (const off of tries) {
                  const ca = e.angle + off;
                  if (okAt(e.x + Math.cos(ca) * lookD, e.y + Math.sin(ca) * lookD)) { e.angle = ca; break; }
                }
              }
              const nx = e.x + Math.cos(e.angle) * e.speed * eDt;
              const ny = e.y + Math.sin(e.angle) * e.speed * eDt;
              if (okAt(nx, ny)) { e.x = nx; e.y = ny; }
              if (e.isNaval && Math.random() < 0.45 * eTimeScale) {
                const bx = e.x - Math.cos(e.angle) * (e.r * 1.15);
                const by = e.y - Math.sin(e.angle) * (e.r * 1.15);
                pushParticle({ x: bx, y: by, plane: 0, vx: (Math.random()-0.5)*16, vy: (Math.random()-0.5)*16, life: 0.75, maxLife: 0.75, size: 7 + Math.random()*5, color: 'rgba(224,242,254,0.45)' });
              }
            } else if (bk === 'kosmos' || bk === 'zetaPrime' || bk === 'overlordCore') {
              // Massive Orbital Station / Area 51 Mothership slowly drifts and rotates its weapons ring!
              e.spinAngle = (e.spinAngle || 0) + eDt * 0.55;
              const driftAng = Math.atan2(dy, dx);
              if (dist > 220) { e.x += Math.cos(driftAng) * e.speed * eDt; e.y += Math.sin(driftAng) * e.speed * eDt; }
              if (Math.floor(e.phaseTimer / 7.5) > Math.floor((e.phaseTimer - eDt) / 7.5)) {
                e.plane = e.plane === 0 ? 1 : 0;
                spawnRing(e.x, e.y, PLANE_CFG[e.plane].color, 26, 110, e.plane);
                addFloatingText(e.x, e.y - 54, 'KOSMOS-86 → ' + PLANE_CFG[e.plane].name, '#f43f5e', 11);
              }
            } else if (bk === 'foxbat' || bk === 'ferret' || bk === 'firefox' || bk === 'felon' || bk === 'mig41' || bk === 'checkmate') {
              // High-speed Mach-3 prototype interceptor swooping strafe dashes & frequent plane swaps!
              const orbitAng = Math.atan2(dy, dx) + (dist < 240 ? Math.PI * 0.52 : 0.18);
              const dashBoost = (Math.sin(e.phaseTimer * 2.2) > 0.55) ? 1.65 : 1.0;
              e.x += Math.cos(orbitAng) * e.speed * dashBoost * eDt;
              e.y += Math.sin(orbitAng) * e.speed * dashBoost * eDt;
              if (Math.floor(e.phaseTimer / 4.8) > Math.floor((e.phaseTimer - eDt) / 4.8)) {
                e.plane = e.plane === 0 ? 1 : 0;
                spawnRing(e.x, e.y, PLANE_CFG[e.plane].color, 18, 80, e.plane);
                addFloatingText(e.x, e.y - 38, 'FOXBAT → ' + PLANE_CFG[e.plane].name, '#38bdf8', 11);
              }
            } else if (bk === 'bear' || bk === 'backfire' || bk === 'blackjackBoss' || bk === 'mriya' || bk === 'candid' || bk === 'albatross' || bk === 'tu2000') {
              // ★ Tu-95MS "BEAR-H" / Tu-22M3 "BACKFIRE-C" / Tu-160 "BLACKJACK-M" HEAVY BOMBER SWEEP AI:
              // Never snaps its nose to the player! Flies heavy sweeping bombing runs, extends past the screen edge,
              // then banks around in wide off-screen turns while its tail & beam turrets defend it!
              const phB = e.bossPhase || 1;
              if (!e.bearState) {
                e.bearState = 'pass';
                e.bearTimer = 0;
                e.bearSide = Math.random() < 0.5 ? 1 : -1;
                e.angle = Math.atan2(dy, dx) + e.bearSide * 0.28;
              }
              e.bearTimer += eDt;
              const toP = Math.atan2(dy, dx);
              const fwdX = Math.cos(e.angle), fwdY = Math.sin(e.angle);
              const alongDot = dx * fwdX + dy * fwdY; // >0 player ahead, <0 passed player!
              const offscreenRange = Math.max(540, Math.min(820, Math.max(W, H) * 0.68));
              const cruiseSpd = (e.speed || 70) * (phB >= 3 ? 1.88 : (phB === 2 ? 1.70 : 1.54));

              if (e.bearState === 'pass') {
                // Deliberate heavy bomber pass aimed along a flanking beam offset (never nose-on turret!)
                const beamOff = e.bearSide * (dist > 340 ? 0.24 : 0.42);
                const desired = toP + beamOff;
                let aDiff = desired - e.angle;
                while (aDiff > Math.PI) aDiff -= Math.PI * 2;
                while (aDiff < -Math.PI) aDiff += Math.PI * 2;
                const maxTurn = (phB >= 3 ? 0.46 : 0.34) * eDt;
                e.angle += Math.max(-maxTurn, Math.min(maxTurn, aDiff));
                // Once we fly past the player's beam (or finish a 5.2s leg), commit and extend off-screen!
                if ((alongDot < -70 && dist < 440) || e.bearTimer > 5.4) {
                  e.bearState = 'egress';
                  e.bearTimer = 0;
                }
              } else if (e.bearState === 'egress') {
                // Hold steady bomber heading and extend cleanly off-screen!
                const gentle = e.bearSide * 0.08 * eDt;
                e.angle += gentle;
                if (dist > offscreenRange || e.bearTimer > 4.2) {
                  e.bearState = 'bank_turn';
                  e.bearTimer = 0;
                  e.bearSide = (Math.random() < 0.65) ? -e.bearSide : e.bearSide;
                  // Optionally shift altitude cleanly during the wide off-screen turnaround in Phase 2+
                  if (sessionUnlocks.altitude && phB >= 2 && Math.random() < 0.55) {
                    e.plane = e.plane === 0 ? 1 : 0;
                    spawnRing(e.x, e.y, PLANE_CFG[e.plane].color, 20, 88, e.plane);
                    addFloatingText(e.x, e.y - 42, `BEAR-H → ${PLANE_CFG[e.plane].name}`, '#facc15', 11);
                  }
                }
              } else {
                // Wide, committed heavy banking turnaround back onto a fresh intercept vector!
                const targetAng = toP + e.bearSide * 0.24;
                let aDiff = targetAng - e.angle;
                while (aDiff > Math.PI) aDiff -= Math.PI * 2;
                while (aDiff < -Math.PI) aDiff += Math.PI * 2;
                const bankTurn = (phB >= 3 ? 0.72 : (phB === 2 ? 0.62 : 0.54)) * eDt;
                e.angle += Math.max(-bankTurn, Math.min(bankTurn, aDiff));
                if (Math.abs(aDiff) < 0.32 || e.bearTimer > 5.0) {
                  e.bearState = 'pass';
                  e.bearTimer = 0;
                }
              }

              // Keep clear of Carrier CIWS bubble by gently steering around it
              const cDist = Math.hypot(e.x, e.y);
              if (cDist < SAFE_ZONE_PX + 210) {
                const awayC = Math.atan2(e.y, e.x);
                let cDiff = awayC - e.angle;
                while (cDiff > Math.PI) cDiff -= Math.PI * 2;
                while (cDiff < -Math.PI) cDiff += Math.PI * 2;
                e.angle += Math.max(-1.1 * eDt, Math.min(1.1 * eDt, cDiff));
              }

              e.x += Math.cos(e.angle) * cruiseSpd * eDt;
              e.y += Math.sin(e.angle) * cruiseSpd * eDt;

              // Subtle 4-engine turboprop contrail wisps off the swept wings!
              if (Math.random() < 0.42 * eTimeScale) {
                const perp = e.angle + Math.PI / 2;
                const wOff = (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.5 ? 26 : 50);
                pushParticle({
                  x: e.x - Math.cos(e.angle) * 18 + Math.cos(perp) * wOff,
                  y: e.y - Math.sin(e.angle) * 18 + Math.sin(perp) * wOff,
                  plane: e.plane, vx: -Math.cos(e.angle) * 18, vy: -Math.sin(e.angle) * 18,
                  life: 0.75, maxLife: 0.75, size: 3.4, color: 'rgba(226, 232, 240, 0.34)'
                });
              }
            } else {
              // Buran-X Space Plane & other aerial bosses steady mid-range orbital sweep
              const orbitAng = Math.atan2(dy, dx) + (dist < 230 ? Math.PI * 0.45 : 0);
              e.x += Math.cos(orbitAng) * e.speed * eDt;
              e.y += Math.sin(orbitAng) * e.speed * eDt;
              const swapInt = bk === 'buran' ? 5.5 : 8.5;
              if (Math.floor(e.phaseTimer / swapInt) > Math.floor((e.phaseTimer - eDt) / swapInt)) {
                e.plane = e.plane === 0 ? 1 : 0;
                spawnRing(e.x, e.y, PLANE_CFG[e.plane].color, 20, 88, e.plane);
                addFloatingText(e.x, e.y - 42, `${e.bossCfg ? e.bossCfg.shortName : 'BOSS'} → ${PLANE_CFG[e.plane].name}`, '#facc15', 11);
              }
            }
          } else if (e.isSurface) {
            // Ground vehicles (BMP-2 / T-72) & Soviet Navy Frigates patrol steadily on Hard Deck
            e.plane = 0;
            const toPlayer = Math.atan2(dy, dx);
            const flank = dist < 190 ? (e.turnSign * 0.95) : (e.turnSign * 0.22);
            let aDiff = (toPlayer + flank) - e.angle;
            while (aDiff > Math.PI) aDiff -= Math.PI * 2;
            while (aDiff < -Math.PI) aDiff += Math.PI * 2;
            const maxTurn = (e.isNaval ? 0.75 : (e.type === 'tank' ? 1.1 : 1.55)) * eDt;
            e.angle += Math.max(-maxTurn, Math.min(maxTurn, aDiff));
            const lookD = e.r + 18;
            const okAt = (tx, ty) => (e.isAmphibious || e.type === 'hind' || e.type === 'ka50') ? true : (isOceanAt(tx, ty) === !!e.isNaval);
            if (!okAt(e.x + Math.cos(e.angle) * lookD, e.y + Math.sin(e.angle) * lookD)) {
              const tries = [0.75, -0.75, 1.5, -1.5, 2.35, -2.35, Math.PI];
              for (const off of tries) {
                const ca = e.angle + off;
                if (okAt(e.x + Math.cos(ca) * lookD, e.y + Math.sin(ca) * lookD)) { e.angle = ca; break; }
              }
            }
            const nx = e.x + Math.cos(e.angle) * e.speed * eDt;
            const ny = e.y + Math.sin(e.angle) * e.speed * eDt;
            if (okAt(nx, ny)) { e.x = nx; e.y = ny; }
            if (e.isNaval && Math.random() < 0.32 * eTimeScale) {
              const bx = e.x - Math.cos(e.angle) * (e.r * 0.95);
              const by = e.y - Math.sin(e.angle) * (e.r * 0.95);
              pushParticle({ x: bx, y: by, plane: 0, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, life: 0.55, maxLife: 0.55, size: 4.5, color: 'rgba(224,242,254,0.4)' });
            }
          } else {
            // Realistic Top Gun dogfight maneuvers instead of bee-lining straight at your nose!
            const toPlayer = Math.atan2(dy, dx);
            let desiredAngle = toPlayer;
            let spd = e.speed;

            const _eTurn = e.turnSign || 1;
            if (e.maneuver === 'bankingPass') {
              // Sweeps past on a flanking offset, then banks around in a wide graceful arc
              const flankOffset = dist < 210 ? (_eTurn * 1.15) : (_eTurn * 0.42);
              desiredAngle = toPlayer + flankOffset;
            } else if (e.maneuver === 'strafeArc') {
              // Wide S-curve dogfight weave across your flight corridor
              desiredAngle = toPlayer + Math.sin(e.phaseTimer * 2.1 + e.id * 8) * 0.85;
            } else {
              // Boom-and-Zoom: dives in fast, then pulls away on an angled break-turn
              const cycle = e.phaseTimer % 4.5;
              if (cycle < 2.2) {
                desiredAngle = toPlayer + e.turnSign * 0.18;
                spd = e.speed * 1.25;
              } else {
                desiredAngle = toPlayer + e.turnSign * 1.35;
                spd = e.speed * 1.05;
              }
            }

            // Smooth realistic fighter turn-rate inertia
            let aDiff = desiredAngle - e.angle;
            while (aDiff > Math.PI) aDiff -= Math.PI * 2;
            while (aDiff < -Math.PI) aDiff += Math.PI * 2;
            const maxTurn = (e.type === 'bomber' ? 1.4 : 2.8) * eDt;
            e.angle += Math.max(-maxTurn, Math.min(maxTurn, aDiff));

            e.x += Math.cos(e.angle) * spd * eDt;
            e.y += Math.sin(e.angle) * spd * eDt;
          }
          if (e.type !== 'boss' && e.minZoneRadiusPx > 0) {
            enforceEnemyMinZoneBoundary(e, eDt);
          }
          if (e.type === 'boss') {
            // Keep bosses strictly outside Carrier CIWS and all 4 Aegis Escort CIWS bubbles!
            const minC = SAFE_ZONE_PX + e.r + 36;
            const cdSq = e.x * e.x + e.y * e.y;
            if (cdSq < minC * minC) {
              const cd = Math.sqrt(cdSq) || 1;
              e.x = (e.x / cd) * minC;
              e.y = (e.y / cd) * minC;
            }
            if (getCurrentMap().baseType !== 'airbase') {
              for (let k = 0; k < escortOffsets.length; k++) {
                const es = escortOffsets[k];
                const ep = getEscortPos(es, k);
                const minE = (es.ciwsR || ESCORT_CIWS_PX) + e.r + 26;
                const ex = e.x - ep.x, ey = e.y - ep.y;
                const edSq = ex * ex + ey * ey;
                if (edSq < minE * minE) {
                  const ed = Math.sqrt(edSq) || 1;
                  e.x = ep.x + (ex / ed) * minE;
                  e.y = ep.y + (ey / ed) * minE;
                }
              }
            }
            // Keep bosses strictly inside the player's AWACS ROE cleared-airspace outer boundary!
            enforceBossAirspaceBoundary(e, getActiveRoeMaxPx(), eDt, minC);
            const _bkAng = e.bossKey || 'bear'; if (!e.isSurface && !['bear','backfire','blackjackBoss','mriya','candid','albatross','tu2000'].includes(_bkAng) && eTimeScale > 0.25) e.angle = Math.atan2(p.y - e.y, p.x - e.x);
          }

          if (e.type === 'boss' && (e.phaseShieldTimer || 0) > 0) {
            e.phaseShieldTimer = Math.max(0, e.phaseShieldTimer - eDt);
          }

          // ★ LEVEL 1 EPIC BOSSES: MUSIC-SYNCED BEAT FIRE & MUSIC-PEAK CRESCENDO SUPER ATTACKS ★
          const _isL1EpicBoss = (e.type === 'boss');
          if (_isL1EpicBoss && dist < Math.max(W, H) * 0.80) {
            const phB = e.bossPhase || 1;
            const bkE = e.bossKey;
            if (e.crescendoCd === undefined) e.crescendoCd = 6.2;
            if ((e.crescendoCharge || 0) > 0) {
              e.crescendoCharge -= eDt;
              if (e.crescendoCharge <= 0) {
                e.crescendoCharge = 0;
                e.crescendoCd = phB >= 3 ? 4.5 : (phB === 2 ? 5.3 : 6.2);
                const bAng = Math.atan2(dy, dx);
                spawnRing(e.x, e.y, phB >= 3 ? '#f43f5e' : (e.isSurface ? '#38bdf8' : '#fbbf24'), e.r * 0.8, e.r * 4.4, e.plane);
                state.screenShake = Math.max(state.screenShake, 9.5);
                AudioFX.superIgnite();

                const scrambleEscorts = (eType, hpVal, spdVal, maxNonBoss = 4) => {
                  const cnt = countLivingEnemies(state.enemies, { includeBoss: false });
                  if (cnt >= maxNonBoss) return false;
                  for (const side of [-1, 1]) {
                    const perp = bAng + side * (Math.PI / 2);
                    state.enemies.push({
                      id: ++enemyUid, type: eType,
                      x: e.x + Math.cos(perp) * 86, y: e.y + Math.sin(perp) * 86,
                      plane: 1, hp: hpVal, maxHp: hpVal, speed: spdVal, r: 17,
                      fireRate: 2.0, fireTimer: 1.1, score: 130, xp: 20, emblemDrop: 0.08,
                      angle: bAng, hitFlash: 0, phaseTimer: 0,
                      maneuver: 'bankingPass', turnSign: side, lootMult: 1.0
                    });
                  }
                  return true;
                };

                const emitCresc = (b) => pushEnemyBullet(state.enemyBullets, b, true);

                if (bkE === 'bear') {
                  if (phB === 1) {
                    for (let k = 0; k < 10; k++) {
                      const a = bAng + (k / 10) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 185, vy: Math.sin(a) * 185, plane: e.plane, r: 6.4, color: '#fbbf24', life: 5.0 });
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a + Math.PI / 10) * 135, vy: Math.sin(a + Math.PI / 10) * 135, plane: e.plane, r: 6.0, color: '#f97316', life: 5.2 });
                    }
                    addFloatingText(e.x, e.y - 44, '★ IRON SKY FLAK SPIRAL! ★', '#fbbf24', 13);
                  } else if (phB === 2) {
                    for (let k = -2; k <= 2; k++) {
                      const a = bAng + k * 0.18;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 245, vy: Math.sin(a) * 245, plane: e.plane, r: 7.4, color: '#f43f5e', life: 4.8 });
                    }
                    const sc = scrambleEscorts('mig', 58, 158, 4);
                    addFloatingText(e.x, e.y - 46, sc ? '★ KH-55 VOLLEY + ESCORTS! ★' : '★ KH-55 CRUISE VOLLEY! ★', '#fb923c', 13);
                  } else {
                    for (let k = 0; k < 12; k++) {
                      const a = e.phaseTimer + (k / 12) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 195, vy: Math.sin(a) * 195, plane: e.plane, r: 6.4, color: '#f43f5e', life: 4.8 });
                    }
                    for (let k = -2; k <= 2; k++) {
                      const a = bAng + k * 0.15;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 275, vy: Math.sin(a) * 275, plane: e.plane, r: 6.8, color: '#fde047', life: 4.4 });
                    }
                    addFloatingText(e.x, e.y - 48, '☠ IRON SKY FINALE BARRAGE! ☠', '#f43f5e', 14);
                  }
                } else if (bkE === 'foxbat') {
                  if (phB === 1) {
                    for (let k = -3; k <= 3; k++) {
                      const a = bAng + k * 0.10;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 320, vy: Math.sin(a) * 320, plane: e.plane, r: 6.0, color: '#38bdf8', life: 4.0 });
                    }
                    addFloatingText(e.x, e.y - 44, '★ MACH-3 SONIC SPEAR! ★', '#38bdf8', 13);
                  } else if (phB === 2) {
                    for (let k = 0; k < 10; k++) {
                      const a = bAng + (k / 10) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, plane: e.plane, r: 6.0, color: '#c084fc', life: 4.2 });
                    }
                    for (let k = -2; k <= 2; k++) {
                      const a = bAng + k * 0.12;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 340, vy: Math.sin(a) * 340, plane: e.plane, r: 6.6, color: '#fde047', life: 3.8 });
                    }
                    addFloatingText(e.x, e.y - 46, '★ R-40 SONIC DASH VOLLEY! ★', '#c084fc', 13);
                  } else {
                    for (const plIdx of [0, 1]) {
                      for (let k = -2; k <= 2; k++) {
                        const a = bAng + k * 0.14;
                        emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 335, vy: Math.sin(a) * 335, plane: plIdx, r: 6.4, color: plIdx ? '#f43f5e' : '#38bdf8', life: 4.0 });
                      }
                    }
                    addFloatingText(e.x, e.y - 48, '☠ MACH-3 DUAL-PLANE CROSS-SLASH! ☠', '#f43f5e', 14);
                  }
                } else if (bkE === 'buran') {
                  if (phB === 1) {
                    for (let k = 0; k < 12; k++) {
                      const a = bAng + (k / 12) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, plane: k % 2, r: 6.4, color: k % 2 ? '#38bdf8' : '#fbbf24', life: 4.6 });
                    }
                    addFloatingText(e.x, e.y - 44, '★ ORBITAL PLASMA RE-ENTRY! ★', '#38bdf8', 13);
                  } else if (phB === 2) {
                    for (let k = 0; k < 14; k++) {
                      const a = e.phaseTimer + (k / 14) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 225, vy: Math.sin(a) * 225, plane: e.plane, r: 6.5, color: '#fb923c', life: 4.5 });
                    }
                    const sc = scrambleEscorts('ace', 95, 178, 4);
                    addFloatingText(e.x, e.y - 46, sc ? '★ RE-ENTRY NOVA + ACE WINGMEN! ★' : '★ RE-ENTRY FLARE NOVA! ★', '#fb923c', 13);
                  } else {
                    for (let k = 0; k < 14; k++) {
                      const a = e.phaseTimer + (k / 14) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, plane: k % 2, r: 6.5, color: '#f43f5e', life: 4.6 });
                    }
                    for (let k = -2; k <= 2; k++) {
                      const a = bAng + k * 0.15;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 295, vy: Math.sin(a) * 295, plane: p.plane, r: 7.0, color: '#fde047', life: 4.2 });
                    }
                    addFloatingText(e.x, e.y - 48, '☠ ORBITAL BOMBARDMENT! ☠', '#f43f5e', 14);
                  }
                } else if (bkE === 'kosmos') {
                  if (phB === 1) {
                    for (let k = 0; k < 14; k++) {
                      const a = e.phaseTimer + (k / 14) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 205, vy: Math.sin(a) * 205, plane: e.plane, r: 6.4, color: '#f43f5e', life: 4.8 });
                    }
                    addFloatingText(e.x, e.y - 48, '★ RED SECTOR ORBITAL RING! ★', '#f43f5e', 13);
                  } else if (phB === 2) {
                    for (let k = 0; k < 14; k++) {
                      const a = bAng + (k / 14) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 225, vy: Math.sin(a) * 225, plane: k % 2, r: 6.6, color: k % 2 ? '#e879f9' : '#38bdf8', life: 4.8 });
                    }
                    const sc = scrambleEscorts('ace', 120, 185, 5);
                    addFloatingText(e.x, e.y - 50, sc ? '★ SATELLITE CROSSFIRE + ACES! ★' : '★ SATELLITE CROSSFIRE! ★', '#e879f9', 13);
                  } else {
                    for (let k = 0; k < 16; k++) {
                      const a = e.phaseTimer + (k / 16) * Math.PI * 2;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 215, vy: Math.sin(a) * 215, plane: k % 2, r: 6.6, color: '#f43f5e', life: 4.8 });
                    }
                    for (let k = -2; k <= 2; k++) {
                      const a = bAng + k * 0.14;
                      emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * 310, vy: Math.sin(a) * 310, plane: p.plane, r: 7.2, color: '#fde047', life: 4.4 });
                    }
                    addFloatingText(e.x, e.y - 52, '☠ RED SECTOR CORE MELTDOWN! ☠', '#f43f5e', 15);
                  }
                } else if (getCurrentMap().theme === 'area51') {
                  // LEVEL 6 AREA 51 EXTRATERRESTRIAL BOSSES: Alien Plasma Vortex, Phase-Lance Crossfire & Singularity Nova!
                  const zTier = e.bossStageLvl || 1;
                  const ringN = 8 + zTier * 2 + phB * 2;
                  for (let k = 0; k < ringN; k++) {
                    const a = e.phaseTimer + (k / ringN) * Math.PI * 2;
                    emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * (210 + phB * 18), vy: Math.sin(a) * (210 + phB * 18), plane: k % 2, r: 6.6, color: k % 2 ? '#e879f9' : '#34d399', life: 4.8 });
                  }
                  for (let k = -2; k <= 2; k++) {
                    const a = bAng + k * 0.15;
                    emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * (285 + phB * 16), vy: Math.sin(a) * (285 + phB * 16), plane: p.plane, r: 7.0, color: '#fde047', life: 4.4 });
                  }
                  if (phB === 2) scrambleEscorts('ufo_scout', 135, 190, 5);
                  addFloatingText(e.x, e.y - 48, phB >= 3 ? '☠ ZETA SINGULARITY NOVA! ☠' : '★ SUBSPACE PLASMA VORTEX! ★', '#e879f9', 14);
                } else {
                  // ALL NAVAL / SURFACE & LEVELS 2-5 AIR BOSSES: Tier-Scaled Beat-Synced Crescendo Barrages!
                  const bTier = e.bossStageLvl || (bkE === 'redOctober' ? 4 : (bkE === 'kirov' ? 3 : (bkE === 'moskva' ? 2 : 1)));
                  const ringN = 7 + bTier * 2 + phB * 2;
                  const fanHalf = Math.max(2, 1 + Math.floor((bTier + phB) / 2));
                  const nSpd = 205 + bTier * 18 + phB * 14;
                  const colA = e.isSurface ? (bTier >= 4 ? '#f43f5e' : (bTier === 2 ? '#fb923c' : '#38bdf8')) : (phB >= 3 ? '#f43f5e' : '#fbbf24');
                  for (let k = 0; k < ringN; k++) {
                    const a = e.phaseTimer + (k / ringN) * Math.PI * 2;
                    emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * (nSpd * 0.85), vy: Math.sin(a) * (nSpd * 0.85), plane: phB >= 2 ? (k % 2) : e.plane, r: 6.2, color: colA, life: 4.8 });
                  }
                  for (let k = -fanHalf; k <= fanHalf; k++) {
                    const a = bAng + k * 0.16;
                    emitCresc({ x: e.x, y: e.y, vx: Math.cos(a) * (nSpd + 35), vy: Math.sin(a) * (nSpd + 35), plane: p.plane, r: 7.0, color: '#fde047', life: 4.5 });
                  }
                  if (!e.isSurface && phB === 2 && bTier >= 2) scrambleEscorts('ace', 110 + bTier * 20, 175, 4);
                  const bName = e.bossCfg ? e.bossCfg.shortName : 'BOSS';
                  addFloatingText(e.x, e.y - 46, phB >= 3 ? `☠ ${bName}: OVERDRIVE FINALE! ☠` : `★ ${bName}: CRESCENDO SALVO! ★`, phB >= 3 ? '#f43f5e' : '#38bdf8', 13);
                }
              }
            } else {
              e.crescendoCd -= eDt;
              if (e.crescendoCd <= 0) {
                e.crescendoCharge = 1.15;
                AudioFX.dodgeBonus();
                addFloatingText(e.x, e.y - 44, '⚠ HEAVY SALVO INBOUND! ⚠', '#fb7185', 12);
              }
            }
          }

          if (e.fireRate > 0 && dist < Math.max(W, H) * 0.65 && !((state.empJamTimer || 0) > 0)) {
            e.fireTimer -= eDt;
            let _readyToFire = e.fireTimer <= 0;
            if (_readyToFire && _isL1EpicBoss && (e.crescendoCharge || 0) > 0) {
              _readyToFire = false;
            }
            if (_readyToFire) {
              fireEnemyWeapon({
                enemy: e,
                player: p,
                state,
                dx,
                dy,
                dist,
                threat,
                currentMapId: getCurrentMap().id
              });
            }
          }

          if (!p.superActive && e.plane === p.plane && dist < e.r + 16) {
            if (hasRelicOpt('ramming_prow') && e.type !== 'boss') {
              damageEnemy(e, 240, true, 'relic');
              spawnExplosion(e.x, e.y, e.plane, '#34d399', 14, false);
              addFloatingText(e.x, e.y - 26, 'RAMMED 240!', '#34d399', 11);
            } else {
              damagePlayer(e.type === 'boss' ? 24 : 16);
            }
            if (e.type !== 'boss') damageEnemy(e, 32);
          }
        }

        // Update Player Bullets
        const _curAcIdBullet = getSelectedAircraftCfg().id;
        const _tbMslFrame = getAircraftTreeBonuses(_curAcIdBullet);
        const _curAirOnlyMsl = getAirframeMunitionPlanePolicy(_curAcIdBullet).airOnly;
        for (let i = state.bullets.length - 1; i >= 0; i--) {
          const b = state.bullets[i];
          b.life -= dt;
          if (b.kind === 'sidewinder' || b.kind === 'sparrow' || b.kind === 'phoenix' || b.kind === 'superPhoenix') {
            if (b.airOnly && b.target && b.target.plane !== 1) b.target = null;
            if (!b.target || b.target.hp <= 0) {
              b.target = b.airOnly
                ? findTarget(b.x, b.y, 1, 'same')
                : findTarget(b.x, b.y, b.plane, b.kind === 'sidewinder' ? 'same' : 'any');
            }
            if (b.target) {
              const dx = b.target.x - b.x, dy = b.target.y - b.y, d = Math.hypot(dx, dy) || 1;
              const sm = b.speedMult || 1;
              const spd = (b.kind === 'superPhoenix' ? 620 : (b.kind === 'phoenix' ? 500 : 450)) * sm;
              const turnK = 8.5 * sm;
              b.vx += ((dx / d) * spd - b.vx) * Math.min(1, dt * turnK);
              b.vy += ((dy / d) * spd - b.vy) * Math.min(1, dt * turnK);
              b.plane = b.airOnly ? 1 : b.target.plane;
            }
            const trailProb = hasPixi()
              ? (b.kind === 'superPhoenix' ? 0.25 : 0.1)
              : (b.kind === 'superPhoenix' ? 0.92 : (0.48 + Math.min(0.42, (b.vfxTier || 0) * 0.08)));
            if (Math.random() < trailProb) {
              const tCol = b.kind === 'superPhoenix' ? '#fde047' : (b.trailColor || '#cbd5e1');
              const tSize = b.kind === 'superPhoenix' ? 4.4 : (1.9 + Math.min(2.0, (b.vfxTier || 0) * 0.35));
              pushParticle({ kind: hasPixi() ? 'spark' : undefined, x: b.x, y: b.y, plane: b.plane, vx: (Math.random() - 0.5) * 35, vy: (Math.random() - 0.5) * 35, life: 0.22, maxLife: 0.22, size: tSize * 0.65, color: tCol });
            }
          }
          b.x += b.vx * dt; b.y += b.vy * dt;
          if (b.life <= 0) { swapRemove(state.bullets, i); continue; }

          let hit = false;
          for (let ei = 0, enLen = state.enemies.length; ei < enLen; ei++) {
            const e = state.enemies[ei];
            if (b.airOnly && e.plane !== 1) continue;
            if (!b.hitsAllPlanes && e.plane !== b.plane) continue;
            // Check Vlastitel's shootable drifting Phase 2 Gas Mines before hull check
            if (e.isMultiPartVlastitel && e.vlastitelSys && e.vlastitelSys.gasMines && e.vlastitelSys.gasMines.length > 0) {
              let hitGasMine = null;
              for (let mi = 0; mi < e.vlastitelSys.gasMines.length; mi++) {
                const gm = e.vlastitelSys.gasMines[mi];
                const mR = gm.r + b.r + 6;
                const mdx = gm.x - b.x, mdy = gm.y - b.y;
                if (mdx * mdx + mdy * mdy <= mR * mR) { hitGasMine = gm; break; }
              }
              if (hitGasMine) {
                triggerVlastitelGasMineHit(e, hitGasMine, b.dmg);
                hit = true;
                break;
              }
            }
            // Check Zubr's shootable Phase 2 Contact Sea Mines before hull check
            if (e.isMultiPartZubr && e.zubrSys && e.zubrSys.seaMines && e.zubrSys.seaMines.length > 0) {
              let hitSeaMine = null;
              for (let mi = 0; mi < e.zubrSys.seaMines.length; mi++) {
                const sm = e.zubrSys.seaMines[mi];
                const mR = sm.r + b.r + 6;
                const mdx = sm.x - b.x, mdy = sm.y - b.y;
                if (mdx * mdx + mdy * mdy <= mR * mR) { hitSeaMine = sm; break; }
              }
              if (hitSeaMine) {
                triggerZubrSeaMineHit(e, hitSeaMine, b.dmg);
                hit = true;
                break;
              }
            }
            // Check Be-2500 Frost Empress shootable Cryo-Ice Mines before hull check
            if (e.isMultiPartEkranoplan && e.ekSys && e.ekSys.cryoMines && e.ekSys.cryoMines.length > 0 && b.plane === 0) {
              let hitCryoMine = null;
              for (let mi = 0; mi < e.ekSys.cryoMines.length; mi++) {
                const cm = e.ekSys.cryoMines[mi];
                const mR = cm.r + b.r + 6;
                const mdx = cm.x - b.x, mdy = cm.y - b.y;
                if (mdx * mdx + mdy * mdy <= mR * mR) { hitCryoMine = cm; break; }
              }
              if (hitCryoMine) {
                triggerEkranoplanCryoMineHit(e, hitCryoMine, b.dmg);
                hit = true;
                break;
              }
            }
            const _hdx = e.x - b.x, _hdy = e.y - b.y, _hr = e.r + b.r;
            if (_hdx * _hdx + _hdy * _hdy < _hr * _hr) {
              const preHp = e.hp;
              const mslGndMult = (b.isMissile && (e.plane === 0 || e.isSurface)) ? ((b.groundBonusMult || 1) * (_tbMslFrame.missileGroundBonusMult || 1)) : 1;
              const _hitKind = (b.kind === 'phoenix' || b.kind === 'superPhoenix') ? 'heavyMissile' : (b.isMissile || b.kind === 'sidewinder' || b.kind === 'sparrow' ? 'missile' : 'gun');
              const det = getSecondaryDetonationProfile(b);
              if (e.isMultiPartBear) {
                const bearHitR = b.r + (det ? det.blastR * 0.55 : 18);
                applyDamageToBearAt(e, b.dmg * mslGndMult, b.x, b.y, bearHitR, _hitKind, null);
              } else if (e.isMultiPartSokol) {
                const sokolHitR = b.r + (det ? det.blastR * 0.55 : 20);
                applyDamageToSokolAt(e, b.dmg * mslGndMult, b.x, b.y, sokolHitR, _hitKind, null);
              } else if (e.isMultiPartVlastitel) {
                const vHitR = b.r + (det ? det.blastR * 0.55 : 22);
                applyDamageToVlastitelAt(e, b.dmg * mslGndMult, b.x, b.y, vHitR, _hitKind, null);
              } else if (e.isMultiPartZubr) {
                const zHitR = b.r + (det ? det.blastR * 0.55 : 24);
                applyDamageToZubrAt(e, b.dmg * mslGndMult, b.x, b.y, zHitR, _hitKind, null);
              } else if (e.isMultiPartEkranoplan) {
                const ekHitR = b.r + (det ? det.blastR * 0.55 : 26);
                applyDamageToEkranoplanAt(e, b.dmg * mslGndMult, b.x, b.y, ekHitR, _hitKind, null);
              } else {
                damageEnemy(e, b.dmg * mslGndMult, false, _hitKind);
              }
              if (det) {
                const splash = det.blastR;
                spawnRing(b.x, b.y, det.ringColor, det.heavyRing ? 10 : 7, splash, e.plane);
                if (hasPixi()) {
                  pixiVfx.spawnBurst({
                    kind: det.burstKind,
                    x: b.x, y: b.y, plane: e.plane,
                    color: det.burstColor,
                    color2: det.burstColor2,
                    radius: splash * 1.05,
                    life: det.heavyRing ? 0.44 : 0.30,
                    screenPulse: det.screenPulse
                  });
                }
                if (det.heavyRing) {
                  spawnRing(b.x, b.y, '#fb923c', 18, splash * 1.24, e.plane);
                }
                const splashSq = splash * splash;
                const splashDmg = b.dmg * mslGndMult * det.splashDmgRatio;
                for (let oi = 0, oLen = state.enemies.length; oi < oLen; oi++) {
                  const other = state.enemies[oi];
                  if (b.airOnly && other.plane !== 1) continue;
                  if (other !== e && other.hp > 0 && (b.hitsAllPlanes || other.plane === e.plane)) {
                    const sdx = other.x - b.x, sdy = other.y - b.y;
                    if (sdx * sdx + sdy * sdy < splashSq) damageEnemy(other, splashDmg, false, _hitKind);
                  }
                }
                // Compact cluster sub-munition (6-Rail Pallet / JSOW Cluster Bus) with mini AoE pop
                if (b.spawnSubs) {
                  const nSubs = Math.min(SECONDARY_ORDNANCE_CONFIG.procs.maxSubSeekers, b.subSeekerCount || 1);
                  for (let sk = 0; sk < nSubs; sk++) {
                    const subTgt = b.airOnly
                      ? findTarget(b.x, b.y, 1, 'same')
                      : findTarget(b.x, b.y, e.plane, 'any');
                    const sa = Math.random() * Math.PI * 2;
                    state.bullets.push({
                      kind: 'sidewinder', isMissile: true, airOnly: Boolean(b.airOnly), speedMult: (b.speedMult || 1) * 1.15,
                      trailColor: '#fde047', vfxTier: 4,
                      x: b.x, y: b.y, vx: Math.cos(sa) * 260, vy: Math.sin(sa) * 260,
                      plane: b.airOnly ? 1 : (subTgt ? subTgt.plane : e.plane), target: subTgt,
                      dmg: b.dmg * 0.45, blastR: 46, splashDmgRatio: 0.55,
                      ringColor: '#fde047', burstColor: '#fb923c', burstColor2: '#fde047', burstKind: 'flak', screenPulse: 0.02,
                      r: 4.5, color: '#fde047', life: 1.9
                    });
                  }
                }
              }
              // RIO Ripple Fire CD Shave (rate-limited) & AWG-9 Six-Shooter Alpha Strike (deliberate heavy salvo)
              if (b.isMissile && preHp > 0 && e.hp <= 0) {
                if (_tbMslFrame.hasRioRipple && p.timers && (p._rioRippleCd || 0) <= 0) {
                  const shave = SECONDARY_ORDNANCE_CONFIG.procs.rioRippleShaveSec;
                  p.timers.sidewinder = Math.max(0.25, p.timers.sidewinder - shave);
                  p.timers.sparrow = Math.max(0.25, p.timers.sparrow - shave);
                  p.timers.phoenix = Math.max(0.35, p.timers.phoenix - shave);
                  p._rioRippleCd = SECONDARY_ORDNANCE_CONFIG.procs.rioRippleInternalCdSec;
                  spawnRing(p.x, p.y, '#38bdf8', 14, 58, p.plane);
                }
                if (_tbMslFrame.hasSixShooter) {
                  p.missileKillCounter = (p.missileKillCounter || 0) + 1;
                  const trigEvery = Math.max(SECONDARY_ORDNANCE_CONFIG.procs.alphaStrikeKillsMin, _tbMslFrame.alphaStrikeKills || 12);
                  const stormCount = Math.min(SECONDARY_ORDNANCE_CONFIG.procs.alphaStrikeMaxCount, _tbMslFrame.alphaStrikeCount || 2);
                  if (p.missileKillCounter % trigEvery === 0) {
                    const isHornet = _curAcIdBullet === 'f18';
                    let candidateList = state.enemies;
                    if (_curAirOnlyMsl) {
                      _airEnemyScratch.length = 0;
                      for (let ai = 0, aLen = state.enemies.length; ai < aLen; ai++) {
                        const en = state.enemies[ai];
                        if (en.hp > 0 && en.plane === 1) _airEnemyScratch.push(en);
                      }
                      candidateList = _airEnemyScratch;
                    }
                    const bTargets = selectNearestEnemies(candidateList, p.x, p.y, stormCount, _superTargetScratch);
                    if (bTargets.length > 0) {
                      addFloatingText(p.x, p.y - 34, isHornet ? '★ CVW-14 ALPHA STORM! ★' : '★ AWG-9 ALPHA BARRAGE! ★', isHornet ? '#38bdf8' : '#fde047', 12);
                      spawnRing(p.x, p.y, isHornet ? '#38bdf8' : '#fde047', 16, 115, p.plane);
                      for (let bi = 0; bi < bTargets.length; bi++) {
                        const bt = bTargets[bi];
                        state.bullets.push({
                          kind: 'superPhoenix', isMissile: true, airOnly: _curAirOnlyMsl, hitsAllPlanes: !_curAirOnlyMsl, speedMult: 1.24,
                          trailColor: '#fde047', vfxTier: 5,
                          x: p.x, y: p.y, vx: Math.cos(p.heading) * 260, vy: Math.sin(p.heading) * 260,
                          plane: _curAirOnlyMsl ? 1 : bt.plane, target: bt, dmg: b.dmg * 1.45,
                          blastR: SECONDARY_ORDNANCE_CONFIG.procs.alphaStrikeBlastR, splashDmgRatio: 0.75,
                          r: 8.5, color: '#fde047', life: 2.8
                        });
                      }
                      AudioFX.phoenix();
                    }
                  }
                }
              }
              hit = true; break;
            }
          }
          if (!hit && !b.airOnly && state.discoveries && state.discoveries.length) {
            for (let di = state.discoveries.length - 1; di >= 0; di--) {
              const d = state.discoveries[di];
              if (d.kind !== 'trawler' || d.hp <= 0) continue;
              const _tdx = d.x - b.x, _tdy = d.y - b.y, _tr = d.r + b.r;
              if (_tdx * _tdx + _tdy * _tdy < _tr * _tr) {
                damageEnemy(d, b.dmg);
                hit = true;
                break;
              }
            }
          }
          if (hit) swapRemove(state.bullets, i);
        }

        // Step RA-RA-RASPUTIN inward wake-waves, smooth crimson screen tint & synced BGM tempo acceleration
        const _activeRasputin = state.enemies.find((en) => en.isMultiPartSokol && en.sokolSys && en.sokolSys.enraged);
        const _targetTint = _activeRasputin ? 1.0 : 0.0;
        state.rasputinTintAlpha = (state.rasputinTintAlpha || 0) + (_targetTint - (state.rasputinTintAlpha || 0)) * Math.min(1, dt * 2.4);
        AudioFX.setBgmSpeedMultiplier(_activeRasputin ? getSokolBgmPlaybackRate(_activeRasputin) : 1.0);
        if (state.sokolWaves && state.sokolWaves.length > 0) {
          const wDt = getPlaneDelta(dt, 0, p);
          stepSokolWaves(state.sokolWaves, p, wDt, (w) => {
            damagePlayer(w.damage || 11);
            p.x += Math.cos(w.angle) * 26;
            p.y += Math.sin(w.angle) * 26;
            state.screenShake = Math.max(state.screenShake || 0, 8);
            AudioFX.waterSplash();
            spawnRing(p.x, p.y, '#f87171', 10, 74, 0);
            addFloatingText(p.x, p.y - 26, 'WAKE SURGE!', '#fca5a5', 11);
          });
        }

        // Update Enemy Bullets (capped for smooth late-game FPS; off-altitude bullets slow to near-stasis!)
        while (state.enemyBullets.length > ENGINE_CFG.maxEnemyBullets) swapRemove(state.enemyBullets, 0);
        const _hasEwJam = !!getSelectedAircraftCfg().hasEwJammer;
        const _hasGuardian = !!(p.capstones && p.capstones.defense === 'gooses_guardian');
        for (let i = state.enemyBullets.length - 1; i >= 0; i--) {
          const b = state.enemyBullets[i];
          const bDt = getPlaneDelta(dt, b.plane, p);
          const _ewSlow = (_hasEwJam && ((b.x - p.x) * (b.x - p.x) + (b.y - p.y) * (b.y - p.y)) < 57600) ? 0.72 : 1.0;
          b.life -= bDt; b.x += b.vx * bDt * _ewSlow; b.y += b.vy * bDt * _ewSlow;
          if (b.life <= 0) { swapRemove(state.enemyBullets, i); continue; }
          if (!p.superActive && b.plane === p.plane) {
            const edx = b.x - p.x, edy = b.y - p.y, er = b.r + 12;
            const eDistSq = edx * edx + edy * edy;
            if (_hasGuardian && (p.guardianAutoFlareCd || 0) <= 0 && eDistSq < 68 * 68) {
              p.guardianAutoFlareCd = 5.5;
              clearBulletsInRadius(state.enemyBullets, p.x, p.y, 175, p.plane);
              spawnRing(p.x, p.y, '#fde047', 16, 175, p.plane);
              AudioFX.chaff();
              addFloatingText(p.x, p.y - 34, "★ GOOSE'S GUARDIAN!", '#fde047', 12);
              for (let gs = 0; gs < 3; gs++) {
                fireRelicHomingBolt(p.x, p.y, p.plane, 48 + p.level * 5, '#fde047', 640, 0);
              }
              break;
            }
            if (eDistSq < er * er) {
              const bDmg = threat.lvl <= 1 ? 7 : (threat.lvl === 2 ? 9 : (threat.lvl === 3 ? 11 : 12));
              damagePlayer(bDmg);
              swapRemove(state.enemyBullets, i);
            }
          }
        }

        // Update Pickups (capped + squared-distance cull; off-altitude pickup timers slow with their plane)
        while (state.pickups.length > ENGINE_CFG.maxPickups) swapRemove(state.pickups, 0);
        const magnetR = (130 + p.weapons.sweep * 34 + (p.superActive ? 150 : 0)) * (1 + profile.upgrades.salvageRig * 0.25) * (_ptMov.magnetMult || 1) * (hasRelicOpt('salvage_vortex') ? 2.10 : 1.0);
        const magnetRSq = magnetR * magnetR;
        for (let i = state.pickups.length - 1; i >= 0; i--) {
          const g = state.pickups[i];
          g.life -= getPlaneDelta(dt, g.plane, p);
          if (g.life <= 0) { swapRemove(state.pickups, i); continue; }
          const dx = p.x - g.x, dy = p.y - g.y;
          const distSq = dx * dx + dy * dy;
          if (distSq >= magnetRSq) continue;
          const dist = Math.sqrt(distSq) || 1;
          const pull = 440 + (magnetR - dist) * 2.2;
          g.x += (dx / dist) * pull * dt; g.y += (dy / dist) * pull * dt;
          if (dist < 28) {
            if (g.kind === 'emblem') {
              const boost = 1 + p.weapons.afterburner * 0.3 + profile.upgrades.engines * 0.15;
              p.burnCharge = Math.min(100, p.burnCharge + (g.val * 0.6) * boost);
              p.aceStreak += 3;
              addFloatingText(p.x, p.y - 24, 'TOMCAT EMBLEM ★ +BURN!', '#fde047', 11);
              AudioFX.coinLoot(true); checkSuperArmed();
            } else if (g.kind === 'credit') {
              state.cargo.credits += g.val;
              addFloatingText(p.x, p.y - 22, `+${g.val} CR`, '#fde047', 10);
              AudioFX.coinLoot(false);
            } else if (g.kind === 'intel') {
              state.cargo.intel += g.val;
              addFloatingText(p.x, p.y - 24, '+CLASSIFIED INTEL', '#38bdf8', 11);
              AudioFX.coinLoot(true);
            } else if (g.kind === 'part') {
              state.cargo.parts += g.val;
              addFloatingText(p.x, p.y - 24, '+ORDNANCE PART', '#c084fc', 11);
              AudioFX.coinLoot(true);
            } else if (g.kind === 'boss_relic') {
              const rel = BOSS_RELICS[g.relicId];
              if (rel) {
                state.cargo.credits += (rel.bonusCr || 0);
                state.cargo.parts += (rel.bonusParts || 0);
                spawnRing(p.x, p.y, rel.color || '#fde047', 16, 175, p.plane);
                AudioFX.levelUp();
                addFloatingText(p.x, p.y - 36, `★ ${rel.short} CAPTURED! ★`, rel.color || '#fde047', 13);
                if (state.mode === 'playing') {
                  openRelicChoiceModal(rel.id);
                } else {
                  if (!state.pendingRelics) state.pendingRelics = [];
                  state.pendingRelics.push(rel.id);
                }
              }
            } else {
              gainXP(g.val);
              if (hasRelicOpt('salvage_vortex')) {
                fireRelicHomingBolt(p.x, p.y, p.plane, 45, '#fbbf24', 580, 0);
              }
            }
            if (g.kind === 'credit' && state.relicFx) {
              if (hasRelicOpt('salvage_vortex')) fireRelicHomingBolt(p.x, p.y, p.plane, 45, '#fbbf24', 580, 0);
              if (hasRelicOpt('caterpillar_bounty')) {
                state.relicFx.crAccum = (state.relicFx.crAccum || 0) + (g.val || 15);
                if (state.relicFx.crAccum >= 150) {
                  state.relicFx.crAccum -= 150;
                  for (let gb = 0; gb < 6; gb++) fireRelicHomingBolt(p.x, p.y, p.plane, 75, '#fde047', 600, 0);
                  addFloatingText(p.x, p.y - 36, 'GOLDEN BARRAGE!', '#fde047', 12);
                }
              }
            }
            swapRemove(state.pickups, i);
          }
        }

        updateRelicPowers(dt);

        // Update Hitscan Tracers & FX
        for (let i = state.tracers.length - 1; i >= 0; i--) {
          state.tracers[i].life -= dt;
          if (state.tracers[i].life <= 0) swapRemove(state.tracers, i);
        }
        const _wvx = state.wind ? state.wind.vx * 0.52 : 0;
        const _wvy = state.wind ? state.wind.vy * 0.52 : 0;
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.life -= dt;
          pt.x += (pt.vx + _wvx) * dt;
          pt.y += (pt.vy + _wvy) * dt;
          pt.vx *= 0.96; pt.vy *= 0.96;
          if (pt.life <= 0) swapRemove(state.particles, i);
        }
        for (let i = state.shockwaves.length - 1; i >= 0; i--) {
          const sw = state.shockwaves[i];
          sw.life -= dt; sw.r += (sw.maxR - sw.r) * Math.min(1, dt * 11);
          if (sw.life <= 0) swapRemove(state.shockwaves, i);
        }
        for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
          const ft = state.floatingTexts[i];
          ft.life -= dt; ft.y -= 34 * dt;
          if (ft.life <= 0) swapRemove(state.floatingTexts, i);
        }

        state.hudTimer -= dt;
        if (state.hudTimer <= 0) {
          state.hudTimer = ENGINE_CFG.hudRefreshInterval;
          updateHud(distNM, threat);
        }
      }

      // ============================================================
      // HUD SYNCHRONIZATION
      // ============================================================
      function updateWeaponsHud() {
        const p = state.player;
        weaponsHud.innerHTML = '';
        for (const u of UPGRADE_POOL) {
          if (u.id === 'hull') continue;
          const lvl = p.weapons[u.id] || 0;
          if (lvl <= 0) continue;
          const el = document.createElement('div');
          el.className = 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950/90 border border-amber-500/35 text-[10px] font-bold whitespace-nowrap';
          el.innerHTML = `<span class="hud-ico">${getUiIcon(u.icon)}</span><span class="font-arcade text-amber-300">L${lvl}</span>`;
          el.title = u.name;
          weaponsHud.appendChild(el);
        }
        if (p.capstones) {
          const capMeta = [
            { slot: 'guns', label: '★ ANVIL', title: "M61A1 Devil's Anvil (Guns Grail)" },
            { slot: 'flight', label: '★ GHOST', title: 'Top Gun: Mach Ghost (Flight Grail)' },
            { slot: 'defense', label: '★ GUARD', title: "Goose's Guardian (RIO Grail)" },
            { slot: 'munitions', label: '★ ALPHA', title: 'AWG-9 Alpha Dominance (Munitions Grail)' }
          ];
          for (const cm of capMeta) {
            if (!p.capstones[cm.slot]) continue;
            const el = document.createElement('div');
            el.className = 'flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-950/90 border border-yellow-300/80 text-[9px] font-black text-yellow-200 whitespace-nowrap shadow-[0_0_8px_rgba(250,204,21,0.35)]';
            el.textContent = cm.label;
            el.title = cm.title;
            weaponsHud.appendChild(el);
          }
        }
      }

      const _hudDomCache = new WeakMap();
      function _hudSlot(el) {
        let s = _hudDomCache.get(el);
        if (!s) { s = {}; _hudDomCache.set(el, s); }
        return s;
      }
      function setHudText(el, val) {
        if (!el) return;
        const s = _hudSlot(el);
        if (s.t !== val) { s.t = val; el.textContent = val; }
      }
      function setHudWidth(el, val) {
        if (!el) return;
        const s = _hudSlot(el);
        if (s.w !== val) { s.w = val; el.style.width = val; }
      }
      function setHudClass(el, val) {
        if (!el) return;
        const s = _hudSlot(el);
        if (s.c !== val) { s.c = val; el.className = val; }
      }
      function setHudColor(el, val) {
        if (!el) return;
        const s = _hudSlot(el);
        if (s.col !== val) { s.col = val; el.style.color = val; }
      }
      function setHudShadow(el, val) {
        if (!el) return;
        const s = _hudSlot(el);
        if (s.sh !== val) { s.sh = val; el.style.boxShadow = val; }
      }
      function setHudHidden(el, hidden) {
        if (!el) return;
        const s = _hudSlot(el);
        if (s.hid !== hidden) { s.hid = hidden; el.classList.toggle('hidden', hidden); }
      }
      function setHudClassFlag(el, cls, active) {
        if (!el) return;
        const s = _hudSlot(el);
        const k = 'f_' + cls;
        if (s[k] !== active) { s[k] = active; el.classList.toggle(cls, active); }
      }

      function getPrimaryBoss() {
        if (!state || !state.enemies) return null;
        const p = state.player;
        return state.enemies.find(e => e.type === 'boss' && e.hp > 0 && e.plane === p.plane)
          || state.enemies.find(e => e.type === 'boss' && e.hp > 0)
          || null;
      }

      function updateAltSwapBtnHud(p) {
        if (!altSwapBtn || !p) return;
        const showAltBtn = !!(sessionUnlocks.altitude && isMobileTouchViewport() && !gpFrame.connected);
        setHudHidden(altSwapBtn, !showAltBtn);
        if (!showAltBtn) return;
        const swapCd = getSwapCooldownProgress(p);
        const cdReadyPct = swapCd.readyRatio * 100;
        if (altSwapFill) setHudWidth(altSwapFill, cdReadyPct.toFixed(0) + '%');
        if (p.superActive) {
          setHudText(altSwapModeText, 'DECK EXIT');
          setHudClass(altSwapBtn, 'relative overflow-hidden rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-amber-400/80 bg-slate-950/85 min-w-[74px] sm:min-w-[100px] transition cursor-pointer text-left select-none');
          if (altSwapFill) setHudClass(altSwapFill, 'absolute inset-y-0 left-0 bg-gradient-to-r from-amber-600/85 via-orange-500/80 to-yellow-300/85 opacity-80 transition-all duration-75');
          if (altSwapModeText) setHudClass(altSwapModeText, 'font-arcade text-[7px] sm:text-[8px] font-bold text-amber-100 leading-tight drop-shadow truncate');
          if (altSwapIcon) setHudColor(altSwapIcon, '#fde68a');
        } else if (swapCd.onCooldown) {
          setHudText(altSwapModeText, `CD ${swapCd.remainingSec.toFixed(1)}s`);
          setHudClass(altSwapBtn, 'relative overflow-hidden rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-slate-500/75 bg-slate-950/90 min-w-[74px] sm:min-w-[100px] transition cursor-pointer text-left select-none opacity-90');
          if (altSwapFill) setHudClass(altSwapFill, 'absolute inset-y-0 left-0 bg-gradient-to-r from-amber-600/70 via-amber-400/65 to-sky-400/75 opacity-75 transition-all duration-75');
          if (altSwapModeText) setHudClass(altSwapModeText, 'font-arcade text-[7px] sm:text-[8px] font-bold text-amber-200 tabular-nums leading-tight drop-shadow truncate');
          if (altSwapIcon) setHudColor(altSwapIcon, '#fcd34d');
        } else if (p.plane === 1) {
          setHudText(altSwapModeText, 'ANGELS 20');
          setHudClass(altSwapBtn, 'relative overflow-hidden rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-sky-400/75 bg-slate-950/85 min-w-[74px] sm:min-w-[100px] transition cursor-pointer text-left select-none');
          if (altSwapFill) setHudClass(altSwapFill, 'absolute inset-y-0 left-0 bg-gradient-to-r from-sky-600/80 via-cyan-500/75 to-sky-300/80 opacity-75 transition-all duration-75');
          if (altSwapModeText) setHudClass(altSwapModeText, 'font-arcade text-[7px] sm:text-[8px] font-bold text-sky-100 leading-tight drop-shadow truncate');
          if (altSwapIcon) setHudColor(altSwapIcon, '#bae6fd');
        } else {
          setHudText(altSwapModeText, 'HARD DECK');
          setHudClass(altSwapBtn, 'relative overflow-hidden rounded-lg px-2 py-1 sm:px-2.5 sm:py-1.5 border border-emerald-400/75 bg-slate-950/85 min-w-[74px] sm:min-w-[100px] transition cursor-pointer text-left select-none');
          if (altSwapFill) setHudClass(altSwapFill, 'absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-600/80 via-teal-500/75 to-emerald-300/80 opacity-75 transition-all duration-75');
          if (altSwapModeText) setHudClass(altSwapModeText, 'font-arcade text-[7px] sm:text-[8px] font-bold text-emerald-100 leading-tight drop-shadow truncate');
          if (altSwapIcon) setHudColor(altSwapIcon, '#a7f3d0');
        }
      }

      function updateHud(distNM, threat) {
        const p = state.player;
        setHudWidth(hpBar, Math.max(0, (p.hp / p.maxHp) * 100).toFixed(1) + '%');
        setHudText(hpText, `${Math.ceil(p.hp)} / ${p.maxHp}`);
        if (fuelBar && fuelText) {
          const fp = Math.max(0, Math.min(100, (p.fuel / p.maxFuel) * 100));
          setHudWidth(fuelBar, fp.toFixed(1) + '%');
          if (p.superActive) {
            setHudText(fuelText, `${Math.ceil(fp)}% HOLD`);
            setHudClass(fuelText, 'text-amber-300 tabular-nums font-arcade');
            setHudClass(fuelBar, 'h-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-150');
          } else if (fp <= 10) {
            setHudText(fuelText, `BINGO ${Math.ceil(fp)}%`);
            setHudClass(fuelText, 'text-rose-400 tabular-nums font-arcade animate-pulse');
            setHudClass(fuelBar, 'h-full bg-gradient-to-r from-red-600 to-rose-400 transition-all duration-150');
          } else if (fp <= 30) {
            setHudText(fuelText, `${Math.ceil(fp)}% LOW`);
            setHudClass(fuelText, 'text-amber-300 tabular-nums font-arcade');
            setHudClass(fuelBar, 'h-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-all duration-150');
          } else {
            setHudText(fuelText, `${Math.ceil(fp)}%`);
            setHudClass(fuelText, 'text-sky-200 tabular-nums font-arcade');
            setHudClass(fuelBar, 'h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-150');
          }
        }

        setHudWidth(xpBar, Math.min(100, (p.xp / p.xpNext) * 100).toFixed(1) + '%');
        setHudText(xpText, `${Math.floor(p.xp)} / ${p.xpNext} EGO`);

        const bankEl = HUD_DOM.bankSummary;
        const holdRowEl = HUD_DOM.holdRow;
        setHudText(bankEl, `${profile.credits} CR • ${profile.intel} INT • ${profile.parts} PRT`);
        const c = state.cargo;
        const hasHold = (c.credits > 0 || c.intel > 0 || c.parts > 0);
        if (holdRowEl) holdRowEl.classList.toggle('hidden', !hasHold);
        if (hasHold) {
          setHudText(cargoSummary, `+${c.credits} CR • +${c.intel} INT • +${c.parts} PRT`);
        }
        if (skyhookBtn && skyhookFill && skyhookStatus) {
          const showSk = !!sessionUnlocks.skyhook && (hasHold || !!state.skyhook || state.skyhookCd > 0);
          skyhookBtn.classList.toggle('hidden', !showSk || !!(state && state.storyMode && state.storyMode.active));
          if (showSk) {
            if (state.skyhook) {
              setHudWidth(skyhookFill, '100%');
              setHudText(skyhookStatus, state.skyhook.extracted ? 'BANKED ✓' : 'ON STATION!');
            } else if (state.skyhookCd > 0) {
              const pct = Math.max(0, Math.min(100, ((36 - state.skyhookCd) / 36) * 100));
              setHudWidth(skyhookFill, pct.toFixed(0) + '%');
              setHudText(skyhookStatus, `RTB ${Math.ceil(state.skyhookCd)}s`);
            } else {
              setHudWidth(skyhookFill, '100%');
              setHudText(skyhookStatus, `READY [${getActiveGlyphs().skyhookKeycap}]`);
            }
          }
        }

        const distStr = `⚓ ${distNM.toFixed(1)} NM`;
        setHudText(distBadge, distStr);
        setHudText(distBadgeMobile, distStr);
        setHudText(threatZoneText, threat.name);
        setHudColor(threatZoneText, threat.color);
        setHudText(lootMultText, `LOOT ${threat.lootMult.toFixed(1)}×`);
        // Show active Pilot Callsign & permanent Career Level in top-left HUD
        const _pcHud = getSelectedPilotCfg();
        const _pdHud = getSelectedPilotData();
        setHudText(levelBadge, `${_pcHud.callsign} • LV.${_pdHud.level} (S${p.level})`);

        const zbp = HUD_DOM.zoneBossProgress;
        if (zbp) {
          let clearedTot = 0;
          let firstUnclearedZ = 0;
          for (let z = 1; z <= 4; z++) {
            const sDone = !!state.surfaceBossDefeatedStages[z];
            const aDone = !!state.bossDefeatedStages[z];
            if (sDone) clearedTot++;
            if (aDone) clearedTot++;
            if (!firstUnclearedZ && (!sDone || !aDone)) firstUnclearedZ = z;
          }
          if (state.allBossesCleared) {
            setHudText(zbp, state.buzzPhase === 'buggedOut' ? '★ BOGEYS BUGGED OUT!' : '☕ BUZZ TOWER ON BURNER!');
            setHudClass(zbp, 'text-amber-300 font-arcade animate-pulse');
          } else if (threat.lvl === 0) {
            const nextZ = firstUnclearedZ || 1;
            const zReqNM = ZONE_REQ_NM[nextZ];
            setHudText(zbp, `OBJ [${clearedTot}/8]: FLY >${zReqNM} NM (Z${nextZ})`);
            setHudClass(zbp, 'text-emerald-300 font-arcade');
          } else {
            const bCfg = getStageBossCfg(threat.lvl);
            const sCfg = getSurfaceBossCfg(threat.lvl, p.x, p.y);
            const airDone = !!state.bossDefeatedStages[threat.lvl];
            const surfDone = !!state.surfaceBossDefeatedStages[threat.lvl];
            const airAct = !!state.bossSpawnedStages[threat.lvl] && !airDone;
            const surfAct = !!state.surfaceBossSpawnedStages[threat.lvl] && !surfDone;
            const k = state.zoneKills[threat.lvl] || 0;
            if (airDone && surfDone) {
              const nextZ = firstUnclearedZ;
              const nextNM = nextZ ? ZONE_REQ_NM[nextZ] : 0;
              setHudText(zbp, nextZ ? `✓ Z${threat.lvl} CLEAR • PUSH TO Z${nextZ} (${nextNM}+ NM)` : `✓ ALL BOSSES CLEARED!`);
              setHudClass(zbp, 'text-emerald-300 font-arcade');
            } else if (surfAct && airAct) {
              setHudText(zbp, `⚠ DUAL BOSSES ACTIVE (${clearedTot}/8)`);
              setHudClass(zbp, 'text-rose-400 font-arcade');
            } else if (surfAct) {
              setHudText(zbp, `⚠ DECK: ${sCfg.shortName} (${clearedTot}/8)`);
              setHudClass(zbp, 'text-amber-300 font-arcade');
            } else if (airAct) {
              setHudText(zbp, `⚠ AIR: ${bCfg.shortName} (${clearedTot}/8)`);
              setHudClass(zbp, 'text-rose-400 font-arcade');
            } else if (!state.bossSpawnedStages[threat.lvl] && !airDone) {
              setHudText(zbp, `Z${threat.lvl} AIR BOSS: ${k}/${bCfg.killsNeeded} (${clearedTot}/8)`);
              setHudClass(zbp, 'text-sky-300 font-arcade');
            } else if (sessionUnlocks.altitude && !state.surfaceBossSpawnedStages[threat.lvl] && !surfDone) {
              setHudText(zbp, `Z${threat.lvl} DECK BOSS: ${k}/${sCfg.killsNeeded} (${clearedTot}/8)`);
              setHudClass(zbp, 'text-amber-300 font-arcade');
            } else {
              const nextZ = threat.lvl < 4 ? threat.lvl + 1 : 4;
              const nextNM = ZONE_REQ_NM[nextZ];
              setHudText(zbp, `✓ Z${threat.lvl} AIR CLEAR • PUSH TO Z${nextZ} (${nextNM}+ NM)`);
              setHudClass(zbp, 'text-emerald-300 font-arcade');
            }
          }
        }

        setHudText(timerText, formatTime(state.time));
        const _scoreStr = state.score.toLocaleString() + ' PTS';
        setHudText(scoreText, _scoreStr);
        setHudText(scoreTextMobile, _scoreStr);
        setHudText(killsText, state.kills + ' SPLASHES');
        const nightBadgeEl = HUD_DOM.nightOpsBadge;
        if (nightBadgeEl) {
          const wantHidden = !state.isNightOps;
          if (nightBadgeEl.dataset._h !== String(wantHidden)) {
            nightBadgeEl.dataset._h = String(wantHidden);
            nightBadgeEl.classList.toggle('hidden', wantHidden);
          }
        }
        const geoEl = HUD_DOM.geoStatusText;
        if (geoEl) {
          const cm = getCurrentMap();
          if (cm.theme === 'coronado') {
            const ll = RealWorldGeo.worldToLatLng(p.x, p.y);
            const osm = RealWorldGeo.getLiveTileCount();
            setHudText(geoEl, `${state.isNightOps ? 'NIGHT OPS • ' : ''}${ll.lat.toFixed(2)}°N ${Math.abs(ll.lng).toFixed(2)}°W${osm > 0 ? ' • OSM LIVE' : ' • SD COAST'}`);
          } else {
            if (state.wind) {
              // Compass bearing wind is blowing FROM (e.g. 360°/000° = North, matching carrier bow heading!)
              const fromDeg = (Math.round(((state.wind.angle - Math.PI * 0.5) * 180 / Math.PI)) + 360) % 360;
              setHudText(geoEl, `${state.isNightOps ? 'NIGHT OPS • ' : ''}${cm.baseCall} • WOD ${String(fromDeg).padStart(3, '0')}° ${Math.round(state.wind.knots)}KT`);
            } else {
              setHudText(geoEl, cm.baseCall);
            }
          }
        }

        const streakReady = p.aceStreak >= 10 || p.superArmed;
        setHudText(streakPill, streakReady ? `★ ${p.aceStreak}× ACE` : `STREAK ${p.aceStreak}/10`);
        setHudClass(streakPill, streakReady
          ? 'px-2 py-0.5 rounded-full bg-emerald-950/90 border border-emerald-400/70 font-arcade text-[10px] font-black text-emerald-300'
          : 'px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 font-arcade text-[10px] font-black text-slate-300');

        const _acHud = getSelectedAircraftCfg();
        const _sName = _acHud.superName || '★ INVERTED';
        const _hudG = getActiveGlyphs();
        if (p.superActive) {
          setHudWidth(superFill, Math.max(0, (p.superTimer / p.superMaxDuration) * 100).toFixed(1) + '%');
          setHudText(superLabel, `${_sName} ACTIVE!`);
          setHudText(condCharge, _acHud.reversesControls ? `FLIPPED • ${p.superTimer.toFixed(1)}s` : `${p.superTimer.toFixed(1)}s`);
          setHudClass(condCharge, 'text-amber-200');
          setHudText(condStreak, `${_hudG.superKeycap}: EXIT`); setHudClass(condStreak, 'text-sky-300');
          setHudText(superKeyHint, 'EXIT'); setHudClassFlag(superBtn, 'super-pulse', true);
        } else if (p.superCooldown > 0) {
          const cdPct = Math.max(0, (p.superCooldown / (p.superCooldownMax || 24)) * 100);
          setHudWidth(superFill, cdPct.toFixed(1) + '%');
          setHudText(superLabel, `${_sName} CD`);
          setHudText(condCharge, `CD ${Math.ceil(p.superCooldown)}s`);
          setHudClass(condCharge, 'text-amber-300');
          setHudText(condStreak, streakReady ? '✓ STREAK' : `${p.aceStreak}/10`);
          setHudClass(condStreak, streakReady ? 'text-emerald-300' : 'text-slate-400');
          setHudText(superKeyHint, `${Math.ceil(p.superCooldown)}s`); setHudClassFlag(superBtn, 'super-pulse', false);
        } else if (p.superArmed) {
          setHudWidth(superFill, '100%');
          setHudText(superLabel, `${_sName} READY!`);
          setHudText(condCharge, '✓ 100%'); setHudClass(condCharge, 'text-emerald-300');
          setHudText(condStreak, '✓ ARMED'); setHudClass(condStreak, 'text-emerald-300');
          setHudText(superKeyHint, _hudG.superKeycap); setHudClassFlag(superBtn, 'super-pulse', true);
        } else {
          setHudWidth(superFill, p.burnCharge.toFixed(1) + '%');
          setHudText(superLabel, _sName);
          const burnOk = p.burnCharge >= 100;
          setHudText(condCharge, burnOk ? '✓ BURN 100%' : `⚡ BURN ${Math.floor(p.burnCharge)}%`);
          setHudClass(condCharge, burnOk ? 'text-emerald-300' : 'text-amber-200');
          setHudText(condStreak, streakReady ? '✓ 10× STREAK' : `★ ${p.aceStreak}/10 STREAK`);
          setHudClass(condStreak, streakReady ? 'text-emerald-300' : 'text-slate-300');
          setHudText(superKeyHint, 'LOCKED'); setHudClassFlag(superBtn, 'super-pulse', false);
        }
        if (altInlineBadge) {
          const swapCd = getSwapCooldownProgress(p);
          const baseAlt = p.superActive ? _sName : (p.plane === 1 ? 'ANGELS 20' : 'HARD DECK');
          setHudText(altInlineBadge, (!p.superActive && swapCd.onCooldown) ? `${baseAlt} ${swapCd.remainingSec.toFixed(1)}s` : baseAlt);
          setHudColor(altInlineBadge, (!p.superActive && swapCd.onCooldown) ? '#fcd34d' : PLANE_CFG[p.plane].color);
        }
        updateAltSwapBtnHud(p);
        syncMobileGunPadUI();

        syncGunControlHudPill(false);
        updateNextUnlockPill();
        const activeBoss = getPrimaryBoss();
        if (activeBoss && activeBoss.bossCfg) {
          setHudHidden(bossHudBar, false);
          if (activeBoss.isMultiPartBear && activeBoss.bearSys) {
            const aliveT = getAliveBearTurrets(activeBoss).length;
            if (!activeBoss.bearSys.enraged) {
              setHudText(bossNameLabel, `⚠ ${activeBoss.bossCfg.shortName} • TURRETS: ${aliveT}/4 [ARMORED HULL]`);
              setHudWidth(bossHpFill, '100.0%');
            } else {
              setHudText(bossNameLabel, `⚠ MAMA BEAR ENRAGED! • RUN & GUN!`);
              setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
            }
          } else if (activeBoss.isMultiPartSokol && activeBoss.sokolSys) {
            const aliveT = getAliveSokolTurrets(activeBoss).length;
            if (!activeBoss.sokolSys.enraged) {
              setHudText(bossNameLabel, `⚠ ${activeBoss.bossCfg.shortName} • TURRETS: ${aliveT}/4 [ARMORED HULL]`);
              setHudWidth(bossHpFill, '100.0%');
            } else {
              setHudText(bossNameLabel, `☠ RA-RA-RASPUTIN! • FOILS UP!`);
              setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
            }
          } else if (activeBoss.isMultiPartVlastitel && activeBoss.vlastitelSys) {
            const aliveS = getAliveVlastitelSubsystems(activeBoss).length;
            if (!activeBoss.vlastitelSys.enraged) {
              setHudText(bossNameLabel, `⚠ ${activeBoss.bossCfg.shortName} • SUBSYSTEMS: ${aliveS}/3 [ARMORED ENVELOPE]`);
              setHudWidth(bossHpFill, '100.0%');
            } else {
              setHudText(bossNameLabel, `☢ BABA YAGA • CHERENKOV MELTDOWN!`);
              setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
            }
          } else if (activeBoss.isMultiPartZubr && activeBoss.zubrSys) {
            const aliveS = getAliveZubrSubsystems(activeBoss).length;
            if (!activeBoss.zubrSys.enraged) {
              setHudText(bossNameLabel, `⚠ ${activeBoss.bossCfg.shortName} • SYSTEMS: ${aliveS}/3 [ARMORED SKIRT]`);
              setHudWidth(bossHpFill, '100.0%');
            } else {
              setHudText(bossNameLabel, `★ MATRYOSHKA WARLORD • OVERPRESSURE RAMPAGE!`);
              setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
            }
          } else if (activeBoss.isMultiPartEkranoplan && activeBoss.ekSys) {
            const aliveS = getAliveEkranoplanSubsystems(activeBoss).length;
            const ekCfg = getEkranoplanConfig(activeBoss.ekSys.variant);
            if (!activeBoss.ekSys.enraged) {
              setHudText(bossNameLabel, `⚠ ${activeBoss.bossCfg.shortName} • SYSTEMS: ${aliveS}/3 [DUAL-PLANE WIG]`);
              setHudWidth(bossHpFill, '100.0%');
            } else {
              setHudText(bossNameLabel, ekCfg.hudEnragedLabel);
              setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
            }
          } else {
            const _bp = activeBoss.bossPhase || 1;
            const _bpTag = _bp >= 3 ? ' • PHASE 3/3 [CRITICAL]' : (_bp === 2 ? ' • PHASE 2/3 [BREACHED]' : ' • PHASE 1/3');
            setHudText(bossNameLabel, '⚠ ' + activeBoss.bossCfg.title + _bpTag);
            setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
          }
          setHudShadow(bossHudBar, 'none');
          setHudText(bossPlaneLabel, PLANE_CFG[activeBoss.plane].name);
          setHudColor(bossPlaneLabel, PLANE_CFG[activeBoss.plane].color);
        } else {
          setHudHidden(bossHudBar, true);
        }


      }

      // ============================================================
      // OPEN-PACIFIC WORLD-SPACE RENDERER
      // ============================================================
      function drawF14Tomcat(x, y, heading, scale, bank, rollTimer, wingSweep, isSuper, damageRatio = 0, acCfg = null) {
        const ac = acCfg || AIRCRAFT[0];
        let rollScaleX = 1;
        if (rollTimer > 0) {
          rollScaleX = Math.cos((rollTimer / 0.36) * Math.PI * 2);
          if (Math.abs(rollScaleX) < 0.25) rollScaleX = 0.25 * Math.sign(rollScaleX || 1);
        }

        const useBelly = isSuper && ac.bellySprite && spriteReady(ac.bellySprite);
        const useSwept = !isSuper && ac.hasSwingWings && wingSweep > 0.42 && ac.sweptSprite && spriteReady(ac.sweptSprite);
        const baseKey = spriteReady(ac.sprite) ? ac.sprite : 'f14';
        let activeIm = null;
        let activeSw = 64;
        let activeSh = 68;
        if (useBelly || useSwept || spriteReady(baseKey)) {
          const activeKey = useBelly ? ac.bellySprite : (useSwept ? ac.sweptSprite : baseKey);
          const nightKey = activeKey + 'Night';
          activeIm = (state && state.isNightOps && !isSuper && spriteReady(nightKey))
            ? SPRITES[nightKey]
            : SPRITES[activeKey];
          activeSh = useSwept ? 72 : (ac.id === 'a6' ? 70 : (68 + (ac.hasSwingWings ? wingSweep * 4 : 0)));
          activeSw = (useSwept || !ac.hasSwingWings)
            ? (activeSh * (activeIm.naturalWidth / Math.max(1, activeIm.naturalHeight)))
            : (64 - wingSweep * 10);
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

        const abOn = isSuper || (state && state.player && state.player.abActive && scale >= 0.8);
        const flameLen = (abOn ? (ac.hasAfterburner ? 36 : 25) : 14) + Math.random() * (abOn ? 9 : 6);
        const exY = ac.exhaustY || 22;
        const tPulse = state ? state.time : 0;
        for (const sx of (ac.exhausts || [-6.5, 6.5])) {
          // Sputtering starboard engine when heavily damaged
          if (!isSuper && damageRatio > 0.68 && sx > 0 && Math.random() < 0.45) continue;
          const fl = (!isSuper && damageRatio > 0.65 && sx > 0) ? flameLen * 0.55 : flameLen;
          const useBlueAB = abOn && ac.hasAfterburner;

          // 1. Soft nozzle thermal halo (pre-baked radial glow sprite, zero per-frame gradient allocation)
          const haloR = abOn ? 11 : 6.5;
          const prevComp = ctx.globalCompositeOperation;
          ctx.globalCompositeOperation = 'lighter';
          const haloSpr = FXCache.getGlowSprite(useBlueAB ? 'ab_blue' : 'exhaust_amber');
          ctx.drawImage(haloSpr, sx - haloR, exY + 4 - haloR, haloR * 2, haloR * 2);
          ctx.globalCompositeOperation = prevComp;

          // 2. Outer supersonic flame envelope
          const outerW = abOn ? 4.1 : 3.1;
          ctx.fillStyle = useBlueAB ? 'rgba(56, 189, 248, 0.92)' : (abOn ? 'rgba(251, 191, 36, 0.92)' : 'rgba(249, 115, 22, 0.88)');
          ctx.beginPath();
          ctx.moveTo(sx - outerW, exY);
          ctx.quadraticCurveTo(sx - outerW * 0.55, exY + fl * 0.52, sx, exY + fl);
          ctx.quadraticCurveTo(sx + outerW * 0.55, exY + fl * 0.52, sx + outerW, exY);
          ctx.closePath();
          ctx.fill();

          // 3. Hot inner core
          ctx.fillStyle = useBlueAB ? '#e0f2fe' : '#fef9c3';
          ctx.beginPath();
          ctx.moveTo(sx - 1.9, exY);
          ctx.lineTo(sx, exY + fl * 0.64);
          ctx.lineTo(sx + 1.9, exY);
          ctx.closePath();
          ctx.fill();

          // 4. Pulsing Mach shock diamonds on afterburner
          if (abOn) {
            const dPhase = 0.85 + 0.15 * Math.sin(tPulse * 38 + sx);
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
              // Actual F-14A Belly/Underside (4x AIM-54 Phoenix tunnel!) with subtle 4G stunt wing-rock + fast golden halo
              ctx.rotate(Math.sin(state.time * 7.0) * 0.12);
              ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
              ctx.beginPath(); ctx.arc(0, 0, sh * 0.56, 0, Math.PI * 2); ctx.fill();
            }
          }
          drawBankedAircraftSprite(ctx, im, sw, sh, effBank, { isNightOps: !!(state && state.isNightOps) });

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
            const wingSpan = 22 - (wingSweep || 0) * 6;
            ctx.fillStyle = 'rgba(244, 63, 94, 0.95)';
            ctx.beginPath(); ctx.arc(-wingSpan, 6, 2.6, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = 'rgba(52, 211, 153, 0.95)';
            ctx.beginPath(); ctx.arc(wingSpan, 6, 2.6, 0, Math.PI * 2); ctx.fill();
            if ((state.time * 2.4) % 1 < 0.14) {
              ctx.fillStyle = 'rgba(248, 250, 252, 0.95)';
              ctx.beginPath(); ctx.arc(0, 14, 3.6, 0, Math.PI * 2); ctx.fill();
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

        if (e.isNaval) {
          // Organic fBm bow-wave & turbulent stern wake for Soviet Navy vessels
          const hullHalf = e.type === 'boss' ? 68 : 34;
          const wakeLen = e.type === 'boss' ? 230 : 120;
          const wakeW = e.type === 'boss' ? 74 : 40;
          drawOrganicShipWake(hullHalf, wakeLen, wakeW, false, 0.85);
        } else if (e.isSurface) {
          // Ground contact shadow beneath armored vehicles
          ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
          ctx.beginPath();
          ctx.ellipse(3, 4, e.r * 0.85, e.r * 1.1, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        let drawIm = null, drawW = 0, drawH = 0;
        if (e.type === 'boss' && e.bossCfg && spriteReady(e.bossCfg.sprite)) {
          drawIm = SPRITES[e.bossCfg.sprite];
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
        } else if ((e.type === 'bmp' || e.type === 'tank' || e.type === 'frigate' || e.type === 'tarantul' || e.type === 'matryoshkaSkiff' || e.type === 'flanker' || e.type === 'foxhound' || e.type === 'berkut' || e.type === 'freestyle' || e.type === 'ka50' || e.type === 'su34' || e.type === 'mig144' || e.type === 'blackjack' || e.type === 'fishbed' || e.type === 'flogger' || e.type === 'frogfoot' || e.type === 'hind' || e.type === 'ekranoplan' || e.type === 'ufo_scout' || e.type === 'ufo_heavy') && spriteReady(e.type)) {
          drawIm = SPRITES[e.type];
          drawH = e.type === 'ekranoplan' ? 102 : (e.type === 'frigate' ? 96 : (e.type === 'tarantul' ? 92 : (e.type === 'matryoshkaSkiff' ? 68 : (e.type === 'blackjack' ? 92 : (e.type === 'hind' ? 74 : (e.type === 'tank' || e.type === 'frogfoot' ? 68 : (e.type === 'bmp' || e.type === 'fishbed' ? 60 : (e.type === 'flogger' ? 64 : (e.type === 'berkut' || e.type === 'mig144' || e.type === 'su34' ? 76 : 68)))))))));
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
          drawH = e.type === 'scout' ? 44 : (e.type === 'ace' ? 58 : 52);
          drawW = drawH * (drawIm.naturalWidth / Math.max(1, drawIm.naturalHeight));
          if (e.type === 'ace') {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
            ctx.beginPath(); ctx.arc(0, 0, drawH * 0.45, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (drawIm) {
          if (state && state.isNightOps) {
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
          ctx.drawImage(drawIm, -drawW / 2, -drawH / 2, drawW, drawH);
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

      function drawWorldOceanAndCarrier(distNM, threat) {
        const p = state.player;
        // Cached full-screen ocean gradient + golden-hour sunset glow & striped disc (1 blit!)
        BgCache.blitBackdrop(threat, p.superActive);

        // Enter World Space!
        ctx.save();
        ctx.translate(W * 0.5 - state.camX, H * 0.5 - state.camY);

        // Pre-baked Seamless 2-Layer Living Ocean Swells & Sunlit Shimmer (for Ocean & Coastal Theaters!)
        // On Carrier Theaters, the ocean streams continuously southward (+Y) so USS Enterprise & the Strike Group constantly steam forward at 30 knots!
        const _curMapTh = getCurrentMap().theme;
        const _csgSteam = (getCurrentMap().baseType !== 'airbase') ? 54 : 0;
        const _w = state.wind || { offsetX: 0, offsetY: 0, knots: 18 };
        if (_curMapTh !== 'miramar' && _curMapTh !== 'chinalake' && _curMapTh !== 'area51' && FXCache.oceanTile) {
          if (!FXCache._oceanPat) FXCache._oceanPat = ctx.createPattern(FXCache.oceanTile, 'repeat');
          if (!FXCache._shimmerPat) FXCache._shimmerPat = ctx.createPattern(FXCache.oceanShimmerTile, 'repeat');
          const vw = W + 260, vh = H + 260;
          const vx0 = state.camX - vw * 0.5, vy0 = state.camY - vh * 0.5;
          const _stX = _csgSteam > 0 ? (_w.steamOffX || 0) : 0;
          const _stY = _csgSteam > 0 ? (_w.steamOffY || 0) : 0;
          // Layer 1: Rolling deep cobalt-teal ocean swells driven by global wind + into-the-wind Strike Group headway
          const ox1 = ((_w.offsetX * 0.55 + _stX) % 256 + 256) % 256;
          const oy1 = ((_w.offsetY * 0.55 + _stY) % 256 + 256) % 256;
          ctx.save();
          ctx.translate(ox1, oy1);
          ctx.globalAlpha = 0.68;
          ctx.fillStyle = FXCache._oceanPat;
          ctx.fillRect(vx0 - ox1, vy0 - oy1, vw, vh);
          ctx.restore();
          // Layer 2: Sunlit turquoise wave-crest caustics rolling slightly faster with the breeze
          const ox2 = ((_w.offsetX * 0.72 + _stX * 1.12 - state.time * 4) % 256 + 256) % 256;
          const oy2 = ((_w.offsetY * 0.72 + _stY * 1.12) % 256 + 256) % 256;
          ctx.save();
          ctx.translate(ox2, oy2);
          ctx.globalAlpha = 0.52;
          ctx.fillStyle = FXCache._shimmerPat;
          ctx.fillRect(vx0 - ox2, vy0 - oy2, vw, vh);
          ctx.restore();
        }

        // Organic fractal whitecaps & sea-foam layer driven directly by global wind + gust intensity!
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

        // ★ BOLD 1986 MIDNIGHT CARRIER OPS OCEAN & MOONLIGHT VEIL (Drawn OVER daytime ocean tiles so the midnight sea is unmistakable!)
        if (state.isNightOps && !p.superActive) {
          const vwN = W + 320, vhN = H + 320;
          const vxN = state.camX - vwN * 0.5, vyN = state.camY - vhN * 0.5;
          ctx.fillStyle = 'rgba(1, 3, 14, 0.91)';
          ctx.fillRect(vxN, vyN, vwN, vhN);
          // Cached offscreen silver-cyan moonlight ocean sheen
          const moonSpr = getMoonSheenSprite();
          if (moonSpr) {
            const moonR = Math.max(W, H) * 0.64;
            const moonWX = state.camX + Math.sin(state.time * 0.28) * 48;
            const moonWY = state.camY - H * 0.14;
            ctx.drawImage(moonSpr, moonWX - moonR, moonWY - moonR, moonR * 2, moonR * 2);
          }
        } else {
          // Cached offscreen golden-hour sunlit water sheen across the upper Pacific horizon
          const sunSpr = getSunSheenSprite();
          if (sunSpr) {
            const sunR = Math.max(W, H) * 0.66;
            const sunWX = state.camX + Math.sin(state.time * 0.14) * 34;
            const sunWY = state.camY - H * 0.18;
            ctx.drawImage(sunSpr, sunWX - sunR, sunWY - sunR, sunR * 2, sunR * 2);
          }
        }

        // Theater-tuned layered specular wave glints on the water (Silver-cyan moonlit sparkles in Night Ops!)
        const _glintOuter = state.isNightOps ? 'rgba(125, 211, 252, 0.34)' : _pal.glint;
        const _glintCore = state.isNightOps ? 'rgba(224, 242, 254, 0.78)' : 'rgba(255, 251, 235, 0.72)';
        for (let y = startY; y <= endY; y += tile * 2) {
          for (let x = startX; x <= endX; x += tile * 2) {
            const h = Math.sin(x * 0.019 + y * 0.041) * 5000;
            const f = h - Math.floor(h);
            const shimmer = Math.sin(state.time * 3.4 + f * 20);
            if (shimmer > 0.56) {
              const gx = x + f * 120;
              const gy = y + ((f * 91) % 1) * 120;
              const wOuter = 13 + (shimmer - 0.56) * 16;
              ctx.fillStyle = _glintOuter;
              ctx.fillRect(gx - wOuter * 0.5, gy - 0.5, wOuter, 2.5);
              if (shimmer > 0.76) {
                ctx.fillStyle = _glintCore;
                ctx.fillRect(gx - wOuter * 0.24, gy, wOuter * 0.48, 1.4);
              }
            }
          }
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
        ctx.setLineDash([14, 14]); ctx.lineWidth = 2;
        for (let idx = 0; idx < 4; idx++) {
          if (idx > _roeVis.maxZone) continue; // Keep future locked zones hidden!
          const rad = _ringRads[idx];
          if (Math.abs(_camDist - rad) > _viewDiag) continue;
          ctx.strokeStyle = _ringCols[idx];
          ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.setLineDash([]);

        const curMap = getCurrentMap();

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

          // PASS 1: Draw all visible Escort & Carrier wakes directly into the sea
          for (let ei = 0; ei < escortOffsets.length; ei++) {
            const es = escortOffsets[ei];
            const ep = getEscortPos(es, ei);
            const _wl = es.wakeLen || 1250;
            if (Math.abs(ep.x - state.camX) > W * 0.75 + _wl * 0.40 + 260) continue;
            if (state.camY < ep.y - (H * 0.75 + 280) || state.camY > ep.y + _wl + H * 0.75 + 160) continue;
            ctx.save(); ctx.translate(ep.x, ep.y);
            ctx.rotate(_fleetTurn + ep.yaw);
            const scE = es.scale || 1.0;
            const eh = Math.round(112 * scE);
            drawOrganicShipWake(eh * 0.50, _wl, es.wakeW || 78, false, es.role === 'aegis' ? 0.94 : 0.86, es, ei);
            ctx.restore();
          }
          ctx.save();
          ctx.rotate(_fleetTurn);
          drawOrganicShipWake(188, 4600, 295, true, 1.0);
          ctx.restore();

          // PASS 2: Live Ocean Whitecap & Swell-Crest Interaction Veil rolling OVER the wakes (under the ship hulls!)
          // Makes rolling swells & wind-driven whitecaps physically wash across and break up the long wakes!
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

          // PASS 3: Draw Escort & Carrier hulls cleanly on top of the wakes and ocean whitecaps!
          for (let ei = 0; ei < escortOffsets.length; ei++) {
            const es = escortOffsets[ei];
            const ep = getEscortPos(es, ei);
            if (Math.abs(ep.x - state.camX) > W * 0.75 + 260 || Math.abs(ep.y - state.camY) > H * 0.75 + 260) continue;
            ctx.save(); ctx.translate(ep.x, ep.y);
            ctx.rotate(_fleetTurn + ep.yaw);
            const scE = es.scale || 1.0;
            const eh = Math.round(112 * scE);
            if (spriteReady('escort')) {
              const im = (state.isNightOps && spriteReady('escortNight')) ? SPRITES.escortNight : SPRITES.escort;
              const ew = eh * (im.naturalWidth / Math.max(1, im.naturalHeight));
              ctx.drawImage(im, -ew / 2, -eh / 2, ew, eh);
            } else {
              ctx.fillStyle = 'rgba(51, 65, 85, 0.85)';
              ctx.beginPath(); ctx.moveTo(0, -32 * scE); ctx.lineTo(7 * scE, -8 * scE); ctx.lineTo(6 * scE, 30 * scE); ctx.lineTo(-6 * scE, 30 * scE); ctx.lineTo(-7 * scE, -8 * scE); ctx.closePath(); ctx.fill();
            }
            if (es.role === 'aegis') {
              const rPulse = 0.28 + Math.sin(state.time * 3.6) * 0.14;
              ctx.strokeStyle = `rgba(56, 189, 248, ${rPulse})`;
              ctx.lineWidth = 1.4;
              ctx.beginPath(); ctx.arc(0, -10, 14 + Math.sin(state.time * 3.6) * 2.5, 0, Math.PI * 2); ctx.stroke();
            }
            if (state.isNightOps) {
              ctx.save();
              ctx.globalCompositeOperation = 'screen';
              ctx.fillStyle = 'rgba(244, 63, 94, 0.92)';
              ctx.beginPath(); ctx.arc(-9 * scE, -8 * scE, 2.4, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = 'rgba(52, 211, 153, 0.92)';
              ctx.beginPath(); ctx.arc(9 * scE, -8 * scE, 2.4, 0, Math.PI * 2); ctx.fill();
              if (Math.sin(state.time * 5.2 + ei * 1.7) > 0.2) {
                ctx.fillStyle = 'rgba(224, 242, 254, 0.85)';
                ctx.beginPath(); ctx.arc(0, -18 * scE, 2.0, 0, Math.PI * 2); ctx.fill();
              }
              ctx.restore();
            }
            if (es.hull) {
              ctx.font = '800 8px Orbitron, sans-serif';
              ctx.textAlign = 'center';
              ctx.fillStyle = es.role === 'aegis' ? 'rgba(125, 211, 252, 0.80)' : 'rgba(203, 213, 225, 0.56)';
              ctx.fillText(es.hull, 0, eh * 0.5 + 11);
            }
            ctx.restore();
          }

          ctx.save();
          ctx.rotate(_fleetTurn);
          if (spriteReady('carrier')) {
            const im = (state.isNightOps && spriteReady('carrierNight')) ? SPRITES.carrierNight : SPRITES.carrier;
            const ch = 375;
            const cw = ch * (im.naturalWidth / im.naturalHeight);
            ctx.drawImage(im, -cw / 2, -ch / 2, cw, ch);
          }
          if (state.isNightOps) {
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            // Soft ambient warm island & bow catapult light spill onto surrounding water/deck
            const fl1 = ctx.createRadialGradient(34, 22, 6, 34, 22, 108);
            fl1.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
            fl1.addColorStop(0.5, 'rgba(245, 158, 11, 0.14)');
            fl1.addColorStop(1, 'rgba(251, 191, 36, 0)');
            ctx.fillStyle = fl1;
            ctx.beginPath(); ctx.arc(34, 22, 108, 0, Math.PI * 2); ctx.fill();

            // Animated pulsing green centerline "rabbit" chase strobes along the angled landing deck!
            const chasePhase = (state.time * 8.0) % 10;
            for (let ci = 0; ci < 10; ci++) {
              const t = ci / 9.0;
              const mx = (-38 + (1 - t) * 44);
              const my = (156 - ci * 26);
              const distC = Math.abs(((ci - chasePhase) + 10) % 10);
              if (distC < 1.35) {
                ctx.fillStyle = 'rgba(110, 255, 185, 0.95)';
                ctx.beginPath(); ctx.arc(mx, my, 3.8, 0, Math.PI * 2); ctx.fill();
              }
            }
            // Pulsing Port FLOLS Meatball halo
            const mbGlow = 0.55 + Math.sin(state.time * 8.5) * 0.35;
            const mbR = ctx.createRadialGradient(-56, 20, 1, -56, 20, 16);
            mbR.addColorStop(0, `rgba(253, 224, 71, ${mbGlow.toFixed(2)})`);
            mbR.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = mbR;
            ctx.beginPath(); ctx.arc(-56, 20, 16, 0, Math.PI * 2); ctx.fill();

            // Blinking Red Island Masthead Strobe
            if (Math.sin(state.time * 4.5) > 0.1) {
              ctx.fillStyle = 'rgba(255, 65, 90, 0.95)';
              ctx.beginPath(); ctx.arc(46, -2, 4.2, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();
          }
          if (state.mode === 'playing' && state.trapGrace <= 0) {
            const canTrap = canLandAtBase(p);
            const pulse = 0.55 + Math.sin(state.time * 8) * 0.35;
            ctx.strokeStyle = canTrap ? `rgba(74, 222, 128, ${pulse})` : `rgba(251, 191, 36, ${pulse})`;
            ctx.lineWidth = 2.8; ctx.setLineDash([7, 4]);
            ctx.strokeRect(-58, -118, 116, 236); ctx.setLineDash([]);
            if (canTrap && !state.allBossesCleared && distNM <= 4.8) {
              const _gLock = state.ballState ? (state.ballState.grooveLock || 0) : 0;
              ctx.save();
              ctx.globalCompositeOperation = 'screen';
              const chevCol = _gLock >= 0.72 ? '253, 224, 71' : '74, 222, 128';
              const phase = (state.time * 3.2) % 1;
              for (let ci = 0; ci < 5; ci++) {
                const cy = 195 + (ci - phase) * 52;
                if (cy < 170) continue;
                const fade = Math.max(0, 1 - (cy - 170) / 260);
                ctx.strokeStyle = `rgba(${chevCol}, ${(fade * (0.28 + _gLock * 0.35)).toFixed(2)})`;
                ctx.lineWidth = 2.4;
                const halfW = 24 + (cy - 170) * 0.14;
                ctx.beginPath();
                ctx.moveTo(-halfW, cy + 12);
                ctx.lineTo(0, cy - 8);
                ctx.lineTo(halfW, cy + 12);
                ctx.stroke();
              }
              ctx.restore();
            }
            if (state.trapProgress > 0) {
              ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 5;
              ctx.beginPath(); ctx.arc(0, 0, 74, -Math.PI / 2, -Math.PI / 2 + state.trapProgress * Math.PI * 2); ctx.stroke();
            }
            if (!state.allBossesCleared) {
              ctx.font = '800 10px Orbitron, sans-serif'; ctx.textAlign = 'center';
              if (state._hasActiveBoss) {
                fillOutlinedText('⛔ CARRIER DECK LOCKED DURING BOSS', 0, -142, '#fca5a5', '#000000', 3.4);
              } else {
                const msg = state.trapProgress > 0
                  ? `TRAPPING 3-WIRE... ${Math.round(state.trapProgress * 100)}%`
                  : (canTrap ? '⚓ LAND ON DECK TO BANK CARGO' : '▼ SWAP TO HARD DECK TO TRAP');
                fillOutlinedText(msg, 0, -142, canTrap ? '#4ade80' : '#fde047', '#000000', 3.4);
              }
            }
          }
          ctx.restore();

        }

        // GOLDEN TOWER BUZZ FLIGHT TRACE & AFTERBURNER SLAM ZONE (active once all 8 theater bosses are cleared!)
        if (state.mode === 'playing' && state.allBossesCleared) {
          const _hasNextDemoAc = isDemoModeActive(profileStore) && Boolean(grantNextDemoAircraft(profileStore.ownedAircraft, AIRCRAFT).unlockedAircraft);
          drawTowerBuzzWorldGuide(ctx, p, state.time, getActiveGlyphs().abKeycap, _hasNextDemoAc);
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
            const _skIm = (state.isNightOps && spriteReady('seakingNight')) ? SPRITES.seakingNight : SPRITES.seaking;
            ctx.drawImage(_skIm, -34 * sc, -34 * sc, 68 * sc, 68 * sc);
          }
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)'; ctx.lineWidth = 2.2;
          const rAng = state.time * 26;
          for (let rb = 0; rb < 2; rb++) {
            const a = rAng + rb * Math.PI * 0.5;
            ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 34, -Math.sin(a) * 34); ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); ctx.stroke();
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
                const _csarSkIm = (state.isNightOps && spriteReady('seakingNight')) ? SPRITES.seakingNight : SPRITES.seaking;
                ctx.drawImage(_csarSkIm, -38 * scH, -38 * scH, 76 * scH, 76 * scH);
                ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'; ctx.lineWidth = 2;
                const rA = state.time * 28;
                for (let b = 0; b < 2; b++) {
                  const a = rA + b * Math.PI * 0.5;
                  ctx.beginPath(); ctx.moveTo(-Math.cos(a) * 36, -Math.sin(a) * 36); ctx.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); ctx.stroke();
                }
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
          const pad = e.isMultiPartEkranoplan ? 480 : ((e.isMultiPartVlastitel || e.isMultiPartZubr) ? 380 : ((e.isMultiPartBear || e.isMultiPartSokol) ? 240 : 120));
          if (e.plane !== planeIdx || Math.abs(e.x - camX) > cullX + pad || Math.abs(e.y - camY) > cullY + pad) continue;
          if (e.isMultiPartBear && e.bearSys) {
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
          ctx.fillStyle = b.color;
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r * scale * _bBeatScale, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = (state._hasActiveBoss && state.bossBeatPulse > 0.62) ? '#fef08a' : '#ffffff';
        ctx.beginPath();
        for (let i = 0, n = state.enemyBullets.length; i < n; i++) {
          const b = state.enemyBullets[i];
          if (b.plane !== planeIdx || Math.abs(b.x - camX) > cullX || Math.abs(b.y - camY) > cullY) continue;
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

        if (state.mode !== 'csar' && !p.superActive && Math.round(p.visualPlane) === planeIdx) drawPlayerFormationWorld();
      }

      function drawPlayerFormationWorld() {
        const p = state.player;
        const sc = computePlayerAltitudeScale(p.visualPlane, altCam.camAlt, p.superActive, altCam.deckWeight);
        const accent = p.superActive ? '#fde047' : PLANE_CFG[p.plane].color;

        ctx.save();
        if (p.invuln > 0 && !p.superActive && Math.floor(state.time * 18) % 2 === 0) ctx.globalAlpha = 0.45;
        if (p.weapons.wingman > 0 && !p.superActive) {
          const perp = p.heading + Math.PI / 2;
          const _acWing = getSelectedAircraftCfg();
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
              drawF14Tomcat(wx, wy, p.heading, sc * 0.62, p.bank * 0.7, p.rollTimer, p.wingSweep, false, 0, _acWing);
            }
          }
        }
        const pDmgRatio = Math.max(0, Math.min(1, 1 - p.hp / Math.max(1, p.maxHp)));
        // Subtle Fighter-HUD Guns Range Cue (smoothly expands & dissolves when Manual Full-Screen Guns engage)
        const _aimWorld = manualAim.getState();
        if (state.mode === 'playing' && !p.superActive && _aimWorld.rangeRingFade > 0.01) {
          const { gunR: _baseGR } = getCombatRadii();
          const _tbGR = getAircraftTreeBonuses(getSelectedAircraftCfg().id);
          const _fade = _aimWorld.rangeRingFade;
          const _effGunR = _baseGR * (_tbGR.gunRangeMult || 1) + (1 - _fade) * 160;
          const _inRange = _fade > 0.5 && state.enemies.some(en => en.hp > 0 && en.plane === p.plane && ((en.x - p.x) * (en.x - p.x) + (en.y - p.y) * (en.y - p.y)) <= (_effGunR + en.r) * (_effGunR + en.r));
          ctx.save();
          ctx.globalAlpha *= _fade;
          ctx.strokeStyle = _inRange ? 'rgba(251, 191, 36, 0.34)' : 'rgba(52, 211, 153, 0.22)';
          ctx.lineWidth = 1.35;
          ctx.setLineDash([5, 6]);
          // Calm screen-locked 4-corner brackets (zero distracting spin while banking!)
          for (let q = 0; q < 4; q++) {
            const midA = q * (Math.PI * 0.5) + Math.PI * 0.25;
            ctx.beginPath();
            ctx.arc(p.x, p.y, _effGunR, midA - 0.22, midA + 0.22);
            ctx.stroke();
          }
          ctx.setLineDash([]);
          // Tiny inward HUD range ticks at the 4 screen diagonals + subtle forward nose range pip
          ctx.strokeStyle = _inRange ? 'rgba(251, 191, 36, 0.42)' : 'rgba(52, 211, 153, 0.26)';
          ctx.beginPath();
          for (let q = 0; q < 4; q++) {
            const ta = q * (Math.PI * 0.5) + Math.PI * 0.25;
            const cx = Math.cos(ta), cy = Math.sin(ta);
            ctx.moveTo(p.x + cx * (_effGunR - 5), p.y + cy * (_effGunR - 5));
            ctx.lineTo(p.x + cx * (_effGunR + 2), p.y + cy * (_effGunR + 2));
          }
          const _nx = Math.cos(p.heading), _ny = Math.sin(p.heading);
          ctx.moveTo(p.x + _nx * (_effGunR - 6), p.y + _ny * (_effGunR - 6));
          ctx.lineTo(p.x + _nx * (_effGunR + 3), p.y + _ny * (_effGunR + 3));
          ctx.stroke();
          ctx.restore();
        }
        drawF14Tomcat(p.x, p.y, p.heading, sc, p.bank, p.rollTimer, p.wingSweep, p.superActive, pDmgRatio, getSelectedAircraftCfg());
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
        } else {
          ctx.strokeStyle = accent; ctx.globalAlpha = p.superActive ? 0.68 : 0.28; ctx.lineWidth = p.superActive ? 2.6 : 1.5;
          ctx.beginPath(); ctx.arc(p.x, p.y, haloR, 0, Math.PI * 2); ctx.stroke();
        }
        if (state.mode === 'playing' && !p.superActive && _aimWorld.active) {
          drawJetSlewChevron(ctx, p.x, p.y, haloR, _aimWorld);
        }
        ctx.restore();
      }

      function drawGlideslopeHudCue(distNM) {
        if (state.mode !== 'playing' || state.trapGrace > 0) return;
        if (state._hasActiveBoss) return;
        if (!state.allBossesCleared && distNM > 6.4) return;
        const p = state.player;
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

          if (state.ballState && isCentered && !state.ballState.called && distNM < 3.8) {
            state.ballState.called = true;
            AudioFX.armed();
            addFloatingText(p.x, p.y - 42, 'ROGER BALL!', '#4ade80', 12);
          }
        }
        ctx.restore();
      }

      function drawCarrierHomeBeacon(distNM) {
        if (state.mode !== 'playing') return;
        const p = state.player;
        const screenX = W * 0.5 - state.camX;
        const screenY = H * 0.5 - state.camY;
        homeBeaconPos.active = false;
        // Only draw edge compass arrow when home base is off-screen
        if (screenX > 70 && screenX < W - 70 && screenY > 70 && screenY < H - 70) return;

        // Compute bearing strictly from player position (no camera-lag jitter!)
        const ang = Math.atan2(-p.y, -p.x);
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
          ctx.fillStyle = '#fde047'; ctx.fillText(`${distNM.toFixed(1)} NM`, 0, 34);
          ctx.fillStyle = '#fbbf24'; ctx.fillText('BUZZ TOWER!', 0, -26);
        } else {
          ctx.font = '800 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
          ctx.fillText(`${distNM.toFixed(1)} NM`, 0, 33);
          ctx.fillStyle = '#4ade80';
          const cm = getCurrentMap(); ctx.fillText((cm.baseType === 'airbase' ? '★' : '⚓') + cm.baseShort, 0, -25);
        }
        ctx.restore();
      }

      function drawBossGuidanceArrow() {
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
        const bNM = (Math.hypot(activeBoss.x - p.x, activeBoss.y - p.y) / 140).toFixed(1);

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
        _lastRenderDt = frameDt;
        syncDynamicCameraTransform();
        if (!state || state.mode !== 'playing') {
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
          if (state.mode === 'minigame_ninja') { renderNinjaMiniGame(); return; }
          if (state.mode === 'minigame_volleyball') { renderVolleyballMiniGame(); return; }
          if (state.mode === 'minigame_oclub') { renderOClubMiniGame(); return; }
        }
        const p = state.player;
        const distNM = Math.hypot(p.x, p.y) / 140;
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

        // Tight Carrier CIWS Perimeter Ring (266px) + 4 Aegis Escort Cruiser CIWS Bubbles (132px)
        if (state._hasActiveBoss) {
          const lockoutPhoto = spriteReady('bossCiwsLockout') ? SPRITES.bossCiwsLockout : null;
          if (Math.abs(-state.camX) <= W * 0.85 + SAFE_ZONE_PX + 120 && Math.abs(-state.camY) <= H * 0.85 + SAFE_ZONE_PX + 120) {
            drawBossCiwsLockoutBubble(ctx, {
              x: 0,
              y: 0,
              r: SAFE_ZONE_PX,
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
        } else {
          ctx.save();
          ctx.strokeStyle = 'rgba(74, 222, 128, 0.34)';
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.beginPath();
          ctx.arc(0, 0, SAFE_ZONE_PX, 0, Math.PI * 2);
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
          ctx.fillText('⚓ CARRIER CIWS PERIMETER', 0, -SAFE_ZONE_PX - 10);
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
            }
          }
        }
        // PLANE 1: HARD DECK
        renderCombatPlaneWorld(0);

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
        if (state.storyMode && state.storyMode.active && state.storyMode.cougar && !state.storyMode.cougarLanded) {
          const cg = state.storyMode.cougar;
          const distToBoatNM = (Math.hypot(cg.x, cg.y) / 140).toFixed(1);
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
              const im = SPRITES.seaking; const sz = 92;
              ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
            }
            ctx.rotate(h.rotorAngle);
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.45)'; ctx.lineWidth = 2.5;
            for (let b = 0; b < 5; b++) { ctx.rotate((Math.PI * 2) / 5); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.stroke(); }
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
            const dTxNM = (Math.hypot(tx.x - p.x, tx.y - p.y) / 140).toFixed(1);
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
          pixiVfx.syncFrame({
            W, H, viewW, viewH, camZoom,
            dt: frameDt,
            time: state.time,
            camX: state.camX,
            camY: state.camY,
            shakeX: _shakeX,
            shakeY: _shakeY,
            state,
            aircraftId: getSelectedAircraftCfg().id,
            aim: manualAim.getState(),
            angelsVis: computeAngelsLayerVisibility(altCam.camAlt, p.superActive),
            active: state.mode !== 'towerBuzz'
          });
        }
      }

      // ============================================================
      // LIFECYCLE & INPUT BINDINGS
      // ============================================================
      let _preflightAnimTimer = null;
      function launchIntoCatapult1() {
        const pfOv = document.getElementById('preflightOverlay');
        const skipChk = document.getElementById('skipPreflightChk');
        if (skipChk && skipChk.checked && !profile.skipPreflightCheck) {
          profile.skipPreflightCheck = true;
          saveProfile();
        }
        if (pfOv) { pfOv.classList.add('hidden'); pfOv.classList.remove('flex'); }
        if (_preflightAnimTimer) { clearInterval(_preflightAnimTimer); _preflightAnimTimer = null; }
        if (state && state.mode === 'preflight') {
          if (!state.catShot) state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null, targetPlane: 1 };
          state.mode = 'catshot';
          state.player.plane = 0;
          state.player.visualPlane = 0;
          altCam = createAltitudeCameraState(0, { onDeck: true, isMobile: isMobileTouchViewport() });
          softBoundary = createArcadeBoundaryState();
          engageCue = createArcadeEngageCueState();
          weakspotGlint = createWeakspotGlintState();
          syncDynamicCameraTransform();
          AudioFX.armed();
        }
      }
      const _confirmPfBtn = document.getElementById('confirmPreflightBtn');
      if (_confirmPfBtn) {
        _confirmPfBtn.addEventListener('click', () => { AudioFX.unlock(); launchIntoCatapult1(); });
      }

      function startGame() {
        AudioFX.unlock();
        if (typeof releaseGunPadTouch === 'function') releaseGunPadTouch();
        if (mobileGunPadEnabled && isMobileTouchViewport() && !gpFrame.connected) {
          manualAim.setManualEnabled(true, 'touchpad');
        } else {
          manualAim.resetToAuto();
        }
        canvas.classList.remove('manual-aim-cursor');
        const _hasMidSave = !!(profile.missionSave && profile.missionSave.mapId === getCurrentMap().id);
        const showPreflight = !_hasMidSave && !profile.skipPreflightCheck;
        state = createInitialState(showPreflight ? 'preflight' : 'catshot');
        altCam = createAltitudeCameraState(0, { onDeck: true, isMobile: isMobileTouchViewport() });
        softBoundary = createArcadeBoundaryState();
        engageCue = createArcadeEngageCueState();
        weakspotGlint = createWeakspotGlintState();
        syncDynamicCameraTransform();
        if (typeof getStoryProgress === 'function' && getStoryProgress().campaignCleared && !(state.storyMode && state.storyMode.active)) { state.player.weapons.wingman = (state.player.weapons.wingman || 0) + 1; }
        if (showPreflight) {
          const pfOv = document.getElementById('preflightOverlay');
          const pfBar = document.getElementById('preflightFuelBar');
          const pfPct = document.getElementById('preflightFuelPct');
          if (pfOv) { pfOv.classList.remove('hidden'); pfOv.classList.add('flex'); }
          let pct = 0;
          if (pfBar) pfBar.style.width = '0%';
          if (pfPct) pfPct.textContent = '0%';
          if (_preflightAnimTimer) clearInterval(_preflightAnimTimer);
          _preflightAnimTimer = setInterval(() => {
            pct = Math.min(100, pct + 4);
            if (pfBar) pfBar.style.width = pct + '%';
            if (pfPct) pfPct.textContent = pct < 100 ? `${pct}% PUMPING...` : '100% FULL JP-5 ✓';
            if (pct >= 100) { clearInterval(_preflightAnimTimer); _preflightAnimTimer = null; AudioFX.armed(); }
          }, 45);
        }
        titleOverlay.classList.add('hidden');
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        upgradeOverlay.classList.add('hidden'); upgradeOverlay.classList.remove('flex');
        pauseOverlay.classList.add('hidden'); pauseOverlay.classList.remove('flex');
        gameOverOverlay.classList.add('hidden'); gameOverOverlay.classList.remove('flex');

        bossHudBar.classList.add('hidden');
        hudLayer.classList.remove('hidden'); hudLayer.classList.add('flex');
        syncUnlockHud();
        syncControlSchemeUI(true);
        syncGunControlHudPill(true);
        if (typeof syncMobileGunPadUI === 'function') syncMobileGunPadUI();
        const abLabelEl = document.getElementById('abLabelText');
        if (abLabelEl) abLabelEl.innerHTML = `${UI_ICONS.burnerSm}<span>${getSelectedAircraftCfg().hasAfterburner ? 'BURNER' : 'OVERDRIVE'}</span>`;
        updateWeaponsHud();
        if (typeof updateRelicsHudStrip === 'function') updateRelicsHudStrip();
        updateHud(0, getThreatInfo(0));
        const cm = getCurrentMap();
        if (state.resumedCheckpoint) {
          const clearedTot = [1,2,3,4].reduce((a,z)=>a+(state.surfaceBossDefeatedStages[z]?1:0)+(state.bossDefeatedStages[z]?1:0),0);
          showBanner(`★ MISSION CHECKPOINT RESUMED (${clearedTot}/8 BOSSES) — SPOOL UP & LAUNCH! ★`, 'border-emerald-400 text-emerald-200');
        } else if (state.isNightOps) {
          showBanner('★ RARE BONUS: MIDNIGHT CARRIER OPS! (+35% SCORE • CALL THE BALL FOR BONUS NIGHT TRAP!) ★', 'border-cyan-300 text-cyan-200');
        } else {
          showBanner(cm.baseType === 'airbase' ? `${cm.baseCall} RUNWAY — SPOOL TURBINES & TAP IN GOLD ZONE!` : 'CATAPULT 1 ARMED — SPOOL UP & TAP IN GOLD ZONE TO SALUTE!', 'border-amber-400 text-amber-300');
        }
      }

      function togglePause() {
        if (!state) return;
        manualAim.clearTriggers();
        if (typeof releaseGunPadTouch === 'function') releaseGunPadTouch();
        if (state.mode === 'playing') {
          state.mode = 'paused';
          canvas.classList.remove('manual-aim-cursor');
          AudioFX.pauseMusic(true);
          pauseOverlay.classList.remove('hidden'); pauseOverlay.classList.add('flex');
          syncControlSchemeUI(true);
          syncGunControlHudPill(true);
          if (typeof syncMobileGunPadUI === 'function') syncMobileGunPadUI();
        } else if (state.mode === 'paused') {
          state.mode = 'playing';
          AudioFX.pauseMusic(false);
          pauseOverlay.classList.add('hidden'); pauseOverlay.classList.remove('flex');
          menuNavigator.clearFocus();
          lastTime = null;
          simAccum = 0;
          syncGunControlHudPill(true);
          if (typeof syncMobileGunPadUI === 'function') syncMobileGunPadUI();
        }
      }

      function toggleManualGuns(preferredSource = null) {
        if (isMobileTouchViewport() && !gpFrame.connected) return false;
        const src = preferredSource || (activeScheme === 'kbm' ? 'mouse' : 'gamepad');
        const defX = W * 0.5;
        const defY = H * 0.34;
        const nowActive = manualAim.toggleManual(defX, defY, src);
        AudioFX.click();
        emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
        syncGunControlHudPill(true);
        return nowActive;
      }

      function emitManualModeSwitchBanner(switchedTo) {
        if (!switchedTo || !state || state.mode !== 'playing') return;
        syncGunControlHudPill(false);
        const g = getActiveGlyphs();
        const aim = manualAim.getState();
        if (switchedTo === 'manual') {
          if (aim.source === 'touchpad') {
            showBanner('◎ MANUAL GUNS: RIGHT D-PAD ACTIVE • DIRECTIONAL FIRE', 'border-cyan-300 text-cyan-200');
          } else if (aim.source === 'gamepad') {
            if (aim.aimStyle === 'pipper') {
              showBanner(`◎ CRACKED DRONE OPERATOR • CONTROLLER PIPPER • ${g.toggleKeycap} FOR AUTO`, 'border-amber-300 text-amber-200');
            } else {
              showBanner(`◎ CHUD POINTS WAY • DIRECTIONAL GUNS • ${g.toggleKeycap} FOR AUTO`, 'border-cyan-300 text-cyan-200');
            }
          } else {
            showBanner(`◎ MANUAL GUNS ACTIVE • RANGE LIMIT OFF (FULL SCREEN) • ${g.toggleKeycap} FOR AUTO`, 'border-amber-300 text-amber-200');
          }
        } else if (switchedTo === 'auto') {
          showBanner('AUTO GUNS RESTORED • STANDARD RANGE RING ACTIVE', 'border-emerald-400/80 text-emerald-200');
        }
      }

      function processGamepadFrame(frameDt) {
        gpFrame = gamepadManager.poll(frameDt);
        if (gpFrame.connected && gpFrame.anyActivity) {
          lastInputDevice = 'gamepad';
        }
        const resolved = resolveActiveScheme({
          preferredScheme: controlSettings.preferredScheme,
          lastInputDevice,
          gamepadConnected: gpFrame.connected,
          gamepadBrand: gpFrame.brand
        });
        if (
          resolved !== activeScheme ||
          gpFrame.connected !== _lastGpConnected ||
          gpFrame.brand !== _lastGpBrand
        ) {
          activeScheme = resolved;
          _lastGpConnected = gpFrame.connected;
          _lastGpBrand = gpFrame.brand;
          manualAim.setAltHintLabel(getActiveGlyphs().altKeycap);
          syncControlSchemeUI(false);
          syncGunControlHudPill(true);
        }

        if (!gpFrame.connected) {
          if (manualAim.getState().firing) {
            manualAim.clearTriggers();
          }
          return;
        }

        if (gpFrame.pressed.mute && state) {
          AudioFX.unlock();
          AudioFX.setMuted(!AudioFX.isMuted());
          setMuteIcon(AudioFX.isMuted());
        }

        // Konami code via D-Pad + B + A when not flying
        if (gpFrame.pressed.konamiToken && (!state || (state.mode !== 'playing' && state.mode !== 'catshot'))) {
          if (feedKonamiToken(gpFrame.pressed.konamiToken)) return;
        }

        // Handle non-playing modes & blocking overlays first
        const mode = state ? state.mode : 'title';
        if (mode === 'paused' && gpFrame.pressed.pause) {
          togglePause();
          return;
        }
        if (mode === 'catshot') {
          if (gpFrame.pressed.confirm || gpFrame.held.fire) {
            AudioFX.unlock();
            triggerCatapultShot();
          }
          return;
        }
        if (mode === 'story_cutscene') {
          if (gpFrame.pressed.confirm || gpFrame.pressed.back) {
            AudioFX.unlock();
            AudioFX.click();
            finishActiveStoryCutscene();
          }
          return;
        }
        if (mode === 'minigame_oclub') {
          if (gpFrame.pressed.pause) {
            AudioFX.click();
            openStoryHub();
            AudioFX.playTrack('menu', false);
            return;
          }
          if (gpFrame.pressed.lane0) triggerOClubLane(0);
          if (gpFrame.pressed.lane1) triggerOClubLane(1);
          if (gpFrame.pressed.lane2) triggerOClubLane(2);
          if (gpFrame.pressed.lane3) triggerOClubLane(3);
          return;
        }
        if (mode === 'minigame_ninja' || mode === 'minigame_volleyball') {
          if (gpFrame.pressed.pause) {
            AudioFX.click();
            openStoryHub();
            AudioFX.playTrack('menu', false);
          }
          return;
        }

        if (mode !== 'playing') {
          menuNavigator.update(gpFrame, mode);
          return;
        }

        // Active combat mode on Gamepad / Steam Deck
        menuNavigator.clearFocus();
        if (gpFrame.pressed.pause) {
          togglePause();
          return;
        }
        if (gpFrame.pressed.swapPlane) {
          AudioFX.unlock();
          swapPlane();
        }
        if (gpFrame.pressed.superMode) {
          AudioFX.unlock();
          igniteSuperState();
        }
        if (gpFrame.pressed.skyhook) {
          AudioFX.unlock();
          callSkyhook();
        }
        if (gpFrame.pressed.toggleManualAim) {
          AudioFX.unlock();
          toggleManualGuns('gamepad');
        }

        if (state && state.player) {
          const pSX = W * 0.5 + (state.player.x - state.camX);
          const pSY = H * 0.5 + (state.player.y - state.camY);
          manualAim.onGamepadAim(gpFrame.aimX, gpFrame.aimY, gpFrame.aimMag, gpFrame.held.fire, pSX, pSY, W, H, frameDt);
          emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
        }
      }

      // Fixed 60 Hz simulation accumulator: keeps real-time speed on slow machines & uniform physics on 144 Hz monitors!
      function loop(now) {
        if (lastTime === null) lastTime = now;
        const frameDt = Math.min(MAX_FRAME_DT, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        noteFrameTime(frameDt);
        try {
          processGamepadFrame(frameDt);
        } catch (gpErr) {
          console.warn('[Coronado Cowboys Gamepad Error]', gpErr);
        }
        simAccum += frameDt;
        let steps = 0;
        try {
          while (simAccum >= SIM_DT && steps < MAX_SIM_STEPS) {
            let stepDt = SIM_DT;
            if (state && state.bossSlowMoTimer > 0) {
              state.bossSlowMoTimer = Math.max(0, state.bossSlowMoTimer - SIM_DT);
              stepDt = SIM_DT * 0.22;
            }
            if (state && (Math.abs(state.camKickX || 0) > 0.05 || Math.abs(state.camKickY || 0) > 0.05)) {
              const decay = Math.pow(0.06, SIM_DT);
              state.camKickX *= decay;
              state.camKickY *= decay;
            } else if (state) {
              state.camKickX = 0;
              state.camKickY = 0;
            }
            update(stepDt);
            simAccum -= SIM_DT;
            steps++;
          }
          if (steps >= MAX_SIM_STEPS) simAccum = 0;
        } catch (err) {
          console.error('[Coronado Cowboys Frame Error]', err);
          simAccum = 0;
        }
        render(frameDt);
        animFrameId = requestAnimationFrame(loop);
      }

      function isTypingTarget(el) {
        if (!el) return false;
        const tag = el.tagName;
        return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
      }

      window.addEventListener('focusin', (e) => {
        if (isTypingTarget(e.target)) {
          for (const k in keys) keys[k] = false;
        }
      });

      window.addEventListener('keydown', (e) => {
        if (isTypingTarget(e.target)) return;
        AudioFX.unlock();
        if (lastInputDevice !== 'kbm') {
          lastInputDevice = 'kbm';
          const nextSch = resolveActiveScheme({
            preferredScheme: controlSettings.preferredScheme,
            lastInputDevice,
            gamepadConnected: gpFrame.connected,
            gamepadBrand: gpFrame.brand
          });
          if (nextSch !== activeScheme) {
            activeScheme = nextSch;
            manualAim.setAltHintLabel(getActiveGlyphs().altKeycap);
            syncControlSchemeUI(false);
            syncGunControlHudPill(true);
          }
        }
        keys[e.code] = true;
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
        if (e.code === 'Escape') {
          const settingsOv = document.getElementById('settingsOverlay');
          const resetOv = document.getElementById('resetConfirmOverlay');
          if (resetOv && !resetOv.classList.contains('hidden')) {
            closeResetConfirm();
            return;
          }
          if (settingsOv && !settingsOv.classList.contains('hidden')) {
            if (typeof settingsView !== 'undefined' && settingsView) settingsView.close();
            return;
          }
        }
        if (!state) return;
        if (e.code === 'KeyM') {
          AudioFX.setMuted(!AudioFX.isMuted());
          setMuteIcon(AudioFX.isMuted());
          if (typeof settingsView !== 'undefined' && settingsView) settingsView.refresh();
        }
        if (e.code === 'KeyP' || e.code === 'Escape') { if (state.mode === 'playing' || state.mode === 'paused') togglePause(); }
        if (state.mode === 'radiocomm') {
          if (!e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape' || e.code === 'KeyE')) {
            e.preventDefault();
            dismissRadioComm();
          }
          return;
        }
        if (state.mode === 'preflight') {
          if (!e.repeat && (e.code === 'Space' || e.code === 'Enter')) {
            e.preventDefault();
            launchIntoCatapult1();
          }
          return;
        }
        if (state.mode === 'story_cutscene') {
          if (!e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape')) {
            e.preventDefault();
            AudioFX.click();
            finishActiveStoryCutscene();
          }
          return;
        }
        if (state.mode === 'minigame_ninja' || state.mode === 'minigame_volleyball' || state.mode === 'minigame_oclub') {
          if (!e.repeat && e.code === 'Escape') {
            e.preventDefault();
            AudioFX.click();
            openStoryHub();
            AudioFX.playTrack('menu', false);
          }
          return;
        }
        if (state.mode === 'catshot') {
          if (!e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyW' || e.code === 'ArrowUp')) {
            triggerCatapultShot();
          }
          return;
        }
        if (state.mode === 'upgrade') {
          if (!e.repeat && e.code === 'KeyR') {
            e.preventDefault();
            triggerUpgradeReroll();
          } else if (!e.repeat && (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3')) {
            const idx = e.code === 'Digit1' ? 0 : (e.code === 'Digit2' ? 1 : 2);
            if (state.activeUpgradeHand && state.activeUpgradeHand[idx]) {
              e.preventDefault();
              applyUpgrade(idx);
            }
          }
          return;
        }
        if (state.mode === 'relic_choice' && state.activeRelicChoiceId) {
          if (!e.repeat && (e.code === 'Digit1' || e.code === 'Digit2' || e.code === 'Digit3')) {
            const idx = e.code === 'Digit1' ? 0 : (e.code === 'Digit2' ? 1 : 2);
            const rel = BOSS_RELICS[state.activeRelicChoiceId];
            if (rel && rel.options && rel.options[idx]) {
              e.preventDefault();
              applyRelicChoice(rel.id, rel.options[idx].key);
            }
          }
          return;
        }
        if (state.mode !== 'playing') return;

        if (e.repeat) return;
        if (e.code === 'KeyE') {
          swapPlane();
        } else if (e.code === 'KeyR') {
          callSkyhook();
        } else if (e.code === 'Space' || e.code === 'KeyF') {
          igniteSuperState();
        } else if (e.code === 'KeyQ' || e.code === 'Tab') {
          toggleManualGuns('mouse');
        }
      });
      window.addEventListener('keyup', (e) => {
        if (isTypingTarget(e.target)) return;
        keys[e.code] = false;
      });
      window.addEventListener('blur', () => {
        for (const k in keys) keys[k] = false;
        manualAim.clearTriggers();
        if (typeof releaseGunPadTouch === 'function') releaseGunPadTouch();
        canvas.classList.remove('manual-aim-cursor');
      });

      function releaseStickPointer(e) {
        if (e && e.pointerType !== 'touch') {
          manualAim.onMouseButton(0, false);
        }
        if (pointer.active && (e.pointerId === undefined || pointer.id === null || e.pointerId === pointer.id)) {
          if (pointer.id !== null) {
            try { if (canvas.hasPointerCapture && canvas.hasPointerCapture(pointer.id)) canvas.releasePointerCapture(pointer.id); } catch (_) {}
          }
          pointer.active = false;
          pointer.id = null;
        }
        holdAfterburnerBtn = false;
      }

      canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); AudioFX.unlock(); swapPlane(); });
      canvas.addEventListener('pointerdown', (e) => {
        if (e.button === 2) return;
        AudioFX.unlock();
        if (state && state.mode === 'catshot') { triggerCatapultShot(); return; }
        if (!state || state.mode !== 'playing') return;

        // Touch pointers: direct Weakspot Glint tap-crit (multi-touch safe!) + 64px jet-tap swap + left virtual flight stick
        if (e.pointerType === 'touch') {
          const p = state.player;
          const tapWorldX = state.camX + (e.clientX - viewW * 0.5) / camZoom;
          const tapWorldY = state.camY + (e.clientY - viewH * 0.5) / camZoom;
          const angelsVis = computeAngelsLayerVisibility(altCam.camAlt, p.superActive);
          if (evaluateWeakspotGlintTouchTap(weakspotGlint, { tapWorldX, tapWorldY, camZoom, angelsVis })) {
            const tgt = weakspotGlint.active && weakspotGlint.active.target;
            const tapBaseDmg = Math.max(220, (16 + ((p.weapons && p.weapons.vulcan) || 1) * 4) * 14);
            const glintPop = triggerWeakspotGlintPop(weakspotGlint, state.enemies, {
              baseCritDmg: tapBaseDmg,
              camX: state.camX,
              viewW: viewW / camZoom
            });
            if (glintPop && tgt) {
              const muzX = p.x + Math.cos(p.heading) * 22;
              const muzY = p.y + Math.sin(p.heading) * 22;
              let hitX = glintPop.originX;
              let hitY = glintPop.originY;
              if (tgt.isMultiPartBear && tgt.bearSys && !tgt.bearSys.enraged) {
                const tur = findClosestLivingBearTurret(tgt, tapWorldX, tapWorldY, Infinity);
                if (tur) { hitX = tur.wx; hitY = tur.wy; applyDamageToBearAt(tgt, glintPop.originDmg, hitX, hitY, 24, 'gun', tur); }
                else applyDamageToBearAt(tgt, glintPop.originDmg, hitX, hitY, 16, 'gun', null);
              } else if (tgt.isMultiPartSokol && tgt.sokolSys && !tgt.sokolSys.enraged) {
                const tur = findNearestAliveSokolTurret(tgt, tapWorldX, tapWorldY, Infinity);
                if (tur) { hitX = tur.wx; hitY = tur.wy; applyDamageToSokolAt(tgt, glintPop.originDmg, hitX, hitY, 24, 'gun', tur); }
                else applyDamageToSokolAt(tgt, glintPop.originDmg, hitX, hitY, 16, 'gun', null);
              } else if (tgt.isMultiPartVlastitel && tgt.vlastitelSys && !tgt.vlastitelSys.enraged) {
                const sub = findNearestAliveVlastitelSubsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToVlastitelAt(tgt, glintPop.originDmg, hitX, hitY, 28, 'gun', sub); }
                else applyDamageToVlastitelAt(tgt, glintPop.originDmg, hitX, hitY, 18, 'gun', null);
              } else if (tgt.isMultiPartZubr && tgt.zubrSys && !tgt.zubrSys.enraged) {
                const sub = findNearestAliveZubrSubsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToZubrAt(tgt, glintPop.originDmg, hitX, hitY, 28, 'gun', sub); }
                else applyDamageToZubrAt(tgt, glintPop.originDmg, hitX, hitY, 18, 'gun', null);
              } else if (tgt.isMultiPartEkranoplan && tgt.ekSys && !tgt.ekSys.enraged) {
                const sub = findNearestAliveEkranoplanSubsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToEkranoplanAt(tgt, glintPop.originDmg, hitX, hitY, 30, 'gun', sub); }
                else applyDamageToEkranoplanAt(tgt, glintPop.originDmg, hitX, hitY, 20, 'gun', null);
              } else {
                damageEnemy(tgt, glintPop.originDmg);
              }
              pushTracer({ x1: muzX, y1: muzY, x2: hitX, y2: hitY, plane: glintPop.plane, color: '#fef08a', width: 3.4, glow: 0.85, life: 0.14, maxLife: 0.14, vfxStyle: 'vulcan_crit' });
              AudioFX.glintDetonate(0, glintPop.pan);
              state.screenShake = Math.max(state.screenShake, 11);
              spawnRing(hitX, hitY, '#fef08a', 10, 125, glintPop.plane);
              addFloatingText(hitX, hitY - 26, '★ GLINT CRIT! ★', '#fef08a', 13);
              for (let gp = 0; gp < 14; gp++) {
                const ga = (Math.PI * 2 * gp) / 14 + Math.random() * 0.25;
                const gs = 140 + Math.random() * 210;
                pushParticle({
                  x: hitX, y: hitY, plane: glintPop.plane,
                  vx: Math.cos(ga) * gs, vy: Math.sin(ga) * gs,
                  life: 0.34, maxLife: 0.34, size: 4.2,
                  color: gp % 2 === 0 ? '#fef08a' : '#38bdf8'
                });
              }
              if (hasPixi()) {
                pixiVfx.spawnBurst({ kind: 'flash', x: hitX, y: hitY, plane: glintPop.plane, color: '#fef08a', radius: 95, life: 0.30 });
              }
            }
            // Return cleanly without disturbing left-thumb virtual flight stick!
            return;
          }

          if (!mobileGunPadEnabled) {
            manualAim.resetToAuto();
          }
          canvas.classList.remove('manual-aim-cursor');
          if (Math.hypot(tapWorldX - p.x, tapWorldY - p.y) < 64 / camZoom) {
            swapPlane();
            return;
          }
          pointer.active = true;
          pointer.id = e.pointerId;
          pointer.startX = e.clientX; pointer.startY = e.clientY;
          pointer.x = e.clientX; pointer.y = e.clientY;
          try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
          return;
        }

        // Desktop Mouse / Pen (or Steam Deck Trackpad): Manual Full-Screen Gun Aiming & Fire
        if (e.button === 0 && (!isMobileTouchViewport() || gpFrame.connected)) {
          lastInputDevice = 'kbm';
          manualAim.onMouseMove(e.clientX / camZoom, e.clientY / camZoom, W, H);
          manualAim.onMouseButton(0, true);
          emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
          syncGunControlHudPill(true);
        }
      });
      canvas.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') {
          if (pointer.active && (pointer.id === null || e.pointerId === pointer.id)) {
            pointer.x = e.clientX; pointer.y = e.clientY;
          }
        }
      });
      window.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        menuNavigator.clearFocus();
        _mouseOverCanvas = (e.target === canvas);
        if (state && state.mode === 'playing' && (!isMobileTouchViewport() || gpFrame.connected)) {
          if (lastInputDevice !== 'kbm') {
            lastInputDevice = 'kbm';
            const nextSch = resolveActiveScheme({
              preferredScheme: controlSettings.preferredScheme,
              lastInputDevice,
              gamepadConnected: gpFrame.connected,
              gamepadBrand: gpFrame.brand
            });
            if (nextSch !== activeScheme) {
              activeScheme = nextSch;
              manualAim.setAltHintLabel(getActiveGlyphs().altKeycap);
              syncControlSchemeUI(false);
            }
          }
          if (_mouseOverCanvas) {
            manualAim.onMouseMove(e.clientX / camZoom, e.clientY / camZoom, W, H);
            emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
          }
        }
      });
      canvas.addEventListener('pointerup', releaseStickPointer);
      canvas.addEventListener('pointercancel', releaseStickPointer);
      let mobileAutopilotMode = 0; // 0 = OFF, 1 = EVADE (away from closest enemy), 2 = SMART (tactical orbit/dodge/loot/RTB)
      const autopilotBtn = document.getElementById('autopilotBtn');
      const autopilotModeText = document.getElementById('autopilotModeText');
      function updateAutopilotBtnUI() {
        if (!autopilotBtn || !autopilotModeText) return;
        const labels = ['OFF', 'EVADE', 'SMART'];
        autopilotModeText.textContent = labels[mobileAutopilotMode] || 'OFF';
        autopilotBtn.className = 'sm:hidden relative overflow-hidden rounded-lg px-1.5 py-1 border bg-slate-950/85 min-w-[56px] transition cursor-pointer text-left ' + (
          mobileAutopilotMode === 2 ? 'border-emerald-400/80 shadow-md shadow-emerald-500/20'
          : (mobileAutopilotMode === 1 ? 'border-sky-400/80 shadow-md shadow-sky-500/20' : 'border-slate-500/60')
        );
        autopilotModeText.className = 'font-arcade text-[7px] font-bold leading-tight ' + (
          mobileAutopilotMode === 2 ? 'text-emerald-300' : (mobileAutopilotMode === 1 ? 'text-sky-300' : 'text-slate-400')
        );
      }
      if (autopilotBtn) {
        autopilotBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
        autopilotBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          AudioFX.click();
          mobileAutopilotMode = (mobileAutopilotMode + 1) % 3;
          updateAutopilotBtnUI();
          const msgs = ['AUTOPILOT: OFF (MANUAL STICK)', 'AUTOPILOT: EVADE (FLY AWAY FROM THREATS)', 'AUTOPILOT: SMART TACTICAL NAV'];
          showBanner(msgs[mobileAutopilotMode], mobileAutopilotMode === 2 ? 'border-emerald-400 text-emerald-200' : (mobileAutopilotMode === 1 ? 'border-sky-400 text-sky-200' : 'border-slate-500 text-slate-200'));
        });
      }

      function updateDpadArrowHighlights(ux, uy, active) {
        const setArrow = (el, lit) => {
          if (!el) return;
          el.setAttribute('fill', lit ? '#fde047' : 'rgba(125,211,252,0.55)');
        };
        if (!active) {
          setArrow(dpadArrowN, false);
          setArrow(dpadArrowS, false);
          setArrow(dpadArrowW, false);
          setArrow(dpadArrowE, false);
          return;
        }
        setArrow(dpadArrowN, uy < -0.35);
        setArrow(dpadArrowS, uy > 0.35);
        setArrow(dpadArrowW, ux < -0.35);
        setArrow(dpadArrowE, ux > 0.35);
      }

      function releaseGunPadTouch() {
        if (gunPadTouch.id !== null && mobileGunDpad) {
          try {
            if (mobileGunDpad.hasPointerCapture && mobileGunDpad.hasPointerCapture(gunPadTouch.id)) {
              mobileGunDpad.releasePointerCapture(gunPadTouch.id);
            }
          } catch (_) {}
        }
        gunPadTouch.active = false;
        gunPadTouch.id = null;
        gunPadTouch.mag = 0;
        if (mobileGunDpadKnob) mobileGunDpadKnob.style.transform = 'translate3d(0px, 0px, 0px)';
        updateDpadArrowHighlights(0, 0, false);
        if (typeof manualAim !== 'undefined' && manualAim) {
          manualAim.onTouchAim(0, 0, 0, false, W * 0.5, H * 0.5, W, H, 1 / 60);
        }
      }

      function syncMobileGunPadUI() {
        const isPureTouch = isMobileTouchViewport() && !gpFrame.connected;
        if (mobileGunPadToggleBtn) {
          setHudHidden(mobileGunPadToggleBtn, !isPureTouch);
          if (isPureTouch) {
            setHudText(mobileGunPadModeText, mobileGunPadEnabled ? 'D-PAD' : 'AUTO');
            setHudClass(mobileGunPadToggleBtn, 'relative overflow-hidden rounded-lg px-1.5 py-1 sm:px-2 sm:py-1.5 border bg-slate-950/85 min-w-[60px] transition cursor-pointer text-left select-none ' + (
              mobileGunPadEnabled
                ? 'border-cyan-400/85 shadow-md shadow-cyan-500/25'
                : 'border-slate-500/65'
            ));
            setHudClass(mobileGunPadModeText, 'font-arcade text-[7px] sm:text-[7.5px] font-bold leading-tight ' + (
              mobileGunPadEnabled ? 'text-cyan-300' : 'text-slate-400'
            ));
            if (mobileGunPadIcon) setHudColor(mobileGunPadIcon, mobileGunPadEnabled ? '#67e8f9' : '#cbd5e1');
          }
        }
        const showPad = Boolean(isPureTouch && mobileGunPadEnabled && state && state.mode === 'playing');
        if (mobileGunDpad) {
          setHudHidden(mobileGunDpad, !showPad);
          if (showPad && typeof manualAim !== 'undefined' && manualAim) {
            const aim = manualAim.getState();
            const isLocked = Boolean(aim.active && aim.lockedTarget);
            if (mobileGunDpadTag) {
              setHudText(mobileGunDpadTag, isLocked ? '★ LOCKED' : (gunPadTouch.active ? 'FIRING' : 'GUN D-PAD'));
              setHudClass(mobileGunDpadTag, 'px-2 py-0.5 rounded-full bg-slate-950/88 border font-arcade text-[7px] font-black tracking-widest shadow ' + (
                isLocked ? 'border-amber-300/85 text-amber-200' : 'border-cyan-400/55 text-cyan-200'
              ));
            }
          }
        }
        if (!showPad && gunPadTouch.active) {
          releaseGunPadTouch();
        }
      }

      function applyGunDpadPointer(clientX, clientY) {
        if (!mobileGunDpadRing || !state || state.mode !== 'playing' || !state.player) return;
        const rect = mobileGunDpadRing.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        const dx = clientX - cx;
        const dy = clientY - cy;
        const dist = Math.hypot(dx, dy);
        const maxR = Math.max(26, rect.width * 0.31);
        const clamped = Math.min(maxR, dist);
        const ux = dist > 3 ? dx / dist : gunPadTouch.ux;
        const uy = dist > 3 ? dy / dist : gunPadTouch.uy;
        const mag = Math.max(0.25, Math.min(1, dist / maxR));
        gunPadTouch.ux = ux;
        gunPadTouch.uy = uy;
        gunPadTouch.mag = mag;
        if (mobileGunDpadKnob) {
          const kx = ux * clamped;
          const ky = uy * clamped;
          mobileGunDpadKnob.style.transform = `translate3d(${kx.toFixed(1)}px, ${ky.toFixed(1)}px, 0px)`;
        }
        updateDpadArrowHighlights(ux, uy, true);
        const pSX = W * 0.5 + (state.player.x - state.camX);
        const pSY = H * 0.5 + (state.player.y - state.camY);
        manualAim.onTouchAim(ux, uy, mag, true, pSX, pSY, W, H, 1 / 60);
        emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
      }

      if (mobileGunPadToggleBtn) {
        mobileGunPadToggleBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
        mobileGunPadToggleBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          AudioFX.click();
          mobileGunPadEnabled = !mobileGunPadEnabled;
          if (mobileGunPadEnabled) {
            manualAim.setManualEnabled(true, 'touchpad');
            emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
          } else {
            releaseGunPadTouch();
            manualAim.setManualEnabled(false);
            emitManualModeSwitchBanner(manualAim.consumeModeSwitch());
          }
          syncMobileGunPadUI();
          syncGunControlHudPill(true);
        });
      }

      if (mobileGunDpad) {
        mobileGunDpad.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          AudioFX.unlock();
          if (!state || state.mode !== 'playing' || !mobileGunPadEnabled) return;
          gunPadTouch.active = true;
          gunPadTouch.id = e.pointerId;
          try { mobileGunDpad.setPointerCapture(e.pointerId); } catch (_) {}
          applyGunDpadPointer(e.clientX, e.clientY);
          syncMobileGunPadUI();
        });
        mobileGunDpad.addEventListener('pointermove', (e) => {
          if (!gunPadTouch.active || (gunPadTouch.id !== null && e.pointerId !== gunPadTouch.id)) return;
          e.preventDefault();
          e.stopPropagation();
          applyGunDpadPointer(e.clientX, e.clientY);
        });
        const onGunPadUp = (e) => {
          if (gunPadTouch.id !== null && e.pointerId !== gunPadTouch.id) return;
          e.stopPropagation();
          releaseGunPadTouch();
          syncMobileGunPadUI();
        };
        mobileGunDpad.addEventListener('pointerup', onGunPadUp);
        mobileGunDpad.addEventListener('pointercancel', onGunPadUp);
      }

      if (altSwapBtn) {
        altSwapBtn.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          e.stopPropagation();
          AudioFX.unlock();
          swapPlane();
        });
        altSwapBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (e.detail === 0) {
            AudioFX.unlock();
            swapPlane();
          }
        });
      }
      if (afterburnerBtn) {
        afterburnerBtn.addEventListener('pointerdown', (e) => { e.stopPropagation(); AudioFX.unlock(); holdAfterburnerBtn = true; });
      }
      const _gunPillEl = document.getElementById('gunControlHudPill');
      if (_gunPillEl) {
        _gunPillEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
        _gunPillEl.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          toggleManualGuns(activeScheme === 'kbm' ? 'mouse' : 'gamepad');
        });
        _gunPillEl.addEventListener('keydown', (e) => {
          if (e.code === 'Enter' || e.code === 'Space') {
            e.preventDefault();
            e.stopPropagation();
            toggleManualGuns(activeScheme === 'kbm' ? 'mouse' : 'gamepad');
          }
        });
      }
      document.querySelectorAll('[data-control-scheme]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          AudioFX.click();
          setPreferredControlScheme(btn.dataset.controlScheme);
        });
      });
      const _pauseManualBtn = document.getElementById('pauseManualAimToggleBtn');
      if (_pauseManualBtn) {
        _pauseManualBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          toggleManualGuns(activeScheme === 'kbm' ? 'mouse' : 'gamepad');
        });
      }
      window.addEventListener('pointerup', releaseStickPointer);
      window.addEventListener('pointercancel', releaseStickPointer);

      document.getElementById('startBtn').addEventListener('click', startGame);
      document.getElementById('restartBtn').addEventListener('click', () => {
        if (state && state.storyMode && state.storyMode.active) startStoryMissionById(state.storyMode.missionId);
        else startGame();
      });
      document.getElementById('restartFromPauseBtn').addEventListener('click', startGame);
      document.getElementById('launchFromHangarBtn').addEventListener('click', () => {
        if (state && state.midMissionDocked) resumeFromFlightDeck();
        else startGame();
      });
      const _pitResumeBtn = document.getElementById('pitstopResumeBtn');
      if (_pitResumeBtn) _pitResumeBtn.addEventListener('click', () => { AudioFX.unlock(); resumeFromFlightDeck(); });
      const _pitHangarBtn = document.getElementById('pitstopGoHangarBtn');
      if (_pitHangarBtn) _pitHangarBtn.addEventListener('click', () => {
        AudioFX.unlock();
        const pfPit = document.getElementById('pitstopOverlay');
        if (pfPit) { pfPit.classList.add('hidden'); pfPit.classList.remove('flex'); }
        openHangar(state ? state._lastHaul : null);
      });
      document.getElementById('openHangarTitleBtn').addEventListener('click', () => { AudioFX.unlock(); AudioFX.playTrack('menu', false); openHangar(null); });
      document.getElementById('openHangarGoBtn').addEventListener('click', () => { AudioFX.unlock(); AudioFX.playTrack('menu', false); openHangar(null); });
      ['openReadyRoomTitleBtn', 'openReadyRoomHangarBtn', 'openReadyRoomGoBtn'].forEach(id => {
        const b = document.getElementById(id);
        if (b) b.addEventListener('click', () => { AudioFX.unlock(); AudioFX.playTrack('menu', false); openReadyRoom(); });
      });
      const _rrToHangar = document.getElementById('readyRoomToHangarBtn');
      if (_rrToHangar) _rrToHangar.addEventListener('click', () => {
        AudioFX.click();
        const ov = document.getElementById('readyRoomOverlay');
        if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
        openHangar(null);
      });
      const _rrLaunch = document.getElementById('readyRoomLaunchBtn');
      if (_rrLaunch) _rrLaunch.addEventListener('click', () => {
        const ov = document.getElementById('readyRoomOverlay');
        if (ov) { ov.classList.add('hidden'); ov.classList.remove('flex'); }
        startGame();
      });
      const _rrClose = document.getElementById('closeReadyRoomBtn');
      if (_rrClose) _rrClose.addEventListener('click', () => { AudioFX.click(); closeReadyRoomToTitle(); });
      const _lbBtns = ['openLeaderboardTitleBtn', 'openLeaderboardHangarBtn', 'openLeaderboardGoBtn'];
      _lbBtns.forEach(id => {
        const b = document.getElementById(id);
        if (b) b.addEventListener('click', () => { AudioFX.unlock(); openLeaderboard(); });
      });

      const _selStoryBtn = document.getElementById('selectStoryModeBtn');
      if (_selStoryBtn) _selStoryBtn.addEventListener('click', () => {
        if (!isStoryModeUnlockedForPlayer(profileStore)) return;
        AudioFX.unlock();
        AudioFX.click();
        openStoryHub();
      });
      const _selArcadeBtn = document.getElementById('selectArcadeModeBtn');
      if (_selArcadeBtn) _selArcadeBtn.addEventListener('click', () => { AudioFX.unlock(); AudioFX.click(); openArcadeTitle(); });

      let lastTowerBuzzMintSnapshot = null;
      const pitHub = createPitHubController({
        saveService,
        audio: AudioFX,
        onCloseToModes: () => openModeSelect(),
        onLaunchArenaPreview: (stakedCard) => {
          showBanner(`✦ STAKED CARD READY: ${(stakedCard && stakedCard.title) || 'F-14A'} (PHASE 2 1V1 ARENA NEXT!)`, 'border-rose-400 text-rose-200');
        }
      });

      function openPitHub(tab = 'binder') {
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (state) { state.mode = 'title'; state.storyMode = null; }
        pitHub.openPitHub(tab);
      }

      function openPitMintModal(customSnap = null) {
        const snap = customSnap || lastTowerBuzzMintSnapshot || {
          aircraftId: getSelectedAircraftCfg().id,
          aircraftName: getSelectedAircraftCfg().name,
          pilotId: getSelectedPilotCfg().id,
          pilotCallsign: getSelectedPilotCfg().callsign || 'MAVERICK',
          mapName: getCurrentMap().name,
          maxHp: (state && state.player && state.player.maxHp) || 165,
          level: (state && state.player && state.player.level) || 6,
          score: (state && state.score) || 12400,
          kills: (state && state.kills) || 148,
          weapons: (state && state.player && state.player.weapons) || { vulcan: 4, sidewinder: 2, sparrow: 1, flares: 2, sweep: 2 },
          cardMods: (state && state.player && state.player.cardMods) || { gunDmgBonus: 0.25, gunSplashR: 42 },
          capstones: (state && state.player && state.player.capstones) || { guns: 'devils_anvil', flight: null, defense: null, munitions: null }
        };
        pitHub.openMintModal(snap);
      }

      const _selPitBtn = document.getElementById('selectPitModeBtn');
      if (_selPitBtn) _selPitBtn.addEventListener('click', () => { AudioFX.unlock(); AudioFX.click(); openPitHub('binder'); });

      const _mintBuzzBtn = document.getElementById('mintBuzzCardBtn');
      if (_mintBuzzBtn) _mintBuzzBtn.addEventListener('click', () => { AudioFX.click(); openPitMintModal(lastTowerBuzzMintSnapshot); });
      const _arcSwBtn = document.getElementById('arcadeSwitchModeBtn');
      if (_arcSwBtn) _arcSwBtn.addEventListener('click', () => { AudioFX.unlock(); AudioFX.click(); openModeSelect(); });
      const _stBackBtn = document.getElementById('storyBackToModesBtn');
      if (_stBackBtn) _stBackBtn.addEventListener('click', () => { AudioFX.click(); openModeSelect(); });
      const _skCut = document.getElementById('skipCutsceneBtn');
      if (_skCut) _skCut.addEventListener('click', () => { AudioFX.click(); finishActiveStoryCutscene(); });
      const _mgExit = document.getElementById('minigameExitBtn');
      if (_mgExit) _mgExit.addEventListener('click', () => {
        AudioFX.click();
        openStoryHub();
        AudioFX.playTrack('menu', false);
      });
      const _stResHub = document.getElementById('storyResultHubBtn');
      if (_stResHub) _stResHub.addEventListener('click', () => { AudioFX.click(); openStoryHub(); });

      const _nLeft = document.getElementById('ninjaLeftBtn');
      const _nRight = document.getElementById('ninjaRightBtn');
      const _nBoost = document.getElementById('ninjaBoostBtn');
      let _nSteerPointerId = null;
      let _nBoostPointerId = null;
      if (_nLeft) {
        _nLeft.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          _nSteerPointerId = e.pointerId;
          try { _nLeft.setPointerCapture(e.pointerId); } catch (_) {}
          ninjaTouchSteer = -1;
        });
        const relL = (e) => { if (_nSteerPointerId === null || e.pointerId === _nSteerPointerId) { _nSteerPointerId = null; if (ninjaTouchSteer < 0) ninjaTouchSteer = 0; } };
        _nLeft.addEventListener('pointerup', relL);
        _nLeft.addEventListener('pointercancel', relL);
        _nLeft.addEventListener('lostpointercapture', relL);
      }
      if (_nRight) {
        _nRight.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          _nSteerPointerId = e.pointerId;
          try { _nRight.setPointerCapture(e.pointerId); } catch (_) {}
          ninjaTouchSteer = 1;
        });
        const relR = (e) => { if (_nSteerPointerId === null || e.pointerId === _nSteerPointerId) { _nSteerPointerId = null; if (ninjaTouchSteer > 0) ninjaTouchSteer = 0; } };
        _nRight.addEventListener('pointerup', relR);
        _nRight.addEventListener('pointercancel', relR);
        _nRight.addEventListener('lostpointercapture', relR);
      }
      if (_nBoost) {
        _nBoost.addEventListener('pointerdown', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          _nBoostPointerId = e.pointerId;
          try { _nBoost.setPointerCapture(e.pointerId); } catch (_) {}
          ninjaTouchBoost = true;
        });
        const relB = (e) => { if (_nBoostPointerId === null || e.pointerId === _nBoostPointerId) { _nBoostPointerId = null; ninjaTouchBoost = false; } };
        _nBoost.addEventListener('pointerup', relB);
        _nBoost.addEventListener('pointercancel', relB);
        _nBoost.addEventListener('lostpointercapture', relB);
      }

      const _closeLb = document.getElementById('closeLeaderboardBtn');
      if (_closeLb) _closeLb.addEventListener('click', closeLeaderboard);
      const _lbAll = document.getElementById('lbTabAllBtn');
      const _lbMine = document.getElementById('lbTabMineBtn');
      if (_lbAll) _lbAll.addEventListener('click', () => { lbActiveTab = 'all'; renderLeaderboardUI(); });
      if (_lbMine) _lbMine.addEventListener('click', () => { lbActiveTab = 'mine'; renderLeaderboardUI(); });



      // ============================================================
      // STORY MODE ENGINE (MAVERICK NARRATIVE CAMPAIGN + RETRO MINI-GAMES)
      // Completely decoupled from Arcade Mode — zero zones, scripted beats!
      // ============================================================
      function getStoryProgress() {
        if (!profileStore.storyProgress) {
          profileStore.storyProgress = {
            m1Cleared: false, m1Grade: null,
            mg1Best: null,
            m2Cleared: false, m2Grade: null,
            mg2Best: null,
            m3Cleared: false, m3Grade: null,
            mg3Best: null,
            m4Cleared: false, m4Grade: null,
            m5Cleared: false, m5Grade: null,
            m6Cleared: false, m6Grade: null,
            campaignCleared: false
          };
        }
        return profileStore.storyProgress;
      }

      function hideAllMajorOverlays() {
        ['modeSelectOverlay','storyHubOverlay','storyResultOverlay','pitHubOverlay','pitMintOverlay','pitArenaOverlay','pitPostMatchOverlay','titleOverlay','hangarOverlay','readyRoomOverlay','pilotSelectOverlay','aircraftSelectOverlay','gameOverOverlay','pitstopOverlay'].forEach(id => {
          const el = document.getElementById(id);
          if (el) { el.classList.add('hidden'); el.classList.remove('flex'); }
        });
        ['ninjaControlsHud', 'storyObjHud', 'skipCutsceneBtn', 'minigameExitBtn'].forEach(id => {
          const el = document.getElementById(id);
          if (el) el.classList.add('hidden');
        });
      }

      function syncPlaytestWallUI() {
        const demoOn = isDemoModeActive(profileStore);
        const storyOpen = isStoryModeUnlockedForPlayer(profileStore);

        const splashPill = document.getElementById('splashModePill');
        if (splashPill) {
          splashPill.textContent = demoOn ? 'DEMO MODE • LEVEL 1 PREVIEW' : '5 THEATERS + SECRET • PIXI WEBGL FX';
        }

        const subtitle = document.getElementById('modeSelectSubtitle');
        if (subtitle) {
          subtitle.textContent = demoOn ? 'DEMO MODE • MORE MODES COMING SOON' : 'SELECT YOUR DEPLOYMENT MODE';
        }

        const btn = document.getElementById('selectStoryModeBtn');
        const badge = document.getElementById('storyModeTopBadge');
        const subTag = document.getElementById('storyModeSubTag');
        const footer = document.getElementById('storyModeFooterRow');
        const ctaText = document.getElementById('storyModeCtaText');
        const ctaArrow = document.getElementById('storyModeCtaArrow');
        if (btn) {
          btn.disabled = !storyOpen;
          btn.setAttribute('aria-disabled', storyOpen ? 'false' : 'true');
          btn.className = storyOpen
            ? 'mfd-card group p-5 transition cursor-pointer flex flex-col justify-between gap-4 border-amber-500/60 hover:border-amber-300'
            : 'mfd-card p-5 transition flex flex-col justify-between gap-4 border-slate-700/60 opacity-40 grayscale cursor-not-allowed select-none';
        }
        if (badge) {
          badge.textContent = storyOpen ? '6 MISSIONS + 3 ARCADE' : 'COMING SOON';
          badge.className = storyOpen
            ? 'px-2.5 py-0.5 rounded bg-amber-400 text-slate-950 font-arcade text-[10px] font-black tracking-wider'
            : 'px-2.5 py-0.5 rounded bg-slate-700 text-slate-200 font-arcade text-[10px] font-black tracking-wider';
        }
        if (subTag) {
          subTag.textContent = storyOpen ? 'LTJG MAVERICK' : 'DEMO LOCKED';
          subTag.className = storyOpen
            ? 'font-arcade text-[10px] text-amber-300 font-bold'
            : 'font-arcade text-[10px] text-slate-400 font-bold';
        }
        if (footer) {
          footer.className = storyOpen
            ? 'pt-3 border-t border-amber-400/30 font-arcade text-[11px] font-black text-amber-300 tracking-wider flex items-center justify-between'
            : 'pt-3 border-t border-slate-700/50 font-arcade text-[11px] font-black text-slate-400 tracking-wider flex items-center justify-between';
        }
        if (ctaText) ctaText.textContent = storyOpen ? 'ENTER STORY BRIEFING' : 'COMING SOON';
        if (ctaArrow) ctaArrow.textContent = storyOpen ? '▶' : 'LOCKED';

        const arcBadge = document.getElementById('arcadeModeTopBadge');
        const arcSub = document.getElementById('arcadeModeSubTag');
        const arcTitle = document.getElementById('arcadeModeTitleText');
        const arcDesc = document.getElementById('arcadeModeDescText');
        const arcCta = document.getElementById('arcadeModeCtaText');
        if (arcBadge) arcBadge.textContent = demoOn ? 'DEMO MODE' : 'FULL RELEASE';
        if (arcSub) arcSub.textContent = demoOn ? 'LEVEL 1 • INDIAN OCEAN' : '5 THEATERS + SECRET';
        if (arcTitle) arcTitle.textContent = demoOn ? 'DEMO MODE' : 'ARCADE MODE';
        if (arcDesc) {
          arcDesc.textContent = demoOn
            ? 'Play Level 1 (Indian Ocean) as LTJG Maverick in the F-14A Tomcat. Buzz the tower to unlock the next aircraft down the line. Story Mode and Levels 2-6 coming soon.'
            : 'The full open-skies extraction survivor: 8 pilots, 12 aircraft (including 4 secret unlocks), Ready Room ribbons & medals, 48 bosses, and squadron leaderboards.';
        }
        if (arcCta) arcCta.textContent = demoOn ? 'ENTER DEMO FLIGHT DECK' : 'ENTER FLIGHT DECK';

        const fdBadge = document.getElementById('flightDeckModeBadge');
        const fdBadgeTxt = document.getElementById('flightDeckModeBadgeText');
        if (fdBadgeTxt) fdBadgeTxt.textContent = demoOn ? 'DEMO MODE • FLIGHT DECK' : 'ARCADE FLIGHT DECK';
        if (fdBadge) {
          fdBadge.className = demoOn
            ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/18 border border-amber-400/60 text-amber-200 text-[10px] font-arcade font-bold tracking-widest shrink-0'
            : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-sky-500/15 border border-sky-400/55 text-sky-300 text-[10px] font-arcade font-bold tracking-widest shrink-0';
        }
        const theaterSub = document.getElementById('theaterHeaderSub');
        if (theaterSub) {
          theaterSub.textContent = demoOn ? 'DEMO MODE • LEVELS 2-6 COMING SOON' : 'DEV ACCESS • ALL THEATERS';
        }
      }

      function openModeSelect() {
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (state) { state.mode = 'title'; state.storyMode = null; }
        syncPlaytestWallUI();
        if (typeof refreshDevConsoleBtn === 'function') refreshDevConsoleBtn();
        const ov = document.getElementById('modeSelectOverlay');
        if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
      }

      function openArcadeTitle() {
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (state) { state.mode = 'title'; state.storyMode = null; }
        titleOverlay.classList.remove('hidden'); titleOverlay.classList.add('flex');
        syncPlaytestWallUI();
        renderPilotSelector();
        renderAircraftBayUI();
        renderMapSelector();
        refreshRecordLine();
        if (typeof refreshDevConsoleBtn === 'function') refreshDevConsoleBtn();
      }

      function openStoryHub() {
        if (!isStoryModeUnlockedForPlayer(profileStore)) {
          openModeSelect();
          return;
        }
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (state) { state.mode = 'title'; state.storyMode = null; }
        renderStoryHubUI();
        const ov = document.getElementById('storyHubOverlay');
        if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
      }

      function launchStoryChapterById(id) {
        if (id === 'mg1') return startNinjaMiniGame();
        if (id === 'mg2') return startVolleyballMiniGame();
        if (id === 'mg3') return startOClubMiniGame();
        return startStoryMissionById(id);
      }

      function renderStoryHubUI() {
        const sp = getStoryProgress();
        const devOn = !!(profileStore && profileStore.devMode);
        const port = document.getElementById('storyMavPortrait');
        if (port) port.src = PORTRAIT_URLS.maverick;

        const summary = summarizeStoryCampaign(sp);
        const pill = document.getElementById('storyProgressPill');
        const medalsPill = document.getElementById('storyMedalsPill');
        const progressBar = document.getElementById('storyProgressBar');
        if (pill) pill.textContent = summary.campaignCleared ? '★ CAMPAIGN COMPLETE ★' : `${summary.clearedMissions}/${summary.totalMissions} MISSIONS`;
        if (medalsPill) medalsPill.textContent = `★ ${summary.goldCount} GOLD • ${summary.medalCount}/${summary.totalChapters} RANKED`;
        if (progressBar) progressBar.style.width = `${summary.completionPct}%`;

        const list = document.getElementById('storyChaptersList');
        if (!list) return;
        list.innerHTML = '';

        const medalStyle = (grade) => {
          if (grade === 'GOLD ACE') return 'bg-amber-400/20 border-amber-300 text-amber-200';
          if (grade === 'SILVER') return 'bg-sky-400/20 border-sky-300/80 text-sky-200';
          return 'bg-orange-500/20 border-orange-400/60 text-orange-200';
        };

        STORY_CHAPTERS.forEach((ch) => {
          const unlocked = isStoryChapterUnlocked(ch, sp, devOn);
          const cleared = Boolean(sp[ch.clearedKey]);
          const grade = sp[ch.gradeKey] || null;
          const isNext = unlocked && !cleared && ch.id === summary.nextChapterId;
          const isMini = ch.kind === 'minigame';

          const card = document.createElement('div');
          card.className = `mfd-card rounded-xl p-4 flex flex-col justify-between gap-3 transition ${
            unlocked
              ? (isNext
                  ? 'border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.16)]'
                  : (isMini ? 'border-sky-400/50 hover:border-sky-300' : 'border-slate-700/90 hover:border-amber-400/70'))
              : 'border-slate-800/80 bg-slate-950/65 opacity-60'
          }`;

          const badgeHtml = [
            `<span class="font-arcade text-[9px] font-black tracking-wider ${isMini ? 'text-sky-300' : 'text-amber-300'}">${ch.tag}</span>`,
            isNext ? '<span class="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-arcade text-[8px] font-black">NEXT UP</span>' : '',
            cleared ? '<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/60 font-arcade text-[8px] font-black text-emerald-300">CLEARED ✓</span>' : '',
            grade ? `<span class="px-1.5 py-0.5 rounded border font-arcade text-[8px] font-black ${medalStyle(grade)}">★ ${grade}</span>` : ''
          ].filter(Boolean).join('');

          card.innerHTML = `
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-1.5 mb-1.5">${badgeHtml}</div>
              <div class="font-stencil text-xl sm:text-2xl ${unlocked ? 'text-white' : 'text-slate-400'} leading-tight">${ch.title}</div>
              <div class="font-arcade text-[9px] ${unlocked ? 'text-sky-300' : 'text-slate-500'} mt-1">${unlocked ? ch.loadout : 'CLASSIFIED BRIEFING • COMPLETE PRIOR SORTIE'}</div>
              <p class="text-xs ${unlocked ? 'text-slate-300' : 'text-slate-500'} mt-1.5 leading-snug">${unlocked ? ch.desc : `Locked dossier chapter. ${ch.lockHint}.`}</p>
            </div>
            <div class="pt-2.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
              <span class="font-arcade text-[9px] font-bold text-slate-400">CHAPTER 0${ch.stepNum} / 09</span>
              <button type="button" ${unlocked ? '' : 'disabled'} class="shrink-0 py-2 px-4 rounded-lg font-arcade text-[10px] font-black tracking-wider transition ${
                unlocked
                  ? (isNext ? 'btn-catapult cursor-pointer' : 'btn-navy text-amber-200 hover:border-amber-300 cursor-pointer')
                  : 'bg-slate-900/90 text-slate-500 border border-slate-800 cursor-not-allowed'
              }">${unlocked ? (cleared ? ch.replayLabel : ch.launchLabel) : `🔒 ${ch.lockHint}`}</button>
            </div>
          `;
          const btn = card.querySelector('button');
          if (unlocked && btn) {
            btn.addEventListener('click', () => {
              AudioFX.unlock();
              AudioFX.click();
              launchStoryChapterById(ch.id);
            });
          }
          list.appendChild(card);
        });
      }

      function showStoryResultModal({
        badge = '★ MISSION ACCOMPLISHED ★',
        badgeTone = 'emerald',
        rank = null,
        title = 'SORTIE COMPLETE',
        desc = '',
        stats = '',
        primaryText = 'CONTINUE ▶',
        onPrimary = null,
        replayText = null,
        onReplay = null
      } = {}) {
        const b = document.getElementById('storyResultBadge');
        const rWrap = document.getElementById('storyResultRankBadge');
        const rTxt = document.getElementById('storyResultRankText');
        const t = document.getElementById('storyResultTitle');
        const d = document.getElementById('storyResultDesc');
        const st = document.getElementById('storyResultStats');
        const pBtn = document.getElementById('storyResultPrimaryBtn');
        const repBtn = document.getElementById('storyResultReplayBtn');

        if (b) {
          b.textContent = badge;
          b.className = badgeTone === 'rose'
            ? 'inline-block px-3 py-0.5 rounded-full bg-rose-500/20 border border-rose-400/70 text-rose-200 font-arcade text-[10px] font-black tracking-widest mb-2'
            : 'inline-block px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/60 text-emerald-300 font-arcade text-[10px] font-black tracking-widest mb-2';
        }
        if (rWrap && rTxt) {
          if (rank) {
            rTxt.textContent = `★ RANK: ${rank} ★`;
            rTxt.className = rank === 'GOLD ACE'
              ? 'inline-block px-3 py-1 rounded-lg bg-amber-400/20 border border-amber-300 font-arcade text-xs font-black text-amber-200 tracking-widest'
              : (rank === 'SILVER'
                  ? 'inline-block px-3 py-1 rounded-lg bg-sky-400/20 border border-sky-300 font-arcade text-xs font-black text-sky-200 tracking-widest'
                  : 'inline-block px-3 py-1 rounded-lg bg-orange-500/20 border border-orange-400 font-arcade text-xs font-black text-orange-200 tracking-widest');
            rWrap.classList.remove('hidden');
          } else {
            rWrap.classList.add('hidden');
          }
        }
        if (t) t.textContent = title;
        if (d) d.textContent = desc;
        if (st) st.textContent = stats;
        if (pBtn) {
          pBtn.textContent = primaryText;
          pBtn.onclick = typeof onPrimary === 'function' ? () => { AudioFX.unlock(); AudioFX.click(); onPrimary(); } : null;
        }
        if (repBtn) {
          if (replayText && typeof onReplay === 'function') {
            repBtn.textContent = replayText;
            repBtn.classList.remove('hidden');
            repBtn.onclick = () => { AudioFX.unlock(); AudioFX.click(); onReplay(); };
          } else {
            repBtn.classList.add('hidden');
            repBtn.onclick = null;
          }
        }
        const ov = document.getElementById('storyResultOverlay');
        if (ov) { ov.classList.remove('hidden'); ov.classList.add('flex'); }
      }

      function recordStoryMissionClear(missionId, xpBonus = 250) {
        const ch = getStoryChapterById(missionId);
        const sp = getStoryProgress();
        if (ch && ch.clearedKey) sp[ch.clearedKey] = true;
        const p = state && state.player ? state.player : { hp: 100, maxHp: 100 };
        const sm = state && state.storyMode ? state.storyMode : {};
        const hullRatio = p.maxHp > 0 ? Math.max(0, Math.min(1, p.hp / p.maxHp)) : 1;
        const elapsedSec = sm.elapsed || 0;
        const grade = computeStoryMissionGrade({
          hullRatio,
          elapsedSec,
          targetGoldSec: (ch && ch.goldTimeSec) || 240
        });
        if (ch && ch.gradeKey) {
          sp[ch.gradeKey] = pickBestStoryGrade(sp[ch.gradeKey], grade);
        }
        const cDebrief = flushPendingCareerXP(xpBonus);
        saveProfile();
        return { grade, hullPct: Math.round(hullRatio * 100), elapsedStr: formatStoryDuration(elapsedSec), cDebrief };
      }

      function failStoryMission() {
        const sm = state && state.storyMode ? state.storyMode : { missionId: 'm1', phase: 1, elapsed: 0 };
        const ch = getStoryChapterById(sm.missionId || 'm1');
        const reason = state && state.player && state.player.fuel <= 0.1 ? 'BINGO FUEL' : 'AIRFRAME LOST';
        state.mode = 'story_failed';
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);

        showStoryResultModal({
          badge: `⚠ SORTIE ABORTED • ${reason} ⚠`,
          badgeTone: 'rose',
          rank: null,
          title: `${ch.title} FAILED`,
          desc: reason === 'BINGO FUEL'
            ? 'Your JP-5 tanks ran dry before completing the objective. Feather Afterburner on transit legs and launch right back in!'
            : 'SH-3 Sea King pulled you from the water safely. Your Arcade Mode upgrades and career progress are untouched. Ready to launch again?',
          stats: `PHASE REACHED: ${sm.phase || 1}/4 • SPLASHES: ${state ? state.kills : 0} • TIME: ${formatStoryDuration(sm.elapsed || 0)}`,
          primaryText: `↺ RETRY ${ch.title.toUpperCase()} ▶`,
          onPrimary: () => startStoryMissionById(ch.id),
          replayText: null,
          onReplay: null
        });
      }

      function updateStoryObjHud() {
        const wrap = document.getElementById('storyObjHud');
        const tag = document.getElementById('storyObjTag');
        const txt = document.getElementById('storyObjText');
        const sub = document.getElementById('storyObjSub');
        if (!wrap || !state || !state.storyMode || !state.storyMode.active || state.mode === 'story_cutscene') {
          if (wrap) wrap.classList.add('hidden');
          return;
        }
        const sm = state.storyMode;
        const _g = getActiveGlyphs();
        const _isMob = isMobileTouchViewport() && !gpFrame.connected;
        const altHint = _isMob ? 'TAP JET' : _g.altKeycap;
        const superHint = _isMob ? 'SUPER BTN' : _g.superKeycap;

        wrap.classList.remove('hidden');
        if (sm.missionId === 'm6') {
          if (sm.phase === 1) {
            if (tag) tag.textContent = 'M6 • OBJ 1/4';
            if (txt) txt.textContent = `INTERCEPT ZETA SCOUTS (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = 'Intercept unidentified extraterrestrial scouts over Groom Dry Lake!';
          } else if (sm.phase === 2) {
            if (tag) tag.textContent = 'M6 • OBJ 2/4';
            if (txt) txt.textContent = `DESTROY TR-3B CRUISERS (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `Engage the heavy Obsidian Triangles across Angels 20 & Hard Deck (${altHint})!`;
          } else if (sm.phase === 3) {
            if (tag) tag.textContent = 'M6 • OBJ 3/4';
            if (txt) txt.textContent = 'FINAL BOSS: ZETA MOTHERSHIP PRIME';
            if (sub) sub.textContent = 'Destroy the cosmic Mothership hovering over Area 51 Hangar 18!';
          } else {
            if (tag) tag.textContent = 'M6 • OBJ 4/4';
            if (txt) txt.textContent = 'LAND AT GROOM LAKE: RUNWAY 14/32';
            if (sub) sub.textContent = 'Mothership neutralized! Follow the green Home Beacon back to Hangar 18!';
          }
        } else if (sm.missionId === 'm5') {
          if (sm.phase === 1) {
            if (tag) tag.textContent = 'M5 • OBJ 1/4';
            if (txt) txt.textContent = `RELIEVE ICEMAN: FURBALL (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = "Clear the MiG-28 & Flanker bogeys swarming Iceman's Tomcat!";
          } else if (sm.phase === 2) {
            if (tag) tag.textContent = 'M5 • OBJ 2/4';
            if (txt) txt.textContent = `BREAK THE ACE SQUADRON (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `You & Iceman vs. the elite Soviet Aces. Hit ${superHint} for ★ INVERTED SUPER!`;
          } else if (sm.phase === 3) {
            if (tag) tag.textContent = 'M5 • OBJ 3/4';
            if (txt) txt.textContent = 'SINK FLAGSHIP CRUISER "MOSKVA"';
            if (sub) sub.textContent = `Drop to Hard Deck (${altHint}) and sink the Soviet flagship guarding the task force!`;
          } else {
            if (tag) tag.textContent = 'M5 • OBJ 4/4';
            if (txt) txt.textContent = 'VICTORY TRAP: USS ENTERPRISE CVN-65';
            if (sub) sub.textContent = 'Hostiles bugging out! Follow the green Home Beacon & catch the 3-wire!';
          }
        } else if (sm.missionId === 'm4') {
          if (sm.phase === 1) {
            if (tag) tag.textContent = 'M4 • OBJ 1/4';
            if (txt) txt.textContent = `MIDNIGHT COASTAL PROBE (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = 'Intercept the Soviet night fighters probing San Diego Bay at Angels 20!';
          } else if (sm.phase === 2) {
            if (tag) tag.textContent = 'M4 • OBJ 2/4';
            if (txt) txt.textContent = `SINK AMPHIBIOUS RAIDERS (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `Drop to Hard Deck (${altHint}) and sink the Soviet ships off Coronado Beach!`;
          } else if (sm.phase === 3) {
            if (tag) tag.textContent = 'M4 • OBJ 3/4';
            if (txt) txt.textContent = 'BOSS: Tu-22M3 "BACKFIRE-C"';
            if (sub) sub.textContent = 'Splash the Soviet Backfire-C bomber threatening the Coronado Bridge!';
          } else {
            if (tag) tag.textContent = 'M4 • OBJ 4/4';
            if (txt) txt.textContent = 'NIGHT PAPI RECOVERY: NAS NORTH ISLAND';
            if (sub) sub.textContent = 'Coast clear! Follow the green Home Beacon to illuminated Runway 18/36!';
          }
        } else if (sm.missionId === 'm3') {
          if (sm.phase === 1) {
            if (tag) tag.textContent = 'M3 • OBJ 1/4';
            if (txt) txt.textContent = `MOJAVE CANYON RUN (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `Fly low on the Hard Deck (${altHint}) and clear the Mojave Aggressor strike flight!`;
          } else if (sm.phase === 2) {
            if (tag) tag.textContent = 'M3 • OBJ 2/4';
            if (txt) txt.textContent = `ANGELS 20 AMBUSH (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `Climb to Angels 20 (${altHint}) and break Viper's high-altitude bounce!`;
          } else if (sm.phase === 3) {
            if (tag) tag.textContent = 'M3 • OBJ 3/4';
            if (txt) txt.textContent = 'GRADUATION DUEL: CDR "VIPER"';
            if (sub) sub.textContent = 'Defeat Top Gun Commander Viper in a supersonic canyon dogfight!';
          } else {
            if (tag) tag.textContent = 'M3 • OBJ 4/4';
            if (txt) txt.textContent = 'LAND AT NAWS CHINA LAKE';
            if (sub) sub.textContent = 'Viper salutes you! Follow the green Home Beacon back to China Lake runway!';
          }
        } else if (sm.missionId === 'm2') {
          if (sm.phase === 1) {
            if (tag) tag.textContent = 'M2 • OBJ 1/4';
            if (txt) txt.textContent = `ACM HOP: AGGRESSOR WING (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = 'Clear the Top Gun Aggressor flight at Angels 20 over Miramar!';
          } else if (sm.phase === 2) {
            if (tag) tag.textContent = 'M2 • OBJ 2/4';
            if (txt) txt.textContent = `JESTER'S HARD DECK BAIT (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `Drop to Hard Deck (${altHint}) and clear Jester's low-altitude ambush flight!`;
          } else if (sm.phase === 3) {
            if (tag) tag.textContent = 'M2 • OBJ 3/4';
            if (txt) txt.textContent = 'INSTRUCTOR DUEL: LCDR "JESTER"';
            if (sub) sub.textContent = "Score a simulated guns/missile kill on Jester's Aggressor Lead!";
          } else {
            if (tag) tag.textContent = 'M2 • OBJ 4/4';
            if (txt) txt.textContent = 'LAND ON NAS MIRAMAR RUNWAY 24R';
            if (sub) sub.textContent = 'Jester conceded the hop! Follow the green Home Beacon & touch down at Miramar!';
          }
        } else {
          if (sm.phase === 1) {
            if (tag) tag.textContent = 'OBJ 1/4';
            if (txt) txt.textContent = `INTERCEPT MiG-28 WING (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = 'Clear the MiG-28 interceptors harassing Cougar!';
          } else if (sm.phase === 2) {
            if (tag) tag.textContent = 'OBJ 2/4';
            if (txt) txt.textContent = `INVERTED DOGFIGHT: ACES (${sm.phaseKills}/${sm.phaseTarget})`;
            if (sub) sub.textContent = `Press ${superHint} for ★ INVERTED SUPER & splash the 4 MiG-28 Aces!`;
          } else if (sm.phase === 3) {
            if (tag) tag.textContent = 'OBJ 3/4';
            if (txt) txt.textContent = 'SPLASH MiG-28 LEAD "RED BARON-1"';
            if (sub) sub.textContent = 'Watch for telegraphed Crescendo salvos & take down the Squadron Leader!';
          } else {
            if (tag) tag.textContent = 'OBJ 4/4';
            if (txt) txt.textContent = sm.cougarLanded ? 'LAND ON USS ENTERPRISE CVN-65' : 'ESCORT COUGAR BACK TO USS ENTERPRISE';
            if (sub) sub.textContent = sm.cougarLanded
              ? 'Cougar is safe on deck! Follow the green Home Beacon & trap the 3-wire!'
              : 'Stay with Cougar and guide him south to the carrier deck!';
          }
        }
      }

      function spawnStoryEnemy(kind, distMin = 390, distMax = 530, forcePlane = 1) {
        const p = state.player;
        const ang = p.heading + (Math.random() - 0.5) * 1.25;
        const dist = distMin + Math.random() * (distMax - distMin);
        const x = p.x + Math.cos(ang) * dist;
        const y = p.y + Math.sin(ang) * dist;
        const isAce = kind === 'ace';
        const eType = (kind === 'ace' || kind === 'mig') ? (isAce ? 'ace' : 'mig') : kind;
        state.enemies.push({
          id: ++enemyUid,
          type: eType,
          x, y, plane: forcePlane,
          isSurface: false, isNaval: false,
          hp: isAce ? 125 : 58,
          maxHp: isAce ? 125 : 58,
          speed: isAce ? 162 : 132,
          r: isAce ? 19 : 16,
          fireRate: isAce ? 1.65 : 2.25,
          fireTimer: 1.15 + Math.random() * 0.7,
          score: isAce ? 260 : 120,
          xp: isAce ? 28 : 14,
          emblemDrop: 0.14,
          hitFlash: 0,
          phaseTimer: 0,
          angle: Math.atan2(p.y - y, p.x - x),
          maneuver: isAce ? 'flank' : 'pursuit',
          turnSign: Math.random() < 0.5 ? -1 : 1,
          lootMult: 1.0,
          isStoryTarget: true
        });
      }

      function spawnStoryM1Boss() {
        const p = state.player;
        const ang = p.heading;
        const bx = p.x + Math.cos(ang) * 470;
        const by = p.y + Math.sin(ang) * 470;
        const cfg = {
          key: 'bear',
          bossMusic: 'boss_air1',
          title: 'STORY BOSS • MiG-28 LEAD "RED BARON-1"',
          shortName: 'RED BARON-1 (MiG-28)',
          sprite: 'foxbat',
          hp: 3400, speed: 118, r: 44, drawSize: 124, fireRate: 1.12,
          killsNeeded: 0, score: 4500, xp: 150, crDrop: 250, intelDrop: 2, partDrop: 2
        };
        state.enemies.push({
          id: ++enemyUid, type: 'boss', bossKey: 'bear', bossStageLvl: 1,
          bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
          x: bx, y: by, plane: 1,
          hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
          fireRate: cfg.fireRate, fireTimer: 1.25, bossPhase: 1, phaseTimer: 0,
          maneuver: 'orbit', turnSign: 1,
          score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
          angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.5
        });
        AudioFX.playTrack('boss_air1', true);
        showBanner('★ BOGEY LEAD INBOUND: "RED BARON-1" (MiG-28 SQUADRON COMMANDER)! ★', 'border-rose-500 text-rose-200');
      }

      // ============================================================
      // IN-ENGINE SCRIPTED OPENING CUTSCENE: MiG-28s HARASSING COUGAR
      // Uses existing F-14 & MiG-28 sprites over open water -> cuts to Alert 5 Catapult 1!
      // ============================================================
      let storyCutscene = null;

      function startStoryMission1() {
        hideAllMajorOverlays();
        profileStore.selectedPilot = 'maverick';
        selectedPilotCfgCache = null;
        profile = profileStore.profiles['maverick'] || defaultPilotRecord();
        profileStore.profiles['maverick'] = profile;
        profile.selectedAircraft = 'f14';
        selectedMapIdx = 0;

        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();

        state = createInitialState('story_cutscene');
        const p = state.player;
        p.weapons.vulcan = 2;
        p.weapons.sidewinder = 2;
        p.weapons.sparrow = 0;
        p.weapons.phoenix = 0;
        p.weapons.flares = 1;
        p.weapons.afterburner = 1;
        p.hp = p.maxHp;
        p.fuel = p.maxFuel;
        p.invuln = 3.0;

        state.storyMode = {
          active: true,
          missionId: 'm1',
          phase: 1,
          phaseKills: 0,
          phaseTarget: 6,
          spawnTimer: 1.8,
          completed: false,
          cougar: null,
          cougarLanded: false
        };

        // Initialize the scripted Cougar Harassment cutscene 4.2 NM north of CVN-65!
        storyCutscene = {
          timer: 0,
          duration: 7.4,
          cougarX: 0,
          cougarY: -590,
          mig1X: -190, mig1Y: -470,
          mig2X: 190,  mig2Y: -450,
          lockBeepCd: 0,
          beepedLock: false
        };
        state.camX = 0;
        state.camY = -590;

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sk = document.getElementById('skipCutsceneBtn');
        if (sk) sk.classList.remove('hidden');
        AudioFX.playTrack(getCurrentMap().theme, false);
      }

      function finishStoryM1CutsceneToAlert5() {
        storyCutscene = null;
        const sk = document.getElementById('skipCutsceneBtn');
        if (sk) sk.classList.add('hidden');
        if (!state) return;

        // Cut cleanly to Maverick prefueled & hot on Alert 5 Catapult 1!
        const p = state.player;
        p.x = 0; p.y = -10;
        p.heading = -Math.PI / 2;
        p.plane = 1; p.visualPlane = 1;
        p.hp = p.maxHp; p.fuel = p.maxFuel;
        p.invuln = 3.5;
        state.camX = 0; state.camY = -10;
        state.mode = 'catshot';
        state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
        state.launchTimer = 1.25;
        state.trapGrace = 4.5;

        hudLayer.classList.remove('hidden'); hudLayer.classList.add('flex');
        updateWeaponsHud();
        updateStoryObjHud();
        showBanner('★ ALERT 5 — PREFUELED ON CATAPULT 1! HIT SPACE / TAP TO LAUNCH! ★', 'border-amber-400 text-amber-200');
      }

      function startMissionIntroCutscene(missionId, onFinish) {
        const durations = { m2: 6.6, m3: 6.8, m4: 6.8, m5: 7.0, m6: 7.2 };
        storyCutscene = {
          missionId,
          timer: 0,
          duration: durations[missionId] || 6.6,
          onFinish,
          lockBeepCd: 0.4,
          sfxPlayed: {},
          jet1X: -48, jet1Y: 160,
          jet2X: 48, jet2Y: 195,
          bogeyX: 290, bogeyY: -240,
          sledX: -420, sledY: 40,
          ufoAlpha: 0
        };
        state.mode = 'story_cutscene';
        state.camX = 0;
        state.camY = 0;
        hudLayer.classList.add('hidden');
        hudLayer.classList.remove('flex');
        const sk = document.getElementById('skipCutsceneBtn');
        if (sk) sk.classList.remove('hidden');
      }

      function finishActiveStoryCutscene() {
        const sc = storyCutscene;
        if (!sc || !sc.missionId || sc.missionId === 'm1') {
          finishStoryM1CutsceneToAlert5();
          return;
        }
        const cb = sc.onFinish;
        storyCutscene = null;
        const sk = document.getElementById('skipCutsceneBtn');
        if (sk) sk.classList.add('hidden');
        state.mode = 'catshot';
        state.camX = 0;
        state.camY = 0;
        hudLayer.classList.remove('hidden');
        hudLayer.classList.add('flex');
        updateWeaponsHud();
        updateStoryObjHud();
        if (typeof cb === 'function') cb();
      }

      function updateStoryCutscene(dt) {
        const sc = storyCutscene;
        if (!sc) { finishActiveStoryCutscene(); return; }
        sc.timer += dt;
        const mid = sc.missionId || 'm1';

        if (mid === 'm1') {
          // Cougar's F-14 cruises North over open ocean
          sc.cougarY -= 82 * dt;
          sc.cougarX = Math.sin(sc.timer * 1.4) * 28;
          const lockT = Math.min(1, sc.timer / 2.6);
          const targetM1X = sc.cougarX, targetM1Y = sc.cougarY + 108;
          const targetM2X = sc.cougarX + 95, targetM2Y = sc.cougarY + 132;
          sc.mig1X += (targetM1X - sc.mig1X) * Math.min(1, dt * (1.8 + lockT * 2.4));
          sc.mig1Y += (targetM1Y - sc.mig1Y) * Math.min(1, dt * (1.8 + lockT * 2.4));
          sc.mig2X += (targetM2X - sc.mig2X) * Math.min(1, dt * (1.5 + lockT * 2.0));
          sc.mig2Y += (targetM2Y - sc.mig2Y) * Math.min(1, dt * (1.5 + lockT * 2.0));
          if (sc.timer >= 2.4 && sc.timer < 6.0) {
            sc.lockBeepCd -= dt;
            if (sc.lockBeepCd <= 0) { sc.lockBeepCd = 0.38; AudioFX.dodgeBonus(); }
          }
          if (sc.timer < 5.8) {
            state.camX += (sc.cougarX - state.camX) * Math.min(1, dt * 6);
            state.camY += (sc.cougarY + 30 - state.camY) * Math.min(1, dt * 6);
          } else {
            state.camX += (0 - state.camX) * Math.min(1, dt * 6);
            state.camY += (-10 - state.camY) * Math.min(1, dt * 6);
          }
        } else if (mid === 'm2') {
          // M2: NAS Miramar — tandem F-14 takeoff, Jester's A-4 drops out of the sun!
          sc.jet1Y -= 98 * dt;
          sc.jet2Y -= 94 * dt;
          if (sc.timer >= 2.0) {
            sc.bogeyX += ((sc.jet1X + 14) - sc.bogeyX) * Math.min(1, dt * 3.1);
            sc.bogeyY += ((sc.jet1Y + 92) - sc.bogeyY) * Math.min(1, dt * 3.1);
            if (!sc.sfxPlayed.jester) { sc.sfxPlayed.jester = true; AudioFX.dodgeBonus(); }
          }
          state.camX += (sc.jet1X * 0.3 - state.camX) * Math.min(1, dt * 5);
          state.camY += ((sc.timer < 5.1 ? sc.jet1Y + 10 : 0) - state.camY) * Math.min(1, dt * 5);
        } else if (mid === 'm3') {
          // M3: China Lake — low-altitude canyon run, Mach-5 SNORT rocket sled, Viper rolls inverted!
          sc.jet1Y -= 118 * dt;
          sc.jet1X = Math.sin(sc.timer * 2.2) * 34;
          sc.sledX += 460 * dt;
          sc.sledY = sc.jet1Y - 120;
          if (sc.timer >= 2.3) {
            sc.bogeyX += (sc.jet1X - sc.bogeyX) * Math.min(1, dt * 3.8);
            sc.bogeyY += ((sc.jet1Y - 26) - sc.bogeyY) * Math.min(1, dt * 3.8);
            if (!sc.sfxPlayed.viper) { sc.sfxPlayed.viper = true; AudioFX.superIgnite && AudioFX.superIgnite(); }
          }
          state.camX += (sc.jet1X * 0.5 - state.camX) * Math.min(1, dt * 5);
          state.camY += ((sc.timer < 5.3 ? sc.jet1Y : 0) - state.camY) * Math.min(1, dt * 5);
        } else if (mid === 'm4') {
          // M4: Coronado Night Ops — midnight bridge/searchlight pan, Bear-H & Backfire radar blips crossing coast!
          sc.bogeyX -= 76 * dt;
          sc.bogeyY += 44 * dt;
          if (sc.timer >= 2.0 && sc.timer < 5.2) {
            sc.lockBeepCd -= dt;
            if (sc.lockBeepCd <= 0) { sc.lockBeepCd = 0.45; AudioFX.dodgeBonus(); }
          }
          if (sc.timer < 5.0) {
            state.camX += ((-110 + sc.timer * 28) - state.camX) * Math.min(1, dt * 3.5);
            state.camY += ((-140 + sc.timer * 22) - state.camY) * Math.min(1, dt * 3.5);
          } else {
            state.camX += (0 - state.camX) * Math.min(1, dt * 6);
            state.camY += (0 - state.camY) * Math.min(1, dt * 6);
          }
        } else if (mid === 'm5') {
          // M5: Crisis in the Indian Ocean — Iceman 6-on-1 over Moskva cruiser, then cut to Enterprise Cat 1!
          sc.jet1Y -= 86 * dt;
          sc.jet1X = Math.sin(sc.timer * 2.8) * 52;
          if (sc.timer >= 1.8 && sc.timer < 5.2) {
            sc.lockBeepCd -= dt;
            if (sc.lockBeepCd <= 0) { sc.lockBeepCd = 0.34; AudioFX.dodgeBonus(); }
          }
          if (sc.timer < 5.2) {
            state.camX += (sc.jet1X - state.camX) * Math.min(1, dt * 5);
            state.camY += (sc.jet1Y - state.camY) * Math.min(1, dt * 5);
          } else {
            state.camX += (0 - state.camX) * Math.min(1, dt * 6);
            state.camY += (-10 - state.camY) * Math.min(1, dt * 6);
          }
        } else if (mid === 'm6') {
          // M6: Area 51 Groom Lake Epilogue — Hangar 18 / S-4 beam & Zeta Mothership Prime decloaking!
          if (sc.timer >= 1.8) {
            sc.ufoAlpha = Math.min(1, sc.ufoAlpha + dt * 0.65);
            if (!sc.sfxPlayed.ufo) { sc.sfxPlayed.ufo = true; AudioFX.superIgnite && AudioFX.superIgnite(); }
          }
          if (sc.timer < 5.5) {
            state.camX += (0 - state.camX) * Math.min(1, dt * 4);
            state.camY += ((-180) - state.camY) * Math.min(1, dt * 3.2);
          } else {
            state.camX += (0 - state.camX) * Math.min(1, dt * 6);
            state.camY += (0 - state.camY) * Math.min(1, dt * 6);
          }
        }

        if (sc.timer >= sc.duration) {
          finishActiveStoryCutscene();
        }
      }

      function drawCutsceneBurnerPlume(x, y, t, blue = false, scale = 1) {
        const flicker = Math.sin(t * 44 + x * 0.2) * 3.5;
        const outerLen = (16 + flicker) * scale;
        const innerLen = (8 + flicker * 0.45) * scale;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = blue ? 'rgba(56, 189, 248, 0.82)' : 'rgba(251, 146, 60, 0.80)';
        ctx.beginPath();
        ctx.ellipse(0, outerLen * 0.5, 4.2 * scale, outerLen * 0.65, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = blue ? 'rgba(224, 242, 254, 0.95)' : 'rgba(254, 240, 138, 0.94)';
        ctx.beginPath();
        ctx.ellipse(0, innerLen * 0.45, 2.0 * scale, innerLen * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      function renderStoryCutscene() {
        const sc = storyCutscene;
        if (!sc) return;
        const mid = sc.missionId || 'm1';
        const distNM = Math.hypot(state.camX, state.camY) / 140;
        drawWorldOceanAndCarrier(distNM, getEffectiveThreatInfo(distNM));

        ctx.save();
        ctx.translate(W * 0.5 - state.camX, H * 0.5 - state.camY);

        let topTitle = '';
        let speaker = '';
        let line = '';
        let speakerColor = '#38bdf8';
        let portraitKey = 'maverick';

        if (mid === 'm1') {
          if (sc.timer < 5.8) {
            if (sc.timer >= 2.3) {
              const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 18);
              ctx.save();
              ctx.fillStyle = `rgba(239, 68, 68, ${0.14 + pulse * 0.14})`;
              ctx.beginPath();
              ctx.moveTo(sc.mig1X, sc.mig1Y - 12);
              ctx.lineTo(sc.cougarX - 28, sc.cougarY + 12);
              ctx.lineTo(sc.cougarX + 28, sc.cougarY + 12);
              ctx.closePath(); ctx.fill();
              ctx.strokeStyle = pulse > 0.5 ? '#ef4444' : '#fde047';
              ctx.lineWidth = 2.6;
              const lr = 34 + pulse * 6;
              ctx.beginPath();
              ctx.moveTo(sc.cougarX, sc.cougarY - lr); ctx.lineTo(sc.cougarX + lr, sc.cougarY);
              ctx.lineTo(sc.cougarX, sc.cougarY + lr); ctx.lineTo(sc.cougarX - lr, sc.cougarY);
              ctx.closePath(); ctx.stroke();
              ctx.font = '900 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5';
              ctx.fillText('⚠ HARD RADAR LOCK! ⚠', sc.cougarX, sc.cougarY - 46);
              ctx.restore();
            }
            ctx.save(); ctx.translate(sc.cougarX, sc.cougarY);
            drawCutsceneBurnerPlume(-7, 30, sc.timer, true, 0.95);
            drawCutsceneBurnerPlume(7, 30, sc.timer + 0.4, true, 0.95);
            if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -36, -38, 72, 76);
            ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#38bdf8';
            ctx.fillText('COUGAR (F-14A)', 0, 56);
            ctx.restore();
            [[sc.mig1X, sc.mig1Y, 'MiG-28 LEAD'], [sc.mig2X, sc.mig2Y, 'MiG-28 #2']].forEach(([mx, my, lbl]) => {
              ctx.save(); ctx.translate(mx, my);
              drawCutsceneBurnerPlume(0, 24, sc.timer, false, 0.9);
              if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -28, -30, 56, 60);
              ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fb7185';
              ctx.fillText(lbl, 0, 44);
              ctx.restore();
            });
          } else {
            drawCatShotDeckCrewWorld();
            ctx.save(); ctx.translate(0, -10);
            drawCutsceneBurnerPlume(-7, 32, sc.timer, false, 0.8);
            drawCutsceneBurnerPlume(7, 32, sc.timer + 0.3, false, 0.8);
            if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -36, -38, 72, 76);
            ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
            ctx.fillText('MAVERICK • ALERT 5 READY', 0, 56);
            ctx.restore();
          }
          topTitle = sc.timer < 5.8 ? 'INDIAN OCEAN • 4.2 NM NORTH OF USS ENTERPRISE (CVN-65)' : 'USS ENTERPRISE (CVN-65) • ALERT 5 CATAPULT 1';
          speaker = 'UHF 243.0 • LTJG "COUGAR"';
          portraitKey = 'hollywood';
          line = '"Mustang, I got two unidentified bogeys closing fast from the north. Those are MiG-28s!"';
          if (sc.timer >= 2.5 && sc.timer < 5.6) {
            speaker = 'UHF 243.0 • LTJG "COUGAR" (DISTRESS)';
            line = '"He\'s right on my tail! HARD RADAR LOCK! I can\'t shake him, requesting immediate backup!"';
            speakerColor = '#fb7185';
          } else if (sc.timer >= 5.6) {
            speaker = 'UHF 255.4 • AIR BOSS • USS ENTERPRISE';
            portraitKey = 'paddles';
            speakerColor = '#fde047';
            line = '"Alert 5! Maverick, you\'re prefueled and hot on Catapult 1. LAUNCH IMMEDIATELY and save Cougar!"';
          }
        } else if (mid === 'm2') {
          // M2: NAS MIRAMAR — Golden-hour tandem takeoff & Jester's A-4 bounce!
          ctx.save();
          ctx.fillStyle = 'rgba(251, 146, 60, 0.14)';
          ctx.fillRect(state.camX - W, state.camY - H, W * 2, H * 2);
          ctx.restore();
          [[sc.jet1X, sc.jet1Y, 'MAVERICK / GOOSE', '#fde047', false], [sc.jet2X, sc.jet2Y, 'ICEMAN / SLIDER', '#38bdf8', true]].forEach(([jx, jy, lbl, col, blue]) => {
            ctx.save(); ctx.translate(jx, jy);
            drawCutsceneBurnerPlume(-7, 30, sc.timer, blue, 1.0);
            drawCutsceneBurnerPlume(7, 30, sc.timer + 0.35, blue, 1.0);
            if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -34, -36, 68, 72);
            ctx.font = '900 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = col;
            ctx.fillText(lbl, 0, 58);
            ctx.restore();
          });
          if (sc.timer >= 2.0) {
            const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 14);
            ctx.save(); ctx.translate(sc.bogeyX, sc.bogeyY);
            drawCutsceneBurnerPlume(0, 22, sc.timer, false, 0.85);
            if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -26, -28, 52, 56);
            ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath(); ctx.arc(0, 0, 32 + pulse * 6, 0, Math.PI * 2); ctx.stroke();
            ctx.setLineDash([]);
            ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fbbf24';
            ctx.fillText('JESTER (AGGRESSOR A-4)', 0, 48);
            ctx.restore();
            ctx.font = '900 11px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
            ctx.fillText('★ HARD DECK IS 10,000 FEET • FIGHT\'S ON! ★', sc.jet1X, sc.jet1Y - 56);
          }
          topTitle = 'NAS MIRAMAR, SAN DIEGO • FIGHTERTOWN USA • HOP 1';
          speaker = sc.timer < 2.2 ? 'UHF 255.4 • CDR "VIPER" • TOP GUN CO' : 'UHF 243.0 • LCDR "JESTER" (AGGRESSOR)';
          portraitKey = sc.timer < 2.2 ? 'viper' : 'hollywood';
          speakerColor = sc.timer < 2.2 ? '#38bdf8' : '#fbbf24';
          line = sc.timer < 2.2
            ? '"Gentlemen, welcome to Fightertown. Two Tomcats off Runway 24R. Keep your heads on a swivel!"'
            : '"Right out of the sun, Maverick! Hard deck is 10,000 feet. Let\'s see if you\'re as hot as they say. FIGHT\'S ON!"';
        } else if (mid === 'm3') {
          // M3: CHINA LAKE — Canyon fly-through + Mach-5 SNORT rocket sled + Viper inverted roll!
          ctx.save();
          ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(-600, sc.sledY); ctx.lineTo(600, sc.sledY); ctx.stroke();
          const sledGrad = ctx.createLinearGradient(sc.sledX - 210, sc.sledY, sc.sledX, sc.sledY);
          sledGrad.addColorStop(0, 'rgba(249, 115, 22, 0)');
          sledGrad.addColorStop(0.6, 'rgba(249, 115, 22, 0.85)');
          sledGrad.addColorStop(1, '#fef08a');
          ctx.fillStyle = sledGrad;
          ctx.fillRect(sc.sledX - 210, sc.sledY - 7, 210, 14);
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(sc.sledX, sc.sledY - 7, 28, 14);
          ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fdba74';
          ctx.fillText('SNORT MACH-5 SLED', sc.sledX, sc.sledY - 14);
          ctx.restore();
          ctx.save(); ctx.translate(sc.jet1X, sc.jet1Y);
          drawCutsceneBurnerPlume(-7, 30, sc.timer, true, 1.05);
          drawCutsceneBurnerPlume(7, 30, sc.timer + 0.3, true, 1.05);
          if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -34, -36, 68, 72);
          ctx.font = '900 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#38bdf8';
          ctx.fillText('MAVERICK (HARD DECK)', 0, 56);
          ctx.restore();
          if (sc.timer >= 2.3) {
            const rollScale = Math.cos((sc.timer - 2.3) * 4.5);
            const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 14);
            ctx.save(); ctx.translate(sc.bogeyX, sc.bogeyY);
            ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 34 + pulse * 5, 0, Math.PI * 2); ctx.stroke();
            ctx.scale(Math.max(0.28, Math.abs(rollScale)) * (rollScale < 0 ? -1 : 1), 1);
            drawCutsceneBurnerPlume(0, 24, sc.timer, false, 0.9);
            if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -28, -30, 56, 60);
            ctx.restore();
            ctx.font = '900 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
            ctx.fillText('VIPER (INVERTED PASS!)', sc.bogeyX, sc.bogeyY - 42);
          }
          topTitle = 'NAWS CHINA LAKE • MOJAVE CANYON GRADUATION HOP';
          speaker = 'UHF 255.4 • CDR "VIPER" • TOP GUN CO';
          portraitKey = 'viper';
          speakerColor = '#fbbf24';
          line = sc.timer < 2.6
            ? '"Down in the dirt, Maverick! Thread the Mojave canyon past the SNORT rocket track and stay sharp."'
            : '"Welcome to the canyon, kid. Don\'t lose sight. Today you\'re flying against me!"';
        } else if (mid === 'm4') {
          // M4: CORONADO NIGHT OPS — Midnight bridge, rotating searchlight, Bear-H & Backfire blips!
          const klaxon = sc.timer >= 2.0 ? (0.5 + 0.5 * Math.sin(sc.timer * 14)) : 0;
          ctx.save();
          const slAng = -0.8 + Math.sin(sc.timer * 1.4) * 0.7;
          ctx.translate(-180, 90);
          ctx.rotate(slAng);
          const beamG = ctx.createLinearGradient(0, 0, 520, 0);
          beamG.addColorStop(0, 'rgba(253, 224, 71, 0.34)');
          beamG.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = beamG;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(520, -74); ctx.lineTo(520, 74); ctx.closePath(); ctx.fill();
          ctx.restore();
          [[sc.bogeyX, sc.bogeyY, 'BEAR-H BOMBER', 'bear'], [sc.bogeyX + 85, sc.bogeyY - 55, 'BACKFIRE #1', 'backfire'], [sc.bogeyX - 70, sc.bogeyY - 45, 'BACKFIRE #2', 'backfire']].forEach(([bx, by, lbl, sp]) => {
            ctx.save(); ctx.translate(bx, by);
            if (spriteReady(sp)) ctx.drawImage(SPRITES[sp], -32, -32, 64, 64);
            ctx.strokeStyle = `rgba(239, 68, 68, ${0.45 + klaxon * 0.55})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(0, 0, 38 + klaxon * 5, 0, Math.PI * 2); ctx.stroke();
            ctx.font = '800 8px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fca5a5';
            ctx.fillText(lbl, 0, 44);
            ctx.restore();
          });
          if (sc.timer >= 2.0) {
            ctx.font = '900 12px Orbitron, sans-serif'; ctx.textAlign = 'center';
            ctx.fillStyle = klaxon > 0.5 ? '#ef4444' : '#fde047';
            ctx.fillText('⚠ SCRAMBLE! DEFEND SAN DIEGO BAY! ⚠', state.camX, state.camY - 90);
          }
          topTitle = 'NAS NORTH ISLAND • CORONADO MIDNIGHT ALERT (NIGHT OPS)';
          speaker = sc.timer < 2.5 ? 'UHF 255.4 • NORAD COASTAL RADAR' : 'UHF 255.4 • NASNI TOWER • RED ALERT';
          portraitKey = sc.timer < 2.5 ? 'sparks' : 'viper';
          speakerColor = '#fb7185';
          line = sc.timer < 2.5
            ? '"Multiple heavy radar contacts crossing the 12-mile line off Point Loma: Bear-H bombers and Backfire escorts!"'
            : '"SCRAMBLE! THIS IS NOT A DRILL! Launch off North Island and hold the Coronado Line!"';
        } else if (mid === 'm5') {
          // M5: CRISIS IN THE INDIAN OCEAN — Iceman 6-on-1 over Moskva cruiser -> cut to Enterprise!
          if (sc.timer < 5.2) {
            ctx.save(); ctx.translate(sc.jet1X + 40, sc.jet1Y + 130);
            if (spriteReady('moskva')) ctx.drawImage(SPRITES.moskva, -46, -90, 92, 180);
            ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fb923c';
            ctx.fillText('MOSKVA MISSILE CRUISER', 0, 104);
            ctx.restore();
            ctx.save(); ctx.translate(sc.jet1X, sc.jet1Y);
            drawCutsceneBurnerPlume(-7, 30, sc.timer, true, 1.05);
            drawCutsceneBurnerPlume(7, 30, sc.timer + 0.3, true, 1.05);
            if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -34, -36, 68, 72);
            ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#38bdf8';
            ctx.fillText('ICEMAN (ENGAGED 6-ON-1)', 0, 56);
            ctx.restore();
            const pulse = 0.5 + 0.5 * Math.sin(sc.timer * 18);
            [[-90, 85], [90, 85], [-130, 130], [130, 130]].forEach(([ox, oy]) => {
              const mx = sc.jet1X + ox * (1 - Math.min(0.35, sc.timer * 0.08));
              const my = sc.jet1Y + oy;
              ctx.save();
              ctx.fillStyle = `rgba(239, 68, 68, ${0.10 + pulse * 0.12})`;
              ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(sc.jet1X - 18, sc.jet1Y); ctx.lineTo(sc.jet1X + 18, sc.jet1Y); ctx.closePath(); ctx.fill();
              ctx.translate(mx, my);
              drawCutsceneBurnerPlume(0, 22, sc.timer, false, 0.8);
              if (spriteReady('mig28')) ctx.drawImage(SPRITES.mig28, -24, -26, 48, 52);
              ctx.restore();
            });
          } else {
            drawCatShotDeckCrewWorld();
            ctx.save(); ctx.translate(0, -10);
            drawCutsceneBurnerPlume(-7, 32, sc.timer, true, 0.9);
            drawCutsceneBurnerPlume(7, 32, sc.timer + 0.2, true, 0.9);
            if (spriteReady('f14')) ctx.drawImage(SPRITES.f14, -36, -38, 72, 76);
            ctx.font = '900 9px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fde047';
            ctx.fillText('MAVERICK • WEAPONS FREE!', 0, 56);
            ctx.restore();
          }
          topTitle = sc.timer < 5.2 ? 'INDIAN OCEAN CRISIS ZONE • 18 NM NORTH OF CVN-65' : 'USS ENTERPRISE (CVN-65) • LAUNCH THE ALERT FIVE!';
          speaker = sc.timer < 5.0 ? 'UHF 243.0 • LT "ICEMAN" (ENGAGED)' : 'UHF 255.4 • AIR BOSS • USS ENTERPRISE';
          portraitKey = sc.timer < 5.0 ? 'iceman' : 'paddles';
          speakerColor = sc.timer < 5.0 ? '#fb7185' : '#fde047';
          line = sc.timer < 5.0
            ? '"Hollywood\'s down and Moskva\'s locking radar! I\'ve got six MiGs on my tail. Maverick, I need a wingman NOW!"'
            : '"Launch the Alert Five! Maverick, take the cat shot, WEAPONS FREE! Relieve Iceman and sink that cruiser!"';
        } else if (mid === 'm6') {
          // M6: GROOM LAKE EPILOGUE — Hangar 18 / Sector S-4 emerald tractor beam & Zeta Mothership decloak!
          const beamPulse = 0.65 + 0.35 * Math.sin(sc.timer * 12);
          if (sc.timer >= 1.2) {
            ctx.save();
            const beamG = ctx.createLinearGradient(-72, 0, 72, 0);
            beamG.addColorStop(0, 'rgba(52, 211, 153, 0)');
            beamG.addColorStop(0.5, `rgba(110, 231, 183, ${0.45 * beamPulse})`);
            beamG.addColorStop(1, 'rgba(52, 211, 153, 0)');
            ctx.fillStyle = beamG;
            ctx.fillRect(-72, -700, 144, 640);
            ctx.fillStyle = `rgba(236, 253, 245, ${0.38 * beamPulse})`;
            ctx.fillRect(-14, -700, 28, 640);
            ctx.restore();
          }
          if (sc.ufoAlpha > 0.02) {
            ctx.save();
            ctx.globalAlpha = sc.ufoAlpha;
            ctx.translate(0, -210 + Math.sin(sc.timer * 3) * 10);
            ctx.strokeStyle = '#34d399'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(0, 0, 88 + Math.sin(sc.timer * 10) * 6, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = 'rgba(110, 231, 183, 0.45)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(0, 0, 108 - Math.sin(sc.timer * 8) * 5, 0, Math.PI * 2); ctx.stroke();
            if (spriteReady('ufoBoss')) {
              ctx.drawImage(SPRITES.ufoBoss, -74, -74, 148, 148);
            } else {
              ctx.fillStyle = '#064e3b'; ctx.beginPath(); ctx.ellipse(0, 0, 74, 34, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = '#34d399'; ctx.beginPath(); ctx.arc(0, -6, 22, 0, Math.PI * 2); ctx.fill();
            }
            ctx.font = '900 10px Orbitron, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#6ee7b7';
            ctx.fillText('⚠ ZETA MOTHERSHIP PRIME (DECLOAKING) ⚠', 0, 96);
            ctx.restore();
          }
          topTitle = 'AREA 51 • GROOM LAKE / SECTOR S-4 (EYES ONLY)';
          speaker = sc.timer < 3.4 ? 'UHF 311.0 • HANGAR 18 RADAR' : 'UHF 311.0 • SECTOR S-4 COMMAND';
          portraitKey = sc.timer < 3.4 ? 'ghost' : 'viper';
          speakerColor = '#34d399';
          line = sc.timer < 3.4
            ? '"Massive gravitational spike directly above Sector S-4. Emerald tractor beam locked on the dry lakebed!"'
            : '"EYES ONLY, Maverick. Intercept unknown craft immediately and keep Groom Lake off the evening news!"';
        }
        ctx.restore();

        // Cinematic Letterbox Bars + Pilot Portrait UHF Dialogue Panel + Wrapped Subtitles
        const topBarH = Math.max(38, Math.min(54, H * 0.085));
        const botBarH = Math.max(78, Math.min(104, H * 0.175));
        ctx.fillStyle = 'rgba(2, 6, 23, 0.94)';
        ctx.fillRect(0, 0, W, topBarH);
        ctx.fillRect(0, H - botBarH, W, botBarH);

        // Thin brass/cyan telemetry accent seams on letterbox borders
        ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
        ctx.fillRect(0, topBarH - 1, W, 1);
        ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.fillRect(0, H - botBarH, W, 1);

        // Top theater title (clipped/wrapped safely away from top-right Skip button)
        ctx.font = `900 ${W < 760 ? 10 : 11}px Orbitron, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde047';
        const titleMaxW = Math.max(180, W - 260);
        const titleLines = wrapCanvasText(ctx, topTitle, titleMaxW, 1);
        ctx.fillText(titleLines[0] || topTitle, W * 0.5, topBarH * 0.58);

        // Bottom UHF Dialogue Card centered cleanly inside bottom letterbox
        const cardW = Math.min(760, W - 28);
        const cardX = (W - cardW) * 0.5;
        const portraitSize = Math.max(46, Math.min(62, botBarH - 20));
        const hasPortrait = portraitReady(portraitKey);
        const textLeft = hasPortrait ? cardX + portraitSize + 14 : cardX + 8;
        const textMaxW = Math.max(160, cardX + cardW - textLeft - 8);
        const cardTop = H - botBarH + (botBarH - portraitSize) * 0.5 - 2;

        if (hasPortrait) {
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(cardX, cardTop, portraitSize, portraitSize, 8);
          ctx.clip();
          ctx.drawImage(PORTRAIT_IMGS[portraitKey], cardX, cardTop, portraitSize, portraitSize);
          ctx.restore();
          ctx.strokeStyle = speakerColor;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(cardX, cardTop, portraitSize, portraitSize, 8);
          ctx.stroke();
        }

        // Speaker line + live 4-bar UHF radio equalizer
        ctx.textAlign = 'left';
        ctx.font = `900 ${W < 760 ? 9 : 10}px Orbitron, sans-serif`;
        ctx.fillStyle = speakerColor;
        const speakerY = cardTop + 13;
        ctx.fillText(speaker, textLeft, speakerY);
        const speakerW = ctx.measureText(speaker).width;
        const eqX = Math.min(cardX + cardW - 28, textLeft + speakerW + 10);
        for (let b = 0; b < 4; b++) {
          const bh = 3 + Math.abs(Math.sin(sc.timer * (11 + b * 3.1) + b * 1.3)) * 8;
          ctx.fillStyle = speakerColor;
          ctx.fillRect(eqX + b * 4.5, speakerY - bh + 1, 2.8, bh);
        }

        // Wrapped subtitle lines (never clip off screen on mobile or desktop!)
        const subFontSize = W < 760 ? 11 : 12.5;
        ctx.font = `600 ${subFontSize}px Inter, sans-serif`;
        ctx.fillStyle = '#f8fafc';
        const wrappedLines = wrapCanvasText(ctx, line, textMaxW, 2);
        const lineStep = subFontSize + 5;
        wrappedLines.forEach((wl, idx) => {
          ctx.fillText(wl, textLeft, speakerY + 18 + idx * lineStep);
        });

        // Subtle cutscene timeline progress bar along very bottom edge
        const progress = Math.max(0, Math.min(1, sc.timer / Math.max(0.1, sc.duration)));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.fillRect(0, H - 3, W, 3);
        ctx.fillStyle = speakerColor;
        ctx.fillRect(0, H - 3, W * progress, 3);

        // Smooth cinema fade-in (0.42s) and fade-out (0.32s)
        let fadeAlpha = 0;
        if (sc.timer < 0.42) fadeAlpha = 1 - sc.timer / 0.42;
        else if (sc.timer > sc.duration - 0.32) fadeAlpha = Math.min(1, (sc.timer - (sc.duration - 0.32)) / 0.32);
        if (fadeAlpha > 0.01) {
          ctx.fillStyle = `rgba(2, 6, 23, ${fadeAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, W, H);
        }
      }

      function handleStoryKill(e) {
        if (!state || !state.storyMode || !state.storyMode.active) return;
        const sm = state.storyMode;
        const p = state.player;
        if (sm.missionId === 'm6') {
          if (sm.phase === 1 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 6;
              p.burnCharge = 100; p.aceStreak = Math.max(p.aceStreak, 10); p.superCooldown = 0; checkSuperArmed();
              updateWeaponsHud();
              updateStoryObjHud();
              AudioFX.levelUp();
              queueInstructorNote(
                'viper',
                'UHF 311.0 • SECTOR S-4 COMMAND',
                `"Scouts neutralized—heavy TR-3B Obsidian Cruisers just dropped out of orbit! Hit ★ INVERTED SUPER and clear the Groom Lake perimeter!"`,
                '★ PHASE 2: TR-3B OBSIDIAN CRUISERS ★',
                false
              );
            }
          } else if (sm.phase === 2 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 3;
              updateStoryObjHud();
              spawnStoryM6Boss();
              queueInstructorNote(
                'viper',
                'UHF 311.0 • SECTOR S-4 COMMAND',
                `"Massive radar return directly over Hangar 18—ZETA MOTHERSHIP PRIME! Give it everything you've got, Maverick!"`,
                '★ FINAL COSMIC BOSS: ZETA MOTHERSHIP PRIME ★',
                false
              );
            }
          } else if (sm.phase === 3 && e.isStoryBoss) {
            sm.phase = 4;
            state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
            state.enemyBullets.length = 0;
            updateStoryObjHud();
            AudioFX.playTrack('area51', false);
            AudioFX.superIgnite();
            queueInstructorNote(
              'viper',
              'UHF 311.0 • SECTOR S-4 COMMAND',
              `"Direct hit—the Mothership is breaking up! Unbelievable flying, Maverick. Bring your Tomcat back to Groom Lake Runway 14/32—this never happened."`,
              '★ EPILOGUE RTB: LAND AT GROOM LAKE ★',
              false
            );
          }
          return;
        }
        if (sm.missionId === 'm5') {
          if (sm.phase === 1 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 6;
              p.burnCharge = 100; p.aceStreak = Math.max(p.aceStreak, 10); p.superCooldown = 0; checkSuperArmed();
              updateWeaponsHud();
              updateStoryObjHud();
              AudioFX.levelUp();
              queueInstructorNote(
                'iceman',
                'UHF 243.0 • LT "ICEMAN" — FORMING ON YOUR WING',
                `"Good shooting, Maverick! Their elite Ace flight is diving in—I've got your six, hit your ★ INVERTED SUPER and let's clear the sky!"`,
                '★ PHASE 2: WINGMEN vs. SOVIET ACES ★',
                false
              );
            }
          } else if (sm.phase === 2 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 3;
              updateStoryObjHud();
              spawnStoryM5Boss();
              queueInstructorNote(
                'viper',
                'UHF 255.4 • AIR BOSS — USS ENTERPRISE',
                `"All bandits down, but their flagship cruiser MOSKVA is locking onto the carrier! Drop to the Hard Deck and put her under!"`,
                '★ FINAL FLEET BOSS: CRUISER "MOSKVA" ★',
                false
              );
            }
          } else if (sm.phase === 3 && e.isStoryBoss) {
            sm.phase = 4;
            state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
            state.enemyBullets.length = 0;
            updateStoryObjHud();
            AudioFX.playTrack('ocean', false);
            AudioFX.levelUp();
            queueInstructorNote(
              'iceman',
              'UHF 243.0 • LT "ICEMAN"',
              `"MOSKVA is sinking and the whole squadron is bugging out! You can be my wingman anytime—let's bring it home to USS Enterprise!"`,
              '★ VICTORY RTB: TRAP ON CVN-65 ★',
              false
            );
          }
          return;
        }
        if (sm.missionId === 'm4') {
          if (sm.phase === 1 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 5;
              updateStoryObjHud();
              AudioFX.levelUp();
              queueInstructorNote(
                'viper',
                'UHF 255.4 • NASNI RADAR CONTROL',
                `"Air cover cleared—surface radar shows Soviet frigates and ekranoplans closing on Coronado Beach! Drop to Hard Deck and sink them!"`,
                '★ PHASE 2: COASTAL SURFACE RAIDERS ★',
                false
              );
            }
          } else if (sm.phase === 2 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 3;
              updateStoryObjHud();
              spawnStoryM4Boss();
              queueInstructorNote(
                'viper',
                'UHF 255.4 • NASNI TOWER',
                `"Heavy bogey inbound from Point Loma—Tu-22M3 Backfire-C lining up on the Coronado Bridge! Intercept and splash it!"`,
                '★ BOSS: Tu-22M3 "BACKFIRE-C" ★',
                false
              );
            }
          } else if (sm.phase === 3 && e.isStoryBoss) {
            sm.phase = 4;
            state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
            state.enemyBullets.length = 0;
            updateStoryObjHud();
            AudioFX.playTrack('coronado', false);
            AudioFX.levelUp();
            queueInstructorNote(
              'viper',
              'UHF 255.4 • NASNI TOWER',
              `"Splash one Backfire! San Diego is safe—lights are up on Runway 18/36, fly the PAPI lights home!"`,
              '★ NIGHT PAPI RECOVERY: NAS NORTH ISLAND ★',
              false
            );
          }
          return;
        }
        if (sm.missionId === 'm3') {
          if (sm.phase === 1 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 6;
              updateStoryObjHud();
              AudioFX.levelUp();
              queueInstructorNote(
                'viper',
                'UHF 255.4 • CDR "VIPER" — TOP GUN CO',
                `"Good canyon flying—now check your six at Angels 20! Aggressor high cover just bounced you from the sun!"`,
                '★ PHASE 2: HIGH-ALTITUDE AMBUSH ★',
                false
              );
            }
          } else if (sm.phase === 2 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 3;
              updateStoryObjHud();
              spawnStoryM3Boss();
              queueInstructorNote(
                'viper',
                'UHF 255.4 • CDR "VIPER" — TOP GUN CO',
                `"Fights on, Maverick! Let's see if you've got what it takes to fly with the best of the best!"`,
                '★ GRADUATION DUEL: CDR "VIPER" ★',
                false
              );
            }
          } else if (sm.phase === 3 && e.isStoryBoss) {
            sm.phase = 4;
            state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
            state.enemyBullets.length = 0;
            updateStoryObjHud();
            AudioFX.playTrack('chinalake', false);
            AudioFX.levelUp();
            queueInstructorNote(
              'viper',
              'UHF 255.4 • CDR "VIPER" — TOP GUN CO',
              `"Knock it off! Hell of a hop, Maverick—your old man would've been proud. Bring her home to China Lake runway!"`,
              '★ RTB: LAND AT NAWS CHINA LAKE ★',
              false
            );
          }
          return;
        }
        if (sm.missionId === 'm2') {
          if (sm.phase === 1 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 2; sm.phaseKills = 0; sm.phaseTarget = 5;
              updateStoryObjHud();
              AudioFX.levelUp();
              queueInstructorNote(
                'hollywood',
                'UHF 255.4 • LCDR "JESTER" — AGGRESSOR LEAD',
                `"Not bad, rookie—now let's see how you handle low-altitude energy fighting! Dropping to the Hard Deck—come get us if you dare!"`,
                '★ PHASE 2: JESTER\'S HARD DECK BAIT ★',
                false
              );
            }
          } else if (sm.phase === 2 && !e.isStoryBoss) {
            sm.phaseKills++;
            updateStoryObjHud();
            if (sm.phaseKills >= sm.phaseTarget) {
              sm.phase = 3;
              updateStoryObjHud();
              spawnStoryM2Boss();
              queueInstructorNote(
                'hollywood',
                'UHF 255.4 • LCDR "JESTER" — AGGRESSOR LEAD',
                `"That's enough warm-up, Maverick—Jester's on your tail! Show me what got you sent to Top Gun!"`,
                '★ INSTRUCTOR DUEL: LCDR "JESTER" ★',
                false
              );
            }
          } else if (sm.phase === 3 && e.isStoryBoss) {
            sm.phase = 4;
            state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
            state.enemyBullets.length = 0;
            updateStoryObjHud();
            AudioFX.playTrack('miramar', false);
            AudioFX.levelUp();
            queueInstructorNote(
              'viper',
              'UHF 255.4 • CDR "VIPER" — TOP GUN CO',
              `"Knock it off! Jester's out—hell of a gun solution, Maverick! Bring your Tomcat back to NAS Miramar Runway 24R."`,
              '★ RTB: LAND AT NAS MIRAMAR ★',
              false
            );
          }
          return;
        }
        if (sm.phase === 1 && !e.isStoryBoss) {
          sm.phaseKills++;
          updateStoryObjHud();
          if (sm.phaseKills >= sm.phaseTarget) {
            sm.phase = 2;
            sm.phaseKills = 0;
            sm.phaseTarget = 4;
            sm.spawnTimer = 1.0;
            p.weapons.vulcan = Math.max(p.weapons.vulcan, 3);
            p.weapons.sparrow = Math.max(p.weapons.sparrow, 2);
            p.burnCharge = 100;
            p.aceStreak = Math.max(p.aceStreak, 10);
            checkSuperArmed();
            updateWeaponsHud();
            updateStoryObjHud();
            AudioFX.levelUp();
            queueInstructorNote(
              'maverick',
              'UHF 243.0 • LTJG "MAVERICK" & "GOOSE"',
              '"He\'s right above us! AIM-7M Sparrows armed & INVERTED SUPER IS READY (SPACE)! Let\'s go inverted, keep up foreign relations, and splash these 4 MiG-28 Aces!"',
              '★ SCRIPTED UPGRADE: +VULCAN, +AIM-7M SPARROW & INVERTED ARMED! ★',
              true
            );
          }
        } else if (sm.phase === 2 && !e.isStoryBoss) {
          sm.phaseKills++;
          updateStoryObjHud();
          if (sm.phaseKills >= sm.phaseTarget) {
            sm.phase = 3;
            updateStoryObjHud();
            spawnStoryM1Boss();
            queueInstructorNote(
              'iceman',
              'UHF 255.4 • AIR BOSS — USS ENTERPRISE',
              '"Warning! MiG-28 Squadron Commander RED BARON-1 just crossed the line! Splash the lead bogey and clear the sky for Cougar!"',
              '★ BOSS ENGAGEMENT: MiG-28 LEAD "RED BARON-1" ★',
              false
            );
          }
        } else if (sm.phase === 3 && e.isStoryBoss) {
          sm.phase = 4;
          state.enemies.forEach(en => { if (en.hp > 0) en.fleeing = true; });
          state.enemyBullets.length = 0;
          // Spawn Cougar's shaken F-14 nearby so you literally escort him back to USS Enterprise!
          sm.cougar = { x: p.x + 90, y: p.y - 60, heading: Math.atan2(-p.y, -p.x) };
          sm.cougarLanded = false;
          updateStoryObjHud();
          AudioFX.playTrack(getCurrentMap().theme, false);
          queueInstructorNote(
            'viper',
            'UHF 243.0 • LTJG "MAVERICK" (ESCORTING COUGAR)',
            '"Splash one Red Baron! Cougar\'s shaken up and low on fuel—form up on him and talk him back aboard USS Enterprise first, then trap the 3-wire!"',
            '★ OBJECTIVE: ESCORT COUGAR TO USS ENTERPRISE CVN-65 ★',
            false
          );
        }
      }

      function updateStoryMode(dt) {
        if (!state || !state.storyMode || !state.storyMode.active) return;
        const sm = state.storyMode;
        sm.elapsed = (sm.elapsed || 0) + dt;
        const p = state.player;
        if (sm.missionId === 'm6') {
          if (sm.phase === 1 || sm.phase === 2) {
            const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
            sm.spawnTimer -= dt;
            const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
            if (sm.spawnTimer <= 0 && remaining > 0 && alive < 4) {
              sm.spawnTimer = sm.phase === 1 ? 0.95 : 0.85;
              if (sm.phase === 1) spawnStoryEnemy('ufo_scout', 400, 540, 1);
              else spawnStoryEnemy('ufo_heavy', 400, 540, Math.random() < 0.65 ? 1 : 0);
            }
          } else if (sm.phase === 4 && !sm.completed) {
            if (Math.hypot(p.x, p.y) < 220) completeStoryMission6();
          }
          return;
        }
        if (sm.missionId === 'm5') {
          if (sm.iceman) {
            const { fireTarget } = stepIcemanWingman(sm.iceman, p, state.enemies, sm.phase, dt);
            if (fireTarget && fireTarget.hp > 0) {
              const ic = sm.iceman;
              const perpX = Math.cos(ic.heading + Math.PI / 2) * 8;
              const perpY = Math.sin(ic.heading + Math.PI / 2) * 8;
              pushTracer(ic.x + perpX, ic.y + perpY, fireTarget.x, fireTarget.y, '#38bdf8', 2.4, 1, 0.14);
              pushTracer(ic.x - perpX, ic.y - perpY, fireTarget.x, fireTarget.y, '#fde047', 1.8, 1, 0.12);
              damageEnemy(fireTarget, 28, false, 'gun');
            }
          }
          if (sm.phase === 1 || sm.phase === 2) {
            const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
            sm.spawnTimer -= dt;
            const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
            if (sm.spawnTimer <= 0 && remaining > 0 && alive < 4) {
              sm.spawnTimer = sm.phase === 1 ? 0.95 : 0.85;
              if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.55 ? 'mig' : 'flanker', 390, 530, 1);
              else spawnStoryEnemy(Math.random() < 0.5 ? 'ace' : 'berkut', 400, 540, 1);
            }
          } else if (sm.phase === 4 && !sm.completed) {
            if (Math.hypot(p.x, p.y) < 210) completeStoryMission5();
          }
          return;
        }
        if (sm.missionId === 'm4') {
          if (sm.phase === 1 || sm.phase === 2) {
            const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
            sm.spawnTimer -= dt;
            const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
            if (sm.spawnTimer <= 0 && remaining > 0 && alive < 3) {
              sm.spawnTimer = sm.phase === 1 ? 1.05 : 0.95;
              if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.5 ? 'flanker' : 'foxhound', 400, 540, 1);
              else spawnStoryEnemy(Math.random() < 0.45 ? 'frigate' : (Math.random() < 0.75 ? 'ekranoplan' : 'ka50'), 380, 520, 0);
            }
          } else if (sm.phase === 4 && !sm.completed) {
            if (Math.hypot(p.x, p.y) < 210) completeStoryMission4();
          }
          return;
        }
        if (sm.missionId === 'm3') {
          if (sm.phase === 1 || sm.phase === 2) {
            const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
            sm.spawnTimer -= dt;
            const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
            if (sm.spawnTimer <= 0 && remaining > 0 && alive < 3) {
              sm.spawnTimer = sm.phase === 1 ? 1.1 : 1.0;
              if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.5 ? 'frogfoot' : 'hind', 390, 520, 0);
              else spawnStoryEnemy(Math.random() < 0.5 ? 'flanker' : 'foxhound', 410, 540, 1);
            }
          } else if (sm.phase === 4 && !sm.completed) {
            if (Math.hypot(p.x, p.y) < 210) completeStoryMission3();
          }
          return;
        }
        if (sm.missionId === 'm2') {
          if (sm.phase === 1 || sm.phase === 2) {
            const alive = countLivingEnemies(state.enemies, { excludeFleeing: true });
            sm.spawnTimer -= dt;
            const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills - alive);
            if (sm.spawnTimer <= 0 && remaining > 0 && alive < 3) {
              sm.spawnTimer = sm.phase === 1 ? 1.15 : 1.05;
              if (sm.phase === 1) spawnStoryEnemy(Math.random() < 0.5 ? 'flogger' : 'fishbed', 400, 540, 1);
              else spawnStoryEnemy(Math.random() < 0.5 ? 'flogger' : 'frogfoot', 380, 520, 0);
            }
          } else if (sm.phase === 4 && !sm.completed) {
            if (Math.hypot(p.x, p.y) < 210) completeStoryMission2();
          }
          return;
        }
        if (sm.phase === 1 || sm.phase === 2) {
          const alive = countLivingEnemies(state.enemies);
          const remaining = Math.max(0, sm.phaseTarget - sm.phaseKills);
          sm.spawnTimer -= dt;
          if (sm.spawnTimer <= 0 && alive < Math.min(3, remaining)) {
            sm.spawnTimer = sm.phase === 1 ? 1.2 : 1.05;
            spawnStoryEnemy(sm.phase === 2 ? 'ace' : 'mig');
          }
        } else if (sm.phase === 4 && !sm.completed) {
          // Move Cougar smoothly toward USS Enterprise (0, 0) once player is near or guiding him!
          if (sm.cougar && !sm.cougarLanded) {
            const c = sm.cougar;
            const dHome = Math.hypot(c.x, c.y);
            if (dHome < 120) {
              sm.cougarLanded = true;
              updateStoryObjHud();
              AudioFX.levelUp();
              showBanner('✓ COUGAR TRAPPED THE 3-WIRE! NOW BRING YOUR F-14 HOME, MAVERICK!', 'border-emerald-400 text-emerald-200');
            } else {
              const ang = Math.atan2(-c.y, -c.x);
              c.heading = ang;
              const dPlayer = Math.hypot(p.x - c.x, p.y - c.y);
              const cSpd = dPlayer < 420 ? 195 : 115;
              c.x += Math.cos(ang) * cSpd * dt;
              c.y += Math.sin(ang) * cSpd * dt;
            }
          }
          // Complete Mission 1 when Cougar is safe on deck and Maverick traps USS Enterprise!
          if (sm.cougarLanded && Math.hypot(p.x, p.y) < 200) {
            completeStoryMission1();
          }
        }
      }

      function completeStoryMission1() {
        if (!state || !state.storyMode || state.storyMode.completed) return;
        state.storyMode.completed = true;
        state.mode = 'story_complete';
        const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m1', 250);

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.levelUp();

        showStoryResultModal({
          badge: '★ STORY MISSION 1 ACCOMPLISHED ★',
          rank: grade,
          title: 'ORDERS TO MIRAMAR: TOP GUN!',
          desc: 'You talked Cougar safely onto the 3-wire and brought your Tomcat home. Stinger just handed you orders to Naval Fighter Weapons School. Time to fire up your Kawasaki GPZ900R Ninja!',
          stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 250} XP`,
          primaryText: 'PLAY MINI-GAME: GPZ900R RUNWAY SPRINT ▶',
          onPrimary: () => startNinjaMiniGame(),
          replayText: '↺ REPLAY MISSION 1',
          onReplay: () => startStoryMission1()
        });
      }

      function startStoryMissionById(id) {
        if (id === 'm6') return startStoryMission6();
        if (id === 'm5') return startStoryMission5();
        if (id === 'm4') return startStoryMission4();
        if (id === 'm3') return startStoryMission3();
        if (id === 'm2') return startStoryMission2();
        return startStoryMission1();
      }

      function spawnStoryM4Boss() {
        const p = state.player;
        const ang = p.heading;
        const bx = p.x + Math.cos(ang) * 500;
        const by = p.y + Math.sin(ang) * 500;
        const cfg = {
          key: 'backfire',
          bossMusic: 'boss_air2',
          title: 'COASTAL STRIKER • Tu-22M3 "BACKFIRE-C"',
          shortName: 'Tu-22M3 "BACKFIRE-C"',
          sprite: 'backfire',
          hp: 6200, speed: 102, r: 54, drawSize: 158, fireRate: 1.06,
          killsNeeded: 0, score: 8200, xp: 260, crDrop: 420, intelDrop: 3, partDrop: 3
        };
        state.enemies.push({
          id: ++enemyUid, type: 'boss', bossKey: 'backfire', bossStageLvl: 2,
          bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
          x: bx, y: by, plane: 1,
          hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
          fireRate: cfg.fireRate, fireTimer: 1.1, bossPhase: 1, phaseTimer: 0,
          maneuver: 'orbit', turnSign: 1,
          score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
          angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.7
        });
        AudioFX.playTrack('boss_air2', true);
        showBanner('★ RED ALERT: Tu-22M3 "BACKFIRE-C" INBOUND ON CORONADO BRIDGE! ★', 'border-rose-500 text-rose-200');
      }

      function startStoryMission4() {
        hideAllMajorOverlays();
        profileStore.selectedPilot = 'maverick';
        selectedPilotCfgCache = null;
        profile = profileStore.profiles['maverick'] || defaultPilotRecord();
        profileStore.profiles['maverick'] = profile;
        profile.selectedAircraft = 'f14';
        selectedMapIdx = 1; // Level 2: Coronado Island — NAS North Island!

        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();

        state = createInitialState('catshot');
        state.isNightOps = true; // Forced Midnight Ops over illuminated San Diego Bay!
        const p = state.player;
        p.x = 0; p.y = -10;
        p.heading = -Math.PI / 2;
        p.plane = 1; p.visualPlane = 1;
        p.weapons.vulcan = 3;
        p.weapons.sidewinder = 3;
        p.weapons.sparrow = 2;
        p.weapons.phoenix = 1;
        p.weapons.flares = 2;
        p.weapons.afterburner = 2;
        p.hp = p.maxHp;
        p.fuel = p.maxFuel;
        p.invuln = 3.5;

        state.storyMode = {
          active: true,
          missionId: 'm4',
          phase: 1,
          phaseKills: 0,
          phaseTarget: 7,
          spawnTimer: 1.45,
          completed: false
        };
        state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
        state.launchTimer = 1.2;
        state.trapGrace = 4.5;

        AudioFX.playTrack('coronado', false);
        startMissionIntroCutscene('m4', () => {
          showBanner('★ MIDNIGHT SCRAMBLE AT NAS NORTH ISLAND — HIT SPACE / TAP TO LAUNCH! ★', 'border-sky-400 text-sky-200');
          queueInstructorNote(
            'viper',
            'UHF 255.4 • NASNI TOWER — MIDNIGHT ALERT',
            `"This is not a drill, Maverick! Unidentified Soviet fighters and amphibious raiders just crossed the 12-mile line off Coronado Beach. Defend San Diego Bay!"`,
            '★ STORY MISSION 4: THE CORONADO LINE (NIGHT OPS) ★',
            false
          );
        });
      }

      function completeStoryMission4() {
        if (!state || !state.storyMode || state.storyMode.completed) return;
        state.storyMode.completed = true;
        state.mode = 'story_complete';
        const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m4', 400);

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.levelUp();

        showStoryResultModal({
          badge: '★ STORY MISSION 4 ACCOMPLISHED ★',
          rank: grade,
          title: 'CORONADO LINE HELD: FLEET ALERT!',
          desc: 'San Diego Bay is safe and you nailed the midnight PAPI touchdown! Flash traffic just came in from the Indian Ocean: USS Enterprise is under attack and Iceman needs immediate backup!',
          stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 400} XP`,
          primaryText: 'NEXT: MISSION 5 (INDIAN OCEAN CRISIS) ▶',
          onPrimary: () => startStoryMission5(),
          replayText: '↺ REPLAY MISSION 4',
          onReplay: () => startStoryMission4()
        });
      }

      function spawnStoryM5Boss() {
        const p = state.player;
        const ang = p.heading;
        const bx = p.x + Math.cos(ang) * 510;
        const by = p.y + Math.sin(ang) * 510;
        const cfg = {
          key: 'moskva',
          bossMusic: 'boss_naval3',
          title: 'SOVIET FLAGSHIP • SLAVA-CLASS CRUISER "MOSKVA"',
          shortName: 'CRUISER "MOSKVA"',
          sprite: 'moskva',
          isSurface: true, isNaval: true,
          hp: 7600, speed: 46, r: 58, drawSize: 220, fireRate: 0.90,
          killsNeeded: 0, score: 11500, xp: 340, crDrop: 550, intelDrop: 4, partDrop: 4
        };
        state.enemies.push({
          id: ++enemyUid, type: 'boss', bossKey: 'moskva', bossStageLvl: 3,
          bossCfg: cfg, isSurface: true, isNaval: true, isStoryBoss: true,
          x: bx, y: by, plane: 0,
          hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
          fireRate: cfg.fireRate, fireTimer: 1.05, bossPhase: 1, phaseTimer: 0,
          maneuver: 'orbit', turnSign: 1,
          score: cfg.score, xp: cfg.xp, emblemDrop: 0.6,
          angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.9
        });
        AudioFX.playTrack('boss_naval3', true);
        showBanner('★ SOVIET FLAGSHIP SPOTTED: SLAVA-CLASS CRUISER "MOSKVA" ON HARD DECK! ★', 'border-rose-500 text-rose-200');
      }

      function startStoryMission5() {
        hideAllMajorOverlays();
        profileStore.selectedPilot = 'maverick';
        selectedPilotCfgCache = null;
        profile = profileStore.profiles['maverick'] || defaultPilotRecord();
        profileStore.profiles['maverick'] = profile;
        profile.selectedAircraft = 'f14';
        selectedMapIdx = 0; // Level 1: Indian Ocean — USS Enterprise CVN-65!

        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();

        state = createInitialState('catshot');
        state.isNightOps = false;
        const p = state.player;
        p.x = 0; p.y = -10;
        p.heading = -Math.PI / 2;
        p.plane = 1; p.visualPlane = 1;
        p.weapons.vulcan = 4;
        p.weapons.sidewinder = 3;
        p.weapons.sparrow = 3;
        p.weapons.phoenix = 2;
        p.weapons.flares = 2;
        p.weapons.afterburner = 2;
        p.hp = p.maxHp;
        p.fuel = p.maxFuel;
        p.invuln = 3.5;

        state.storyMode = {
          active: true,
          missionId: 'm5',
          phase: 1,
          phaseKills: 0,
          phaseTarget: 8,
          spawnTimer: 1.35,
          completed: false,
          iceman: { x: 88, y: -140, heading: -Math.PI / 2, fireCd: 0.45, abOn: true, orbitAngle: 0 }
        };
        state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
        state.launchTimer = 1.2;
        state.trapGrace = 4.5;

        AudioFX.playTrack('ocean', false);
        startMissionIntroCutscene('m5', () => {
          showBanner('★ CRISIS ALERT 5 • LAUNCH OFF CVN-65 TO RELIEVE ICEMAN! ★', 'border-amber-400 text-amber-200');
          queueInstructorNote(
            'iceman',
            'UHF 243.0 • LT "ICEMAN" • ENGAGED 6-ON-1',
            `"Hollywood's hit and I've got six MiGs on my tail! Maverick, get off that catapult and get in here, I need a wingman NOW!"`,
            '★ STORY MISSION 5: CRISIS IN THE INDIAN OCEAN ★',
            false
          );
        });
      }

      function completeStoryMission5() {
        if (!state || !state.storyMode || state.storyMode.completed) return;
        state.storyMode.completed = true;
        state.mode = 'story_complete';
        const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m5', 500);

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.levelUp();

        showStoryResultModal({
          badge: '★ STORY MISSION 5 ACCOMPLISHED ★',
          rank: grade,
          title: 'YOU CAN BE MY WINGMAN ANYTIME!',
          desc: 'The Soviet fleet is retreating and the whole flight deck is cheering! Wait: ONI just handed you a sealed black envelope with coordinates for Groom Lake, Nevada. Final Epilogue unlocked!',
          stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 500} XP`,
          primaryText: 'NEXT: FINAL EPILOGUE (GROOM LAKE) ▶',
          onPrimary: () => startStoryMission6(),
          replayText: '↺ REPLAY MISSION 5',
          onReplay: () => startStoryMission5()
        });
      }

      function spawnStoryM3Boss() {
        const p = state.player;
        const ang = p.heading;
        const bx = p.x + Math.cos(ang) * 480;
        const by = p.y + Math.sin(ang) * 480;
        const cfg = {
          key: 'firefox',
          bossMusic: 'boss_air3',
          title: 'NFWS COMMANDER • CDR "VIPER" (AGGRESSOR CO)',
          shortName: 'CDR "VIPER"',
          sprite: 'berkut',
          hp: 5200, speed: 162, r: 46, drawSize: 132, fireRate: 0.96,
          killsNeeded: 0, score: 6800, xp: 220, crDrop: 360, intelDrop: 2, partDrop: 3
        };
        state.enemies.push({
          id: ++enemyUid, type: 'boss', bossKey: 'firefox', bossStageLvl: 3,
          bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
          x: bx, y: by, plane: 1,
          hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
          fireRate: cfg.fireRate, fireTimer: 1.1, bossPhase: 1, phaseTimer: 0,
          maneuver: 'orbit', turnSign: 1,
          score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
          angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.6
        });
        AudioFX.playTrack('boss_air3', true);
        showBanner('★ TOP GUN CO INBOUND: CDR "VIPER" IS ON YOUR SIX! ★', 'border-rose-400 text-rose-200');
      }

      function startStoryMission3() {
        hideAllMajorOverlays();
        profileStore.selectedPilot = 'maverick';
        selectedPilotCfgCache = null;
        profile = profileStore.profiles['maverick'] || defaultPilotRecord();
        profileStore.profiles['maverick'] = profile;
        profile.selectedAircraft = 'f14';
        selectedMapIdx = 4; // NAWS China Lake — Mojave Canyon Range!

        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();

        state = createInitialState('catshot');
        state.isNightOps = false;
        const p = state.player;
        p.x = 0; p.y = -10;
        p.heading = -Math.PI / 2;
        p.plane = 0; p.visualPlane = 0;
        p.weapons.vulcan = 3;
        p.weapons.sidewinder = 2;
        p.weapons.sparrow = 2;
        p.weapons.phoenix = 0;
        p.weapons.flares = 2;
        p.weapons.afterburner = 2;
        p.hp = p.maxHp;
        p.fuel = p.maxFuel;
        p.invuln = 3.5;

        state.storyMode = {
          active: true,
          missionId: 'm3',
          phase: 1,
          phaseKills: 0,
          phaseTarget: 7,
          spawnTimer: 1.5,
          completed: false
        };
        state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
        state.launchTimer = 1.2;
        state.trapGrace = 4.5;

        AudioFX.playTrack('chinalake', false);
        startMissionIntroCutscene('m3', () => {
          showBanner('★ MOJAVE GRADUATION HOP — HIT SPACE / TAP TO LAUNCH! ★', 'border-amber-400 text-amber-200');
          queueInstructorNote(
            'viper',
            'UHF 255.4 • CDR "VIPER" — TOP GUN CO',
            `"Today's the graduation hop in the Mojave range, Maverick. Start low on the Hard Deck through the canyon—then watch the sun, because I'm coming down after you myself."`,
            '★ STORY MISSION 3: VIPER\'S CANYON ★',
            false
          );
        });
      }

      function completeStoryMission3() {
        if (!state || !state.storyMode || state.storyMode.completed) return;
        state.storyMode.completed = true;
        state.mode = 'story_complete';
        const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m3', 350);

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.levelUp();

        showStoryResultModal({
          badge: '★ STORY MISSION 3 ACCOMPLISHED ★',
          rank: grade,
          title: 'TOP GUN GRADUATE: VIPER SALUTES!',
          desc: "You survived Viper's canyon bounce and beat the CO himself! The whole class is celebrating at the Miramar Officers' Club. Time to hit the jukebox!",
          stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 350} XP`,
          primaryText: 'PLAY MINI-GAME: O-CLUB RHYTHM ▶',
          onPrimary: () => startOClubMiniGame(),
          replayText: '↺ REPLAY MISSION 3',
          onReplay: () => startStoryMission3()
        });
      }

      function spawnStoryM2Boss() {
        const p = state.player;
        const ang = p.heading;
        const bx = p.x + Math.cos(ang) * 470;
        const by = p.y + Math.sin(ang) * 470;
        const cfg = {
          key: 'foxbat',
          bossMusic: 'boss_air2',
          title: 'NFWS INSTRUCTOR • LCDR "JESTER" (AGGRESSOR LEAD)',
          shortName: 'LCDR "JESTER"',
          sprite: 'flanker',
          hp: 4200, speed: 146, r: 44, drawSize: 126, fireRate: 1.04,
          killsNeeded: 0, score: 5200, xp: 180, crDrop: 300, intelDrop: 2, partDrop: 2
        };
        state.enemies.push({
          id: ++enemyUid, type: 'boss', bossKey: 'foxbat', bossStageLvl: 2,
          bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
          x: bx, y: by, plane: 1,
          hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
          fireRate: cfg.fireRate, fireTimer: 1.15, bossPhase: 1, phaseTimer: 0,
          maneuver: 'orbit', turnSign: 1,
          score: cfg.score, xp: cfg.xp, emblemDrop: 0.5,
          angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 1.5
        });
        AudioFX.playTrack('boss_air2', true);
        showBanner('★ INSTRUCTOR DUEL: LCDR "JESTER" JUST ROLLED IN ON YOUR SIX! ★', 'border-amber-400 text-amber-200');
      }

      function startStoryMission2() {
        hideAllMajorOverlays();
        profileStore.selectedPilot = 'maverick';
        selectedPilotCfgCache = null;
        profile = profileStore.profiles['maverick'] || defaultPilotRecord();
        profileStore.profiles['maverick'] = profile;
        profile.selectedAircraft = 'f14';
        selectedMapIdx = 2; // Level 3: NAS Miramar — Fightertown USA!

        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();

        state = createInitialState('catshot');
        state.isNightOps = false;
        const p = state.player;
        p.x = 0; p.y = -10;
        p.heading = -Math.PI / 2;
        p.plane = 1; p.visualPlane = 1;
        p.weapons.vulcan = 2;
        p.weapons.sidewinder = 2;
        p.weapons.sparrow = 1;
        p.weapons.phoenix = 0;
        p.weapons.flares = 1;
        p.weapons.afterburner = 1;
        p.hp = p.maxHp;
        p.fuel = p.maxFuel;
        p.invuln = 3.5;

        state.storyMode = {
          active: true,
          missionId: 'm2',
          phase: 1,
          phaseKills: 0,
          phaseTarget: 6,
          spawnTimer: 1.6,
          completed: false
        };
        state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
        state.launchTimer = 1.2;
        state.trapGrace = 4.5;

        AudioFX.playTrack('miramar', false);
        startMissionIntroCutscene('m2', () => {
          showBanner('★ NAS MIRAMAR HOP 1 — HIT SPACE / TAP TO SCRAMBLE OFF RUNWAY 24R! ★', 'border-amber-400 text-amber-200');
          queueInstructorNote(
            'viper',
            'UHF 255.4 • CDR "VIPER" — TOP GUN CO',
            `"Welcome to Fightertown USA, Maverick. Today's Hop 1 is live ACM against Jester's Aggressor flight—watch your altitude speed split and don't let him bait you into a sloppy trap!"`,
            '★ STORY MISSION 2: FIGHTERTOWN HOP 1 ★',
            false
          );
        });
      }

      function completeStoryMission2() {
        if (!state || !state.storyMode || state.storyMode.completed) return;
        state.storyMode.completed = true;
        state.mode = 'story_complete';
        const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m2', 300);

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.levelUp();

        showStoryResultModal({
          badge: '★ STORY MISSION 2 ACCOMPLISHED ★',
          rank: grade,
          title: 'JESTER DOWN: HOP 1 VICTORY!',
          desc: 'You beat Jester at his own Hard Deck trap and greased Runway 24R! Iceman & Slider are already talking trash down at the Miramar sand courts. Time for Beach Volleyball!',
          stats: `SCORE: ${state.score.toLocaleString()} • SPLASHES: ${state.kills} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +${cDebrief ? cDebrief.awarded : 300} XP`,
          primaryText: 'PLAY MINI-GAME: MIRAMAR BEACH VOLLEYBALL ▶',
          onPrimary: () => startVolleyballMiniGame(),
          replayText: '↺ REPLAY MISSION 2',
          onReplay: () => startStoryMission2()
        });
      }

      function spawnStoryM6Boss() {
        const p = state.player;
        const ang = p.heading;
        const bx = p.x + Math.cos(ang) * 520;
        const by = p.y + Math.sin(ang) * 520;
        const cfg = {
          key: 'zetaPrime',
          bossMusic: 'boss_air4',
          title: 'FINAL COSMIC BOSS • "ZETA MOTHERSHIP PRIME"',
          shortName: 'ZETA MOTHERSHIP PRIME',
          sprite: 'alien_mothership',
          hp: 9600, speed: 92, r: 78, drawSize: 244, fireRate: 0.72,
          killsNeeded: 0, score: 25000, xp: 550, crDrop: 1000, intelDrop: 6, partDrop: 6
        };
        state.enemies.push({
          id: ++enemyUid, type: 'boss', bossKey: 'zetaPrime', bossStageLvl: 4,
          bossCfg: cfg, isSurface: false, isNaval: false, isStoryBoss: true,
          x: bx, y: by, plane: 1,
          hp: cfg.hp, maxHp: cfg.hp, speed: cfg.speed, r: cfg.r,
          fireRate: cfg.fireRate, fireTimer: 1.0, bossPhase: 1, phaseTimer: 0,
          maneuver: 'orbit', turnSign: 1,
          score: cfg.score, xp: cfg.xp, emblemDrop: 1.0,
          angle: Math.atan2(p.y - by, p.x - bx), hitFlash: 0, lootMult: 2.2
        });
        AudioFX.playTrack('boss_air4', true);
        showBanner('★ EYES ONLY: "ZETA MOTHERSHIP PRIME" DESCENDING OVER HANGAR 18! ★', 'border-emerald-400 text-emerald-200');
      }

      function startStoryMission6() {
        hideAllMajorOverlays();
        profileStore.selectedPilot = 'maverick';
        selectedPilotCfgCache = null;
        profile = profileStore.profiles['maverick'] || defaultPilotRecord();
        profileStore.profiles['maverick'] = profile;
        profile.selectedAircraft = 'f14';
        selectedMapIdx = 5; // Secret Level 6: Groom Lake — Area 51, Nevada!

        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();

        state = createInitialState('catshot');
        state.isNightOps = true; // Midnight Groom Lake Black-Project Ops!
        const p = state.player;
        p.x = 0; p.y = -10;
        p.heading = -Math.PI / 2;
        p.plane = 1; p.visualPlane = 1;
        p.weapons.vulcan = 4;
        p.weapons.sidewinder = 4;
        p.weapons.sparrow = 3;
        p.weapons.phoenix = 3;
        p.weapons.flares = 3;
        p.weapons.afterburner = 3;
        p.hp = p.maxHp;
        p.fuel = p.maxFuel;
        p.invuln = 3.5;

        state.storyMode = {
          active: true,
          missionId: 'm6',
          phase: 1,
          phaseKills: 0,
          phaseTarget: 8,
          spawnTimer: 1.3,
          completed: false
        };
        state.catShot = { rpm: 0.15, dir: 1, timer: 0, fired: false, shooterPose: 0, grade: null };
        state.launchTimer = 1.2;
        state.trapGrace = 4.5;

        AudioFX.playTrack('area51', false);
        startMissionIntroCutscene('m6', () => {
          showBanner('★ EYES ONLY — SCRAMBLE OFF GROOM LAKE RUNWAY 14/32! ★', 'border-emerald-400 text-emerald-200');
          queueInstructorNote(
            'viper',
            'UHF 311.0 • SECTOR S-4 COMMAND (CLASSIFIED)',
            `"Welcome to Groom Lake, Maverick. Whatever just entered Nevada airspace isn't Soviet—your Tomcat's loaded with experimental max-tier ordnance. Intercept and keep it quiet."`,
            '★ FINAL EPILOGUE: GROOM LAKE (AREA 51) ★',
            false
          );
        });
      }

      function completeStoryMission6() {
        if (!state || !state.storyMode || state.storyMode.completed) return;
        state.storyMode.completed = true;
        state.mode = 'story_complete';
        const sp = getStoryProgress();
        sp.campaignCleared = true;
        profile.credits = (profile.credits || 0) + 1000;
        const { grade, hullPct, elapsedStr, cDebrief } = recordStoryMissionClear('m6', 750);
        platformBridge.unlockAchievement('ACH_STORY_CAMPAIGN_COMPLETE');

        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const sh = document.getElementById('storyObjHud');
        if (sh) sh.classList.add('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.superIgnite();

        showStoryResultModal({
          badge: '★ STORY CAMPAIGN COMPLETE • TOPGUN TROPHY UNLOCKED ★',
          rank: grade,
          title: 'CORONADO COWBOYS: LEGENDARY ACE!',
          desc: 'You cleared all 6 Story Missions from the Indian Ocean to Area 51! PERMANENT ARCADE UNLOCK: The TOPGUN TROPHY is now mounted in The Shadowbox. Every Arcade sortie now launches with +1 Permanent Escort Wingman and +12% All-Weapons Damage!',
          stats: `SCORE: ${state.score.toLocaleString()} • HULL: ${hullPct}% • TIME: ${elapsedStr} • +1,000 CR • +${cDebrief ? cDebrief.awarded : 750} XP`,
          primaryText: 'ENTER ARCADE MODE WITH TOPGUN TROPHY ▶',
          onPrimary: () => openArcadeTitle(),
          replayText: '↺ REPLAY EPILOGUE',
          onReplay: () => startStoryMission6()
        });
      }

      // ============================================================
      // RETRO ARCADE MINI-GAME #1: KAWASAKI GPZ900R NINJA RUNWAY SPRINT
      // OutRun / Road-Fighter Throwback alongside a launching F-14A Tomcat!
      // ============================================================
      let ninjaState = null;
      let ninjaTouchSteer = 0;
      let ninjaTouchBoost = false;

      function syncMiniGameTouchHud(mode) {
        ninjaTouchSteer = 0;
        ninjaTouchBoost = false;
        const nh = document.getElementById('ninjaControlsHud');
        const nb = document.getElementById('ninjaBoostBtn');
        const showTouch = isMobileTouchViewport();
        if (nh) {
          if (showTouch && (mode === 'minigame_ninja' || mode === 'minigame_volleyball')) {
            nh.classList.remove('hidden');
          } else {
            nh.classList.add('hidden');
          }
        }
        if (nb) {
          nb.textContent = mode === 'minigame_volleyball' ? '🏐 JUMP / SPIKE' : '⚡ WHEELIE NITRO';
        }
      }

      function startNinjaMiniGame() {
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (!state) state = createInitialState('minigame_ninja');
        state.mode = 'minigame_ninja';
        state.storyMode = null;

        ninjaState = {
          time: 0,
          dist: 0,
          goalDist: 1200,
          bikeX: 0,        // -1.0 (left lane) to +1.0 (right lane)
          bikeVx: 0,
          speed: 78,       // MPH (max ~155 normal, ~195 turbo wheelie!)
          nitro: 100,
          nitroCount: 0,
          boosting: false,
          wheelie: 0,
          hitCooldown: 0,
          shake: 0,
          f14Dist: 35,     // F-14 starts slightly ahead on Runway 24R and accelerates!
          f14Speed: 88,
          f14Lift: 0,
          obstacles: [],
          nitros: [],
          sparks: [],
          spawnTimer: 0.7,
          nitroTimer: 1.4,
          finished: false,
          finishTimer: 0,
          won: false
        };
        syncMiniGameTouchHud('minigame_ninja');
        const ex = document.getElementById('minigameExitBtn');
        if (ex) ex.classList.remove('hidden');
        AudioFX.playTrack('menu', false);
        AudioFX.superIgnite();
      }

      function updateNinjaMiniGame(dt) {
        const ns = ninjaState;
        if (!ns) return;
        ns.time += dt;
        ns.shake = Math.max(0, ns.shake - dt * 22);
        if (ns.hitCooldown > 0) ns.hitCooldown = Math.max(0, ns.hitCooldown - dt);

        // Step exhaust/boost sparks
        for (let i = ns.sparks.length - 1; i >= 0; i--) {
          const sp = ns.sparks[i];
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.life -= dt;
          if (sp.life <= 0) ns.sparks.splice(i, 1);
        }

        if (ns.finished) {
          ns.finishTimer += dt;
          ns.f14Lift = Math.min(1, ns.f14Lift + dt * 0.9);
          if (ns.won && Math.random() < 0.35 && ns.sparks.length < 48) {
            ns.sparks.push({
              x: ns.bikeX + (Math.random() - 0.5) * 0.16,
              y: 0.72 + (Math.random() - 0.5) * 0.08,
              vx: (Math.random() - 0.5) * 0.5,
              vy: -0.35 - Math.random() * 0.35,
              life: 0.45,
              maxLife: 0.45,
              color: Math.random() < 0.5 ? '#fde047' : '#38bdf8'
            });
          }
          if (ns.finishTimer >= 1.55) {
            finishNinjaMiniGame();
          }
          return;
        }

        // Steering input (keyboard + mobile touch buttons + gamepad)
        let steer = ninjaTouchSteer + (gpFrame.connected ? gpFrame.moveX : 0);
        if (keys['ArrowLeft'] || keys['KeyA']) steer -= 1;
        if (keys['ArrowRight'] || keys['KeyD']) steer += 1;
        steer = Math.max(-1, Math.min(1, steer));

        const wantBoost = ninjaTouchBoost || Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || keys['Space'] || keys['ArrowUp'] || keys['KeyW'] || (gpFrame.connected && (gpFrame.held.boost || gpFrame.held.confirm)));
        ns.boosting = wantBoost && ns.nitro > 2 && ns.hitCooldown <= 0;

        if (ns.boosting) {
          ns.nitro = Math.max(0, ns.nitro - 38 * dt);
          ns.wheelie = Math.min(1, ns.wheelie + dt * 7);
          ns.speed += (196 - ns.speed) * Math.min(1, dt * 3.8);
          if (ns.sparks.length < 48 && Math.random() < 0.72) {
            ns.sparks.push({
              x: ns.bikeX + (Math.random() - 0.5) * 0.05,
              y: 0.81,
              vx: (Math.random() - 0.5) * 0.32,
              vy: 0.45 + Math.random() * 0.4,
              life: 0.28,
              maxLife: 0.28,
              color: Math.random() < 0.6 ? '#38bdf8' : '#fde047'
            });
          }
        } else {
          ns.nitro = Math.min(100, ns.nitro + 11 * dt);
          ns.wheelie = Math.max(0, ns.wheelie - dt * 6);
          const targetSpd = ns.hitCooldown > 0 ? 58 : 146;
          ns.speed += (targetSpd - ns.speed) * Math.min(1, dt * 2.2);
        }

        ns.bikeVx += (steer * 2.4 - ns.bikeVx) * Math.min(1, dt * 11);
        ns.bikeX = Math.max(-0.92, Math.min(0.92, ns.bikeX + ns.bikeVx * dt));

        // Advance distance (meters)
        const mps = ns.speed * 0.48;
        ns.dist += mps * dt;

        // Rival F-14A Tomcat accelerates smoothly down parallel Runway 24R!
        const f14Prog = Math.min(1, ns.f14Dist / ns.goalDist);
        ns.f14Speed = 92 + f14Prog * 94;
        ns.f14Dist += ns.f14Speed * 0.48 * dt;
        if (ns.f14Dist > ns.goalDist * 0.92) {
          ns.f14Lift = Math.min(1, (ns.f14Dist - ns.goalDist * 0.92) / (ns.goalDist * 0.12));
        }

        // Spawn road obstacles (JP-5 fuel trucks, flight-line cones, oil slicks)
        ns.spawnTimer -= dt;
        if (ns.spawnTimer <= 0 && ns.dist < ns.goalDist - 90) {
          ns.spawnTimer = 0.58 + Math.random() * 0.42;
          const lanes = [-0.66, 0, 0.66];
          const lane = lanes[Math.floor(Math.random() * 3)];
          const r = Math.random();
          const kind = r < 0.36 ? 'truck' : (r < 0.72 ? 'cones' : 'oil');
          ns.obstacles.push({ lane, y: -0.15, kind, hit: false });
        }

        // Spawn golden NITRO chevrons
        ns.nitroTimer -= dt;
        if (ns.nitroTimer <= 0 && ns.dist < ns.goalDist - 80) {
          ns.nitroTimer = 1.45 + Math.random() * 0.85;
          const lanes = [-0.66, 0, 0.66];
          ns.nitros.push({ lane: lanes[Math.floor(Math.random() * 3)], y: -0.12, got: false });
        }

        const scrollRate = (ns.speed / 130) * 0.95;
        for (let i = ns.obstacles.length - 1; i >= 0; i--) {
          const ob = ns.obstacles[i];
          ob.y += (ob.kind === 'truck' ? scrollRate * 0.72 : scrollRate) * dt;
          if (!ob.hit && Math.abs(ob.y - 0.78) < 0.068 && Math.abs(ob.lane - ns.bikeX) < (ob.kind === 'truck' ? 0.30 : 0.23)) {
            ob.hit = true;
            ns.hitCooldown = 0.55;
            ns.speed = Math.max(52, ns.speed * 0.56);
            ns.shake = 12;
            for (let k = 0; k < 10; k++) {
              ns.sparks.push({
                x: ns.bikeX,
                y: 0.78,
                vx: (Math.random() - 0.5) * 0.9,
                vy: (Math.random() - 0.5) * 0.6,
                life: 0.34,
                maxLife: 0.34,
                color: '#f97316'
              });
            }
            AudioFX.playerHit();
          }
          if (ob.y > 1.2) ns.obstacles.splice(i, 1);
        }

        for (let i = ns.nitros.length - 1; i >= 0; i--) {
          const nt = ns.nitros[i];
          nt.y += scrollRate * dt;
          if (!nt.got && Math.abs(nt.y - 0.78) < 0.075 && Math.abs(nt.lane - ns.bikeX) < 0.28) {
            nt.got = true;
            ns.nitroCount = (ns.nitroCount || 0) + 1;
            ns.nitro = Math.min(100, ns.nitro + 36);
            ns.speed = Math.min(205, ns.speed + 22);
            for (let k = 0; k < 12; k++) {
              ns.sparks.push({
                x: ns.bikeX,
                y: 0.78,
                vx: (Math.random() - 0.5) * 0.75,
                vy: (Math.random() - 0.5) * 0.55,
                life: 0.38,
                maxLife: 0.38,
                color: '#fde047'
              });
            }
            AudioFX.coinLoot(true);
          }
          if (nt.y > 1.2 || nt.got) ns.nitros.splice(i, 1);
        }

        // Check finish line!
        if (ns.dist >= ns.goalDist || ns.f14Dist >= ns.goalDist + 95) {
          ns.finished = true;
          ns.won = ns.dist >= ns.f14Dist;
          ns.finishTimer = 0;
          if (ns.won) AudioFX.levelUp();
          else AudioFX.dodgeBonus();
        }
      }

      function renderNinjaMiniGame() {
        const ns = ninjaState;
        if (!ns) return;
        ctx.save();
        if (ns.shake > 0.2) ctx.translate((Math.random() - 0.5) * ns.shake, (Math.random() - 0.5) * ns.shake);

        // 1986 Miramar Sunset Desert Backdrop + Horizon Mesa Glow
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, '#17123b');
        bgGrad.addColorStop(0.22, '#9a3412');
        bgGrad.addColorStop(0.45, '#c2410c');
        bgGrad.addColorStop(1, '#5c280b');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Warm sunset glow halo near top horizon
        const sunGlow = ctx.createRadialGradient(W * 0.62, 74, 8, W * 0.62, 74, Math.min(W, H) * 0.35);
        sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
        sunGlow.addColorStop(0.45, 'rgba(251, 146, 60, 0.22)');
        sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 54, W, H * 0.45);

        // Layout: Left Desert Shoulder + Perimeter Road + Chain-Link Fence + Parallel Runway 24R + Right Progress Bar
        const roadLeft = Math.max(46, W * 0.11);
        const roadW = Math.min(W * 0.45, 380);
        const roadCenter = roadLeft + roadW * 0.5;
        const fenceX = roadLeft + roadW + 10;
        const rwyLeft = fenceX + 16;
        const rightMargin = 46;
        const rwyW = Math.max(94, W - rwyLeft - rightMargin);
        const rwyCenter = rwyLeft + rwyW * 0.5;

        // Scrolling NAS Miramar Desert Palms & Hangar Silhouettes along Left Shoulder
        const propOff = (ns.dist * 11) % 210;
        for (let y = -160 + propOff; y < H + 160; y += 210) {
          const px = roadLeft * 0.45;
          // Palm tree silhouette
          ctx.save();
          ctx.translate(px, y);
          ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
          ctx.beginPath(); ctx.ellipse(0, 6, 16, 8, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#3f2010';
          ctx.fillRect(-3, -12, 6, 16);
          ctx.fillStyle = '#14532d';
          for (let a = 0; a < 6; a++) {
            const ang = (a / 6) * Math.PI * 2 + 0.3;
            ctx.beginPath();
            ctx.ellipse(Math.cos(ang) * 11, -12 + Math.sin(ang) * 7, 10, 3.2, ang, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          // Hangar / Control Tower silhouette alternating on every other interval
          if (Math.floor((y - propOff) / 210) % 2 === 0 && roadLeft > 64) {
            ctx.save();
            ctx.translate(px - 4, y + 102);
            ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
            ctx.fillRect(-20, -24, 38, 48);
            ctx.fillStyle = 'rgba(251, 191, 36, 0.45)';
            ctx.fillRect(-16, -20, 30, 5);
            ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.fillRect(-14, -8, 26, 4);
            ctx.restore();
          }
        }

        // Scrolling Asphalt Perimeter Road
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(roadLeft, 0, roadW, H);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(roadLeft, 0, 5, H);
        ctx.fillRect(roadLeft + roadW - 5, 0, 5, H);

        // Scrolling Lane Dashes (3 lanes)
        const dashOff = (ns.dist * 14) % 64;
        ctx.fillStyle = 'rgba(253, 224, 71, 0.72)';
        for (let l = 1; l <= 2; l++) {
          const lx = roadLeft + (roadW * l) / 3;
          for (let y = -64 + dashOff; y < H + 64; y += 64) {
            ctx.fillRect(lx - 2, y, 4, 30);
          }
        }

        // High-speed motion streaks on road shoulders above 150 MPH
        if (ns.speed > 150) {
          const streakAlpha = Math.min(0.45, (ns.speed - 150) / 100);
          ctx.strokeStyle = `rgba(224, 242, 254, ${streakAlpha})`;
          ctx.lineWidth = 1.6;
          const stOff = (ns.time * 920) % 120;
          for (let s = 0; s < 8; s++) {
            const sy = ((s * 115 + stOff) % (H + 90)) - 45;
            const sx = (s % 2 === 0) ? roadLeft + 14 + (s * 7) % 24 : roadLeft + roadW - 18 - (s * 5) % 22;
            ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 36); ctx.stroke();
          }
        }

        // Chain-link Perimeter Fence posts scrolling
        ctx.fillStyle = '#475569';
        ctx.fillRect(fenceX, 0, 4, H);
        const postOff = (ns.dist * 14) % 52;
        ctx.fillStyle = '#cbd5e1';
        for (let y = -52 + postOff; y < H + 52; y += 52) {
          ctx.fillRect(fenceX - 2, y, 8, 5);
        }

        // Parallel NAS Miramar Runway 24R
        ctx.fillStyle = '#334155';
        ctx.fillRect(rwyLeft, 0, rwyW, H);
        ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.fillRect(rwyLeft + 4, 0, 4, H);
        ctx.fillRect(rwyLeft + rwyW - 8, 0, 4, H);
        const rDash = (ns.dist * 14) % 90;
        for (let y = -90 + rDash; y < H + 90; y += 90) {
          ctx.fillRect(rwyCenter - 3, y, 6, 42);
        }
        // Subtle runway 24R stencil mark
        ctx.save();
        ctx.fillStyle = 'rgba(248, 250, 252, 0.14)';
        ctx.font = '900 18px Orbitron, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('24R', rwyCenter, H - 24);
        ctx.restore();

        // Checkered Finish Line on Road & Runway as player approaches 1,200m!
        const remM = ns.goalDist - ns.dist;
        if (remM < 120) {
          const fy = H * 0.78 - remM * 7.2;
          if (fy > -40 && fy < H + 40) {
            for (let cx = roadLeft; cx < rwyLeft + rwyW; cx += 16) {
              ctx.fillStyle = ((Math.floor(cx / 16)) % 2 === 0) ? '#ffffff' : '#0f172a';
              ctx.fillRect(cx, fy, 16, 12);
            }
          }
        }

        // Draw Golden NITRO Chevrons with pulsing glow
        const chevPulse = 0.65 + 0.35 * Math.sin(ns.time * 12);
        for (const nt of ns.nitros) {
          const nx = roadCenter + nt.lane * (roadW * 0.44);
          const ny = nt.y * H;
          ctx.save(); ctx.translate(nx, ny);
          ctx.fillStyle = `rgba(250, 204, 21, ${0.14 * chevPulse})`;
          ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
          for (let c = -1; c <= 1; c++) {
            ctx.beginPath();
            ctx.moveTo(-14, c * 9 + 6); ctx.lineTo(0, c * 9 - 5); ctx.lineTo(14, c * 9 + 6);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Draw Road Obstacles
        for (const ob of ns.obstacles) {
          const ox = roadCenter + ob.lane * (roadW * 0.44);
          const oy = ob.y * H;
          ctx.save(); ctx.translate(ox, oy);
          if (ob.kind === 'truck') {
            ctx.fillStyle = 'rgba(2, 6, 23, 0.45)'; ctx.fillRect(-16, -24, 38, 58);
            ctx.fillStyle = '#0f172a'; ctx.fillRect(-19, -28, 38, 58);
            ctx.fillStyle = '#facc15'; ctx.fillRect(-16, -24, 32, 48);
            ctx.fillStyle = '#1e293b'; ctx.fillRect(-13, -18, 26, 11);
            ctx.fillStyle = '#ef4444'; ctx.fillRect(-14, 18, 8, 5); ctx.fillRect(6, 18, 8, 5);
            ctx.fillStyle = '#0f172a'; ctx.font = '900 8px Orbitron, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('JP-5', 0, 5);
          } else if (ob.kind === 'cones') {
            for (const cx of [-12, 0, 12]) {
              ctx.fillStyle = '#f97316';
              ctx.beginPath(); ctx.moveTo(cx, -10); ctx.lineTo(cx - 7, 8); ctx.lineTo(cx + 7, 8); ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - 4, -2, 8, 3);
            }
          } else {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
            ctx.beginPath(); ctx.ellipse(0, 0, 22, 11, 0.15, 0, Math.PI * 2); ctx.fill();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)'; ctx.lineWidth = 2; ctx.stroke();
          }
          ctx.restore();
        }

        // Draw exhaust/boost sparks
        for (const sp of ns.sparks) {
          const sx = roadCenter + sp.x * (roadW * 0.44);
          const sy = sp.y * H;
          ctx.save();
          ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
          ctx.fillStyle = sp.color;
          ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Draw Parallel Launching F-14A Tomcat on Runway 24R!
        const f14RelM = ns.f14Dist - ns.dist;
        const f14Y = H * 0.78 - f14RelM * 4.5;
        if (f14Y > -140 && f14Y < H + 160) {
          ctx.save();
          ctx.translate(rwyCenter, f14Y);
          const fScale = 1 + ns.f14Lift * 0.45;
          ctx.scale(fScale, fScale);
          // Ground shadow offset as it lifts off
          ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
          ctx.beginPath(); ctx.ellipse(10 + ns.f14Lift * 18, 10 + ns.f14Lift * 24, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
          // Twin Afterburner Plumes!
          const flk = 0.75 + Math.sin(ns.time * 48) * 0.25;
          for (const ex of [-11, 11]) {
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath(); ctx.moveTo(ex - 5, 36); ctx.lineTo(ex + 5, 36); ctx.lineTo(ex, 36 + 40 * flk); ctx.closePath(); ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.moveTo(ex - 2.5, 36); ctx.lineTo(ex + 2.5, 36); ctx.lineTo(ex, 36 + 22 * flk); ctx.closePath(); ctx.fill();
          }
          if (spriteReady('f14Swept')) {
            ctx.drawImage(SPRITES.f14Swept, -46, -50, 92, 100);
          } else if (spriteReady('f14')) {
            ctx.drawImage(SPRITES.f14, -46, -50, 92, 100);
          }
          ctx.restore();
        }

        // Draw Maverick's 1986 Red-and-Black Kawasaki GPZ900R Ninja!
        const bx = roadCenter + ns.bikeX * (roadW * 0.44);
        const by = H * 0.78;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(ns.bikeVx * 0.14);
        const wScale = 1 + ns.wheelie * 0.14;
        ctx.scale(wScale, wScale);
        // Bike ground shadow
        ctx.fillStyle = 'rgba(2, 6, 23, 0.44)';
        ctx.beginPath(); ctx.ellipse(3, 5, 11, 24, 0, 0, Math.PI * 2); ctx.fill();
        // Headlight cone
        const hlGrad = ctx.createLinearGradient(0, -18, 0, -110);
        hlGrad.addColorStop(0, 'rgba(254, 249, 195, 0.45)');
        hlGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = hlGrad;
        ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(6, -18); ctx.lineTo(26, -110); ctx.lineTo(-26, -110); ctx.closePath(); ctx.fill();
        // Turbo exhaust flame on wheelie!
        if (ns.boosting) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath(); ctx.moveTo(-5, 24); ctx.lineTo(5, 24); ctx.lineTo(0, 50 + Math.random() * 16); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.moveTo(-2.5, 24); ctx.lineTo(2.5, 24); ctx.lineTo(0, 36 + Math.random() * 8); ctx.closePath(); ctx.fill();
        }
        // Rear & Front Tires
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4.5, -26, 9, 14);
        ctx.fillRect(-5.5, 11, 11, 15);
        // Red & Black GPZ900R Fairing
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(0, -24); ctx.lineTo(9, -8); ctx.lineTo(8, 14); ctx.lineTo(0, 20); ctx.lineTo(-8, 14); ctx.lineTo(-9, -8);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#111827';
        ctx.fillRect(-6, -12, 12, 7);
        // Maverick (Leather Jacket + Aviator Shades + Victory Fist-Pump on Win!)
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.ellipse(0, 2, 8, 9, 0, 0, Math.PI * 2); ctx.fill();
        if (ns.finished && ns.won) {
          const pumpWave = Math.sin(ns.finishTimer * 18) * 3;
          ctx.strokeStyle = '#78350f'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(15, -15 + pumpWave); ctx.stroke();
          ctx.fillStyle = '#f0b27a';
          ctx.beginPath(); ctx.arc(16, -17 + pumpWave, 3.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.arc(0, -3, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-4, -6, 8, 3);
        ctx.restore();

        // Vertical Right-Margin Race Progress Tracker (BIKE vs F-14A -> 1,200m)
        const trkX = W - 24;
        const trkTop = 76;
        const trkBot = isMobileTouchViewport() ? H - 118 : H - 30;
        const trkH = Math.max(80, trkBot - trkTop);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.roundRect(trkX - 11, trkTop - 10, 22, trkH + 20, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.fillRect(trkX - 7, trkTop - 3, 14, 3);
        const bikeP = Math.max(0, Math.min(1, ns.dist / ns.goalDist));
        const jetP = Math.max(0, Math.min(1, ns.f14Dist / ns.goalDist));
        const bikeMarkY = trkBot - bikeP * trkH;
        const jetMarkY = trkBot - jetP * trkH;
        // F-14 cyan dot
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(trkX + 4, jetMarkY, 4.5, 0, Math.PI * 2); ctx.fill();
        // Bike gold dot
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(trkX - 4, bikeMarkY, 4.8, 0, Math.PI * 2); ctx.fill();

        // Retro Arcade Top HUD Strip (cleared of top-left #minigameExitBtn under any camera zoom)
        ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
        ctx.fillRect(0, 0, W, 54);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 54); ctx.lineTo(W, 54); ctx.stroke();

        const leftX = Math.max(148, Math.ceil(136 / Math.max(0.5, camZoom)));
        ctx.font = `900 ${W < 620 ? 11 : 12}px Orbitron, sans-serif`;
        ctx.textAlign = 'left';
        ctx.fillStyle = '#fde047';
        ctx.fillText(`GPZ900R • ${Math.round(ns.speed)} MPH`, leftX, 22);
        ctx.font = `700 ${W < 620 ? 9 : 10}px Orbitron, sans-serif`;
        ctx.fillStyle = '#38bdf8';
        const gap = Math.round(ns.dist - ns.f14Dist);
        ctx.fillText(`DIST: ${Math.min(ns.goalDist, Math.round(ns.dist))}/${ns.goalDist}m  •  VS F-14: ${gap >= 0 ? '+' : ''}${gap}m`, leftX, 41);

        // Nitro Bar (Top Right)
        const nbW = Math.min(132, W * 0.22);
        const nbX = W - nbW - 18;
        ctx.fillStyle = '#0f172a'; ctx.fillRect(nbX, 14, nbW, 12);
        ctx.fillStyle = ns.boosting ? '#f43f5e' : '#38bdf8';
        ctx.fillRect(nbX, 14, nbW * (ns.nitro / 100), 12);
        ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.5; ctx.strokeRect(nbX, 14, nbW, 12);
        ctx.font = '800 9px Orbitron, sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#e2e8f0';
        const _njG = getActiveGlyphs();
        ctx.fillText(_njG.scheme === 'kbm' ? 'NITRO (SHIFT / SPACE)' : `NITRO (${_njG.afterburner} / ${_njG.confirm})`, nbX + nbW, 41);

        if (ns.finished) {
          ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
          ctx.fillRect(0, H * 0.36, W, 92);
          ctx.font = '900 24px Orbitron, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = ns.won ? '#fde047' : '#fb7185';
          ctx.fillText(ns.won ? '★ F-14 OUTRUN! FIST PUMP! ★' : 'F-14 HIT LIFTOFF FIRST!', W * 0.5, H * 0.36 + 54);
        }
        ctx.restore();
      }

      function finishNinjaMiniGame() {
        const ns = ninjaState;
        const won = !!(ns && ns.won);
        syncMiniGameTouchHud(null);
        const ex = document.getElementById('minigameExitBtn');
        if (ex) ex.classList.add('hidden');
        if (state) state.mode = 'title';
        const sp = getStoryProgress();
        const leadDist = ns ? (ns.dist - ns.f14Dist) : 0;
        const grade = computeNinjaGrade({ won, leadDist, nitroCount: ns ? (ns.nitroCount || 0) : 0 });
        sp.mg1Best = pickBestStoryGrade(sp.mg1Best, grade);
        saveProfile();

        showStoryResultModal({
          badge: won ? '★ RUNWAY SPRINT VICTORY ★' : '★ RUNWAY SPRINT COMPLETE ★',
          rank: grade,
          title: won ? 'HIGHWAY TO THE DANGER ZONE!' : 'SO CLOSE: RUN IT BACK!',
          desc: won
            ? 'Maverick pumps his fist as the F-14A roars overhead into the Miramar sunset! Welcome to Fightertown USA.'
            : 'The Tomcat rotated just ahead of your GPZ900R! Hit those golden Nitro chevrons and pop Turbo Wheelies to beat it to liftoff!',
          stats: `TOP RUN: 1,200m • VS F-14 MARGIN: ${Math.round(leadDist)}m • NITROS: ${ns ? (ns.nitroCount || 0) : 0} • RANK: ${grade}`,
          primaryText: 'NEXT: MISSION 2 (FIGHTERTOWN HOP 1) ▶',
          onPrimary: () => startStoryMission2(),
          replayText: '↺ RACE AGAIN',
          onReplay: () => startNinjaMiniGame()
        });
      }

      // ============================================================
      // RETRO ARCADE MINI-GAME #2: MIRAMAR BEACH VOLLEYBALL (2v2)
      // Maverick & Goose vs. Iceman & Slider — First to 5 Points!
      // ============================================================
      let vballState = null;

      function startVolleyballMiniGame() {
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (!state) state = createInitialState('minigame_volleyball');
        state.mode = 'minigame_volleyball';
        state.storyMode = null;

        vballState = {
          time: 0,
          scoreL: 0, scoreR: 0, goalPts: 5,
          spikes: 0,
          puffs: [],
          serveTimer: 0.9, serveSide: -1,
          mav: { x: -0.45, y: 0, vy: 0, hitAnim: 0, facing: 1 },
          goose: { x: -0.78, y: 0, vy: 0, hitAnim: 0, facing: 1 },
          ice: { x: 0.45, y: 0, vy: 0, hitAnim: 0, facing: -1 },
          slider: { x: 0.78, y: 0, vy: 0, hitAnim: 0, facing: -1 },
          ball: { x: -0.45, y: 0.55, vx: 0, vy: 0, spin: 0, spike: false, trail: [] },
          banner: 'FIRST TO 5! A/D MOVE • SPACE/W JUMP & POWER SPIKE!',
          bannerTimer: 2.8,
          shake: 0,
          finished: false,
          finishTimer: 0
        };
        syncMiniGameTouchHud('minigame_volleyball');
        const ex = document.getElementById('minigameExitBtn');
        if (ex) ex.classList.remove('hidden');
        AudioFX.playTrack('miramar', false);
        AudioFX.armed();
      }

      function spawnVballPuff(vs, nx, ny, color, count = 6) {
        if (!vs || !vs.puffs) return;
        for (let i = 0; i < count && vs.puffs.length < 48; i++) {
          vs.puffs.push({
            x: nx + (Math.random() - 0.5) * 0.04,
            y: ny,
            vx: (Math.random() - 0.5) * 0.55,
            vy: 0.18 + Math.random() * 0.35,
            r: 3 + Math.random() * 4,
            life: 0.38,
            maxLife: 0.38,
            color
          });
        }
      }

      function updateVolleyballMiniGame(dt) {
        const vs = vballState;
        if (!vs) return;
        vs.time += dt;
        if (vs.shake > 0) vs.shake = Math.max(0, vs.shake - dt * 28);
        if (vs.bannerTimer > 0) vs.bannerTimer = Math.max(0, vs.bannerTimer - dt);
        for (let i = vs.puffs.length - 1; i >= 0; i--) {
          const pf = vs.puffs[i];
          pf.x += pf.vx * dt;
          pf.y += pf.vy * dt;
          pf.vy -= 0.9 * dt;
          pf.life -= dt;
          if (pf.life <= 0) vs.puffs.splice(i, 1);
        }
        if (vs.finished) {
          vs.finishTimer -= dt;
          if (vs.finishTimer <= 0) finishVolleyballMiniGame();
          return;
        }

        const rawSteer = (keys['ArrowRight'] || keys['KeyD'] ? 1 : 0) - (keys['ArrowLeft'] || keys['KeyA'] ? 1 : 0) + ninjaTouchSteer + (gpFrame.connected ? gpFrame.moveX : 0);
        const steer = Math.max(-1, Math.min(1, rawSteer));
        const wantJump = !!(keys['Space'] || keys['KeyW'] || keys['ArrowUp'] || ninjaTouchBoost || (gpFrame.connected && (gpFrame.held.jump || gpFrame.held.boost || gpFrame.pressed.confirm)));
        vs.mav.x = Math.max(-0.92, Math.min(-0.08, vs.mav.x + steer * 1.15 * dt));
        if (wantJump && vs.mav.y <= 0.001) {
          vs.mav.vy = 1.65;
          spawnVballPuff(vs, vs.mav.x, 0.01, '#f3d9a4', 6);
          AudioFX.click();
        }

        const b = vs.ball;
        const gooseTarget = b.x < -0.52 ? Math.max(-0.92, Math.min(-0.55, b.x)) : -0.78;
        vs.goose.x += (gooseTarget - vs.goose.x) * Math.min(1, dt * 4.5);
        if (b.x < -0.52 && b.y > 0.25 && b.y < 0.72 && b.vy < 0 && vs.goose.y <= 0.001 && Math.abs(b.x - vs.goose.x) < 0.14) vs.goose.vy = 1.42;

        const iceTarget = b.x > 0 && b.x < 0.56 ? Math.max(0.09, Math.min(0.56, b.x)) : 0.36;
        vs.ice.x += (iceTarget - vs.ice.x) * Math.min(1, dt * 4.2);
        if (b.x > 0.05 && b.x < 0.56 && b.y > 0.28 && b.y < 0.78 && b.vy < 0 && vs.ice.y <= 0.001 && Math.abs(b.x - vs.ice.x) < 0.14) vs.ice.vy = 1.48;

        const sliderTarget = b.x >= 0.52 ? Math.max(0.52, Math.min(0.92, b.x)) : 0.76;
        vs.slider.x += (sliderTarget - vs.slider.x) * Math.min(1, dt * 3.8);
        if (b.x >= 0.52 && b.y > 0.22 && b.y < 0.70 && b.vy < 0 && vs.slider.y <= 0.001 && Math.abs(b.x - vs.slider.x) < 0.15) vs.slider.vy = 1.38;

        for (const pl of [vs.mav, vs.goose, vs.ice, vs.slider]) {
          if (pl.hitAnim > 0) pl.hitAnim = Math.max(0, pl.hitAnim - dt * 4);
          const wasAir = pl.y > 0.02;
          if (pl.y > 0 || pl.vy > 0) {
            pl.y += pl.vy * dt;
            pl.vy -= 4.4 * dt;
            if (pl.y <= 0) {
              pl.y = 0; pl.vy = 0;
              if (wasAir) spawnVballPuff(vs, pl.x, 0.01, '#e7c68c', 5);
            }
          }
        }

        if (vs.serveTimer > 0) {
          vs.serveTimer -= dt;
          b.x = vs.serveSide < 0 ? vs.mav.x + 0.04 : vs.ice.x - 0.04;
          b.y = 0.42 + Math.sin(vs.time * 8) * 0.03;
          b.vx = 0; b.vy = 0; b.spike = false; b.trail.length = 0;
          if (vs.serveTimer <= 0) {
            b.vx = vs.serveSide < 0 ? 0.68 : -0.68;
            b.vy = 1.45;
            AudioFX.chaff();
          }
          return;
        }

        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy -= 2.35 * dt;
        b.spin += b.vx * dt * 10;
        if (b.spike) {
          b.trail.push({ x: b.x, y: b.y, life: 0.24 });
          if (b.trail.length > 14) b.trail.shift();
        }
        for (let i = b.trail.length - 1; i >= 0; i--) {
          b.trail[i].life -= dt;
          if (b.trail[i].life <= 0) b.trail.splice(i, 1);
        }

        if (b.x < -0.96) { b.x = -0.96; b.vx = Math.abs(b.vx) * 0.85; }
        if (b.x > 0.96)  { b.x = 0.96;  b.vx = -Math.abs(b.vx) * 0.85; }

        if (Math.abs(b.x) < 0.035 && b.y < 0.46) {
          b.x = b.x < 0 ? -0.036 : 0.036;
          b.vx = -b.vx * 0.65;
          if (b.y > 0.40) b.vy = Math.abs(b.vy) * 0.5 + 0.35;
          AudioFX.click();
        }

        const hitCheck = (pl, isLeft, isMav) => {
          const dx = b.x - pl.x;
          const dy = b.y - (pl.y + 0.16);
          if (Math.hypot(dx, dy) < 0.145) {
            pl.hitAnim = 1.0;
            const airborne = pl.y > 0.16;
            const powerSpike = isMav && airborne;
            const dir = isLeft ? 1 : -1;
            b.vx = dir * (powerSpike ? (1.28 + Math.random() * 0.18) : (0.62 + Math.abs(dx) * 1.4));
            b.vy = powerSpike ? 0.88 : (1.36 + (airborne ? 0.16 : 0));
            b.y = Math.max(b.y, pl.y + 0.25);
            b.spike = powerSpike;
            if (powerSpike) {
              vs.spikes = (vs.spikes || 0) + 1;
              vs.shake = 10;
              vs.banner = '★ POWER SPIKE! ★';
              vs.bannerTimer = 1.2;
              spawnVballPuff(vs, b.x, b.y, '#fde047', 10);
              AudioFX.hit('missile');
            } else {
              AudioFX.hit('gun');
            }
          }
        };
        hitCheck(vs.mav, true, true);
        hitCheck(vs.goose, true, false);
        hitCheck(vs.ice, false, false);
        hitCheck(vs.slider, false, false);

        if (b.y <= 0.05) {
          spawnVballPuff(vs, b.x, 0.02, '#fef08a', 8);
          if (b.x > 0) {
            vs.scoreL++;
            vs.serveSide = -1;
            vs.banner = vs.scoreL >= vs.goalPts ? '★ MAVERICK & GOOSE WIN THE SET! ★' : 'POINT MAVERICK & GOOSE!';
            AudioFX.coinLoot(vs.scoreL >= vs.goalPts);
          } else {
            vs.scoreR++;
            vs.serveSide = 1;
            vs.banner = vs.scoreR >= vs.goalPts ? 'ICEMAN & SLIDER TAKE THE SET!' : 'POINT ICEMAN & SLIDER!';
            AudioFX.playerHit();
          }
          vs.bannerTimer = 1.8;
          vs.shake = 8;
          if (vs.scoreL >= vs.goalPts || vs.scoreR >= vs.goalPts) {
            vs.finished = true;
            vs.finishTimer = 1.5;
          } else {
            vs.serveTimer = 1.1;
          }
        }
      }

      function renderVolleyballMiniGame() {
        const vs = vballState;
        if (!vs) return;
        ctx.save();
        if (vs.shake > 0) ctx.translate((Math.random() - 0.5) * vs.shake, (Math.random() - 0.5) * vs.shake);

        const sandY = H * 0.76;
        const skyG = ctx.createLinearGradient(0, 0, 0, sandY);
        skyG.addColorStop(0, '#0f172a');
        skyG.addColorStop(0.38, '#1e3a8a');
        skyG.addColorStop(0.72, '#ea580c');
        skyG.addColorStop(1, '#fde047');
        ctx.fillStyle = skyG;
        ctx.fillRect(0, 0, W, sandY);

        // Retro Synthwave Sunset Sun
        const sunX = W * 0.5, sunY = sandY * 0.66, sunR = Math.min(W, H) * 0.145;
        ctx.fillStyle = 'rgba(254, 240, 138, 0.88)';
        ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ea580c';
        for (let s = 0; s < 4; s++) ctx.fillRect(sunX - sunR, sunY + s * 11, sunR * 2, 3.5);

        // Animated Pacific Ocean Surf Band + Golden Sun Glints
        const seaTop = sandY - 30;
        const seaG = ctx.createLinearGradient(0, seaTop, 0, sandY);
        seaG.addColorStop(0, '#0c4a6e');
        seaG.addColorStop(1, '#0284c7');
        ctx.fillStyle = seaG;
        ctx.fillRect(0, seaTop, W, 30);
        for (let r = 0; r < 14; r++) {
          const rx = ((r * 97 + vs.time * (18 + (r % 3) * 8)) % (W + 80)) - 40;
          const ry = seaTop + 6 + (r % 4) * 5;
          ctx.fillStyle = r % 2 === 0 ? 'rgba(254, 240, 138, 0.45)' : 'rgba(186, 230, 253, 0.35)';
          ctx.fillRect(rx, ry, 28 + (r % 3) * 14, 2);
        }
        // White ocean foam line lapping onto sand
        ctx.fillStyle = 'rgba(248, 250, 252, 0.55)';
        const foamWave = Math.sin(vs.time * 2.6) * 2.5;
        ctx.fillRect(0, sandY - 3 + foamWave, W, 3);

        // Swaying Coastal Palm Tree Silhouettes flanking the beach
        const drawBeachPalm = (px, dir, heightScale) => {
          const sway = Math.sin(vs.time * 1.9 + px * 0.01) * 7;
          const topX = px + dir * 24 + sway;
          const topY = sandY - H * 0.34 * heightScale;
          ctx.save();
          ctx.strokeStyle = '#1e1b4b';
          ctx.lineWidth = 10 * heightScale;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(px, sandY + 4);
          ctx.quadraticCurveTo(px + dir * 6, sandY - H * 0.17 * heightScale, topX, topY);
          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          for (let f = 0; f < 6; f++) {
            const ang = (f / 6) * Math.PI * 2 + sway * 0.015;
            ctx.beginPath();
            ctx.ellipse(topX + Math.cos(ang) * 24 * heightScale, topY + Math.sin(ang) * 12 * heightScale, 26 * heightScale, 5.5 * heightScale, ang, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        };
        drawBeachPalm(W * 0.04, 1, 1.0);
        drawBeachPalm(W * 0.96, -1, 0.95);

        // Golden Coronado Beach Sand
        const sandG = ctx.createLinearGradient(0, sandY, 0, H);
        sandG.addColorStop(0, '#eab676');
        sandG.addColorStop(1, '#c8924d');
        ctx.fillStyle = sandG;
        ctx.fillRect(0, sandY, W, H - sandY);
        ctx.fillStyle = 'rgba(180, 120, 48, 0.45)';
        ctx.fillRect(0, sandY, W, 6);

        const courtW = Math.min(W * 0.88, 760);
        const cx = W * 0.5;
        const toX = nx => cx + nx * (courtW * 0.5);
        const toY = ny => sandY - ny * (H * 0.56);

        // Court baseline tape
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(toX(-0.96), sandY + 6); ctx.lineTo(toX(0.96), sandY + 6); ctx.stroke();

        // Detailed Volleyball Net (post + mesh grid + bright yellow top tape)
        const netTop = toY(0.45);
        const netBot = toY(0.14);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.fillRect(cx - 5, netTop, 10, netBot - netTop);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)';
        ctx.lineWidth = 1;
        for (let my = netTop + 6; my < netBot; my += 8) {
          ctx.beginPath(); ctx.moveTo(cx - 5, my); ctx.lineTo(cx + 5, my); ctx.stroke();
        }
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, sandY + 4); ctx.lineTo(cx, netTop); ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(cx - 6, netTop - 2, 12, 5);

        // Athletic 16-Bit Silhouette Volleyball Players (tapered torso, dynamic jump/spike arms, aviator shades)
        const drawPlayer = (pl, label, shortsCol, accentCol, skinCol, facing) => {
          const px = toX(pl.x), py = toY(pl.y);
          const airborne = pl.y > 0.04;
          const spiking = pl.hitAnim > 0.25 || pl.y > 0.18;
          // Sand shadow
          ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
          ctx.beginPath(); ctx.ellipse(px, sandY + 5, Math.max(8, 19 - pl.y * 11), 5, 0, 0, Math.PI * 2); ctx.fill();

          ctx.save();
          ctx.translate(px, py);
          // Legs (spread slightly when jumping!)
          ctx.strokeStyle = skinCol;
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-4, -18); ctx.lineTo(airborne ? -8 : -6, airborne ? -2 : 0);
          ctx.moveTo(4, -18); ctx.lineTo(airborne ? 8 : 6, airborne ? -3 : 0);
          ctx.stroke();

          // Boardshorts
          ctx.fillStyle = shortsCol;
          ctx.beginPath(); ctx.roundRect(-10, -28, 20, 13, 3); ctx.fill();
          ctx.fillStyle = accentCol;
          ctx.fillRect(-10, -28, 20, 3);

          // Athletic tapered torso + dog tags glint
          ctx.fillStyle = skinCol;
          ctx.beginPath();
          ctx.moveTo(-11, -46); ctx.lineTo(11, -46); ctx.lineTo(8, -27); ctx.lineTo(-8, -27);
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
          ctx.fillRect(-1, -42, 2, 7);

          // Dynamic Arms (overhead spike pose or ready-bump stance)
          ctx.strokeStyle = skinCol;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          if (spiking) {
            ctx.moveTo(-9, -44); ctx.lineTo(-13, -61);
            ctx.moveTo(9, -44); ctx.lineTo(9 + facing * 7, -64);
          } else {
            ctx.moveTo(-9, -44); ctx.lineTo(-14, -31);
            ctx.moveTo(9, -44); ctx.lineTo(13 + facing * 4, -33);
          }
          ctx.stroke();

          // Head + Hair + Aviator Sunglasses
          ctx.fillStyle = skinCol;
          ctx.beginPath(); ctx.arc(0, -54, 8.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = label === 'ICEMAN' ? '#fde047' : '#3b2414';
          ctx.beginPath(); ctx.arc(0, -57, 8.2, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(-5.5 + facing * 1.5, -56, 11, 3.6);
          ctx.fillStyle = 'rgba(56, 189, 248, 0.65)';
          ctx.fillRect(-4.5 + facing * 1.5, -55.3, 3.5, 1.6);
          ctx.fillRect(1 + facing * 1.5, -55.3, 3.5, 1.6);
          ctx.restore();

          ctx.font = '800 9px Orbitron, sans-serif'; ctx.textAlign = 'center';
          fillOutlinedText(label, px, py - 70, shortsCol === '#2563eb' ? '#fde047' : '#bae6fd', '#000', 2.5);
        };
        drawPlayer(vs.goose, 'GOOSE', '#2563eb', '#fde047', '#f5cba7', 1);
        drawPlayer(vs.mav, 'MAVERICK', '#2563eb', '#38bdf8', '#f0b27a', 1);
        drawPlayer(vs.ice, 'ICEMAN', '#dc2626', '#f8fafc', '#f5cba7', -1);
        drawPlayer(vs.slider, 'SLIDER', '#dc2626', '#fbbf24', '#f0b27a', -1);

        // Sand-kick & Spike Puffs
        for (const pf of vs.puffs) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, pf.life / pf.maxLife) * 0.85;
          ctx.fillStyle = pf.color;
          ctx.beginPath(); ctx.arc(toX(pf.x), toY(pf.y), pf.r, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Ball + Flaming Power-Spike Trail + Landing Target Ring on Sand!
        const b = vs.ball;
        for (const tr of b.trail) {
          ctx.fillStyle = `rgba(251, 146, 60, ${Math.min(0.82, tr.life * 3.6)})`;
          ctx.beginPath(); ctx.arc(toX(tr.x), toY(tr.y), 11 * (tr.life / 0.24), 0, Math.PI * 2); ctx.fill();
        }
        const bx = toX(b.x), by = toY(b.y);
        // Sand landing target ring
        ctx.strokeStyle = b.spike ? 'rgba(251, 113, 133, 0.78)' : 'rgba(254, 240, 138, 0.58)';
        ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(bx, sandY + 5, 13, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
        ctx.beginPath(); ctx.ellipse(bx, sandY + 5, 9, 3, 0, 0, Math.PI * 2); ctx.fill();

        ctx.save(); ctx.translate(bx, by); ctx.rotate(b.spin);
        ctx.fillStyle = b.spike ? '#fef08a' : '#f8fafc';
        ctx.strokeStyle = b.spike ? '#ef4444' : '#334155';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(11, 0); ctx.moveTo(0, -11); ctx.lineTo(0, 11); ctx.stroke();
        ctx.restore();

        // Top Scoreboard (centered, clear of top-right #minigameExitBtn)
        const sbW = Math.min(350, W - 260);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(cx - sbW * 0.5, 12, sbW, 50, 10); ctx.fill(); ctx.stroke();
        ctx.font = `900 ${sbW < 300 ? 11 : 13}px Orbitron, sans-serif`; ctx.textAlign = 'center';
        fillOutlinedText(`MAV & GOOSE  ${vs.scoreL}  -  ${vs.scoreR}  ICE & SLIDER`, cx, 34, '#fde047', '#000', 3);
        ctx.font = '700 8.5px Orbitron, sans-serif';
        const _vbG = getActiveGlyphs();
        fillOutlinedText(`MIRAMAR BEACH • FIRST TO 5 • ${_vbG.scheme === 'kbm' ? 'A/D MOVE • SPACE SPIKE' : `${_vbG.move} • ${_vbG.confirm} SPIKE`}`, cx, 52, '#bae6fd', '#000', 2);

        if (vs.bannerTimer > 0 && vs.banner) {
          ctx.font = '900 16px Orbitron, sans-serif'; ctx.textAlign = 'center';
          fillOutlinedText(vs.banner, cx, H * 0.27, '#fde047', '#000', 4);
        }
        ctx.restore();
      }

      function finishVolleyballMiniGame() {
        const vs = vballState;
        const won = !!(vs && vs.scoreL > vs.scoreR);
        syncMiniGameTouchHud(null);
        const ex = document.getElementById('minigameExitBtn');
        if (ex) ex.classList.add('hidden');
        if (state) state.mode = 'title';
        const sp = getStoryProgress();
        const grade = computeVolleyballGrade({
          mavPts: vs ? vs.scoreL : 0,
          icePts: vs ? vs.scoreR : 0,
          spikes: vs ? (vs.spikes || 0) : 0
        });
        sp.mg2Best = pickBestStoryGrade(sp.mg2Best, grade);
        const cDebrief = flushPendingCareerXP(won ? 180 : 90);
        saveProfile();

        showStoryResultModal({
          badge: won ? '★ MIRAMAR BEACH VICTORY ★' : '★ BEACH VOLLEYBALL COMPLETE ★',
          rank: grade,
          title: won ? "PLAYIN' WITH THE BOYS!" : 'ICEMAN TOOK THE SET!',
          desc: won
            ? "High-fives in the Miramar sunset! Maverick & Goose owned the sand courts. Next up: Viper's Canyon over China Lake!"
            : 'Iceman & Slider edged out the set. Jump at the peak of your leap to slam blazing Power Spikes past them!',
          stats: `FINAL SET: ${vs.scoreL}-${vs.scoreR} • POWER SPIKES: ${vs ? (vs.spikes || 0) : 0} • RANK: ${grade} • +${cDebrief ? cDebrief.awarded : 150} CAREER XP`,
          primaryText: "NEXT: MISSION 3 (VIPER'S CANYON) ▶",
          onPrimary: () => startStoryMission3(),
          replayText: '↺ PLAY REMATCH',
          onReplay: () => startVolleyballMiniGame()
        });
      }

      // ============================================================
      // RETRO ARCADE MINI-GAME #3: O-CLUB RHYTHM (1986 MIRAMAR JUKEBOX)
      // 4-Lane Neon Synthwave Rhythm Game — A / S / D / F or Arrow Keys!
      // ============================================================
      let oclubState = null;

      function startOClubMiniGame() {
        hideAllMajorOverlays();
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (!state) state = createInitialState('minigame_oclub');
        state.mode = 'minigame_oclub';
        state.storyMode = null;

        const notes = [];
        const pattern = [0, 1, 2, 3, 2, 1, 0, 2, 1, 3, 2, 0, 3, 1, 2, 3];
        let t = 1.6;
        for (let i = 0; i < 44; i++) {
          const lane = pattern[i % pattern.length];
          notes.push({ lane, hitTime: t, hit: false, missed: false });
          if (i % 8 === 7) notes.push({ lane: (lane + 2) % 4, hitTime: t, hit: false, missed: false });
          t += (i % 4 === 3) ? 0.62 : 0.48;
        }
        oclubState = {
          time: 0,
          duration: t + 1.8,
          notes,
          score: 0,
          combo: 0,
          maxCombo: 0,
          hits: 0,
          misses: 0,
          hype: 50,
          laneFlash: [0, 0, 0, 0],
          hitSparks: [],
          judgeText: `PRESS ${getActiveGlyphs().oclubLanes} ON THE BEAT!`,
          judgeColor: '#fde047',
          judgeTimer: 2.6,
          finished: false
        };
        syncMiniGameTouchHud(null);
        const ex = document.getElementById('minigameExitBtn');
        if (ex) ex.classList.remove('hidden');
        AudioFX.playTrack('dangerzone', false);
        AudioFX.armed();
      }

      function triggerOClubLane(lane) {
        const os = oclubState;
        if (!os || os.finished || lane < 0 || lane > 3) return;
        os.laneFlash[lane] = 1.0;
        const laneCols = ['#f43f5e', '#38bdf8', '#4ade80', '#fde047'];
        let best = null, bestErr = 999;
        for (const n of os.notes) {
          if (n.hit || n.missed || n.lane !== lane) continue;
          const err = Math.abs(n.hitTime - os.time);
          if (err < bestErr) { bestErr = err; best = n; }
        }
        if (best && bestErr <= 0.22) {
          best.hit = true;
          os.hits++;
          os.combo++;
          if (os.combo > os.maxCombo) os.maxCombo = os.combo;
          const perfect = bestErr <= 0.095;
          os.score += (perfect ? 200 : 120) + Math.min(200, os.combo * 10);
          os.hype = Math.min(100, os.hype + (perfect ? 5 : 3));
          os.judgeText = perfect ? `★ PERFECT! (${os.combo}×) ★` : `GOOD! (${os.combo}×)`;
          os.judgeColor = perfect ? '#4ade80' : '#38bdf8';
          os.judgeTimer = 0.65;
          const burstCount = perfect ? 14 : 8;
          for (let k = 0; k < burstCount && os.hitSparks.length < 72; k++) {
            const ang = (Math.PI * 2 * k) / burstCount + (Math.random() - 0.5) * 0.4;
            const spd = (perfect ? 130 : 85) + Math.random() * 70;
            os.hitSparks.push({
              lane,
              ox: 0,
              oy: 0,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd - 35,
              life: 0.42,
              maxLife: 0.42,
              color: perfect && k % 2 === 0 ? '#ffffff' : laneCols[lane]
            });
          }
          AudioFX.pickup(lane + (perfect ? 2 : 0));
        } else {
          os.combo = 0;
          os.hype = Math.max(0, os.hype - 4);
          os.judgeText = 'OFF BEAT!';
          os.judgeColor = '#fb7185';
          os.judgeTimer = 0.45;
          AudioFX.click();
        }
      }

      function updateOClubMiniGame(dt) {
        const os = oclubState;
        if (!os) return;
        os.time += dt;
        if (os.judgeTimer > 0) os.judgeTimer = Math.max(0, os.judgeTimer - dt);
        for (let i = 0; i < 4; i++) os.laneFlash[i] = Math.max(0, os.laneFlash[i] - dt * 5.5);
        for (let i = os.hitSparks.length - 1; i >= 0; i--) {
          const sp = os.hitSparks[i];
          sp.ox += sp.vx * dt;
          sp.oy += sp.vy * dt;
          sp.vy += 220 * dt;
          sp.life -= dt;
          if (sp.life <= 0) os.hitSparks.splice(i, 1);
        }

        for (const n of os.notes) {
          if (!n.hit && !n.missed && os.time - n.hitTime > 0.24) {
            n.missed = true;
            os.misses++;
            os.combo = 0;
            os.hype = Math.max(0, os.hype - 6);
            os.judgeText = 'MISS!';
            os.judgeColor = '#f43f5e';
            os.judgeTimer = 0.5;
          }
        }
        if (!os.finished && os.time >= os.duration) {
          os.finished = true;
          finishOClubMiniGame();
        }
      }

      function renderOClubMiniGame() {
        const os = oclubState;
        if (!os) return;
        ctx.save();
        const bgG = ctx.createLinearGradient(0, 0, 0, H);
        bgG.addColorStop(0, '#090418');
        bgG.addColorStop(0.55, '#1e1038');
        bgG.addColorStop(1, '#070510');
        ctx.fillStyle = bgG;
        ctx.fillRect(0, 0, W, H);

        const beat = 0.5 + 0.5 * Math.sin(os.time * 8.2);
        const hypeFrac = Math.max(0.15, os.hype / 100);

        // Sweeping O-Club Neon Stage Spotlights
        for (let s = 0; s < 2; s++) {
          ctx.save();
          ctx.translate(s === 0 ? W * 0.18 : W * 0.82, 0);
          ctx.rotate((s === 0 ? 0.35 : -0.35) + Math.sin(os.time * 1.4 + s) * 0.22);
          ctx.fillStyle = s === 0 ? `rgba(244, 63, 94, ${0.10 + beat * 0.09})` : `rgba(56, 189, 248, ${0.10 + beat * 0.09})`;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-96, H); ctx.lineTo(96, H); ctx.closePath(); ctx.fill();
          ctx.restore();
        }

        // Pulsing 16-Bar Retro Audio Equalizer Spectrum flanking the jukebox stage
        const eqBars = 16;
        const eqBarW = Math.max(8, (W - 40) / eqBars - 6);
        for (let i = 0; i < eqBars; i++) {
          const phase = os.time * (5.5 + (i % 5) * 1.1) + i * 0.72;
          const amp = (0.28 + 0.72 * Math.abs(Math.sin(phase))) * hypeFrac;
          const bh = Math.max(12, amp * H * 0.32);
          const ex = 20 + i * ((W - 40) / eqBars);
          const ey = H - 36 - bh;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(244, 63, 94, 0.20)' : 'rgba(56, 189, 248, 0.20)';
          ctx.fillRect(ex, ey, eqBarW, bh);
          ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 191, 36, 0.45)' : 'rgba(74, 222, 128, 0.45)';
          ctx.fillRect(ex, ey, eqBarW, 3);
        }

        const boardW = Math.min(W * 0.84, 412);
        const laneW = boardW / 4;
        const bx = W * 0.5 - boardW * 0.5;
        const hitY = H * 0.77;
        const laneCols = ['#f43f5e', '#38bdf8', '#4ade80', '#fde047'];
        const laneKeys = activeScheme !== 'kbm'
          ? (gpFrame.brand === 'playstation' ? ['□ / ←', '✕ / ↓', '○ / ↑', '△ / →'] : ['X / ←', 'A / ↓', 'B / ↑', 'Y / →'])
          : ['A / ←', 'S / ↓', 'D / ↑', 'F / →'];

        // 1986 Neon Jukebox Arch Cabinet Frame + Combo Aura Glow!
        const auraCol = os.combo >= 10
          ? `rgba(251, 191, 36, ${0.42 + beat * 0.25})`
          : (os.combo >= 5 ? `rgba(56, 189, 248, ${0.34 + beat * 0.2})` : 'rgba(244, 63, 94, 0.30)');
        ctx.save();
        ctx.strokeStyle = auraCol;
        ctx.lineWidth = os.combo >= 5 ? 8 : 5;
        ctx.beginPath(); ctx.roundRect(bx - 12, 70, boardW + 24, H - 86, [28, 28, 12, 12]); ctx.stroke();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.90)';
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.82)';
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.roundRect(bx - 6, 74, boardW + 12, H - 94, [24, 24, 10, 10]); ctx.fill(); ctx.stroke();
        ctx.restore();

        // Subtle scrolling beat grid lines inside highway
        const scrollSpeed = (hitY - 90) / 1.45;
        const beatStep = scrollSpeed * 0.48;
        const beatOff = (os.time * scrollSpeed) % beatStep;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.10)';
        ctx.lineWidth = 1;
        for (let gy = 84 + beatOff; gy < hitY; gy += beatStep) {
          ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + boardW, gy); ctx.stroke();
        }

        for (let i = 0; i < 4; i++) {
          const lx = bx + i * laneW;
          if (os.laneFlash[i] > 0.02) {
            ctx.fillStyle = laneCols[i];
            ctx.globalAlpha = os.laneFlash[i] * 0.32;
            ctx.fillRect(lx + 2, 78, laneW - 4, H - 102);
            ctx.globalAlpha = 1;
          }
          if (i > 0) {
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)'; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(lx, 78); ctx.lineTo(lx, H - 24); ctx.stroke();
          }

          // Glowing strike receptor pad
          ctx.fillStyle = os.laneFlash[i] > 0.2 ? laneCols[i] : 'rgba(15, 23, 42, 0.94)';
          ctx.strokeStyle = laneCols[i]; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.roundRect(lx + 8, hitY - 18, laneW - 16, 36, 8); ctx.fill(); ctx.stroke();
          ctx.font = '900 10.5px Orbitron, sans-serif'; ctx.textAlign = 'center';
          ctx.fillStyle = os.laneFlash[i] > 0.2 ? '#020617' : laneCols[i];
          ctx.fillText(laneKeys[i], lx + laneW * 0.5, hitY + 4);
        }

        // Falling Neon Synth Notes
        for (const n of os.notes) {
          if (n.hit || n.missed) continue;
          const dtHit = n.hitTime - os.time;
          if (dtHit > 1.55 || dtHit < -0.25) continue;
          const ny = hitY - dtHit * scrollSpeed;
          const lx = bx + n.lane * laneW;
          ctx.fillStyle = laneCols[n.lane];
          ctx.beginPath(); ctx.roundRect(lx + 10, ny - 11, laneW - 20, 22, 6); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(lx + 16, ny - 3, laneW - 32, 4);
        }

        // Hit-Burst Particle Sparks!
        for (const sp of os.hitSparks) {
          const sx = bx + (sp.lane + 0.5) * laneW + sp.ox;
          const sy = hitY + sp.oy;
          ctx.save();
          ctx.globalAlpha = Math.max(0, sp.life / sp.maxLife);
          ctx.fillStyle = sp.color;
          ctx.beginPath(); ctx.arc(sx, sy, 3.4, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }

        // Animated O-Club Crowd Silhouettes bouncing to the beat along left & right stage floor
        const crowdCount = Math.max(6, Math.floor(W / 68));
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        for (let c = 0; c < crowdCount; c++) {
          const cxPos = (c + 0.5) * (W / crowdCount);
          if (cxPos > bx - 18 && cxPos < bx + boardW + 18) continue;
          const bounce = Math.abs(Math.sin(os.time * 8.2 + c * 1.1)) * (5 + hypeFrac * 9);
          const cyPos = H - 10 - bounce;
          ctx.beginPath(); ctx.arc(cxPos, cyPos - 18, 9, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(cxPos, cyPos + 4, 15, 16, 0, Math.PI, 0); ctx.fill();
        }

        // Top Jukebox Scoreboard & Hype Meter (cleared of #minigameExitBtn)
        const sbW = Math.min(370, W - 260);
        ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.72)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(W * 0.5 - sbW * 0.5, 10, sbW, 52, 10); ctx.fill(); ctx.stroke();
        ctx.font = `900 ${sbW < 310 ? 10 : 12}px Orbitron, sans-serif`; ctx.textAlign = 'center';
        fillOutlinedText(`O-CLUB JUKEBOX • ${os.score.toLocaleString()} PTS • ${os.combo}×`, W * 0.5, 32, '#fde047', '#000', 3);
        const hmW = Math.min(220, sbW - 40);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(W * 0.5 - hmW * 0.5, 42, hmW, 10);
        ctx.fillStyle = os.hype >= 75 ? '#4ade80' : (os.hype >= 40 ? '#38bdf8' : '#f43f5e');
        ctx.fillRect(W * 0.5 - hmW * 0.5, 42, (hmW * os.hype) / 100, 10);

        if (os.judgeTimer > 0 && os.judgeText) {
          ctx.font = '900 15px Orbitron, sans-serif'; ctx.textAlign = 'center';
          fillOutlinedText(os.judgeText, W * 0.5, hitY - 48, os.judgeColor, '#000', 3.5);
        }
        ctx.restore();
      }

      function finishOClubMiniGame() {
        const os = oclubState;
        syncMiniGameTouchHud(null);
        const ex = document.getElementById('minigameExitBtn');
        if (ex) ex.classList.add('hidden');
        if (state) state.mode = 'title';
        const total = Math.max(1, os.notes.length);
        const acc = Math.round((os.hits / total) * 100);
        const grade = computeOClubGrade({ accuracyPct: acc, maxCombo: os.maxCombo, score: os.score });
        const sp = getStoryProgress();
        sp.mg3Best = pickBestStoryGrade(sp.mg3Best, grade);
        const cDebrief = flushPendingCareerXP(acc >= 60 ? 190 : 100);
        saveProfile();

        showStoryResultModal({
          badge: '★ O-CLUB RHYTHM COMPLETE ★',
          rank: grade,
          title: acc >= 60 ? 'BROUGHT DOWN THE HOUSE!' : 'TOUGH CROWD AT THE O-CLUB!',
          desc: acc >= 60
            ? "The whole Miramar Officers' Club was singing along! Suddenly the red alert phone rings: Soviet bombers are probing the San Diego coast. Next up: The Coronado Line!"
            : 'Not quite Carnegie Hall, Maverick. Hit the pads right as the neon bars cross the glowing strike line!',
          stats: `SCORE: ${os.score.toLocaleString()} • ACCURACY: ${acc}% • MAX COMBO: ${os.maxCombo}× • +${cDebrief ? cDebrief.awarded : 150} CAREER XP`,
          primaryText: 'NEXT: MISSION 4 (THE CORONADO LINE) ▶',
          onPrimary: () => startStoryMission4(),
          replayText: '↺ ENCORE SET',
          onReplay: () => startOClubMiniGame()
        });
      }

      window.addEventListener('keydown', (e) => {
        if (!state || state.mode !== 'minigame_oclub' || e.repeat) return;
        const map = { KeyA: 0, ArrowLeft: 0, KeyS: 1, ArrowDown: 1, KeyD: 2, ArrowUp: 2, KeyF: 3, ArrowRight: 3 };
        if (map[e.code] !== undefined) { e.preventDefault(); triggerOClubLane(map[e.code]); }
      });
      canvas.addEventListener('pointerdown', (e) => {
        if (!state || state.mode !== 'minigame_oclub') return;
        const rect = canvas.getBoundingClientRect();
        const cx = (e.clientX - rect.left) / camZoom;
        const boardW = Math.min(W * 0.84, 412);
        const bx = W * 0.5 - boardW * 0.5;
        const lane = Math.floor((cx - bx) / (boardW / 4));
        if (lane >= 0 && lane <= 3) triggerOClubLane(lane);
      });

      // ============================================================
      // SECRET KONAMI CODE DEVELOPER / TEST MODE
      // Classic Konami (↑ ↑ ↓ ↓ ← → ← → B A) or WASD equivalent (W W S S A D A D B A)
      // ============================================================
      const KONAMI_SEQ = ['UP','UP','DOWN','DOWN','LEFT','RIGHT','LEFT','RIGHT','B','A'];
      let konamiIdx = 0;

      function mapKonamiKey(e) {
        const c = e.code || '';
        const k = (e.key || '').toLowerCase();
        if (c === 'ArrowUp' || k === 'w') return 'UP';
        if (c === 'ArrowDown' || k === 's') return 'DOWN';
        if (c === 'ArrowLeft' || k === 'a') return 'LEFT';
        if (c === 'ArrowRight' || k === 'd') return 'RIGHT';
        if (c === 'KeyB' || k === 'b') return 'B';
        if (c === 'KeyA' || k === 'a') return 'A';
        return null;
      }

      function playSecretUnlockChime() {
        try {
          AudioFX.unlock();
          if (AudioFX.levelUp) AudioFX.levelUp();
          setTimeout(() => { if (AudioFX.superIgnite) AudioFX.superIgnite(); }, 160);
        } catch (err) {}
      }

      const DEV_DEFAULT_FLAGS = {
        unlockAllLevels: true,
        unlockStoryMode: true,
        unlockAllAircraft: true,
        unlockAllPilots: true,
        unlockAllSystems: true,
        godMode: false,
        infFuel: false,
        instantSuper: false,
        xp10x: false,
        noRoeWall: false,
        forceNightOps: false,
      };

      const DEV_UNLOCK_TOGGLES = [
        { key: 'unlockAllLevels',   label: 'All 6 Theaters',   sub: 'Indian Ocean → Area 51' },
        { key: 'unlockStoryMode',   label: 'Story Mode Hub',   sub: 'Unlock Story Campaign & Chapters' },
        { key: 'unlockAllAircraft', label: 'All 12 Aircraft',  sub: 'Includes 4 Secret Bonus Planes' },
        { key: 'unlockAllPilots',   label: 'All 8 Pilots',     sub: 'Maverick through MAJ Spooky' },
        { key: 'unlockAllSystems',  label: 'All Systems Open', sub: 'Altitude, Missiles, AB, Super' }
      ];

      const DEV_COMBAT_TOGGLES = [
        { key: 'godMode',      label: 'God Mode',         sub: '0 Hull Damage taken' },
        { key: 'infFuel',      label: 'Infinite JP-5',    sub: 'Fuel never drains' },
        { key: 'instantSuper', label: 'Instant Super',    sub: 'Super State always ready' },
        { key: 'xp10x',        label: '10× XP Boost',     sub: '10× EGO & Career XP' },
        { key: 'noRoeWall',    label: 'No AWACS ROE Wall',sub: 'Fly straight to Zone 4' },
        { key: 'forceNightOps',label: 'Force Night Ops',  sub: 'Midnight Carrier Ops (+35% & Night Trap)' }
      ];

      function refreshDevConsoleBtn() {
        const show = !!profileStore.devMode;
        const b = document.getElementById('openDevConsoleTitleBtn');
        if (b) b.classList.toggle('hidden', !show);
        const mb = document.getElementById('openDevConsoleModeBtn');
        if (mb) mb.classList.toggle('hidden', !show);
      }

      function refreshAllDevUI() {
        if (typeof invalidateAircraftBonusCache === 'function') invalidateAircraftBonusCache();
        if (typeof invalidatePilotTalentCache === 'function') invalidatePilotTalentCache();
        selectedMapIdx = clampSelectedMapIdx(selectedMapIdx, profileStore, getMaxUnlockedMapIdx());
        profile.currentCampaignIdx = selectedMapIdx;
        if (typeof saveProfile === 'function') saveProfile();
        refreshDevConsoleBtn();
        if (typeof syncPlaytestWallUI === 'function') syncPlaytestWallUI();
        if (!isStoryModeUnlockedForPlayer(profileStore)) {
          const sh = document.getElementById('storyHubOverlay');
          if (sh && !sh.classList.contains('hidden')) openModeSelect();
        }
        if (typeof refreshRecordLine === 'function') refreshRecordLine();
        if (typeof renderMapSelector === 'function') renderMapSelector();
        if (typeof renderPilotSelector === 'function') renderPilotSelector();
        if (typeof renderAircraftBayUI === 'function') renderAircraftBayUI();
        if (typeof renderHangarUI === 'function') renderHangarUI();
        if (typeof renderReadyRoomUI === 'function') renderReadyRoomUI();
        if (typeof updateReadyRoomBadges === 'function') updateReadyRoomBadges();
      }

      function renderDevTogglesUI() {
        if (!profileStore.devFlags) profileStore.devFlags = { ...DEV_DEFAULT_FLAGS };
        if (profileStore.devFlags.unlockStoryMode === undefined) profileStore.devFlags.unlockStoryMode = true;
        const df = profileStore.devFlags;
        const gateBox = document.getElementById('devModeGateBox');
        const ctrlBox = document.getElementById('devModeControlsBox');
        if (gateBox) gateBox.classList.toggle('hidden', !!profileStore.devMode);
        if (ctrlBox) ctrlBox.classList.toggle('hidden', !profileStore.devMode);
        if (!profileStore.devMode) return;

        const buildGrid = (elId, items) => {
          const wrap = document.getElementById(elId);
          if (!wrap) return;
          wrap.innerHTML = '';
          items.forEach((it) => {
            const on = !!df[it.key];
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `rounded-xl p-2.5 text-left border transition cursor-pointer flex items-center justify-between gap-2 ${
              on
                ? 'bg-emerald-950/75 border-emerald-400/80 text-white'
                : 'bg-slate-900/85 border-slate-700 text-slate-400 hover:border-slate-500'
            }`;
            btn.innerHTML = `
              <div class="min-w-0">
                <div class="font-arcade text-[10px] font-black truncate">${it.label}</div>
                <div class="text-[9px] text-slate-300/85 truncate">${it.sub}</div>
              </div>
              <span class="px-2 py-0.5 rounded-full font-arcade text-[9px] font-black shrink-0 ${
                on ? 'bg-emerald-400 text-slate-950' : 'bg-slate-800 text-slate-400'
              }">${on ? 'ON' : 'OFF'}</span>
            `;
            btn.addEventListener('click', () => {
              AudioFX.click();
              df[it.key] = !df[it.key];
              if (it.key === 'forceNightOps' && state) {
                state.isNightOps = !!df.forceNightOps && getCurrentMap().id === 'indian_ocean';
                if (state.isNightOps) showBanner('★ NIGHT OPS FORCED ON — MIDNIGHT CARRIER OPS ACTIVE! ★', 'border-cyan-300 text-cyan-200');
              }
              if (it.key === 'unlockAllSystems' && df.unlockAllSystems) {
                sessionUnlocks.altitude = true;
                sessionUnlocks.missiles = true;
                sessionUnlocks.afterburner = true;
                sessionUnlocks.superState = true;
                sessionUnlocks.ballisticManeuver = true;
                profile.missilesTreeUnlocked = true;
              }
              refreshAllDevUI();
              renderDevTogglesUI();
            });
            wrap.appendChild(btn);
          });
        };

        buildGrid('devUnlockToggles', DEV_UNLOCK_TOGGLES);
        buildGrid('devCombatToggles', DEV_COMBAT_TOGGLES);
      }

      function openDevModeDialog(withChime = true) {
        const ov = document.getElementById('devModeOverlay');
        if (!ov) return;
        if (withChime) playSecretUnlockChime();
        renderDevTogglesUI();
        ov.classList.remove('hidden');
        ov.classList.add('flex');
      }

      function closeDevModeDialog() {
        const ov = document.getElementById('devModeOverlay');
        if (!ov) return;
        ov.classList.add('hidden');
        ov.classList.remove('flex');
      }

      function activateDevTestMode() {
        profileStore.devMode = true;
        profileStore.devFlags = { ...DEV_DEFAULT_FLAGS };
        sessionUnlocks.altitude = true;
        sessionUnlocks.missiles = true;
        sessionUnlocks.afterburner = true;
        sessionUnlocks.superState = true;
        sessionUnlocks.ballisticManeuver = true;
        BUILTIN_PILOTS.forEach((pl) => {
          if (!profileStore.profiles[pl.id]) profileStore.profiles[pl.id] = defaultPilotRecord();
          const pr = profileStore.profiles[pl.id];
          pr.missilesTreeUnlocked = true;
          pr.credits = Math.max(pr.credits || 0, 5000);
          pr.parts = Math.max(pr.parts || 0, 50);
          pr.intel = Math.max(pr.intel || 0, 10);
          if ((pr.level || 1) < 8) pr.level = 8;
        });
        profile = profileStore.profiles[profileStore.selectedPilot] || profile;
        refreshAllDevUI();
        renderDevTogglesUI();
        playSecretUnlockChime();
        showBanner('★ DEV / TEST MODE ENABLED — ALL UNLOCKS & QA TOGGLES READY! ★', 'border-emerald-400 text-emerald-200');
      }

      function disableDevTestMode() {
        profileStore.devMode = false;
        profileStore.devFlags = null;
        refreshAllDevUI();
        closeDevModeDialog();
        showBanner('DEV / TEST MODE DISABLED — STANDARD CAMPAIGN PROGRESSION RESTORED', 'border-slate-500 text-slate-200');
      }

      const _enableDevBtn = document.getElementById('enableDevModeBtn');
      if (_enableDevBtn) _enableDevBtn.addEventListener('click', activateDevTestMode);
      const _closeDevGateBtn = document.getElementById('closeDevModeGateBtn');
      if (_closeDevGateBtn) _closeDevGateBtn.addEventListener('click', () => { AudioFX.click(); closeDevModeDialog(); });
      const _closeDevBtn = document.getElementById('closeDevModeBtn');
      if (_closeDevBtn) _closeDevBtn.addEventListener('click', () => { AudioFX.click(); closeDevModeDialog(); });
      const _disableDevBtn = document.getElementById('disableDevModeBtn');
      if (_disableDevBtn) _disableDevBtn.addEventListener('click', () => { AudioFX.click(); disableDevTestMode(); });
      const _openDevTitleBtn = document.getElementById('openDevConsoleTitleBtn');
      if (_openDevTitleBtn) _openDevTitleBtn.addEventListener('click', () => { AudioFX.click(); openDevModeDialog(false); });
      const _openDevModeBtn = document.getElementById('openDevConsoleModeBtn');
      if (_openDevModeBtn) _openDevModeBtn.addEventListener('click', () => { AudioFX.click(); openDevModeDialog(false); });
      const _devLootBtn = document.getElementById('devGrantLootBtn');
      if (_devLootBtn) _devLootBtn.addEventListener('click', () => {
        profile.credits = (profile.credits || 0) + 5000;
        profile.parts = (profile.parts || 0) + 50;
        AudioFX.levelUp();
        refreshAllDevUI();
      });
      const _devLvlBtn = document.getElementById('devGrantLvlBtn');
      if (_devLvlBtn) _devLvlBtn.addEventListener('click', () => {
        profile.level = (profile.level || 1) + 2;
        AudioFX.levelUp();
        refreshAllDevUI();
      });
      refreshDevConsoleBtn();

      function feedKonamiToken(token) {
        if (!token) return false;
        if (state && (state.mode === 'playing' || state.mode === 'catshot')) {
          konamiIdx = 0;
          return false;
        }
        const expected = KONAMI_SEQ[konamiIdx];
        if (token === expected) {
          konamiIdx++;
          if (konamiIdx >= KONAMI_SEQ.length) {
            konamiIdx = 0;
            openDevModeDialog();
            return true;
          }
        } else {
          konamiIdx = (token === 'UP') ? 1 : 0;
        }
        return false;
      }

      window.addEventListener('keydown', (e) => {
        // Ignore if typing inside an input/textarea
        const tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        // Allow Konami Code on start/menu screens (not while flying mid-combat)
        if (state && (state.mode === 'playing' || state.mode === 'catshot')) {
          konamiIdx = 0;
          return;
        }
        // Distinguish 'a' in LEFT position vs final 'A' position cleanly:
        const expected = KONAMI_SEQ[konamiIdx];
        const c = e.code || '';
        const k = (e.key || '').toLowerCase();
        let token = null;
        if (expected === 'UP' && (c === 'ArrowUp' || k === 'w')) token = 'UP';
        else if (expected === 'DOWN' && (c === 'ArrowDown' || k === 's')) token = 'DOWN';
        else if (expected === 'LEFT' && (c === 'ArrowLeft' || k === 'a')) token = 'LEFT';
        else if (expected === 'RIGHT' && (c === 'ArrowRight' || k === 'd')) token = 'RIGHT';
        else if (expected === 'B' && (c === 'KeyB' || k === 'b')) token = 'B';
        else if (expected === 'A' && (c === 'KeyA' || k === 'a')) token = 'A';
        else if (c === 'ArrowUp' || k === 'w') token = 'UP';
        else token = 'MISS';
        feedKonamiToken(token);
      });

      // Full Progress Wipe & Confirmation Dialog
      const resetConfirmOverlay = document.getElementById('resetConfirmOverlay');
      function openResetConfirm() {
        if (!resetConfirmOverlay) return;
        resetConfirmOverlay.classList.remove('hidden');
        resetConfirmOverlay.classList.add('flex');
      }
      function closeResetConfirm() {
        if (!resetConfirmOverlay) return;
        resetConfirmOverlay.classList.add('hidden');
        resetConfirmOverlay.classList.remove('flex');
      }
      function executeFullProgressReset() {
        saveService.wipeAll();
        // Reset in-memory profileStore & active pilot back to factory zero
        profileStore.selectedPilot = 'maverick';
        profileStore.ownedAircraft = ['f14'];
        profileStore.level2Unlocked = false;
        profileStore.customPilots = [];
        profileStore.profiles = {};
        BUILTIN_PILOTS.forEach(pl => { profileStore.profiles[pl.id] = defaultPilotRecord(); });
        profile = profileStore.profiles.maverick;
        selectedPilotCfgCache = null;
        _acCacheKey = '';
        selectedMapIdx = 0;
        // Reset all session progression & unlocks
        sessionUnlocks.afterburner = false;
        sessionUnlocks.missiles = false;
        sessionUnlocks.altitude = false;
        sessionUnlocks.superState = false;
        sessionUnlocks.vertrep = false;
        sessionUnlocks.skyhook = false;
        sessionSplashes = 0;
        sessionCombatSec = 0;
        tutorialWelcomeSent = false;
        radioCommTimer = 0;
        radioCommBlocking = false;
        radioCommQueue.length = 0;
        dismissRadioComm();
        lbLastEntryId = null;
        saveProfile();

        closeResetConfirm();
        if (typeof settingsView !== 'undefined' && settingsView) settingsView.close();
        titleOverlay.classList.add('hidden'); titleOverlay.classList.remove('flex');
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        pilotSelectOverlay.classList.add('hidden'); pilotSelectOverlay.classList.remove('flex');
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        if (splashOverlay) splashOverlay.classList.remove('hidden');
        state = createInitialState('title');
        renderPilotSelector();
        renderAircraftBayUI();
        renderMapSelector();
        refreshRecordLine();
        syncUnlockHud();
        if (typeof settingsView !== 'undefined' && settingsView) settingsView.refresh();
        render();
      }
      const _cancelResetBtn = document.getElementById('cancelResetBtn');
      const _confirmResetBtn = document.getElementById('confirmResetBtn');
      if (_cancelResetBtn) _cancelResetBtn.addEventListener('click', closeResetConfirm);
      if (_confirmResetBtn) _confirmResetBtn.addEventListener('click', () => { AudioFX.explode(false); executeFullProgressReset(); });

      const settingsView = createSettingsView({
        saveService,
        audioFX: AudioFX,
        platformBridge,
        getProfileStore: () => profileStore,
        onSettingsChanged: (nextSettings) => {
          const prevQ = runtimeSettings && runtimeSettings.graphicsQuality;
          runtimeSettings = nextSettings;
          if (nextSettings && nextSettings.graphicsQuality && nextSettings.graphicsQuality !== prevQ) {
            applyGraphicsQuality(nextSettings.graphicsQuality);
          }
          manualAim.setGamepadAimMode((nextSettings && nextSettings.gamepadAimMode) || 'directional');
          syncGunControlHudPill(true);
          setMuteIcon(AudioFX.isMuted());
        },
        onSaveImported: (jsonText) => {
          const res = saveService.importSaveBundle(jsonText, {
            builtinPilots: BUILTIN_PILOTS,
            defaultPilotRecord,
            normalizeControlSettings
          });
          if (!res || !res.ok || !res.data) return res;
          const nextStore = res.data.profiles;
          Object.keys(profileStore).forEach((k) => { delete profileStore[k]; });
          Object.assign(profileStore, nextStore);
          profile = profileStore.profiles[profileStore.selectedPilot] || defaultPilotRecord();
          profileStore.profiles[profileStore.selectedPilot] = profile;
          selectedPilotCfgCache = null;
          invalidatePilotTalentCache();
          invalidateAircraftBonusCache();
          selectedMapIdx = clampSelectedMapIdx(profile.currentCampaignIdx || 0, profileStore, getMaxUnlockedMapIdx());
          profile.currentCampaignIdx = selectedMapIdx;
          const s = res.data.settings || saveService.loadSettings();
          runtimeSettings = s;
          applyGraphicsQuality(s.graphicsQuality || 'high');
          manualAim.setGamepadAimMode(s.gamepadAimMode || 'directional');
          syncGunControlHudPill(true);
          if (AudioFX.setMasterVolume) AudioFX.setMasterVolume(s.masterVolume);
          if (AudioFX.setMusicVolume) AudioFX.setMusicVolume(s.musicVolume);
          if (AudioFX.setSfxVolume) AudioFX.setSfxVolume(s.sfxVolume);
          if (AudioFX.setMuted) AudioFX.setMuted(Boolean(s.muted));
          setMuteIcon(AudioFX.isMuted());
          refreshDevConsoleBtn();
          syncPlaytestWallUI();
          renderPilotSelector();
          renderAircraftBayUI();
          renderMapSelector();
          refreshRecordLine();
          syncUnlockHud();
          if (hangarOverlay && !hangarOverlay.classList.contains('hidden')) renderHangarUI();
          return res;
        },
        onRequestReset: () => {
          AudioFX.unlock();
          openResetConfirm();
        }
      });

      const openSettingsFromTrigger = (triggerEl) => {
        AudioFX.unlock();
        AudioFX.click();
        settingsView.open(triggerEl);
      };

      ['openSettingsSplashBtn', 'openSettingsModeBtn', 'openSettingsStoryBtn', 'openSettingsTitleBtn', 'openSettingsPauseBtn'].forEach((id) => {
        const btn = document.getElementById(id);
        if (btn) {
          btn.addEventListener('click', (e) => {
            e.stopPropagation();
            openSettingsFromTrigger(btn);
          });
        }
      });

      const _hudSettingsBtn = document.getElementById('hudSettingsBtn');
      if (_hudSettingsBtn) {
        _hudSettingsBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          AudioFX.unlock();
          if (state && state.mode === 'playing') togglePause();
          settingsView.open(_hudSettingsBtn);
        });
      }

      // Hangar Bay Section Tabs (All / Airframes / Weapons / Support)
      const _hangarTabButtons = Array.from(document.querySelectorAll('[data-hangar-tab]'));
      const _hangarSectionMap = {
        airframes: document.getElementById('hangarSectionAirframes'),
        weapons: document.getElementById('hangarSectionWeapons'),
        support: document.getElementById('hangarSectionSupport')
      };
      function setActiveHangarTab(tabKey = 'all') {
        _hangarTabButtons.forEach((btn) => {
          const isAct = btn.getAttribute('data-hangar-tab') === tabKey;
          btn.classList.toggle('is-active', isAct);
          btn.setAttribute('aria-pressed', String(isAct));
        });
        Object.entries(_hangarSectionMap).forEach(([secKey, secEl]) => {
          if (!secEl) return;
          const show = tabKey === 'all' || tabKey === secKey;
          secEl.classList.toggle('hidden', !show);
        });
      }
      _hangarTabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.click();
          setActiveHangarTab(btn.getAttribute('data-hangar-tab') || 'all');
        });
      });

      document.getElementById('closeHangarBtn').addEventListener('click', () => {
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        if (state && state.midMissionDocked) {
          openFlightDeckPitstop(state._lastHaul || null);
          return;
        }
        state = createInitialState('title');
        openArcadeTitle();
        AudioFX.playTrack('menu', false);
      });
      // Start Main Menu theme gently on first user click/tap on Title Screen
      titleOverlay.addEventListener('pointerdown', () => {
        AudioFX.unlock();
        if (state && state.mode === 'title') AudioFX.playTrack('menu', false);
      });
      document.getElementById('sellIntelBtn').addEventListener('click', () => {
        if (profile.intel <= 0) return;
        profile.credits += profile.intel * 60; profile.intel = 0;
        saveProfile(); AudioFX.coinLoot(); renderHangarUI();
      });

      document.getElementById('resumeBtn').addEventListener('click', togglePause);
      document.getElementById('pauseBtn').addEventListener('click', togglePause);
      document.getElementById('muteBtn').addEventListener('click', () => {
        AudioFX.unlock();
        AudioFX.setMuted(!AudioFX.isMuted());
        setMuteIcon(AudioFX.isMuted());
        settingsView.refresh();
      });
      setMuteIcon(AudioFX.isMuted());
      superBtn.addEventListener('click', () => { AudioFX.unlock(); igniteSuperState(); });

      if (typeof window !== 'undefined') {
        window.CoronadoPlatform = {
          ...(window.CoronadoPlatform || {}),
          platform: platformBridge,
          save: saveService,
          audio: AudioFX,
          geo: RealWorldGeo
        };
      }
      platformBridge.onHardwareBack(() => {
        const closeable = [
          ['resetConfirmOverlay', closeResetConfirm],
          ['settingsOverlay', () => settingsView.close()],
          ['shadowboxOverlay', closeShadowbox],
          ['leaderboardOverlay', closeLeaderboard]
        ];
        for (const [id, fn] of closeable) {
          const el = document.getElementById(id);
          if (el && !el.classList.contains('hidden')) {
            fn();
            return true;
          }
        }
        if (state && state.mode === 'playing') {
          togglePause();
          return true;
        }
        return false;
      });

      window.addEventListener('resize', resizeCanvas);

      let selectedCustomHelmet = 'maverick';

      function renderHelmetPicker() {
        const picker = document.getElementById('customHelmetPicker');
        if (!picker) return;
        picker.innerHTML = '';
        ['maverick', 'iceman', 'viper', 'hollywood'].forEach(hk => {
          const active = hk === selectedCustomHelmet;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `rounded-xl p-1.5 border flex flex-col items-center gap-1 transition cursor-pointer ${
            active ? 'bg-amber-500/25 border-amber-300 shadow-md' : 'bg-slate-900/90 border-slate-700 hover:border-sky-400'
          }`;
          btn.innerHTML = `<img src="${PORTRAIT_URLS[hk]}" alt="${hk}" class="w-12 h-12 object-contain" />`;
          btn.addEventListener('click', () => { selectedCustomHelmet = hk; renderHelmetPicker(); });
          picker.appendChild(btn);
        });
      }

      function renderPilotSelector() {
        const roster = document.getElementById('pilotRosterCards');
        const summary = document.getElementById('selectedPilotSummary');
        const cur = getSelectedPilotCfg();
        const curData = getSelectedPilotData();

        // Update Title Screen Active Pilot Badge
        const activeIcon = document.getElementById('activePilotIcon');
        const activeName = document.getElementById('activePilotName');
        const activeLvl  = document.getElementById('activePilotLvl');
        const perkLine   = document.getElementById('pilotPerkLine');
        if (activeIcon) activeIcon.src = PORTRAIT_URLS[cur.helmet] || PORTRAIT_URLS.maverick;
        if (activeName) activeName.textContent = cur.callsign;
        if (activeLvl)  activeLvl.textContent = `LV.${curData.level}`;
        const _curSpent = getPilotSpentTalentPoints(curData);
        const _curAvail = getPilotAvailableTalentPoints(curData);
        if (perkLine)   perkLine.textContent = `${cur.perk} • ${_curSpent} Ribbons${_curAvail > 0 ? ` (${_curAvail} PT READY!)` : ''}`;
        updateReadyRoomBadges();

        const createBtn = document.getElementById('toggleCreatePilotBtn');
        const createBox = document.getElementById('createPilotBox');
        const descEl = document.getElementById('pilotSelectDesc');
        const swPilotBtn = document.getElementById('switchPilotBtn');
        const l2Open = isLevel2Unlocked();
        if (createBtn) createBtn.classList.add('hidden');
        if (createBox) createBox.classList.add('hidden');
        if (swPilotBtn) swPilotBtn.classList.toggle('hidden', !l2Open);
        if (descEl) {
          descEl.textContent = l2Open
            ? 'Squadron Active: LTJG MAVERICK & rescued LT ICEMAN cleared for Indian Ocean & NASNI Coronado.'
            : 'Level 1 Deployment: LTJG MAVERICK assigned to VF-1.';
        }

        if (!roster) return;
        const visiblePilots = getVisiblePilots();
        roster.className = visiblePilots.length === 1
          ? 'grid grid-cols-1 max-w-[230px] mx-auto gap-2.5 mb-4'
          : 'grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4';
        roster.innerHTML = '';
        visiblePilots.forEach((pl) => {
          const active = pl.id === profileStore.selectedPilot;
          const pd = profileStore.profiles[pl.id] || defaultPilotRecord();
          const xpPct = Math.min(100, Math.round((pd.xp / Math.max(1, pd.xpNext)) * 100));
          const clears = Object.keys(pd.clearedMaps || {}).length;
          const card = document.createElement('button');
          card.type = 'button';
          card.className = `rounded-xl p-2.5 text-center border font-arcade transition cursor-pointer flex flex-col items-center ${
            active
              ? 'bg-sky-500/25 text-white border-amber-300 shadow-lg shadow-sky-500/20'
              : 'bg-slate-950/85 text-slate-300 border-slate-700 hover:border-sky-400'
          }`;
          card.innerHTML = `
            <div class="w-16 h-16 rounded-xl bg-slate-900/90 border border-slate-700/80 flex items-center justify-center mb-1.5 overflow-hidden">
              <img src="${PORTRAIT_URLS[pl.helmet] || PORTRAIT_URLS.maverick}" alt="${pl.callsign}" class="w-14 h-14 object-contain" />
            </div>
            <div class="text-[11px] font-black text-white truncate w-full">${pl.callsign}</div>
            <div class="text-[9px] text-amber-300 font-bold">LV.${pd.level} • ${pl.title}</div>
            <div class="text-[8px] text-slate-400 mt-0.5">${pd.credits} CR • ${clears}/6 CLEARS • ${getPilotAvailableTalentPoints(pd) > 0 ? `<span class="text-emerald-300 font-black">${getPilotAvailableTalentPoints(pd)} PT READY</span>` : `${getPilotSpentTalentPoints(pd)} RIBBONS`}</div>
            ${renderPilotRibbonRack(pl, pd, 'card')}
            <div class="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden mt-1.5">
              <div class="h-full bg-amber-400" style="width:${xpPct}%"></div>
            </div>
          `;
          card.addEventListener('click', () => {
            AudioFX.unlock();
            switchActivePilot(pl.id);
          });
          roster.appendChild(card);
        });
        if (summary) summary.textContent = `ACTIVE: ${cur.callsign} (LV.${curData.level}) • ${cur.perk}`;
        const cpb = document.getElementById('confirmPilotBtn');
        if (cpb) cpb.textContent = (isLevel2Unlocked() && getOwnedAircraft().length > 1) ? 'CHOOSE AIRFRAME ▶' : 'REPORT TO CATAPULT 1 ▶';
      }

      // ============================================================
      // NON-INTERACTIVE 16-BIT PIXEL-ART CINEMATIC INTRO SEQUENCE
      // Plug your custom intro music file into INTRO_MEDIA_SLOTS.introMusicUrl!
      // ============================================================
      const INTRO_MEDIA_SLOTS = {
        introMusicUrl: null, // Drop custom intro track URL here when ready!
        scenes: [
          {
            img: "assets/intro_scene_1.jpg",
            animClass: "intro-anim-rise",
            durationMs: 6600,
            stamp: "NOVEMBER 1986 • INDIAN OCEAN • 0430 LOCAL",
            sub: "UNIDENTIFIED AIRCRAFT JUST CROSSED THE OUTER PERIMETER WITHOUT TRANSPONDERS."
          },
          {
            img: "assets/intro_scene_radar.jpg",
            animClass: "intro-anim-push",
            durationMs: 6600,
            stamp: "USS ENTERPRISE (CVN-65) • COMBAT INFORMATION CENTER",
            sub: "NO MARKINGS. NO WARNINGS. SOVIET PROTOTYPES TESTING THE FLEET'S RESPONSE."
          },
          {
            img: "assets/intro_scene_2.jpg",
            animClass: "intro-anim-pan",
            durationMs: 6600,
            stamp: "VF-1 WOLFPACK • FLIGHT DECK ALERT",
            sub: "COMMAND WANTS INTEL — NOT A WAR. PUSH OUT, SURVIVE THE SWARM, AND BRING IT HOME."
          },
          {
            img: "assets/intro_scene_pilot.jpg",
            animClass: "intro-anim-push",
            durationMs: 6600,
            stamp: "COCKPIT SEALED • SYSTEMS CHECK",
            sub: "GOING UP LEAN — CLOSE-IN GUNS ONLY — UNTIL COMMAND CLEARS FULL SYSTEMS OVER UHF."
          },
          {
            img: "assets/intro_scene_3.jpg",
            animClass: "intro-anim-pan",
            durationMs: 6800,
            stamp: "FLIGHT DECK • DAWN MARSHALING",
            sub: "THE FURTHER YOU FLY FROM THE CARRIER, THE DEADLIER THE SKIES — AND THE BIGGER THE HAUL."
          },
          {
            img: "assets/intro_scene_4.jpg",
            animClass: "intro-anim-push",
            durationMs: 7200,
            stamp: "CATAPULT 1 • ARMED",
            sub: "ONLY THE BEST OF THE BEST MAKE IT BACK TO THE 3-WIRE. STAND BY FOR LAUNCH."
          }
        ]
      };

      const splashOverlay = document.getElementById('splashOverlay');
      const storyIntroOverlay = document.getElementById('storyIntroOverlay');
      const pilotSelectOverlay = document.getElementById('pilotSelectOverlay');
      const createPilotBox = document.getElementById('createPilotBox');
      let introTimers = [];

      function clearIntroTimers() {
        while (introTimers.length) clearTimeout(introTimers.pop());
      }

      function playIntroScene(idx) {
        if (!storyIntroOverlay || storyIntroOverlay.classList.contains('hidden')) return;
        const sc = INTRO_MEDIA_SLOTS.scenes[idx];
        if (!sc) { endStoryIntroToPilotSelect(); return; }
        const imgEl = document.getElementById('storySceneImg');
        const ambientEl = document.getElementById('storySceneAmbient');
        const capWrap = document.getElementById('storyCaptionWrap');
        const stampEl = document.getElementById('storySceneStamp');
        const subEl = document.getElementById('storySceneSub');

        if (imgEl) {
          imgEl.classList.remove('opacity-100', 'intro-anim-rise', 'intro-anim-pan', 'intro-anim-push');
          imgEl.classList.add('opacity-0');
        }
        if (capWrap) {
          capWrap.classList.remove('opacity-100');
          capWrap.classList.add('opacity-0');
        }

        // Swap scene cleanly on black beat, then fade in with slow cinematic motion
        introTimers.push(setTimeout(() => {
          if (!storyIntroOverlay || storyIntroOverlay.classList.contains('hidden')) return;
          if (stampEl) stampEl.textContent = sc.stamp;
          if (subEl) subEl.textContent = sc.sub;
          if (ambientEl) ambientEl.src = sc.img;
          if (imgEl) {
            imgEl.src = sc.img;
            void imgEl.offsetWidth; // restart keyframe animation cleanly
            imgEl.classList.add(sc.animClass, 'opacity-100');
            imgEl.classList.remove('opacity-0');
          }
          if (capWrap) {
            introTimers.push(setTimeout(() => {
              capWrap.classList.remove('opacity-0');
              capWrap.classList.add('opacity-100');
            }, 450));
          }
        }, idx === 0 ? 120 : 650));

        // Fade out near end of beat, then advance automatically
        introTimers.push(setTimeout(() => {
          if (imgEl) { imgEl.classList.remove('opacity-100'); imgEl.classList.add('opacity-0'); }
          if (capWrap) { capWrap.classList.remove('opacity-100'); capWrap.classList.add('opacity-0'); }
        }, sc.durationMs - 700));

        introTimers.push(setTimeout(() => {
          playIntroScene(idx + 1);
        }, sc.durationMs));
      }

      function endStoryIntroToPilotSelect() {
        clearIntroTimers();
        if (storyIntroOverlay) {
          storyIntroOverlay.classList.add('hidden');
          storyIntroOverlay.classList.remove('flex');
        }
        renderPilotSelector();
        renderHelmetPicker();
        openModeSelect();
      }

      function dismissSplashToStoryIntro() {
        if (!splashOverlay || splashOverlay.classList.contains('hidden')) return;
        AudioFX.unlock();
        if (INTRO_MEDIA_SLOTS.introMusicUrl) {
          const bgmEl = document.getElementById('bgmAudio');
          if (bgmEl) { bgmEl.src = INTRO_MEDIA_SLOTS.introMusicUrl; bgmEl.play().catch(() => {}); }
        } else {
          AudioFX.playTrack('menu', false);
        }
        splashOverlay.classList.add('hidden');
        if (storyIntroOverlay) {
          storyIntroOverlay.classList.remove('hidden');
          storyIntroOverlay.classList.add('flex');
          playIntroScene(0);
        } else {
          endStoryIntroToPilotSelect();
        }
      }

      const splashPlayBtn = document.getElementById('splashPlayBtn');
      if (splashPlayBtn) {
        splashPlayBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          dismissSplashToStoryIntro();
        });
      }
      const skipIntroBtn = document.getElementById('skipIntroBtn');
      if (skipIntroBtn) skipIntroBtn.addEventListener('click', (e) => { e.stopPropagation(); endStoryIntroToPilotSelect(); });
      window.addEventListener('keydown', (e) => {
        const settingsOv = document.getElementById('settingsOverlay');
        const resetOv = document.getElementById('resetConfirmOverlay');
        if ((settingsOv && !settingsOv.classList.contains('hidden')) || (resetOv && !resetOv.classList.contains('hidden'))) {
          return;
        }
        if (splashOverlay && !splashOverlay.classList.contains('hidden')) {
          if (!e.repeat && (e.code === 'Enter' || e.code === 'Space')) {
            e.preventDefault();
            dismissSplashToStoryIntro();
          }
        } else if (storyIntroOverlay && !storyIntroOverlay.classList.contains('hidden') && (e.code === 'Escape' || e.code === 'Space' || e.code === 'Enter')) {
          e.preventDefault();
          endStoryIntroToPilotSelect();
        }
      });

      const aircraftSelectOverlay = document.getElementById('aircraftSelectOverlay');
      const confirmPilotBtn = document.getElementById('confirmPilotBtn');
      const pilotToDeckBtn = document.getElementById('pilotToDeckBtn');
      if (pilotToDeckBtn) {
        pilotToDeckBtn.addEventListener('click', () => {
          AudioFX.unlock();
          AudioFX.playTrack('menu', false);
          pilotSelectOverlay.classList.add('hidden');
          pilotSelectOverlay.classList.remove('flex');
          titleOverlay.classList.remove('hidden');
          titleOverlay.classList.add('flex');
          renderAircraftBayUI();
          renderMapSelector();
          refreshRecordLine();
          syncUnlockHud();
        });
      }
      if (confirmPilotBtn) {
        confirmPilotBtn.addEventListener('click', () => {
          AudioFX.unlock();
          pilotSelectOverlay.classList.add('hidden');
          pilotSelectOverlay.classList.remove('flex');
          if (isLevel2Unlocked() && getOwnedAircraft().length > 1) {
            AudioFX.playTrack('menu', false);
            aircraftSelectOverlay.classList.remove('hidden');
            aircraftSelectOverlay.classList.add('flex');
            renderAircraftBayUI();
          } else {
            // Go straight onto Catapult 1 without a menu wall!
            renderAircraftBayUI();
            renderMapSelector();
            refreshRecordLine();
            startGame();
          }
        });
      }
      const backToPilotSelectBtn = document.getElementById('backToPilotSelectBtn');
      if (backToPilotSelectBtn) {
        backToPilotSelectBtn.addEventListener('click', () => {
          aircraftSelectOverlay.classList.add('hidden');
          aircraftSelectOverlay.classList.remove('flex');
          pilotSelectOverlay.classList.remove('hidden');
          pilotSelectOverlay.classList.add('flex');
          renderPilotSelector();
        });
      }
      const confirmAircraftBtn = document.getElementById('confirmAircraftBtn');
      if (confirmAircraftBtn) {
        confirmAircraftBtn.addEventListener('click', () => {
          AudioFX.unlock();
          aircraftSelectOverlay.classList.add('hidden');
          aircraftSelectOverlay.classList.remove('flex');
          titleOverlay.classList.remove('hidden');
          titleOverlay.classList.add('flex');
          renderAircraftBayUI();
          renderMapSelector();
          refreshRecordLine();
        });
      }

      const switchPilotBtn = document.getElementById('switchPilotBtn');
      if (switchPilotBtn) {
        switchPilotBtn.addEventListener('click', () => {
          titleOverlay.classList.add('hidden');
          titleOverlay.classList.remove('flex');
          pilotSelectOverlay.classList.remove('hidden');
          pilotSelectOverlay.classList.add('flex');
          renderPilotSelector();
        });
      }

      const toggleCreatePilotBtn = document.getElementById('toggleCreatePilotBtn');
      const cancelCreatePilotBtn = document.getElementById('cancelCreatePilotBtn');
      const confirmCreatePilotBtn = document.getElementById('confirmCreatePilotBtn');
      if (toggleCreatePilotBtn && createPilotBox) {
        toggleCreatePilotBtn.addEventListener('click', () => {
          createPilotBox.classList.toggle('hidden');
          renderHelmetPicker();
        });
      }
      if (cancelCreatePilotBtn && createPilotBox) {
        cancelCreatePilotBtn.addEventListener('click', () => createPilotBox.classList.add('hidden'));
      }
      if (confirmCreatePilotBtn) {
        confirmCreatePilotBtn.addEventListener('click', () => {
          const inp = document.getElementById('customCallsignInput');
          const sel = document.getElementById('customSpecialtySelect');
          const rawName = (inp ? inp.value : '').trim().toUpperCase().replace(/[^A-Z0-9 _\-]/g, '').slice(0, 12);
          if (!rawName) { if (inp) inp.focus(); return; }
          const id = 'custom_' + rawName.toLowerCase().replace(/\s+/g, '_') + '_' + Date.now().toString(36).slice(-4);
          profileStore.customPilots.push({
            id, callsign: rawName, helmet: selectedCustomHelmet,
            specialty: sel ? sel.value : 'hotshot'
          });
          profileStore.profiles[id] = defaultPilotRecord();
          if (inp) inp.value = '';
          createPilotBox.classList.add('hidden');
          switchActivePilot(id);
          AudioFX.levelUp();
        });
      }

      function renderAircraftBayUI() {
        const owned = getOwnedAircraft();
        const curAc = getSelectedAircraftCfg();
        const curPl = getSelectedPilotCfg();
        const activeSyn = getPilotAircraftSynergy(curPl, curAc);
        const roleLine = document.getElementById('aircraftRoleLine');
        if (roleLine) {
          if (isDemoModeActive(profileStore)) {
            roleLine.textContent = owned.length >= AIRCRAFT.length
              ? `ALL ${AIRCRAFT.length}/${AIRCRAFT.length} DEMO AIRFRAMES UNLOCKED`
              : `${owned.length}/${AIRCRAFT.length} UNLOCKED • BUZZ TOWER FOR NEXT`;
          } else {
            roleLine.textContent = activeSyn ? `${activeSyn.name} (${curAc.short})` : `${curAc.name} • ${curAc.role}`;
          }
        }

        // 0. Splash Screen 3 Aircraft Select Cards!
        const splashCards = document.getElementById('splashAircraftCards');
        const acPilotIcon = document.getElementById('acPilotIcon');
        const acPilotLabel = document.getElementById('acPilotLabel');
        const synStatus = document.getElementById('splashSynergyStatus');
        if (acPilotIcon) acPilotIcon.src = PORTRAIT_URLS[curPl.helmet] || PORTRAIT_URLS.maverick;
        if (acPilotLabel) acPilotLabel.textContent = `${curPl.callsign} • ${profile.credits} CR`;
        if (synStatus) synStatus.textContent = activeSyn ? `${activeSyn.name}: ${activeSyn.desc}` : `${curAc.name} READY FOR LAUNCH`;

        const visibleAcs = getVisibleAircraft();
        if (splashCards) {
          splashCards.innerHTML = '';
          visibleAcs.forEach(ac => {
            const isOwned = owned.includes(ac.id);
            const active = ac.id === curAc.id;
            const canBuy = !isOwned && profile.credits >= ac.cost;
            const syn = getPilotAircraftSynergy(curPl, ac);
            const bm = getBallisticManeuver(ac.id);
            const card = document.createElement('div');
            card.className = `aircraft-showcase-card rounded-xl p-3.5 flex flex-col justify-between gap-2.5 ${active ? 'is-equipped' : ''}`;
            card.innerHTML = `
              <div>
                <div class="flex items-center justify-between gap-2 mb-2">
                  <span class="font-arcade text-[10px] font-black tracking-wider ${ac.roleColor}">${ac.role}</span>
                  ${syn ? `<span class="font-arcade text-[9px] px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/50 font-black">★ SYNERGY</span>` : ''}
                </div>
                <div class="aircraft-bay-pad w-full h-24 rounded-lg flex items-center justify-center mb-2.5">
                  <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.name}" class="w-20 h-20 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.65)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
                </div>
                <div class="font-arcade text-sm font-black text-white tracking-wide">${ac.name}</div>
                <p class="text-[11px] text-slate-300 leading-snug mt-1">${ac.desc}</p>
                <div class="mt-2 px-2 py-1 rounded bg-slate-900/75 border border-slate-700/70 text-[10px] leading-snug">
                  <span class="font-arcade font-black tracking-wider" style="color:${bm.color}">ALT-SWAP: ${bm.name}</span>
                  <div class="text-slate-300 mt-0.5">${bm.shortDesc}</div>
                </div>
                ${syn ? `<div class="mt-2 text-[10px] font-arcade text-amber-300 font-bold leading-snug">${syn.name}: ${syn.desc}</div>` : ''}
              </div>
              <button type="button" class="w-full py-2 rounded-lg font-arcade text-[11px] font-black tracking-wider transition cursor-pointer ${
                active
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/60'
                  : (isOwned
                      ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      : (canBuy ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'))
              }">${active ? '✓ SELECTED' : (isOwned ? 'FLY THIS JET' : `UNLOCK UNIVERSAL • ${ac.cost} CR`)}</button>
            `;
            const b = card.querySelector('button');
            b.addEventListener('click', () => {
              if (active) return;
              if (isOwned) {
                profile.selectedAircraft = ac.id;
                saveProfile();
                AudioFX.planeSwap(true);
                renderAircraftBayUI();
              } else if (canBuy) {
                profile.credits -= ac.cost;
                profileStore.ownedAircraft = [...owned, ac.id];
                profile.selectedAircraft = ac.id;
                saveProfile();
                AudioFX.levelUp();
                renderAircraftBayUI();
              }
            });
            splashCards.appendChild(card);
          });
        }

        // 1. Flight Deck Illuminated Aircraft Selector Cards
        const titleGrid = document.getElementById('titleAircraftGrid');
        if (titleGrid) {
          const isSingleAc = visibleAcs.length === 1;
          titleGrid.className = isSingleAc
            ? 'grid grid-cols-1 gap-2'
            : (visibleAcs.length === 2 ? 'grid grid-cols-2 gap-2' : 'grid grid-cols-1 sm:grid-cols-3 gap-2');
          titleGrid.innerHTML = '';
          visibleAcs.forEach(ac => {
            const isOwned = owned.includes(ac.id);
            const active = ac.id === curAc.id;
            const syn = getPilotAircraftSynergy(curPl, ac);
            const btn = document.createElement('button');
            btn.type = 'button';
            if (isSingleAc) {
              btn.className = `aircraft-showcase-card rounded-xl p-3.5 font-arcade text-left cursor-pointer flex items-center gap-4 ${active ? 'is-equipped' : ''}`;
              btn.innerHTML = `
                <div class="aircraft-bay-pad w-20 h-20 rounded-xl flex items-center justify-center shrink-0">
                  <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.name}" class="w-16 h-16 object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.7)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <div class="text-sm font-black text-white tracking-wide">${ac.name}</div>
                    ${syn ? `<span class="text-[9px] px-2 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/50 font-black">${syn.name}</span>` : ''}
                  </div>
                  <div class="text-[10px] font-bold mt-0.5 ${isOwned ? ac.roleColor : 'text-amber-300'}">${isOwned ? ac.role : `LOCKED • ${ac.cost} CR`}</div>
                  <p class="font-sans text-xs text-slate-300 leading-snug mt-1.5">${ac.desc}</p>
                </div>
              `;
            } else {
              btn.className = `aircraft-showcase-card rounded-xl p-2 font-arcade text-left cursor-pointer flex items-center gap-2.5 ${active ? 'is-equipped' : ''}`;
              btn.innerHTML = `
                <div class="aircraft-bay-pad w-12 h-12 rounded-lg flex items-center justify-center shrink-0">
                  <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.short}" class="w-10 h-10 object-contain drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="text-[11px] font-black text-white leading-tight">${ac.short}</div>
                  <div class="text-[9px] font-bold mt-0.5 leading-tight ${isOwned ? ac.roleColor : 'text-amber-300'}">${isOwned ? ac.role : `LOCKED • ${ac.cost} CR`}</div>
                </div>
              `;
            }
            btn.addEventListener('click', () => {
              if (isOwned) {
                profile.selectedAircraft = ac.id;
                saveProfile();
                renderAircraftBayUI();
              } else {
                AudioFX.unlock();
                openHangar(null);
              }
            });
            titleGrid.appendChild(btn);
          });
        }

        // 2. Full Hangar Aircraft Showcase Bay Cards (Buy / Equip!)
        const hangarGrid = document.getElementById('hangarAircraftGrid');
        if (hangarGrid) {
          hangarGrid.className = visibleAcs.length === 1
            ? 'grid grid-cols-1 sm:max-w-md gap-3'
            : 'grid grid-cols-1 md:grid-cols-3 gap-3';
          hangarGrid.innerHTML = '';
          visibleAcs.forEach(ac => {
            const isOwned = owned.includes(ac.id);
            const active = ac.id === curAc.id;
            const canBuy = !isOwned && profile.credits >= ac.cost;
            const syn = getPilotAircraftSynergy(curPl, ac);
            const card = document.createElement('div');
            card.className = `aircraft-showcase-card rounded-xl p-3.5 flex flex-col justify-between gap-3 ${active ? 'is-equipped' : ''}`;
            card.innerHTML = `
              <div class="flex items-start gap-3">
                <div class="aircraft-bay-pad w-16 h-16 rounded-xl flex items-center justify-center shrink-0">
                  <img src="${SPRITE_URLS[ac.sprite]}" alt="${ac.name}" class="w-14 h-14 object-contain drop-shadow-[0_8px_10px_rgba(0,0,0,0.7)] ${isOwned ? '' : 'opacity-45 grayscale'}" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-1.5 flex-wrap">
                    <div class="font-arcade text-xs font-black text-white">${ac.name}</div>
                    ${syn ? `<span class="font-arcade text-[8px] px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-200 border border-amber-400/50 font-black">★ SYNERGY</span>` : ''}
                  </div>
                  <div class="font-arcade text-[10px] font-bold mt-0.5 ${ac.roleColor}">${ac.role}</div>
                  <div class="text-[11px] text-slate-300 leading-snug mt-1">${ac.desc}</div>
                </div>
              </div>
              <button type="button" class="w-full py-2 rounded-lg font-arcade text-[11px] font-black tracking-wider transition cursor-pointer ${
                active
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/60'
                  : (isOwned
                      ? 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                      : (canBuy ? 'bg-amber-400 hover:bg-amber-300 text-slate-950' : 'bg-slate-800 text-slate-500 cursor-not-allowed'))
              }">${active ? '✓ EQUIPPED' : (isOwned ? 'SELECT AIRFRAME' : `BUY AIRFRAME • ${ac.cost} CR`)}</button>
            `;
            const btn = card.querySelector('button');
            btn.addEventListener('click', () => {
              if (active) return;
              if (isOwned) {
                profile.selectedAircraft = ac.id;
                saveProfile();
                AudioFX.planeSwap(true);
                renderAircraftBayUI();
              } else if (canBuy) {
                profile.credits -= ac.cost;
                profileStore.ownedAircraft = [...owned, ac.id];
                profile.selectedAircraft = ac.id;
                saveProfile();
                AudioFX.levelUp();
                renderHangarUI();
              }
            });
            hangarGrid.appendChild(card);
          });
        }
      }

      function renderMapSelector() {
        const panel = document.getElementById('theaterSelectorPanel');
        if (panel) panel.classList.remove('hidden');
        const levelUnlockedFlags = [
          true,
          isLevel2Unlocked(),
          isLevel3Unlocked(),
          isLevel4Unlocked(),
          isLevel5Unlocked(),
          isLevel6Unlocked()
        ];
        selectedMapIdx = clampSelectedMapIdx(selectedMapIdx, profileStore, getMaxUnlockedMapIdx());
        profile.currentCampaignIdx = selectedMapIdx;
        const grid = document.getElementById('mapSelectorGrid');
        const desc = document.getElementById('mapDescLine');
        if (!grid) return;
        grid.className = 'grid grid-cols-3 gap-2';
        grid.innerHTML = '';
        const demoOn = isDemoModeActive(profileStore);
        MAPS.forEach((m, idx) => {
          const allowed = isTheaterUnlockedForPlayer(idx, profileStore, levelUnlockedFlags[idx]);
          const isSelected = allowed && idx === selectedMapIdx;
          const cleared = !!profile.clearedMaps[m.id];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.dataset.mapIdx = String(idx);
          if (!allowed) {
            btn.disabled = true;
            btn.setAttribute('aria-disabled', 'true');
            btn.dataset.locked = 'true';
            btn.className = 'rounded-lg py-2 px-2 text-center border font-arcade text-[10px] font-black transition opacity-50 grayscale cursor-not-allowed select-none bg-slate-900/55 text-slate-300 border-slate-600/70';
            btn.innerHTML = `<div>LEVEL ${m.num}</div><div class="text-[8.5px] text-slate-400 truncate">${demoOn ? 'COMING SOON' : 'LOCKED'}</div>`;
          } else {
            btn.disabled = false;
            btn.setAttribute('aria-disabled', 'false');
            btn.dataset.locked = 'false';
            btn.className = `rounded-lg py-2 px-2 text-center border font-arcade text-[10px] font-black transition cursor-pointer ${
              isSelected
                ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                : 'bg-slate-900/90 text-sky-200 border-sky-400/50 hover:border-amber-300'
            }`;
            btn.innerHTML = `<div>${cleared ? '✓ ' : ''}LEVEL ${m.num}</div><div class="text-[9px] opacity-90 truncate">${m.short}</div>`;
            btn.addEventListener('click', () => {
              if (!isTheaterUnlockedForPlayer(idx, profileStore, levelUnlockedFlags[idx])) return;
              AudioFX.unlock();
              selectedMapIdx = idx;
              profile.currentCampaignIdx = idx;
              saveProfile();
              renderMapSelector();
              refreshRecordLine();
            });
          }
          grid.appendChild(btn);
        });
        if (desc) desc.textContent = getCurrentMap().name;
      }

      window.__CC_DEBUG__ = {
        getState: () => state,
        getProfile: () => profile,
        getAircraft: () => getSelectedAircraftCfg(),
        getBallisticManeuver: (acId) => getBallisticManeuver(acId || getSelectedAircraftCfg().id),
        swapPlane: () => swapPlane(),
        openUpgradeModal: (forcedGrailId = null) => openUpgradeModal(false, forcedGrailId),
        rerollUpgrade: () => triggerUpgradeReroll(),
        spawnBearBoss: () => spawnStageBoss(1),
        spawnSokolBoss: () => spawnSurfaceBoss(1),
        spawnVlastitelBoss: () => spawnStageBoss(2),
        spawnZubrBoss: () => spawnSurfaceBoss(2),
        spawnLunBoss: () => spawnStageBoss(3),
        spawnBe2500Boss: () => spawnSurfaceBoss(3),
        getSessionUnlocks: () => ({ ...sessionUnlocks }),
        applyDamageToBearAt: (bear, dmg, hx, hy, hr, hk, tur) => applyDamageToBearAt(bear, dmg, hx, hy, hr, hk, tur),
        applyDamageToSokolAt: (sokol, dmg, hx, hy, hr, hk, tur) => applyDamageToSokolAt(sokol, dmg, hx, hy, hr, hk, tur),
        applyDamageToVlastitelAt: (v, dmg, hx, hy, hr, hk, sub) => applyDamageToVlastitelAt(v, dmg, hx, hy, hr, hk, sub),
        getCameraZoom: () => ({ camZoom, baseCamZoom, altCam: { ...altCam }, W, H, viewW, viewH }),
        getEngageCueState: () => engageCue,
        pushTracer: (tr) => pushTracer(tr),
        spawnExplosion: (x, y, plane, color, count, big) => spawnExplosion(x, y, plane, color, count, big),
        spawnRing: (x, y, color, sR, mR, plane) => spawnRing(x, y, color, sR, mR, plane),
        getPlaytestWallState: () => ({
          wallEnabled: PLAYTEST_WALL_ENABLED,
          demoMode: isDemoModeActive(profileStore),
          devMode: isDevOverrideActive(profileStore),
          storyAllowed: isStoryModeUnlockedForPlayer(profileStore),
          selectedMapIdx,
          currentMapId: getCurrentMap().id,
          currentCampaignIdx: profile.currentCampaignIdx,
          maxUnlockedMapIdx: getMaxUnlockedMapIdx(),
          ownedAircraft: [...getOwnedAircraft()],
          visibleAircraft: getVisibleAircraft().map(a => a.id),
          selectedAircraft: getSelectedAircraftCfg().id,
          levelsUnlocked: [true, isLevel2Unlocked(), isLevel3Unlocked(), isLevel4Unlocked(), isLevel5Unlocked(), isLevel6Unlocked()]
        }),
        activateDevTestMode: () => activateDevTestMode(),
        disableDevTestMode: () => disableDevTestMode(),
        finishTowerBuzz: () => finishTowerBuzz(),
        completeExtraction: () => completeExtraction(),
        openModeSelect: () => openModeSelect(),
        openArcadeTitle: () => openArcadeTitle(),
        openPitHub: (tab = 'binder') => openPitHub(tab),
        openPitMintPreview: (snap = null) => openPitMintModal(snap),
        getPitVault: () => (pitHub ? pitHub.getVault() : null),
        launchPitDuel: (tier = 'match', modeId = 'duel_1v1') => pitHub && pitHub.launchAiDuel(tier, modeId),
        getPitArenaMatch: () => (pitHub ? pitHub.getArenaMatch() : null),
        debugPitVictory: (tier = 'mythic') => pitHub && pitHub.debugTriggerVictory(tier),
        unlockSessionSystems: (includeBallistic = true) => {
          sessionUnlocks.altitude = true;
          sessionUnlocks.missiles = true;
          sessionUnlocks.afterburner = true;
          sessionUnlocks.superState = true;
          sessionUnlocks.ballisticManeuver = Boolean(includeBallistic);
          if (profileStore) profileStore.level2Unlocked = true;
          _acCacheKey = '';
          renderAircraftBayUI();
        },
        selectAircraftById: (acId) => {
          const found = AIRCRAFT.find((a) => a.id === acId);
          if (found) {
            if (profileStore) {
              profileStore.level2Unlocked = true;
              const owned = Array.isArray(profileStore.ownedAircraft) ? profileStore.ownedAircraft : ['f14'];
              if (!owned.includes(acId)) profileStore.ownedAircraft = [...owned, acId];
            }
            profile.selectedAircraft = acId;
            _acCacheKey = '';
            renderAircraftBayUI();
            return true;
          }
          return false;
        },
        getManualAimState: () => {
          const s = manualAim.getState();
          return {
            ...s,
            lockedTarget: s.lockedTarget ? { id: s.lockedTarget.id, type: s.lockedTarget.type, x: s.lockedTarget.x, y: s.lockedTarget.y, hp: s.lockedTarget.hp, plane: s.lockedTarget.plane } : null,
            altMismatchTarget: s.altMismatchTarget ? { id: s.altMismatchTarget.id, type: s.altMismatchTarget.type, x: s.altMismatchTarget.x, y: s.altMismatchTarget.y, hp: s.altMismatchTarget.hp, plane: s.altMismatchTarget.plane } : null
          };
        },
        getGamepadState: () => ({
          ...gpFrame,
          activeScheme,
          preferredScheme: controlSettings.preferredScheme,
          lastInputDevice,
          mobileTouchViewport: isMobileTouchViewport()
        }),
        setControlScheme: (scheme) => setPreferredControlScheme(scheme),
        setManualAimEnabled: (enabled, source = 'mouse', screenX = null, screenY = null) => {
          const res = manualAim.setManualEnabled(Boolean(enabled), source, screenX, screenY);
          if (state && state.player) {
            manualAim.update(1 / 60, {
              mode: state.mode,
              superActive: state.player.superActive,
              playerX: state.player.x,
              playerY: state.player.y,
              playerHeading: state.player.heading,
              camX: state.camX,
              camY: state.camY,
              W, H
            });
          }
          syncGunControlHudPill(true);
          return res;
        }
      };

      const _bootCoronado = () => {
        applyGraphicsQuality((runtimeSettings && runtimeSettings.graphicsQuality) || 'high');
        resizeCanvas();
        syncPlaytestWallUI();
        refreshDevConsoleBtn();
        renderPilotSelector();
        renderAircraftBayUI();
        renderMapSelector();
        state = createInitialState('title');
        refreshRecordLine();
        syncControlSchemeUI(true);
        lastTime = null;
        simAccum = 0;
        if (animFrameId) cancelAnimationFrame(animFrameId);
        animFrameId = requestAnimationFrame(loop);
      };
      if (document.readyState === 'complete') _bootCoronado();
      else window.addEventListener('load', _bootCoronado, { once: true });

}
