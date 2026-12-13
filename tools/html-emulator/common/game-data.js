// Turns a page's game-data.json into typed values. JSON imports type strings as `string` and
// arrays as `number[]`; these checks narrow them, and fail loudly if the generator's output and the
// pages drift apart.
/** @import { Rgb, SheetData } from "./types.ts" */

/**
 * @param {unknown} value
 * @param {string} where
 * @returns {Rgb}
 */
export function rgb(value, where) {
  if (!Array.isArray(value) || value.length !== 3) throw new Error(`${where}: not an RGB triple`);
  const [r, g, b] = value;
  if (typeof r !== "number" || typeof g !== "number" || typeof b !== "number") throw new Error(`${where}: not an RGB triple`);
  return [r, g, b];
}

/**
 * @param {Record<string, { frame_count: number, scale: number, blend: string, glow: boolean, shadow: boolean,
 *   tints: unknown[], animation_speeds: number[] }>} raw
 * @returns {Record<string, SheetData>}
 */
export function sheetData(raw) {
  /** @type {Record<string, SheetData>} */
  const out = {};
  for (const [name, entry] of Object.entries(raw)) {
    if (entry.blend !== "normal" && entry.blend !== "add") throw new Error(`sheet ${name}: blend ${entry.blend}`);
    out[name] = { ...entry, blend: entry.blend, tints: entry.tints.map((t, i) => rgb(t, `sheet ${name} tint ${i}`)) };
  }
  return out;
}
