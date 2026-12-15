// Serves the repository for the emulator pages, with caching turned off. A page's modules and
// game-data.json are imported by fixed URLs, so a browser that kept old copies mixed them with new
// code after an edit and the page broke until a hard reload. `no-store` makes every load fetch
// everything again (all local, so it costs nothing).
//   node serve.mjs [port]    default 8791; the tests pass 0 for any free port
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "../..");

/** @type {Record<string, string>} */
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".svg": "image/svg+xml", ".ogg": "audio/ogg", ".lua": "text/plain" };

/**
 * Starts the server on 127.0.0.1 and returns the emulator's base address.
 * @param {number} port
 */
export async function serve(port) {
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
    const file = join(ROOT, path.endsWith("/") ? `${path}index.html` : path);
    try {
      if (!file.startsWith(ROOT)) throw new Error("outside");
      const body = await readFile(file);
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream", "cache-control": "no-store" }).end(body);
    } catch {
      res.writeHead(404, { "cache-control": "no-store" }).end();
    }
  });
  await new Promise((done) => server.listen(port, "127.0.0.1", () => done(undefined)));
  const address = server.address();
  const base = `http://127.0.0.1:${typeof address === "object" && address ? address.port : port}/tools/html-emulator/`;
  return { server, base };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { base } = await serve(Number(process.argv[2] ?? 8791));
  console.log(`Serving the emulators at ${base} (no caching). Ctrl+C stops.`);
}
