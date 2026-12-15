// Warp Drive emulator: the view over model.js. The hull, lamps, overlays, shockwaves, anomalies,
// streaks, lightning clouds, and sounds follow the game (game-data.json). The arc and lightning
// bolts are vanilla engine graphics, drawn here as stand-in jagged lines.
/** @import { Model, Point, Rgb } from "../common/types.ts" */
/** @import { Painter } from "../common/painter.js" */
/** @import { Action, Choice, Slider, Toggle } from "../common/ui.js" */
/** @import { Texture } from "pixi.js" */
/** @import { Drive, State } from "./model.js" */
import { loadFloor, loadModel } from "../common/assets.js";
import { SoundBank } from "../common/audio.js";
import { starsTexture } from "../common/ground.js";
import { seeded } from "../common/math.js";
import { startEmulator } from "../common/shell.js";
import { PROTOTYPES, SHEET_DATA, anomalyLook, arcLight, createModel, interrupt, overlays, ringLook, setDrive, status,
  streakLook, strikeLook, update } from "./model.js";

// The view in tiles from the drive's centre; the platform floor (sprites/platform.webp) covers 20 by 16 tiles of it, space the rest.
// Wide margins of space around the platform show the warp field's nebulas and streaks.
const BOUNDS = { left: -16, top: -18, right: 16, bottom: 18 };
const P = PROTOTYPES;
const LAMP_SPEED = SHEET_DATA["warp-drive-lamps"]?.animation_speeds[0] ?? 0.0625;
// Stand-in colours for the engine's arc beam and lightning bolt.
/** @type {Rgb} */
const ARC_BLUE = [150 / 255, 210 / 255, 1];
/** @type {Rgb} */
const BOLT_BLUE = [170 / 255, 200 / 255, 1];

const sounds = new SoundBank("warp-drive/resources/audio", [P.sounds.activation, P.sounds.deactivation, P.hum.file,
  ...P.sounds.background, ...P.sounds.buzz, ...P.sounds.failed]);
// Detector power starts full, so Tachyon detection shows the glow at its brightest.
let state = Object.assign(createModel(seeded(Date.now()), BOUNDS), { detector: 1 });
/** @type {Model} */
let drive;
/** @type {Model} */
let field;
/** @type {Awaited<ReturnType<typeof loadFloor>>} */
let platform;
/** @type {Texture} */
let stars;
/** @type {{ drive: Choice<Drive>, actions: Record<"charge" | "abort" | "disengage", Action>, detector: Slider,
 *   level: Choice<"1" | "2" | "3" | "4">, field: Toggle, shadow: Toggle }} */
let ui;
/** @type {{ sound: import("../common/types.ts").SoundHandle, volume: number } | null} */
let hum = null;

/** @param {Drive} next */
function changeDrive(next) {
  setDrive(state, next);
  refresh();
}

function refresh() {
  ui.drive.value = state.drive;
  ui.drive.setCleared(state.drive === "charging");
  ui.actions.charge.setActive(state.drive === "charging");
  ui.actions.abort.setDisabled(state.drive !== "charging");
  ui.actions.disengage.setDisabled(state.drive !== "warp");
}

/** @param {number} seed */
function rng(seed) {
  let s = Math.floor(seed) % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** @param {Rgb} c */
const hex = (c) => (Math.round(c[0] * 255) << 16) | (Math.round(c[1] * 255) << 8) | Math.round(c[2] * 255);

/**
 * A jagged bolt from a to b (screen tiles), with a new shape every two ticks.
 * @param {Painter} painter
 * @param {Point} a
 * @param {Point} b
 * @param {number} seed
 * @param {number} width
 * @param {number} alpha
 * @param {Rgb} color
 * @param {number} jitter
 */
function bolt(painter, a, b, seed, width, alpha, color, jitter) {
  const r = rng(seed);
  const segments = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.25));
  const nx = -(b[1] - a[1]), ny = b[0] - a[0], len = Math.hypot(nx, ny) || 1;
  /** @type {number[]} */
  const points = [a[0], a[1]];
  for (let i = 1; i < segments; i++) {
    const t = i / segments, o = (r() - 0.5) * 2 * jitter * Math.sin(Math.PI * t) * Math.min(3, len);
    points.push(a[0] + (b[0] - a[0]) * t + nx / len * o, a[1] + (b[1] - a[1]) * t + ny / len * o);
  }
  points.push(b[0], b[1]);
  const shape = painter.shape("add");
  for (const [w, a2, c] of /** @type {[number, number, Rgb][]} */ ([[width * 4, alpha * 0.25, color], [width * 1.6, alpha * 0.7, color], [width * 0.6, alpha, [1, 1, 1]]])) {
    shape.poly(points, false).stroke({ width: w, color: hex(c), alpha: a2, join: "round", cap: "round" });
  }
}

/**
 * @param {Painter} painter
 * @param {State} s
 */
function drawScene(painter, s) {
  const now = s.now, f = field.sheets, d = drive.sheets;
  painter.image(stars, BOUNDS);
  if (ui.field.value) for (const a of s.anomalies) {
    const look = anomalyLook(s, a);
    if (look.alpha > 0.003) painter.sheet(f.anomaly, look.frame, look);
  }
  painter.image(platform.texture, platform.rect);
  if (ui.shadow.value) painter.sheet(d.shadow, 0);
  painter.sheet(d.main, 0);
  const o = overlays(s);
  painter.sheet(d.interior, o.interior);
  painter.sheet(d[o.glow], o.frame, o.tint ? { tint: o.tint } : {});
  painter.sheet(d.lamps, now * LAMP_SPEED);
  for (const arc of s.arcs) {
    if (arc.flash) painter.light(arcLight(arc));
    bolt(painter, arc.from, arc.to, arc.seed + Math.floor(now / 2), 0.05, 0.9, ARC_BLUE, 0.18);
  }
  if (!ui.field.value) return;
  for (const streak of s.streaks) {
    const look = streakLook(s, streak);
    // Picture scales are Factorio scales; the sheet is stored at scale 0.5.
    painter.sheet(f.streak, look.frame, { ...look, scale: look.scale / 0.5 });
  }
  for (const ring of s.rings) {
    const look = ringLook(s, ring);
    if (look.visible) painter.sheet(f.shockwave, 0, look);
  }
  for (const strike of s.strikes) {
    const look = strikeLook(s, strike);
    painter.sheet(f.nebula, look.cloudFrame, { tint: look.cloudTint, scale: look.cloudScale / 0.5, x: look.top[0], y: look.top[1] });
    // Stand-in for the engine's bolt: visible for its first 14 ticks, flickering.
    if (look.age < 14 && Math.floor(look.age / 2) % 3 !== 2) {
      const fade = 1 - look.age / 14;
      bolt(painter, look.top, [strike.x, strike.y], strike.seed, 0.09, fade, BOLT_BLUE, 0.12);
      const r = rng(strike.seed + 7);
      for (let i = 0; i < 2; i++) {
        const t = 0.3 + r() * 0.5;
        /** @type {Point} */
        const from = [strike.x + (r() - 0.5) * 2, look.top[1] + (strike.y - look.top[1]) * t];
        bolt(painter, from, [from[0] + (r() - 0.5) * 6, from[1] + 2 + r() * 4], strike.seed + i, 0.05, 0.7 * fade, BOLT_BLUE, 0.15);
      }
      painter.glow({ x: strike.x, y: strike.y, radius: 3, alpha: 0.35 * fade, color: [160 / 255, 190 / 255, 1] });
    }
  }
}

void startEmulator({
  title: "Warp Drive",
  bounds: BOUNDS,
  sounds,
  renderCommand: "node render.mjs warp-drive",

  async load() {
    [drive, field, platform] = await Promise.all([
      loadModel({ model: "warp-drive", prefix: "warp-drive/graphics/entity/warp-drive/warp-drive", fallback: true, data: SHEET_DATA,
        layers: ["shadow", "main", "interior", "glow-standby", "glow-charge", "glow-warp", "lamps"] }),
      loadModel({ model: "warp-field", prefix: "warp-drive/graphics/entity/warp-field/warp-field", fallback: true, data: SHEET_DATA,
        layers: ["shockwave", "nebula", "anomaly", "streak"] }),
      loadFloor("platform")
    ]);
    stars = starsTexture(BOUNDS);
  },

  controls(panel) {
    const driveChoice = panel.quick().choice({
      options: [{ value: "idle", label: "Idle" }, { value: "detecting", label: "Tachyon detection" }, { value: "warp", label: "Warp" }],
      value: /** @type {Drive} */ ("idle"),
      onChange: changeDrive
    });
    const actions = panel.quick().actions({
      charge: { label: "Charge and engage", onClick: () => changeDrive("charging") },
      abort: { label: "Interrupt charge", onClick: () => { interrupt(state); refresh(); } },
      disengage: { label: "Disengage", onClick: () => changeDrive("idle") }
    });
    const levels = panel.section("Levels");
    const detector = levels.slider({ label: "Detector power", min: 0, max: 1, step: 0.05, value: state.detector,
      format: (v) => `${Math.round(v * 100)}%`, onChange: (v) => { state.detector = v; } });
    const level = levels.choice({
      label: "Warp level",
      options: [{ value: "1", label: "Warp-1" }, { value: "2", label: "Warp-2" }, { value: "3", label: "Warp-3" }, { value: "4", label: "Warp-4" }],
      value: /** @type {"1" | "2" | "3" | "4"} */ ("4"),
      onChange: (v) => { state.targetLevel = +v; }
    });
    const scene = panel.section("Scene");
    ui = { drive: driveChoice, actions, detector, level,
      field: scene.toggle({ label: "Warp field", value: true }),
      shadow: scene.toggle({ label: "Shadow", value: true }) };
    refresh();
  },

  update(clock) {
    const before = state.drive;
    update(state, clock.time * 60);
    if (state.drive !== before) refresh();
    sounds.playAll(state.sounds.splice(0));
    if (state.humVolume > 0 && !hum) {
      const sound = sounds.play(P.hum.file, { volume: 0, loop: true });
      if (sound) hum = { sound, volume: 0 };
    }
    if (hum) {
      hum.sound.setVolume(state.humVolume);
      if (state.humVolume <= 0) { hum.sound.stop(); hum = null; }
    }
  },

  draw(painter) {
    drawScene(painter, state);
  },

  status: () => status(state),

  capture() {
    return {
      meta: drive.meta,
      periods: { idle: 32, detecting: 32, charging: 32, warp: 128 },
      // Each recording replays the drive from tick 0 with a fixed seed, so frames are repeatable.
      show(variant, index) {
        state = createModel(seeded(1), BOUNDS);
        const start = variant === "charging" ? 300 : 0;
        for (let t = 0; t <= start + index; t++) {
          if (t === 0 && variant !== "idle") setDrive(state, /** @type {Drive} */ (variant));
          update(state, t);
        }
        state.sounds.length = 0;
        return (start + index) / 60;
      }
    };
  }
});
