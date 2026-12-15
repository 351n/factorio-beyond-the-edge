// Reads constants from the mods' Lua sources without a Lua interpreter: every top-level
// `local NAME = <expression>` whose expression is a literal, a table constructor, arithmetic, a
// reference to an earlier constant (with `.field` and `[index]`), or a `math.*` call. Anything else,
// such as `defines.direction.north` or a function call, is skipped. Locals inside functions and
// blocks are ignored, so a later inner `local SPEED` cannot shadow a file constant.

/** @typedef {number | string | boolean | null | LuaValue[] | { [key: string]: LuaValue }} LuaValue */
/** @typedef {{ type: "number" | "string" | "name" | "op" | "eof", value: string }} Token */

const KEYWORDS_OPEN = new Set(["function", "if", "do", "repeat"]);
const KEYWORDS_CLOSE = new Set(["end", "until"]);
/** @type {Record<string, (...args: number[]) => number>} */
const MATH = {
  rad: (d) => d * Math.PI / 180, deg: (r) => r * 180 / Math.PI, tan: Math.tan, sin: Math.sin, cos: Math.cos,
  sqrt: Math.sqrt, abs: Math.abs, floor: Math.floor, ceil: Math.ceil, min: Math.min, max: Math.max
};

/**
 * @param {string} source
 * @returns {Token[]}
 */
export function tokenize(source) {
  /** @type {Token[]} */
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    const space = /^\s+/.exec(rest);
    if (space) { i += space[0].length; continue; }
    const longComment = /^--\[(=*)\[[\s\S]*?\]\1\]/.exec(rest);
    if (longComment) { i += longComment[0].length; continue; }
    if (rest.startsWith("--")) { const end = source.indexOf("\n", i); i = end < 0 ? source.length : end; continue; }
    const longString = /^\[(=*)\[([\s\S]*?)\]\1\]/.exec(rest);
    if (longString) { tokens.push({ type: "string", value: longString[2] ?? "" }); i += longString[0].length; continue; }
    const number = /^(0[xX][0-9a-fA-F]+|(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?)/.exec(rest);
    if (number) { tokens.push({ type: "number", value: number[0] }); i += number[0].length; continue; }
    const quote = rest[0];
    if (quote === '"' || quote === "'") {
      let j = i + 1, text = "";
      while (j < source.length && source[j] !== quote) {
        if (source[j] === "\\") { text += source[j + 1] === "n" ? "\n" : source[j + 1] ?? ""; j += 2; } else text += source[j++];
      }
      tokens.push({ type: "string", value: text });
      i = j + 1;
      continue;
    }
    const name = /^[A-Za-z_][A-Za-z0-9_]*/.exec(rest);
    if (name) { tokens.push({ type: "name", value: name[0] }); i += name[0].length; continue; }
    const op = /^(\.\.\.|\.\.|==|~=|<=|>=|\/\/|::|[-+*/%^#<>=(){}[\];:,.])/.exec(rest);
    if (op) { tokens.push({ type: "op", value: op[0] }); i += op[0].length; continue; }
    i++;
  }
  tokens.push({ type: "eof", value: "" });
  return tokens;
}

class Unsupported extends Error {}

/**
 * Evaluates the constant expression starting at `tokens[start]`.
 * @param {Token[]} tokens
 * @param {number} start
 * @param {Map<string, LuaValue>} env
 * @returns {{ value: LuaValue, end: number }}
 */
function parseExpression(tokens, start, env) {
  let i = start;
  const peek = () => tokens[i] ?? { type: "eof", value: "" };
  const next = () => tokens[i++] ?? { type: "eof", value: "" };
  /** @param {string} value */
  const expect = (value) => { if (next().value !== value) throw new Unsupported(`expected ${value}`); };
  /** @param {LuaValue} v */
  const num = (v) => { if (typeof v !== "number") throw new Unsupported("not a number"); return v; };

  /** @returns {LuaValue} */
  const concat = () => {
    const left = additive();
    if (peek().value !== "..") return left;
    next();
    const right = concat();
    if ((typeof left !== "string" && typeof left !== "number") || (typeof right !== "string" && typeof right !== "number")) throw new Unsupported("..");
    return `${left}${right}`;
  };
  /** @returns {LuaValue} */
  const additive = () => {
    let left = multiplicative();
    while (peek().value === "+" || peek().value === "-") {
      const op = next().value, right = multiplicative();
      left = op === "+" ? num(left) + num(right) : num(left) - num(right);
    }
    return left;
  };
  /** @returns {LuaValue} */
  const multiplicative = () => {
    let left = unary();
    while (["*", "/", "%", "//"].includes(peek().value)) {
      const op = next().value, a = num(left), b = num(unary());
      left = op === "*" ? a * b : op === "/" ? a / b : op === "//" ? Math.floor(a / b) : a - Math.floor(a / b) * b;
    }
    return left;
  };
  /** @returns {LuaValue} */
  const unary = () => {
    if (peek().value === "-") { next(); return -num(unary()); }
    if (peek().value === "#") { next(); const v = unary(); if (!Array.isArray(v)) throw new Unsupported("#"); return v.length; }
    return power();
  };
  /** @returns {LuaValue} */
  const power = () => {
    const base = postfix();
    if (peek().value === "^") { next(); return num(base) ** num(unary()); }
    return base;
  };
  /** @returns {LuaValue} */
  const postfix = () => {
    const token = next();
    /** @type {LuaValue} */
    let value;
    if (token.type === "number") value = Number(token.value);
    else if (token.type === "string") value = token.value;
    else if (token.value === "true" || token.value === "false") value = token.value === "true";
    else if (token.value === "nil") value = null;
    else if (token.value === "(") { value = concat(); expect(")"); }
    else if (token.value === "{") value = table();
    else if (token.value === "math" && peek().value === ".") {
      next();
      const field = next().value;
      if (field === "pi") value = Math.PI;
      else if (field === "huge") value = Infinity;
      else {
        const fn = MATH[field];
        if (!fn) throw new Unsupported(`math.${field}`);
        expect("(");
        /** @type {number[]} */
        const args = [];
        while (peek().value !== ")") { args.push(num(additive())); if (peek().value === ",") next(); }
        expect(")");
        value = fn(...args);
      }
    } else if (token.type === "name") {
      if (!env.has(token.value)) throw new Unsupported(`unknown ${token.value}`);
      value = /** @type {LuaValue} */ (env.get(token.value));
    } else throw new Unsupported(`unexpected ${token.value}`);
    for (;;) {
      if (peek().value === "." && tokens[i + 1]?.type === "name") {
        next();
        const key = next().value;
        if (!value || typeof value !== "object" || Array.isArray(value) || !(key in value)) throw new Unsupported(`.${key}`);
        value = /** @type {LuaValue} */ (value[key]);
      } else if (peek().value === "[") {
        next();
        const key = additive();
        expect("]");
        if (Array.isArray(value) && typeof key === "number") {
          const item = value[key - 1];
          if (item === undefined) throw new Unsupported("index out of range");
          value = item;
        } else if (value && typeof value === "object" && !Array.isArray(value) && typeof key === "string" && key in value) {
          value = /** @type {LuaValue} */ (value[key]);
        } else throw new Unsupported("index");
      } else if (peek().value === "(" || peek().value === ":") throw new Unsupported("call");
      else return value;
    }
  };
  /**
   * A table constructor, after its `{`: an array when it has only positional fields.
   * @returns {LuaValue}
   */
  const table = () => {
    /** @type {LuaValue[]} */
    const items = [];
    /** @type {Record<string, LuaValue>} */
    const fields = {};
    let keyed = false;
    while (peek().value !== "}") {
      if (peek().type === "name" && tokens[i + 1]?.value === "=") {
        const key = next().value;
        next();
        fields[key] = concat();
        keyed = true;
      } else if (peek().value === "[") {
        next();
        const key = additive();
        expect("]");
        expect("=");
        fields[String(key)] = concat();
        keyed = true;
      } else items.push(concat());
      if (peek().value === "," || peek().value === ";") next();
      else if (peek().value !== "}") throw new Unsupported("table separator");
    }
    next();
    if (!keyed) return items;
    items.forEach((item, index) => { fields[String(index + 1)] = item; });
    return fields;
  };

  const value = concat();
  return { value, end: i };
}

/**
 * The constants a Lua file defines at its top level, in source order.
 * @param {string} source
 * @returns {Map<string, LuaValue>}
 */
export function readConstants(source) {
  const tokens = tokenize(source);
  /** @type {Map<string, LuaValue>} */
  const env = new Map();
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!token || token.type !== "name") continue;
    // `local function f` opens a block like `function`; the keyword itself is counted below.
    if (KEYWORDS_OPEN.has(token.value)) { depth++; continue; }
    if (KEYWORDS_CLOSE.has(token.value)) { depth--; continue; }
    if (depth !== 0 || token.value !== "local") continue;
    const name = tokens[i + 1], equals = tokens[i + 2];
    if (name?.type !== "name" || equals?.value !== "=") continue;
    try {
      const { value, end } = parseExpression(tokens, i + 3, env);
      // Only whole statements: `local X = 1 + f()` must not keep `1`.
      const after = tokens[end];
      if (after && (after.value === "(" || after.value === ":" || after.value === "and" || after.value === "or")) continue;
      env.set(name.value, value);
      i = end - 1;
    } catch (error) {
      if (!(error instanceof Unsupported)) throw error;
    }
  }
  return env;
}
