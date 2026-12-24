// Checks every theme's color pairs against WCAG 2 AA contrast:
// 4.5:1 for text, 3:1 for focus outlines.
//
// Text is checked against the color behind it. That is the gc-page backing
// when the theme gives it one; otherwise it is the page color and every
// color that covers at least 5% of the theme's background tile (from
// assets/manifest.json). Gradients are checked at each of their colors.
//
// Run with: npm run contrast
import { readFile, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const themesDir = join(root, "src", "themes");
const TILE_SHARE = 0.05;

const manifest = JSON.parse(await readFile(join(root, "assets", "manifest.json"), "utf8"));

function parseVars(css) {
  const vars = {};
  for (const [, name, value] of css.matchAll(/--gc-([\w-]+)\s*:\s*([^;]+);/g)) {
    vars[name] = value.replace(/\s+/g, " ").trim();
  }
  return vars;
}

// Each innermost rule that sets --gc-* properties, keyed by theme name.
async function readThemes() {
  const themes = {};
  for (const file of (await readdir(themesDir)).sort()) {
    const css = (await readFile(join(themesDir, file), "utf8")).replace(/\/\*[\s\S]*?\*\//g, "");
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const vars = parseVars(body);
      if (!Object.keys(vars).length) continue;
      for (const [, name] of selector.matchAll(/\.gc-theme-([\w-]+)/g)) {
        themes[name] = { ...themes[name], ...vars };
      }
    }
  }
  const base = themes.classic;
  for (const name of Object.keys(themes)) themes[name] = { ...base, ...themes[name] };
  return themes;
}

function hexes(value) {
  return [...(value ?? "").matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map((m) => {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1];
    return "#" + h.toLowerCase();
  });
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function tileColors(value) {
  const m = /gc-assets\/([^"')]+)/.exec(value ?? "");
  if (!m) return [];
  const entry = manifest.find((e) => e.file === `assets/${m[1]}`);
  if (!entry) throw new Error(`No manifest entry for ${m[1]}`);
  return entry.colors.filter((c) => c.share >= TILE_SHARE).map((c) => c.color);
}

const themes = await readThemes();
let failures = 0;

for (const [name, v] of Object.entries(themes)) {
  const pageBacked = v["page-bg"] !== "transparent";
  const behindText = pageBacked
    ? hexes(v["page-bg"])
    : [...new Set([...hexes(v.bg), ...tileColors(v["bg-image"])])];
  const pageText = v["page-text"] === "inherit" ? v.text : v["page-text"];

  const checks = [
    ["text", pageText, behindText, 4.5],
    ["heading", v.heading === "inherit" ? pageText : v.heading, behindText, 4.5],
    ["link", v.link, behindText, 4.5],
    ["visited link", v["link-visited"], behindText, 4.5],
    ["hovered link", v["link-hover"], behindText, 4.5],
    ["focus outline", v.focus, behindText, 3],
    ["button text", v["face-text"], hexes(v.face), 4.5],
    ["webring link", v["webring-link"] ?? v.link, hexes(v.face), 4.5],
    ["webring visited", v["webring-link-visited"] ?? v["link-visited"], hexes(v.face), 4.5],
    ["field text", v["field-text"], hexes(v.field), 4.5],
    ["panel text", v["panel-text"], hexes(v["panel-bg"]), 4.5],
    ["title bar text", v["title-text"], hexes(v["title-bg"]), 4.5],
  ];

  const lines = [];
  for (const [label, fg, backs, min] of checks) {
    const [color] = hexes(fg);
    const worst = Math.min(...backs.map((b) => ratio(color, b)));
    const ok = worst >= min;
    if (!ok) failures++;
    lines.push(`  ${ok ? "ok  " : "FAIL"} ${label.padEnd(16)} ${worst.toFixed(2).padStart(5)}:1` +
      `  (${color} on ${backs.join(", ")}; needs ${min}:1)`);
  }
  console.log(`${name}${pageBacked ? " (text on the gc-page backing)" : ""}`);
  console.log(lines.join("\n"));
}

if (failures) {
  console.error(`\n${failures} color pair(s) below WCAG AA contrast.`);
  process.exit(1);
}
console.log(`\nAll ${Object.keys(themes).length} themes pass WCAG AA contrast.`);
