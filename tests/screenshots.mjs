/*
 * Makes the pictures in docs/images: the real card in headless Chrome with made-up data
 * (sample.js), at a fixed date and time. Nothing real is shown.
 *
 *   node tests/screenshots.mjs [name filter]
 */
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const card = join(here, "../dist/home-hub-card.js"), out = join(here, "../docs/images");
const tall = [480, 853], wide = [1280, 720];
const shots = { home: tall, "home-wide": wide, weather: tall, travel: tall, "travel-wide": wide, heating: tall, energy: tall,
                entrance: tall, washing: tall, lights: tall, music: tall, clock: wide };

mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), "home-hub-shots-"));
// As in run.mjs: loaded as a plain script, where import.meta isn't allowed
writeFileSync(join(tmp, "card.js"), readFileSync(card, "utf8").replaceAll("import.meta.url", JSON.stringify(pathToFileURL(card).href)));
const src = (p) => `<script src="${pathToFileURL(p)}"></script>`;
writeFileSync(join(tmp, "page.html"), `<!DOCTYPE html><meta charset="utf-8"><style>body { margin: 0; background: #16181d }</style><body>
  ${src(join(here, "sample.js"))}${src(join(tmp, "card.js"))}<script>showSample();</script>`);

const shoot = (name) => new Promise((done, fail) => {
  const [w, h] = shots[name];
  execFile("google-chrome", ["--headless", "--disable-gpu", "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files",
    `--window-size=${w},${h}`, `--force-device-scale-factor=${w < 1000 ? 1.5 : 1}`, `--user-data-dir=${join(tmp, name)}`,
    "--virtual-time-budget=4000", `--screenshot=${join(out, `${name}.png`)}`, `${pathToFileURL(join(tmp, "page.html"))}#${name}`],
    { timeout: 40e3 }, (err) => (err ? fail(err) : (console.log(`docs/images/${name}.png`), done())));
});
const queue = Object.keys(shots).filter((n) => n.includes(process.argv[2] || ""));
try { await Promise.all([1, 2, 3, 4].map(async () => { for (let n; (n = queue.shift()); ) await shoot(n); })); }
finally { rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); }
