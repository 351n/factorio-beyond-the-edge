// Bakes the two Stargate technology overlays that vanilla has no icon for, as 64 x 64 PNGs in
// stargate/graphics/technology/:
//   double-track.png  two straight tracks from the game's own rail sheets, 3.2 tiles apart (the gate's
//                     double-track lanes are 4 tiles apart; closer reads better at icon size), seen from above
//   infinity.png      an infinity sign in the style of the vanilla signal icons (white, black outline)
// Run from the repository root: node tools/sprites/stargate-tech-overlays.mjs. It reads the rail
// sheets from FACTORIO_DATA (default: /Applications/factorio.app/Contents/data) and draws in headless
// Chrome through playwright-core (tools/html-emulator's dependency; CHROME_CHANNEL=chromium for Chromium).
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");
const { chromium } = createRequire(join(ROOT, "tools/html-emulator/package.json"))("playwright-core");
const DATA = process.env.FACTORIO_DATA ?? "/Applications/factorio.app/Contents/data";
const OUT = join(ROOT, "stargate/graphics/technology");

// Drawn back to front, as the rail prototype layers them.
const RAIL_LAYERS = ["rail-stone-path", "rail-stone-path-inside", "rail-ties", "rail-backplates", "rail-metals"];
const rails = RAIL_LAYERS.map(name => "data:image/png;base64," +
  readFileSync(join(DATA, "base/graphics/entity/rails/rail", `${name}.png`)).toString("base64"));

const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL ?? "chrome", headless: true });
try {
  const page = await browser.newPage();
  const result = await page.evaluate(async rails => {
    const load = src => new Promise((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = fail; i.src = src; });
    const canvas = size => { const c = document.createElement("canvas"); c.width = c.height = size; return c; };

    // The straight north rail is a 2-tile piece centred in the 256 px cell at (0, 256); the sheets use
    // 64 px a tile. A 7 x 7 tile view is halved twice, then scaled to 64 px for clean filtering.
    const T = 64, view = canvas(7 * T), g = view.getContext("2d");
    for (const img of await Promise.all(rails.map(load)))
      for (const lane of [-1.6, 1.6])
        for (let y = -1; y < 5; y++) g.drawImage(img, 0, 256, 256, 256, view.width / 2 + lane * T - 128, y * 2 * T - 64, 256, 256);
    // The technology icon draws this over the lower half of the gate. The tracks reach halfway from the
    // ring's bottom edge (36 px from the overlay's top) to its centre (0 px), 18 px from the top.
    g.clearRect(0, 0, view.width, view.height * 18 / 64);
    let src = view;
    while (src.width > 128) {
      const half = canvas(src.width / 2), h = half.getContext("2d");
      h.imageSmoothingQuality = "high"; h.drawImage(src, 0, 0, half.width, half.height); src = half;
    }
    const track = canvas(64), t = track.getContext("2d");
    t.imageSmoothingQuality = "high"; t.drawImage(src, 0, 0, 64, 64);

    const infinity = canvas(64), c = infinity.getContext("2d");
    const path = new Path2D("M32 32c-6-8-11-12-17-12a12 12 0 0 0 0 24c6 0 11-4 17-12s11-12 17-12a12 12 0 0 1 0 24c-6 0-11-4-17-12z");
    c.lineJoin = "round";
    c.strokeStyle = "#111"; c.lineWidth = 13; c.stroke(path);
    c.strokeStyle = "#eee"; c.lineWidth = 7; c.stroke(path);

    return { "double-track": track.toDataURL(), infinity: infinity.toDataURL() };
  }, rails);
  for (const [name, url] of Object.entries(result)) {
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(url.split(",")[1], "base64"));
    console.log(`wrote stargate/graphics/technology/${name}.png`);
  }
} finally {
  await browser.close();
}
