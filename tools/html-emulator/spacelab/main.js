// Growth Facility emulator (Space Lab): the view over model.js. The hull and shadow, then every
// working visualisation the prototypes define, in their order, with their own tints, blend modes,
// and glow flags (game-data.json). It stands on space platforms, where it is always day, so its game
// lights never show and the page has no night.
// No sound: the building only uses vanilla sounds, which this repository does not ship.
/** @import { Model } from "../common/types.ts" */
/** @import { Choice, Toggle } from "../common/ui.js" */
/** @import { Texture } from "pixi.js" */
/** @import { Mode } from "./model.js" */
import { loadModel } from "../common/assets.js";
import { floorTexture } from "../common/ground.js";
import { parseVariant } from "../common/math.js";
import { startEmulator } from "../common/shell.js";
import { PROTOTYPES, SHEET_DATA, createModel, sheetLayers, status, update } from "./model.js";

const MODEL = "growth-facility";
const PREFIX = "growth-facility";
const BOUNDS = { left: -7, top: -6.75, right: 7, bottom: 6.75 };
// Every sheet of the building: the hull, then each visualisation's.
const LAYERS = ["main", "shadow", ...new Set(PROTOTYPES.visualisations.flatMap((v) => v.sheet ? [v.sheet.slice(PREFIX.length + 1)] : []))];

const state = createModel();
/** @type {Model} */
let model;
/** @type {Texture} */
let floor;
/** @type {{ recipe: Choice<string>, mode: Choice<Mode>, floor: Toggle, shadow: Toggle, lights: Toggle }} */
let ui;

/** "bte-biter-egg-incubation" to "Biter egg" @param {typeof PROTOTYPES.recipes[number]} recipe */
const shortLabel = (recipe) => recipe.label.replace(/ (cultivation|incubation)$/, "");

void startEmulator({
  title: "Growth Facility",
  bounds: BOUNDS,
  renderCommand: `node render.mjs ${MODEL}`,

  async load() {
    [model, floor] = await Promise.all([
      loadModel({ model: MODEL, prefix: `spacelab/graphics/entity/growth-facility/${PREFIX}`, layers: LAYERS, data: SHEET_DATA }),
      floorTexture("platform", BOUNDS)
    ]);
  },

  controls(panel) {
    const building = panel.section("Building");
    const recipe = building.choice({
      label: "Recipe",
      options: [{ value: "none", label: "None" }, ...PROTOTYPES.recipes.map((r) => ({ value: r.name, label: shortLabel(r) }))],
      value: state.recipe ?? "none",
      onChange: (value) => { state.recipe = value === "none" ? null : value; state.progress = 0; refresh(); }
    });
    const mode = building.choice({
      label: "State",
      options: [{ value: "working", label: "Working" }, { value: "idle", label: "No ingredients" }, { value: "nopower", label: "No power" }],
      value: state.mode,
      onChange: (value) => { state.mode = value; }
    });
    const scene = panel.section("Scene");
    ui = {
      recipe, mode,
      floor: scene.toggle({ label: "Platform floor", value: true }),
      shadow: scene.toggle({ label: "Shadow", value: true }),
      lights: scene.toggle({ label: "Lights", value: true })
    };
    refresh();
  },

  update(clock) {
    update(state, clock.dt);
  },

  draw(painter) {
    const s = model.sheets;
    if (ui.floor.value) painter.image(floor, BOUNDS);
    else painter.fill([0.17, 0.17, 0.18]);
    if (ui.shadow.value) painter.sheet(s.shadow, 0);
    painter.sheet(s.main, 0);
    for (const layer of sheetLayers(state)) {
      const name = layer.sheet.slice(PREFIX.length + 1);
      if (!ui.lights.value && /^glow-(lights|mist)$/.test(name)) continue;
      painter.sheet(s[name], layer.frame, { alpha: layer.alpha, ...(layer.tint ? { tint: layer.tint } : {}) });
    }
  },

  status: () => status(state),

  capture() {
    return {
      meta: model.meta,
      // Variants are recipes; frames step the 16-frame building loop.
      periods: Object.fromEntries(PROTOTYPES.recipes.map((r) => [r.name, 16])),
      show(variant, index) {
        const { name } = parseVariant(variant);
        Object.assign(state, createModel(), { recipe: name, mode: "working" });
        state.ticks = index / (PROTOTYPES.visualisations.find((v) => v.sheet?.endsWith("fluid"))?.animation_speed ?? 1);
        state.time = state.ticks / 60;
        return state.time;
      }
    };
  }
});

function refresh() {
  ui?.mode.setDisabled(state.recipe === null);
  ui?.mode.setCleared(state.recipe === null);
}
