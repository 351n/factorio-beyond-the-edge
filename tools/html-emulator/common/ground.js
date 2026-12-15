// The starfield around a space platform, drawn once into a texture. Floors are pictures in sprites/.
/** @import { Bounds } from "./types.ts" */
import { Texture } from "pixi.js";

const PIXELS_PER_TILE = 32;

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
