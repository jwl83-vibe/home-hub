/*
 * Builds dist/ from src/: joins the modules into one readable file and copies the font.
 *
 *   npm run build              writes dist/
 *   npm run build -- --check   only checks that dist/ is up to date
 */
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const result = await build({
  absWorkingDir: root, entryPoints: ["src/home-hub-card.js"], bundle: true, write: false,
  format: "esm", target: "es2022", charset: "utf8",
  banner: { js: "/* Home hub card. Built from src/ by `npm run build`: don't edit this file. */" },
});
const files = { "home-hub-card.js": Buffer.from(result.outputFiles[0].contents) };
for (const f of ["InterVariable.woff2", "Inter-LICENSE.txt"]) files[f] = readFileSync(join(root, "src/fonts", f));

const current = (f) => { try { return readFileSync(join(root, "dist", f)); } catch { return null; } };
const stale = Object.keys(files).filter((f) => !current(f)?.equals(files[f]));
if (process.argv.includes("--check")) {
  if (stale.length) { console.error(`dist/ is out of date (${stale.join(", ")}): run npm run build and commit it`); process.exit(1); }
  console.log("dist/ is up to date");
} else {
  mkdirSync(join(root, "dist"), { recursive: true });
  for (const f of stale) writeFileSync(join(root, "dist", f), files[f]);
  console.log(stale.length ? `Built ${stale.map((f) => `dist/${f}`).join(", ")}` : "dist/ is already up to date");
}
