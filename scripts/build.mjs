// Builds dist/ from src/.
//   dist/geocities.css        the whole framework, readable
//   dist/geocities.min.css    the same, minified
//   dist/modules/**.css       each source file on its own, minified
//   dist/geocities.js         the optional JavaScript add-on, readable
//   dist/geocities.min.js     the same, minified
//   dist/geocities.global.js  the same as a classic script (sets
//                             window.RememberingGC), for <script defer>
//                             and pages opened from disk
//   dist/js/*.js              each JavaScript feature on its own, minified
import { build as esbuild } from "esbuild";
import { bundle } from "lightningcss";
import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "src");
const dist = join(root, "dist");

// Oldest browsers we support. Lightning CSS adds prefixes and fallbacks for
// these. Versions are encoded as major << 16.
const v = (major) => major << 16;
const targets = {
  chrome: v(111),
  edge: v(111),
  firefox: v(113),
  safari: v(16),
  ios_saf: v(16),
};

// Lightning CSS drops a bare layer-order statement, so we add it back to the
// top of every output file. That keeps the layers in the right order even
// when modules are loaded separately and in any order.
const LAYER_ORDER =
  "@layer gc.reset, gc.base, gc.themes, gc.layout, gc.components, gc.utilities;";

function build(filename, minify) {
  const { code, warnings } = bundle({ filename, minify, targets });
  for (const w of warnings) {
    console.warn(`warning: ${relative(root, filename)}: ${w.message}`);
  }
  let css = code.toString();
  let banner = "";
  if (css.startsWith("/*!")) {
    const end = css.indexOf("*/") + 2;
    banner = css.slice(0, end) + "\n";
    css = css.slice(end).trimStart();
  }
  return banner + LAYER_ORDER + (minify ? "" : "\n\n") + css;
}

async function cssFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await cssFiles(path)));
    else if (entry.name.endsWith(".css")) out.push(path);
  }
  return out;
}

// Source files refer to images as url("gc-assets/..."). Each output file
// gets the path from its own folder to assets/, because browsers resolve
// url() relative to the stylesheet.
function linkAssets(path, code) {
  const rel = relative(dirname(path), join(root, "assets")).split(sep).join(posix.sep);
  return code.replace(/url\((["']?)gc-assets\//g, `url($1${rel}/`);
}

async function write(path, code) {
  code = linkAssets(path, code);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, code);
  console.log(`${relative(root, path)}  ${(code.length / 1024).toFixed(1)} kB`);
}

await rm(dist, { recursive: true, force: true });

const entry = join(src, "geocities.css");
await write(join(dist, "geocities.css"), build(entry, false));
await write(join(dist, "geocities.min.css"), build(entry, true));

for (const file of await cssFiles(src)) {
  if (file === entry) continue;
  await write(join(dist, "modules", relative(src, file)), build(file, true));
}

// JavaScript: plain ES modules with no dependencies. Each entry runs its
// features once the page has loaded.
const jsEntries = join(src, "js", "entries");
const jsOptions = {
  bundle: true,
  format: "esm",
  target: ["chrome111", "edge111", "firefox113", "safari16"],
  legalComments: "none",
  banner: { js: "/*! remembering-gc JavaScript add-on. Public domain (The Unlicense). */" },
  write: false,
};

async function writeJs(entry, outfile, minify, extra = {}) {
  const result = await esbuild({ ...jsOptions, entryPoints: [entry], outfile, minify, ...extra });
  await write(outfile, result.outputFiles[0].text);
}

await writeJs(join(jsEntries, "geocities.js"), join(dist, "geocities.js"), false);
await writeJs(join(jsEntries, "geocities.js"), join(dist, "geocities.min.js"), true);
// Browsers will not load ES modules from file:// pages, so people trying a
// page on their own computer need a classic script.
await writeJs(join(jsEntries, "geocities.js"), join(dist, "geocities.global.js"), true,
  { format: "iife", globalName: "RememberingGC" });
for (const name of (await readdir(jsEntries)).sort()) {
  if (name === "geocities.js") continue;
  await writeJs(join(jsEntries, name), join(dist, "js", name), true);
}
