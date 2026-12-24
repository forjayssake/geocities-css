// Writes docs/<slug>.html for every page in docs/src/pages.mjs. The pages
// are styled with the framework itself, plus docs/docs.css.
//
// Run with: npm run docs
import { writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pages } from "../docs/src/pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// Ids must start with a letter.
const slugify = (s) => {
  const slug = s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return /^[a-z]/.test(slug) ? slug : `section-${slug}`;
};

function render(block, section) {
  if (typeof block === "string") return block;
  if (block.type === "code") {
    return `<pre class="docs-code" tabindex="0" aria-label="Code"><code>${esc(block.text)}</code></pre>`;
  }
  if (block.type === "table") {
    const rows = block.rows
      .map(([name, desc]) => `<tr><td><code>${name}</code></td><td>${desc}</td></tr>`)
      .join("\n          ");
    // Focusable so keyboard users can scroll it on a phone; named after its
    // section so every scroll area has its own name.
    return `<section class="gc-table-scroll" tabindex="0" aria-label="${section}: ${block.heading.toLowerCase()} reference">
        <table class="docs-table">
          <thead><tr><th scope="col">${block.heading}</th><th scope="col">What it does</th></tr></thead>
          <tbody>
          ${rows}
          </tbody>
        </table>
      </section>`;
  }
  if (block.type === "example") {
    const live = block.html.replaceAll("ASSETS/", "../assets/");
    const shown = block.html.replaceAll("ASSETS/", "assets/");
    const note = block.note ? `\n      <p class="docs-note">${block.note}</p>` : "";
    return `<div class="docs-example">
        <div class="docs-live">
${live}
        </div>
        <pre class="docs-code" tabindex="0" aria-label="HTML"><code>${esc(shown)}</code></pre>
      </div>${note}`;
  }
  throw new Error(`Unknown block ${JSON.stringify(block)}`);
}

function nav(current) {
  const links = pages.map((p) => {
    const here = p.slug === current ? ' aria-current="page"' : "";
    return `<li><a href="${p.slug}.html"${here}>${p.title}</a></li>`;
  });
  links.push('<li><a href="assets.html">Image sheet</a></li>');
  return links.join("\n          ");
}

function page(p) {
  const toc = p.sections.length > 2
    ? `<ul class="docs-toc">${p.sections.map(([t]) => `<li><a href="#${slugify(t)}">${t}</a></li>`).join("")}</ul>`
    : "";
  const body = p.sections.map(([title, blocks]) => `
      <section aria-labelledby="${slugify(title)}">
      <h2 id="${slugify(title)}">${title}</h2>
      ${blocks.map((b) => render(b, title)).join("\n      ")}
      </section>`).join("\n");
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${p.title.replace(/<[^>]+>/g, "")} - remembering-gc</title>
  <link rel="stylesheet" href="../dist/geocities.css">
  <link rel="stylesheet" href="docs.css">
</head>
<body class="gc-theme-white">
  <a class="docs-skip" href="#main">Skip to the content</a>
  <div class="gc-page gc-page-wide">
    <div class="gc-table-layout gc-table-layout-2 gc-borderless docs-layout">
      <nav class="docs-nav" aria-label="Documentation">
        <p class="docs-brand"><a href="index.html"><img src="../assets/gif/still/globe.gif" alt="" width="32" height="32"> remembering-gc</a></p>
        <ul class="gc-nav">
          ${nav(p.slug)}
        </ul>
        <p class="docs-demos">Demos</p>
        <ul class="gc-nav">
          <li><a href="../demo/index.html">Dave's Homepage</a></li>
          <li><a href="../demo/themes.html">All the themes</a></li>
          <li><a href="../demo/frames.html">Frames layout</a></li>
        </ul>
      </nav>
      <main id="main">
        <h1>${p.title}</h1>
        <p class="docs-intro">${p.intro}</p>
        ${toc}
${body}
        <p class="docs-footer gc-size-2">remembering-gc is in the public domain. This page is
          generated from <code>docs/src/pages.mjs</code> by <code>npm run docs</code>.</p>
      </main>
    </div>
  </div>
</body>
</html>
`;
}

for (const p of pages) {
  const out = join(root, "docs", `${p.slug}.html`);
  await writeFile(out, page(p).replace(/[ \t]+$/gm, ""));
  console.log(`docs/${p.slug}.html`);
}
