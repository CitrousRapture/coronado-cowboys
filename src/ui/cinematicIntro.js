// Coronado Cowboys: Non-Interactive 16-Bit Pixel-Art Cinematic Intro Controller
// Plug your custom intro music file into INTRO_MEDIA_SLOTS.introMusicUrl!

export const INTRO_MEDIA_SLOTS = {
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

export function createCinematicIntroController(deps = {}) {
  const {
    AudioFX,
    renderPilotSelector,
    renderHelmetPicker,
    openModeSelect,
    onFinish,
    doc = typeof document !== "undefined" ? document : null,
    win = typeof window !== "undefined" ? window : null,
    splashOverlay: splashOverlayOverride = null,
    storyIntroOverlay: storyIntroOverlayOverride = null
  } = deps;

  const getEl = (id) => (doc && typeof doc.getElementById === "function" ? doc.getElementById(id) : null);
  const getSplashOverlay = () => splashOverlayOverride || getEl("splashOverlay");
  const getStoryIntroOverlay = () => storyIntroOverlayOverride || getEl("storyIntroOverlay");

  let introTimers = [];
  let eventsBound = false;

  function clearIntroTimers() {
    while (introTimers.length) clearTimeout(introTimers.pop());
  }

  function finishStoryIntro() {
    clearIntroTimers();
    const storyIntroOverlay = getStoryIntroOverlay();
    if (storyIntroOverlay) {
      storyIntroOverlay.classList.add("hidden");
      storyIntroOverlay.classList.remove("flex");
    }
    if (typeof renderPilotSelector === "function") renderPilotSelector();
    if (typeof renderHelmetPicker === "function") renderHelmetPicker();
    if (typeof openModeSelect === "function") openModeSelect();
    if (typeof onFinish === "function") onFinish();
  }

  function playIntroScene(idx) {
    const storyIntroOverlay = getStoryIntroOverlay();
    if (!storyIntroOverlay || storyIntroOverlay.classList.contains("hidden")) return;
    const sc = INTRO_MEDIA_SLOTS.scenes[idx];
    if (!sc) {
      finishStoryIntro();
      return;
    }

    const imgEl = getEl("storySceneImg");
    const ambientEl = getEl("storySceneAmbient");
    const capWrap = getEl("storyCaptionWrap");
    const stampEl = getEl("storySceneStamp");
    const subEl = getEl("storySceneSub");

    if (imgEl) {
      imgEl.classList.remove("opacity-100", "intro-anim-rise", "intro-anim-pan", "intro-anim-push");
      imgEl.classList.add("opacity-0");
    }
    if (capWrap) {
      capWrap.classList.remove("opacity-100");
      capWrap.classList.add("opacity-0");
    }

    // Swap scene cleanly on black beat, then fade in with slow cinematic motion
    introTimers.push(setTimeout(() => {
      const ov = getStoryIntroOverlay();
      if (!ov || ov.classList.contains("hidden")) return;
      if (stampEl) stampEl.textContent = sc.stamp;
      if (subEl) subEl.textContent = sc.sub;
      if (ambientEl) ambientEl.src = sc.img;
      if (imgEl) {
        imgEl.src = sc.img;
        void imgEl.offsetWidth; // restart keyframe animation cleanly
        imgEl.classList.add(sc.animClass, "opacity-100");
        imgEl.classList.remove("opacity-0");
      }
      if (capWrap) {
        introTimers.push(setTimeout(() => {
          capWrap.classList.remove("opacity-0");
          capWrap.classList.add("opacity-100");
        }, 450));
      }
    }, idx === 0 ? 120 : 650));

    // Fade out near end of beat, then advance automatically
    introTimers.push(setTimeout(() => {
      if (imgEl) {
        imgEl.classList.remove("opacity-100");
        imgEl.classList.add("opacity-0");
      }
      if (capWrap) {
        capWrap.classList.remove("opacity-100");
        capWrap.classList.add("opacity-0");
      }
    }, sc.durationMs - 700));

    introTimers.push(setTimeout(() => {
      playIntroScene(idx + 1);
    }, sc.durationMs));
  }

  function startStoryIntro() {
    const splashOverlay = getSplashOverlay();
    const storyIntroOverlay = getStoryIntroOverlay();
    if (!splashOverlay || splashOverlay.classList.contains("hidden")) return;
    if (AudioFX && typeof AudioFX.unlock === "function") AudioFX.unlock();
    if (INTRO_MEDIA_SLOTS.introMusicUrl) {
      const bgmEl = getEl("bgmAudio");
      if (bgmEl) {
        bgmEl.src = INTRO_MEDIA_SLOTS.introMusicUrl;
        bgmEl.play().catch(() => {});
      }
    } else if (AudioFX && typeof AudioFX.playTrack === "function") {
      AudioFX.playTrack("menu", false);
    }
    splashOverlay.classList.add("hidden");
    if (storyIntroOverlay) {
      storyIntroOverlay.classList.remove("hidden");
      storyIntroOverlay.classList.add("flex");
      playIntroScene(0);
    } else {
      finishStoryIntro();
    }
  }

  function bindIntroUiEvents() {
    if (eventsBound) return;
    eventsBound = true;

    const splashPlayBtn = getEl("splashPlayBtn");
    if (splashPlayBtn) {
      splashPlayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        startStoryIntro();
      });
    }

    const skipIntroBtn = getEl("skipIntroBtn");
    if (skipIntroBtn) {
      skipIntroBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        finishStoryIntro();
      });
    }

    if (win && typeof win.addEventListener === "function") {
      win.addEventListener("keydown", (e) => {
        const settingsOv = getEl("settingsOverlay");
        const resetOv = getEl("resetConfirmOverlay");
        if (
          (settingsOv && !settingsOv.classList.contains("hidden")) ||
          (resetOv && !resetOv.classList.contains("hidden"))
        ) {
          return;
        }
        const splashOverlay = getSplashOverlay();
        const storyIntroOverlay = getStoryIntroOverlay();
        if (splashOverlay && !splashOverlay.classList.contains("hidden")) {
          if (!e.repeat && (e.code === "Enter" || e.code === "Space")) {
            e.preventDefault();
            startStoryIntro();
          }
        } else if (
          storyIntroOverlay &&
          !storyIntroOverlay.classList.contains("hidden") &&
          (e.code === "Escape" || e.code === "Space" || e.code === "Enter")
        ) {
          e.preventDefault();
          finishStoryIntro();
        }
      });
    }
  }

  return {
    startStoryIntro,
    finishStoryIntro,
    playIntroScene,
    clearIntroTimers,
    bindIntroUiEvents,
    // Compatibility aliases matching original gameEngine.js names
    dismissSplashToStoryIntro: startStoryIntro,
    endStoryIntroToPilotSelect: finishStoryIntro
  };
}
