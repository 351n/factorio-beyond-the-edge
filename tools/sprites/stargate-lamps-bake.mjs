// Splits the Stargate's lamp light so every track layout shares one sheet:
//   node tools/sprites/stargate-lamps-bake.mjs
// Run after rendering models/stargate.js with --export, which writes stargate-glow-lights.png plus a
// -single and -double copy, each missing the lamps its track covers. Light is additive, so in light
// terms (colour × alpha) the bake stores:
//   base:   the light every layout shows, min(single, double)  -> stargate-glow-lights.png
//   centre: what a single track hides, double - base           -> stargate-glow-lights-lanes.png
//   sides:  what a double track hides, single - base
//   both:   what either hides, plain - max(single, double)
// so no track draws base + centre + sides + both, one track base + sides, and two tracks
// base + centre, each exactly its old sheet. It then deletes the -single and -double sheets.
// Plain Node (zlib): a canvas would premultiply and round away dim light.
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const GATE = join(ROOT, "stargate/graphics/entity/stargate");
const sheet = (name) => join(GATE, `stargate-${name}`);
// Factorio's high-resolution sprites: 64 pixels a tile.
const TILE = 64;

/** Decodes an 8-bit RGBA, non-interlaced PNG, as render.mjs writes them. */
function readPng(file) {
  const data = readFileSync(file);
  let width = 0, height = 0;
  const idat = [];
  for (let at = 8; at < data.length;) {
    const length = data.readUInt32BE(at), type = data.toString("ascii", at + 4, at + 8);
    const body = data.subarray(at + 8, at + 8 + length);
    if (type === "IHDR") {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      if (body[8] !== 8 || body[9] !== 6 || body[12] !== 0) throw new Error(`${file}: not 8-bit RGBA, non-interlaced`);
    } else if (type === "IDAT") idat.push(body);
    at += 12 + length;
  }
  const raw = inflateSync(Buffer.concat(idat));
  const out = new Uint8Array(width * height * 4), stride = width * 4;
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= 4 ? out[y * stride + x - 4] : 0, b = y ? out[(y - 1) * stride + x] : 0;
      const c = x >= 4 && y ? out[(y - 1) * stride + x - 4] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const predict = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      out[y * stride + x] = (row[x] + predict) & 255;
    }
  }
  return { width, height, data: out };
}

function writePng(file, { width, height, data }) {
  const crcTable = Array.from({ length: 256 }, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (buf) => {
    let c = 0xffffffff;
    for (const byte of buf) c = crcTable[(c ^ byte) & 255] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk = (type, body) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(body.length, 0);
    head.write(type, 4, "ascii");
    const tail = Buffer.alloc(4);
    tail.writeUInt32BE(crc(Buffer.concat([head.subarray(4), body])), 0);
    return Buffer.concat([head, body, tail]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 6, 0, 0, 0], 8);
  const stride = width * 4, raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) raw.set(data.subarray(y * stride, (y + 1) * stride), y * (stride + 1) + 1);
  writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", header),
    chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]));
}

/** The util.sprite_load fields render.mjs writes beside each sheet. */
function readLua(name) {
  const text = readFileSync(`${sheet(name)}.lua`, "utf8");
  const number = (key) => Number(text.match(new RegExp(`${key}\\s*=\\s*(-?[\\d.]+)`))[1]);
  const shift = text.match(/shift = \{([^}]+)\}/)[1].split(",").map(Number);
  return { width: number("width"), height: number("height"), shift };
}

if (!existsSync(`${sheet("glow-lights-single")}.png`)) {
  console.log("no stargate-glow-lights-single.png: the lamps are already split");
  process.exit(0);
}
const meta = readLua("glow-lights");
for (const name of ["glow-lights-single", "glow-lights-double"]) {
  const other = readLua(name);
  if (other.width !== meta.width || other.height !== meta.height || String(other.shift) !== String(meta.shift)) {
    throw new Error(`${name} does not line up with glow-lights`);
  }
}
const [plain, single, double] = ["glow-lights", "glow-lights-single", "glow-lights-double"].map((n) => readPng(`${sheet(n)}.png`));
const { width, height } = plain;
const pieces = { base: [], centre: [], sides: [], both: [] };
for (const key in pieces) pieces[key] = new Float32Array(width * height * 3);
// A glow pixel adds colour × alpha (Factorio premultiplies on load).
const light = (image, i, k) => image.data[i * 4 + k] * image.data[i * 4 + 3] / 255;
for (let i = 0; i < width * height; i++) {
  for (let k = 0; k < 3; k++) {
    const p = light(plain, i, k), s = light(single, i, k), d = light(double, i, k);
    const base = Math.min(s, d);
    pieces.base[i * 3 + k] = base;
    pieces.centre[i * 3 + k] = d - base;
    pieces.sides[i * 3 + k] = s - base;
    pieces.both[i * 3 + k] = Math.max(0, p - Math.max(s, d));
  }
}
/** Light back into the glow format: alpha the brightest channel, colour divided by it. */
function encode(values, x0, y0, w, h) {
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y0 + y) * width + x0 + x, o = (y * w + x) * 4;
    const peak = Math.round(Math.max(values[i * 3], values[i * 3 + 1], values[i * 3 + 2]));
    if (peak < 1) continue;
    for (let k = 0; k < 3; k++) data[o + k] = Math.min(255, Math.round(values[i * 3 + k] * 255 / peak));
    data[o + 3] = peak;
  }
  return data;
}
/** The rectangle holding a piece's light, two pixels of margin, or null when it has none. */
function bounds(values) {
  let x0 = width, y0 = height, x1 = -1, y1 = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 3;
    if (Math.max(values[i], values[i + 1], values[i + 2]) < 0.5) continue;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  if (x1 < 0) return null;
  x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2);
  return { x0, y0, w: Math.min(width - 1, x1 + 2) - x0 + 1, h: Math.min(height - 1, y1 + 2) - y0 + 1 };
}

writePng(`${sheet("glow-lights")}.png`, { width, height, data: encode(pieces.base, 0, 0, width, height) });
// The three pieces side by side in one small sheet; each layout reads its parts with x, y, width, height.
const placed = [];
let packedW = 0, packedH = 0;
for (const name of ["centre", "sides", "both"]) {
  const box = bounds(pieces[name]);
  if (!box) continue;
  placed.push({ name, box, x: packedW });
  packedW += box.w;
  packedH = Math.max(packedH, box.h);
}
const packed = new Uint8Array(packedW * packedH * 4);
for (const { name, box, x } of placed) {
  const data = encode(pieces[name], box.x0, box.y0, box.w, box.h);
  for (let y = 0; y < box.h; y++) packed.set(data.subarray(y * box.w * 4, (y + 1) * box.w * 4), (y * packedW + x) * 4);
}
writePng(`${sheet("glow-lights-lanes")}.png`, { width: packedW, height: packedH, data: packed });
const fields = placed.map(({ name, box, x }) => {
  const shift = [meta.shift[0] + (box.x0 + box.w / 2 - width / 2) / TILE, meta.shift[1] + (box.y0 + box.h / 2 - height / 2) / TILE];
  return `  ${name} = {x = ${x}, y = 0, width = ${box.w}, height = ${box.h}, shift = {${shift[0]}, ${shift[1]}}},`;
});
writeFileSync(`${sheet("glow-lights-lanes")}.lua`, `-- Generated by tools/sprites/stargate-lamps-bake.mjs from the rendered lamp sheets; re-run it instead of editing.
-- The lamps a track covers, cut out of stargate-glow-lights.png: centre (hidden by one track),
-- sides (hidden by two), and both (hidden by either). A layout draws the pieces its tracks leave visible.
---@type BteLaneSheet
local sheet = {
${fields.join("\n")}
}
return sheet
`);
for (const name of ["glow-lights-single", "glow-lights-double"]) for (const ext of ["png", "lua"]) unlinkSync(`${sheet(name)}.${ext}`);
console.log(`split the lamps into stargate-glow-lights.png and a ${packedW}x${packedH} stargate-glow-lights-lanes.png (${placed.map((p) => p.name).join(", ")})`);
