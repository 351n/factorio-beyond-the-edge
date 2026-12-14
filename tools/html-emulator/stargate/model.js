// The Stargate's state over time: construction, the gate's states, a walk through, and a train
// through a station gate, as scripts/gate.lua, transfer.lua, and railway.lua run them, with their
// constants from game-data.json. The opening uses the burst timing from kawoosh.json.
// Time is in game seconds. No DOM or Pixi here: tests run it in Node.
/** @import { LightOptions, Rgb, SoundEvent } from "../common/types.ts" */
/** @import { Carriage, GateLook, GateState, Phase, Rails, Train, Transfer, TransferPose, Traveller, TravellerSplash } from "./types.ts" */
import { rgb, sheetData } from "../common/game-data.js";
import { frameAt, smoothstep } from "../common/math.js";
import data from "./game-data.json" with { type: "json" };

export const SCRIPTS = data.scripts;
export const PROTOTYPES = data.prototypes;
export const SHEET_DATA = sheetData(data.sheets);
const G = SCRIPTS.gate, T = SCRIPTS.transfer, RW = SCRIPTS.railway;

export const RING_Z = G.RING_Z;
/** Projected height per tile of height: the sprites' camera looks down at 50°. */
export const COT = 1 / SCRIPTS.charge_arcs.slope;
export const VEIL_DY = SCRIPTS.entities.VEIL_DY;
/** The construction timeline compresses the game's build_ticks (a minute) into 9 seconds. */
export const BUILD_SECONDS = 9;
export const STAGES = /** @type {const} */ (["site", "stage1", "stage2", "stage3", "stage4", "stage5"]);
/** @type {Record<"cyan" | "red", Rgb>} */
export const LAMP = { cyan: rgb(SCRIPTS.entities.LAMP_TINTS.cyan.map((v) => v / 255), "cyan"), red: rgb(SCRIPTS.entities.LAMP_TINTS.red.map((v) => v / 255), "red") };
/** The opening's veil loop and shutdown: frames per second. */
export const VEIL_FPS = SCRIPTS.entities.VEIL_FRAMES / SCRIPTS.entities.VEIL_TICKS * 60;
/** The closing veil's fade (gate.lua FADE_TICKS), in seconds. */
export const CLOSING_SECONDS = G.FADE_TICKS / 60;
/** `utility/light_medium` is 300 px at 32 px a tile: 9.375 tiles across at scale 1. */
const LIGHT_MEDIUM_TILES = 9.375;

// The trip (scripts/transfer.lua): a glow the traveller's shape fades where it went in, it waits
// TRANSIT_TICKS, then the glow shines ARRIVAL_TICKS at the partner and fades on it; the traveller
// appears where he vanished, ARRIVAL_DY in front of the ring, and drives or runs
// EXIT_DISTANCE out at DRIVE_SPEED.
export const TRIP_SECONDS = T.TRANSIT_TICKS / 60;
export const ARRIVAL_SECONDS = T.ARRIVAL_TICKS / 60;
export const ARRIVE_AT = G.ARRIVAL_DY;
/** Where he vanishes, as he walks in: where he appears at the other end (Gate entry_front). */
const VANISH_Y = RING_Z + ARRIVE_AT;
export const RUN_SPEED = T.DRIVE_SPEED * 60;
// Stand-ins: the engineer walks in at 2.2 tiles a second from 5 tiles out.
const WALK_SPEED = 2.2, WALK_FROM = 5;

// Trains (scripts/railway.lua). Stand-ins: a carriage 5.2 tiles long, starting 4 tiles beyond the
// gate's edge, and stopping 0.6 inside it while the gate is closed.
export const TRAIN = { spacing: RW.EASE_LENGTH, length: 5.2, height: 1.6, start: RW.EDGE + 4, hold: 4.6 };
export const SPLASH_SECONDS = RW.SPLASH_TICKS / 60;
/** The splash light (railway.lua `splash`): light_medium at scale 3.5, for 48 ticks. */
/**
 * The traveller's glow (transfer.lua glow_shape) for the emulator's two travellers: the tall sprite
 * (2 by 4 tiles) at half the character's 1.6-tile selection box, lifted a tile; the round one (4
 * tiles) at 0.45 times the tank's 2.6-tile box plus 0.2. Fades as lights of FADE_INTENSITY end after
 * FADE_TICKS; shines at ARRIVAL_INTENSITY while arriving.
 */
const GLOW = {
  person: { size: 2 * 0.8, height: 4 * 0.8, lift: -1, scaleX: 1.3 / 3.8, scaleY: 1.6 * 1.8 / 7.75 },
  vehicle: { size: 4 * (2.6 * 0.45 + 0.2), height: 4 * (2.6 * 0.45 + 0.2), lift: 0, scaleX: 2.6 * 1.2 / 3.8, scaleY: 2.6 / 7.75 }
};
const FADE_TICKS = [23, 45, 68], FADE_INTENSITY = 0.35, ARRIVAL_INTENSITY = 0.6;
const GLOW_COLOR = /** @type {Rgb} */ ([0.35, 0.85, 1]);

/**
 * The glow at ground point y, `ticks` into its fade (or shining, with `ticks` null).
 * @param {State} state
 * @param {number} y
 * @param {number | null} ticks
 * @returns {LightOptions}
 */
function glow(state, y, ticks) {
  const { size, height, lift } = GLOW[state.traveller];
  const intensity = ticks === null ? ARRIVAL_INTENSITY : FADE_TICKS.filter((end) => ticks < end).length * FADE_INTENSITY;
  return { x: 0, y: y + lift, size, height, intensity, color: GLOW_COLOR };
}

/**
 * The trains' splash shrunk to the traveller (transfer.lua `splash`), from its brightest frame, `ticks`
 * after he vanished or appeared at ground point y; null once it has played.
 * @param {State} state
 * @param {number} y
 * @param {number} ticks
 * @returns {TravellerSplash | null}
 */
function travellerSplash(state, y, ticks) {
  const { SPLASH_FRAMES, SPLASH_TICKS, SPLASH_PEAK_TICKS } = RW;
  // Played SPLASH_STRETCH times slower than a carriage's, for a longer afterglow.
  const stretched = ticks / T.SPLASH_STRETCH;
  if (ticks < 0 || stretched >= SPLASH_TICKS - SPLASH_PEAK_TICKS) return null;
  const { lift, scaleX, scaleY } = GLOW[state.traveller];
  return { y: y + lift, scaleX, scaleY, frame: Math.floor((stretched + SPLASH_PEAK_TICKS) * SPLASH_FRAMES / SPLASH_TICKS) };
}

const SPLASH_LIGHT = { scale: 3.5, intensity: 0.9, color: /** @type {Rgb} */ ([0.3, 0.85, 1]), ticks: 48 };

/** @typedef {{ frameCount: number, fps: number, veilAlpha: readonly number[] }} Burst */

/** @param {Burst} burst the opening's timing and veil handover */
export function createModel(burst) {
  return {
    burst,
    time: 0,
    /** @type {Phase} */ phase: "finished",
    /** @type {GateState} */ gate: "closed",
    gateSince: 0,
    /** When the open veil's loop started: it keeps rippling while it fades out. */
    veilSince: 0,
    /** @type {number | null} */ building: null,
    /** @type {Transfer | null} */ transfer: null,
    /** @type {Train | null} */ train: null,
    /** @type {Rails} */ rails: "off",
    /** @type {Traveller} */ traveller: "person",
    /** Tiles a second; the game's default SPEED is 0.3 tiles a tick. */
    trainSpeed: RW.SPEED * 60,
    trainCars: 4,
    /** @type {SoundEvent[]} */ sounds: [],
    random: Math.random
  };
}
/** @typedef {ReturnType<typeof createModel>} State */

/**
 * Plays a sound prototype: one of its variations at random, at its volume.
 * @param {State} state
 * @param {keyof typeof PROTOTYPES.sounds} name
 */
function sound(state, name) {
  const { files, volume } = PROTOTYPES.sounds[name];
  const file = files[Math.floor(state.random() * files.length)];
  if (file) state.sounds.push({ file, volume });
}

/** @param {GateState} gate */
const isOpen = (gate) => gate === "activating" || gate === "active";

/**
 * The game's open and close sounds, as the veil forms and collapses.
 * @param {State} state
 * @param {GateState} gate
 * @param {number} [at]
 */
export function setGate(state, gate, at = state.time) {
  if (gate === "activating" || (gate === "active" && !isOpen(state.gate))) sound(state, "open");
  if (!isOpen(gate) && isOpen(state.gate)) sound(state, "close");
  if (gate === "active" && state.gate !== "active") state.veilSince = at;
  state.gate = gate;
  state.gateSince = at;
}

/** @param {State} state @param {Phase} phase */
export function setPhase(state, phase) {
  state.building = null;
  state.phase = phase;
  state.transfer = null;
  setGate(state, "closed");
}

/** @param {State} state */
export function startBuild(state) {
  state.building = state.time;
  state.transfer = null;
}

/** @param {State} state */
export function isComplete(state) {
  return state.phase === "finished" && state.building === null;
}

/** @param {State} state */
export function startTransfer(state) {
  state.transfer = { at: state.time };
}

/** @param {State} state @param {"in" | "out"} only */
export function startTrain(state, only) {
  state.train = { at: state.time, gone: [], flash: [], come: [], only, travel: 0, last: state.time };
}

/**
 * Advances the model to `time` (game seconds), playing sounds on the way.
 * @param {State} state
 * @param {number} time
 */
export function update(state, time) {
  const dt = Math.max(0, time - state.time);
  state.time = time;
  if (state.building !== null && time - state.building >= BUILD_SECONDS) {
    state.building = null;
    state.phase = "finished";
    setGate(state, "closed", time);
  }
  const since = time - state.gateSince;
  if (state.gate === "activating" && frameAt(since, state.burst.fps) >= state.burst.frameCount) {
    setGate(state, "active", state.gateSince + state.burst.frameCount / state.burst.fps);
  }
  if (state.gate === "closing" && since >= CLOSING_SECONDS) setGate(state, "closed", state.gateSince + CLOSING_SECONDS);
  if (state.transfer) updateTransfer(state);
  if (state.train) updateTrain(state, dt);
}

/**
 * How the veil looks now.
 * @param {State} state
 * @returns {GateLook}
 */
export function gateLook(state) {
  if (!isComplete(state)) return { alpha: 0 };
  const since = state.time - state.gateSince;
  switch (state.gate) {
    case "activating": {
      const { fps, frameCount, veilAlpha } = state.burst;
      const burst = Math.min(frameCount - 1, frameAt(since, fps));
      return { alpha: Math.min(1, since / 0.35), burst, veilAlpha: veilAlpha[burst] ?? 0 };
    }
    case "active": return { alpha: 1 };
    case "closing": return { alpha: 1, veilAlpha: closingAlpha(since) };
    default: return { alpha: 0 };
  }
}

/** The veil loop's time: the loop restarts when the gate opens and runs on while it fades. @param {State} state */
export function veilTime(state) {
  return state.gate === "active" || state.gate === "closing" ? state.time - state.veilSince : state.time;
}

/**
 * How much of the veil and its light is left while it dissolves (gate.lua Gate.fade_veils): the
 * open veil, still rippling, fades out eased over FADE_TICKS.
 * @param {number} closing seconds
 */
export function closingAlpha(closing) {
  return 1 - smoothstep(Math.min(1, closing / CLOSING_SECONDS));
}

/**
 * The veil's light (gate.lua veil_glow): it crests as the aperture fills, then eases into the steady
 * pool, at RING_Z - VEIL_LIGHT_UP. Only while the gate is open.
 * @param {State} state
 * @returns {LightOptions | null}
 */
export function veilLight(state) {
  if (!isComplete(state) || !(isOpen(state.gate) || state.gate === "closing")) return null;
  const { scale, intensity: steady, color } = G.VEIL_LIGHT;
  let intensity = steady;
  if (state.gate === "closing") {
    intensity = steady * closingAlpha(state.time - state.gateSince);
  } else if (state.gate === "activating") {
    const t = (state.time - state.gateSince) * 60;
    const crest = 0.8 * G.VEIL_FORM_TICKS, peak = 0.7;
    intensity = t <= crest ? peak * smoothstep(t / crest) : peak + (steady - peak) * smoothstep((t - crest) / (G.VEIL_LIGHT_STEADY - crest));
  }
  return { x: 0, y: RING_Z - G.VEIL_LIGHT_UP, size: LIGHT_MEDIUM_TILES * scale, intensity, color: rgb(color, "VEIL_LIGHT") };
}

// --- a walk through: the engineer walks north into the portal and comes out of the partner.
/** @param {State} state */
function updateTransfer(state) {
  const transfer = state.transfer;
  if (!transfer) return;
  const t = state.time - transfer.at;
  const y = RING_Z + WALK_FROM - t * WALK_SPEED;
  const open = state.gate === "active" || state.gate === "activating";
  if (!open || !isComplete(state)) {
    if (y < -8) state.transfer = null;
    return;
  }
  if (y > VANISH_Y) return;
  const after = (VANISH_Y - y) / WALK_SPEED;
  // A random splash with a carriage's whoosh as he vanishes, and again as he appears at the partner.
  const cross = () => {
    sound(state, state.traveller === "person" ? "person" : "vehicle");
    sound(state, "wagon");
  };
  if (!transfer.departed) { transfer.departed = true; cross(); }
  if (after >= TRIP_SECONDS + ARRIVAL_SECONDS && !transfer.arrived) { transfer.arrived = true; cross(); }
  const run = (after - TRIP_SECONDS - ARRIVAL_SECONDS) * RUN_SPEED;
  if (run > T.EXIT_DISTANCE + 2) state.transfer = null;
}

/**
 * Where the traveller is now.
 * @param {State} state
 * @returns {TransferPose | null}
 */
export function transferPose(state) {
  const transfer = state.transfer;
  if (!transfer || !isComplete(state) || state.gate === "frozen") return null;
  const t = state.time - transfer.at;
  const y = RING_Z + WALK_FROM - t * WALK_SPEED;
  if (state.gate !== "active" && state.gate !== "activating") return { y, alpha: 1, walk: t * 2.5, label: "Gate closed: nothing happens" };
  if (y > VANISH_Y) return { y, alpha: 1, walk: t * 2.5, label: "Walking into the portal…" };
  const after = (VANISH_Y - y) / WALK_SPEED;
  // Departure: he fades into the veil, leaving a fading glow his shape.
  if (after < TRIP_SECONDS) {
    return { y: VANISH_Y, alpha: Math.max(0, 1 - after * 6), walk: t * 2.5, glow: glow(state, VANISH_Y, after * 60),
      splash: travellerSplash(state, VANISH_Y, after * 60),
      label: "In transit… (the gate he left)" };
  }
  // Arrival at the partner: the glow shines where he will step out.
  const arrived = after - TRIP_SECONDS;
  if (arrived < ARRIVAL_SECONDS) {
    return { y: RING_Z, alpha: 0, walk: 0, glow: glow(state, RING_Z + ARRIVE_AT, null), label: "Arriving at the paired gate…" };
  }
  const run = (arrived - ARRIVAL_SECONDS) * RUN_SPEED;
  const out = RING_Z + ARRIVE_AT + Math.min(run, T.EXIT_DISTANCE);
  return { y: out, alpha: 1, walk: run < T.EXIT_DISTANCE ? t * 5 : 0, south: true, glow: glow(state, out, (arrived - ARRIVAL_SECONDS) * 60),
    splash: travellerSplash(state, RING_Z + ARRIVE_AT, (arrived - ARRIVAL_SECONDS) * 60),
    label: "Arrived: runs out of the paired gate" };
}

// --- trains (scripts/railway.lua): carriages driven north up the departure lane, each vanishing
// behind the veil with a splash and the wagon sound; at the partner (this gate standing in for it)
// each appears on the arrival lane with a splash and the same sound. The train body starts on each
// side with the first carriage, and its loop replays every BODY_TICKS until the last has gone. `only` shows one side: "in" (leaving) or "out" (arriving).

/** @param {State} state */
export function trainLanes(state) {
  return state.rails === "single" ? RW.LAYOUTS.single : RW.LAYOUTS.right;
}

/**
 * @param {State} state
 * @param {number} dt seconds
 */
function updateTrain(state, dt) {
  const tr = state.train;
  if (!tr) return;
  if (state.rails === "off" || state.gate === "frozen") { state.train = null; return; }
  const now = state.time, speed = state.trainSpeed, count = state.trainCars;
  const leaves = tr.only !== "out", arrives = tr.only !== "in";
  const step = dt * speed;
  tr.travel = state.gate === "active" ? (tr.travel ?? 0) + step : Math.min(TRAIN.hold, (tr.travel ?? 0) + step);
  const front0 = TRAIN.start - tr.travel;
  for (let i = 0; i < count; i++) {
    const front = front0 + i * TRAIN.spacing, rear = front + TRAIN.length;
    // Each splash peaks SPLASH_PEAK_TICKS after it starts: the departing one when the carriage is
    // seen to vanish (DEPART_LEAD_TICKS after its centre passes the ring), the arriving one when
    // its rear passes and it is sent.
    if ((front + rear) / 2 <= RING_Z + speed * RW.DEPART_LEAD_TICKS / 60 && tr.flash[i] === undefined) {
      tr.flash[i] = now;
      if (leaves) { sound(state, "wagon"); if (i === 0) sound(state, "train-body"); }
    }
    if (rear <= RING_Z + speed * RW.SPLASH_PEAK_TICKS / 60 && tr.come[i] === undefined) {
      tr.come[i] = now;
      if (arrives) { sound(state, "wagon"); if (i === 0) sound(state, "train-body"); }
    }
    if (rear <= RING_Z) tr.gone[i] ??= now;
  }
  const started = tr.come[0] ?? tr.flash[0];
  if (started !== undefined && tr.gone[count - 1] === undefined) {
    tr.body ??= started;
    if (now - tr.body >= RW.BODY_TICKS / 60) {
      tr.body = now;
      if (leaves) sound(state, "train-body-loop");
      if (arrives) sound(state, "train-body-loop");
    }
  }
  const last = tr.gone[count - 1];
  if (last !== undefined && now - last > (arrives ? 2.5 : SPLASH_SECONDS)) state.train = null;
}

/**
 * The carriages, splashes, and splash lights now.
 * @param {State} state
 */
export function trainView(state) {
  const tr = state.train;
  /** @type {Carriage[]} */
  const cars = [];
  /** @type {{ x: number, frame: number }[]} */
  const splashes = [];
  /** @type {LightOptions[]} */
  const lights = [];
  if (!tr || state.rails === "off") return { cars, splashes, lights, label: "" };
  const now = state.time, speed = state.trainSpeed, count = state.trainCars, lanes = trainLanes(state);
  const leaves = tr.only !== "out", arrives = tr.only !== "in";
  const front0 = TRAIN.start - (tr.travel ?? 0);
  let departed = 0;
  /** @param {number | undefined} at @param {number} x */
  const splash = (at, x) => {
    if (at === undefined || now - at >= SPLASH_SECONDS) return;
    splashes.push({ x, frame: Math.floor((now - at) * 60 * RW.SPLASH_FRAMES / RW.SPLASH_TICKS) });
    if ((now - at) * 60 < SPLASH_LIGHT.ticks) {
      lights.push({ x, y: RW.RING_PLANE - G.VEIL_LIGHT_UP, size: LIGHT_MEDIUM_TILES * SPLASH_LIGHT.scale, intensity: SPLASH_LIGHT.intensity, color: SPLASH_LIGHT.color });
    }
  };
  for (let i = 0; i < count; i++) {
    const front = front0 + i * TRAIN.spacing, rear = front + TRAIN.length;
    if (leaves) splash(tr.flash[i], lanes.depart);
    if (arrives) splash(tr.come[i], lanes.arrive);
    if (rear <= RING_Z) departed++;
    else if (leaves) cars.push({ x: lanes.depart, front, rear, loco: i === 0 });
  }
  // Arrival: carriage i appears behind the veil once sent (front at ARRIVAL_END, the hidden
  // rails' end), coupled one spacing behind the one before, and drives south.
  const first = tr.gone[0];
  for (let i = 0; i < count; i++) {
    if (tr.gone[i] === undefined || first === undefined || !arrives) continue;
    const front = RW.ARRIVAL_END + (now - first) * speed - i * TRAIN.spacing;
    if (front < 16) cars.push({ x: lanes.arrive, front: front + TRAIN.length, rear: front, loco: i === 0, out: true });
  }
  const label = state.gate !== "active" && departed === 0 ? "Train waits at the station until the gate opens"
    : !leaves ? "Train arriving from the paired gate"
    : departed < count ? `Train passing: ${departed} of ${count} carriages through` : "Train arriving at the paired gate (shown here)";
  return { cars, splashes, lights, label };
}

/**
 * The construction model shown now, and the build's progress while the timeline runs.
 * @param {State} state
 * @returns {{ phase: Phase, progress: number | null }}
 */
export function buildView(state) {
  if (state.building === null) return { phase: state.phase, progress: null };
  const f = Math.min(1, (state.time - state.building) / BUILD_SECONDS);
  return { phase: STAGES[Math.min(STAGES.length - 1, Math.floor(f * STAGES.length))] ?? "site", progress: f };
}

/** @param {State} state */
export function status(state) {
  const { phase, progress } = buildView(state);
  const stage = STAGES.indexOf(/** @type {typeof STAGES[number]} */ (phase)) + 1;
  if (progress !== null) return `Building… ${Math.round(progress * 100)}% (phase ${stage} of ${PROTOTYPES.stages}; ${PROTOTYPES.build_ticks / 60} s in game)`;
  if (state.phase === "ruin") return "Remnants of a destroyed gate";
  if (state.phase !== "finished") return `Construction ${state.phase === "site" ? `site (phase 1 of ${PROTOTYPES.stages})` : `phase ${stage} of ${PROTOTYPES.stages}`}`;
  const pose = transferPose(state);
  if (pose) return pose.label;
  if (state.train) return trainView(state).label;
  return { frozen: "Frozen: unheated on Aquilo", closed: "Closed: unpaired, off, or unpowered", activating: "Opening…",
    active: "Open: 1 GW, walk through to travel", closing: "Shutting down…" }[state.gate];
}
