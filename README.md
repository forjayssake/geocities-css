# geocities-css

A CSS framework for building web pages that look like they were hosted on
GeoCities in the late 1990s: tiled backgrounds, rainbow dividers,
"Under Construction" signs, hit counters, webrings and lots of animated GIFs.

It uses modern CSS, so pages built with it work on current browsers and
devices, including phones.

> **Status:** early development. The base styles, components, themes,
> layouts and images work; the JavaScript add-on is still to come. See
> [PLAN.md](PLAN.md).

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

Once released, it will also be on npm as `remembering-gc`:

```sh
npm install remembering-gc
```

An optional script, `geocities.js`, adds effects CSS can't do on its own,
such as cursor trails and hit counters.

## Features (planned)

- Classic 90s defaults: serif text, blue and purple links, beveled buttons
- Themes inspired by the GeoCities "neighborhoods"
- Components: marquees, blinking text, hit counters, guestbooks, webring bars
- A library of original animated GIFs and static images, free to use
- Responsive layouts and accessibility support, including
  `prefers-reduced-motion`

## Development

```sh
npm install
npm run check   # lint, check theme contrast, then build
npm run lint    # check the CSS in src/
npm run build   # write dist/ from src/
npm run assets  # redraw every image in assets/ (needs Python 3 and Pillow)
```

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
