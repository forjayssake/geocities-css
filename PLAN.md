# geocities-css: framework plan

> All seven milestones are done; version 1.0.0 is ready to publish. See
> [CHANGELOG.md](CHANGELOG.md).

## Goals

1. Let anyone make a page that looks like a 1996–2001 GeoCities homepage by
   adding one stylesheet and a few classes.
2. Use only modern, standards-compliant CSS. No hacks for old browsers and no
   deprecated HTML (`<marquee>`, `<blink>`, `<font>`, `<center>`): CSS
   recreates their effects.
3. Work on any device: phones, tablets and desktops, touch and mouse.
4. Ship a library of animated GIFs and static images that are original to
   this project, so they can be released into the public domain with the code.
5. Stay accessible: readable contrast, keyboard focus styles and no motion
   for people who turn it off.

## Non-goals

- Pixel-exact copies of real GeoCities pages, or reuse of their images. Most
  classic GIFs have unknown authors and unclear copyright, so we cannot
  relicense them. We draw our own in the same spirit.
- A JavaScript framework. The core is CSS only. An optional add-on script
  (see "Optional JavaScript add-on") covers the few effects CSS cannot do.
- Support for Internet Explorer or other browsers without CSS custom
  properties and cascade layers.

## Browser support

The last two versions of Chrome, Edge, Firefox and Safari (desktop and
mobile). Features we rely on are all Baseline:

- Custom properties, for theming
- `@layer`, so user styles always win over the framework's
- Grid and flexbox, for layout
- `@media (prefers-reduced-motion)` and `(prefers-contrast)`
- `image-rendering: pixelated`, so small GIFs scale up crisply
- Container queries, for components that adapt to their box

## Architecture

Plain CSS source files, split by concern and joined into one file for
distribution. Users need no build step: they link `geocities.css` or a single
module.

```css
@layer gc.reset, gc.base, gc.themes, gc.layout, gc.components, gc.utilities;
```

Every class starts with `gc-` to avoid clashing with a site's own CSS. Themes
only set custom properties (`--gc-bg`, `--gc-text`, `--gc-link`,
`--gc-bg-image`, `--gc-font-heading` and so on), and components read them.
That keeps themes small and lets users make their own by overriding a few
variables.

### Repository layout

```
src/
  geocities.css        entry file: declares layers, imports modules
  base/                reset, typography, links, default tables and forms
  themes/              one file per theme
  layout/              page shell, sidebar "frames", centered column
  components/          one file per component
  utilities/           text effects, animation helpers, spacing
assets/
  gif/                 animated GIFs
  img/                 static images (PNG/GIF), tiled backgrounds
  cursors/             custom cursors
  src/                 editable sources and scripts that generate the assets
dist/                  built geocities.css, geocities.min.css, per-module files
demo/                  example homepages, one per theme
docs/                  component reference
scripts/               build, minify, asset generation, contact sheet
```

### Build tooling

A small Node script with a single dev dependency (Lightning CSS) to inline
the imports, minify and output `dist/`. Stylelint checks the source. The
build is only for maintainers; `dist/` is committed so users can download the
files directly or load them from a CDN through npm.

### Package

Published to npm as **`remembering-gc`**. The package contains `dist/`
(CSS and JS) and `assets/`, and is usable from CDNs such as jsDelivr and
unpkg (`https://cdn.jsdelivr.net/npm/remembering-gc/dist/geocities.min.css`).

## Base styles

- Times New Roman / serif body text, with Comic Sans, Arial and Courier
  available through utility classes and a fallback stack for each
- Classic link colors: blue, purple when visited, red when active
- Default tables with visible beveled borders and cell padding
- Beveled 3D buttons and inputs in the Windows 95 style
- Fluid type with `clamp()` so text stays readable on small screens

## Themes

Named after the GeoCities neighborhoods, which grouped sites by topic. Each
theme is a set of colors, fonts and a tiled background.

| Theme | Feel |
|---|---|
| `gc-theme-area51` | sci-fi: black starfield, green text, UFOs |
| `gc-theme-hollywood` | movies and celebrities: red carpet, gold stars |
| `gc-theme-siliconvalley` | computers: gray bevels, circuit-board tiles |
| `gc-theme-heartland` | family and pets: gingham, hearts, soft colors |
| `gc-theme-tokyo` | anime and Asia: bright pinks, sparkles |
| `gc-theme-enchantedforest` | children: rainbows, bright primaries |
| `gc-theme-athens` | education and writing: parchment, columns |
| `gc-theme-sunsetstrip` | music: black, neon flames |
| `gc-theme-classic` | default: gray or white background, no tile |

## Layout

- `gc-page`: centered fixed-width column (around 640–800px), as on a 1998
  monitor, that becomes full width on small screens
- `gc-frames`: left navigation sidebar plus content, imitating a frameset,
  built with grid. The sidebar stacks above the content on phones.
- `gc-table-layout`: grid that looks like a nested-table layout but uses
  semantic HTML

## Components

Each component works without JavaScript and has a reduced-motion fallback.

| Component | Class | Notes |
|---|---|---|
| Marquee | `gc-marquee` | CSS scrolling text, directions and speeds; pauses on hover and focus; static when motion is reduced |
| Blink | `gc-blink` | 1 blink per second, well under the 3-per-second flash limit; steady when motion is reduced |
| Rainbow text | `gc-rainbow` | gradient text, optional animated hue shift |
| Divider | `gc-hr-*` | rainbow, flames, dotted, animated GIF bars |
| Under construction | `gc-construction` | banner with the construction GIF |
| Hit counter | `gc-counter` | odometer digits styled with CSS; the number is in the HTML |
| Guestbook | `gc-guestbook` | form and entry styles, sign/view links |
| Webring bar | `gc-webring` | prev / random / next / list navigation |
| Badges | `gc-badge-88x31` | 88×31 buttons in a row ("Best viewed with…", "Made with Notepad") |
| Awards | `gc-award` | "Cool Site of the Day" style plaques |
| Beveled box | `gc-box` | outset/inset borders, title bar variant |
| Email link | `gc-mailto` | link with an animated mailbox icon |
| New! tag | `gc-new` | flashing "NEW!" label next to links |
| Cursors | `gc-cursor-*` | custom cursors through `cursor: url()`, with fallbacks |

## Utilities

- Text effects: glow, drop shadow, WordArt-style gradients and outlines
- Font helpers: `gc-font-comic`, `gc-font-impact`, `gc-font-courier`
- Alignment: `gc-center` and friends, the CSS replacement for `<center>`
- Motion: `gc-spin`, `gc-bounce`, `gc-wobble`, all off when motion is reduced

## Optional JavaScript add-on

Part of 1.0. A separate file, `dist/geocities.js` (plus `.min.js`), with no
dependencies. Pages look right without it; it only adds behavior.

- Loaded with `<script type="module" src="geocities.js">`, or as a classic
  script, `geocities.global.js`, because browsers will not load ES modules
  from pages opened from disk; each feature is turned on by a `data-gc-*`
  attribute, so nothing runs unless asked for
- Every feature respects `prefers-reduced-motion` and can be stopped
- Also importable one feature at a time as ES modules

Features:

| Feature | Attribute | Notes |
|---|---|---|
| Cursor trail | `data-gc-trail="sparkle"` | sparkles, stars or hearts following the pointer; off on touch screens |
| Hit counter | `data-gc-counter` | counts visits in `localStorage`, or shows a number from a URL the site owner provides |
| Typewriter text | `data-gc-typewriter` | types a line out letter by letter |
| Status-bar message | `data-gc-status` | scrolling message in the tab title, the modern stand-in for the status bar |
| Random webring link | `data-gc-webring-random` | picks a random site from a list in the HTML |
| Visitor greeting | `data-gc-greeting` | "Good evening, visitor! You are visitor #…" |
| Last updated | `data-gc-updated` | fills in the page's last-modified date |

## Image assets

All assets are made for this project and released under the Unlicense, so
every image has a known source.

- Drawn as small pixel art at native 90s sizes, then saved as GIF. Animated
  GIFs are the authentic format and stay tiny.
- Editable sources, or the Python (Pillow) scripts that generate them, are
  kept in `assets/src/` so anyone can change or regenerate them.
- Shown with `image-rendering: pixelated` so they stay crisp when scaled for
  high-density screens.
- Every image has suggested `alt` text in the docs.
- A generated contact sheet in `docs/` shows them all.

First set (about 40 images):

- **Animated:** under construction (worker and sign), spinning email
  envelope, flaming divider, rainbow bar, spinning globe, blinking "NEW!",
  flying UFO, fire, sparkles, scrolling "Welcome", animated arrow, mailbox
  with flag. Done in milestone 3, along with a hazard-stripe divider and
  hit-counter digits. Still to draw: dancing figure, rotating skull.
- **Static:** tiled backgrounds for each theme (stars, clouds, parchment,
  circuit board, gingham, flames), 88×31 badges, bullet icons, "Best viewed
  in" buttons, guestbook and webring buttons, award plaques

## Accessibility and modern behavior

- `prefers-reduced-motion: reduce` turns off every animation and swaps
  animated GIFs for static frames where we provide both (`<picture>` with a
  media query; documented pattern)
- No flashing faster than three times a second (WCAG 2.3.1)
- Theme text colors are checked for at least WCAG AA contrast; busy
  backgrounds get a solid panel behind text
- `prefers-contrast: more` removes tiled backgrounds
- Visible focus styles on every interactive component
- Marquees use real text, so screen readers read them, and pause on focus

## Docs and demos

- `demo/`: one complete fake homepage per theme ("Welcome to Dave's UFO
  Page!!!"), which double as visual tests
- `docs/`: one page per component with HTML to copy
- Published with GitHub Pages

## Testing

- Stylelint for the CSS source
- HTML validation on the demos and docs
- Playwright screenshots of each demo at phone, tablet and desktop widths, in
  Chromium, Firefox and WebKit, compared against stored references
- An automated contrast check of each theme's text and background colors

## Milestones

1. **Foundation:** repo layout, build script, layer setup, base styles,
   classic theme, one demo page
2. **Core components:** marquee, blink, rainbow text, dividers, beveled
   boxes, buttons, hit counter, webring, badges
3. **Assets, first set:** generation scripts, under construction, email,
   dividers, backgrounds, badges, contact sheet
4. **Themes:** the remaining neighborhoods with their backgrounds
5. **Layouts:** page, frames and table layouts, responsive behavior
6. **JavaScript add-on:** the features above, with tests
7. **Polish:** accessibility pass, visual tests, docs site, publish
   `remembering-gc` to npm, version 1.0

## Decisions

- Class prefix: `gc-`
- Maintainer tooling: the small Node build script (Lightning CSS, Stylelint)
- Optional JavaScript add-on: included in 1.0
- npm package name: `remembering-gc`
