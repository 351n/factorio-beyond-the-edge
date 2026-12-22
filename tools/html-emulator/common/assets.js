// Loading the mod's sprite sheets as Pixi textures. Paths are relative to a page,
// tools/html-emulator/<mod>/index.html.
/** @import { Bounds, Model, ModelMeta, ModelSource, Sheet, SheetData, SheetMeta } from "./types.ts" */
import { ImageSource, Rectangle, Texture } from "pixi.js";
import SPRITES from "../sprites/sheets.json" with { type: "json" };

export const params = new URLSearchParams(location.search);
export const REPO = "../../../";

// Python's http.server, the documented way to serve the pages, resets connections when dozens of
// requests arrive at once. Requests queue here, a few at a time, and a reset is retried with backoff.
const MAX_REQUESTS = 6;
let active = 0;
/** @type {(() => void)[]} */
const waiting = [];

/** Files requested and finished so far, for the loading message. */
/** @type {{ requested: number, finished: number, onChange: (() => void) | null }} */
export const downloads = { requested: 0, finished: 0, onChange: null };

/**
 * Fetches a file without the browser cache, a few requests at a time, and reads its body.
 * @template {"text" | "blob" | "arrayBuffer" | "json"} K
 * @param {string} src
 * @param {K} kind
 * @returns {Promise<K extends "text" ? string : K extends "blob" ? Blob : K extends "arrayBuffer" ? ArrayBuffer : unknown>}
 */
export async function request(src, kind) {
  downloads.requested++;
  downloads.onChange?.();
  if (active >= MAX_REQUESTS) await new Promise((resolve) => waiting.push(() => resolve(undefined)));
  active++;
  try {
    /** @type {Response | undefined} */
    let response;
    for (let attempt = 0; !response; attempt++) {
      try {
        response = await fetch(src, { cache: "no-cache" });
      } catch (error) {
        if (attempt >= 3) throw error;
        await new Promise((resolve) => setTimeout(resolve, 100 * 2 ** attempt));
      }
    }
    if (!response.ok) throw new Error(`missing ${src}`);
    return await response[kind]();
  } finally {
    active--;
    downloads.finished++;
    downloads.onChange?.();
    waiting.shift()?.();
  }
}

/** Every texture created here, so the shell can upload them all before the first frame. */
export const textures = /** @type {Set<Texture>} */ (new Set());

/**
 * Loads an image file into a mipmapped texture, so the building stays smooth when zoomed out.
 * @param {string} src
 * @returns {Promise<Texture>}
 */
export async function loadTexture(src) {
  const blob = await request(src, "blob");
  // WebGL ignores its unpack flags for bitmaps, so the bitmap is premultiplied here, as Pixi expects.
  const bitmap = await createImageBitmap(blob, { premultiplyAlpha: "premultiply", colorSpaceConversion: "none" });
  const texture = new Texture({ source: new ImageSource({ resource: bitmap, autoGenerateMipmaps: true, scaleMode: "linear" }) });
  textures.add(texture);
  return texture;
}

/**
 * A generated sheet's .lua, as render.mjs exports it and the game loads it with util.sprite_load:
 * `return { width = 296, height = 218, shift = {0, -0.4375}, line_length = 8, }`.
 * @param {string} path without the extension
 * @returns {Promise<Omit<SheetMeta, "frame_count">>}
 */
export async function luaSheet(path) {
  const text = await request(`${path}.lua`, "text");
  /** @param {string} key */
  const number = (key) => {
    const value = text.match(new RegExp(`\\b${key}\\s*=\\s*([-\\d.]+)`))?.[1];
    return value === undefined ? undefined : +value;
  };
  const shift = text.match(/shift\s*=\s*\{\s*([-\d.]+)\s*,\s*([-\d.]+)\s*\}/);
  const width = number("width"), height = number("height");
  if (width === undefined || height === undefined) throw new Error(`${path}.lua has no width or height`);
  return { width, height, line_length: number("line_length") ?? 1, shift: shift ? [Number(shift[1]), Number(shift[2])] : [0, 0] };
}

/**
 * Splits a texture into frames on demand. Each frame is a view of the same GPU texture, so a whole
 * sheet costs one upload and frames batch together.
 * @param {Texture} texture
 * @param {SheetMeta} meta
 * @param {{ blend?: "normal" | "add", glow?: boolean }} [look] how the game draws it
 * @returns {Sheet}
 */
export function makeSheet(texture, meta, look = {}) {
  /** @type {Texture[]} */
  const frames = [];
  const count = Math.max(1, meta.frame_count);
  return {
    meta,
    pixelsPerTile: meta.pixelsPerTile ?? (meta.halfRes ? 32 : 64),
    blend: look.blend ?? "normal",
    glow: look.glow ?? false,
    frame(index) {
      const f = ((Math.floor(index) % count) + count) % count;
      return (frames[f] ??= new Texture({
        source: texture.source,
        frame: new Rectangle((meta.x ?? 0) + (f % meta.line_length) * meta.width, (meta.y ?? 0) + Math.floor(f / meta.line_length) * meta.height,
          meta.width, meta.height)
      }));
    }
  };
}

/**
 * The prototypes' data for one layer of a model: frame count, resolution, blend, and glow.
 * @param {ModelSource} source
 * @param {string} layer
 * @returns {SheetData | undefined}
 */
function layerData(source, layer) {
  return source.data[`${source.prefix.split("/").pop()}-${layer}`];
}

/**
 * Loads one model's sheets. By default from the mod (`prefix` plus "-<layer>.png" and ".lua"),
 * exactly as the game loads them, with frame counts, resolution, and blending from the page's
 * game data. With ?out=<dir>, from render.mjs output in tools/sprites/out/<dir> (?out=. for out/
 * itself) instead, keyed by the model name.
 * @param {ModelSource} source
 * @returns {Promise<Model>}
 */
export async function loadModel(source) {
  const out = params.get("out");
  if (!out) return gameModel(source);
  const dir = `${REPO}tools/sprites/${out === "." ? "out" : `out/${out}`}`;
  /** @type {ModelMeta} */
  let meta;
  try {
    meta = await renderMeta(`${dir}/${source.model}.meta.js`);
  } catch (error) {
    if (source.fallback) return gameModel(source);
    throw error;
  }
  /** @type {Model["sheets"]} */
  const sheets = {};
  await Promise.all(Object.entries(meta.sheets).map(async ([layer, sheet]) => {
    const data = layerData(source, layer);
    if (data?.scale === 1) sheet.halfRes = true;
    sheets[layer] = makeSheet(await loadTexture(`${dir}/${source.model}-${layer}.png`), sheet, data ?? {});
  }));
  return { meta, sheets };
}

/**
 * A render.mjs `.meta.js` file sets `window.SPRITE_META`; it is a script, not a module.
 * @param {string} src
 * @returns {Promise<ModelMeta>}
 */
async function renderMeta(src) {
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = `${src}?${Date.now()}`;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`missing ${src}`));
    document.head.append(script);
  });
  const meta = window.SPRITE_META;
  if (!meta) throw new Error(`${src} did not set SPRITE_META`);
  return meta;
}

/**
 * @param {ModelSource} source
 * @returns {Promise<Model>}
 */
async function gameModel(source) {
  /** @type {ModelMeta} */
  const meta = { name: source.model, fps: 15, sheets: {} };
  /** @type {Model["sheets"]} */
  const sheets = {};
  await Promise.all(source.layers.map(async (layer) => {
    const path = `${REPO}${source.prefix}-${layer}`;
    const [layout, texture] = await Promise.all([luaSheet(path), loadTexture(`${path}.png`)]);
    // Every sheet the mod ships is in its prototypes; a missing one means game-data.json is stale.
    const data = layerData(source, layer);
    if (!data) throw new Error(`${source.prefix}-${layer}: not in game-data.json; run npm run game-data`);
    /** @type {SheetMeta} */
    const sheet = { ...layout, frame_count: data.frame_count };
    if (data.scale === 1) sheet.halfRes = true;
    meta.sheets[layer] = sheet;
    sheets[layer] = makeSheet(texture, sheet, data);
  }));
  return { meta, sheets };
}

/**
 * Loads base game pictures prepared by sprites/extract.mjs, such as the locomotive or the
 * character, keyed by name. Each is one still picture with its size and shift in sprites/sheets.json.
 * @template {keyof typeof SPRITES.sheets} K
 * @param {readonly K[]} names
 * @returns {Promise<Record<K, Sheet>>}
 */
export async function loadSprites(names) {
  /** @type {Partial<Record<K, Sheet>>} */
  const sheets = {};
  await Promise.all(names.map(async (name) => {
    const { width, height, shift, north, pixels_per_tile, line_length, frame_count } = SPRITES.sheets[name];
    const meta = { width, height, line_length, frame_count, north, pixelsPerTile: pixels_per_tile,
      shift: /** @type {[number, number]} */ ([shift[0] ?? 0, shift[1] ?? 0]) };
    sheets[name] = makeSheet(await loadTexture(`../sprites/${name}.webp`), meta);
  }));
  return /** @type {Record<K, Sheet>} */ (sheets);
}

/**
 * Loads a floor from sprites/: one picture laid out over a fixed area, placed there without tiling.
 * @param {keyof typeof SPRITES.floors} name
 * @returns {Promise<{ texture: Texture, rect: Bounds }>}
 */
export async function loadFloor(name) {
  return { texture: await loadTexture(`../sprites/${name}.webp`), rect: SPRITES.floors[name] };
}
