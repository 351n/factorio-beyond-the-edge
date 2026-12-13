// Floors under the buildings, pre-rendered once into textures. Both images are half-size copies of
// the game's terrain at 32 px per tile: ground.webp holds 16 variations of Nauvis grass-1 (128 px,
// 4 tiles each), platform.webp 16 variations of the space platform tile (64 px, 2 tiles each).
/** @import { Bounds } from "./types.ts" */
import { Texture } from "pixi.js";

const PIXELS_PER_TILE = 32;

/** @typedef {"grass" | "platform"} Floor */

/** @type {Record<Floor, { src: string, tiles: number, pixels: number }>} */
const FLOORS = {
  grass: { src: "../common/ground.webp", tiles: 4, pixels: 128 },
  platform: { src: "../common/platform.webp", tiles: 2, pixels: 64 }
};

/**
 * @param {string} src
 * @returns {Promise<HTMLImageElement>}
 */
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`missing ${src}`));
    image.src = src;
  });
}

/**
 * A stable pseudo-random variation for one floor cell, so the pattern does not depend on the view.
 * @param {number} x
 * @param {number} y
 */
function variation(x, y) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) % 16;
}

/**
 * Renders a floor over `rect`, with its cells aligned to `origin` (in tiles), into one texture.
 * @param {Floor} floor
 * @param {Bounds} rect
 * @param {readonly [number, number]} [origin]
 * @returns {Promise<Texture>}
 */
export async function floorTexture(floor, rect, origin = [-1, -1]) {
  const { src, tiles, pixels } = FLOORS[floor];
  const image = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((rect.right - rect.left) * PIXELS_PER_TILE);
  canvas.height = Math.ceil((rect.bottom - rect.top) * PIXELS_PER_TILE);
  const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  const first = (/** @type {number} */ edge, /** @type {number} */ o) => Math.floor((edge - o) / tiles);
  for (let cy = first(rect.top, origin[1]); origin[1] + cy * tiles < rect.bottom; cy++) {
    for (let cx = first(rect.left, origin[0]); origin[0] + cx * tiles < rect.right; cx++) {
      const x = (origin[0] + cx * tiles - rect.left) * PIXELS_PER_TILE, y = (origin[1] + cy * tiles - rect.top) * PIXELS_PER_TILE;
      context.drawImage(image, variation(cx, cy) * pixels, 0, pixels, pixels, x, y, tiles * PIXELS_PER_TILE, tiles * PIXELS_PER_TILE);
    }
  }
  return Texture.from(canvas);
}

/**
 * A fixed starfield over `rect`, for space around a platform.
 * @param {Bounds} rect
 * @param {number} [seed]
 */
export function starsTexture(rect, seed = 7) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil((rect.right - rect.left) * PIXELS_PER_TILE);
  canvas.height = Math.ceil((rect.bottom - rect.top) * PIXELS_PER_TILE);
  const context = /** @type {CanvasRenderingContext2D} */ (canvas.getContext("2d"));
  context.fillStyle = "#020306";
  context.fillRect(0, 0, canvas.width, canvas.height);
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const count = Math.round(canvas.width * canvas.height / 900);
  for (let i = 0; i < count; i++) {
    const x = random() * canvas.width, y = random() * canvas.height, b = random();
    context.fillStyle = `rgba(200,215,255,${0.15 + b * 0.6})`;
    const size = b > 0.9 ? 2 : 1;
    context.fillRect(x, y, size, size);
  }
  return Texture.from(canvas);
}
