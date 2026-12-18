# Pit Boss War Table: Fast-Track Image-to-3D Tripo Production Guide

Drop finished `.glb` files into `public/assets/models/pitboss/` and push to `main`. We will auto-load every GLB, normalize nose heading and scale, and attach live 3D afterburners, contrails, wakes, deck fires, and smoke plumes in `pitBossWarTable3d.js`.

## Exact 2-Step Pipeline (Matched to Your Tripo Dropdown)

| Asset Type | Step 1: Tripo `Image` Tab Engine | Step 2: Tripo `Model` Tab (Image-to-3D) | Poly Target |
| :--- | :--- | :--- | :--- |
| **All Cold War Jets** (`f14`, `f18`, `su27`, `sr71`, etc.) | **Nano Banana Pro** (~40s, ultra-consistent Tamiya paint + exact swept-wing anatomy; use **GPT Image 2.5** if any silhouette needs extra precision) | **Image-to-3D -> Smart Mesh (P2.0)**, Texture ON, Rigging OFF | `8k - 12k` tris |
| **X-29A Forward-Swept Super-Fighter** (`x29_drifter`) | **Midjourney v8.2** (already nailed, feed your winning white/navy shot straight in!) | **Image-to-3D -> Smart Mesh (P2.0)**, Texture ON, Rigging OFF | `10k - 12k` tris |
| **Escorts & Oil Rig** (`cg52`, `ffg46`, `udaloy`, `oil_rig`) | **Nano Banana Pro** or **GPT Image 2.5** | **Image-to-3D -> Smart Mesh (P2.0)**, Texture ON, Rigging OFF | `10k - 14k` tris |
| **Hero Capital Ships** (`cvn65`, `kirov`, `minsk`) | **GPT Image 2.5** (best accuracy for flight deck numbers `65`/`099` and exact bridge shapes) or **Nano Banana Pro** | **Image-to-3D -> H3.5 / HD Model** (or Smart Mesh at `18k`), Texture ON, Rigging OFF | `15k - 20k` tris |
| **Carved Fjord Islands** (`prop_fjord_island_*`) | **Midjourney v8.2** (crushes rugged basalt cliffs!) or **Nano Banana Pro** | **Image-to-3D -> Smart Mesh (P2.0)**, Texture ON, Rigging OFF | `8k - 12k` tris |

> **Golden Rules:**
> 1. **Skip Tripo's extra PBR re-bake** if it washes out the crisp painted panel lines. Base baked texture from the image looks way sharper on the War Table!
> 2. **Verify in 2D before clicking Generate 3D:** check that jets have a **clean smooth flying belly** (zero wheels), wings point **backward toward the exhausts** (except X-29), and ships have a **flat cut bottom** (zero ocean plane).
> 3. **Orientation does not matter** (we normalize nose/bow alignment automatically in code!).

---

## PRIORITY BATCH 1: Core Campaign Squadron (9 Jets)
*These cover 95% of all GIUK Gap, Red Squall, North Cape, and Skirmish sorties.*

### 1. `f14_tomcat.glb` (F-14A Tomcat)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 US Navy F-14A Tomcat fighter jet flying level mid-air, wings swept backward toward the twin rear jet exhausts at a sleek 45-degree combat sweep, wide flat twin-engine fuselage, twin canted vertical tail fins with yellow tips, gleaming amber-gold tinted cockpit canopy, weathered light gull-gray naval paint with crisp dark Tamiya panel-line oil wash and dark navy dorsal spine stripe, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 2. `f18_hornet.glb` (F/A-18C Hornet)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 US Navy F/A-18C Hornet strike fighter jet flying level mid-air, straight trapezoidal mid-mounted wings with long curved leading-edge extensions along the cockpit, twin outward-tilted vertical tail fins with subtle amber squadron stripe, twin close-set rear exhaust nozzles, gleaming amber-gold tinted bubble canopy, weathered low-vis tactical ghost-gray naval paint with crisp dark Tamiya panel-line wash, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 3. `e2c_hawkeye.glb` (E-2C Hawkeye AWACS)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 US Navy E-2C Hawkeye radar aircraft flying level mid-air, straight high-mounted rectangular wings, twin wing-mounted turboprop engine nacelles with clean blurred dark gray propeller disks, large flat circular white-and-gray saucer radar rotodome mounted cleanly on a central pylon above the fuselage, signature four vertical tail fins on an upward-angled tailplane, weathered light gull-gray naval paint with crisp Tamiya panel-line wash and gold nose band, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 4. `a6_intruder.glb` (A-6E Intruder / EA-6B Prowler)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 US Navy A-6E Intruder attack jet flying level mid-air, distinctive rounded bulbous tadpole nose with dark charcoal anti-glare panel, wide side-by-side amber-gold tinted cockpit canopy, mid-mounted wings swept gently backward toward the tail, single tall swept vertical tail fin with bronze squadron stripe, weathered gull-gray naval paint with crisp dark Tamiya panel-line oil wash, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`8k - 10k` tris)

### 5. `x29_drifter.glb` (X-29A Drifter Super-Fighter)
- **Step 1 (`Midjourney v8.2`, ALREADY NAILED!):**
> Feed the exact weathered forward-swept white/navy/gold-canopy jet image you just rolled straight into Tripo!
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 6. `su27_flanker.glb` (Su-27 Flanker / MiG-29 Fulcrum)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 Soviet Navy Su-27 Flanker heavy fighter jet flying level mid-air, sleek drooping white-tipped nose, raised dark tinted bubble canopy, blended wing-body fuselage with large wings swept backward toward the twin widely spaced rear burnt-titanium jet exhausts, twin tall vertical tail fins, weathered arctic ice-blue and slate-gray splinter camouflage paint with crisp dark Tamiya panel-line wash and bold red Soviet stars on wings and tail fins, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 7. `su24_fencer.glb` (Su-24M Fencer)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 Soviet Su-24M Fencer supersonic strike bomber flying level mid-air, boxy twin-intake fuselage with white nose radome and wide side-by-side dark tinted cockpit canopy, high-mounted wings swept sharply backward toward the tail, single tall swept vertical tail fin, weathered dark arctic slate-gray upper paint with crisp Tamiya panel-line grime and bold crimson Soviet stars, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`8k - 10k` tris)

### 8. `tu95_bear.glb` (Tu-95 Bear-D Recon Bomber)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 Soviet Navy Tu-95 Bear-D long-range strategic turboprop bomber flying level mid-air, long slender metallic fuselage with rounded nose, massive mid-mounted wings swept sharply backward toward the tail, four heavy wing-mounted turboprop engine nacelles with solid metallic nose spinners and clean dark propeller disks, single tall swept vertical tail fin, weathered brushed silver-aluminum skin with crisp dark Tamiya panel-line wash, exhaust soot streaks, and bold red Soviet stars, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 9. `tu22m_backfire.glb` (Tu-22M3 Backfire Bomber)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 Soviet Navy Tu-22M3 Backfire supersonic missile bomber flying level mid-air, long sharp needle nose, wide boxy wedge-shaped cheek air intakes flanking the fuselage, low-mounted wings swept sharply backward toward huge twin rear jet exhaust nozzles, single tall swept vertical tail fin, weathered dark steel blue-gray upper paint and pale gray belly with crisp Tamiya panel-line wash and bold crimson Soviet stars, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

---

## PRIORITY BATCH 2: High-Tier & Chase Aircraft (3 Jets)

### 10. `sr71_blackbird.glb` (SR-71A Blackbird)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a Cold War SR-71A Blackbird reconnaissance jet flying level mid-air, ultra-long razor-sleek chined fuselage blending smoothly into a rear delta wing, two huge cylindrical mid-wing J58 engine nacelles with pointed conical inlet spikes, two inward-tilted vertical tail fins mounted directly on top of the engine nacelles, matte stealth titanium-black iron-ball paint with subtle gunmetal heat-weathered panel seams and tiny dark red warning stencils, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 11. `f22_raptor.glb` (F-22A Raptor)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of an F-22A Raptor stealth fighter jet flying level mid-air, sharp faceted diamond delta wings, angular stealth fuselage and intakes, widely outward-canted twin vertical tail fins, twin rectangular rear thrust-vectoring exhaust nozzles, gleaming gold-amber frameless glass canopy, metallic dark silver-slate Have Glass stealth paint with crisp lighter cool-gray geometric panel edge borders and subtle Tamiya panel wash, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 12. `ac130_spectre.glb` (AC-130H Spectre Gunship)
- **Step 1 (`Nano Banana Pro`):**
> Front three-quarter elevated aerial view of a 1986 AC-130H Spectre four-engine turboprop gunship flying level mid-air, chunky cylindrical transport fuselage with dark matte black-ops gunship gray paint, straight high-mounted wings carrying four turboprop engine nacelles with clean dark propeller disks, tall single swept vertical tail fin, subtle portside side-firing cannon ports, weathered Tamiya panel-line wash, completely smooth closed underside in flight, full aircraft centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

---

## PRIORITY BATCH 3: Sinkable USN & Soviet Surface Warships (6 Ships)
*Every ship prompt creates a **clean flat-bottom waterline upper hull** isolated on pure white so it rides right on top of our animated 3D ocean waves!*

### 13. `ship_cvn65_enterprise.glb` (USS Enterprise CVN-65)
- **Step 1 (`GPT Image 2.5` or `Nano Banana Pro`):**
> Front three-quarter elevated isometric view of the 1986 US Navy USS Enterprise CVN-65 nuclear aircraft carrier upper hull sliced completely flat along the bottom waterline, huge flat dark weathered asphalt angled flight deck with crisp painted white runway lines, yellow catapult stripes, and bold white number 65 near the bow, iconic boxy cube-shaped starboard bridge island superstructure with dark flat radar panels and sturdy mast, weathered haze-gray steel hull sides with subtle salt grime and crisp Tamiya oil wash, completely flat empty deck ready for game tokens, full ship centered from bow to stern with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> H3.5 / HD Model` (or `Smart Mesh P2.0` at `16k - 20k` tris)

### 14. `ship_cg52_ticonderoga.glb` (USS Bunker Hill CG-52 Aegis Cruiser)
- **Step 1 (`Nano Banana Pro` or `GPT Image 2.5`):**
> Front three-quarter elevated isometric view of a 1986 US Navy Ticonderoga-class Aegis guided missile cruiser CG-52 upper hull sliced completely flat along the bottom waterline, sleek matte haze-gray steel warship hull with weathered Tamiya rust streaks, tall blocky two-tier central deckhouse superstructure featuring dark flat slanted octagonal SPY-1 phased-array radar faces, forward bow gun turret, dark charcoal non-skid decks, sturdy pyramid masts, flat stern helipad, full ship centered from bow to stern with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`12k - 14k` tris)

### 15. `ship_ffg46_perry.glb` (USS Rentz FFG-46 Frigate)
- **Step 1 (`Nano Banana Pro` or `GPT Image 2.5`):**
> Front three-quarter elevated isometric view of a 1986 US Navy Oliver Hazard Perry-class guided missile frigate FFG-46 upper hull sliced completely flat along the bottom waterline, compact sleek haze-gray steel hull with subtle Tamiya panel weathering, single bow missile launcher, blocky midships superstructure with dome radar housing and sturdy mast, single midships funnel, boxy rear helicopter hangar opening onto a dark gray stern flight deck with white landing circle, full ship centered from bow to stern with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 12k` tris)

### 16. `ship_cgn_kirov.glb` (Soviet Kirov-Class Nuclear Battlecruiser)
- **Step 1 (`GPT Image 2.5` or `Nano Banana Pro`):**
> Front three-quarter elevated isometric view of a 1986 Soviet Navy Kirov-class nuclear battlecruiser upper hull sliced completely flat along the bottom waterline, very long aggressive cold arctic slate-gray steel warship hull with white hull number 099 on the bow, iconic deep brick-red oxide painted steel main decks, terraced forward missile deck, towering pyramidal Soviet bridge superstructure studded with chunky gunmetal radar domes and heavy armored masts, stern helipad, weathered Tamiya oil-wash finish, full ship centered from bow to stern with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> H3.5 / HD Model` (or `Smart Mesh P2.0` at `16k - 20k` tris)

### 17. `ship_cvhg_minsk.glb` (Soviet Kiev-Class Carrier Minsk)
- **Step 1 (`GPT Image 2.5` or `Nano Banana Pro`):**
> Front three-quarter elevated isometric view of a 1986 Soviet Navy Kiev-class aviation cruiser carrier Minsk upper hull sliced completely flat along the bottom waterline, distinctive hybrid warship layout with dark brick-red foredeck packed with heavy angled twin-tube anti-ship missile canisters, angled dark olive-slate flight deck along port side and stern with painted yellow markings, massive imposing starboard island superstructure packed with chunky Soviet radar domes and angled smokestack, dark Baltic slate-gray steel hull with weathered Tamiya panel wash, full ship centered from bow to stern with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> H3.5 / HD Model` (or `Smart Mesh P2.0` at `16k - 20k` tris)

### 18. `ship_ddg_udaloy.glb` (Soviet Udaloy-Class Destroyer)
- **Step 1 (`Nano Banana Pro` or `GPT Image 2.5`):**
> Front three-quarter elevated isometric view of a 1986 Soviet Navy Udaloy-class anti-submarine destroyer upper hull sliced completely flat along the bottom waterline, sharp cold arctic gray steel hull with deep brick-red oxide painted steel decks, twin stepped forward bow gun turrets, distinctive chunky twin four-tube rectangular missile launcher boxes flanking the tall angular bridge, two pairs of side-by-side angled soot-stained funnels, rear helicopter hangar and stern helipad, weathered Tamiya panel wash, full ship centered from bow to stern with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 14k` tris)

---

## BONUS BATCH 4: Carved Fjord Islands & Hormuz Oil Rig (3 Props)

### 19. `prop_fjord_island_lighthouse.glb`
- **Step 1 (`Midjourney v8.2` or `Nano Banana Pro`):**
> Front three-quarter elevated isometric view of a rugged Game of Thrones Dragonstone carved dark volcanic basalt sea island rock formation sliced completely flat along the bottom edge, wide multi-tier terraced charcoal slate cliffs with frosted white snow dusting along upper ridges, tiny weathered white-and-brass coastal lighthouse perched on the upper rock plateau with a short stone jetty pier at the base, dark gritty painted tabletop wargame diorama finish, full island centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`8k - 12k` tris)

### 20. `prop_fjord_island_radar.glb`
- **Step 1 (`Midjourney v8.2` or `Nano Banana Pro`):**
> Front three-quarter elevated isometric view of a 1986 Cold War GIUK Gap rugged dark volcanic basalt arctic sea island military outpost sliced completely flat along the bottom edge, wide craggy terraced slate cliffs with frosted snow shelves, weathered gray poured-concrete octagonal coastal bunker topped with a crisp matte off-white spherical geodesic radar dome and dark concrete helipad with yellow H ring, gritty painted wargame diorama finish, full island centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`8k - 12k` tris)

### 21. `prop_hormuz_oil_rig.glb`
- **Step 1 (`Nano Banana Pro` or `GPT Image 2.5`):**
> Front three-quarter elevated isometric view of a 1986 Strait of Hormuz offshore steel oil drilling platform sliced completely flat along the bottom of its four thick cross-braced sea-rusted steel support legs, weathered industrial hazard-yellow and corroded gunmetal multi-deck steel superstructure with storage tanks, solid boxy central lattice drilling derrick tower, cantilevered square helipad deck with painted yellow H ring, gritty weathered Tamiya wargame diorama finish, full rig centered with generous margin on a pure solid white background, soft even studio lighting
- **Step 2:** `Image-to-3D -> Smart Mesh (P2.0)` (`10k - 14k` tris)
