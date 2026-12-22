/*
 * Simulated tests for the home hub card: the real card in headless Chrome, against a
 * fake Home Assistant (harness.js) that replays awkward device behaviour. Nothing real
 * is touched. Each scenario (scenarios.js) runs in its own page, on virtual time, so a
 * two-minute timeout takes a moment.
 *
 *   node tests/run.mjs [name filter] [--card path/to/home-hub-card.js]
 */
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const ci = args.indexOf("--card");
const card = resolve(ci >= 0 ? args.splice(ci, 2)[1] : join(here, "../dist/home-hub-card.js"));
const filter = (args[0] || "").toLowerCase();
const src = (p) => `<script src="${pathToFileURL(p)}"></script>`;
const names = [...readFileSync(join(here, "scenarios.js"), "utf8").matchAll(/^scenario\("([^"]+)"/gm)].map((m) => m[1])
  .filter((n) => n.toLowerCase().includes(filter));

const tmp = mkdtempSync(join(tmpdir(), "home-hub-"));
// The tests load the card as a plain script (to reach its constants), where import.meta isn't allowed
const plain = join(tmp, "card.js");
writeFileSync(plain, readFileSync(card, "utf8").replaceAll("import.meta.url", JSON.stringify(pathToFileURL(card).href)));
writeFileSync(join(tmp, "page.html"), `<!DOCTYPE html><meta charset="utf-8"><body><pre id="out"></pre>
  ${src(join(here, "harness.js"))}${src(plain)}${src(join(here, "scenarios.js"))}<script>runScenario();</script>`);

const run = (name, i) => new Promise((done) => {
  execFile("google-chrome", ["--headless", "--disable-gpu", "--no-first-run", "--window-size=480,900",
    `--user-data-dir=${join(tmp, `p${i}`)}`, "--virtual-time-budget=600000", "--dump-dom",
    `${pathToFileURL(join(tmp, "page.html"))}#${encodeURIComponent(name)}`], { timeout: 90e3, maxBuffer: 32e6 }, (err, out) => {
    const m = /<pre id="out">([\s\S]*?)<\/pre>/.exec(out || "");
    const text = (m?.[1] || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
    let r;
    try { r = JSON.parse(text); } catch { r = [{ ok: false, what: "ran to the end", got: err?.message || text || "no result" }]; }
    done({ name, r });
  });
});

const results = [];
const queue = names.map((n, i) => [n, i]);
await Promise.all([1, 2, 3, 4].map(async () => { for (let q; (q = queue.shift()); ) results[q[1]] = await run(...q); }));
let failed = 0;
for (const { name, r } of results) {
  const bad = r.filter((x) => !x.ok);
  failed += bad.length ? 1 : 0;
  console.log(`${bad.length ? "FAIL" : "ok  "}  ${name}`);
  bad.forEach((x) => console.log(`        ✗ ${x.what}  (got ${x.got})`));
}
console.log(`\n${results.length - failed} of ${results.length} scenarios pass`);
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
process.exit(failed ? 1 : 0);
