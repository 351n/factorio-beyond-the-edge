// Copies the few vanilla sprites the Stargate page draws from the local Factorio install into
// vanilla/: a locomotive, a cargo wagon, the character, the tank, and a straight rail, each facing
// north or south only. Each sheet becomes one WebP strip with its frames in a row, and
// vanilla/sheets.json gives every strip's layout in the shape of a mod sheet's .lua.
//   node vanilla/extract.mjs
// FACTORIO_DATA overrides the game's data directory (the folder holding base/ and core/).
// Sizes and shifts are copied from base/prototypes/entity/{trains,entities,character-animations,rail-pictures}.lua.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const DATA = [process.env.FACTORIO_DATA, "/Applications/factorio.app/Contents/data",
  join(homedir(), "Library/Application Support/Steam/steamapps/common/Factorio/factorio.app/Contents/data")]
  .find((dir) => dir && existsSync(join(dir, "base")));
if (!DATA) throw new Error("Factorio data not found; set FACTORIO_DATA");
const ENTITY = join(DATA, "base/graphics/entity");
/** util.by_pixel: 32 pixels a tile. */
const px = (/** @type {number} */ x, /** @type {number} */ y) => [x / 32, y / 32];

/**
 * A frame of a rotated sheet split over files (`filenames`, `line_length`, `lines_per_file`).
 * @param {string} base without "-<n>.png"
 * @param {number} w @param {number} h @param {number} lineLength @param {number} linesPerFile @param {number} index
 */
function rotated(base, w, h, lineLength, linesPerFile, index) {
  const perFile = lineLength * linesPerFile, local = index % perFile;
  return { file: `${base}-${Math.floor(index / perFile) + 1}.png`, x: (local % lineLength) * w, y: Math.floor(local / lineLength) * h, w, h };
}

/** @typedef {{ file: string, x: number, y: number, w: number, h: number }} Crop */
/** @type {Record<string, { shift: number[], frames: Crop[] }>} */
const SHEETS = {};
/** @param {string} name @param {number[]} shift @param {Crop[]} frames */
const add = (name, shift, frames) => { SHEETS[name] = { shift, frames }; };

// Rolling stock: 256 directions for the locomotive (0 is north, 128 south); the wagon's 128 cover a half turn.
for (const [facing, index] of /** @type {const} */ ([["north", 0], ["south", 128]])) {
  add(`locomotive-${facing}`, px(0, -16), [rotated("locomotive/locomotive", 474, 458, 4, 8, index)]);
  add(`locomotive-mask-${facing}`, px(0, -15), [rotated("locomotive/locomotive-mask", 472, 454, 4, 8, index)]);
  add(`locomotive-shadow-${facing}`, px(6, 0), [rotated("locomotive/locomotive-shadow", 490, 420, 4, 8, index)]);
}
add("cargo-wagon", px(0, -25), [rotated("cargo-wagon/cargo-wagon", 442, 408, 4, 8, 0)]);
add("cargo-wagon-mask", px(1, -30), [rotated("cargo-wagon/cargo-wagon-mask", 400, 372, 4, 8, 0)]);
add("cargo-wagon-shadow", px(10.5, 0), [rotated("cargo-wagon/cargo-wagon-shadow", 462, 400, 4, 8, 0)]);

// The character runs in 8 directions (rows, 0 north, 4 south) of 22 frames (columns).
const RUN = 22;
for (const [facing, row] of /** @type {const} */ ([["north", 0], ["south", 4]])) {
  const frames = (/** @type {(f: number) => Crop} */ crop) => Array.from({ length: RUN }, (_, f) => crop(f));
  add(`character-${facing}`, px(0, -18), frames((f) => ({ file: "character/level1_running.png", x: f * 88, y: row * 132, w: 88, h: 132 })));
  add(`character-mask-${facing}`, px(0, -22), frames((f) => ({ file: "character/level1_running_mask.png", x: f * 78, y: row * 110, w: 78, h: 110 })));
  // The shadow is split in two stripes of 11 frames.
  add(`character-shadow-${facing}`, px(30, 2.5), frames((f) => ({ file: `character/level1_running_shadow-${f < 11 ? 1 : 2}.png`, x: (f % 11) * 190, y: row * 68, w: 190, h: 68 })));
}

// The tank: 64 directions (0 north, 32 south); the hull in stripes of 16 directions, the turret 8 a row.
const TANK_Y = 6;
for (const [facing, d] of /** @type {const} */ ([["north", 0], ["south", 32]])) {
  const stripe = (/** @type {string} */ base, /** @type {number} */ w, /** @type {number} */ h, /** @type {number[]} */ heights) => {
    let file = 0, row = d;
    while (row >= (heights[file] ?? Infinity)) row -= heights[file++] ?? 0;
    return { file: `tank/${base}-${file + 1}.png`, x: 0, y: row * h, w, h };
  };
  add(`tank-${facing}`, px(0, -16 + TANK_Y), [stripe("tank-base", 270, 212, [16, 16, 16, 16])]);
  add(`tank-mask-${facing}`, px(0, -16 + TANK_Y), [stripe("tank-base-mask", 208, 166, [22, 22, 20])]);
  add(`tank-shadow-${facing}`, px(22.5, 1 + TANK_Y), [stripe("tank-base-shadow", 302, 194, [16, 16, 16, 16])]);
  const turret = (/** @type {string} */ file, /** @type {number} */ w, /** @type {number} */ h) => ({ file: `tank/${file}`, x: (d % 8) * w, y: Math.floor(d / 8) * h, w, h });
  add(`tank-turret-${facing}`, px(0.25, -40.5 + TANK_Y), [turret("tank-turret.png", 179, 132)]);
  add(`tank-turret-mask-${facing}`, px(0, -41.5 + TANK_Y), [turret("tank-turret-mask.png", 72, 66)]);
  add(`tank-turret-shadow-${facing}`, px(56.25, 0.5 + TANK_Y), [turret("tank-turret-shadow.png", 193, 134)]);
}

// A north-south straight rail (rail-pictures.lua key "north": 256 by 256 at {0, 256}), its first variation, layer by layer.
for (const layer of ["stone-path", "stone-path-inside", "ties", "backplates", "metals"]) {
  add(`rail-${layer}`, [0, 0], [{ file: `rails/rail/rail-${layer}.png`, x: 0, y: 256, w: 256, h: 256 }]);
}

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? "chrome", headless: true });
try {
  const page = await browser.newPage();
  /** @type {Record<string, { width: number, height: number, shift: number[], line_length: number, frame_count: number }>} */
  const meta = {};
  for (const [name, { shift, frames }] of Object.entries(SHEETS)) {
    const sources = [...new Set(frames.map((f) => f.file))];
    const urls = Object.fromEntries(sources.map((file) => [file, `data:image/png;base64,${readFileSync(join(ENTITY, file)).toString("base64")}`]));
    const w = Math.max(...frames.map((f) => f.w)), h = Math.max(...frames.map((f) => f.h));
    const webp = await page.evaluate(async ({ urls, frames, w, h }) => {
      /** @type {Record<string, HTMLImageElement>} */
      const images = {};
      await Promise.all(Object.entries(urls).map(([file, url]) => new Promise((done) => {
        const image = new Image();
        image.onload = () => { images[file] = image; done(undefined); };
        image.src = url;
      })));
      const canvas = document.createElement("canvas");
      canvas.width = w * frames.length;
      canvas.height = h;
      const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
      frames.forEach((f, i) => {
        const image = images[f.file];
        if (image) context.drawImage(image, f.x, f.y, f.w, f.h, i * w + (w - f.w) / 2, (h - f.h) / 2, f.w, f.h);
      });
      return canvas.toDataURL("image/webp", 0.92);
    }, { urls, frames, w, h });
    writeFileSync(join(HERE, `${name}.webp`), Buffer.from(webp.split(",")[1] ?? "", "base64"));
    meta[name] = { width: w, height: h, shift, line_length: frames.length, frame_count: frames.length };
    console.log(`${name}: ${frames.length} frame(s) of ${w} x ${h}`);
  }
  writeFileSync(join(HERE, "sheets.json"), `${JSON.stringify(meta, null, 1)}\n`);
} finally {
  await browser.close();
}
