// Copies Pixi's browser build into vendor/, so the pages run from a plain static server (and
// GitHub Pages) with no build step. Run after changing the pixi.js version in package.json:
//   npm install && npm run vendor
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pixi = join(here, "node_modules", "pixi.js");
const { version } = JSON.parse(readFileSync(join(pixi, "package.json"), "utf8"));
mkdirSync(join(here, "vendor"), { recursive: true });
copyFileSync(join(pixi, "dist", "pixi.min.mjs"), join(here, "vendor", "pixi.min.mjs"));
copyFileSync(join(pixi, "LICENSE"), join(here, "vendor", "pixi.LICENSE"));
console.log(`vendor/pixi.min.mjs: pixi.js ${version}`);
