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
  OCEAN_CVBG_ESCORTS,
  OCEAN_ZONE_NM,
  OCEAN_PX_PER_NM,
  isTrueScaleOceanTheme,
  getTheaterPxPerNm,
  getTheaterSafeZoneNm,
  getTheaterSafeZonePx,
  getTheaterCarrierCiwsPx,
  getTheaterZoneReqNm,
  getOceanMinZoneRadiusPx,
  getOceanBattleGroupThreatInfo
} from "../engine/oceanScale.js";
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
import { getRemintDustCost } from "../pit/mintCeremony.js";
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
  shouldAllowUnlockPastLevel2,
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
  ZONE4_BOSS_CONFIG,
  getZone4BossConfig,
  initZone4BossState,
  getAliveZone4Subsystems,
  getZone4SubsystemStage,
  findNearestAliveZone4Subsystem,
  resolveZone4Hit,
  stepZone4BossBehavior,
  computeZone4DeathPose
} from "../engine/zone4BossSystem.js";
import {
  drawZone4BossVisuals,
  drawZone4DeathCinematic,
  drawZone4WreckLandmark
} from "../vfx/zone4BossRenderer.js";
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
  resolveCatapultTargetPlane,
  computeFlightDeckProximity,
  stepAltitudeCameraState,
  computePlayerAltitudeScale,
  getAltitudeSpeedMultiplier,
  computeCloudLayerMetrics,
  computeAngelsLayerVisibility,
  drawAltitudeAtmosphereGrade,
  drawCloudPunchVeil
} from "../engine/altitudeCamera.js";
import { stepRelativeKeyboardSteering, stepRelativeGamepadSteering } from "../engine/keyboardSteering.js";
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
  ARCADE_MAPS,
  PAX_LAND_POLY,
  SAFE_ZONE_NM,
  SAFE_ZONE_PX,
  ESCORT_CIWS_PX,
  getThreatInfo,
  PLANE_CFG,
  UPGRADE_POOL
} from "../data/theaters.js";
import {
  CVN65_DECK,
  carrierLocalToWorld,
  sampleCat1WorldPos,
  isPointOnCarrierDeck
} from "../engine/carrierDeckGeo.js";
import { isHormuzOceanAt } from "../data/hormuzGeo.js";
import { drawHormuzWorld } from "../vfx/hormuzMapRenderer.js";
import {
  DEFAULT_HORMUZ_SEED,
  generateLinearCorridor,
  sampleCorridorAt,
  getCorridorThreatInfo,
  sampleCorridorVisualPalette,
  stepCorridorForwardFlight,
  isCorridorWaterAt,
  resolveHardDeckCanyonWall,
  stepAngels20CorridorPushback,
  resetCorridorProps
} from "../engine/corridorMapGen.js";
import { drawCorridorWorld } from "../vfx/corridorMapRenderer.js";
import {
  drawOceanSwellsAndCaustics,
  drawPacificCloudShadows,
  drawHardDeckDownwash,
  drawMachVaporCone
} from "../vfx/oceanAtmosphereVfx.js";
import { resolveTheaterGradeMode } from "../vfx/PixiPostShaders.js";
import {
  initHormuzBossState,
  findHormuzSubsystemAt,
  resolveHormuzBossHit,
  stepHormuzBossBehavior,
  getHormuzBossHudState
} from "../engine/hormuzBossSystem.js";
import { drawHormuzBossVisuals, drawHormuzOrdnance } from "../vfx/hormuzBossRenderer.js";
import {
  createHormuzTacticsState,
  stepHormuzAltitudeTactics,
  resolveHormuzPropHit,
  checkHormuzBossMilestone,
  computeHormuzActiveBossHoldY,
  stepHormuzCanyonEnemyAI
} from "../engine/hormuzCombatSystem.js";
import {
  computeGlassCannonSpeedDmgMult,
  getPlayerGlassCannonSpeedDmgMult
} from "../engine/speedDamageScaling.js";
import {
  COLLISION_PHYSICS_CFG,
  stepCollisionKnockback,
  resolveAirframeContact,
  checkCorridorEnemyWallSlam
} from "../engine/collisionPhysics.js";
import {
  FORMATIONS_ENABLED,
  FORMATION_TUNING,
  rollFormationPlan,
  attachFormationGroup,
  isFormationLeaderActive,
  stepFormationWingmanSteering
} from "../engine/formationSystem.js";
import { UI_ICONS, getRelicIconSvg } from "../data/icons.js";
import {
  BOSS_RELICS,
  LEVEL1_EPIC_BOSS_KEYS,
  STAGE_BOSSES,
  SURFACE_BOSSES_OCEAN,
  SURFACE_BOSSES_LAND,
  STAGE_BOSSES_L2,
  SURFACE_BOSSES_L2,
  STAGE_BOSSES_HORMUZ,
  STAGE_BOSSES_L3,
  SURFACE_BOSSES_L3,
  STAGE_BOSSES_L4,
  SURFACE_BOSSES_L4,
  STAGE_BOSSES_L5,
  SURFACE_BOSSES_L5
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
import { SPRITE_URLS, PORTRAIT_URLS, createSpriteAtlas } from "../data/spriteAtlas.js";
import { createCinematicIntroController } from "../ui/cinematicIntro.js";
import { createDevConsoleController } from "../ui/devConsoleController.js";
import { createStoryModeEngine } from "../story/storyModeEngine.js";
import { createHangarAndCareerUI } from "../ui/hangarAndCareerUI.js";
import { createEnemySpawnAndBossSystem } from "../engine/enemySpawnAndBosses.js";
import { createArsenalSystem } from "../engine/arsenalSystem.js";
import { createDamageAndLootSystem } from "../engine/damageAndLootSystem.js";
import { createWorldRenderer } from "../vfx/worldRenderer.js";
import { createNinjaMiniGame } from "../story/miniGameNinja.js";
import { createVolleyballMiniGame } from "../story/miniGameVolleyball.js";
import { createOClubMiniGame } from "../story/miniGameOClub.js";
import {
  collectTrailSegmentHits,
  createAfterburnerTrailState,
  hasActiveTrailSegments,
  resetAfterburnerTrails,
  stepAfterburnerTrails
} from "../vfx/AfterburnerTrailSystem.js";

export function startCoronadoGame(pixiVfx, services = {}) {
  const saveService = services.saveService || createSaveService();
  const platformBridge = services.platformBridge || createPlatformBridge();
  let runtimeSettings = saveService.loadSettings();
  const hasPixi = () => Boolean(pixiVfx && pixiVfx.ready);
  const _napalmFallbackTrail = createAfterburnerTrailState();
  let _lastRenderDt = 1 / 60;
  let activeArea51Controller = null;
  let area51LoadSeq = 0;

      // ============================================================
      // CANVAS & VIEWPORT
      // ============================================================
      const canvas = document.getElementById('gameCanvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      let viewW = window.innerWidth;
      let viewH = window.innerHeight;
      let baseCamZoom = computeCameraZoom(viewW, viewH, isMobileTouchViewport()) * 1.20;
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
            const isHormuz = getCurrentMap().theme === 'hormuz';
            const useThreatSea = isHormuz ? Boolean(threat && threat.seaTop && threat.seaBot) : (threat.lvl >= 3);
            const topCol = isSuper ? '#1e1038' : (useThreatSea ? threat.seaTop : pal.seaTop);
            const botCol = isSuper ? '#091632' : (useThreatSea ? threat.seaBot : pal.seaBot);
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
        let zMult = isFlightZoomMode ? (altCam.zoomMult || 1.0) : 1.0;
        if (state && (state.mode === 'catshot' || state.mode === 'preflight') && state.catShot && Number.isFinite(state.catShot.camZoomMult) && state.catShot.camZoomMult > 0) {
          zMult = state.catShot.camZoomMult;
        }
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
        baseCamZoom = computeCameraZoom(viewW, viewH, isMobileTouchViewport()) * 1.20;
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
      // 90s ARCADE PIXEL-ART SPRITE ATLAS (extracted to ../data/spriteAtlas.js)
      // ============================================================
      const { SPRITES, PORTRAIT_IMGS, spriteReady, portraitReady } = createSpriteAtlas();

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
            repulsor: 2.0, astralNova: 4.0, omegaCd: 2.5, napalmDrop: 0.1, napalmTrailTick: 0.08,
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

      let _activeCorridorSeed = DEFAULT_HORMUZ_SEED;
      let _activeCorridorCache = null;
      function getActiveCorridor() {
        const cm = getCurrentMap();
        if (cm.theme !== 'hormuz') return null;
        if (!_activeCorridorCache || _activeCorridorCache.seed !== _activeCorridorSeed) {
          _activeCorridorCache = generateLinearCorridor(_activeCorridorSeed);
          _activeCorridorCache.sampleAt = (sx, sy) => sampleCorridorAt(_activeCorridorCache, sx, sy);
        }
        return _activeCorridorCache;
      }

      function isSoloBossTheater() {
        return getCurrentMap().theme === 'hormuz';
      }

      function isOceanAt(x, y) {
        const cm = getCurrentMap();
        if (cm.theme === 'ocean') return true;
        if (cm.theme === 'hormuz') {
          const cor = getActiveCorridor();
          return cor ? isCorridorWaterAt(cor, x, y) : isHormuzOceanAt(x, y);
        }
        if (cm.theme === 'coronado') return RealWorldGeo.isWaterAt(x, y);
        if (cm.theme === 'pax') return !RealWorldGeo.pointInPoly(x, y, PAX_LAND_POLY);
        return false;
      }

      // AWACS ROE Cleared-Airspace Corridor: locks outer zones until current zone's Air & Naval bosses are splashed!
      function getClearedAirspaceInfo() {
        const cm = getCurrentMap();
        if (cm.usesRingZones === false) {
          return { maxZone: 4, maxNM: Infinity, maxPx: Infinity, lockedNext: null };
        }
        const isOcean = isTrueScaleOceanTheme(cm.theme);
        const pxPerNm = isOcean ? OCEAN_PX_PER_NM : 140;
        const z1Cap = isOcean ? (OCEAN_ZONE_NM.z1Max - 0.1) : 15.6;
        const z2Cap = isOcean ? (OCEAN_ZONE_NM.z2Max - 0.1) : 35.6;
        const z3Cap = isOcean ? (OCEAN_ZONE_NM.z3Max - 0.15) : 75.6;
        if (!state) return { maxZone: 1, maxNM: z1Cap, maxPx: z1Cap * pxPerNm, lockedNext: 2 };
        const z1Done = !!(state.bossDefeatedStages[1] && state.surfaceBossDefeatedStages[1]);
        if (!z1Done) return { maxZone: 1, maxNM: z1Cap, maxPx: z1Cap * pxPerNm, lockedNext: 2 };
        const z2Done = !!(state.bossDefeatedStages[2] && state.surfaceBossDefeatedStages[2]);
        if (!z2Done) return { maxZone: 2, maxNM: z2Cap, maxPx: z2Cap * pxPerNm, lockedNext: 3 };
        const z3Done = !!(state.bossDefeatedStages[3] && state.surfaceBossDefeatedStages[3]);
        if (!z3Done) return { maxZone: 3, maxNM: z3Cap, maxPx: z3Cap * pxPerNm, lockedNext: 4 };
        return { maxZone: 4, maxNM: Infinity, maxPx: Infinity, lockedNext: null };
      }

      function getActiveRoeMaxPx() {
        const df = getDevFlags();
        if ((df && df.noRoeWall) || (state && state.storyMode && state.storyMode.active)) return Infinity;
        return getClearedAirspaceInfo().maxPx;
      }

      function getEffectiveThreatInfo(distNM) {
        const cor = getActiveCorridor();
        if (cor && state && state.player) {
          return getCorridorThreatInfo(cor, state.player.x, state.player.y);
        }
        const th = getCurrentMap().theme;
        if (isTrueScaleOceanTheme(th)) {
          return getOceanBattleGroupThreatInfo(clampDistNMToClearedAirspace(distNM, getActiveRoeMaxPx(), OCEAN_PX_PER_NM));
        }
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
        if (th === 'area51') return null;
        if (th === 'chinalake') return STAGE_BOSSES_L5[stageLvl];
        if (th === 'pax') return STAGE_BOSSES_L4[stageLvl];
        if (th === 'miramar') return STAGE_BOSSES_L3[stageLvl];
        if (th === 'hormuz') return STAGE_BOSSES_HORMUZ[stageLvl];
        if (th === 'coronado') return STAGE_BOSSES_L2[stageLvl];
        return STAGE_BOSSES[stageLvl];
      }

      function getSurfaceBossCfg(stageLvl, x, y) {
        const th = getCurrentMap().theme;
        if (th === 'area51') return null;
        if (th === 'chinalake') return SURFACE_BOSSES_L5[stageLvl];
        if (th === 'pax') return SURFACE_BOSSES_L4[stageLvl];
        if (th === 'miramar') return SURFACE_BOSSES_L3[stageLvl];
        if (th === 'coronado' || th === 'hormuz') return SURFACE_BOSSES_L2[stageLvl];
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
        if (!shouldAllowUnlockPastLevel2(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level3Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && (profile.clearedMaps.coronado || profile.clearedMaps.persian_gulf)) return true;
        return false;
      }
      function isLevel4Unlocked() {
        if (!shouldAllowUnlockPastLevel2(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level4Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.miramar) return true;
        return false;
      }
      function isLevel5Unlocked() {
        if (!shouldAllowUnlockPastLevel2(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level5Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && profile.clearedMaps.pax_river) return true;
        return false;
      }
      function isLevel6Unlocked() {
        if (!shouldAllowUnlockPastLevel2(typeof profileStore !== 'undefined' ? profileStore : null)) return false;
        const df = getDevFlags();
        if (df && df.unlockAllLevels) return true;
        if (typeof profileStore !== 'undefined' && profileStore && profileStore.level6Unlocked) return true;
        if (typeof profile !== 'undefined' && profile && profile.clearedMaps && (profile.clearedMaps.china_lake || profile.clearedMaps.persian_gulf)) return true;
        return false;
      }
      function getMaxUnlockedMapIdx() {
        if (isLevel2Unlocked() || isLevel3Unlocked() || isLevel6Unlocked()) return 6;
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
        selectedMapIdx = 6;
        profile.currentCampaignIdx = 6;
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

      // Shadowbox & Leaderboard UI extracted to ../ui/hangarAndCareerUI.js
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
          key: 'afterburner', zoneReq: 1, zoneKillsReq: 20, shortLabel: 'BURNER', blocking: true,
          portrait: 'viper', sender: 'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
          line: () => `"I know she looks like a big fat slow ugly commie Bear, and it is, but rumors are she can really move when pissed off."`,
          badge: () => getSelectedAircraftCfg().hasAfterburner
            ? '★ UNLOCKED: AFTERBURNER (HOLD SHIFT / BURNER BTN)'
            : '★ UNLOCKED: MIL-POWER OVERDRIVE (HOLD SHIFT / BTN)'
        },
        {
          key: 'superState', zoneReq: 4, zoneKillsReq: 30, shortLabel: 'SUPER MODE', blocking: true,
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

      // True-Scale Carrier Battle Group (CVBG) Picket Fleet around USS Enterprise (CVN-65, 1260px = 342.3m -> 6816px/NM):
      // - CG-52 USS BUNKER HILL ("Shotgun" Aegis Cruiser, 636px): ~1.0 NM ahead-starboard (Zone 1)
      // - DDG-51 / DDG-52 (Arleigh Burke DDGs, 566px): ~2.3–2.5 NM port-bow & stbd-quarter flank screen (Zone 1)
      // - DDG-53 (Arleigh Burke DDG, 566px): ~5.6 NM outer AAW picket (Zone 2)
      // - DDG-54 (Arleigh Burke DDG, 566px): ~10.4 NM deep forward radar picket (Zone 3)
      const escortOffsets = OCEAN_CVBG_ESCORTS;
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
        if (getCurrentMap().theme === 'hormuz') {
          // Keep 2 Aegis/DDG escorts cleanly flanking USS Nimitz inside the wide southern Staging Basin
          const hormuzBasinSlots = [
            { x: -640, y: -160 },
            { x:  650, y: -130 }
          ];
          const slot = hormuzBasinSlots[idx];
          if (!slot) {
            _esPosTmp.x = 999999;
            _esPosTmp.y = 999999;
            _esPosTmp.yaw = 0;
            return _esPosTmp;
          }
          _esPosTmp.x = slot.x + Math.sin(t * 0.22 + ph) * 28;
          _esPosTmp.y = slot.y + Math.cos(t * 0.17 + ph) * 42;
          _esPosTmp.yaw = 0;
          return _esPosTmp;
        }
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
        const _initCor = getActiveCorridor();
        if (_initCor) resetCorridorProps(_initCor);
        const _isCarrierInit = _curMap.baseType !== 'airbase';
        const _initSpawnX = _isCarrierInit ? CVN65_DECK.cat1.stage.x : 0;
        const _initSpawnY = _isCarrierInit ? CVN65_DECK.cat1.stage.y : -10;
        const _initHeading = _isCarrierInit ? CVN65_DECK.cat1.angle : (-Math.PI / 2);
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
          hormuzTactics: createHormuzTacticsState(),
          hormuzVictoryCarrier: null,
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
          camX: ((mode === 'catshot' || mode === 'preflight') && _isCarrierInit) ? 0 : _initSpawnX,
          camY: ((mode === 'catshot' || mode === 'preflight') && _isCarrierInit) ? -10 : (_initSpawnY - (_isCarrierInit ? 52 : 0)),

          cargo: { credits: 0, intel: 0, parts: 0 },
          relics: {},
          relicOptSet: {},
          pendingRelics: [],
          relicFx: createRelicFxState(),
          pendingCareerXp: 0,
          // Living Flight Deck Overview -> Lock-In -> Scripted Catapult Launch state!
          catShot: (mode === 'catshot' || mode === 'preflight') ? {
            phase: _isCarrierInit ? 'overview' : 'spool',
            phaseTimer: 0,
            phaseT: 0,
            spool: 0,
            camZoomMult: null,
            rpm: 0.85,
            dir: 1,
            timer: 0,
            fired: false,
            shooterPose: 0,
            grade: null,
            targetPlane: resolveCatapultTargetPlane({ altitudeUnlocked: Boolean(sessionUnlocks.altitude), isStoryMode: false })
          } : null,
          catSteam: { shuttleT: 0, strokeActive: 0, residual: 0, strokeTimer: 0, strokeDur: 0.92 },
          catBoostTimer: 0,
          catBoostMult: 1.0,
          catClimbTimer: 0,
          catClimbTargetPlane: resolveCatapultTargetPlane({ altitudeUnlocked: Boolean(sessionUnlocks.altitude), isStoryMode: false }),
          catClimbRibbonTimer: 0,
          // Catapult launch boost timer (prevents immediate re-landing for 4.5s after launch!)
          launchTimer: (mode === 'playing' || mode === 'catshot') ? 1.08 : 0,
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
            x: _initSpawnX, y: _initSpawnY, // Starts right on USS Enterprise Catapult 1 ahead of the JBD!
            heading: _initHeading, // Pointing straight down the Catapult 1 bow rail!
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
        } else if (curMap.id === 'persian_gulf') {
          unlockArea51AndS4();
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
          } else if (clearedId === 'persian_gulf') {
            unlockArea51AndS4();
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

      // ============================================================
      // HANGAR, READY ROOM, CAREER SHADOWBOX & LEADERBOARD UI (extracted to ../ui/hangarAndCareerUI.js)
      // ============================================================
      const hangarCareerUI = createHangarAndCareerUI({
        getState: () => state,
        getProfile: () => profile,
        getProfileStore: () => profileStore,
        saveProfile,
        AudioFX,
        sessionUnlocks,
        getSelectedPilotCfg,
        getSelectedPilotData,
        getSelectedAircraftCfg,
        getAircraftTreeOwned,
        getAircraftTreeBonuses,
        hasFittedMissileTree,
        checkZone1MunitionsUnlock,
        getPilotTotalTalentPoints,
        getPilotSpentTalentPoints,
        getPilotAvailableTalentPoints,
        getPilotTalentBonuses,
        invalidatePilotTalentCache,
        getPilotAircraftSynergy,
        switchActivePilot,
        getOwnedAircraft,
        getVisibleAircraft,
        getVisiblePilots,
        getCurrentMap,
        getSelectedMapIdx: () => selectedMapIdx,
        setSelectedMapIdx: (idx) => { selectedMapIdx = idx; },
        getMaxUnlockedMapIdx,
        isLevel2Unlocked,
        isLevel3Unlocked,
        isLevel4Unlocked,
        isLevel5Unlocked,
        isLevel6Unlocked,
        getStoryProgress: () => (typeof getStoryProgress === 'function' ? getStoryProgress() : {}),
        loadLeaderboard,
        getLbLastEntryId: () => lbLastEntryId,
        syncLivePlayerUpgrades,
        refreshRecordLine,
        openArcadeTitle: () => openArcadeTitle(),
        openPitMintModal: (...a) => openPitMintModal(...a),
        setLastTowerBuzzMintSnapshot: (snap) => { lastTowerBuzzMintSnapshot = snap; },
        getUiIcon,
        getAircraftSystemSkin,
        invalidateAircraftCache: () => { _acCacheKey = ''; },
        titleOverlay,
        hangarOverlay,
        gameOverOverlay,
        hudLayer
      });
      const {
        renderLeaderboardUI,
        openLeaderboard,
        closeLeaderboard,
        setLbActiveTab,
        renderShadowboxUI,
        openShadowbox,
        closeShadowbox,
        renderPitstopRecs,
        openFlightDeckPitstop,
        updateReadyRoomBadges,
        openReadyRoom,
        closeReadyRoomToTitle,
        renderNavyRibbonBar,
        renderPilotRibbonRack,
        renderReadyRoomUI,
        openHangar,
        renderWeaponTreesUI,
        renderHangarUI,
        setActiveHangarTab,
        renderHelmetPicker,
        getSelectedCustomHelmet,
        renderPilotSelector,
        renderAircraftBayUI,
        renderMapSelector
      } = hangarCareerUI;
      hangarCareerUI.bindShadowboxEvents();
      hangarCareerUI.bindHangarTabEvents();

      function resumeFromFlightDeck() {
        const pfPit = document.getElementById('pitstopOverlay');
        if (pfPit) { pfPit.classList.add('hidden'); pfPit.classList.remove('flex'); }
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        hudLayer.classList.remove('hidden'); hudLayer.classList.add('flex');
        if (!state || !state.midMissionDocked) { startGame(); return; }
        syncLivePlayerUpgrades();
        state.midMissionDocked = false;
        state.trapGrace = 4.6;
        state.trapProgress = 0;
        state.launchTimer = 1.08;
        const _ftRel = getFleetTurn();
        const _isCarrierRel = getCurrentMap().baseType !== 'airbase';
        if (_isCarrierRel) {
          const c1Pos = carrierLocalToWorld(CVN65_DECK.cat1.stage.x, CVN65_DECK.cat1.stage.y, _ftRel);
          state.player.x = c1Pos.x;
          state.player.y = c1Pos.y;
          state.player.heading = CVN65_DECK.cat1.angle + _ftRel;
        } else {
          state.player.x = -Math.sin(_ftRel) * -6;
          state.player.y = Math.cos(_ftRel) * -6;
          state.player.heading = -Math.PI / 2 + _ftRel;
        }
        state.catSteam = { shuttleT: 0, strokeActive: 0, residual: 0.25, strokeTimer: 0, strokeDur: 0.92 };
        state.player.bank = 0;
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        if (typeof manualAim !== 'undefined' && manualAim && typeof manualAim.clearTriggers === 'function') {
          manualAim.clearTriggers();
        }
        state.player.abActive = false;
        state.player.invuln = Math.max(state.player.invuln || 0, 2.0);
        if (typeof AudioFX.setAfterburner === 'function') {
          AudioFX.setAfterburner(false, { owner: 'flight' });
        }
        state.player.plane = 0;
        state.player.visualPlane = 0;
        const _relaunchTargetPlane = resolveCatapultTargetPlane({
          altitudeUnlocked: Boolean(sessionUnlocks.altitude),
          isStoryMode: Boolean(state.storyMode && state.storyMode.active),
          forceHardDeck: false
        });
        state.catShot = {
          phase: 'spool',
          phaseTimer: 0,
          phaseT: 0,
          spool: 0.25,
          camZoomMult: null,
          rpm: 0.85,
          dir: 1,
          timer: 0,
          fired: false,
          shooterPose: 0,
          grade: null,
          targetPlane: _relaunchTargetPlane,
          isRelaunch: true
        };
        state.catClimbTargetPlane = _relaunchTargetPlane;
        state.catClimbTimer = 0;
        state.mode = 'catshot';
        lastTime = null;
        simAccum = 0;
        // Keep live mission music playing seamlessly while staging on Catapult 1!
        showBanner('⚡ CATAPULT 1 LOCKED • SPOOLING UP FOR LAUNCH!', 'border-emerald-400 text-emerald-200');
      }


      // Ready Room, Ribbon Rack, Hangar & Weapon Trees extracted to ../ui/hangarAndCareerUI.js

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
        damageEnemy: (...a) => damageEnemy(...a),
        spawnRing,
        spawnExplosion,
        addFloatingText,
        swapRemove,
        AudioFX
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
          if (big && typeof pixiVfx.triggerShockwave === 'function') {
            pixiVfx.triggerShockwave({
              worldX: x,
              worldY: y,
              strength: 1.0,
              maxRadius: 0.44,
              speed: 1.25
            });
          }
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
      // ENEMY SPAWNING & MULTI-PART BOSS SYSTEMS (extracted to ../engine/enemySpawnAndBosses.js)
      // ============================================================
      const enemySpawnSystem = createEnemySpawnAndBossSystem({
        getState: () => state,
        getView: () => ({ W, H }),
        getSelectedMapIdx: () => selectedMapIdx,
        getCurrentMap,
        getActiveCorridor,
        getEffectiveThreatInfo,
        getActiveRoeMaxPx,
        getSelectedAircraftCfg,
        sessionUnlocks,
        isOceanAt,
        AudioFX,
        pushParticle,
        spawnExplosion,
        spawnRing,
        addFloatingText,
        showBanner,
        damageEnemy: (...a) => damageEnemy(...a),
        queueInstructorNote,
        addCareerXP,
        syncUnlockHud,
        checkZone1MunitionsUnlock,
        SAFE_ZONE_PX,
        getSafeZonePx: () => getTheaterSafeZonePx(getCurrentMap().theme),
        getPxPerNm: () => getTheaterPxPerNm(getCurrentMap().theme),
        getMinZoneRadiusPx: (z) => isTrueScaleOceanTheme(getCurrentMap().theme) ? getOceanMinZoneRadiusPx(z) : (z <= 1 ? 0 : [0, 0, 16, 36, 76][z] * 140),
        getStageBossCfg,
        getSurfaceBossCfg
      });
      const {
        spawnEnemy,
        spawnEnemyGroup,
        clearArenaForBoss,
        spawnBossBreakoffDebris,
        setCinematicHudVisible,
        applyDamageToBearAt,
        startBossEnrageTransform,
        startBearDeathCinematic,
        finishBearDeathCinematic,
        applyDamageToSokolAt,
        startSokolDeathCinematic,
        finishSokolDeathCinematic,
        triggerVlastitelGasMineHit,
        applyDamageToVlastitelAt,
        startVlastitelDeathCinematic,
        finishVlastitelDeathCinematic,
        triggerZubrSeaMineHit,
        applyDamageToZubrAt,
        startZubrDeathCinematic,
        finishZubrDeathCinematic,
        triggerEkranoplanCryoMineHit,
        applyDamageToEkranoplanAt,
        startEkranoplanDeathCinematic,
        finishEkranoplanDeathCinematic,
        applyDamageToZone4BossAt,
        startZone4DeathCinematic,
        finishZone4DeathCinematic,
        spawnStageBoss,
        spawnSurfaceBoss
      } = enemySpawnSystem;

      // ============================================================
      // 360° F-14 TOMCAT AUTO-FIRE ARSENAL
      // ============================================================
      // 360° F-14 TOMCAT AUTO-FIRE ARSENAL (extracted to ../engine/arsenalSystem.js)
      // ============================================================
      const _superTargetScratch = [];
      const _airEnemyScratch = [];
      const ZONE_REQ_NM = Object.freeze([0, 5.5, 16, 36, 76]);
      const arsenalSystem = createArsenalSystem({
        getState: () => state,
        getView: () => ({ W, H }),
        getProfile: () => profile,
        getGpFrame: () => gpFrame,
        getWeakspotGlint: () => weakspotGlint,
        getSelectedAircraftCfg,
        getSelectedPilotCfg,
        getSelectedPilotData,
        getAircraftTreeBonuses,
        getPilotTalentBonuses,
        getStoryProgress: () => (typeof getStoryProgress === 'function' ? getStoryProgress() : {}),
        hasRelicOpt,
        getActiveCorridor,
        manualAim,
        gamepadManager,
        AudioFX,
        hasPixi,
        pixiVfx,
        emitShellCasing: (opts) => { if (typeof worldRenderer !== 'undefined' && worldRenderer && worldRenderer.emitShellCasing) worldRenderer.emitShellCasing(opts); },
        pushParticle,
        pushTracer,
        spawnExplosion,
        spawnRing,
        addFloatingText,
        showBanner,
        gainXP: (...a) => gainXP(...a),
        abFill,
        abPct,
        afterburnerBtn,
        setHudWidth: (...a) => setHudWidth(...a),
        setHudText: (...a) => setHudText(...a),
        setHudShadow: (...a) => setHudShadow(...a),
        damageEnemy: (...a) => damageEnemy(...a),
        applyDamageToBearAt: (...a) => applyDamageToBearAt(...a),
        applyDamageToSokolAt: (...a) => applyDamageToSokolAt(...a),
        applyDamageToVlastitelAt: (...a) => applyDamageToVlastitelAt(...a),
        applyDamageToZubrAt: (...a) => applyDamageToZubrAt(...a),
        applyDamageToEkranoplanAt: (...a) => applyDamageToEkranoplanAt(...a),
        applyDamageToZone4BossAt: (...a) => applyDamageToZone4BossAt(...a),
        triggerVlastitelGasMineHit: (...a) => triggerVlastitelGasMineHit(...a),
        triggerZubrSeaMineHit: (...a) => triggerZubrSeaMineHit(...a),
        triggerEkranoplanCryoMineHit: (...a) => triggerEkranoplanCryoMineHit(...a)
      });
      const {
        getCombatRadii,
        handleHormuzPropHitFx,
        findTarget,
        updateWeapons
      } = arsenalSystem;

      // ============================================================
      // DAMAGE, SPLASHES, SALVAGE LOOT & MODALS (extracted to ../engine/damageAndLootSystem.js)
      // ============================================================
      const damageLootSystem = createDamageAndLootSystem({
        getState: () => state,
        getProfile: () => profile,
        getProfileStore: () => profileStore,
        saveProfile,
        getSessionUnlocks: () => sessionUnlocks,
        incrementSessionSplashes: () => { sessionSplashes++; },
        resetSessionStats: () => { sessionSplashes = 0; },
        resetLoopClock: () => { lastTime = null; simAccum = 0; },
        getViewportSize: () => ({ W, H }),
        getDevFlags,
        getSelectedAircraftCfg,
        getSelectedPilotData,
        getAircraftTreeBonuses,
        getAircraftTreeOwned,
        hasFittedMissileTree,
        invalidateAircraftBonusCache: () => { _acCacheKey = ''; },
        getPilotTalentBonuses,
        getPilotAircraftSynergy,
        getCurrentMap,
        getActiveCorridor,
        getEffectiveThreatInfo,
        getStageBossCfg,
        getSurfaceBossCfg,
        isOceanAt,
        getActiveGlyphs,
        hasRelicOpt,
        createRelicFxState,
        triggerRelicOnHit,
        triggerRelicOnKill,
        fireRelicHomingBolt,
        checkSessionUnlocks,
        checkZone1MunitionsUnlock,
        checkSuperArmed,
        applySessionUnlockHUD: () => { if (typeof syncUnlockHud === 'function') syncUnlockHud(); },
        addCareerXP,
        flushPendingCareerXP,
        recordLeaderboardRun,
        refreshRecordLine,
        updateReadyRoomBadges: (...a) => updateReadyRoomBadges(...a),
        spawnStageBoss: (...a) => spawnStageBoss(...a),
        spawnSurfaceBoss: (...a) => spawnSurfaceBoss(...a),
        handleStoryKill: (...a) => handleStoryKill(...a),
        failStoryMission: (...a) => failStoryMission(...a),
        spawnBossBreakoffDebris: (...a) => spawnBossBreakoffDebris(...a),
        startBearDeathCinematic: (...a) => startBearDeathCinematic(...a),
        startSokolDeathCinematic: (...a) => startSokolDeathCinematic(...a),
        startVlastitelDeathCinematic: (...a) => startVlastitelDeathCinematic(...a),
        startZubrDeathCinematic: (...a) => startZubrDeathCinematic(...a),
        startEkranoplanDeathCinematic: (...a) => startEkranoplanDeathCinematic(...a),
        startZone4DeathCinematic: (...a) => startZone4DeathCinematic(...a),
        AudioFX,
        spawnExplosion,
        spawnRing,
        addFloatingText,
        showBanner,
        queueInstructorNote,
        updateWeaponsHud: (...a) => updateWeaponsHud(...a),
        updateRelicsHudStrip,
        onDamageFlash: (intensity) => {
          if (hasPixi() && typeof pixiVfx.triggerDamageFlash === 'function') pixiVfx.triggerDamageFlash(intensity);
        },
        onSplashFlare: (opts) => {
          if (hasPixi() && typeof pixiVfx.triggerSplashFlare === 'function') pixiVfx.triggerSplashFlare(opts);
        },
        manualAim,
        canvas,
        upgradeOverlay,
        upgradeCards,
        gameOverOverlay,
        getUiIcon,
        getAircraftSystemSkin
      });
      const {
        damageEnemy,
        killEnemy,
        damagePlayer,
        gainXP,
        syncUpgradeRerollButton,
        triggerUpgradeReroll,
        openUpgradeModal,
        applyUpgrade,
        openRelicChoiceModal,
        applyRelicChoice,
        startCsarRescue,
        triggerGameOver
      } = damageLootSystem;

      // ============================================================
      // MAIN UPDATE LOOP (OPEN-PACIFIC WORLD + CATAPULT LAUNCH)
      // ============================================================
      function executeCatapultLaunch() {
        if (!state || state.mode !== 'catshot' || !state.catShot || state.catShot.fired) return;
        const cs = state.catShot;
        const p = state.player;
        cs.fired = true;
        cs.phase = 'fired';
        cs.phaseT = 1.0;
        cs.spool = 1.0;
        cs.shooterPose = 1; // Shooter drops to one knee & points straight down the bow!
        cs.camZoomMult = null;
        const fl = document.getElementById('launchFlashOverlay');
        if (fl) {
          fl.classList.remove('launch-flash-active');
          void fl.offsetWidth;
          fl.classList.add('launch-flash-active');
        }
        AudioFX.catapult();
        const _mTheme = getCurrentMap().theme;
        if (!cs.isRelaunch) {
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
        } else {
          AudioFX.pauseMusic(false);
        }
        state.mode = 'playing';
        if (!cs.isRelaunch && !tutorialWelcomeSent && !sessionUnlocks.altitude) {
          tutorialWelcomeSent = true;
          const _isHzLaunch = _mTheme === 'hormuz';
          const _z1NmLbl = isTrueScaleOceanTheme(_mTheme) ? '0.45 NM' : '5.5 NM';
          setTimeout(() => {
            if (state && state.mode === 'playing') {
              queueInstructorNote(
                'viper',
                _isHzLaunch ? 'UHF 243.0 • CDR "VIPER" • STRAIT OF HORMUZ' : 'UHF 243.0 • CDR "VIPER" — TOPGUN CO',
                _isHzLaunch
                  ? `"Good shot off Nimitz! Carve the canyon at Hard Deck to break cliff SAM locks for a +35% Trench Bonus and blow oil rigs for fuel, or pop Angels 20 to cut corners and snipe rim radars!"`
                  : `"Good shot off Catapult 1, kid. You're climbing to Angels 20 on Close-In Guns—fly past the ${_z1NmLbl} perimeter and splash bogeys. Land over Enterprise anytime to bank and save!"`,
                _isHzLaunch ? 'OBJECTIVE: CARVE NORTH & CLEAR ALL 4 CANYON BOSSES' : `OBJECTIVE: CLEAR ZONE 1 BOGEYS (${_z1NmLbl}+)`
              );
            }
          }, 2200);
        }
        state.launchTimer = 1.08;
        state.trapGrace = 4.6;
        // Start blast-off down the bow at deck level; before Hard Deck is unlocked we climb straight to Angels 20 right off the bow lip,
        // and once Hard Deck is unlocked later in the run we stay down on Hard Deck right off the bow!
        p.plane = 0;
        p.visualPlane = 0;
        const _climbTgt = resolveCatapultTargetPlane({
          altitudeUnlocked: Boolean(sessionUnlocks.altitude),
          isStoryMode: Boolean(state.storyMode && state.storyMode.active),
          forceHardDeck: Boolean(cs.forceHardDeck)
        });
        cs.targetPlane = _climbTgt;
        state.catClimbTargetPlane = _climbTgt;
        // Fire the Angels 20 climb right as the jet clears the Catapult 1 bow lip (0.88s) for a crisp, unmistakable climb-out!
        state.catClimbTimer = _climbTgt === 1 ? 0.88 : 0;
        state.catClimbRibbonTimer = _climbTgt === 1 ? 1.15 : 0.45;
        if (_climbTgt === 0) {
          addFloatingText(p.x, p.y - 42, '▼ HARD DECK LAUNCH!', '#6ee7b7', 11);
        }
        const _isCarrierShot = getCurrentMap().baseType !== 'airbase';
        state.catSteam = {
          shuttleT: 0.06,
          strokeActive: _isCarrierShot ? 1.0 : 0,
          residual: 0,
          strokeTimer: 0,
          strokeDur: 0.92
        };
        // Clean, authoritative naval catapult shot (no random cold-cat cheese or arcade rings!)
        cs.grade = 'CLEAN';
        state.catBoostTimer = 4.2;
        state.catBoostMult = 1.22;
        state.screenShake = 12;
        // Align heading flush with the carrier's Catapult 1 bow rail (or runway on airbases)
        const _ftLaunch = getFleetTurn();
        p.heading = (_isCarrierShot ? CVN65_DECK.cat1.angle : (-Math.PI / 2)) + _ftLaunch;
        state.camKickX = -Math.cos(p.heading) * 28;
        state.camKickY = -Math.sin(p.heading) * 28;
        if (!_isCarrierShot) {
          const _aftX = -Math.cos(p.heading), _aftY = -Math.sin(p.heading);
          const _latX = -_aftY, _latY = _aftX;
          for (let i = 0; i < 20; i++) {
            const lat = (Math.random() - 0.5) * 30;
            const aft = 18 + Math.random() * 16;
            const spdAft = 95 + Math.random() * 130;
            const spdLat = (Math.random() - 0.5) * 80;
            pushParticle({
              x: p.x + _aftX * aft + _latX * lat,
              y: p.y + _aftY * aft + _latY * lat,
              plane: 0,
              vx: _aftX * spdAft + _latX * spdLat,
              vy: _aftY * spdAft + _latY * spdLat,
              life: 0.45 + Math.random() * 0.35, maxLife: 0.8, size: 6 + Math.random() * 6, color: '#f1f5f9'
            });
          }
        }
      }

      function triggerCatapultShot(forceAuto = false) {
        if (!state || state.mode !== 'catshot' || !state.catShot || state.catShot.fired) return;
        const cs = state.catShot;
        if (forceAuto) {
          executeCatapultLaunch();
          return;
        }
        // Phase 1: Living Deck Overview -> Press LOCK IN to dive onto Catapult 1 & run the scripted cat sequence!
        if (cs.phase === 'overview') {
          if (cs.timer < 0.18) return;
          cs.phase = 'dive';
          cs.phaseTimer = 0;
          cs.phaseT = 0;
          if (typeof AudioFX.uiClick === 'function') AudioFX.uiClick();
          return;
        }
        // Phase 2/3: Optional quick-skip straight to launch on a second tap/Space after 0.28s guard
        if (cs.phaseTimer >= 0.28) {
          executeCatapultLaunch();
        }
      }

      function updateCatShot(dt) {
        const cs = state.catShot;
        if (!cs) return;
        const p = state.player;
        if (!cs._deckInit) {
          cs._deckInit = true;
          cs.targetPlane = resolveCatapultTargetPlane({
            altitudeUnlocked: Boolean(sessionUnlocks.altitude),
            isStoryMode: Boolean(state.storyMode && state.storyMode.active),
            forceHardDeck: Boolean(cs.forceHardDeck)
          });
          if (!cs.phase) {
            cs.phase = (getCurrentMap().baseType !== 'airbase' && !cs.isRelaunch) ? 'overview' : 'spool';
          }
          p.plane = 0;
          p.visualPlane = 0;
        }
        p.plane = 0;
        p.visualPlane = 0;
        cs.timer += dt;
        cs.phaseTimer = (cs.phaseTimer || 0) + dt;
        state.time += dt;

        const _ftCat = getFleetTurn();
        const _isCarrierCat = getCurrentMap().baseType !== 'airbase';

        stepAltitudeCameraState(altCam, dt, {
          targetPlane: 0,
          deckWeightTarget: 1.0,
          catRpm: cs.spool || 0,
          abActive: false,
          superActive: false,
          isMobile: isMobileTouchViewport(),
          isFlightActive: true
        });

        const launchZoomMult = altCam.zoomMult || 1.0;
        // High-altitude overview zoom frames the entire 1260px CVN-65 cleanly between top HUD & bottom Lock-In pill!
        const overviewAbsZoom = Math.max(0.24, Math.min(baseCamZoom * 0.68, viewH / 1680));
        const overviewZoomMult = overviewAbsZoom / Math.max(0.1, baseCamZoom);

        const smooth01 = (t) => {
          const c = Math.max(0, Math.min(1, t));
          return c * c * (3 - 2 * c);
        };

        if (_isCarrierCat) {
          const c1 = CVN65_DECK.cat1;
          // Physical holdback-bar vibration ramps up during locked-in spool tension!
          const spoolVal = cs.spool || 0;
          const jitter = cs.phase === 'overview'
            ? Math.sin(cs.timer * 18) * 0.18
            : Math.sin(cs.timer * 56) * (0.28 + spoolVal * 1.35);
          const posW = carrierLocalToWorld(c1.stage.x + c1.dirX * jitter, c1.stage.y + c1.dirY * jitter, _ftCat);
          p.x = posW.x;
          p.y = posW.y;
          p.heading = c1.angle + _ftCat;

          const deckCenterW = carrierLocalToWorld(0, 16, _ftCat);
          const launchCamX = p.x + Math.cos(p.heading) * 68;
          const launchCamY = p.y + Math.sin(p.heading) * 68;

          if (cs.phase === 'overview') {
            cs.phaseT = 0;
            cs.spool = 0.08;
            cs.camZoomMult = overviewZoomMult;
            state.camX += (deckCenterW.x - state.camX) * Math.min(1, dt * 8);
            state.camY += (deckCenterW.y - state.camY) * Math.min(1, dt * 8);
          } else if (cs.phase === 'dive') {
            const diveDur = 0.92;
            const rawT = Math.min(1, cs.phaseTimer / diveDur);
            cs.phaseT = rawT;
            const ease = rawT < 0.5
              ? 4 * rawT * rawT * rawT
              : 1 - Math.pow(-2 * rawT + 2, 3) * 0.5;
            cs.spool = 0.08 + smooth01((rawT - 0.30) / 0.70) * 0.40;
            cs.camZoomMult = overviewZoomMult + (launchZoomMult - overviewZoomMult) * ease;
            state.camX = deckCenterW.x + (launchCamX - deckCenterW.x) * ease;
            state.camY = deckCenterW.y + (launchCamY - deckCenterW.y) * ease;
            if (rawT >= 1) {
              cs.phase = 'spool';
              cs.phaseTimer = 0;
              cs.phaseT = 0;
            }
          } else {
            // 'spool' — Locked-in max-aura tension beat right on Catapult 1!
            const spoolDur = cs.isRelaunch ? 0.72 : 1.05;
            const rawT = Math.min(1, cs.phaseTimer / spoolDur);
            cs.phaseT = rawT;
            cs.spool = 0.48 + smooth01(rawT / 0.70) * 0.52;
            cs.shooterPose = rawT >= 0.66 ? 1 : 0;
            // Subtle 4.8% cinematic lens compression as twin TF30s strain against the holdback bar
            cs.camZoomMult = launchZoomMult * (1 + cs.spool * 0.048);
            state.camX += (launchCamX - state.camX) * Math.min(1, dt * 10);
            state.camY += (launchCamY - state.camY) * Math.min(1, dt * 10);
            if (rawT >= 1) {
              executeCatapultLaunch();
              return;
            }
          }
        } else {
          // Airbase scramble launch (Coronado / Miramar)
          const spoolDur = 0.85;
          const rawT = Math.min(1, cs.phaseTimer / spoolDur);
          cs.phase = 'spool';
          cs.phaseT = rawT;
          cs.spool = 0.30 + smooth01(rawT / 0.75) * 0.70;
          cs.camZoomMult = null;
          const _catY = -6 + Math.sin(cs.timer * 48) * (0.5 + cs.spool * 1.2);
          p.x = -Math.sin(_ftCat) * _catY;
          p.y = Math.cos(_ftCat) * _catY;
          p.heading = -Math.PI / 2 + _ftCat;
          state.camX += (p.x - state.camX) * 0.14;
          state.camY += ((p.y - 22) - state.camY) * 0.14;
          if (Math.random() < 0.35 + cs.spool * 0.32) {
            const _ax = -Math.cos(p.heading), _ay = -Math.sin(p.heading);
            const _lx = -_ay, _ly = _ax;
            const lat = (Math.random() - 0.5) * 24;
            const sAft = 32 + cs.spool * 56;
            const sLat = (Math.random() - 0.5) * 34;
            pushParticle({
              x: p.x + _ax * 24 + _lx * lat, y: p.y + _ay * 24 + _ly * lat, plane: 0,
              vx: _ax * sAft + _lx * sLat, vy: _ay * sAft + _ly * sLat,
              life: 0.40 + Math.random() * 0.28, maxLife: 0.68, size: 4.5 + Math.random() * 4.5,
              color: cs.spool > 0.72 ? '#fef3c7' : '#e2e8f0'
            });
          }
          if (rawT >= 1) {
            executeCatapultLaunch();
            return;
          }
        }

        if (state.catSteam) {
          state.catSteam.shuttleT = 0;
          state.catSteam.strokeActive = 0;
          state.catSteam.residual = Math.max(0, (state.catSteam.residual || 0) - dt * 0.35);
        }
        syncDynamicCameraTransform();
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const pt = state.particles[i];
          pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.life -= dt;
          if (pt.life <= 0) swapRemove(state.particles, i);
        }
      }

      function drawCatShotDeckCrewWorld() {
        if (!state || (!state.catShot && state.launchTimer <= 0)) return;
        const isCarrier = getCurrentMap().baseType !== 'airbase';
        // Carrier JBD + articulated Skittles flight deck crew are rendered cleanly by drawLivingCarrierDeck()!
        if (isCarrier) return;
        const cs = state.catShot;
        const isFired = !cs || cs.fired;
        ctx.save();
        ctx.rotate(getFleetTurn());
        // Airbase scramble crew beside runway centerline
        ctx.fillStyle = '#334155';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-26, 26, 52, 10);
        ctx.strokeRect(-26, 26, 52, 10);
        const sx = 34, sy = -18;
        ctx.fillStyle = '#facc15';
        if (isFired) {
          ctx.beginPath(); ctx.arc(sx, sy + 2, 4.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(sx, sy + 2); ctx.lineTo(sx - 4, sy - 10); ctx.stroke();
        } else {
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
        const _catG = getActiveGlyphs();
        const _catKey = _catG.scheme === 'kbm' ? 'SPACE / CLICK' : `${_catG.confirm} / ${_catG.fire}`;

        ctx.save();
        if (cs.phase === 'overview' && isCarrier) {
          // Clean, low-profile tactical Lock-In pill tucked in the bottom ocean margin below the stern
          const bw = Math.min(350, W - 36);
          const bh = 54;
          const bx = W * 0.5 - bw * 0.5;
          const by = H - bh - 26;

          ctx.fillStyle = 'rgba(6, 15, 32, 0.86)';
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
          ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 12); ctx.fill(); ctx.stroke();

          ctx.textAlign = 'center';
          ctx.font = '800 9px Orbitron, sans-serif';
          fillOutlinedText('USS ENTERPRISE CVN-65  •  FLIGHT DECK LIVE', W * 0.5, by + 18, '#93c5fd', '#000', 2.4);

          const pulse = 0.82 + Math.sin(state.time * 5.2) * 0.18;
          ctx.globalAlpha = pulse;
          ctx.font = '900 12px Orbitron, sans-serif';
          fillOutlinedText(`LOCK IN • CATAPULT 1  [${_catKey}] ▶`, W * 0.5, by + 39, '#fde047', '#000', 3.0);
        } else {
          // Pure max-aura minimal cinema caption during the dive & locked-in tension beat (zero meters/boxes!)
          const msg = cs.phase === 'dive'
            ? 'LOCKING IN ON CATAPULT 1...'
            : (cs.phaseT >= 0.66
              ? 'SHOOTER SALUTE • LAUNCH!'
              : (isCarrier ? 'CATAPULT 1 TENSIONED • FULL POWER' : `${cm.baseCall} • FULL POWER`));
          const col = cs.phaseT >= 0.66 ? '#fde047' : '#e2e8f0';
          ctx.textAlign = 'center';
          ctx.font = '900 11px Orbitron, sans-serif';
          ctx.globalAlpha = 0.90;
          fillOutlinedText(msg, W * 0.5, H - 30, col, '#000', 3.2);
        }
        ctx.restore();
      }

      // ============================================================
      // TEXACO 11 AERIAL REFUELING & UNMARKED OCEAN DISCOVERIES
      // ============================================================
      function updateTexacoAndDiscoveries(dt) {
        const p = state.player;


        // ★ PASS 2: TEXACO 11 (KA-6D AERIAL REFUELING TANKER) & UNMARKED OCEAN DISCOVERIES (ARCADE ONLY)
        if (!(state.storyMode && state.storyMode.active) && state.mode === 'playing') {
          const _curThTx = getCurrentMap().theme;
          const _pDistNM = Math.hypot(p.x, p.y) / getTheaterPxPerNm(_curThTx);
          const _fuelRatio = p.fuel / Math.max(1, p.maxFuel);

          // 1) TEXACO 11 KA-6D TANKER
          if (state.texacoCd > 0) state.texacoCd = Math.max(0, state.texacoCd - dt);
          const _txMinNm = isTrueScaleOceanTheme(_curThTx) ? 1.2 : 3.4;
          if (!state.texaco && state.texacoCd <= 0 && _pDistNM >= _txMinNm && (_fuelRatio <= 0.62 || state.time > 55)) {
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
        if (state.mode !== 'playing' && typeof AudioFX.setAfterburner === 'function') {
          AudioFX.setAfterburner(false, { owner: 'flight' });
        }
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
        if (state.mode === 'boss_death_cinematic' && state.zone4DeathSeq) {
          const seq = state.zone4DeathSeq;
          state.time += dt;
          seq.elapsed += dt;
          state.screenShake = Math.max(0, state.screenShake - dt * 16);

          const pose = computeZone4DeathPose(seq);
          state.camX += (pose.x - state.camX) * Math.min(1, dt * 4.0);
          state.camY += (pose.y - state.camY) * Math.min(1, dt * 4.0);

          if (pose.phase === 'breakup' || pose.phase === 'splashdown') {
            seq.expTimer -= dt;
            if (seq.expTimer <= 0) {
              seq.expTimer = pose.phase === 'breakup' ? 0.24 : 0.44;
              const spread = 210 * pose.scale;
              const ex = pose.x + (Math.random() - 0.5) * spread;
              const ey = pose.y + (Math.random() - 0.5) * spread;
              const expCol = seq.variant === 'a57'
                ? (Math.random() < 0.5 ? '#fde047' : '#38bdf8')
                : (Math.random() < 0.5 ? '#fde047' : '#f97316');
              spawnExplosion(ex, ey, 0, expCol, 28, pose.phase === 'breakup');
              if (pose.phase === 'breakup') {
                AudioFX.explode(false);
                state.screenShake = Math.max(state.screenShake, 15);
              }
            }
            seq.smokeTimer -= dt;
            if (seq.smokeTimer <= 0) {
              seq.smokeTimer = 0.05;
              pushParticle({
                kind: 'smoke', variant: Math.floor(Math.random() * 3),
                x: pose.x + (Math.random() - 0.5) * 110 * pose.scale,
                y: pose.y + (Math.random() - 0.5) * 110 * pose.scale,
                plane: 0,
                vx: (Math.random() - 0.5) * 42,
                vy: (Math.random() - 0.5) * 42,
                life: 1.3, maxLife: 1.3,
                size: (34 + Math.random() * 18) * Math.max(0.5, pose.scale),
                grow: 1.55,
                color: '#1e293b'
              });
            }
          }
          if (pose.phase === 'splashdown' && !seq.splashPlayed) {
            seq.splashPlayed = true;
            AudioFX.waterSplash();
            state.screenShake = Math.max(state.screenShake, 22);
            spawnRing(pose.wreckX, pose.wreckY, '#fef08a', 32, 360, 0);
            spawnRing(pose.wreckX, pose.wreckY, '#38bdf8', 20, 260, 0);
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
            finishZone4DeathCinematic();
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
        if (state.collisionHitstopTimer > 0) {
          state.collisionHitstopTimer = Math.max(0, state.collisionHitstopTimer - dt);
          return;
        }
        if (_glintStep.inHitstop) {
          return;
        }

        const distNM = Math.hypot(p.x, p.y) / getTheaterPxPerNm(getCurrentMap().theme);
        state.maxDistNM = Math.max(state.maxDistNM, distNM);
        const threat = getEffectiveThreatInfo(distNM);
        const _isHormuzCorridor = !!getActiveCorridor();

        // On Level 2 Strait of Hormuz, dual-altitude (Hard Deck canyon vs Angels 20 rim) is available from launch!
        if (_isHormuzCorridor && !sessionUnlocks.altitude) {
          sessionUnlocks.altitude = true;
          if (typeof applySessionUnlockHUD === 'function') applySessionUnlockHUD();
        }

        // Trigger Zone 4 Gulf of Oman Breakout Basin 360-degree free-flight transition!
        if (_isHormuzCorridor && threat.inBreakoutBasin && !state._hormuzBreakoutUnlocked) {
          state._hormuzBreakoutUnlocked = true;
          AudioFX.levelUp();
          spawnRing(p.x, p.y, '#fb7185', 22, 230, p.plane);
          showBanner('★ BREAKOUT BASIN REACHED • 360° FREE FLIGHT ENGAGED! ★', 'border-rose-400 text-amber-200');
          addFloatingText(p.x, p.y - 44, '★ 360° DOGFIGHT ARENA UNLOCKED ★', '#fde047', 13);
        }

        // Announce Threat Zone transitions as you fly further out / north!
        if (threat.lvl !== state.lastThreatLvl) {
          const deeper = threat.lvl > state.lastThreatLvl;
          state.lastThreatLvl = threat.lvl;
          if (deeper) {
            if (_isHormuzCorridor) {
              const spdLabel = threat.inBreakoutBasin ? '360° ARENA' : `${(threat.speedMult || 1).toFixed(2)}× SPEED`;
              showBanner(`⚡ ${threat.name} • ${spdLabel} • LOOT ${threat.lootMult.toFixed(1)}×!`, 'border-amber-400 text-amber-200');
              if (threat.lvl >= 2) {
                // Mid-run aerial tanker resupply at each canyon zone threshold (no carrier backtracking!)
                p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
                p.fuel = p.maxFuel;
                p.abFuel = Math.min(100, (p.abFuel || 0) + 45);
                spawnRing(p.x, p.y, '#34d399', 16, 155, p.plane);
                addFloatingText(p.x, p.y - 34, '⛽ TANKER DROP • +HULL & FULL FUEL', '#6ee7b7', 12);
              }
            } else {
              showBanner(`⚠ ENTERING ${threat.name} • LOOT ${threat.lootMult.toFixed(1)}×! ⚠`, 'border-rose-400 text-amber-300');
            }
            // ZONE 2 UNLOCK: SH-3H Sea King VERTREP launches off the Carrier / NASNI deck onto starboard station! (Skip camera snap on one-way Hormuz run)
            if (!_isHormuzCorridor && !(state.storyMode && state.storyMode.active) && threat.lvl >= 2 && !sessionUnlocks.vertrep) {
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
            // ZONE 4 (FINAL ZONE) UNLOCK: KC-130F "SKYKING 01" Mid-Air Extraction! (Non-corridor theaters only)
            if (!_isHormuzCorridor && threat.lvl >= 4 && !sessionUnlocks.skyhook) {
              sessionUnlocks.skyhook = true;
              const crossAng = p.heading + 0.45;
              state.skyhook = {
                x: p.x + Math.cos(p.heading) * 145 - Math.cos(crossAng) * 90,
                y: p.y + Math.sin(p.heading) * 145 - Math.sin(crossAng) * 90,
                angle: crossAng, speed: 122, plane: p.plane, life: 26, extracted: false
              };
              state.skyhookCd = 0;
              if (!_isHormuzCorridor) {
                state.radioCamFocus = { type: 'skyhook', savedCamX: state.camX, savedCamY: state.camY };
              }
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
        const speed = (185 + p.weapons.sweep * 24) * (1 + profile.upgrades.engines * 0.1) * _pcSpd * _ptMov.speedMult * _snowSpd * _lowSpd * _ovSpd * _relSpd * _cardSpdMult * (_ac.speedMult || 1.0) * _altSpdMult * (p.superActive ? 1.30 : 1.0) * (state.catBoostMult || 1.0);
        if (state.launchTimer <= 0 && state.catSteam) {
          if (state.catSteam.strokeActive > 0) {
            state.catSteam.strokeActive = Math.max(0, state.catSteam.strokeActive - dt * 1.5);
          }
          if (state.catSteam.residual > 0) {
            state.catSteam.residual = Math.max(0, state.catSteam.residual - dt * 0.21);
          }
        }
        if (state.launchTimer > 0) {
          state.launchTimer -= dt;
          const _ftNow = getFleetTurn();
          const _isCarrierLaunch = getCurrentMap().baseType !== 'airbase';
          if (_isCarrierLaunch && state.catSteam && state.catSteam.strokeTimer < (state.catSteam.strokeDur || 0.92)) {
            state.catSteam.strokeTimer += dt;
            const dur = Math.max(0.45, state.catSteam.strokeDur || 0.92);
            const u = Math.min(1, state.catSteam.strokeTimer / dur);
            // Authentic C-13-1 steam catapult acceleration curve: fierce surge down the 375px Cat 1 slot!
            const railT = 0.06 + (u * u * 0.68 + u * 0.32) * 1.02;
            const posW = sampleCat1WorldPos(railT, _ftNow);
            p.x = posW.x;
            p.y = posW.y;
            p.heading = CVN65_DECK.cat1.angle + _ftNow;
            state.catSteam.shuttleT = Math.min(1.0, railT);
            state.catSteam.strokeActive = 1.0;
            state.catSteam.residual = 0;
          } else {
            p.heading = (_isCarrierLaunch ? CVN65_DECK.cat1.angle : (-Math.PI / 2)) + _ftNow;
            const _fx = Math.cos(p.heading), _fy = Math.sin(p.heading);
            p.x += _fx * speed * 1.55 * dt;
            p.y += _fy * speed * 1.55 * dt;
            if (state.catSteam) {
              if (state.catSteam.shuttleT < 0.99 || (state.catSteam.residual || 0) <= 0) {
                state.catSteam.residual = 1.0;
              }
              state.catSteam.shuttleT = 1.0;
              state.catSteam.strokeActive = Math.max(0, (state.catSteam.strokeActive || 0) - dt * 2.2);
            }
          }
          // Airbase runway exhaust particles (carrier decks use the WebGL2 volumetric catapult steam shader!)
          if (!_isCarrierLaunch && Math.random() < 0.55) {
            const _fx = Math.cos(p.heading), _fy = Math.sin(p.heading);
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
          const _wasAbActive = Boolean(p.abActive);
          p._abBurstTimer = Math.max(0, (p._abBurstTimer || 0) - dt);
          if (wantAb && p.abFuel > 1) {
            p.abActive = true;
            if (!_wasAbActive) {
              p._abBurstTimer = 0.65;
              if (_ac.hasSonicWake && p.abFuel >= 30 && typeof AudioFX.sonicBoom === 'function') {
                AudioFX.sonicBoom();
              }
            }
            p.abFuel = Math.max(0, p.abFuel - 32 * (_ptMov.abBurnMult || 1.0) * dt); // ~3.1s full continuous burn
            if (typeof AudioFX.setAfterburner === 'function') {
              const _abG = Math.min(1, Math.abs(p.bank || 0) * 1.15);
              const _abSpdNorm = Math.min(1, Math.max(0.35, (p._moveMult || 1.0) / 2.2));
              AudioFX.setAfterburner(true, {
                owner: 'flight',
                aircraftId: _ac.id,
                plane: p.plane,
                gLoad: _abG,
                speedNorm: _abSpdNorm,
                fuelRatio: (p.abFuel || 0) / 100,
                overdrive: Boolean((p.overdriveTimer || 0) > 0 || p.superActive)
              });
            }
            // Propulsion-matched afterburner / exhaust sparks (GPU ribbon renders primary hanging trail)
            const _abKind = _ac.exhaustKind || (_ac.hasAfterburner === false ? 'subsonic' : 'afterburner');
            if (_abKind === 'afterburner' && Math.random() < 0.28) {
              const _abDist = ((_ac.exhaustY || 31) + 8);
              pushParticle({
                x: p.x - Math.cos(p.heading) * _abDist + (Math.random() * 8 - 4),
                y: p.y - Math.sin(p.heading) * _abDist + (Math.random() * 8 - 4),
                plane: p.plane,
                vx: -Math.cos(p.heading) * 165 + (Math.random() - 0.5) * 32,
                vy: -Math.sin(p.heading) * 165 + (Math.random() - 0.5) * 32,
                life: 0.22, maxLife: 0.22, size: 3.2,
                color: Math.random() < 0.6 ? '#38bdf8' : '#fef08a'
              });
            } else if (_abKind === 'subsonic' && Math.random() < 0.24) {
              const _subDist = ((_ac.exhaustY || 17) + 6);
              pushParticle({
                x: p.x - Math.cos(p.heading) * _subDist + (Math.random() * 10 - 5),
                y: p.y - Math.sin(p.heading) * _subDist + (Math.random() * 10 - 5),
                plane: p.plane,
                vx: -Math.cos(p.heading) * 90 + (Math.random() - 0.5) * 28,
                vy: -Math.sin(p.heading) * 90 + (Math.random() - 0.5) * 28,
                life: 0.28, maxLife: 0.28, size: 3.4,
                color: Math.random() < 0.5 ? '#94a3b8' : '#cbd5e1'
              });
            }
          } else {
            p.abActive = false;
            if (typeof AudioFX.setAfterburner === 'function') {
              AudioFX.setAfterburner(false, { owner: 'flight' });
            }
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
          const _useRelativeGp = Boolean(
            runtimeSettings &&
            runtimeSettings.gamepadSteerMode === 'relative' &&
            gpFrame.connected &&
            !pointer.active &&
            !_kbAny &&
            (mobileAutopilotMode === 0 || _gpStickActive)
          );

          if (p.superActive && _ac.reversesControls && !_useRelativeKb && !_useRelativeGp) {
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
          const _corFlight = getActiveCorridor();
          const _engageActive = !(state.storyMode && state.storyMode.active) && !state.allBossesCleared && !_corFlight;
          const _ecRes = stepArcadeEngageCue(engageCue, {
            x: p.x,
            y: p.y,
            heading: p.heading,
            currentZoneLvl: threat.lvl,
            frontierZone: _frontierInfo.maxZone,
            nextZoneNM: getTheaterZoneReqNm(getCurrentMap().theme)[_frontierInfo.maxZone] || 0,
            active: _engageActive,
            dt
          });
          if (_ecRes.alertPing) {
            AudioFX.engageAlert(_ecRes.urgency);
          }

          const _inCorridorRun = Boolean(_corFlight && !state._hormuzBreakoutUnlocked);
          const _preMoveX = p.x;
          const _preMoveY = p.y;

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
          } else if (_inCorridorRun) {
            // ★ HIGH-SPEED STRAIT OF HORMUZ CANYON RUN (Zones 0-3): Always surging North with progressive zone speed + boss gate hold!
            p._kbYawHold = 0;
            const _cmMov = p.cardMods || null;
            const abSpd = (_ac.abMult || 1.85) * (1 + (_cmMov ? _cmMov.abSpeedBonus : 0));
            let corSteerX = ix;
            let corSteerY = iy;
            let corInvert = false;
            if (_useRelativeGp) {
              corSteerX = gpFrame.moveX;
              corSteerY = gpFrame.moveY;
              corInvert = Boolean(p.superActive && _ac.reversesControls);
            } else if (_useRelativeKb) {
              corSteerX = (_kbRight ? 1 : 0) - (_kbLeft ? 1 : 0);
              corSteerY = (_kbDown ? 1 : 0) - (_kbUp ? 1 : 0);
              corInvert = Boolean(p.superActive && _ac.reversesControls);
            }
            const _activeBossHoldY = computeHormuzActiveBossHoldY(_corFlight, state.enemies);
            const corStep = stepCorridorForwardFlight({
              corridor: _corFlight,
              x: p.x,
              y: p.y,
              heading: p.heading,
              bank: p.bank,
              steerX: corSteerX,
              steerY: corSteerY,
              abActive: p.abActive,
              inverted: corInvert,
              zoneSpeedMult: threat.speedMult || 1.0,
              baseSpeed: speed,
              abMult: abSpd,
              abFuelMult: _ac.abFuelMult || 1.0,
              turnMult: (_ac.turnMult || 1.0) * (1 + (_cmMov ? _cmMov.turnBonus : 0)),
              bossHoldY: _activeBossHoldY,
              dt
            });
            p.heading = corStep.heading;
            p.bank = corStep.bank;
            p.x += corStep.dx;
            p.y += corStep.dy;
            p._moveMult = corStep.moveMult;
          } else if (_useRelativeGp) {
            // Relative Gamepad Flight ("Full HOTAS Sweat"): Analog Stick X banks/yaws, Stick Y modulates thrust/airbrake!
            p._kbYawHold = 0;
            const _cmMov = p.cardMods || null;
            const abSpd = (_ac.abMult || 1.85) * (1 + (_cmMov ? _cmMov.abSpeedBonus : 0));
            const altSpdMult = getAltitudeSpeedMultiplier(p.plane, p.superActive);
            const relGp = stepRelativeGamepadSteering({
              heading: p.heading,
              bank: p.bank,
              stickX: gpFrame.moveX,
              stickY: gpFrame.moveY,
              abActive: p.abActive,
              inverted: Boolean(p.superActive && _ac.reversesControls),
              yawSens: runtimeSettings.keyboardYawSens,
              turnMult: (_ac.turnMult || 1.0) * (1 + (_cmMov ? _cmMov.turnBonus : 0)),
              baseSpeed: speed * altSpdMult,
              abMult: abSpd,
              abFuelMult: _ac.abFuelMult || 1.0,
              dt
            });
            p.heading = relGp.heading;
            p.bank = relGp.bank;
            p.x += relGp.dx;
            p.y += relGp.dy;
            p._moveMult = relGp.moveMult;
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
            const turnRate = 7.6 * (_ac.turnMult || 1.0) * (1 + (_cmMov ? _cmMov.turnBonus : 0));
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
          // True actual move speed (px/s) drives across-the-board glass-cannon kinetic damage scaling
          const _instMoveSpeed = dt > 1e-4 ? Math.hypot(p.x - _preMoveX, p.y - _preMoveY) / dt : 0;
          p.actualSpeed = Number.isFinite(p.actualSpeed)
            ? p.actualSpeed + (_instMoveSpeed - p.actualSpeed) * Math.min(1, dt * 16)
            : _instMoveSpeed;
          p.speedDmgMult = computeGlassCannonSpeedDmgMult(_ac, p.actualSpeed, p);
          // Damped deflection impulse from small-boss wing clips & wake shoves
          stepCollisionKnockback(p, dt, COLLISION_PHYSICS_CFG.playerKnockDamping);
          if (state.roeWarnCd > 0) state.roeWarnCd = Math.max(0, state.roeWarnCd - dt);

          // ⛽ SPEED-BASED FUEL CONSUMPTION (Paused during ★ Inverted Mode!)
          const _dfFuel = getDevFlags();
          if (_dfFuel && _dfFuel.infFuel) {
            p.fuel = p.maxFuel;
          } else if (!p.superActive && !(p.overdriveTimer > 0)) {
            const _oceanFuelEase = isTrueScaleOceanTheme(getCurrentMap().theme) ? 0.42 : 1.0;
            const _fMult = _oceanFuelEase * (getSelectedPilotCfg().fuelMult || 1.0) * _ptMov.fuelBurnMult * (hasRelicOpt('zero_g_drift') ? 0.50 : 1.0) * Math.max(0.65, 1 - Math.max(0, (getSelectedPilotData().level || 1) - 1) * 0.02);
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

        // 🔥 PROGRESSIVE BATTLE DAMAGE SMOKE & ENGINE SPARKS (moderate wisps here; heavy > 0.62 uses calibrated starboard smoke ribbon)
        const dmgRatio = Math.max(0, Math.min(1, 1 - p.hp / Math.max(1, p.maxHp)));
        p.damageRatio = dmgRatio;
        if (dmgRatio > 0.32 && dmgRatio <= 0.62 && !p.superActive) {
          if (Math.random() < 0.38) {
            const perp = p.heading + Math.PI / 2;
            const ex = p.x - Math.cos(p.heading) * 18 + Math.cos(perp) * 7;
            const ey = p.y - Math.sin(p.heading) * 18 + Math.sin(perp) * 7;
            pushParticle({
              x: ex, y: ey, plane: p.plane,
              vx: -Math.cos(p.heading) * 45 + (Math.random() - 0.5) * 24,
              vy: -Math.sin(p.heading) * 45 + (Math.random() - 0.5) * 24,
              life: 0.48, maxLife: 0.48,
              size: 3 + Math.random() * 2.5,
              color: 'rgba(148, 163, 184, 0.62)'
            });
          }
        }

        // Seeded Procedural Linear Canyon / Strait Dual-Altitude Physics (Level 2 Hormuz)
        const _activeCor = getActiveCorridor();
        const _inLaunchSeq = Boolean((state.catShot && !state.catShot.fired) || (state.launchTimer || 0) > 0);
        if (_activeCor && state.mode === 'playing' && !_inLaunchSeq) {
          const _dfCor = getDevFlags();
          const _corOpts = {
            breakoutLocked: !!state._hormuzBreakoutUnlocked,
            godMode: Boolean(_dfCor && _dfCor.godMode)
          };
          if (p.plane === 0) {
            const cw = resolveHardDeckCanyonWall(_activeCor, p, dt, _corOpts);
            state._corridorNearWall = !!cw.nearWall;
            if (cw.wallHit) {
              damagePlayer(cw.damage);
              AudioFX.explode(false);
              if (typeof AudioFX.wingCrunch === 'function') AudioFX.wingCrunch(true);
              if (hasPixi()) {
                if (typeof pixiVfx.triggerShockwave === 'function') {
                  pixiVfx.triggerShockwave({ worldX: cw.impactX, worldY: cw.impactY, strength: 0.72, maxRadius: 0.34, speed: 1.35 });
                }
                if (typeof pixiVfx.triggerDamageFlash === 'function') {
                  pixiVfx.triggerDamageFlash(0.86);
                }
              }
              state.screenShake = Math.max(state.screenShake || 0, 16);
              spawnRing(cw.impactX, cw.impactY, '#fb923c', 10, 95, 0);
              for (let sp = 0; sp < 14; sp++) {
                const sa = Math.random() * Math.PI * 2;
                const ss = 95 + Math.random() * 170;
                pushParticle({
                  kind: 'spark',
                  x: cw.impactX, y: cw.impactY, plane: 0,
                  vx: Math.cos(sa) * ss, vy: Math.sin(sa) * ss,
                  life: 0.34, maxLife: 0.34, size: 2.8,
                  color: sp % 2 === 0 ? '#fde047' : '#fb923c'
                });
              }
              addFloatingText(p.x, p.y - 34, cw.inIsland ? '⚠ ISLAND ROCK STRIKE!' : '⚠ CANYON WALL STRIKE!', '#fda4af', 13);
            } else if (cw.scraping && !_corOpts.godMode && Math.random() < 0.65) {
              pushParticle({
                kind: 'spark',
                x: cw.impactX, y: cw.impactY, plane: 0,
                vx: (Math.random() - 0.5) * 90, vy: 55 + Math.random() * 75,
                life: 0.22, maxLife: 0.22, size: 2.4,
                color: '#fde047'
              });
            } else if (cw.softPush && _corOpts.godMode && Math.random() < 0.45) {
              // Subtle desert dust/vapor trail during gentle God Mode soft edge pushback
              pushParticle({
                x: p.x, y: p.y, plane: 0,
                vx: -Math.cos(p.heading) * 55,
                vy: -Math.sin(p.heading) * 55,
                life: 0.24, maxLife: 0.24, size: 3.0,
                color: '#fde68a'
              });
            }
          } else {
            state._corridorNearWall = false;
            const ap = stepAngels20CorridorPushback(_activeCor, p, dt, _corOpts);
            if (ap.active) {
              if ((state._corridorPushBannerCd || 0) <= 0) {
                state._corridorPushBannerCd = 2.4;
                AudioFX.dodgeBonus();
                addFloatingText(p.x, p.y - 36, 'CORRIDOR RIM • BANKING INBOUND', '#7dd3fc', 11);
              }
              if (Math.random() < 0.6) {
                const _perp = p.heading + Math.PI * 0.5;
                const _side = Math.random() < 0.5 ? 1 : -1;
                pushParticle({
                  x: p.x + Math.cos(_perp) * 18 * _side,
                  y: p.y + Math.sin(_perp) * 18 * _side,
                  plane: p.plane,
                  vx: -Math.cos(p.heading) * 60,
                  vy: -Math.sin(p.heading) * 60,
                  life: 0.25, maxLife: 0.25, size: 3.0,
                  color: '#e0f2fe'
                });
              }
            }
            if ((state._corridorPushBannerCd || 0) > 0) {
              state._corridorPushBannerCd = Math.max(0, state._corridorPushBannerCd - dt);
            }
          }

          // Hard Deck Radar-Masking (+35% Trench Bonus) vs. Angels 20 Rim-Radar SAM Locks!
          if (!state.hormuzTactics) state.hormuzTactics = createHormuzTacticsState();
          stepHormuzAltitudeTactics(state.hormuzTactics, {
            corridor: _activeCor,
            player: p,
            dt,
            enemyBullets: state.enemyBullets,
            onLockStart: () => {
              if (typeof AudioFX.rwrLockWarn === 'function') AudioFX.rwrLockWarn(0.35);
              else AudioFX.dodgeBonus();
              addFloatingText(p.x, p.y - 38, '⚠ SAM RADAR LOCK • DIVE TO HARD DECK!', '#fda4af', 11);
            },
            onSamLaunch: (rad) => {
              AudioFX.armed();
              if (typeof AudioFX.rwrLockWarn === 'function') AudioFX.rwrLockWarn(1.0);
              spawnRing(rad.x, rad.y, '#f43f5e', 10, 90, 1);
              addFloatingText(p.x, p.y - 42, '🚀 SA-6 SAM LAUNCHED!', '#fb7185', 12);
            },
            onMaskBreak: () => {
              AudioFX.dodgeBonus();
              addFloatingText(p.x, p.y - 34, '✓ RADAR MASKED • LOCK BROKEN!', '#6ee7b7', 12);
            }
          });
          if (state.hormuzTactics.samLockProgress > 0.12 && typeof AudioFX.rwrLockWarn === 'function') {
            AudioFX.rwrLockWarn(state.hormuzTactics.samLockProgress);
          }
          if (state.hormuzTactics.trenchBonusActive && !p.abActive && (p.abFuel || 0) < 100) {
            p.abFuel = Math.min(100, (p.abFuel || 0) + dt * 6.5);
          }

          // Unskippable Distance-Gated & Kill-Triggered Hormuz Zone Boss Milestones (1 -> 2 -> 3 -> 4)
          if (!state.allBossesCleared && !(state.storyMode && state.storyMode.active)) {
            const msBoss = checkHormuzBossMilestone({
              corridor: _activeCor,
              player: p,
              zoneKills: state.zoneKills,
              bossSpawnedStages: state.bossSpawnedStages,
              bossDefeatedStages: state.bossDefeatedStages,
              hasActiveBoss: state.enemies.some(en => en.type === 'boss' && en.hp > 0),
              stageBossKillsMap: {
                1: STAGE_BOSSES_HORMUZ[1].killsNeeded,
                2: STAGE_BOSSES_HORMUZ[2].killsNeeded,
                3: STAGE_BOSSES_HORMUZ[3].killsNeeded,
                4: STAGE_BOSSES_HORMUZ[4].killsNeeded
              }
            });
            if (msBoss && msBoss.stageLvl) {
              const zoneKey = [null, null, 'missiles', null, 'superState'][msBoss.stageLvl];
              if (zoneKey) checkSessionUnlocks(msBoss.stageLvl, zoneKey);
              state.bossSpawnedStages[msBoss.stageLvl] = true;
              spawnStageBoss(msBoss.stageLvl);
            }
          }

          // Recycle non-boss enemies left far behind to the south during the one-way trench run!
          if (!state._hormuzBreakoutUnlocked && state.enemies && state.enemies.length > 0) {
            const cullSouthY = p.y + Math.max(H * 0.95, 780);
            for (let ci = state.enemies.length - 1; ci >= 0; ci--) {
              const cen = state.enemies[ci];
              if (cen && cen.type !== 'boss' && cen.y > cullSouthY) {
                state.enemies.splice(ci, 1);
              }
            }
          }
        } else {
          state._corridorNearWall = false;
        }

        // Smooth camera tracking F-14 (centered on USS Nimitz during launch, then forward-biased North in Hormuz trench!)
        const _camLeadY = (_activeCor && !state._hormuzBreakoutUnlocked && !_inLaunchSeq) ? -125 : 0;
        state.camX += (p.x - state.camX) * Math.min(1, dt * 8);
        state.camY += ((p.y + _camLeadY) - state.camY) * Math.min(1, dt * 8);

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

        // Two-Beat Catapult Launch Climb-Out: sprint off the bow at deck level, then punch straight up to Angels 20!
        if (state.catClimbTimer > 0) {
          state.catClimbTimer = Math.max(0, state.catClimbTimer - dt);
          if (state.catClimbTimer === 0 && state.catClimbTargetPlane === 1 && p.plane === 0 && !p.superActive) {
            p.plane = 1;
            if (altCam) altCam.deckWeight = Math.min(altCam.deckWeight || 0, 0.24);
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
        // On Sortie 1 (before Altitude Swap is unlocked), ease plane onto Hard Deck during close final approach,
        // and pop cleanly back up to Angels 20 if the pilot waves off or climbs out from the carrier!
        if (!sessionUnlocks.altitude && !p.superActive && state.mode === 'playing' && !(state.catClimbTimer > 0)) {
          if (_deckWeightTarget > 0.55 && p.plane !== 0) {
            p.plane = 0;
          } else if (_deckWeightTarget < 0.22 && p.plane === 0) {
            p.plane = 1;
          }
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

        const _curMapCiws = getCurrentMap();
        const _carrierCiwsPx = getTheaterCarrierCiwsPx(_curMapCiws.theme, _curMapCiws.baseType);
        const _theaterSafeNm = getTheaterSafeZoneNm(_curMapCiws.theme);
        if (_bossLockout) {
          // Boss Fight Lockout: Carrier deck & all CIWS bubbles are strictly off limits!
          if (state.ballState) {
            state.ballState.active = false;
            state.ballState.called = false;
            state.ballState.grooveLock = 0;
          }
          state.trapProgress = 0;
          const lockedBubbles = [{ x: 0, y: 0, r: _carrierCiwsPx, label: 'CARRIER' }];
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
          if (distNM < _theaterSafeNm && state.trapGrace <= 0) {
            if (p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + 8 * dt);
            if (p.fuel < p.maxFuel) p.fuel = Math.min(p.maxFuel, p.fuel + 18 * dt);
          }
          state.ciwsTimer -= dt;
          if (state.ciwsTimer <= 0) {
            state.ciwsTimer = 0.065;
            const _cRadSq = (_carrierCiwsPx - 12) * (_carrierCiwsPx - 12);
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
            // Carrier Quad-Phalanx engages intruders inside the Carrier CIWS perimeter
            const intruders = [];
            const _cZoneSq = _carrierCiwsPx * _carrierCiwsPx;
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
          // Pass by the home carrier (or Zone 4 USS Nimitz on Hormuz) while on Afterburner to trigger the coffee-spill cutscene!
          const _buzzAnchor = state.hormuzVictoryCarrier || { x: 0, y: 0 };
          const _buzzRad = getCurrentMap().baseType === 'airbase' ? 210 : 420;
          if (p.abActive && Math.hypot(p.x - _buzzAnchor.x, p.y - _buzzAnchor.y) < _buzzRad && state.trapGrace <= 0) {
            startTowerBuzzCutscene();
            return;
          }
        }

        // USS ENTERPRISE / AIRBASE (0, 0) EXTRACTION TRAP CHECK!
        if (state.ballState && state.trapGrace <= 0 && !state.allBossesCleared && canLandAtBase(p)) {
          const _apMaxPx = isTrueScaleOceanTheme(getCurrentMap().theme) ? 1850 : (4.8 * 140);
          if (Math.hypot(p.x, p.y) <= _apMaxPx) {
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
        const onDeck = isPointOnCarrierDeck(p.x, p.y, getFleetTurn(), getCurrentMap().baseType !== 'airbase');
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
          // Quick climb-out buffer off USS Enterprise so first radar contacts appear right after clearing Zone 0!
          const _climbBufNm = isTrueScaleOceanTheme(getCurrentMap().theme) ? 0.52 : 1.5;
          if (_isL1Z1 && distNM < _climbBufNm) {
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
              let cdMult = 1.0;
              for (let i = 0; i < spawnPlan.pack; i++) {
                if (state.enemies.length >= spawnPlan.maxCap) break;
                const m = spawnEnemyGroup(spawnPlan.maxCap, threat.lvl);
                if (m > cdMult) cdMult = m;
                if (m > 1.05) break; // One full squadron/wolfpack per tick keeps density crisp
              }
              state.spawnTimer = spawnPlan.nextInterval * cdMult;
            }
          }
        }

        // Zone Bosses now spawn strictly after splashing that zone's normal-enemy kill target!

        // Update Enemies (off-altitude plane runs in near-stasis time dilation!)
        for (let i = state.enemies.length - 1; i >= 0; i--) {
          const e = state.enemies[i];
          if (e.hp <= 0) { swapRemove(state.enemies, i); continue; }
          const eTimeScale = getPlaneTimeScale(e.plane, p, ALTITUDE_CONFIG, !!e.dualPlaneTarget);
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
            if (e.isHormuzBoss && e.hzSys) {
              const hzBullets = [];
              stepHormuzBossBehavior(e, {
                dt: eDt,
                player: p,
                corridor: getActiveCorridor(),
                enemies: state.enemies,
                enemyBullets: hzBullets,
                onSpawnEscort: ({ x, y, plane: ePl, type: eTp }) => {
                  const esc = spawnEnemy(eTp || 'mig', ePl);
                  if (esc) {
                    esc.x = x;
                    esc.y = y;
                    spawnRing(x, y, '#fb923c', 10, 75, ePl);
                  }
                },
                onEnrage: (_b, hCfg) => {
                  AudioFX.explode(true);
                  state.screenShake = Math.max(state.screenShake || 0, 18);
                  spawnRing(e.x, e.y, '#f97316', 24, 240, 0);
                  showBanner(hCfg.enrageBanner, 'border-rose-400 text-amber-200');
                },
                onPhaseChange: (_b, phase, hCfg) => {
                  if (phase === 3) {
                    AudioFX.explode(true);
                    state.screenShake = Math.max(state.screenShake || 0, 22);
                    spawnRing(e.x, e.y, '#38bdf8', 26, 360, 0);
                    showBanner(hCfg.phase3Banner, 'border-cyan-300 text-amber-200');
                  }
                },
                onShockwave: (sw) => {
                  if (hasPixi() && typeof pixiVfx.triggerShockwave === 'function') {
                    pixiVfx.triggerShockwave({
                      worldX: sw.x,
                      worldY: sw.y,
                      strength: sw.strength,
                      maxRadius: sw.maxRadius,
                      speed: sw.speed
                    });
                  }
                  spawnRing(sw.x, sw.y, '#38bdf8', 22, 420, 0);
                  state.screenShake = Math.max(state.screenShake || 0, 20);
                },
                onHazardDamage: (hz) => {
                  damagePlayer(hz.hazardDmg);
                  AudioFX.explode(false);
                  state.screenShake = Math.max(state.screenShake || 0, 12);
                  spawnRing(p.x, p.y, '#fb923c', 8, 78, 0);
                  addFloatingText(p.x, p.y - 32, hz.hazardLabel, '#fda4af', 12);
                }
              });
              for (let bi = 0; bi < hzBullets.length; bi++) {
                state.enemyBullets.push(hzBullets[bi]);
              }
              continue;
            }
            if (e.isMultiPartZone4 && e.z4Sys) {
              const z4Sys = e.z4Sys;
              const z4Bullets = [];
              stepZone4BossBehavior(e, {
                dt: eDt,
                player: p,
                enemies: state.enemies,
                enemyBullets: z4Bullets,
                onSpawnYak38: ({ x, y, angle, cfg: yCfg }) => {
                  AudioFX.armed();
                  spawnRing(x, y, '#fb923c', 10, 85, 1);
                  state.enemies.push({
                    id: Math.random(),
                    type: 'yak38Forger',
                    isVvp6Yak38: true,
                    isSurface: false, isNaval: false,
                    x, y, plane: 1,
                    hp: yCfg.hp, maxHp: yCfg.hp,
                    speed: yCfg.speed, r: 22,
                    score: yCfg.score, xp: yCfg.xp,
                    fireRate: 1.55, fireTimer: 0.7 + Math.random() * 0.5,
                    angle, hitFlash: 0, lootMult: 1.0
                  });
                },
                onSpawnTsybin: ({ x, y, angle, cfg: tCfg }) => {
                  AudioFX.a57ParasiteLaunch();
                  spawnRing(x, y, '#38bdf8', 18, 180, 0);
                  showBanner('★ MACH-3 TSYBIN RSR PARASITE JET LAUNCHED! ★', 'border-sky-300 text-sky-100');
                  state.enemies.push({
                    id: Math.random(),
                    type: 'tsybinRsr',
                    isA57Tsybin: true,
                    isSurface: false, isNaval: false,
                    x, y, plane: 0,
                    hp: tCfg.hp, maxHp: tCfg.hp,
                    speed: tCfg.speed, r: 26,
                    score: tCfg.score, xp: tCfg.xp,
                    fireRate: 1.05, fireTimer: 0.55,
                    angle, hitFlash: 0, lootMult: 1.5
                  });
                },
                onSaberSweep: (stage) => {
                  if (stage === 'charge') {
                    AudioFX.vlastitelGeigerWarn();
                  } else {
                    AudioFX.vvp6SaberSweep();
                    state.screenShake = Math.max(state.screenShake || 0, 14);
                  }
                },
                onRotorVortex: (stage, rv) => {
                  if (stage === 'charge') {
                    AudioFX.vlastitelGeigerWarn();
                  } else {
                    AudioFX.vvp6RotorVortex();
                    state.screenShake = Math.max(state.screenShake || 0, 18);
                    spawnRing(e.x, e.y, '#fb923c', 32, rv.maxR, 1);
                  }
                },
                onVtolShockRing: (stage, vr) => {
                  if (stage === 'charge') {
                    AudioFX.vlastitelGeigerWarn();
                  } else {
                    AudioFX.a57VtolShockRing();
                    state.screenShake = Math.max(state.screenShake || 0, 18);
                    spawnRing(e.x, e.y, '#bae6fd', 36, vr.maxR, 0);
                  }
                },
                onSonicCone: (stage) => {
                  if (stage === 'charge') {
                    AudioFX.vlastitelGeigerWarn();
                  } else {
                    AudioFX.a57SonicCone();
                    state.screenShake = Math.max(state.screenShake || 0, 19);
                  }
                },
                onPlayerHazardHit: (hz) => {
                  damagePlayer(hz.damage);
                  const pushAng = Math.atan2(p.y - e.y, p.x - e.x);
                  p.x += Math.cos(pushAng) * 115;
                  p.y += Math.sin(pushAng) * 115;
                  state.screenShake = Math.max(state.screenShake || 0, 16);
                  const lbl = hz.type === 'saber_sweep' ? '⚔ SABER BEAM HIT!'
                    : (hz.type === 'rotor_vortex' ? '🌀 ROTOR VORTEX!'
                      : (hz.type === 'sonic_cone' ? '★ MACH SHOCK CONE!'
                        : (hz.type === 'vtol_shock_ring' ? '💥 VTOL SHOCK RING!' : '★ ORBITAL WAKE!')));
                  addFloatingText(p.x, p.y - 32, lbl, '#fde047', 12);
                }
              });

              enforceBossAirspaceBoundary(e, getActiveRoeMaxPx(), eDt, SAFE_ZONE_PX + (e.r || 190) + 36);

              if (z4Bullets.length > 0 && !((state.empJamTimer || 0) > 0)) {
                for (let bi = 0; bi < z4Bullets.length; bi++) {
                  pushEnemyBullet(state.enemyBullets, z4Bullets[bi], true);
                }
              }

              for (let si = 0; si < z4Sys.subsystems.length; si++) {
                const s = z4Sys.subsystems[si];
                const stage = getZone4SubsystemStage(s);
                if (stage === 'destroyed' || stage === 'damaged') {
                  s.smokeTimer = (s.smokeTimer || 0) - eDt;
                  if (s.smokeTimer <= 0) {
                    s.smokeTimer = stage === 'destroyed' ? 0.14 : 0.28;
                    pushParticle({
                      kind: 'smoke', variant: si % 3,
                      x: s.wx + (Math.random() - 0.5) * 16,
                      y: s.wy + (Math.random() - 0.5) * 16,
                      plane: e.plane,
                      vx: -Math.cos(e.angle) * 28, vy: -Math.sin(e.angle) * 28,
                      life: stage === 'destroyed' ? 0.9 : 0.55,
                      maxLife: stage === 'destroyed' ? 0.9 : 0.55,
                      size: stage === 'destroyed' ? 26 : 16,
                      grow: 1.45,
                      color: stage === 'destroyed' ? '#1e293b' : '#475569'
                    });
                  }
                }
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
          } else if (e.formation && e.formation.role === 'wingman' && stepFormationWingmanSteering(e, { dt: eDt, player: p, isOceanAt })) {
            if (e.isNaval && Math.random() < 0.32 * eTimeScale) {
              const bx = e.x - Math.cos(e.angle) * (e.r * 0.95);
              const by = e.y - Math.sin(e.angle) * (e.r * 0.95);
              pushParticle({ x: bx, y: by, plane: 0, vx: (Math.random()-0.5)*10, vy: (Math.random()-0.5)*10, life: 0.55, maxLife: 0.55, size: 4.5, color: 'rgba(224,242,254,0.4)' });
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
          } else if (_activeCor && !state._hormuzBreakoutUnlocked && stepHormuzCanyonEnemyAI(e, _activeCor, p, eDt)) {
            // Handled cleanly inside the Strait of Hormuz canyon channel
          } else {
            // Realistic Top Gun dogfight maneuvers instead of bee-lining straight at your nose!
            const toPlayer = Math.atan2(dy, dx);
            let desiredAngle = toPlayer;
            let spd = e.speed;

            const _eTurn = e.turnSign || 1;
            const _isFormLead = isFormationLeaderActive(e);
            if (_isFormLead) {
              // Active squadron lead flies smooth, cohesive sweeping banks so V / Finger-4 / Echelon stays locked!
              const sweepOffset = dist < 275 ? (_eTurn * 0.72) : (_eTurn * 0.26 + Math.sin(e.phaseTimer * 0.95 + (e.id || 0)) * 0.22);
              desiredAngle = toPlayer + sweepOffset;
            } else if (e.maneuver === 'bankingPass') {
              // Sweeps past on a clean flanking offset, then banks around in a wide graceful arc
              const flankOffset = dist < 255 ? (_eTurn * 1.28) : (_eTurn * 0.44);
              desiredAngle = toPlayer + flankOffset;
            } else if (e.maneuver === 'strafeArc') {
              // Wide S-curve dogfight weave across your flight corridor without nose-ramming
              const weaveOff = dist < 210 ? (_eTurn * 1.05) : (Math.sin(e.phaseTimer * 1.65 + e.id * 8) * 0.85);
              desiredAngle = toPlayer + weaveOff;
            } else {
              // Boom-and-Zoom: dives in on a controlled intercept, then pulls away on an angled break-turn
              const cycle = e.phaseTimer % 5.2;
              if (cycle < 2.5 && dist > 185) {
                desiredAngle = toPlayer + _eTurn * 0.20;
                spd = e.speed * 1.14;
              } else {
                desiredAngle = toPlayer + _eTurn * 1.38;
                spd = e.speed * 1.02;
              }
            }

            // Smooth realistic fighter turn-rate inertia
            let aDiff = desiredAngle - e.angle;
            while (aDiff > Math.PI) aDiff -= Math.PI * 2;
            while (aDiff < -Math.PI) aDiff += Math.PI * 2;
            const baseMaxTurn = _isFormLead
              ? (FORMATION_TUNING.leaderAirMaxTurnRate * 0.82)
              : (e.type === 'bomber' ? 1.15 : 2.05);
            const maxTurn = baseMaxTurn * eDt;
            e.angle += Math.max(-maxTurn, Math.min(maxTurn, aDiff));

            e.x += Math.cos(e.angle) * spd * eDt;
            e.y += Math.sin(e.angle) * spd * eDt;
          }
          if (e.type !== 'boss') {
            stepCollisionKnockback(e, eDt, COLLISION_PHYSICS_CFG.enemyKnockDamping);
            if (_activeCor && e._wallSlamArmedTimer > 0) {
              const _wSlam = checkCorridorEnemyWallSlam(_activeCor, e, isCorridorWaterAt);
              if (_wSlam && _wSlam.slammed) {
                damageEnemy(e, _wSlam.damage, true, 'wall_slam');
                AudioFX.explode(false);
                if (typeof AudioFX.wingCrunch === 'function') AudioFX.wingCrunch(true);
                if (hasPixi() && typeof pixiVfx.triggerShockwave === 'function') {
                  pixiVfx.triggerShockwave({ worldX: _wSlam.x, worldY: _wSlam.y, strength: 0.80, maxRadius: 0.36, speed: 1.35 });
                }
                state.screenShake = Math.max(state.screenShake || 0, 10);
                spawnRing(_wSlam.x, _wSlam.y, '#fb923c', 10, 96, e.plane);
                for (let ws = 0; ws < 12; ws++) {
                  const wa = Math.random() * Math.PI * 2;
                  const wspd = 90 + Math.random() * 175;
                  pushParticle({
                    kind: 'spark',
                    x: _wSlam.x, y: _wSlam.y, plane: e.plane,
                    vx: Math.cos(wa) * wspd, vy: Math.sin(wa) * wspd,
                    life: 0.32, maxLife: 0.32, size: 3.1,
                    color: ws % 2 === 0 ? '#fde047' : '#fb923c'
                  });
                }
                addFloatingText(_wSlam.x, _wSlam.y - 28, _wSlam.callout, '#fbbf24', 12);
                if (e.hp <= 0) continue;
              }
            }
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
            const _cHit = resolveAirframeContact(p, e, {
              rammingProw: hasRelicOpt('ramming_prow')
            });
            if (_cHit.collided && !_cHit.onCooldown) {
              if (_cHit.jetwash) {
                // Giant multi-part stage bosses: zero bounce (fly over freely to strafe turrets), subtle jetwash buffet
                damagePlayer(_cHit.playerDamage);
                state.screenShake = Math.max(state.screenShake || 0, _cHit.screenShake);
                if (Math.random() < 0.45) {
                  const jAng = p.heading + Math.PI + (Math.random() - 0.5) * 0.55;
                  const jSpd = 95 + Math.random() * 90;
                  pushParticle({
                    x: p.x + (Math.random() - 0.5) * 18,
                    y: p.y + (Math.random() - 0.5) * 18,
                    plane: p.plane,
                    vx: Math.cos(jAng) * jSpd,
                    vy: Math.sin(jAng) * jSpd,
                    life: 0.24, maxLife: 0.24, size: 3.4,
                    color: 'rgba(226, 232, 240, 0.55)'
                  });
                }
              } else {
                if (_cHit.playerDamage > 0) damagePlayer(_cHit.playerDamage);
                if (_cHit.enemyDamage > 0) {
                  const dmgTag = _cHit.kind === 'ramming_prow' ? 'relic' : 'collision';
                  damageEnemy(e, _cHit.enemyDamage, _cHit.kind === 'ramming_prow' || _cHit.kind === 'burner_check', dmgTag);
                }
                if (_cHit.screenShake > 0) {
                  state.screenShake = Math.max(state.screenShake || 0, _cHit.screenShake);
                }
                if (_cHit.hitstopSec > 0) {
                  state.collisionHitstopTimer = Math.max(state.collisionHitstopTimer || 0, _cHit.hitstopSec);
                }
                if (_cHit.kind === 'ramming_prow') {
                  spawnExplosion(_cHit.impactX, _cHit.impactY, e.plane, '#34d399', 14, false);
                  AudioFX.explode(false);
                  if (typeof AudioFX.wingCrunch === 'function') AudioFX.wingCrunch(true);
                } else if (_cHit.kind === 'burner_check' || _cHit.kind === 'head_on_bounce') {
                  if (typeof AudioFX.wingCrunch === 'function') AudioFX.wingCrunch(true);
                  else AudioFX.ricochet();
                  AudioFX.hit();
                } else {
                  if (typeof AudioFX.wingCrunch === 'function') AudioFX.wingCrunch(false);
                  else AudioFX.ricochet();
                }
                if (_cHit.ringColor) {
                  spawnRing(_cHit.impactX, _cHit.impactY, _cHit.ringColor, 7, _cHit.weight === 'small_boss' ? 76 : 52, p.plane);
                }
                if (hasPixi() && _cHit.weight === 'small_boss') {
                  pixiVfx.spawnBurst({
                    kind: 'flash',
                    x: _cHit.impactX,
                    y: _cHit.impactY,
                    plane: p.plane,
                    color: _cHit.ringColor || '#fde047',
                    radius: _cHit.kind === 'burner_check' ? 68 : 54,
                    life: 0.18
                  });
                  if (typeof pixiVfx.triggerShockwave === 'function') {
                    pixiVfx.triggerShockwave({
                      worldX: _cHit.impactX,
                      worldY: _cHit.impactY,
                      strength: _cHit.kind === 'burner_check' ? 0.72 : 0.56,
                      maxRadius: _cHit.kind === 'burner_check' ? 0.32 : 0.25,
                      speed: 1.45
                    });
                  }
                }
                // Titanium impact sparks spraying out along the contact plane
                for (let sp = 0; sp < (_cHit.sparkCount || 0); sp++) {
                  const sa = Math.atan2(_cHit.ny, _cHit.nx) + (Math.random() - 0.5) * 2.4;
                  const ss = 105 + Math.random() * 190;
                  pushParticle({
                    kind: 'spark',
                    x: _cHit.impactX,
                    y: _cHit.impactY,
                    plane: p.plane,
                    vx: Math.cos(sa) * ss,
                    vy: Math.sin(sa) * ss,
                    life: 0.28, maxLife: 0.28, size: 2.7,
                    color: sp % 3 === 0 ? '#ffffff' : (sp % 2 === 0 ? (_cHit.ringColor || '#fde047') : '#fb923c')
                  });
                }
                if (_cHit.callout) {
                  addFloatingText(_cHit.impactX, _cHit.impactY - 26, _cHit.callout, _cHit.calloutColor || '#fde047', 11);
                }
              }
            }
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
            if (b.airOnly && !e.dualPlaneTarget && e.plane !== 1) continue;
            if (!b.hitsAllPlanes && !e.dualPlaneTarget && e.plane !== b.plane) continue;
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
            let _hormuzSubHit = false;
            if (e.isHormuzBoss && e.hzSys && e.hzSys.subsystems) {
              for (let si = 0; si < e.hzSys.subsystems.length; si++) {
                const sub = e.hzSys.subsystems[si];
                if (!sub.alive) continue;
                const sr = sub.r + b.r + 12;
                const sdx = sub.wx - b.x, sdy = sub.wy - b.y;
                if (sdx * sdx + sdy * sdy <= sr * sr) { _hormuzSubHit = true; break; }
              }
            }
            if (_hormuzSubHit || _hdx * _hdx + _hdy * _hdy < _hr * _hr) {
              const preHp = e.hp;
              const mslGndMult = (b.isMissile && (e.plane === 0 || e.isSurface)) ? ((b.groundBonusMult || 1) * (_tbMslFrame.missileGroundBonusMult || 1)) : 1;
              const _hitKind = (b.kind === 'phoenix' || b.kind === 'superPhoenix') ? 'heavyMissile' : (b.isMissile || b.kind === 'sidewinder' || b.kind === 'sparrow' ? 'missile' : 'gun');
              const det = getSecondaryDetonationProfile(b);
              if (e.isHormuzBoss && e.hzSys) {
                const _hzSpdMult = getPlayerGlassCannonSpeedDmgMult(getSelectedAircraftCfg(), p);
                const hzRes = resolveHormuzBossHit(e, {
                  hitX: b.x,
                  hitY: b.y,
                  hitRadius: b.r + (det ? det.blastR * 0.5 : 20),
                  dmg: b.dmg * mslGndMult * _hzSpdMult,
                  playerPlane: p.plane
                });
                if (hzRes.destroyedSubsystem) {
                  spawnExplosion(hzRes.destroyedSubsystem.wx, hzRes.destroyedSubsystem.wy, 0, '#f97316', 24, true);
                  spawnRing(hzRes.destroyedSubsystem.wx, hzRes.destroyedSubsystem.wy, '#fde047', 14, 150, 0);
                  AudioFX.explode(true);
                  state.screenShake = Math.max(state.screenShake || 0, 14);
                  addFloatingText(hzRes.destroyedSubsystem.wx, hzRes.destroyedSubsystem.wy - 26, `★ ${hzRes.destroyedSubsystem.label} DESTROYED!`, '#fde047', 12);
                }
                if (hzRes.triggeredEnrage) {
                  AudioFX.explode(true);
                  state.screenShake = Math.max(state.screenShake || 0, 18);
                  spawnRing(e.x, e.y, '#f97316', 24, 240, 0);
                  showBanner(e.hzSys.cfg.enrageBanner, 'border-rose-400 text-amber-200');
                }
                if (hzRes.triggeredPhase3) {
                  AudioFX.explode(true);
                  state.screenShake = Math.max(state.screenShake || 0, 22);
                  spawnRing(e.x, e.y, '#38bdf8', 26, 360, 0);
                  showBanner(e.hzSys.cfg.phase3Banner, 'border-cyan-300 text-amber-200');
                }
                if (hzRes.shockwave && hasPixi() && typeof pixiVfx.triggerShockwave === 'function') {
                  pixiVfx.triggerShockwave({
                    worldX: hzRes.shockwave.x,
                    worldY: hzRes.shockwave.y,
                    strength: hzRes.shockwave.strength,
                    maxRadius: hzRes.shockwave.maxRadius,
                    speed: hzRes.shockwave.speed
                  });
                }
                if (e.hp <= 0) {
                  e.hp = 1;
                  damageEnemy(e, 2, false, _hitKind);
                }
              } else if (e.isMultiPartBear) {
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
              } else if (e.isMultiPartZone4) {
                const z4HitR = b.r + (det ? det.blastR * 0.55 : 30);
                applyDamageToZone4BossAt(e, b.dmg * mslGndMult, b.x, b.y, z4HitR, _hitKind, null);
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
          if (!hit && _activeCor) {
            const prRes = resolveHormuzPropHit(_activeCor, {
              hitX: b.x,
              hitY: b.y,
              hitRadius: (b.r || 8) + 8,
              dmg: b.dmg * getPlayerGlassCannonSpeedDmgMult(getSelectedAircraftCfg(), p),
              plane: b.plane,
              hitsAllPlanes: !!b.hitsAllPlanes
            });
            if (prRes && prRes.hit) {
              handleHormuzPropHitFx(prRes);
              hit = true;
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
          if (b.homing && b.plane === p.plane && !p.superActive && bDt > 0) {
            const curSpd = Math.hypot(b.vx, b.vy) || 320;
            const curAng = Math.atan2(b.vy, b.vx);
            const tgtAng = Math.atan2(p.y - b.y, p.x - b.x);
            let aDiff = tgtAng - curAng;
            while (aDiff > Math.PI) aDiff -= Math.PI * 2;
            while (aDiff < -Math.PI) aDiff += Math.PI * 2;
            const maxT = (b.turnRate || 1.35) * bDt;
            const nextAng = curAng + Math.max(-maxT, Math.min(maxT, aDiff));
            b.vx = Math.cos(nextAng) * curSpd;
            b.vy = Math.sin(nextAng) * curSpd;
          }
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
              const bDmg = b.dmg || (threat.lvl <= 1 ? 7 : (threat.lvl === 2 ? 9 : (threat.lvl === 3 ? 11 : 12)));
              damagePlayer(bDmg);
              swapRemove(state.enemyBullets, i);
            }
          }
        }

        // Update Pickups (capped + squared-distance cull; off-altitude pickup timers slow with their plane)
        while (state.pickups.length > ENGINE_CFG.maxPickups) swapRemove(state.pickups, 0);
        const _canyonMagnetMult = (_activeCor && !state._hormuzBreakoutUnlocked) ? 2.65 : 1.0;
        const _hormuzLootBonus = (_activeCor && state.hormuzTactics && state.hormuzTactics.trenchBonusActive) ? (state.hormuzTactics.lootMult || 1.35) : 1.0;
        const magnetR = (130 + p.weapons.sweep * 34 + (p.superActive ? 150 : 0)) * (1 + profile.upgrades.salvageRig * 0.25) * (_ptMov.magnetMult || 1) * (hasRelicOpt('salvage_vortex') ? 2.10 : 1.0) * _canyonMagnetMult;
        const magnetRSq = magnetR * magnetR;
        for (let i = state.pickups.length - 1; i >= 0; i--) {
          const g = state.pickups[i];
          g.life -= getPlaneDelta(dt, g.plane, p);
          if (g.life <= 0) { swapRemove(state.pickups, i); continue; }
          const dx = p.x - g.x, dy = p.y - g.y;
          const distSq = dx * dx + dy * dy;
          if (distSq >= magnetRSq) continue;
          const dist = Math.sqrt(distSq) || 1;
          const pull = (_canyonMagnetMult > 1 ? 680 : 440) + (magnetR - dist) * 2.2;
          g.x += (dx / dist) * pull * dt; g.y += (dy / dist) * pull * dt;
          if (dist < 28) {
            if (g.kind === 'emblem') {
              const boost = 1 + p.weapons.afterburner * 0.3 + profile.upgrades.engines * 0.15;
              p.burnCharge = Math.min(100, p.burnCharge + (g.val * 0.6) * boost);
              p.aceStreak += 3;
              addFloatingText(p.x, p.y - 24, 'TOMCAT EMBLEM ★ +BURN!', '#fde047', 11);
              AudioFX.coinLoot(true); checkSuperArmed();
            } else if (g.kind === 'credit') {
              const crVal = Math.round(g.val * _hormuzLootBonus);
              state.cargo.credits += crVal;
              addFloatingText(p.x, p.y - 22, `+${crVal} CR`, '#fde047', 10);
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
              gainXP(Math.round(g.val * _hormuzLootBonus));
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

        // Active Napalm Wake burning trail combat damage (persists while fire ribbon hangs after cutting throttle)
        if (hasRelicOpt('napalm_wake') && state.relicFx) {
          if (!hasPixi()) {
            const _napSc = computePlayerAltitudeScale(p.visualPlane, altCam.camAlt, p.superActive, altCam.deckWeight);
            stepAfterburnerTrails(_napalmFallbackTrail, {
              dt,
              player: p,
              aircraftCfg: _ac,
              playerScale: _napSc,
              bankScaleX: 1 - Math.abs(p.bank || 0) * 0.14,
              wind: state.wind || null,
              hasNapalmWake: true,
              active: state.mode === 'playing'
            });
          } else if (hasActiveTrailSegments(_napalmFallbackTrail)) {
            resetAfterburnerTrails(_napalmFallbackTrail);
          }
          const _ntm = state.relicFx.timers;
          _ntm.napalmTrailTick = (_ntm.napalmTrailTick ?? 0) - dt;
          if (_ntm.napalmTrailTick <= 0) {
            _ntm.napalmTrailTick = 0.14;
            const _napOpts = {
              playerPlane: p.plane,
              superActive: Boolean(p.superActive),
              hitRadius: 30,
              maxAgeRatio: 0.88
            };
            const _napHits = (hasPixi() && typeof pixiVfx.queryNapalmTrailHits === 'function')
              ? pixiVfx.queryNapalmTrailHits(state.enemies, _napOpts)
              : collectTrailSegmentHits(_napalmFallbackTrail, state.enemies, _napOpts);
            for (let hi = 0; hi < _napHits.length; hi++) {
              const hit = _napHits[hi];
              const en = hit.enemy;
              if (!en || en.hp <= 0) continue;
              const burnDmg = Math.max(14, Math.round((20 + Math.min(14, p.level || 1)) * (1.10 - hit.ageRatio * 0.30)));
              damageEnemy(en, burnDmg, true, 'relic');
              for (let si = 0; si < 2; si++) {
                const ang = Math.random() * Math.PI * 2;
                const spd = 52 + Math.random() * 88;
                pushParticle({
                  kind: hasPixi() ? 'spark' : undefined,
                  x: (en.x + hit.x) * 0.5 + (Math.random() - 0.5) * 10,
                  y: (en.y + hit.y) * 0.5 + (Math.random() - 0.5) * 10,
                  plane: en.plane,
                  vx: Math.cos(ang) * spd,
                  vy: Math.sin(ang) * spd,
                  life: 0.22 + Math.random() * 0.12,
                  maxLife: 0.34,
                  size: 2.6 + Math.random() * 1.8,
                  color: si === 0 ? '#fb923c' : '#fde047'
                });
              }
              if (!en._napalmTrailCueAt || (state.time - en._napalmTrailCueAt) >= 0.68) {
                en._napalmTrailCueAt = state.time;
                addFloatingText(en.x, en.y - 18, `🔥 -${burnDmg}`, '#fb923c', 10);
              }
            }
          }
        } else if (hasActiveTrailSegments(_napalmFallbackTrail)) {
          resetAfterburnerTrails(_napalmFallbackTrail);
        }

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
          const _soloBossHud = isSoloBossTheater();
          let clearedTot = 0;
          let firstUnclearedZ = 0;
          for (let z = 1; z <= 4; z++) {
            const sDone = !!state.surfaceBossDefeatedStages[z];
            const aDone = !!state.bossDefeatedStages[z];
            if (_soloBossHud) {
              if (aDone || sDone) clearedTot++;
              if (!firstUnclearedZ && !aDone && !sDone) firstUnclearedZ = z;
            } else {
              if (sDone) clearedTot++;
              if (aDone) clearedTot++;
              if (!firstUnclearedZ && (!sDone || !aDone)) firstUnclearedZ = z;
            }
          }
          if (state.allBossesCleared) {
            setHudText(zbp, state.buzzPhase === 'buggedOut' ? '★ BOGEYS BUGGED OUT!' : (_soloBossHud ? '☕ BUZZ USS NIMITZ ON BURNER!' : '☕ BUZZ TOWER ON BURNER!'));
            setHudClass(zbp, 'text-amber-300 font-arcade animate-pulse');
          } else if (_soloBossHud) {
            const pctStr = `${Math.round((threat.progress || 0) * 100)}%`;
            const _ht = state.hormuzTactics || null;
            const tacTag = (_ht && _ht.samLockProgress > 0.20)
              ? `⚠ SAM LOCK ${Math.round(_ht.samLockProgress * 100)}%`
              : (_ht && _ht.radarMasked ? '✓ MASKED +35%' : (state._hormuzBreakoutUnlocked ? '360° BASIN' : `${(threat.speedMult || 1).toFixed(2)}× MACH`));
            if (threat.lvl === 0) {
              setHudText(zbp, `HORMUZ RUN [${clearedTot}/4] • LAUNCH NORTH`);
              setHudClass(zbp, 'text-emerald-300 font-arcade');
            } else {
              const bCfg = getStageBossCfg(threat.lvl);
              const zDone = !!(state.bossDefeatedStages[threat.lvl] || state.surfaceBossDefeatedStages[threat.lvl]);
              const zAct = !!state.bossSpawnedStages[threat.lvl] && !zDone;
              const k = state.zoneKills[threat.lvl] || 0;
              if (_ht && _ht.samLockProgress > 0.35) {
                setHudText(zbp, `${tacTag} • DIVE HARD DECK! (${clearedTot}/4)`);
                setHudClass(zbp, 'text-rose-400 font-arcade animate-pulse');
              } else if (zDone) {
                setHudText(zbp, `✓ Z${threat.lvl} CLEAR (${clearedTot}/4) • ${tacTag} • ${pctStr}`);
                setHudClass(zbp, 'text-emerald-300 font-arcade');
              } else if (zAct) {
                setHudText(zbp, `⚠ Z${threat.lvl} BOSS: ${bCfg.shortName} (${clearedTot}/4) • ${tacTag}`);
                setHudClass(zbp, 'text-rose-400 font-arcade');
              } else {
                setHudText(zbp, `Z${threat.lvl} BOSS: ${k}/${bCfg.killsNeeded} (${clearedTot}/4) • ${tacTag}`);
                setHudClass(zbp, _ht && _ht.radarMasked ? 'text-emerald-300 font-arcade' : (state._hormuzBreakoutUnlocked ? 'text-rose-300 font-arcade' : 'text-sky-300 font-arcade'));
              }
            }
          } else if (threat.lvl === 0) {
            const nextZ = firstUnclearedZ || 1;
            const zReqNM = getTheaterZoneReqNm(getCurrentMap().theme)[nextZ];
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
            const _zReqTable = getTheaterZoneReqNm(getCurrentMap().theme);
            if (airDone && surfDone) {
              const nextZ = firstUnclearedZ;
              const nextNM = nextZ ? _zReqTable[nextZ] : 0;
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
              const nextNM = _zReqTable[nextZ];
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
          } else if (activeBoss.isMultiPartZone4 && activeBoss.z4Sys) {
            const aliveS = getAliveZone4Subsystems(activeBoss).length;
            const z4Cfg = getZone4BossConfig(activeBoss.z4Sys.variant);
            if (!activeBoss.z4Sys.enraged) {
              const roleTag = activeBoss.z4Sys.variant === 'a57' ? 'DELTA SEA-BOMBER' : '6-ROTOR HELICARRIER';
              setHudText(bossNameLabel, `⚠ ${activeBoss.bossCfg.shortName} • SYSTEMS: ${aliveS}/4 [${roleTag}]`);
              setHudWidth(bossHpFill, '100.0%');
            } else {
              setHudText(bossNameLabel, z4Cfg.hudEnragedLabel);
              setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
            }
          } else if (activeBoss.isHormuzBoss && activeBoss.hzSys) {
            const hzHud = getHormuzBossHudState(activeBoss);
            setHudText(bossNameLabel, hzHud ? hzHud.label : activeBoss.bossCfg.shortName);
            setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
          } else {
            const _bp = activeBoss.bossPhase || 1;
            const _bpTag = _bp >= 3 ? ' • PHASE 3/3 [CRITICAL]' : (_bp === 2 ? ' • PHASE 2/3 [BREACHED]' : ' • PHASE 1/3');
            setHudText(bossNameLabel, '⚠ ' + (activeBoss.bossCfg.title || activeBoss.bossCfg.name) + _bpTag);
            setHudWidth(bossHpFill, Math.max(0, (activeBoss.hp / activeBoss.maxHp) * 100).toFixed(1) + '%');
          }
          setHudShadow(bossHudBar, 'none');
          setHudText(bossPlaneLabel, activeBoss.dualPlaneTarget ? 'DUAL-ALT' : PLANE_CFG[activeBoss.plane].name);
          setHudColor(bossPlaneLabel, activeBoss.dualPlaneTarget ? '#fde047' : PLANE_CFG[activeBoss.plane].color);
        } else {
          setHudHidden(bossHudBar, true);
        }


      }

      // ============================================================
      // OPEN-PACIFIC WORLD-SPACE RENDERER (extracted to ../vfx/worldRenderer.js)
      // ============================================================
      const worldRenderer = createWorldRenderer({
        ctx,
        canvas,
        getViewport: () => ({ W, H, viewW, viewH, camZoom, baseCamZoom, DPR }),
        setViewport: (next) => {
          if (next.W !== undefined) W = next.W;
          if (next.H !== undefined) H = next.H;
          if (next.camZoom !== undefined) camZoom = next.camZoom;
        },
        syncDynamicCameraTransform,
        getState: () => state,
        getAltCam: () => altCam,
        getSoftBoundary: () => softBoundary,
        getEngageCue: () => engageCue,
        getWeakspotGlint: () => weakspotGlint,
        getGamepadFrame: () => gpFrame,
        getRuntimeSettings: () => runtimeSettings,
        getActiveQualityPreset: () => activeQualityPreset,
        sessionUnlocks,
        profileStore,
        pointer,
        getCurrentMap,
        getActiveCorridor,
        getEffectiveThreatInfo,
        getClearedAirspaceInfo,
        getDevFlags,
        getSelectedAircraftCfg,
        getAircraftTreeBonuses,
        getCombatRadii: (...a) => getCombatRadii(...a),
        getActiveGlyphs,
        getEscortPos,
        getFleetTurn,
        escortOffsets,
        isOceanAt,
        addFloatingText,
        SPRITES,
        spriteReady,
        FXCache,
        BgCache,
        RealWorldGeo,
        AudioFX,
        hasPixi,
        pixiVfx,
        manualAim,
        drawRelicPowers,
        drawCatShotDeckCrewWorld,
        drawCatShotOverlay,
        renderStoryCutscene: (...a) => renderStoryCutscene(...a),
        renderNinjaMiniGame: (...a) => renderNinjaMiniGame(...a),
        renderVolleyballMiniGame: (...a) => renderVolleyballMiniGame(...a),
        renderOClubMiniGame: (...a) => renderOClubMiniGame(...a),
        setLastRenderDt: (dtVal) => { _lastRenderDt = dtVal; },
        homeBeaconPos,
        getPrimaryBoss
      });
      const {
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
        render
      } = worldRenderer;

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
          const _isCarrierPf = getCurrentMap().baseType !== 'airbase';
          if (!state.catShot) {
            state.catShot = {
              phase: _isCarrierPf ? 'overview' : 'spool',
              phaseTimer: 0,
              phaseT: 0,
              spool: 0,
              camZoomMult: null,
              rpm: 0.85,
              dir: 1,
              timer: 0,
              fired: false,
              shooterPose: 0,
              grade: null,
              targetPlane: resolveCatapultTargetPlane({ altitudeUnlocked: Boolean(sessionUnlocks.altitude), isStoryMode: false })
            };
          }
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

      async function launchArea51Mode(startPhase = 'boarding', overrides = {}) {
        const seq = ++area51LoadSeq;
        if (activeArea51Controller) {
          activeArea51Controller.unmount();
          activeArea51Controller = null;
        }
        AudioFX.pauseMusic(true);
        state = createInitialState('fp3d');
        if (typeof hideAllMajorOverlays === 'function') hideAllMajorOverlays();
        titleOverlay.classList.add('hidden');
        hangarOverlay.classList.add('hidden'); hangarOverlay.classList.remove('flex');
        upgradeOverlay.classList.add('hidden'); upgradeOverlay.classList.remove('flex');
        pauseOverlay.classList.add('hidden'); pauseOverlay.classList.remove('flex');
        gameOverOverlay.classList.add('hidden'); gameOverOverlay.classList.remove('flex');
        bossHudBar.classList.add('hidden');
        hudLayer.classList.add('hidden'); hudLayer.classList.remove('flex');
        const pfOv = document.getElementById('preflightOverlay');
        if (pfOv) { pfOv.classList.add('hidden'); pfOv.classList.remove('flex'); }
        const devOv = document.getElementById('devModeOverlay');
        if (devOv) { devOv.classList.add('hidden'); devOv.classList.remove('flex'); }

        const { mountArea51Descent } = await import('../area51/area51DescentEngine.js');
        if (seq !== area51LoadSeq) return null;

        const ac = getSelectedAircraftCfg();
        const pilot = getSelectedPilotCfg();
        activeArea51Controller = mountArea51Descent({
          aircraftName: ac ? ac.name : 'F-14A TOMCAT',
          pilotCallsign: pilot ? pilot.callsign : 'MAVERICK',
          startPhase,
          onComplete: (res = {}) => {
            const { score = 12000, dronesDestroyed = 0 } = res;
            activeArea51Controller = null;
            if (typeof overrides.onComplete === 'function') {
              overrides.onComplete({ score, dronesDestroyed });
              return;
            }
            const totalCr = 1200;
            profile.credits += totalCr;
            profile.intel += 4;
            profile.parts += 4;
            profile.extractions += 1;
            profile.clearedMaps.area51 = true;
            if (!Array.isArray(profileStore.ownedAircraft)) profileStore.ownedAircraft = ['f14'];
            if (!profileStore.ownedAircraft.includes('s4')) {
              profileStore.ownedAircraft = [...profileStore.ownedAircraft, 's4'];
            }
            const pd = getSelectedPilotData();
            if (pd) pd.clears = (pd.clears || 0) + 1;
            const careerDebrief = flushPendingCareerXP(350);
            if (score > profile.highScore) profile.highScore = score;
            state.score = score;
            state.kills = dronesDestroyed;
            state.mode = 'hangar';
            saveProfile();
            recordLeaderboardRun('AREA 51');
            refreshRecordLine();
            renderMapSelector();
            renderPilotSelector();
            renderAircraftBayUI();
            AudioFX.pauseMusic(false);
            AudioFX.playTrack('menu', false);
            openHangar({
              credits: totalCr,
              intel: 4,
              parts: 4,
              maxNM: 0,
              buzzCleared: true,
              unlockedAircraftName: 'S-4 "SPORT MODEL"',
              nextMapName: getCurrentMap().name,
              careerDebrief
            });
          },
          onAbort: () => {
            activeArea51Controller = null;
            if (typeof overrides.onAbort === 'function') {
              overrides.onAbort();
              return;
            }
            state.mode = 'title';
            AudioFX.pauseMusic(false);
            AudioFX.playTrack('menu', false);
            openHangar({ credits: 0, intel: 0, parts: 0, maxNM: 0 });
          }
        });
        return activeArea51Controller;
      }

      function startGame() {
        AudioFX.unlock();
        if (getCurrentMap().mode === 'fp3d') {
          launchArea51Mode('boarding');
          return;
        }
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
          showBanner(cm.baseType === 'airbase' ? `${cm.baseCall} RUNWAY: PRESS SPACE OR CLICK TO LAUNCH!` : 'USS ENTERPRISE FLIGHT DECK LIVE: PRESS SPACE OR CLICK TO LOCK IN ON CAT 1!', 'border-amber-400 text-amber-300');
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
          const storyHubPauseBtn = document.getElementById('pauseStoryHubBtn');
          if (storyHubPauseBtn) {
            const inStory = Boolean(state.storyMode && state.storyMode.active);
            storyHubPauseBtn.classList.toggle('hidden', !inStory);
          }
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

      function exitMissionFromPause(destination = 'menu') {
        AudioFX.unlock();
        AudioFX.click();
        AudioFX.pauseMusic(false);
        manualAim.clearTriggers();
        if (typeof releaseGunPadTouch === 'function') releaseGunPadTouch();
        canvas.classList.remove('manual-aim-cursor');
        pauseOverlay.classList.add('hidden'); pauseOverlay.classList.remove('flex');
        menuNavigator.clearFocus();
        if (state) {
          state.mode = 'title';
          state.storyMode = null;
          state.midMissionDocked = false;
          state.catShot = null;
          state.collisionHitstopTimer = 0;
        }
        lastTime = null;
        simAccum = 0;
        AudioFX.playTrack('menu', false);
        if (destination === 'story' && typeof openStoryHub === 'function') {
          openStoryHub();
        } else {
          openModeSelect();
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
        if (state && state.mode === 'fp3d') {
          lastTime = now;
          simAccum = 0;
          animFrameId = requestAnimationFrame(loop);
          return;
        }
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
        if (e.code === 'F8' && !e.repeat && (state.mode === 'playing' || state.mode === 'paused')) {
          e.preventDefault();
          if (typeof settingsView !== 'undefined' && settingsView && typeof settingsView.cycleOpticsMode === 'function') {
            const nextOpt = settingsView.cycleOpticsMode();
            const optBannerMap = {
              panavision: ['OPTICS: 1986 PANAVISION FILM', 'border-amber-400 text-amber-200'],
              flir: ['OPTICS: AN/AAS-33 FLIR GUN-CAM', 'border-emerald-400 text-emerald-200'],
              vhs: ['OPTICS: 1986 READY-ROOM VHS TAPE', 'border-rose-400 text-rose-200'],
              crisp: ['OPTICS: CRISP MODERN CLARITY', 'border-sky-400 text-sky-200']
            };
            const [msg, cls] = optBannerMap[nextOpt] || optBannerMap.panavision;
            AudioFX.click();
            showBanner(msg, cls);
          }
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
            e.preventDefault();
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
              const gSub = glintPop.instakillTurret && glintPop.subsystem ? glintPop.subsystem : null;
              const subDmg = gSub ? glintPop.turretKillDmg : glintPop.originDmg;
              if (tgt.isMultiPartBear && tgt.bearSys && !tgt.bearSys.enraged) {
                const tur = gSub || findClosestLivingBearTurret(tgt, tapWorldX, tapWorldY, Infinity);
                if (tur) { hitX = tur.wx; hitY = tur.wy; applyDamageToBearAt(tgt, subDmg, hitX, hitY, 24, 'gun', tur); }
                else applyDamageToBearAt(tgt, glintPop.originDmg, hitX, hitY, 16, 'gun', null);
              } else if (tgt.isMultiPartSokol && tgt.sokolSys && !tgt.sokolSys.enraged) {
                const tur = gSub || findNearestAliveSokolTurret(tgt, tapWorldX, tapWorldY, Infinity);
                if (tur) { hitX = tur.wx; hitY = tur.wy; applyDamageToSokolAt(tgt, subDmg, hitX, hitY, 24, 'gun', tur); }
                else applyDamageToSokolAt(tgt, glintPop.originDmg, hitX, hitY, 16, 'gun', null);
              } else if (tgt.isMultiPartVlastitel && tgt.vlastitelSys && !tgt.vlastitelSys.enraged) {
                const sub = gSub || findNearestAliveVlastitelSubsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToVlastitelAt(tgt, subDmg, hitX, hitY, 28, 'gun', sub); }
                else applyDamageToVlastitelAt(tgt, glintPop.originDmg, hitX, hitY, 18, 'gun', null);
              } else if (tgt.isMultiPartZubr && tgt.zubrSys && !tgt.zubrSys.enraged) {
                const sub = gSub || findNearestAliveZubrSubsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToZubrAt(tgt, subDmg, hitX, hitY, 28, 'gun', sub); }
                else applyDamageToZubrAt(tgt, glintPop.originDmg, hitX, hitY, 18, 'gun', null);
              } else if (tgt.isMultiPartEkranoplan && tgt.ekSys && !tgt.ekSys.enraged) {
                const sub = gSub || findNearestAliveEkranoplanSubsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToEkranoplanAt(tgt, subDmg, hitX, hitY, 30, 'gun', sub); }
                else applyDamageToEkranoplanAt(tgt, glintPop.originDmg, hitX, hitY, 20, 'gun', null);
              } else if (tgt.isMultiPartZone4 && tgt.z4Sys && !tgt.z4Sys.enraged) {
                const sub = gSub || findNearestAliveZone4Subsystem(tgt, tapWorldX, tapWorldY, Infinity);
                if (sub) { hitX = sub.wx; hitY = sub.wy; applyDamageToZone4BossAt(tgt, subDmg, hitX, hitY, 32, 'gun', sub); }
                else applyDamageToZone4BossAt(tgt, glintPop.originDmg, hitX, hitY, 22, 'gun', null);
              } else if (tgt.isHormuzBoss && tgt.hzSys) {
                const hzSpdMult = gSub ? 1.0 : getPlayerGlassCannonSpeedDmgMult(getSelectedAircraftCfg(), p);
                const hzRes = resolveHormuzBossHit(tgt, {
                  hitX,
                  hitY,
                  hitRadius: gSub ? 32 : 22,
                  dmg: glintPop.originDmg * hzSpdMult,
                  playerPlane: p.plane,
                  explicitSubsystem: gSub,
                  instakillSubsystem: Boolean(gSub)
                });
                if (hzRes.destroyedSubsystem) {
                  hitX = hzRes.destroyedSubsystem.wx;
                  hitY = hzRes.destroyedSubsystem.wy;
                  spawnExplosion(hitX, hitY, 0, '#f97316', 24, true);
                  spawnRing(hitX, hitY, '#fde047', 14, 150, 0);
                  AudioFX.explode(true);
                  addFloatingText(hitX, hitY - 26, `★ ${hzRes.destroyedSubsystem.label} DESTROYED!`, '#fde047', 12);
                }
                if (tgt.hp <= 0) {
                  tgt.hp = 1;
                  damageEnemy(tgt, 2, false, 'gun');
                }
              } else {
                damageEnemy(tgt, glintPop.originDmg);
              }
              pushTracer({ x1: muzX, y1: muzY, x2: hitX, y2: hitY, plane: glintPop.plane, color: '#fef08a', width: 3.4, glow: 0.85, life: 0.14, maxLife: 0.14, vfxStyle: 'vulcan_crit' });
              AudioFX.glintDetonate(0, glintPop.pan);
              state.screenShake = Math.max(state.screenShake, gSub ? 15 : 11);
              spawnRing(hitX, hitY, '#fef08a', 10, gSub ? 155 : 125, glintPop.plane);
              addFloatingText(hitX, hitY - 26, gSub ? '★ TURRET INSTAKILL! ★' : '★ GLINT CRIT! ★', '#fef08a', 13);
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
                pixiVfx.spawnBurst({ kind: 'flash', x: hitX, y: hitY, plane: glintPop.plane, color: '#fef08a', radius: gSub ? 120 : 95, life: 0.30 });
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
      document.getElementById('restartFromPauseBtn').addEventListener('click', () => {
        AudioFX.pauseMusic(false);
        if (state && state.storyMode && state.storyMode.active) startStoryMissionById(state.storyMode.missionId);
        else startGame();
      });
      const _pauseStoryBtn = document.getElementById('pauseStoryHubBtn');
      if (_pauseStoryBtn) _pauseStoryBtn.addEventListener('click', () => exitMissionFromPause('story'));
      const _pauseMenuBtn = document.getElementById('pauseReturnMenuBtn');
      if (_pauseMenuBtn) _pauseMenuBtn.addEventListener('click', () => exitMissionFromPause('menu'));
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
      function syncMintBuzzButton(snap = lastTowerBuzzMintSnapshot) {
        const btn = document.getElementById('mintBuzzCardBtn');
        if (!btn) return;
        if (!snap) return;
        const mintedSoFar = Math.max(0, Math.floor(Number(snap._mintedCount) || 0));
        if (mintedSoFar <= 0) {
          btn.textContent = '★ MINT BUILD AS TRADING CARD (FREE) ▶';
        } else {
          const nextCost = getRemintDustCost(mintedSoFar, snap._baseTierDust || 0);
          const nextTier = mintedSoFar + 1;
          btn.textContent = `★ RE-MINT BUILD (${nextCost} DUST • TIER ${nextTier}) ▶`;
        }
      }
      const pitHub = createPitHubController({
        saveService,
        audio: AudioFX,
        onCloseToModes: () => openModeSelect(),
        onMintCountChanged: (snap) => syncMintBuzzButton(snap),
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
        if (customSnap) {
          lastTowerBuzzMintSnapshot = customSnap;
        }
        if (!lastTowerBuzzMintSnapshot) {
          lastTowerBuzzMintSnapshot = {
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
            capstones: (state && state.player && state.player.capstones) || { guns: 'devils_anvil', flight: null, defense: null, munitions: null },
            _mintedCount: 0
          };
        }
        syncMintBuzzButton(lastTowerBuzzMintSnapshot);
        pitHub.openMintModal(lastTowerBuzzMintSnapshot);
      }

      const _selPitBtn = document.getElementById('selectPitModeBtn');
      if (_selPitBtn) _selPitBtn.addEventListener('click', () => { AudioFX.unlock(); AudioFX.click(); openPitHub('binder'); });

      const _mintBuzzBtn = document.getElementById('mintBuzzCardBtn');
      if (_mintBuzzBtn) _mintBuzzBtn.addEventListener('click', () => { AudioFX.click(); openPitMintModal(lastTowerBuzzMintSnapshot); });
      const _arcSwBtn = document.getElementById('arcadeSwitchModeBtn');
      if (_arcSwBtn) _arcSwBtn.addEventListener('click', () => { AudioFX.unlock(); AudioFX.click(); openModeSelect(); });

      const _closeLb = document.getElementById('closeLeaderboardBtn');
      if (_closeLb) _closeLb.addEventListener('click', closeLeaderboard);
      const _lbAll = document.getElementById('lbTabAllBtn');
      const _lbMine = document.getElementById('lbTabMineBtn');
      if (_lbAll) _lbAll.addEventListener('click', () => { setLbActiveTab('all'); renderLeaderboardUI(); });
      if (_lbMine) _lbMine.addEventListener('click', () => { setLbActiveTab('mine'); renderLeaderboardUI(); });

      // ============================================================
      // SHARED MODE OVERLAYS & PLAYTEST WALL UI
      // ============================================================
      function hideAllMajorOverlays() {
        ['modeSelectOverlay','storyHubOverlay','storyResultOverlay','pitHubOverlay','pitMintOverlay','pitArenaOverlay','pitPostMatchOverlay','titleOverlay','hangarOverlay','readyRoomOverlay','pilotSelectOverlay','aircraftSelectOverlay','pauseOverlay','gameOverOverlay','pitstopOverlay'].forEach(id => {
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
        if (arcSub) arcSub.textContent = demoOn ? 'LEVELS 1-2 • INDIAN OCEAN & HORMUZ' : '3 ARCADE THEATERS';
        if (arcTitle) arcTitle.textContent = demoOn ? 'DEMO MODE' : 'ARCADE MODE';
        if (arcDesc) {
          arcDesc.textContent = demoOn
            ? 'Play Level 1 (Indian Ocean) as LTJG Maverick in the F-14A Tomcat. Clear Level 1 to unlock Level 2 (Strait of Hormuz) and the F/A-18A Hornet. Level 3 (Area 51) and Story Mode coming soon.'
            : 'The full open-skies extraction survivor: 8 pilots, 12 aircraft (including 4 secret unlocks), Ready Room ribbons & medals, Strait of Hormuz canyon run, and squadron leaderboards.';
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
          theaterSub.textContent = demoOn ? 'DEMO MODE • LEVELS 2-3 COMING SOON' : 'DEV ACCESS • ALL THEATERS';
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

      // ============================================================
      // STORY MODE ENGINE & 3 RETRO MINI-GAMES (extracted to ../story/)
      // ============================================================
      const ninjaMiniGame = createNinjaMiniGame({
        getState: () => state,
        setState: (ns) => { state = ns; },
        createInitialState,
        getView: () => ({ W, H, camZoom }),
        getCtx: () => ctx,
        hudLayer,
        keys,
        getGpFrame: () => gpFrame,
        getActiveGlyphs,
        AudioFX,
        SPRITES,
        spriteReady,
        hideAllMajorOverlays,
        getStoryProgress: () => storyMode.getStoryProgress(),
        saveProfile,
        showStoryResultModal: (opts) => storyMode.showStoryResultModal(opts),
        onNextMission: () => storyMode.startStoryMission2()
      });

      const volleyballMiniGame = createVolleyballMiniGame({
        getState: () => state,
        setState: (ns) => { state = ns; },
        createInitialState,
        getView: () => ({ W, H }),
        getCtx: () => ctx,
        hudLayer,
        keys,
        getGpFrame: () => gpFrame,
        getActiveGlyphs,
        getTouchSteer: () => ninjaMiniGame.getTouchSteer(),
        getTouchBoost: () => ninjaMiniGame.getTouchBoost(),
        syncMiniGameTouchHud: (mode) => ninjaMiniGame.syncTouchHud(mode),
        fillOutlinedText,
        AudioFX,
        hideAllMajorOverlays,
        getStoryProgress: () => storyMode.getStoryProgress(),
        flushPendingCareerXP,
        saveProfile,
        showStoryResultModal: (opts) => storyMode.showStoryResultModal(opts),
        onNextMission: () => storyMode.startStoryMission3()
      });

      const oclubMiniGame = createOClubMiniGame({
        getState: () => state,
        setState: (ns) => { state = ns; },
        createInitialState,
        getView: () => ({ W, H, camZoom }),
        getCtx: () => ctx,
        canvas,
        hudLayer,
        getActiveScheme: () => activeScheme,
        getGpFrame: () => gpFrame,
        getActiveGlyphs,
        syncMiniGameTouchHud: (mode) => ninjaMiniGame.syncTouchHud(mode),
        fillOutlinedText,
        AudioFX,
        hideAllMajorOverlays,
        getStoryProgress: () => storyMode.getStoryProgress(),
        flushPendingCareerXP,
        saveProfile,
        showStoryResultModal: (opts) => storyMode.showStoryResultModal(opts),
        onNextMission: () => storyMode.startStoryMission4()
      });

      const storyMode = createStoryModeEngine({
        getState: () => state,
        setState: (ns) => { state = ns; },
        createInitialState,
        getView: () => ({ W, H }),
        getCtx: () => ctx,
        hudLayer,
        profileStore,
        getProfile: () => profile,
        setProfile: (np) => { profile = np; },
        clearSelectedPilotCfgCache: () => { selectedPilotCfgCache = null; },
        setSelectedMapIdx: (idx) => { selectedMapIdx = idx; },
        sessionUnlocks,
        applySessionUnlockHUD: () => { if (typeof syncUnlockHud === "function") syncUnlockHud(); },
        nextEnemyUid: () => (++enemyUid),
        getCurrentMap,
        getEffectiveThreatInfo,
        getGpFrame: () => gpFrame,
        getActiveGlyphs,
        AudioFX,
        platformBridge,
        SPRITES,
        spriteReady,
        PORTRAIT_URLS,
        PORTRAIT_IMGS,
        portraitReady,
        hideAllMajorOverlays,
        openModeSelect,
        openArcadeTitle,
        saveProfile,
        flushPendingCareerXP,
        updateWeaponsHud,
        showBanner,
        queueInstructorNote,
        checkSuperArmed,
        pushTracer,
        damageEnemy,
        drawWorldOceanAndCarrier,
        drawCatShotDeckCrewWorld,
        launchArea51Mode,
        miniGames: {
          startNinja: () => ninjaMiniGame.start(),
          startVolleyball: () => volleyballMiniGame.start(),
          startOClub: () => oclubMiniGame.start()
        }
      });

      ninjaMiniGame.bindEvents();
      oclubMiniGame.bindEvents();
      storyMode.bindEvents();

      const getStoryProgress = storyMode.getStoryProgress;
      const openStoryHub = storyMode.openStoryHub;
      const startStoryMissionById = storyMode.startStoryMissionById;
      const finishActiveStoryCutscene = storyMode.finishActiveStoryCutscene;
      const updateStoryCutscene = storyMode.updateStoryCutscene;
      const renderStoryCutscene = storyMode.renderStoryCutscene;
      const handleStoryKill = storyMode.handleStoryKill;
      const updateStoryMode = storyMode.updateStoryMode;
      const failStoryMission = storyMode.failStoryMission;
      const updateNinjaMiniGame = ninjaMiniGame.update;
      const renderNinjaMiniGame = ninjaMiniGame.render;
      const updateVolleyballMiniGame = volleyballMiniGame.update;
      const renderVolleyballMiniGame = volleyballMiniGame.render;
      const updateOClubMiniGame = oclubMiniGame.update;
      const renderOClubMiniGame = oclubMiniGame.render;
      const triggerOClubLane = oclubMiniGame.triggerLane;

      // ============================================================
      // SECRET KONAMI CODE DEVELOPER / TEST MODE (extracted to ../ui/devConsoleController.js)
      // ============================================================
      const devConsole = createDevConsoleController({
        profileStore,
        getProfile: () => profile,
        setProfile: (nextP) => { profile = nextP; },
        saveProfile,
        AudioFX,
        getState: () => state,
        getCurrentMap,
        sessionUnlocks,
        BUILTIN_PILOTS,
        defaultPilotRecord,
        getSelectedMapIdx: () => selectedMapIdx,
        setSelectedMapIdx: (idx) => { selectedMapIdx = idx; },
        clampSelectedMapIdx,
        getMaxUnlockedMapIdx,
        isStoryModeUnlockedForPlayer,
        openModeSelect,
        invalidateAircraftBonusCache,
        invalidatePilotTalentCache,
        refreshRecordLine,
        renderMapSelector,
        renderPilotSelector,
        renderAircraftBayUI,
        renderHangarUI,
        renderReadyRoomUI,
        updateReadyRoomBadges,
        syncPlaytestWallUI,
        syncUnlockHud,
        showBanner,
        launchArea51Mode
      });
      const refreshDevConsoleBtn = devConsole.refreshDevConsoleBtn;
      const openDevModeDialog = devConsole.openDevModeDialog;
      const closeDevModeDialog = devConsole.closeDevModeDialog;
      const activateDevTestMode = devConsole.activateDevTestMode;
      const disableDevTestMode = devConsole.disableDevTestMode;
      const feedKonamiToken = devConsole.feedKonamiToken;
      devConsole.bindDevConsoleEvents();
      refreshDevConsoleBtn();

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

      // Hangar Bay Section Tabs wired via hangarCareerUI.bindHangarTabEvents()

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

      // renderHelmetPicker & renderPilotSelector extracted to ../ui/hangarAndCareerUI.js

      // ============================================================
      // NON-INTERACTIVE 16-BIT PIXEL-ART CINEMATIC INTRO SEQUENCE (extracted to ../ui/cinematicIntro.js)
      // ============================================================
      const splashOverlay = document.getElementById('splashOverlay');
      const storyIntroOverlay = document.getElementById('storyIntroOverlay');
      const pilotSelectOverlay = document.getElementById('pilotSelectOverlay');
      const createPilotBox = document.getElementById('createPilotBox');
      const cinematicIntro = createCinematicIntroController({
        AudioFX,
        renderPilotSelector,
        renderHelmetPicker,
        openModeSelect,
        splashOverlay,
        storyIntroOverlay
      });
      const dismissSplashToStoryIntro = cinematicIntro.dismissSplashToStoryIntro;
      const endStoryIntroToPilotSelect = cinematicIntro.endStoryIntroToPilotSelect;
      cinematicIntro.bindIntroUiEvents();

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
            id, callsign: rawName, helmet: getSelectedCustomHelmet(),
            specialty: sel ? sel.value : 'hotshot'
          });
          profileStore.profiles[id] = defaultPilotRecord();
          if (inp) inp.value = '';
          createPilotBox.classList.add('hidden');
          switchActivePilot(id);
          AudioFX.levelUp();
        });
      }

      // renderAircraftBayUI & renderMapSelector extracted to ../ui/hangarAndCareerUI.js

      window.__CC_DEBUG__ = {
        getState: () => state,
        getProfile: () => profile,
        getAircraft: () => getSelectedAircraftCfg(),
        getBallisticManeuver: (acId) => getBallisticManeuver(acId || getSelectedAircraftCfg().id),
        swapPlane: () => swapPlane(),
        openUpgradeModal: (forcedGrailId = null) => openUpgradeModal(false, forcedGrailId),
        rerollUpgrade: () => triggerUpgradeReroll(),
        selectArcadeMap: (mapId) => {
          const foundIdx = MAPS.findIndex((m) => m.id === mapId);
          if (foundIdx >= 0) {
            selectedMapIdx = foundIdx;
            profile.currentCampaignIdx = foundIdx;
          }
          return getCurrentMap();
        },
        launchArea51: (startPhase = 'boarding') => launchArea51Mode(startPhase),
        getArea51: () => activeArea51Controller,
        getCorridor: () => getActiveCorridor(),
        setCorridorSeed: (seed) => {
          _activeCorridorSeed = Number(seed) || DEFAULT_HORMUZ_SEED;
          _activeCorridorCache = null;
          return getActiveCorridor();
        },
        teleportCorridorZone: (zoneNum = 1) => {
          const cor = getActiveCorridor();
          if (!cor || !state || !state.player) return null;
          const uByZone = { 1: 0.12, 2: 0.39, 3: 0.66, 4: 0.86 };
          const u = uByZone[zoneNum] ?? 0.12;
          const targetY = -u * (-cor.endY);
          const sp = sampleCorridorAt(cor, 0, targetY);
          state.player.x = sp.cx + (sp.islandHalfW > 14 ? sp.islandHalfW + 85 : 0);
          state.player.y = targetY;
          state.player.heading = -Math.PI * 0.5;
          state._hormuzBreakoutUnlocked = zoneNum >= 4;
          state.camX = state.player.x;
          state.camY = state.player.y - (zoneNum >= 4 ? 0 : 125);
          return getCorridorThreatInfo(cor, state.player.x, state.player.y);
        },
        spawnTestFormation: (patternObj = null, planeOverride = null) => spawnEnemyGroup(24, 3, patternObj, planeOverride),
        spawnBearBoss: () => spawnStageBoss(1),
        spawnSokolBoss: () => spawnSurfaceBoss(1),
        spawnVlastitelBoss: () => spawnStageBoss(2),
        spawnZubrBoss: () => spawnSurfaceBoss(2),
        spawnLunBoss: () => spawnStageBoss(3),
        spawnBe2500Boss: () => spawnSurfaceBoss(3),
        spawnVvp6Boss: () => spawnStageBoss(4),
        spawnA57Boss: () => spawnSurfaceBoss(4),
        spawnHormuzBoss: (zoneNum = 1) => spawnStageBoss(zoneNum),
        getPostFxState: () => (pixiVfx ? {
          ready: Boolean(pixiVfx.ready),
          postShaderEnabled: Boolean(pixiVfx.postShaderEnabled),
          hasFilter: Boolean(pixiVfx.postFilter),
          hasBackdrop: Boolean(pixiVfx.backdropSprite && pixiVfx.backdropSprite.visible),
          activeShockwaves: pixiVfx.postFxState ? pixiVfx.postFxState.shockwaves.length : 0,
          machWarp: pixiVfx.postFxState ? Number((pixiVfx.postFxState.machWarp || 0).toFixed(3)) : 0,
          gradeMode: pixiVfx.postFxState ? pixiVfx.postFxState.gradeMode : -1,
          opticsMode: pixiVfx.postFxState ? pixiVfx.postFxState.opticsMode : 0,
          gForce: pixiVfx.postFxState ? Number((pixiVfx.postFxState.gForce || 0).toFixed(3)) : 0,
          altBlend: pixiVfx.postFxState ? Number((pixiVfx.postFxState.altBlend || 0).toFixed(3)) : 0,
          damageFlash: pixiVfx.postFxState ? Number((pixiVfx.postFxState.damageFlash || 0).toFixed(3)) : 0,
          splashFlare: pixiVfx.postFxState ? Number((pixiVfx.postFxState.splashFlare || 0).toFixed(3)) : 0
        } : null),
        setOpticsMode: (mode) => (typeof settingsView !== 'undefined' && settingsView && typeof settingsView.setOpticsMode === 'function' ? settingsView.setOpticsMode(mode) : null),
        triggerShockwave: (opts = {}) => (pixiVfx && typeof pixiVfx.triggerShockwave === 'function' ? pixiVfx.triggerShockwave(opts) : false),
        triggerSplashFlare: (opts = {}) => (pixiVfx && typeof pixiVfx.triggerSplashFlare === 'function' ? pixiVfx.triggerSplashFlare(opts) : 0),
        triggerDamageFlash: (intensity = 0.85) => (pixiVfx && typeof pixiVfx.triggerDamageFlash === 'function' ? pixiVfx.triggerDamageFlash(intensity) : 0),
        getAfterburnerTrailState: () => (hasPixi() && typeof pixiVfx.getAfterburnerTrailState === 'function' ? pixiVfx.getAfterburnerTrailState() : _napalmFallbackTrail),
        queryNapalmTrailHits: (enemies = state && state.enemies, opts = {}) => (hasPixi() && typeof pixiVfx.queryNapalmTrailHits === 'function' ? pixiVfx.queryNapalmTrailHits(enemies, opts) : collectTrailSegmentHits(_napalmFallbackTrail, enemies, opts)),
        getSessionUnlocks: () => ({ ...sessionUnlocks }),
        applyDamageToBearAt: (bear, dmg, hx, hy, hr, hk, tur) => applyDamageToBearAt(bear, dmg, hx, hy, hr, hk, tur),
        applyDamageToSokolAt: (sokol, dmg, hx, hy, hr, hk, tur) => applyDamageToSokolAt(sokol, dmg, hx, hy, hr, hk, tur),
        applyDamageToVlastitelAt: (v, dmg, hx, hy, hr, hk, sub) => applyDamageToVlastitelAt(v, dmg, hx, hy, hr, hk, sub),
        getCameraZoom: () => ({ camZoom, baseCamZoom, altCam: { ...altCam }, W, H, viewW, viewH }),
        getEngageCueState: () => engageCue,
        getWeakspotGlint: () => weakspotGlint,
        getFlirRadarState: () => (worldRenderer && typeof worldRenderer.getFlirRadarState === 'function' ? worldRenderer.getFlirRadarState() : null),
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
