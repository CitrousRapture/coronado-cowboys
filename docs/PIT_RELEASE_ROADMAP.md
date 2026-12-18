# Coronado Cowboys: The Pit & Pit Boss Release Roadmap

Locked design specification from our `/grill-me` interview and live gameplay review. Every milestone runs at `$0` cost using Three.js WebGL2, procedural WebAudio, built-in `generate_image` textures, and user-exported Tripo `.glb` miniatures dropped into `public/assets/models/pitboss/`.

## Current Status (Handoff Snapshot)
- **Milestone 1 (War Table 2.0, Diecast Miniatures, Sinkable Fleet, Flag Plot War Room, WEGO Broadcast Bar & CIC Audio):** COMPLETE & LIVE on `main` / `gh-pages`.
- **Locked Flight Simultaneous Replay & Turn Persistence:** COMPLETE & LIVE (`bd22298` on `main`, `2416550` on `gh-pages`, 492/492 tests passing).
- **Next Active Task (In Progress):** User is generating Tripo `.glb` miniatures (`public/assets/models/pitboss/`) using the proven `Nano Banana Pro / GPT Image 2.5 -> Image-to-3D Smart Mesh (P2.0)` pipeline documented in `docs/PITBOSS_TRIPO_PROMPTS.md` (first F-14 Tomcats already exported, including a VF-84 Jolly Rogers livery at 12.8k tris).
  - **Local Agent First Task when GLBs arrive:**
    1. If the VF-84 Jolly Rogers `f14_tomcat.glb` has asymmetric wings and garbled side-intake lettering, mirror the cleaner swept wing half across the centerline and cleanly repaint the intake patch on its embedded baseColor texture before wiring.
    2. Wire automatic GLB loading (`GLTFLoader`) into `src/pitboss/pitBossWarTable3d.js` with fallback to existing procedural diecast miniatures, automatic bounding-box scale normalization, nose/bow heading calibration, afterburner/contrail tail sockets, and warship deck-fire / smoke sockets.

---

## Core Design Pillars (Locked)

1. **Zero Forced Play Between Modes:** Standalone **Pit Arena** (real-time dogfights) and standalone **Pit Boss** (turn-based WEGO 3D War Table skirmishes and async matches) remain completely independent and playable on their own, sharing one Collector Card Binder and Dust economy.
2. **Hybrid Campaign with Live Cockpit Drop-In:** The combined Campaign unfolds on the 3D Carved Admiralty War Table. Whenever Aces clash (or on Ace Intercept flashpoints), the player chooses either **`RESOLVE ON WAR TABLE (2D6)`** or **`DROP INTO COCKPIT (LIVE PIT ARENA 1v1)`**, feeding the real-time dogfight outcome directly back onto the War Table.
3. **Real Binder Deployment + Optional Ironman Stakes:** Players deploy their actual Collector Binder cards into Campaign and Skirmish flights (with loaners filling open slots). Every card permanently tracks **Sorties, Splash Kills, and Combat Medals/Ribbons**. Standard mode repairs shot-down planes cleanly; an optional **HIGH-STAKES IRONMAN CAMPAIGN** toggle permanently retires shot-down cards (stamped KIA/MIA with a brass memorial log) in exchange for huge Mythic Chase and Card Dust bonuses.
4. **Release vs. Long-Term Architecture:** Release ships a tight, replayable **5-Mission 1986 Global Flashpoint Campaign** on an interactive Brass War Map, built on a node-and-sector graph schema so a **Dynamic Multi-Sector North Atlantic Theater War** (front-line pushback on wins/losses) plugs in later with zero refactoring.

---

## Milestone 1: War Table 2.0, 3D Diecast Miniatures & Cinema Dip Polish (DONE & LIVE)
- Sculpted 3D diecast aircraft miniatures (`resolveDiecastAircraftArchetype`), ready for drop-in Tripo `.glb` overrides.
- Wide carved multi-ridge fjord islands with lighthouses & radar domes; targetable, burning, sinkable surface warships (CVN-65, CG-52, FFG-46, Kirov, Udaloy, Minsk).
- Full 3D Flag Plot War Room around the mahogany table (overhanging green-glass brass map lamps with volumetric light cones, illuminated CIC bulkhead boards, brass plotting dividers & compass rose).
- Silky spring-damped Cinema Dip camera, simultaneous Locked Flight movement & formation centroid framing, bold brass Pilot-Portrait WEGO Broadcast Bar with 2D6 dice callout, and procedural Naval CIC WebAudio (`src/audio/pitBossCicAudio.js`).

---

## Milestone 2: 5-Mission Brass War Map Campaign, Binder Squadrons & Live Cockpit Drop-In (NEXT)

- **5-Mission 1986 Campaign on an Interactive Brass War Map (`src/pitboss/pitBossCampaign.js`, `pitBossController.js`):**
  - Expand the 3 North Atlantic ops into 5 handcrafted theaters on a clickable Brass Nautical Campaign Map (built on an expandable sector-graph schema ready for future Dynamic Theater War):
    1. **OP-01 GIUK Gap Sentinel** (North Atlantic CAP Intercept)
    2. **OP-02 Operation Red Squall** (Norwegian Sea Storm Ambush)
    3. **OP-03 North Cape Showdown** (Carrier Battle Group Clash)
    4. **OP-04 Strait of Hormuz Rig Raid** (Oil Platform Strike & Tanker Escort)
    5. **OP-05 Kola Fleet Finale** (Joint Strike on Soviet Northern Fleet Bastion)
- **Deploy Real Binder Cards + Optional Ironman Toggle (`src/pit/cardVault.js`, `pitBossController.js`):**
  - Pre-mission Flight Roster lets you slot your actual Collector Binder cards into Campaign and Skirmish flights (auto-filling empty slots with USN loaners) and tracks persistent **Sorties, Splash Kills, and Commendation Ribbons** on every card.
  - Add an opt-in **HIGH-STAKES IRONMAN CAMPAIGN** toggle: shot-down cards get permanently retired with a brass KIA/MIA memorial entry in exchange for 3x Card Dust and boosted Mythic/Ace Trophy Card drops.
- **Live Cockpit Drop-In (`pitBossController.js` <-> `pitArenaEngine.js`):**
  - When Ace units enter close-quarters engagement (or trigger a mission Ace Flashpoint), pause cleanly on a brass **INTERCEPT DECISION** modal: **`RESOLVE ON WAR TABLE (2D6)`** vs. **`DROP INTO COCKPIT (LIVE PIT ARENA 1v1)`**.
  - Playing the 1v1 Pit Arena duel translates your real-time damage, splash kill, or survival outcome directly back into the live War Table turn state when you return!
- **Tabletop Ergonomics, Pilot Radio Comms & After-Action Debrief:**
  - Add painted-pilot radio comms banners during turns, hover weapon-range & threat-ring overlays, Undo / Clear Orders buttons, and a celebratory brass **After-Action Debrief** awarding Card Dust, Campaign Ribbons, Foil Booster Crates, and Trophy Cards directly into your Binder.

---

## Milestone 3: The Pit Ready Room, Foil Pack Ceremony & Pit Arena Showcase Polish

- **Named Squadron Loadout Presets (`src/pit/cardVault.js`, `src/pit/pitHubView.js`):**
  - Build, name, and save up to 3 Squadron Loadouts right inside the Archival Leather Binder (showing total Battle Value, live Hex-Edge formation links, and 1-click launch into Pit Boss Campaign, Pit Boss Skirmish, or Pit Arena).
- **Tactile 1986 Foil Booster Pack Ceremony & Dust Forge Polish (`src/pit/mintCeremony.js`, `src/pit/pitHubView.js`):**
  - Opening Campaign Crates or Dust Packs presents a gleaming painted 1986 Naval Aviation Foil Booster Pack that slices open with metallic particles and deals 3D flipping cards onto the leather table.
  - Upgrade the Dust Forge with an illuminated brass/blueprint drafting table feel and clearer tier-odds telemetry.
- **Pit Arena Versus Face-Off & Safe Ladder vs. Pink Slip Polish (`src/pit/pitArenaEngine.js`, `src/pit/pitHubView.js`):**
  - Add a dramatic **Versus Pilot Card Face-Off** intro screen colliding both pilots' painted portraits and foil cards before launch.
  - Surface a clear, prominent **SAFE LADDER / TRAINING** vs. **HIGH-STAKES PINK SLIP** toggle right on the Pit Arena launch deck, plus crisp machined brass/steel combat HUD polish matching the War Table aesthetic.
