// Draws the few vanilla objects the Stargate page shows from the local Factorio install into
// vanilla/: a locomotive (north and south), a cargo wagon, the tank and the character (north and
// south), and a straight rail. Each object is flattened into one picture, as a screenshot would
// show it: the shadow (at half strength), the body, and the mask in its runtime colour. The rail is
// one seamless 2-tile length of all its layers. vanilla/sheets.json gives each picture's size and shift.
//   node vanilla/extract.mjs
// FACTORIO_DATA overrides the game's data directory (the folder holding base/ and core/).
// Sizes and shifts are copied from base/prototypes/entity/{trains,entities,character-animations,rail-pictures}.lua.
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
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
const PIXELS_PER_TILE = 64;
/** Shadows are drawn at this opacity, lighter than the game's, so they do not overpower the emulator's floor. */
const SHADOW_ALPHA = 0.5;
/** Mask colours: the default player colour (utility-constants.lua) and the prototypes' default train colours. */
const PLAYER = [0.869, 0.5, 0.13], LOCOMOTIVE = [0.92, 0.07, 0], WAGON = [0.43, 0.23, 0];

/**
 * One layer: a crop of a game file, its shift in game pixels (util.by_pixel), and how it is drawn.
 * @typedef {{ file: string, x: number, y: number, w: number, h: number, shift: [number, number], kind: "main" | "mask" | "shadow", tint?: number[] }} Layer
 */

/**
 * A frame of a rotated sheet split over files (`filenames`, `line_length`, `lines_per_file`).
 * @param {string} base without "-<n>.png" @param {number} w @param {number} h @param {number} index
 */
function rotated(base, w, h, index, lineLength = 4, linesPerFile = 8) {
  const perFile = lineLength * linesPerFile, local = index % perFile;
  return { file: `${base}-${Math.floor(index / perFile) + 1}.png`, x: (local % lineLength) * w, y: Math.floor(local / lineLength) * h, w, h };
}

/** @type {Record<string, Layer[]>} */
const OBJECTS = {};

// Rolling stock: 256 directions for the locomotive (0 is north, 128 south); the wagon's 128 cover a half turn.
for (const [facing, index] of /** @type {const} */ ([["north", 0], ["south", 128]])) {
  OBJECTS[`locomotive-${facing}`] = [
    { ...rotated("locomotive/locomotive-shadow", 490, 420, index), shift: [6, 0], kind: "shadow" },
    { ...rotated("locomotive/locomotive", 474, 458, index), shift: [0, -16], kind: "main" },
    { ...rotated("locomotive/locomotive-mask", 472, 454, index), shift: [0, -15], kind: "mask", tint: LOCOMOTIVE }
  ];
}
OBJECTS["cargo-wagon"] = [
  { ...rotated("cargo-wagon/cargo-wagon-shadow", 462, 400, 0), shift: [10.5, 0], kind: "shadow" },
  { ...rotated("cargo-wagon/cargo-wagon", 442, 408, 0), shift: [0, -25], kind: "main" },
  { ...rotated("cargo-wagon/cargo-wagon-mask", 400, 372, 0), shift: [1, -30], kind: "mask", tint: WAGON }
];

// The character in mid-stride: running rows are directions (0 north, 4 south), columns the 22 frames.
for (const [facing, row] of /** @type {const} */ ([["north", 0], ["south", 4]])) {
  OBJECTS[`character-${facing}`] = [
    { file: "character/level1_running_shadow-1.png", x: 0, y: row * 68, w: 190, h: 68, shift: [30, 2.5], kind: "shadow" },
    { file: "character/level1_running.png", x: 0, y: row * 132, w: 88, h: 132, shift: [0, -18], kind: "main" },
    { file: "character/level1_running_mask.png", x: 0, y: row * 110, w: 78, h: 110, shift: [0, -22], kind: "mask", tint: PLAYER }
  ];
}

// The tank: 64 directions (0 north, 32 south); the hull in stripes of 16 directions (the mask 22, 22, 20), the turret 8 a row.
const TANK_Y = 6;
for (const [facing, d] of /** @type {const} */ ([["north", 0], ["south", 32]])) {
  const stripe = (/** @type {string} */ base, /** @type {number} */ w, /** @type {number} */ h, /** @type {number[]} */ heights) => {
    let file = 0, row = d;
    while (row >= (heights[file] ?? Infinity)) row -= heights[file++] ?? 0;
    return { file: `tank/${base}-${file + 1}.png`, x: 0, y: row * h, w, h };
  };
  const turret = (/** @type {string} */ file, /** @type {number} */ w, /** @type {number} */ h) => ({ file: `tank/${file}`, x: (d % 8) * w, y: Math.floor(d / 8) * h, w, h });
  OBJECTS[`tank-${facing}`] = [
    { ...stripe("tank-base-shadow", 302, 194, [16, 16, 16, 16]), shift: [22.5, 1 + TANK_Y], kind: "shadow" },
    { ...turret("tank-turret-shadow.png", 193, 134), shift: [56.25, 0.5 + TANK_Y], kind: "shadow" },
    { ...stripe("tank-base", 270, 212, [16, 16, 16, 16]), shift: [0, -16 + TANK_Y], kind: "main" },
    { ...stripe("tank-base-mask", 208, 166, [22, 22, 20]), shift: [0, -16 + TANK_Y], kind: "mask", tint: PLAYER },
    { ...turret("tank-turret.png", 179, 132), shift: [0.25, -40.5 + TANK_Y], kind: "main" },
    { ...turret("tank-turret-mask.png", 72, 66), shift: [0, -41.5 + TANK_Y], kind: "mask", tint: PLAYER }
  ];
}

/** The rail layers bottom first; rail-pictures.lua key "north" is 256 by 256 at {0, 256}, first variation. */
const RAIL_LAYERS = ["stone-path", "stone-path-inside", "ties", "backplates", "metals"].map((layer) => `rails/rail/rail-${layer}.png`);
const RAIL = { w: 256, h: 256, y: 256, length: 2 * PIXELS_PER_TILE };

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? "chrome", headless: true });
try {
  const page = await browser.newPage();
  const files = [...new Set([...Object.values(OBJECTS).flat().map((l) => l.file), ...RAIL_LAYERS])];
  const urls = Object.fromEntries(files.map((file) => [file, `data:image/png;base64,${readFileSync(join(ENTITY, file)).toString("base64")}`]));
  await page.evaluate(async (urls) => {
    /** @type {Record<string, HTMLImageElement>} */
    const images = {};
    await Promise.all(Object.entries(urls).map(async ([file, url]) => {
      const image = new Image();
      image.src = url;
      await image.decode();
      images[file] = image;
    }));
    Object.assign(window, { images });
  }, urls);

  for (const name of readdirSync(HERE)) if (name.endsWith(".webp")) rmSync(join(HERE, name));
  /** @type {Record<string, { width: number, height: number, shift: number[], line_length: number, frame_count: number }>} */
  const meta = {};
  /** @param {string} name @param {string} webp @param {number} width @param {number} height @param {number[]} shift */
  const save = (name, webp, width, height, shift) => {
    writeFileSync(join(HERE, `${name}.webp`), Buffer.from(webp.split(",")[1] ?? "", "base64"));
    meta[name] = { width, height, shift, line_length: 1, frame_count: 1 };
    console.log(`${name}: ${width} x ${height}`);
  };

  for (const [name, layers] of Object.entries(OBJECTS)) {
    // Each layer's rectangle in pixels around the entity's centre (shifts are in game pixels, half the sheet's).
    const rects = layers.map((l) => ({ left: l.shift[0] * 2 - l.w / 2, top: l.shift[1] * 2 - l.h / 2 }));
    const left = Math.floor(Math.min(...rects.map((r) => r.left))), top = Math.floor(Math.min(...rects.map((r) => r.top)));
    const width = Math.ceil(Math.max(...rects.map((r, i) => r.left + (layers[i]?.w ?? 0)))) - left;
    const height = Math.ceil(Math.max(...rects.map((r, i) => r.top + (layers[i]?.h ?? 0)))) - top;
    const webp = await page.evaluate(({ layers, rects, left, top, width, height, shadowAlpha }) => {
      const images = /** @type {Record<string, HTMLImageElement>} */ (/** @type {any} */ (window).images);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
      // Shadows gather on their own canvas, then go under the body at SHADOW_ALPHA.
      const shadows = document.createElement("canvas");
      shadows.width = width;
      shadows.height = height;
      const shadowContext = /** @type {CanvasRenderingContext2D} */ (shadows.getContext("2d"));
      layers.forEach((l, i) => {
        const image = images[l.file], r = rects[i];
        if (!image || !r) return;
        const x = r.left - left, y = r.top - top;
        if (l.kind === "shadow") {
          shadowContext.drawImage(image, l.x, l.y, l.w, l.h, x, y, l.w, l.h);
          shadowContext.globalCompositeOperation = "source-in";
          shadowContext.fillStyle = "#000";
          shadowContext.fillRect(0, 0, width, height);
          shadowContext.globalCompositeOperation = "source-over";
          return;
        }
        if (i === layers.findIndex((m) => m.kind !== "shadow")) {
          context.globalAlpha = shadowAlpha;
          context.drawImage(shadows, 0, 0);
          context.globalAlpha = 1;
        }
        if (l.kind === "main") {
          context.drawImage(image, l.x, l.y, l.w, l.h, x, y, l.w, l.h);
          return;
        }
        // A mask: its grey multiplied by the tint, keeping its own alpha.
        const mask = document.createElement("canvas");
        mask.width = l.w;
        mask.height = l.h;
        const m = /** @type {CanvasRenderingContext2D} */ (mask.getContext("2d"));
        m.drawImage(image, l.x, l.y, l.w, l.h, 0, 0, l.w, l.h);
        m.globalCompositeOperation = "multiply";
        const [red = 1, green = 1, blue = 1] = l.tint ?? [];
        m.fillStyle = `rgb(${red * 255} ${green * 255} ${blue * 255})`;
        m.fillRect(0, 0, l.w, l.h);
        m.globalCompositeOperation = "destination-in";
        m.drawImage(image, l.x, l.y, l.w, l.h, 0, 0, l.w, l.h);
        context.drawImage(mask, x, y);
      });
      return canvas.toDataURL("image/webp", 0.92);
    }, { layers, rects, left, top, width, height, shadowAlpha: SHADOW_ALPHA });
    // The picture's centre, from the entity's centre, in tiles.
    save(name, webp, width, height, [(left + width / 2) / PIXELS_PER_TILE, (top + height / 2) / PIXELS_PER_TILE]);
  }

  // The rail: pieces every 2 tiles, each layer over all pieces before the next layer, then the middle period.
  const rail = await page.evaluate(({ layers, w, h, y, length }) => {
    const images = /** @type {Record<string, HTMLImageElement>} */ (/** @type {any} */ (window).images);
    const strip = document.createElement("canvas");
    strip.width = w;
    strip.height = length * 5;
    const context = /** @type {CanvasRenderingContext2D} */ (strip.getContext("2d"));
    for (const file of layers) {
      const image = images[file];
      if (!image) continue;
      for (let piece = -2; piece <= 7; piece++) context.drawImage(image, 0, y, w, h, 0, piece * length - (h - length) / 2, w, h);
    }
    const tile = document.createElement("canvas");
    tile.width = w;
    tile.height = length;
    /** @type {CanvasRenderingContext2D} */ (tile.getContext("2d")).drawImage(strip, 0, 2 * length, w, length, 0, 0, w, length);
    return tile.toDataURL("image/webp", 0.92);
  }, { layers: RAIL_LAYERS, ...RAIL });
  save("rail", rail, RAIL.w, RAIL.length, [0, 0]);

  writeFileSync(join(HERE, "sheets.json"), `${JSON.stringify(meta, null, 1)}\n`);
} finally {
  await browser.close();
}
