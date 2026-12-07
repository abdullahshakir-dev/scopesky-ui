// Copies Lucide SVGs into ../icons in this library's format.
//
//   npm pack lucide-static && tar -xzf lucide-static-*.tgz
//   node scripts/import-lucide.mjs path/to/package/icons [--overwrite]
//
// Files already in ../icons are kept unless you pass --overwrite (some were
// renamed or slightly edited on purpose). Then run `npm run icons`.
// Plain Node, no dependencies.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const [src, flag] = process.argv.slice(2);
if (!src || !existsSync(src)) {
  console.error("Usage: node scripts/import-lucide.mjs <lucide-static/icons folder> [--overwrite]");
  process.exit(1);
}
const overwrite = flag === "--overwrite";
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "icons");

let added = 0;
let kept = 0;
for (const file of readdirSync(src).filter((f) => f.endsWith(".svg")).sort()) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*\.svg$/.test(file)) throw new Error(`Unexpected file name: ${file}`);
  const dest = join(out, file);
  const svg = readFileSync(join(src, file), "utf8");
  const body = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/)?.[1];
  if (!body) throw new Error(`Could not read ${file}`);
  // Keep only the plain shapes the build understands; anything else fails loudly.
  const shapes = [...body.matchAll(/<([a-z]+)\b[^>]*?\/?>/g)].map(([tag, name]) => {
    if (!["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"].includes(name)) throw new Error(`Unsupported <${name}> in ${file}`);
    return "    " + tag.replace(/\s*\/?>$/, " />").replace(/\s+/g, " ");
  });
  if (!shapes.length) throw new Error(`No shapes in ${file}`);
  const content = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n  <g id="icon">\n${shapes.join("\n")}\n  </g>\n</svg>\n`;
  try {
    // "wx" creates the file and fails if it already exists, in one step (no check-then-write race).
    writeFileSync(dest, content, { flag: overwrite ? "w" : "wx" });
    added++;
  } catch (err) {
    if (err?.code !== "EEXIST") throw err;
    kept++;
  }
}
console.log(`import-lucide: added ${added} icons, kept ${kept} existing files`);
