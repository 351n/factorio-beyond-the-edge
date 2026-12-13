// Unit tests for the Lua constant reader: node --test (from tools/html-emulator, `npm run test:unit`).
import assert from "node:assert/strict";
import { test } from "node:test";
import { readConstants } from "../game-data/lua.js";

/** @param {string} source */
const read = (source) => Object.fromEntries(readConstants(source));

test("literals, arithmetic, and references to earlier constants", () => {
  assert.deepEqual(read(`
    local A = 5 * 60 -- five seconds
    local B = A / 2 + 1
    local C = -2 ^ 2
    local D = "text" .. "s"
    local E = 0x10
  `), { A: 300, B: 151, C: -4, D: "texts", E: 16 });
});

test("tables: arrays, records, nesting, indexing, and fields", () => {
  const out = read(`
    local LIST = {2, 4, 6}
    local FIRST = LIST[1] - 1
    local WAVES = {
      {delay = 46, color = {0.35, 0.75, 1}, sweep = true},
      {delay = 56, color = {0.6, 0.45, 1}}; -- semicolons separate too
    }
    local DELAY = WAVES[2].delay
    local KEYED = {["spider-unit"] = true}
  `);
  assert.deepEqual(out.LIST, [2, 4, 6]);
  assert.equal(out.FIRST, 1);
  assert.equal(out.DELAY, 56);
  assert.deepEqual(out.KEYED, { "spider-unit": true });
});

test("math functions", () => {
  const out = read("local slope = math.tan(math.rad(50))\nlocal R = math.max(1, 3, 2)");
  assert.ok(Math.abs(Number(out.slope) - Math.tan(50 * Math.PI / 180)) < 1e-12);
  assert.equal(out.R, 3);
});

test("skips what it cannot evaluate, and locals inside blocks", () => {
  const out = read(`
    local NORTH = defines.direction.north
    local F = compute(3)
    local G = 1 + f()
    local SPEED = 2
    local function step()
      local SPEED = 99
      if x then local INNER = 1 end
    end
    for i = 1, 3 do local LOOP = i end
    local AFTER = SPEED * 2
  `);
  assert.deepEqual(out, { SPEED: 2, AFTER: 4 });
});

test("comments, long strings, and escapes", () => {
  const out = read(`
    --[[ local HIDDEN = 1 ]]
    local S = 'it\\'s'
    local L = [[long
text]]
    --[==[ local ALSO = 2 ]==]
    local N = 3
  `);
  assert.deepEqual(out, { S: "it's", L: "long\ntext", N: 3 });
});
