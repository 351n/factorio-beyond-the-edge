// Unit tests for the Warp Drive model: node --test (from tools/html-emulator, `npm run test:unit`).
import assert from "node:assert/strict";
import { test } from "node:test";
import { seeded } from "../common/math.js";
import { CHARGE_TICKS, PROTOTYPES, SCRIPTS, chargeFill, createModel, interrupt, overlays, setDrive, update } from "./model.js";

const VIEW = { left: -12, top: -10, right: 12, bottom: 10 };
const model = (seed = 1) => createModel(seeded(seed), VIEW);
/** @param {ReturnType<typeof model>} state @param {number} from @param {number} to */
const run = (state, from, to) => { for (let t = from; t <= to; t++) update(state, t); };
/** @param {ReturnType<typeof model>} state */
const drain = (state) => state.sounds.splice(0).map((s) => s.file);

test("a full charge plays 20 buzz steps, 30 ticks apart, then enters warp with the activation sound", () => {
  const state = model();
  setDrive(state, "charging");
  run(state, 0, CHARGE_TICKS);
  const sounds = drain(state);
  const buzz = sounds.filter((f) => f.startsWith("warp-buzz-"));
  assert.equal(buzz.length, SCRIPTS.warp.CHARGE_SOUND_COUNT);
  assert.deepEqual(buzz.slice(0, 3), ["warp-buzz-01.ogg", "warp-buzz-02.ogg", "warp-buzz-03.ogg"]);
  assert.equal(buzz.at(-1), "warp-buzz-20.ogg");
  assert.equal(state.drive, "warp");
  assert.equal(sounds.at(-1), PROTOTYPES.sounds.activation);
});

test("interrupting plays the failed activation of the step reached and starts the cooldown", () => {
  const state = model();
  setDrive(state, "charging");
  run(state, 0, 95); // steps at 0, 30, 60, 90: step 4
  drain(state);
  interrupt(state);
  assert.deepEqual(drain(state), ["warp-failed-activation-04.ogg"]);
  assert.equal(state.cooldownUntil, 95 + SCRIPTS.warp.FAILED_ACTIVATION_COOLDOWN_TICKS);
  assert.equal(state.drive, "idle");
});

test("interrupting before the first step is silent", () => {
  const state = model();
  setDrive(state, "charging");
  interrupt(state);
  assert.deepEqual(drain(state), []);
});

test("warp: background loops alternate every 360 ticks after the 300-tick activation", () => {
  const state = model();
  setDrive(state, "warp");
  run(state, 0, 300 + 360 * 2);
  assert.deepEqual(drain(state), ["warp-activation.ogg", "warp-background-01.ogg", "warp-background-02.ogg", "warp-background-01.ogg"]);
});

test("warp: two shockwave rings at 46 and 56 ticks, and the level climbs one step every 2 s", () => {
  const state = model();
  state.targetLevel = 3;
  setDrive(state, "warp");
  run(state, 0, 45);
  assert.equal(state.rings.length, 0);
  run(state, 46, 56);
  assert.deepEqual(state.rings.map((r) => r.born), [46, 56]);
  run(state, 57, 240);
  assert.equal(state.level, 3);
  run(state, 241, 400);
  assert.equal(state.level, 3, "stops at the target");
});

test("the field hum fades in over fade_in_ticks and out over fade_out_ticks", () => {
  const { volume, fade_in_ticks, fade_out_ticks } = PROTOTYPES.hum;
  const state = model();
  setDrive(state, "warp");
  run(state, 1, fade_in_ticks / 2);
  assert.ok(Math.abs(state.humVolume - volume / 2) < 1e-9);
  run(state, fade_in_ticks / 2 + 1, fade_in_ticks + 10);
  assert.equal(state.humVolume, volume);
  setDrive(state, "idle");
  run(state, fade_in_ticks + 11, fade_in_ticks + 10 + fade_out_ticks);
  assert.ok(state.humVolume < 1e-9);
});

test("disengaging plays the deactivation and starts the 600-tick cooldown", () => {
  const state = model();
  setDrive(state, "warp");
  run(state, 0, 100);
  drain(state);
  setDrive(state, "idle");
  assert.deepEqual(drain(state), [PROTOTYPES.sounds.deactivation]);
  assert.equal(state.cooldownUntil, 100 + SCRIPTS.warp.COOLDOWN_TICKS);
});

test("lightning strikes last the prototype's effect_duration", () => {
  const state = model(7);
  setDrive(state, "warp");
  let longest = 0;
  for (let t = 0; t <= 3000; t++) {
    update(state, t);
    for (const s of state.strikes) longest = Math.max(longest, t - s.born);
  }
  assert.equal(longest, PROTOTYPES.lightning.effect_duration - 1);
});

test("charging speeds the overlays from half to double their base speed", () => {
  const state = model();
  setDrive(state, "charging");
  update(state, 1);
  const slow = overlays(state).frame;
  run(state, 2, CHARGE_TICKS - 2);
  const before = overlays(state).frame;
  update(state, CHARGE_TICKS - 1);
  const fast = overlays(state).frame - before;
  assert.ok(Math.abs(slow - 0.25 * 0.5) < 0.01, `start ${slow}`);
  assert.ok(Math.abs(fast - 0.25 * 2) < 0.01, `end ${fast}`);
  assert.ok(chargeFill(state) > 0.99);
});

test("the model is repeatable with the same seed", () => {
  const a = model(42), b = model(42);
  for (const state of [a, b]) { setDrive(state, "warp"); run(state, 0, 600); }
  assert.deepEqual(a.streaks, b.streaks);
  assert.deepEqual(a.anomalies.map((x) => x.x), b.anomalies.map((x) => x.x));
});
