# geocities-css

A CSS framework for building web pages that look like they were hosted on
GeoCities in the late 1990s: tiled backgrounds, rainbow dividers,
"Under Construction" signs, hit counters, webrings and lots of animated GIFs.

It uses modern CSS, so pages built with it work on current browsers and
devices, including phones.

Read the [documentation](https://forjayssake.github.io/geocities-css/docs/), or see it in action on
[Dave's Homepage](https://forjayssake.github.io/geocities-css/demo/). The site is at <https://forjayssake.github.io/geocities-css/>.

## Quick start

```html
<link rel="stylesheet" href="dist/geocities.css">

<body class="gc-theme-area51">
  <h1 class="gc-rainbow">Welcome to My Homepage!!!</h1>
  <img src="assets/gif/under-construction.gif" alt="Under construction">
  <hr class="gc-hr-rainbow">
</body>
```

## Themes

Put a theme class on `<body>`, or on any section of a page. Each is named
after a GeoCities neighborhood:

| Class | Look |
|---|---|
| `gc-theme-classic` | Netscape gray (the default) |
| `gc-theme-white` | Plain white |
| `gc-theme-area51` | Green terminal text on a starfield |
| `gc-theme-hollywood` | Red carpet and gold stars |
| `gc-theme-siliconvalley` | Gray window on a circuit board |
| `gc-theme-heartland` | Red gingham and a cream page |
| `gc-theme-tokyo` | Bright pinks and sparkles |
| `gc-theme-enchantedforest` | Blue sky, clouds, Comic Sans |
| `gc-theme-athens` | Dark ink on parchment |
| `gc-theme-sunsetstrip` | Black and neon over flames |

Every theme passes WCAG AA contrast (`npm run contrast` checks this). Busy
backgrounds put a solid backing behind `gc-page`, so keep your text inside
it. Add a `gc-bg-*` class, such as `gc-bg-hearts`, to use any background
with any theme.

## Layouts

- `gc-page`: a centered 760px column (`gc-page-wide` is 1000px) that goes
  full width on phones
- `gc-frames`: a frameset look-alike with a navigation frame, a main frame
  and an optional banner (`gc-frames-top`). Each frame scrolls on its own on
  wide screens; on phones they stack.
- `gc-table-layout`: looks like a `<table border="1">` page layout, in two or
  three columns, but uses real `header`, `aside`, `main` and `footer`
  elements. It becomes one column on phones.

See [demo/frames.html](demo/frames.html) and [demo/layouts.html](demo/layouts.html).

Install it from npm, or load it from a CDN:

```sh
npm install remembering-gc
```

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/remembering-gc@1/dist/geocities.min.css">
```

## JavaScript add-on (optional)

Pages look right without it. It adds the few effects CSS can't do, and each
one runs only where you ask for it with a `data-gc-*` attribute:

```html
<script src="dist/geocities.global.js" defer></script>

<body data-gc-trail="sparkle" data-gc-status="Welcome to my page!">
  <p data-gc-greeting>Hello!</p>
  You are visitor <span class="gc-counter" data-gc-counter>000000</span>
```

| Attribute | What it does |
|---|---|
| `data-gc-trail="sparkle"` | sparkles (or `star`, `heart`) follow the mouse; never on touch screens |
| `data-gc-counter` | counts visits in this browser, or shows a number from `data-gc-counter-url` |
| `data-gc-typewriter` | types the text out letter by letter |
| `data-gc-status="..."` | scrolls a message through the tab title |
| `data-gc-webring-random="#list"` | a "Random" link to a site from a list |
| `data-gc-greeting` | "Good morning, visitor!" by the visitor's clock |
| `data-gc-updated` | the date the page was last changed |

Moving effects are off for people who turn off motion. Use
`dist/geocities.global.js` with `defer` (it also works for pages opened from
your own disk), or import `dist/geocities.js` as an ES module. Each feature
is also on its own in `dist/js/`. Add `data-gc-manual` to `<html>` to stop
it running by itself, then call `init()` when you are ready.

## Features

- Classic 90s defaults: serif text, blue and purple links, beveled buttons
- Themes inspired by the GeoCities "neighborhoods"
- Components: marquees, blinking text, hit counters, guestbooks, webring bars
- A library of original animated GIFs and static images, free to use
- Responsive layouts and accessibility support, including
  `prefers-reduced-motion`

## Development

```sh
npm install
npm run check   # lint, contrast, unit tests, build, docs, HTML validation
npm test        # test the JavaScript add-on
npm run test:browser  # accessibility and screenshot tests (needs podman or docker)
npm run docs    # regenerate docs/ from docs/src/pages.mjs
npm run lint    # check the CSS in src/
npm run build   # write dist/ from src/
npm run assets  # redraw every image in assets/ (needs Python 3 and Pillow)
```

The browser tests run in the official Playwright container, so screenshots
match on any machine. After an intended visual change, run
`npm run test:browser -- --update-snapshots` and look at the new pictures
before committing them.

Open [demo/index.html](demo/index.html) in a browser to see the result, and
[demo/components.html](demo/components.html) for every component,
[demo/themes.html](demo/themes.html) for every theme and
[docs/assets.html](docs/assets.html) for every image.

The images are drawn by Python scripts in `assets/src/`, so change a script
and run `npm run assets` rather than editing a GIF by hand. In CSS source,
refer to an image as `url("gc-assets/gif/name.gif")`; the build turns that
into the right relative path for each output file. The
source lives in `src/`, and `dist/` is built from it and committed.

## Background

- [GeoCities on the Archive Team wiki](https://wiki.archiveteam.org/index.php/GeoCities)
- [A gallery of archived GeoCities sites](https://geocities.restorativland.org/)

## License

Released into the public domain under [The Unlicense](LICENSE). This covers
the code and the image assets. Use it for anything, with no attribution needed.
