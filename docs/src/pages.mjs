// The documentation pages. scripts/build-docs.mjs turns each one into
// docs/<slug>.html. Write image paths in examples as "ASSETS/...": the live
// example points at ../assets/ and the HTML to copy shows assets/.

/** A live example followed by its HTML. */
export function ex(html, { note = "", wide = false } = {}) {
  return { type: "example", html: html.trim(), note, wide };
}

/** A table of classes or properties and what they do. */
export function table(rows, heading = "Class") {
  return { type: "table", rows, heading };
}

/** A code block that is not run. */
export function code(text, lang = "html") {
  return { type: "code", text: text.trim(), lang };
}

const VERSION = "1";

export const pages = [
  {
    slug: "index",
    title: "Getting started",
    intro: `remembering-gc is a CSS framework for making pages that look like
      1990s GeoCities homepages, built with modern CSS. It works on phones,
      respects people who turn off motion, and every theme passes WCAG AA
      contrast. It is in the public domain: use it for anything.`,
    sections: [
      ["Add it to a page", [
        `<p>Download the <code>dist/</code> and <code>assets/</code> folders and
          keep them side by side, or load them from a CDN:</p>`,
        code(`<link rel="stylesheet"
  href="https://cdn.jsdelivr.net/npm/remembering-gc@${VERSION}/dist/geocities.min.css">`),
        `<p>Or install it with npm:</p>`,
        code("npm install remembering-gc", "sh"),
        `<p>The stylesheet finds its images in <code>../assets/</code>, relative
          to itself, so keep the two folders together. In these docs, image
          paths are written as <code>assets/...</code>; change them to wherever
          you put the folder.</p>`,
      ]],
      ["Your first page", [
        ex(`<div class="gc-theme-area51 gc-center" style="padding: 1rem">
  <h1 class="gc-rainbow">Welcome to My Homepage!!!</h1>
  <img src="ASSETS/gif/under-construction.gif" alt="Under construction">
  <hr class="gc-hr-rainbow">
  <p>You are visitor number <span class="gc-counter">004211</span></p>
</div>`, { note: "On a real page, put the theme class on <code>&lt;body&gt;</code>." }),
      ]],
      ["The optional JavaScript", [
        `<p>A few effects need JavaScript: cursor trails, a working hit counter,
          typing text and others. Pages look right without it. See
          <a href="javascript.html">JavaScript add-on</a>.</p>`,
        code(`<script src="dist/geocities.global.js" defer></script>`),
      ]],
      ["How it fits with your own CSS", [
        `<p>All of the framework's rules are in <a
          href="https://developer.mozilla.org/en-US/docs/Web/CSS/@layer">cascade
          layers</a>, so any CSS of your own wins over it, however specific
          the framework's selectors are. Every class starts with
          <code>gc-</code>, and every setting is a custom property starting
          with <code>--gc-</code>.</p>`,
        `<p>To load only some parts, use the files in
          <code>dist/modules/</code>. Components need a theme for their
          colors, so include <code>themes/classic.css</code> too.</p>`,
      ]],
      ["Accessibility", [
        `<ul>
          <li>Every theme passes WCAG AA contrast, checked automatically.</li>
          <li>With <code>prefers-reduced-motion</code>, nothing moves: marquees
            stand still, blinking stops and animated GIF dividers become still
            pictures. For animated images in your own HTML, use the
            <a href="images.html#motion">picture pattern</a>.</li>
          <li>Nothing flashes more than three times a second.</li>
          <li>With <code>prefers-contrast: more</code>, tiled backgrounds are
            dropped.</li>
          <li>Every link, button and field shows where the keyboard focus
            is.</li>
        </ul>
        <p>Your part: give images alt text (empty, <code>alt=""</code>, for
          decoration), and keep text inside <code>gc-page</code> on themes
          with busy backgrounds.</p>`,
      ]],
      ["Browser support", [
        `<p>The last two versions of Chrome, Edge, Firefox and Safari, on
          desktop and mobile. Older browsers that do not support cascade layers
          are not supported.</p>`,
      ]],
    ],
  },

  {
    slug: "base",
    title: "Base styles",
    intro: `With the stylesheet loaded, plain HTML already looks like a 1990s
      page: serif text, blue and purple links, engraved rules, beveled
      tables and Windows 95 buttons. No classes needed.`,
    sections: [
      ["Text and links", [
        ex(`<h2>A heading</h2>
<p>Body text in Times New Roman, with <a href="#">a link</a>,
  <b>bold</b>, <i>italic</i>, <mark>highlighted</mark> and <code>typewriter</code> text.</p>
<hr>`),
      ]],
      ["Tables", [
        `<p>Tables look like <code>&lt;table border="1"&gt;</code>. Wrap a wide
          table in <code>gc-table-scroll</code> so it scrolls sideways on
          phones instead of stretching the page. Make the wrapper a named
          <code>&lt;section&gt;</code> with <code>tabindex="0"</code>, so
          keyboard users can scroll it too.</p>`,
        ex(`<section class="gc-table-scroll" tabindex="0" aria-label="Cool sites">
  <table>
    <caption>Cool Sites</caption>
    <thead><tr><th>Site</th><th>Rating</th></tr></thead>
    <tbody><tr><td><a href="#">The Cat Page</a></td><td>5 stars</td></tr></tbody>
  </table>
</section>`),
      ]],
      ["Forms", [
        ex(`<form onsubmit="return false">
  <p><label for="ex-name">Name:</label><br>
    <input id="ex-name" type="text"></p>
  <p><label><input type="checkbox" checked> Sign me up</label></p>
  <p><button type="submit">Submit</button> <button type="button" disabled>Disabled</button></p>
</form>`),
      ]],
    ],
  },

  {
    slug: "themes",
    title: "Themes",
    intro: `Themes are named after the GeoCities neighborhoods. Put a theme
      class on <code>&lt;body&gt;</code>, or on any element to theme just
      that part of the page.`,
    sections: [
      ["The themes", [
        table([
          ["gc-theme-classic", "Netscape gray, the default"],
          ["gc-theme-white", "A plain white page"],
          ["gc-theme-area51", "Science fiction: green terminal text on a starfield"],
          ["gc-theme-hollywood", "Movies: a red carpet with gold stars"],
          ["gc-theme-siliconvalley", "Computers: a gray window on a circuit board"],
          ["gc-theme-heartland", "Family and pets: red gingham around a cream page"],
          ["gc-theme-tokyo", "Anime: bright pinks and sparkles"],
          ["gc-theme-enchantedforest", "Children: sky, clouds and Comic Sans"],
          ["gc-theme-athens", "Education and writing: ink on parchment"],
          ["gc-theme-sunsetstrip", "Music: black and neon over flames"],
        ]),
        `<p>See them all side by side on the <a href="../demo/themes.html">themes
          page</a>.</p>`,
        ex(`<div class="gc-theme-tokyo" style="padding: 1rem">
  <h3>Tokyo</h3>
  <p>A themed section with <a href="#">a link</a> and a <button type="button">button</button>.</p>
</div>`),
        `<p>SiliconValley, Heartland and SunsetStrip have backgrounds too busy to
          read text on, so they give <code>gc-page</code> a solid backing. On
          those themes, keep your text inside <code>gc-page</code>.</p>`,
      ]],
      ["Backgrounds on their own", [
        `<p>Use any tiled background with any theme. Choose one that suits the
          theme's text color.</p>`,
        table([
          ["gc-bg-stars, gc-bg-gold-stars, gc-bg-circuit", "Dark backgrounds"],
          ["gc-bg-gingham, gc-bg-hearts, gc-bg-sparkles, gc-bg-clouds, gc-bg-parchment", "Light backgrounds"],
          ["gc-bg-flames", "Black with rows of flames"],
          ["gc-bg-none", "No tile"],
          ["gc-bg-fixed", "Keeps the tile still while the page scrolls"],
        ]),
        ex(`<div class="gc-bg-hearts gc-center" style="padding: 2rem">
  <span class="gc-panel">Text on a solid panel over the hearts</span>
</div>`),
      ]],
      ["Make your own theme", [
        `<p>A theme is a set of custom properties. Set them on your own class,
          and apply the background, color and font:</p>`,
        code(`.my-theme {
  --gc-bg: #003;
  --gc-bg-image: url("assets/img/bg-stars.gif");
  --gc-text: #fff;
  --gc-link: #ff0;
  --gc-link-visited: #fc9;

  background-color: var(--gc-bg);
  background-image: var(--gc-bg-image);
  color: var(--gc-text);
  font-family: var(--gc-font-body);
}`, "css"),
        `<p>Properties you leave out keep the classic theme's values. Run
          <code>npm run contrast</code> on the framework's own themes to see how
          contrast is checked.</p>`,
        table([
          ["--gc-bg, --gc-bg-image", "Page color and tile"],
          ["--gc-text, --gc-heading", "Text and heading colors"],
          ["--gc-link, --gc-link-visited, --gc-link-hover, --gc-link-active", "Link colors"],
          ["--gc-font-body, --gc-font-heading, --gc-font-mono, --gc-font-ui", "Fonts; ui is for buttons and title bars"],
          ["--gc-face, --gc-face-text", "Buttons, boxes and windows"],
          ["--gc-field, --gc-field-text", "Text fields"],
          ["--gc-bevel-light, -highlight, -shadow, -dark", "The four colors of every 3D bevel"],
          ["--gc-title-bg, --gc-title-text", "Window title bars"],
          ["--gc-page-bg, --gc-page-text", "The gc-page backing (transparent by default)"],
          ["--gc-panel-bg, --gc-panel-text", "The gc-panel box"],
          ["--gc-rainbow-stops, --gc-rainbow-first", "Rainbow text colors"],
          ["--gc-focus, --gc-accent, --gc-mark", "Focus outline, checkbox and highlight colors"],
          ["--gc-page-width", "Width of gc-page (760px)"],
        ], "Custom property"),
      ]],
    ],
  },

  {
    slug: "layouts",
    title: "Layouts",
    intro: `Three page layouts. All of them become a single column on phones.`,
    sections: [
      ["Page column", [
        table([
          ["gc-page", "A centered column 760px wide, as on an 800x600 monitor"],
          ["gc-page-wide", "1000px wide, for three-column layouts"],
          ["gc-page-left", "On the left, as a page without &lt;center&gt; was"],
        ]),
        code(`<body class="gc-theme-classic">
  <main class="gc-page">...</main>
</body>`),
      ]],
      ["Frames", [
        `<p>A frameset look-alike. On wide screens each frame fills the window
          and scrolls on its own; on phones they stack. See the <a
          href="../demo/frames.html">frames demo</a>.</p>`,
        code(`<body class="gc-frames gc-frames-top">
  <header class="gc-frame-top">Banner</header>
  <nav class="gc-frame-nav">Links</nav>
  <main class="gc-frame-main">Content</main>
</body>`),
        table([
          ["gc-frames", "The frameset, on &lt;body&gt; or any element"],
          ["gc-frame-nav, gc-frame-main, gc-frame-top", "The frames"],
          ["gc-frames-top", "Adds the banner row"],
          ["gc-frames-right", "Puts the navigation on the right"],
          ["--gc-frame-nav-width", "Width of the navigation frame (12rem)"],
        ]),
      ]],
      ["Table layout", [
        `<p>Looks like a page laid out with <code>&lt;table border="1"&gt;</code>
          but uses real <code>header</code>, <code>aside</code>,
          <code>main</code> and <code>footer</code> elements. See the <a
          href="../demo/layouts.html">table layout demo</a>.</p>`,
        ex(`<div class="gc-table-layout gc-table-layout-3">
  <header class="gc-cell-wide gc-center">Banner</header>
  <aside aria-label="Links">Links</aside>
  <section>Content</section>
  <aside aria-label="News">News</aside>
  <footer class="gc-cell-wide gc-center">Footer</footer>
</div>`),
        table([
          ["gc-table-layout", "The grid, one column"],
          ["gc-table-layout-2, gc-table-layout-3", "Two or three columns"],
          ["gc-cell-wide", "A cell that spans every column"],
          ["gc-borderless", "Hides the borders, like border=\"0\""],
          ["--gc-columns", "Your own column sizes. Your CSS wins over the framework's, so add your own phone rule too"],
          ["--gc-cell-padding, --gc-cell-spacing", "Like cellpadding and cellspacing"],
        ]),
      ]],
    ],
  },

  {
    slug: "marquee",
    title: "Marquee",
    intro: `Scrolling text, the CSS replacement for <code>&lt;marquee&gt;</code>.
      Put the text in a child element. Hovering or focusing the marquee
      pauses it; add <code>tabindex="0"</code> so keyboard users can pause it
      too. With reduced motion the text stands still and wraps.`,
    sections: [
      ["Examples", [
        ex(`<div class="gc-marquee" tabindex="0"><span>Welcome to my homepage!</span></div>`),
        ex(`<div class="gc-marquee gc-marquee-alternate" tabindex="0"><b>&lt;&lt; Bouncing! &gt;&gt;</b></div>`),
        ex(`<div class="gc-marquee gc-marquee-up gc-box-inset" tabindex="0" style="--gc-marquee-height: 5em">
  <div><p>News: added cat pictures!</p><p>New links page.</p></div>
</div>`),
      ]],
      ["Classes", [
        table([
          ["gc-marquee", "Scrolls right to left"],
          ["gc-marquee-right", "Scrolls left to right"],
          ["gc-marquee-alternate", "Bounces between the edges"],
          ["gc-marquee-up, gc-marquee-down", "Scrolls vertically through a box"],
          ["gc-marquee-slow, gc-marquee-fast", "Speed"],
          ["--gc-marquee-duration", "Time for one pass (12s)"],
          ["--gc-marquee-height", "Height of a vertical marquee (8em)"],
        ]),
      ]],
    ],
  },

  {
    slug: "effects",
    title: "Blink, New! and rainbows",
    intro: `Text effects. All of them stop with reduced motion.`,
    sections: [
      ["Blink", [
        `<p>The replacement for <code>&lt;blink&gt;</code>. It blinks once a
          second and fades rather than hides, so screen readers still read
          it.</p>`,
        ex(`<span class="gc-blink">Hot off the press!</span>`),
      ]],
      ["New!", [
        ex(`<a href="#">My cat pictures</a> <span class="gc-new">New!</span>`),
      ]],
      ["Rainbow text", [
        `<p>The colors come from the theme: dark ones on light themes and bright
          ones on dark themes. In high-contrast modes it becomes plain text.</p>`,
        ex(`<p class="gc-rainbow gc-size-6 gc-bold">Rainbow text</p>
<p class="gc-rainbow gc-rainbow-animate gc-size-6 gc-bold">Flowing rainbow</p>`),
        table([
          ["gc-rainbow", "Rainbow text in the theme's colors"],
          ["gc-rainbow-bright", "Always the bright colors"],
          ["gc-rainbow-animate", "Makes the colors flow"],
          ["--gc-rainbow-stops, --gc-rainbow-first", "Your own list of colors, and its first color"],
        ]),
      ]],
    ],
  },

  {
    slug: "dividers",
    title: "Dividers",
    intro: `Classes for <code>&lt;hr&gt;</code>. The animated GIF dividers
      switch to still pictures with reduced motion.`,
    sections: [
      ["Examples", [
        ex(`<hr class="gc-hr-rainbow">
<hr class="gc-hr-fire">
<hr class="gc-hr-flames">
<hr class="gc-hr-construction">
<hr class="gc-hr-stars">
<hr class="gc-hr-dotted gc-hr-half">`),
      ]],
      ["Classes", [
        table([
          ["gc-hr-rainbow, gc-hr-fire", "Gradient bars"],
          ["gc-hr-flames, gc-hr-construction, gc-hr-rainbow-gif", "Animated GIF bars"],
          ["gc-hr-thick, gc-hr-dotted, gc-hr-dashed, gc-hr-double", "Line styles"],
          ["gc-hr-stars", "Three stars in the middle"],
          ["gc-hr-image", "Any image: set --gc-hr-image and --gc-hr-size"],
          ["gc-hr-half", "Half width, centered"],
        ]),
      ]],
    ],
  },

  {
    slug: "boxes",
    title: "Boxes, windows and buttons",
    intro: `Beveled 3D boxes in the theme's colors.`,
    sections: [
      ["Boxes", [
        ex(`<div class="gc-box"><p>A raised panel.</p></div>
<br>
<div class="gc-box-inset"><p>A sunken panel.</p></div>`),
      ]],
      ["Windows", [
        ex(`<section class="gc-window">
  <h3 class="gc-window-title">My Links</h3>
  <div class="gc-window-body"><p>A window with a title bar.</p></div>
</section>`),
      ]],
      ["Link buttons", [
        `<p>Buttons already look like this. <code>gc-button</code> does the same
          for links.</p>`,
        ex(`<a class="gc-button" href="#">Sign my guestbook</a>`),
      ]],
      ["Panels", [
        `<p><code>gc-panel</code> is a solid box, for text over a busy
          background.</p>`,
        table([
          ["gc-box", "Raised panel"],
          ["gc-box-inset", "Sunken panel"],
          ["gc-window, gc-window-title, gc-window-body", "A window with a title bar"],
          ["gc-panel", "Solid background in the theme's panel colors"],
          ["gc-button", "A link that looks like a button"],
        ]),
      ]],
    ],
  },

  {
    slug: "counters",
    title: "Hit counters",
    intro: `The number goes in the HTML. To count real visits, add the <a
      href="javascript.html#counter">JavaScript counter</a>.`,
    sections: [
      ["Examples", [
        ex(`<p>You are visitor number <span class="gc-counter">004211</span></p>
<p><span class="gc-counter gc-counter-red">000987</span>
  <span class="gc-counter gc-counter-amber">123456</span></p>
<p><span class="gc-counter gc-counter-odometer" role="img" aria-label="4211">
  <span>0</span><span>0</span><span>4</span><span>2</span><span>1</span><span>1</span>
</span></p>`, { note: `The odometer needs one span per digit. Give it
          <code>role="img"</code> and an <code>aria-label</code> so screen readers
          hear the number, not each digit.` }),
        table([
          ["gc-counter", "Green LED digits"],
          ["gc-counter-red, gc-counter-amber", "Other LED colors"],
          ["gc-counter-odometer", "Digit tiles, one span per digit"],
        ]),
      ]],
    ],
  },

  {
    slug: "webring",
    title: "Webring and badges",
    intro: `The things at the bottom of every homepage.`,
    sections: [
      ["Webring", [
        ex(`<nav class="gc-webring" aria-label="Cat Lovers webring">
  <p class="gc-webring-title">This site is a member of the <a href="#">Cat Lovers Webring</a></p>
  <ul class="gc-webring-links">
    <li><a href="#" rel="prev">&lt;&lt; Prev</a></li>
    <li><a href="#">Random</a></li>
    <li><a href="#" rel="next">Next &gt;&gt;</a></li>
  </ul>
</nav>`, { note: `For a working "Random" link, see the <a
          href="javascript.html#webring">JavaScript add-on</a>.` }),
      ]],
      ["88x31 badges", [
        `<p>Use the image badges in <code>assets/img/</code>, or make text
          badges with CSS. Text badges grow when text is zoomed.</p>`,
        ex(`<ul class="gc-badges">
  <li><img class="gc-badge" src="ASSETS/img/badge-notepad.gif" alt="Made with Notepad"></li>
  <li><img class="gc-badge" src="ASSETS/img/badge-any-browser.gif" alt="Best viewed with any browser"></li>
  <li><a class="gc-badge gc-badge-navy" href="#">Best viewed<br>at 800x600</a></li>
  <li><a class="gc-badge gc-badge-gold" href="#">Cool Site<br>of the Day</a></li>
</ul>`),
        table([
          ["gc-badge", "An 88x31 badge: an image, or a link or span with text"],
          ["gc-badge-navy, gc-badge-black, gc-badge-gold, gc-badge-red", "Text badge colors"],
          ["gc-badges", "A wrapping row of badges, usually on a &lt;ul&gt;"],
        ]),
      ]],
      ["Under construction", [
        ex(`<div class="gc-construction">
  <img src="ASSETS/gif/still/construction-worker.gif" alt="" width="32" height="32">
  <p>This page is under construction!</p>
</div>`),
      ]],
    ],
  },

  {
    slug: "navigation",
    title: "Menus and bullets",
    intro: `Menus for sidebars and frames, and picture bullets for lists.`,
    sections: [
      ["Menus", [
        ex(`<ul class="gc-nav gc-nav-buttons" style="max-width: 12rem">
  <li><a href="#" aria-current="page">Home</a></li>
  <li><a href="#">My Cats</a></li>
  <li><a href="#">Guestbook</a></li>
</ul>`, { note: `Mark the current page with <code>aria-current="page"</code>.` }),
        table([
          ["gc-nav", "A vertical list of links"],
          ["gc-nav-buttons", "Each link as a full-width button"],
        ]),
      ]],
      ["Picture bullets", [
        ex(`<ul class="gc-bullet-star">
  <li>Mittens</li>
  <li>Mr. Whiskers</li>
</ul>`),
        table([
          ["gc-bullet-red, -blue, -green, -gold, -purple", "Shiny ball bullets"],
          ["gc-bullet-star, gc-bullet-arrow", "Star and arrow bullets"],
        ]),
      ]],
    ],
  },

  {
    slug: "utilities",
    title: "Utilities",
    intro: `Small classes for text and alignment.`,
    sections: [
      ["Fonts and sizes", [
        `<p>The <code>gc-size-*</code> classes match <code>&lt;font size="1"&gt;</code>
          to <code>"7"</code>.</p>`,
        ex(`<p class="gc-font-comic gc-size-5">Comic Sans, size 5</p>
<p class="gc-font-impact gc-size-4">Impact, size 4</p>
<p class="gc-font-courier gc-size-2">Courier, size 2</p>`),
        table([
          ["gc-font-times, -arial, -verdana, -courier, -comic, -impact", "Fonts, each with fallbacks"],
          ["gc-size-1 to gc-size-7", "Text sizes"],
          ["gc-bold, gc-italic, gc-underline", "Text styles"],
        ]),
      ]],
      ["Alignment and helpers", [
        table([
          ["gc-center", "The replacement for &lt;center&gt;: centers text, images, tables and forms"],
          ["gc-left, gc-right", "Text alignment"],
          ["gc-pixelated", "Keeps pixel art sharp when it is scaled up"],
          ["gc-table-scroll", "Lets a wide table scroll sideways on phones; add tabindex=\"0\" for keyboard users"],
          ["gc-sr-only", "Hidden on screen, still read by screen readers"],
        ]),
      ]],
    ],
  },

  {
    slug: "images",
    title: "Images",
    intro: `More than forty GIFs drawn for this project and in the public
      domain: animations, tiled backgrounds, badges, bullets and awards. See
      them all on the <a href="assets.html">image sheet</a>.`,
    sections: [
      ["Using them", [
        ex(`<img src="ASSETS/gif/globe.gif" alt="" width="32" height="32">
<img src="ASSETS/gif/email.gif" alt="E-mail me" width="26" height="18">
<img class="gc-pixelated" src="ASSETS/gif/ufo.gif" alt="Flying saucer" width="64" height="40">`, {
          note: `<code>gc-pixelated</code> keeps an image sharp at double size.`,
        }),
        `<p><code>assets/manifest.json</code> lists every image with its size and
          suggested alt text. Use <code>alt=""</code> when an image is only
          decoration.</p>`,
      ]],
      ["Respecting reduced motion", [
        `<p id="motion">Every animated GIF has a still version in a
          <code>still/</code> folder next to it. Use <code>&lt;picture&gt;</code>
          to show it to people who turn off motion:</p>`,
        ex(`<picture>
  <source srcset="ASSETS/gif/still/email.gif" media="(prefers-reduced-motion: reduce)">
  <img src="ASSETS/gif/email.gif" alt="E-mail me" width="26" height="18">
</picture>`),
      ]],
    ],
  },

  {
    slug: "javascript",
    title: "JavaScript add-on",
    intro: `Optional. Pages look right without it. Each feature runs only where
      you ask for it with a <code>data-gc-*</code> attribute. Moving effects do
      nothing for people who turn off motion.`,
    sections: [
      ["Adding it", [
        code(`<script src="dist/geocities.global.js" defer></script>`),
        `<p>That classic script works everywhere, including pages opened from
          your own disk. On a server you can use the ES module instead:</p>`,
        code(`<script type="module" src="dist/geocities.js"></script>`),
        `<p>Each feature is also in <code>dist/js/</code> on its own. To start
          it yourself, add <code>data-gc-manual</code> to
          <code>&lt;html&gt;</code> and call <code>init()</code>:</p>`,
        code(`import { init } from "remembering-gc/js";
init(document.querySelector("#new-content"));`, "js"),
      ]],
      ["Cursor trail", [
        code(`<body data-gc-trail="sparkle">   <!-- or "star" or "heart" -->`),
        `<p>Follows a mouse only, never touch or pen. The shapes never block
          clicks.</p>`,
      ]],
      ["Hit counter", [
        `<p id="counter">Counts visits to the page in this browser, once per
          session. The digits match the length of the text already there.</p>`,
        code(`<span class="gc-counter" data-gc-counter>000000</span>`),
        `<p>For a real count, point it at your own server. It accepts a bare
          number, or JSON with a <code>count</code> field. If the request
          fails, the number in the HTML stays.</p>`,
        code(`<span class="gc-counter" data-gc-counter
  data-gc-counter-url="/api/hits">000000</span>`),
        table([
          ["data-gc-counter", "Turns it on; a value shares one count between pages"],
          ["data-gc-digits", "Number of digits"],
          ["data-gc-counter-url", "Show a count from this URL instead"],
        ], "Attribute"),
      ]],
      ["Typewriter", [
        code(`<p data-gc-typewriter data-gc-speed="80">Welcome to my homepage!</p>`),
        `<p>Screen readers get the whole text at once. Add
          <code>data-gc-loop</code> to type it again after a pause. Plain text
          only.</p>`,
      ]],
      ["Scrolling tab title", [
        code(`<body data-gc-status="Welcome to Dave's Homepage!">`),
        `<p>Scrolls the message through the browser tab's title, the modern
          stand-in for the old status bar. The real title comes back when the
          visitor leaves.</p>`,
      ]],
      ["Random webring link", [
        code(`<a href="ring.html" data-gc-webring-random="#ring-sites">Random</a>
<ul id="ring-sites">
  <li><a href="https://cats.example/">Cats</a></li>
  <li><a href="https://ufo.example/">UFOs</a></li>
</ul>`),
        `<p id="webring">Goes to a random site from the list, never the current
          page. Or list the addresses in <code>data-gc-sites</code>, separated
          by spaces.</p>`,
      ]],
      ["Greeting and last updated", [
        code(`<p data-gc-greeting="{greeting}, visitor! Visit number {visits}.">Hello!</p>
<p data-gc-updated>Last updated: 1998</p>`),
        `<p><code>{greeting}</code> is "Good morning", "Good afternoon" or "Good
          evening". The date comes from the server's Last-Modified header.</p>`,
      ]],
    ],
  },
];
