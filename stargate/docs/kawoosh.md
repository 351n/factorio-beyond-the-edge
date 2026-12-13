# Kawoosh: Stargate activation

**Reference version: candidate 45 (`45-wide-glow`), 13 December 2026.** This is the selected look and timing for the [Stargate HTML emulator](../../tools/html-emulator/README.md#stargate-activation). It is a draft for the mod. Factorio still plays its original opening.

## Resume here

From the repository root, run `python3 -m http.server 8791 --bind 127.0.0.1`. Open [the activation demo](http://127.0.0.1:8791/tools/html-emulator/stargate/?activate). **Activate** plays the whole sequence once and leaves the gate active. Press it again to replay. Use **One track** to check transparency and **Night** to check the light. The **Speed** slider slows playback. The opening needs no separate switch, loop checkbox, or recoil control.

The portable reference is [kawoosh.webp](../../tools/html-emulator/stargate/kawoosh.webp) with [kawoosh.json](../../tools/html-emulator/stargate/kawoosh.json). The WebP contains only the moving overlay. The emulator supplies the gate and the four active veil layers. The image alone therefore has holes at the start and disappears at the end. No local render, video, or reference footage is needed to view the result.

Use the `vortex` preset in [lib/kawoosh.js](../../tools/sprites/lib/kawoosh.js) and the [sprite model](../../tools/sprites/models/stargate-kawoosh.js) to reproduce the reference. The model supplies the camera, layer order, and timing of the veil. The `series` preset is a sandbox comparison. The numbered files under `tools/sprites/out/` are local experiments, not dependencies.

[Timeline](#timeline-in-the-preview-model) · [Dome and recoil](#why-the-dome-changes-shape) · [Layer order](#how-the-five-layers-fit-together) · [Experiment history](#experiment-history) · [Reproduce and compare](#reproduce-and-compare) · [Factorio integration](#open-items-for-factorio-integration)

### What to preserve

| Decision | Reason |
| --- | --- |
| One 3.2 s activation, with the centre already brightening as the ring converges | Playing a 2 s opening first made the gate appear ready before the burst began. The light now grows into the burst at 0.4 s. |
| The active veil itself supplies the water behind the moving white band | A separate blue wash looked grey-green. Using the same cover and additive light preserves the colour and the view of the track. |
| A wide white focusing band, but no white border on the extended column | These are different effects. The moving band focuses attention on the centre. A fixed bright rim made the base look solid. |
| A full circular attachment with 60% mist opacity | The gaps were partly geometry and partly shading. Pinning the mesh fixes the holes. A local opacity target keeps the sides readable without hiding the structure under the entire column. |
| Moving crests, a pale core, and denser, shaded mist | The fixed outline and static specks looked frozen during the hold. Dense white steam hid the motion. Keep visible depth and moving light between the billows. |
| A restrained return with one inward dip and one smaller rebound | Outward spray left a smoke ring. The centre should carry its momentum through the gate plane while the rim stays put. |
| A luminous, partially transparent handover | A baked blue disc hid the track. A dark rebound and two sets of ripples also made the switch to the active veil visible. |

## Goal

The event horizon pushes out of the ring as a misty column of water. It holds for a moment, pulls back into the ring, and settles into the shimmering veil. The film supplied the shape and rhythm. The gate's own ripples, lighting, and transparency make the effect readable from Factorio's camera. The burst and the pool should look like one continuous surface.

## Reference material (local only, not in git)

- **Source video:** "Kawoosh to Season 2" (YouTube `_7qxYtTZZA8`), 2:35, 1920×1080, 24 fps.
- **Local copy:** `~/Movies/kawoosh-reference/kawoosh.mp4`. It was recorded in the browser through the dev Chrome on port 9333, because yt-dlp failed with HTTP 403 without a PO token provider (`bgutil-ytdlp-pot-provider`).
- **Contact sheets** (one tile every 2 frames): `~/Movies/kawoosh-reference/sheets/` (`movie-open.png`, `movie-collapse.png`, `front.png`, `side.png`, `vertical.png`).
- **Full frames:** `~/Movies/kawoosh-reference/frames/` contains `open.jpg`, `close.jpg`, and `f-<seconds>.jpg` at 4.9, 5.1, 5.3, 5.6, 12.2, 12.5, 12.8, and 13.1 s. Extract more with:
  ```sh
  ffmpeg -ss 5.3 -i kawoosh.mp4 -frames:v 1 -vf "crop=1440:620:240:230,scale=720:-2" f.jpg
  ```
  Contact sheets are too small to judge texture. Always look at full frames.
- **Reference stills for the sandbox overlay:** `tools/sprites/out/kawoosh-ref/*.jpg` (git-ignored).
- **Key timestamps:**
  - 0:05–0:06: film burst
  - 0:11–0:13: film pull-back
  - 0:31–0:33: series, front view
  - 0:42–0:44: series, gate lying flat
  - 0:53–0:55: series, side view

## Observations from the footage

- **Forming:** about 0.3–0.5 s. A bright ring moves from the rim to the centre. A dark funnel shows in the middle of the pool (4.9 s). Then a white flash fills the gate for 1–2 frames.
- **Burst:** about 0.4–0.7 s, easing out.
  - **Shape:** a column with a flat, rounded front, a slightly wider head with a rolled rim, and a bumpy top edge. The series version is a rounded cylinder.
  - **Texture:** see-through, misty, and grey-blue, full of fine bright droplet specks. Layers inside it show through. It is neither solid foam nor billowing cloud.
- **Hold:** about 0.3–0.6 s. The surface keeps churning.
- **Pull-back:** about 0.8–1.2 s, with a different shape from the burst. The front loses its smooth outline and frays into ragged spray that flies apart. What is left collapses into a sparkling, speckled dome on the ring, which calms into the pool.
- **Overall:** about 2.5–3 s from the first ripple to the flat surface.
- **Practical effect in the film:** an air cannon fired into water.

## Decisions

- **The burst is the veil:** the event horizon itself stretches out, and it settles back into the active veil.
- **No rotation** (`spin` 0). A fixed, slight spiral remains (`twist` 0.15).
- **Shape:** a thick vortex as wide as the opening at its base. It has a slightly wider head (`headR` 0.95) and a flat, rounded front (`capFlat` 3), after the film. The user's earlier values were `headR` 0.82 and `capFlat` 2.1.
- **Length:** 2.70 gate radii, about 12.6 tiles from the ring. It was first 3.38 and was shortened by 20 percent.
- **Look:** a pale icy, see-through mist core under soft white steam. No deep saturated blue, no ice, no solid surface.
- **Drawing:** the moving burst uses normal alpha blending. It can hide some of the scenery while letting the rest show through. The flat veil uses two covers with normal blending and two additive lights. Its brightness depends on the layers behind it. The sandbox approximates the flat pool. Judge the final colour in the emulator.
- **Motion:** every part keeps moving, like the veil. A pattern that looks fine paused looks wrong in motion if its structure stands still.

## Sequence

1. **Opening:** a white crest runs inward from the rim. The active veil fills the area behind it. The centre flares before the two sides meet.
2. **Burst:** the central light travels out on the leading face and disperses into the mist. The column holds at full extension.
3. **Pull-back and settling:** the foam draws in with the dome. The rim stays fixed while the centre travels behind the ring, rebounds once, and settles flat. The core carries the active veil's wave pattern throughout the burst.
4. **Handover:** the real active veil layers (`cover-veil-*` and `glow-veil-*`) take over during frames 39 to 44 (`VEIL_FADE`). Both the sprite preview and the emulator use `preview.fadeIn` from the model. The same frame of the 48-frame wave loop drives the burst and both halves of the veil.
5. **Active veil:** the active veil keeps running on its own loop.

### Timeline in the preview model

Activation takes 48 frames at 15 fps (3.2 s). Frame numbers start at 0. Frame `f` is at `f / 15` seconds from the first ripple. The motion itself takes 3.1 s (`kawooshDuration`). The remaining time lets the active veil finish the same loop. The emulator uses the original `opening` sheet only in reverse for shutdown.

| Phase | Time (s) | Frames | What happens |
| --- | --- | --- | --- |
| Ignition | 0–0.40 | 0–6 | The centre lights up as the rim fills. The light peaks at frame 6. |
| Burst | 0.40–1.05 | 6–15 | The light moves forward with the water and fades by frame 10. The column grows with `burstEase` 3. |
| Hold | 1.05–1.50 | 16–22 | Full length, churning. |
| Pull-back | 1.50–2.50 | 23–37 | `ext` drops to zero and `dome` rises. Foam thins as the centre approaches the gate plane. |
| Recoil | 2.50–3.10 | 38–46 | The centre dips 0.30 gate radii behind the ring, then returns 0.11 radii in front. |
| Handover | 2.60–2.93 | 39–44 | The real cover and light fade in during the rebound. |
| Active veil | | 46–47 | The veil alone. The next frame is frame 0 of its loop. |

The phase boundaries fall between samples. Frame 6 is both the last masked frame and the first burst frame, with zero extension. Frame 7 is the first visible column. Frame 46 still has a tiny displacement, but the overlay is already transparent at sprite precision. `gateLook` changes from `activating` to `active` at frame 48. It keeps the elapsed time beyond that boundary so a slow browser frame cannot restart the waves late.

The model cues `stargate-open.ogg` at activation time 0. In the emulator, **Activate** plays the same cue (sound is on by default; see the **Volume** slider). The main hit in [the sound generator](../resources/audio/generate.py) is at 0.6 s, or frame 9. The column has reached 1.80 radii by then. The switch to `active` does not fire the cue again.

## Current technique (in detail)

The sandbox and sprite model share the motion, geometry, and shaders in `tools/sprites/lib/kawoosh.js`. The sprite preview and emulator both composite the finished layers from the model's metadata.

### Timeline: `kawooshState(P, t)`

`ext` is the length fraction. `pull` measures progress through retraction. `dome` rounds the shape, and `settle` controls the transition to the veil. `bend` is the signed depth of the centre during recoil. Positive depth points south, out of the gate. Negative depth is behind the ring. All lengths below are in gate radii unless marked otherwise.

Each phase uses its own progress `k` from 0 to 1. The preset durations in seconds are `tRipple = 0.4`, `tBurst = 0.65`, `tHold = 0.45`, `tRetract = 1`, and `tFade = 0.6`.

1. **Launch.** `ext = 1 − (1 − k)³`. The fast start carries the flare forward. The zero end speed lets the column reach full length without a sudden stop.
2. **Hold.** `ext = 1`. The noise, waves, and steam keep moving. The spiral stays fixed.
3. **Pull-back.** `ext = 1 − k² × (1 + (2 − slope) × (1 − k))`. The column starts at rest and accelerates through the ring. The end slope is `2π × recoil × tRetract / (length × tFade)`, capped at 3 to keep the return monotonic. Without a recoil phase the slope is zero.
4. **Recoil.** `ext = 0` and `bend = −recoil × sin(2πk) × (1 − k)`. The preset uses `recoil = 0.4`. The centre crosses the plane at about −4.19 radii per second on both sides of the transition. One damped cycle gives a deep hollow, a smaller rebound, and zero speed at rest. Restarting from zero speed would put a pause at the plane.

The current `flow` is separate from the tip speed. It follows elapsed time until the pull-back. During it, subtract `tRetract × pull²` from elapsed time. This slows the current to zero halfway through the pull, then reverses it. After the pull, `flow` continues decreasing at one second per second. Changing the sign of absolute time instead would jump to a different noise pattern. The state depends only on sample time, so scrubbing in either direction reproduces the same frame.

### Why the dome changes shape

Shortening the outgoing column alone would leave its neck and shoulder on a nearly flat sheet. Instead, `dome` blends the radius towards `baseR × sqrt(1 − u²)` over the last 80 percent of the pull. The first part of the return keeps the head visible. The last part can flatten into a full disc.

The axial coordinate initially varies as `u`. Over the last 17 percent of the pull, `surfaceZ` changes that factor to `u³`. On the unit dome this is `(1 − r²)^(3/2)`, where `r` is distance from the centre. Both displacement and slope vanish at the rim. The centre can therefore travel behind the ring without pulling the edge loose. Only `bend` becomes negative. Keeping the column length nonnegative avoids reversing the skin or restarting the spray. The mesh remains visible through the zero crossing.

| Frame | Centre relative to the gate plane | What to look for |
| --- | --- | --- |
| 37 | 0.14 radii in front | The last shallow dome. |
| 38 | 0.13 radii behind | The centre has crossed the plane. |
| 39 | 0.29 radii behind (1.34 tiles) | Deepest sampled hollow. The veil crests crowd together. |
| 42 | In the plane | The centre is moving out again. |
| 44 | 0.11 radii in front (0.51 tiles) | Highest sampled rebound. The active layers are at full strength. |
| 46 | Less than 0.01 radii in front | The active veil is visible on its own. |

### Shape: lathe mesh

- `profile(P, u, dome)` gives the radius along the burst (`u` from 0 at the gate to 1 at the front). `baseR` is 1. The neck narrows to 0.86 at `u = 0.28`. The head grows towards 0.95 at `u = 0.55`. The cap starts at `u = 0.3` and uses `capFlat = 3` to round the shoulder without making the nose pointed.
- The mesh (140 × 112) carries grooves (`arms`, `armDepth`, `twist`) and noise lumps (`noiseAmp` 0.05, `noiseScale` 3), which flow over time (`noiseFlow` 0.5) so the outline churns.
- The three grooves (`armDepth = 0.07`) and displacement start at zero and build over the first 16 percent of the column. The mist starts at the full opening radius. Its vertex shader tapers it to `coreScale = 0.97` over the first 0.4 gate radii. Previously the deepest groove at the base left only `0.97 × 0.93 = 0.9021` of the radius. Raising opacity could not fill that missing geometry.
- Broad swells (`swell` 0.065) travel along the column and roll over its head. Their displacement falls to zero at the gate. The grooves and swells smooth out as the dome flattens.
- The folds (`foldAmp`) are now 0. They were ruled out as a cause of stripes, but they are not needed.
- Average the normals at the two ends of each angular row. The tip ring shares one averaged normal from the preceding row. Both steps hide shading seams. The swells use Cartesian coordinates so the tip vertices coincide.

### Water skin (`skin`, MeshPhysicalMaterial)

The skin adds a faint sheen. `opacity` starts at 0.1 and falls with `1 − settle`. The material uses `water = 0.3`, `thickness = 1.2`, `roughness = 0.4`, `tintDepth = 3`, and `gloss = 0.2`. At higher opacity it gave a glassy look and a grey outline around the steam. `lipSize = 0` and `droop = 0` in the reference preset. The optional torus at the gate is unrelated to the moving white focusing band.

### Mist core (`cloud`, ShaderMaterial on the same lathe mesh)

- **Drawing:** back side, see-through, no depth writes, clipping chunks included.
- **Billows:** smooth `fbm` noise (`cloudScale` 2.6, `cover` 0.8). A second sample toward the light `(-0.65, 1, 0.35)` shades the underside. The lathe normals point inward, so the shader reverses them for lighting.
- **Colours:** blue shadows `(0.14, 0.33, 0.56)` and pale highlights `(0.51, 0.72, 0.93)` under the white mist. The crests catch cyan light.
- **Waves:** `veilWaves` samples `veilValue` from `lib/stargate-parts.js` into a 160 × 160 single-channel texture for each loop frame. Both the sandbox and the preview use it. The shader stretches the pool across the length of the column. Two scales of noise bend the crests. During recoil the crests crowd towards the hollow, then spread back out as the centre rises.
- **Opacity:** `cloud` (1.3) sets the density. The base alpha is `density × mix(0.38, 0.62, billow) × smoothstep(0, 0.65, facing)`. Highlights and moving specks add opacity up to 0.96. As the pool forms, the top becomes denser than the bottom to preserve the track below. The baked opening texture would make the pool opaque.
- **Contact with the ring:** grazing angles make the sides of the column almost transparent. The mist starts at 60 percent opacity at the rim and keeps its moving colour. The `seal` weight falls away between 0.07 and 0.46 radii along the column. It also fades as the total reach drops from 0.60 to 0.12 radii. This keeps the attachment firm during the hold without drawing a stationary border during recoil.
- **Fraying:** `fray = 0.7 × dome × (1 − settle)` opens ragged gaps at the head. The base stays attached to the ring.
- **Flow:** `cloudFlow` 1.2 carries the billows and specks with the reversing current.

### Why the waves stay in step

The active veil combines 28 wave trains with broader surges in [`veilValue`](../../tools/sprites/lib/stargate-parts.js). `veilWaves` samples the same function at `frame / 48`. It stores brightness alone, capped at 1.2 and scaled into one byte. The texture starts at the bottom, so its sample rows reverse the canvas convention. The sandbox reuses the 48 masks when scrubbing.

Projecting just `x` and `y` onto the column would stretch one strip along each side. Instead, for reach `L`, the shader starts with `water.y = (y + 0.6L − 1.2z) / (1 + 0.6L)`. As the dome forms, the coordinates move towards `(x, y) × (1 − 0.65z)`. Negative depth then draws the crests towards the hollow. As `settle` rises from 0.68 to 0.89, the shader aligns those crests with `(x, y − 1.192z)`. The coefficient is `tan(50°)`. Without that last correction the moving dome and the flat glow showed two sets of crests.

The moving sheet approaches `(0.085, 0.55, 0.86)` before the handover. Its shading varies by only `0.05 × depth` around that value. The previous darker base and stronger shading made the recoil look shadowed. The extra light in the active layers cannot brighten an opaque sprite drawn above them. Brighten the water itself and preserve its transparency instead.

### Steam (`puffMesh`, InstancedMesh of camera-facing cards)

- **Count and size:** `puffs` 235, `puffSize` 0.33 of the local radius (at least 0.6 radius), opacity factor `steam` 0.78.
- **Cards:** the vertex shader turns each card to face the camera. The fragment shader draws a round fade, broken into wisps by `fbm`, and shades the card as a sphere. `lightView` turns the light into view space in `onBeforeRender`. Colours run from `(0.33, 0.51, 0.71)` to `(0.96, 0.98, 1)`.
- **Sorting and depth:** cards are sorted back to front for the 50° camera (by `y × 0.766 + z × 0.643`) and drawn with `depthTest: false`.
- **Stream:** each card rides from the gate to the front and is reborn at the gate (`puffFlow` 0.45, speed varied by `depth`). `life` fades the card in and out at the ends of its path. The same seeded placement and per-card attributes reproduce the pattern even when depth sorting changes the draw order.
- **Sway and breathing:** each card sways around the column (±0.15 rad) and breathes (±8 percent), each with its own random `phase`.
- **Changing wisps:** the seed follows the card through depth sorting. The pattern evolves with `time` instead of jumping when a card moves.
- **Pull-back:** `froth` (0.72) blends the mist into short bright arcs on the billows. Fine grain breaks those arcs into droplets. The spray follows the same depth curve as the water. The lag term is `0.35 × sin(π × pull) × pull`, weighted by `depth²`. The previous full lag threw spray beyond the rim. The inner cards thin first, so the same number of overlapping cards does not turn the shrinking dome white. The last foam clears during the dip.
- **Sandbox:** the sliders are in the Steam section.

### Flash

The four active veil layers draw the forming water with the same colour, opacity, and light as the final pool. `preview.iris` cuts an elliptical hole in each layer during frames 0 to 6. Its radius shrinks from 1 to 0.18 gate radii. The sprite preview and HTML emulator use the same projected hole in screen tiles, independent of each layer's crop.

`flashMat` draws only the white crest and the expanding central light. The white band is 0.1 gate radii wide. The wave mask perturbs its radius by `0.045 × (wave − 0.45)`. The white core hides the hard edge of the clipped veil. The light at the centre starts growing while the hole is still open. Its radius is `0.08 + 0.58 × fill²`. At launch the flat veil clears and the light follows the leading face for 0.22 s.

| Focusing band | Candidate 44 | Candidate 45 |
| --- | --- | --- |
| Solid white half-width | 0.025 radii | 0.05 radii |
| End of white falloff | 0.093 radii | 0.186 radii |
| Halo | Single smooth falloff ending at 0.16 radii | Gaussian `exp(−distance² / 0.20²)` fading to zero between 0.24 and 0.40 radii |
| Colour outside the white core | Cyan | Pale cyan grading to blue on both sides |
| Stationary highlight at the gate | Narrow white line | None |

The static highlight and the focusing band belong to different shaders. Change `flashMat` for the band, `cloud` for the contact opacity, and the mesh for the fit. Changing the iris radius to widen the band would move the water front out of alignment.

### Sprite model: `tools/sprites/models/stargate-kawoosh.js`

- It is the finished gate plus these layers: `main-single`, `top`, the four veil layers (copied from `models/stargate.js`, shown for the `kawoosh` state, with `fadeIn: VEIL_FADE`), and `kawoosh`.
- The `kawoosh` layer uses WebGL at 32 px per tile (`halfRes: true`), with no ground cut.
- `animate` passes the burst time to `update`. The real veil layers keep their own cover and additive light, including the partial transparency over the tracks.
- The burst takes and casts no building shadows (`unshadowed`, `noCastShadow`).
- Group scale: `VEIL_R` = `RING.inner + 0.05` = 4.65 tiles. Position: `(0, RING.cy, VEIL_Z)`, with `VEIL_Z = RING_Z + 0.35`.
- The model has no export path (`export: null`).

### How the five layers fit together

The two halves of the active veil each have a dark cover and an additive light. The back cover uses 50 percent opacity away from the very edge. The front share rises smoothly with height. The lower opening therefore shows the track, while the upper opening hides more of the deck. The [active veil implementation](../../tools/sprites/lib/stargate-parts.js) splits the light between the halves. Keep both halves on the same frame, even while changing their strength.

| Frames | Four active layers | Moving overlay |
| --- | --- | --- |
| 0–6 | Full strength outside the shrinking `iris` hole. The iris takes precedence over `fadeIn`. | White focusing band and central flare. |
| 7–38 | Hidden. | The column, mist, and then the returning water supply the whole surface. |
| 39–44 | Full disc. Multiply the strength of each cover and light by `(frame − 39) / 5`. Frame 39 is still zero. | The bending sheet carries the highlights while its opacity falls. |
| 45–47 | Full disc at full strength. | The last trace of the overlay clears. |
| 48 onward | Continue with frame 0 of the ordinary active loop. | No burst. |

The emulator draws the deck and lower lamps, the back veil, any traveller, the upper arch and lamps, and the front veil. The burst goes on top, before the passage effects. The sprite preview uses orders 998, 999, 1001, 1002, and 1003 for the two pairs and the burst. The emulator adds the gate's six-pixel vertical correction to the four layers, the hole, and the overlay. Moving only the hole leaves a crescent beside the white band.

The hole is centred at `(0, VEIL_Z − RING.cy × cot(50°))` in projected tiles relative to the building centre. Its horizontal radius is `4.65 × (1 − 0.82 × fill)`. Multiply that radius by `cot(50°)` for the vertical radius. At 64 px per tile the opening has radii of about 297.6 and 249.7 px. In the emulator's default capture the centre is near `(550, 506)`. The extra canvas height goes below the building. Centring the building in the taller canvas would waste space above it and cut off the tip below.

### Portable reference files

`./kawoosh-candidate.sh --demo` reads `out/stargate-kawoosh.json` and `out/stargate-kawoosh-kawoosh.png`. It encodes just the overlay with `cwebp -q 86 -alpha_q 85 -m 5 -mt`. The JSON stores `fps`, the sheet description, and the `iris` and `fadeIn` fields from `cover-veil-front`. Keep the WebP and JSON together. The four veil images come from the selected gate artwork, not from the WebP.

Candidate 45 has 48 frames of 398 × 673 px in eight columns and six rows. The WebP measures 3184 × 4038 px and occupies 3,031,928 bytes. The local PNG occupied 12,128,880 bytes. `halfRes: true` means each frame spans 796 × 1346 px on the 64 px per tile canvas before zoom. Its centre is shifted by `(0, 4.828125)` tiles. Read these values from the metadata on subsequent renders. The crop changes with the spray.

The following SHA-256 values identify the selected files. The effect module matched the local `45-wide-glow.kawoosh.js` snapshot byte for byte. Use the hashes to identify this revision, not as a requirement on renders made with other browser or encoder versions.

```text
98849d3a4250b8d84cc8a40721897530ebd2f215e5651efaffe272a0d0b56b51  tools/sprites/lib/kawoosh.js
21a9d46af80abe24bcf0f2f9b694a7ea1389e408f4becfe2973d2b7c50b8dfe7  tools/html-emulator/stargate/kawoosh.webp
d4b1ed23589e220486e6b4c4df70f1c4fc9d1539cc44794a93fda2880f41dfb7  tools/html-emulator/stargate/kawoosh.json
```

## Experiment history

Candidate numbers refer to local snapshots in `tools/sprites/out/kawoosh-candidates/` (ignored by Git). A numbered PNG shows one frame over a flat background. Its `NN-label.kawoosh.js` records the shared effect code at the time. It does not include the model, renderer, or compositor. Copying an old module over the current one can break imports or pair the wrong veil timing with the burst. Use the tables below for the history. Numbers can skip because earlier versions of the script counted unrelated PNGs. Attempts before candidate 01 have no snapshots.

### Materials and look

| Attempt | Result | Why | Potential |
| --- | --- | --- | --- |
| Glass water skin (transmission 0.9, clearcoat), mist added as light | Slimy, watery, too glossy. The sandbox blew out to white. | A pre-rendered sprite cannot refract the live background. An additive layer alone cannot conceal it. | None for the body. A faint sheen might help at the edges. |
| Matte skin plus billowy mist with "crowns" (normal blending) | Better, but see-through. The deck showed through and it read as jelly. | Low opacity over a busy floor. | Opacity must stay high in the middle. |
| Opaque core with cauliflower bump puffs (`1 − abs(noise)` bumps, crevice shadow) | Iceberg, then snow mountain. Crisp hard surfaces. | Lit bumps on an opaque surface read as solid matter at sprite size. | Avoid. |
| Softer bumps, glow at thin edges, droplet glints | Still icy. The glints read as ice glitter. | Glitter on an opaque surface. | Specks work only inside see-through mist. |
| Noise texture on one smooth surface (candidates 01–04) | A flat "sky with clouds" texture. | No volume. A texture cannot fake overlap and self-shadowing. | None. |
| Lit spheres along the surface (05–06) | Real volume, but the outlines read as bubbles and the tip as grapes. | Hard sphere silhouettes. | Replaced by soft cards. |
| Camera-facing soft cards ("steam", 07) | A solid white blob when dense and large. | Too many and too opaque. | Thin and small cards work (08–09). |
| Steam over a deep blue core (08) | Too deep and saturated. | The film is pale. | None. |
| Steam over a pale icy core (09) | The user liked the steam edges, but the core was too solid. | The core was opaque. | Led to the film-based mist. |
| Mist core with droplet specks under thin steam (10 and 11) | The first convincing translucent column. | It matches the film's grey-blue mist. | Base of all later work. |

### Stripes and seams

| Cause | How it was found | Fix |
| --- | --- | --- |
| Below-floor parts hidden only inside the footprint, so straight seams showed at the building edge | Seams fixed in screen space across all frames | Disable depth testing on the sprite overlay materials. `unoccluded` only affects glow passes. |
| Shadow maps covering only a box around the gate | Suspected, not the cause | The burst is unshadowed anyway. |
| Custom ShaderMaterial ignoring clipping planes | The mist was not cut while the skin was | `clipping: true` plus the `clipping_planes_*` chunks. |
| A flat ground cut through a bumpy see-through surface left ragged parallel edges | Stripes were gone after removing the cut (13 to 14) | No ground cut. |
| Depth-tested camera-facing cards cut by surfaces crossing their plane | Core alone (16) had no stripes, and the sandbox showed one card with a straight edge | `depthTest: false` on the steam (19). |
| Folds (`foldAmp`) | Turned off (15): not the cause | Left at 0. |
| Two-pass skin (back side, then front side) | Tested and reverted: not the cause | |
| Water transmission | Tested (`water` 0) and reverted: not the cause | |

### Motion and timing

The frame numbers in early comparisons differ from the current sequence. Up to candidate 41, the sprite started 0.12 s before launch. The emulator first played the old opening for 2 s. Candidate 42 starts at the first ripple and removes that extra playback step. Compare the same phase rather than the same numbered frame across this change.

| Attempt | Result |
| --- | --- |
| Static cards and slow core noise | Looked fine paused, but frozen in motion. |
| Streaming cards plus faster core flow plus outline churn (20) | Moving, but the sway was in sync, so the cards lined up into braided, rope-like bands. |
| Random sway and breathing phase per card (21) | Natural churning. |
| Travelling swells and real veil waves from launch (30) | The mist had moved over a nearly static core. Moving the specks with the current and sampling the veil from launch kept the hold alive. Reversing the inward normals corrected the lighting. |
| Denser mist and complete foam cells (37) | The old 160 cards at size 0.32 and steam 0.55 formed featureless white patches. Using 235 cards at 0.33 and 0.78 with depth weighting and stronger shadows improved volume. The bubble walls looked like cracked glass. |
| Broken foam (38) | Partial arcs and grain preserved the highlights without a white web. A seed per card kept the detail attached to the spray. Thinning the inner cards cleared the centre first. |
| Projected crests and half resolution (39) | The patterns lined up as the dome flattened. Half resolution softened the finest spray and reduced the PNG from 44 MB to 13 MB. The spray still scattered too far sideways. |
| Suction and recoil (40) | Reducing spray lag to 35 percent and foam from 1 to 0.72 kept the spray closer to the water. The centre dipped behind the gate instead of pausing at the plane. The bend was visible from the side and above. Two sets of crests overlapped. |
| Align the rebound (41) | Late projection onto the flat pool removed the doubled highlights. Earlier projection would have hidden the bend. The track stayed visible, but the rebound still looked dark. |
| Combined ignition (42) | A flat white disc after a complete opening looked like a second event. Starting the flare during formation and carrying it forward shortened the sequence from 5.2 to 3.2 s. The deck clipped the travelling flare. |
| Feather the flare and brighten the returning water (43) | Disabling depth testing on all overlay materials removed the cut. The renderer's `unoccluded` flag alone had no effect. The brighter core matched the active pool on the rebound. The initial wash still looked grey-green. |
| Circular attachment and real veil behind the focusing band (44) | The moving mask solved the colour mismatch. Removing grooves at the base closed the gaps. A 96 percent opacity target and white contact line raised average upper edge opacity from 32 to 95 percent at frame 20. |
| Wide focusing band and softer contact (45) | Doubling the band width gave the white crest a softer gradient. The stationary line competed with it. Removing that line and retaining the circular fit let the deck show through the mist without opening gaps. |

The emulator initially had separate **Kawoosh** and **Loop** checkboxes. The sandbox also exposed recoil on a slider. The selected design makes the effect part of **Activate**, keeps recoil in the preset, and uses the ordinary playback controls. The reference is the interactive demo, not a recording.

### Ending and transition to the veil

| Attempt | Result | Why |
| --- | --- | --- |
| Burst fades out over an empty ring | Wrong: the sequence must end on the active veil. | |
| Real veil layers faded in under the burst (22–23) | The veil appeared, but as dissipate-and-reveal, not a transformation. The preview also drew the veil at half size. | The preview ignored `halfRes`, now fixed. Structurally wrong anyway. |
| Burst settles into an imitation veil (swirling highlights in the core shader, 24–26) | A real transformation, but the texture changed visibly at the handover. The imitation's highlights were bigger and paler. | An imitation never matches. |
| Steam lingering longer, blue starting later, and the core sampling the baked veil (27–29) | The pattern continues through the handover, but the pool becomes opaque before the track reappears. | The baked veil includes a full cover. |
| Sample only the waves and bring in the real veil over frames 31 to 38 (30 to 39) | The track stays visible. | The active veil supplies its own depth and light. |
| Delay the handover until the dip (40 onward) | The centre can travel behind the rim before the flat veil takes over. | The active veil would hide the bend if it appeared earlier. The integrated opening moves this handover to frames 39 to 44. |

The baked texture was tried three ways: sRGB-encoded (27, too light and pale), raw (28, too dark and saturated), and halfway (29, still a shade deeper blue than the real veil).

In the sprite preview, a 400 × 128 px sample across the lower opening averaged 98% opacity at frame 38 in candidate 29. Candidate 39 averaged 56% there, the same as the active veil. This measures the combined burst and cover alpha, excluding additive light. With recoil (41), the same area averaged 54% at the deepest point and 58% at the rebound.

In the combined opening (43), the average daytime brightness across the pool was 124 out of 255 at the rebound and 121 to 122 on the active veil. In the HTML emulator, frames 46 and 47 and the first frame of the next loop matched the active veil pixel for pixel over all three track layouts, by day and at night.

In candidate 44 the emulator's daytime pixels between 82% and 94% of the radius matched the same frames of the active veil exactly on frames 3 to 5. In candidate 45 the wider halo reaches this sample on frame 3. By frame 5 all 49,302 sampled pixels match again. This is a change in the moving light, not the water palette.

The contact check sampled the upper semicircle between 91% and 97.5% of the radius in the overlay alone. On frame 20 the lowest sampled opacity was zero before the fix (43) and 53 percent in the selected version (45). The average rose from 32 to 66 percent. These values include the water skin and steam. The 60 percent target applies to the mist at the rim, not the entire composited image.

## Earlier ideas, not part of the reference

These are untested options from earlier drafts. Candidate 45 is the baseline for any comparison.

1. **Build-up motion:** the main profile still extends as a whole. In the film the front rolls forward and the sides billow out as it grows. Options:
   - spawn steam cards at the front during the burst, so the front rolls
   - push the head's radius out ahead of the length (`headR` overshooting during the burst)
   - add a short ring of spray around the rim at the start
2. **Dark funnel before the burst:** the film shows a dark hole in the pool (4.9 s). It could be drawn as a darkening in the last frames of the opening, or at the start of the kawoosh layer, before the flash.

## Reproduce and compare

### Choose the right view

The repository server from [Resume here](#resume-here) can serve all four views. The last three require local dependencies or a render. A separate server rooted at `tools/sprites/` on port 8765 also works for the sandbox and sprite preview. Drop the `/tools/sprites` prefix in that case.

| View | Purpose |
| --- | --- |
| [Emulator with the selected WebP](http://127.0.0.1:8791/tools/html-emulator/stargate/?activate) | Review the complete activation over the exported gate, with track and lighting controls. This is the reference. |
| [Emulator with a local PNG](http://127.0.0.1:8791/tools/html-emulator/stargate/?kawoosh=local) | Compare a new candidate over the same gate before replacing the WebP. `?out=` selects gate artwork separately. |
| [Sprite preview at frame 20](http://127.0.0.1:8791/tools/sprites/out/stargate-kawoosh-preview.html?variant=kawoosh&frame=20&zoom=0.5) | Compare day and night at a fixed frame. Remove `frame` for playback. `window.showFrame("kawoosh", f)` draws the requested frame into `panel-0` and `panel-1`. |
| [Sandbox at full extension](http://127.0.0.1:8791/tools/sprites/kawoosh-sandbox.html?preset=vortex&t=1.3&cam=side) | Check the mesh and motion. Other camera names are `front`, `factorio`, and `persp`. Try `t=2.6` and `t=2.933` for the hollow and rebound. The torus can hide the small rebound from exactly side-on. |

The sandbox saves parameters under `localStorage.kawoosh`. Use the **Vortex preset** button or `?preset=vortex` to avoid inheriting an old experiment. **Copy parameters** exports JSON. Browsers cache ES modules. Reload without the cache after a shader edit. Reset the embedded browser's page zoom with Cmd+0 if the preview looks too small. Copying a freshly rendered image to a new name has helped when the read tool failed to open it.

### Render a candidate

Use Node, Chrome, and the packages in `tools/sprites/package.json`. For a fresh installation, run `npm install --no-package-lock` in `tools/sprites/`. The committed lockfile uses an internal registry. The draft uses WebGL. Blender is unnecessary. On a Mac with the Steam build of Factorio, run from the repository root:

```sh
cd tools/sprites
export FACTORIO_DATA="$HOME/Library/Application Support/Steam/steamapps/common/Factorio/factorio.app/Contents/data"
node render.mjs stargate-kawoosh
```

The full render took about 40 to 130 seconds on the development Mac. For a change confined to the burst shader or geometry, `node render.mjs stargate-kawoosh --layer=kawoosh` updates that sheet in an existing render. A change to the camera, `tRipple`, `VEIL_IRIS`, `VEIL_FADE`, or the loop timing requires a full render. The four veil layers carry the mask and handover metadata. A partial render would leave their old values in place.

From `tools/sprites/`:

1. `./kawoosh-candidate.sh <label> [frame] [norender]` saves a numbered still and a copy of the shared module. It needs ffmpeg. For example, `./kawoosh-candidate.sh wide-glow 3 norender` uses the current output without rendering again. The number is local to the machine. The script reads `line_length` and `halfRes` from the sheet metadata. An earlier fixed eight-column crop returned frame 14 for frame 16 on a seven-column sheet.
2. Compare the selected and local emulator views at normal speed first. Slow playback to inspect the return. Check full frames, a strip of six to nine stages, and consecutive frames during the hold. Compare the side profile with full reference stills if available.
3. Once a candidate is selected, run `./kawoosh-candidate.sh --demo` in the same directory. This updates the portable WebP and JSON from the existing render. It requires `cwebp`. Reload the ordinary emulator to check the encoded copy as well as the PNG.

### Inspect exact frames without a recording

Open [the capture view](http://127.0.0.1:8791/tools/html-emulator/stargate/?capture&activate). It waits for scripted frames instead of playing. `?capture` alone uses a shorter canvas for the active veil GIF. Including `activate` gives the burst its full height. After `window.previewReady` is true, run these calls individually in the browser console:

```js
window.showFrame("activating", 3);  // white band and growing centre
window.showFrame("activating", 7);  // first visible column, no cut across the light
window.showFrame("activating", 20); // full extension, especially the upper sides
window.showFrame("activating", 33); // returning foam
window.showFrame("activating", 39); // hollow
window.showFrame("activating", 44); // rebound
window.showFrame("activating", 47); // last activation frame
window.showFrame("activating", 48); // first ordinary active frame
window.showFrame("active", 0);      // same image as the previous call
```

For the local render, append `&kawoosh=local`. At default zoom, the following browser console check reproduces the end comparison on the currently selected layout and lighting. The view is a WebGL canvas, so the check copies it into a 2D canvas before reading pixels. Repeat with **None**, **One track**, and **Two tracks**, both by day and at night.

```js
{
  const view = document.getElementById("view");
  const copy = Object.assign(document.createElement("canvas"), { width: view.width, height: view.height });
  const context = copy.getContext("2d");
  const pixels = (state, frame) => {
    window.showFrame(state, frame);
    context.drawImage(view, 0, 0);
    return context.getImageData(240, 215, 620, 570).data;
  };
  for (const frame of [46, 47, 48, 50]) {
    const opening = pixels("activating", frame);
    const active = pixels("active", frame % 48);
    console.log(frame, opening.every((channel, i) => channel === active[i]));
  }
}
```

All 24 comparisons per source returned `true` in Chrome for candidate 45. The same check passed for both the portable WebP and the local PNG. The capture also drew all 48 burst frames once, in order, inside the canvas. The opening remained active after 3.2 s. Shutdown returned to the closed gate after 1.2 s.

For a rim measurement, call `showBurst(20)` in the capture view's console. It draws the overlay alone on a transparent canvas, without the opaque ground. Copy the canvas into a 2D canvas as above to read it. Sample the alpha channel at angles 0.5° through 179.5° in 1° steps. Use radii 0.91 to below 0.975 in steps of 0.005. The sample coordinates at default zoom are `floor(550 + 297.6 × r × cos(angle))` and `floor(506 − 249.7 × r × sin(angle))`. Convert the angle to radians first. Divide mean alpha by 255 to compare with the contact measurements above.

## Files

- **`tools/sprites/lib/kawoosh.js`:** the shared kawoosh: `PRESETS` (`vortex` is current, `series` is an alternative), `kawooshState`, `createKawoosh` (returns `update` and `veilMap`), and `kawooshDuration`.
- **`tools/html-emulator/stargate/`:** the activation sequence, with `kawoosh.webp` and `kawoosh.json` generated from the selected render.
- **`tools/sprites/kawoosh-sandbox.html`:** the live sandbox, with sliders for timing, shape, vortex, surface, material, and steam. It also has presets, cameras, a reference overlay, clay and wireframe modes, bloom, and its own flat pool shader.
- **`tools/sprites/models/stargate-kawoosh.js`:** the preview-only sprite model.
- **`tools/sprites/kawoosh-candidate.sh`:** the candidate script.
- **`tools/sprites/preview.js`:**
  - a Zoom menu and `?zoom=` option
  - `preview.fadeIn: [from, to]`
  - `preview.iris`: one `[x, y, radiusX, radiusY]` per initial frame, in projected tiles
  - `halfRes` sheets drawn at twice their pixel size
- **`tools/sprites/render.js`:** marks `halfRes` sheets with `halfRes: true` in the JSON.
- **`docs/dev/generated-assets.md`:** the `halfRes` preview handling, effect layers below the floor, and the two causes of stripes in see-through effect layers.

## Open items for Factorio integration

The following decisions remain open. The HTML demo establishes the appearance, not the gameplay rules.

- **Timing.** [`scripts/gate.lua`](../scripts/gate.lua) currently forms the veil for 120 ticks after discharge. Its opening animation covers 128 ticks including a held frame. The draft would take 192 ticks at four ticks per frame. Decide how to fit it to activation, power, lamps, sound, and the moment travellers can enter. Do not append the old opening in front of the new one.
- **Layer ownership.** [`prototypes/entities.lua`](../prototypes/entities.lua) currently shares the 15-frame opening sheet with the 72-tick shutdown. Keep a separate way to play shutdown. Reversing the new activation would replay the burst backwards.
- **Compositing.** Export the overlay through a sprite model. Provide the equivalent of the iris and the overlapping cover and glow frames. The WebP alone is incomplete. `preview.iris` and `preview.fadeIn` are browser metadata, not Factorio prototype fields. The game currently stops the opening when `show_veil` creates the two companions. Preserve the wave phase across that switch. See [the shipped veil](architecture.md#the-veil).
- **Gameplay.** The burst reaches about nine tiles beyond the south side of the building. Whether it should harm or block anything there has not been decided.
- **Validation.** The current checks cover the browser render. A game implementation needs prototype and runtime coverage for timing, cancellation, the handover, and shutdown. Review the existing no-overlap assertion in the runtime suite. Check the result in game on all station layouts and update the player manual for any gameplay changes.
