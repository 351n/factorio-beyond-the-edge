// Stargate emulator: the view over model.js. Every look of the gate on one page, with the game's
// own sprites and sounds. Activate plays the complete draft opening (kawoosh.webp, see
// stargate/docs/kawoosh.md). The finished gate is drawn in the game's layers: the floor under
// everything, the building (with the lights below the ring's top), the back veil, travellers and
// trains, the upper arc with its own lights, then the front veil and the effects over it.
/** @import { Bounds, Model, Rgb, Sheet, SheetOptions } from "../common/types.ts" */
/** @import { Painter } from "../common/painter.js" */
/** @import { Action, Choice, Slider, Toggle } from "../common/ui.js" */
/** @import { BurstJson, BurstPreview, Carriage, GateLook, GateState, Phase, Rails, Traveller } from "./types.ts" */
/** @import { Texture } from "pixi.js" */
/** @import { Burst } from "./model.js" */
import { loadModel, loadTexture, loadVanilla, makeSheet, params, request } from "../common/assets.js";
import { SoundBank } from "../common/audio.js";
import { floorTexture } from "../common/ground.js";
import { frameAt, parseVariant, seeded } from "../common/math.js";
import { rgbNumber } from "../common/painter.js";
import { startEmulator } from "../common/shell.js";
import { LAMP, PROTOTYPES, SCRIPTS, SHEET_DATA, TRAIN, VEIL_DY, VEIL_FPS, buildView, closingFrame, createModel, gateLook, isComplete,
  setGate, setPhase, startBuild, startTrain, startTransfer, status, trainLanes, trainView, transferPose, update, veilLight, veilTime } from "./model.js";

const TILE = 64;
/**
 * The ambient light at midnight (daytime 0.5) on Nauvis, as the lightmap's base. Fitted to a Factorio
 * screenshot of an open gate at night: with the veil light added, the grass, deck, and hull matched
 * the game's colours to within a few levels (docs/dev/generated-assets.md).
 * @type {Rgb}
 */
const NIGHT = [0.19, 0.12, 0.21];
// Layers that belong to the portal artwork, moved by VEIL_DY with it.
const VEIL_LAYERS = /^(opening|(?:cover|glow)-veil-(?:back|front)|glow-(?:passage|splash))$/;
/** @typedef {"stargate-site" | `stargate-stage${1 | 2 | 3 | 4 | 5}` | "stargate" | "stargate-ruin"} ModelName */
/** @type {Record<Phase, ModelName>} */
const PHASE_MODEL = { site: "stargate-site", stage1: "stargate-stage1", stage2: "stargate-stage2", stage3: "stargate-stage3",
  stage4: "stargate-stage4", stage5: "stargate-stage5", finished: "stargate", ruin: "stargate-ruin" };
// Each model's export prefix and layers (tools/sprites/models/*.js `export`); frame counts,
// resolution, and blending come from the prototypes (game-data.json).
/** @type {Record<ModelName, [string, string[]]>} */
const GAME_SHEETS = {
  "stargate-site": ["construction-site/construction-site", ["main", "frozen", "shadow"]],
  "stargate-stage1": ["assembling/assembling-1", ["main", "frozen", "shadow"]],
  "stargate-stage2": ["assembling/assembling-2", ["main", "frozen", "shadow"]],
  "stargate-stage3": ["assembling/assembling-3", ["main", "frozen", "shadow"]],
  "stargate-stage4": ["assembling/assembling-4", ["main", "frozen", "shadow"]],
  "stargate-stage5": ["assembling/assembling-5", ["main", "frozen", "shadow"]],
  "stargate-ruin": ["remnants/remnants", ["main", "shadow"]],
  stargate: ["stargate/stargate", ["main", "glow-lights", "main-single", "main-double", "top", "glow-lights-single",
    "glow-lights-double", "glow-lights-high", "glow-locks", "glow-locks-single", "glow-locks-double", "glow-locks-high",
    "chevrons-left", "chevrons-right", "frozen-ramp-single", "frozen-ramp-double", "frost", "top-frozen", "shadow",
    "cover-veil-back", "glow-veil-back", "cover-veil-front", "glow-veil-front", "opening", "glow-splash", "glow-passage"]]
};

// The view: the gate's own area, plus room below it for the opening burst (set once it loads).
// `?capture` alone keeps the gate centred for gif.mjs; `?capture&activate` adds the burst's room.
/** @type {Bounds} */
const BOUNDS = { left: -550 / TILE, right: 550 / TILE, top: -500 / TILE, bottom: 500 / TILE };
const BURST_ROOM = !params.has("capture") || params.has("activate");

const S = PROTOTYPES.sounds;
const sounds = new SoundBank("stargate/resources/audio", [...S.open.files, ...S.close.files, ...S.person.files, ...S.wagon.files,
  ...S.vehicle.files, ...S["train-body"].files]);
/** @type {Record<ModelName, Model>} */
const models = /** @type {Record<ModelName, Model>} */ ({});
/** @type {Sheet} */
let burstSheet;
/** @type {ReturnType<typeof createModel>} */
let state;
/** @type {Texture} */
let grass;
const VANILLA = /** @type {const} */ (["locomotive-north", "locomotive-mask-north", "locomotive-shadow-north", "locomotive-south",
  "locomotive-mask-south", "locomotive-shadow-south", "cargo-wagon", "cargo-wagon-mask", "cargo-wagon-shadow",
  "character-north", "character-mask-north", "character-shadow-north", "character-south", "character-mask-south", "character-shadow-south",
  "tank-north", "tank-mask-north", "tank-shadow-north", "tank-turret-north", "tank-turret-mask-north", "tank-turret-shadow-north",
  "tank-south", "tank-mask-south", "tank-shadow-south", "tank-turret-south", "tank-turret-mask-south", "tank-turret-shadow-south",
  "rail-stone-path", "rail-stone-path-inside", "rail-ties", "rail-backplates", "rail-metals"]);
/** @type {Record<typeof VANILLA[number], Sheet>} */
let vanilla;
/** @type {{ phase: Choice<Phase>, build: Action, gate: Choice<GateState>, traveller: Choice<Traveller>,
 *   travel: Record<"transfer" | "trainIn" | "trainOut", Action>, rails: Choice<Rails>, trainSpeed: Slider, trainCars: Slider,
 *   night: Toggle, grass: Toggle, shadow: Toggle, lights: Toggle, red: Toggle }} */
let ui;

// Only load the draft overlay. The gate, tracks, lamps, and veil come from the mod (or ?out=).
// ?kawoosh=local reads the renderer's latest sheet directly while tuning a new candidate.
/** @returns {Promise<Burst>} */
async function loadBurst() {
  const local = params.get("kawoosh") === "local";
  const path = local ? "../../sprites/out/stargate-kawoosh" : "kawoosh";
  const json = /** @type {BurstJson} */ (await request(`${path}.json`, "json"));
  const meta = local ? json.sheets?.kawoosh : json.sheet;
  /** @type {BurstPreview | undefined} */
  const preview = local ? json.sheets?.["cover-veil-front"]?.preview : json.fadeIn && json.iris ? { fadeIn: json.fadeIn, iris: json.iris } : undefined;
  if (!meta || !preview) throw new Error(`${path}.json has no burst sheet or veil handover`);
  const texture = await loadTexture(local ? `${path}-kawoosh.png` : `${path}.webp`);
  // The draft burst belongs with the veil: drawn as glow, with normal blending.
  burstSheet = makeSheet(texture, meta, { blend: "normal", glow: true });
  if (BURST_ROOM) BOUNDS.bottom = Math.ceil(meta.shift[1] * TILE + meta.height * (meta.halfRes ? 1 : 0.5) + 40) / TILE;
  return { frameCount: meta.frame_count, fps: json.fps, fadeIn: preview.fadeIn, iris: preview.iris };
}

/**
 * A sheet of the gate where the game draws it, with the portal artwork offset.
 * @param {Painter} painter
 * @param {ModelName} model
 * @param {string} layer
 * @param {number} [frame]
 * @param {SheetOptions} [options]
 */
function sheet(painter, model, layer, frame = 0, options = {}) {
  painter.sheet(models[model].sheets[layer], frame, { ...options, y: (options.y ?? 0) + (VEIL_LAYERS.test(layer) ? VEIL_DY : 0) });
}

/**
 * The veil, as the game draws it: a back part under every entity and a front part over them all,
 * each its cover and its light. The forming sheet only plays in reverse for the 72-tick shutdown.
 * @param {Painter} painter
 * @param {"back" | "front"} part
 * @param {GateLook} look
 * @param {number} t veil loop time in seconds
 */
function veilPart(painter, part, look, t) {
  if (look.closing !== undefined) {
    if (part === "front") sheet(painter, "stargate", "opening", closingFrame(look.closing));
    return;
  }
  if (look.alpha <= 0 || look.veilAlpha === 0) return;
  const frame = look.burst ?? frameAt(t, VEIL_FPS);
  const alpha = look.veilAlpha ?? 1;
  // At ignition the cover and its light show outside the moving white crest, both cut in the same place.
  const hole = look.iris ? /** @type {const} */ ([look.iris[0], look.iris[1] + VEIL_DY, look.iris[2], look.iris[3]]) : null;
  painter.withHole(`veil-${part}`, hole, () => {
    sheet(painter, "stargate", `cover-veil-${part}`, 0, { alpha });
    sheet(painter, "stargate", `glow-veil-${part}`, frame, { alpha });
  });
}

// Runtime tints of the vanilla masks: the default player colour (utility-constants.lua
// player_colors "default") for the character and the tank, and the prototypes' default colours for the rolling stock.
/** @type {Rgb} */
const PLAYER_COLOR = [0.869, 0.5, 0.13];
/** @type {Rgb} */
const LOCOMOTIVE_COLOR = [0.92, 0.07, 0];
/** @type {Rgb} */
const WAGON_COLOR = [0.43, 0.23, 0];
/** The character's running animation: 22 frames a stride. */
const RUN_FRAMES = 22;
/** Straight rails are 2 tiles long; the rail layers in the game's draw order, bottom first. */
const RAIL_LENGTH = 2;
const RAIL_LAYERS = /** @type {const} */ (["rail-stone-path", "rail-stone-path-inside", "rail-ties", "rail-backplates", "rail-metals"]);

/**
 * The traveller with the ground point at (x, y): the game's character running, or a tank for a
 * vehicle (standing still, as the tank's tracks are not animated here).
 * @param {Painter} painter
 * @param {number} x
 * @param {number} y
 * @param {number} alpha
 * @param {number} walk strides since the start
 * @param {boolean} south
 */
function traveller(painter, x, y, alpha, walk, south) {
  if (alpha <= 0) return;
  const facing = south ? "south" : "north", at = { x, y, alpha };
  if (state.traveller === "vehicle") {
    painter.sheet(vanilla[`tank-shadow-${facing}`], 0, at);
    painter.sheet(vanilla[`tank-turret-shadow-${facing}`], 0, at);
    painter.sheet(vanilla[`tank-${facing}`], 0, at);
    painter.sheet(vanilla[`tank-mask-${facing}`], 0, { ...at, tint: PLAYER_COLOR });
    painter.sheet(vanilla[`tank-turret-${facing}`], 0, at);
    painter.sheet(vanilla[`tank-turret-mask-${facing}`], 0, { ...at, tint: PLAYER_COLOR });
    return;
  }
  const frame = Math.floor(walk * RUN_FRAMES);
  painter.sheet(vanilla[`character-shadow-${facing}`], frame, at);
  painter.sheet(vanilla[`character-${facing}`], frame, at);
  painter.sheet(vanilla[`character-mask-${facing}`], frame, { ...at, tint: PLAYER_COLOR });
}

/**
 * A carriage from `front` to `rear` on lane x: the game's locomotive or cargo wagon, facing the
 * way it drives (north when leaving, south when arriving).
 * @param {Painter} painter
 * @param {Carriage} c
 */
function carriage(painter, c) {
  const at = { x: c.x, y: (c.front + c.rear) / 2 };
  if (c.loco) {
    const facing = c.out ? "south" : "north";
    painter.sheet(vanilla[`locomotive-shadow-${facing}`], 0, at);
    painter.sheet(vanilla[`locomotive-${facing}`], 0, at);
    painter.sheet(vanilla[`locomotive-mask-${facing}`], 0, { ...at, tint: LOCOMOTIVE_COLOR });
  } else {
    painter.sheet(vanilla["cargo-wagon-shadow"], 0, at);
    painter.sheet(vanilla["cargo-wagon"], 0, at);
    painter.sheet(vanilla["cargo-wagon-mask"], 0, { ...at, tint: WAGON_COLOR });
  }
}

/**
 * Straight north-south rails along each lane, across the whole view, layer by layer as the game draws them.
 * @param {Painter} painter
 * @param {number[]} lanes
 */
function railTracks(painter, lanes) {
  const first = Math.floor(BOUNDS.top / RAIL_LENGTH) * RAIL_LENGTH - RAIL_LENGTH;
  for (const layer of RAIL_LAYERS) {
    for (const x of lanes) {
      for (let y = first; y <= BOUNDS.bottom + RAIL_LENGTH; y += RAIL_LENGTH) painter.sheet(vanilla[layer], 0, { x, y });
    }
  }
}

/**
 * The construction progress bar (scripts/construction.lua): BAR_WIDTH wide, BAR_OFFSET south.
 * @param {Painter} painter
 * @param {number} fraction
 */
function progressBar(painter, fraction) {
  const { BAR_WIDTH: width, BAR_OFFSET: y } = SCRIPTS.construction, x = -width / 2;
  painter.shape()
    .rect(x - 0.12, y - 0.12, width + 0.24, 0.59).fill({ color: rgbNumber([0.06, 0.06, 0.06]), alpha: 0.85 })
    .rect(x, y, width * fraction, 0.35).fill(rgbNumber([0.12, 0.78, 0.94]));
}

/** @param {Painter} painter */
function drawScene(painter) {
  const { phase, progress } = buildView(state);
  const model = PHASE_MODEL[phase];
  const complete = isComplete(state);
  const frozen = complete && state.gate === "frozen";
  const rails = complete && state.rails !== "off" ? state.rails : null;
  const look = complete && !frozen ? gateLook(state) : { alpha: 0 };
  const t = veilTime(state);
  if (ui.night.value) painter.night = NIGHT;
  if (ui.grass.value) painter.image(grass, BOUNDS);
  else painter.fill([0.17, 0.17, 0.18]);
  if (rails) {
    const lanes = trainLanes(state);
    railTracks(painter, [...new Set([lanes.depart, lanes.arrive])]);
  }
  if (ui.shadow.value) sheet(painter, model, "shadow");
  sheet(painter, model, frozen ? "frost" : rails ? `main-${rails}` : "main");
  if (frozen && rails) sheet(painter, model, `frozen-ramp-${rails}`);
  if (rails === "double") sheet(painter, model, "chevrons-right");
  /** @param {string} layer */
  const lamps = (layer) => {
    if (!complete || frozen || !ui.lights.value) return;
    sheet(painter, model, layer, 0, { tint: ui.red.value ? LAMP.red : LAMP.cyan });
    sheet(painter, model, layer.replace("lights", "locks"));
  };
  lamps(rails ? `glow-lights-${rails}` : "glow-lights");
  if (complete) veilPart(painter, "back", look, t);
  const pose = transferPose(state);
  if (pose) traveller(painter, 0, pose.y, pose.alpha, pose.walk, pose.south ?? false);
  const train = rails && !frozen ? trainView(state) : null;
  if (train) for (const car of train.cars) carriage(painter, car);
  if (complete) sheet(painter, model, frozen ? "top-frozen" : "top");
  lamps("glow-lights-high");
  // The front veil, over every entity, then the burst, passage, and splashes over it.
  if (complete) veilPart(painter, "front", look, t);
  if (look.burst !== undefined) painter.sheet(burstSheet, look.burst, { y: VEIL_DY });
  const passage = models.stargate.sheets["glow-passage"];
  if (pose?.passage !== undefined && passage) {
    sheet(painter, "stargate", "glow-passage", Math.max(0, Math.min(passage.meta.frame_count - 1, pose.passage)));
  }
  if (train) {
    for (const splash of train.splashes) sheet(painter, "stargate", "glow-splash", splash.frame, { x: splash.x });
    for (const light of train.lights) painter.light(light);
  }
  const light = veilLight(state);
  if (light) painter.light(light);
  if (progress !== null) progressBar(painter, progress);
}

function refresh() {
  if (!ui) return;
  const finished = isComplete(state);
  ui.phase.value = state.phase;
  ui.phase.setCleared(state.building !== null);
  ui.build.setActive(state.building !== null);
  ui.gate.value = state.gate;
  ui.gate.setDisabled(!finished);
  ui.gate.setCleared(!finished);
  ui.travel.transfer.setDisabled(!finished || state.gate === "frozen");
  ui.travel.trainIn.setDisabled(!finished || state.gate === "frozen" || state.rails === "off");
  ui.travel.trainOut.setDisabled(!finished || state.gate === "frozen" || state.rails === "off");
  ui.rails.setDisabled(!finished);
}

void startEmulator({
  title: "Stargate",
  bounds: BOUNDS,
  sounds,
  renderCommand: "node render.mjs stargate-site stargate-stage1 stargate-stage2 stargate-stage3 stargate-stage4 stargate-stage5 stargate stargate-ruin",

  async load() {
    const [burst] = await Promise.all([
      loadBurst(),
      ...(/** @type {[ModelName, [string, string[]]][]} */ (Object.entries(GAME_SHEETS))).map(async ([name, [prefix, layers]]) => {
        models[name] = await loadModel({ model: name, prefix: `stargate/graphics/entity/${prefix}`, layers, data: SHEET_DATA });
      })
    ]);
    state = createModel(burst);
    grass = await floorTexture("grass", BOUNDS);
    vanilla = await loadVanilla(VANILLA);
  },

  controls(panel) {
    const construction = panel.section("Construction");
    const phase = construction.choice({
      label: "Phase",
      options: [{ value: "site", label: "Site" }, { value: "stage1", label: "2" }, { value: "stage2", label: "3" },
        { value: "stage3", label: "4" }, { value: "stage4", label: "5" }, { value: "stage5", label: "6" },
        { value: "finished", label: "Finished" }, { value: "ruin", label: "Destroyed" }],
      value: state.phase,
      onChange: (value) => { setPhase(state, value); refresh(); }
    });
    const gate = panel.quick().choice({
      options: [{ value: "closed", label: "Closed" }, { value: "frozen", label: "Frozen" }, { value: "activating", label: "Activate", title: "Plays the opening; press again to replay" },
        { value: "active", label: "Active" }, { value: "closing", label: "Shut down" }],
      value: state.gate,
      onChange: (value) => { setGate(state, value); refresh(); }
    });
    const travelSection = panel.section("Travel");
    const traveller = travelSection.choice({
      label: "Traveller (sets the crossing sound)",
      options: [{ value: "person", label: "Person" }, { value: "vehicle", label: "Vehicle" }],
      value: state.traveller,
      onChange: (value) => { state.traveller = value; }
    });
    const travel = panel.quick().actions({
      transfer: { label: "Walk through", onClick: () => startTransfer(state) },
      trainIn: { label: "Train leaves", onClick: () => startTrain(state, "in") },
      trainOut: { label: "Train arrives", onClick: () => startTrain(state, "out") }
    });
    const station = panel.section("Train station");
    const rails = panel.quick().choice({
      options: [{ value: "off", label: "None" }, { value: "single", label: "One track" }, { value: "double", label: "Two tracks" }],
      value: state.rails,
      onChange: (value) => { state.rails = value; refresh(); }
    });
    const { build } = panel.quick().actions({
      build: { label: "Build", title: "Plays the construction timeline", onClick: () => { startBuild(state); refresh(); } }
    });
    // Tiles a second, up to the game's MAX_SPEED; km/h is tiles a second times 3.6.
    const trainSpeed = station.slider({ label: "Train speed", min: 3, max: SCRIPTS.railway.MAX_SPEED * 60, step: 1, value: state.trainSpeed,
      format: (v) => `${v} tiles/s (${Math.round(v * 3.6)} km/h)`, onChange: (v) => { state.trainSpeed = v; } });
    const trainCars = station.slider({ label: "Carriages", min: 1, max: 12, step: 1, value: state.trainCars, onChange: (v) => { state.trainCars = v; } });
    const scene = panel.section("Scene");
    ui = { phase, build, gate, traveller, travel, rails, trainSpeed, trainCars,
      night: scene.toggle({ label: "Night", value: false }),
      grass: scene.toggle({ label: "Grass", value: true }),
      shadow: scene.toggle({ label: "Shadow", value: true }),
      lights: scene.toggle({ label: "Lights", value: true }),
      red: scene.toggle({ label: "Short of power", value: false, title: "Status lamps turn red" }) };
    refresh();
  },

  start() {
    if (params.has("activate") || params.has("kawoosh")) setGate(state, "activating");
  },

  update(clock) {
    const before = `${state.gate}|${state.phase}|${state.building}`;
    update(state, clock.time);
    if (`${state.gate}|${state.phase}|${state.building}` !== before) refresh();
    sounds.playAll(state.sounds.splice(0));
  },

  draw: drawScene,

  status: () => status(state),

  capture() {
    const meta = models.stargate.meta;
    return {
      meta,
      periods: { active: meta.sheets["glow-veil-front"]?.frame_count ?? 48, activating: state.burst.frameCount, closing: 18 },
      // Recordings sample exact game frames, with the same layers and tints as the live view. Flags
      // (`active@night,double`) set the scene; without them the panel's choices stay.
      show(variant, index) {
        const { name, flags } = parseVariant(variant);
        const rails = flags.has("double") ? "double" : flags.has("single") ? "single" : state.rails;
        state = Object.assign(createModel(state.burst), { random: seeded(1), rails });
        if (flags.has("night")) ui.night.value = true;
        setGate(state, /** @type {GateState} */ (name), 0);
        state.sounds.length = 0;
        return index / meta.fps;
      },
      extras: {
        // The burst alone on a transparent canvas, for alpha measurements (stargate/docs/kawoosh.md).
        showBurst(painter, frame = 0) {
          painter.sheet(burstSheet, frame, { y: VEIL_DY });
        }
      }
    };
  }
});
