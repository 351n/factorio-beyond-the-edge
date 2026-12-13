// Seeded randomness for the models, so tests and recorded frames are repeatable. The live pages
// seed from the clock; tests and captures pass a fixed seed.

/**
 * A random number generator in [0, 1) (mulberry32).
 * @param {number} seed
 * @returns {() => number}
 */
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Subtracting a start time before flooring a frame number can land just below a frame boundary
 * (`(32 / 15 - 2) * 15` is just under 2); a small tolerance in frame units keeps the exact frame.
 * @param {number} seconds
 * @param {number} fps
 */
export const frameAt = (seconds, fps) => Math.floor(seconds * fps + 1e-6);

/** @param {number} x */
export const smoothstep = (x) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

/**
 * @param {number} value
 * @param {number} [low]
 * @param {number} [high]
 */
export const clamp = (value, low = 0, high = 1) => Math.max(low, Math.min(high, value));

/**
 * A recording variant: a state name and optional flags, as `active@night,double`.
 * @param {string} variant
 * @returns {{ name: string, flags: Set<string> }}
 */
export function parseVariant(variant) {
  const [name = "", flags = ""] = variant.split("@");
  return { name, flags: new Set(flags.split(",").filter(Boolean)) };
}
