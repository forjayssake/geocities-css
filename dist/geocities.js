/*! remembering-gc JavaScript add-on. Public domain (The Unlicense). */
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/js/core.js
function context(root) {
  const doc = root.ownerDocument ?? root;
  return { doc, win: doc.defaultView };
}
function reducedMotion(win) {
  return Boolean(win.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
function storage(win, kind = "localStorage") {
  try {
    const s = win[kind];
    s.setItem("gc-test", "1");
    s.removeItem("gc-test");
    return s;
  } catch {
    return null;
  }
}
function findNew(root, attr, seen8) {
  const found = [];
  if (root.nodeType === 1 && root.hasAttribute(attr)) found.push(root);
  found.push(...root.querySelectorAll(`[${attr}]`));
  return found.filter((el) => {
    if (seen8.has(el)) return false;
    seen8.add(el);
    return true;
  });
}
function countVisit(win, key) {
  const local = storage(win, "localStorage");
  const session = storage(win, "sessionStorage");
  let n = Number(local?.getItem(key)) || 0;
  if (!session?.getItem(key)) {
    n += 1;
    local?.setItem(key, String(n));
    session?.setItem(key, "1");
  }
  return Math.max(n, 1);
}
function srOnly(el) {
  Object.assign(el.style, {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    border: "0"
  });
  return el;
}
function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (m, k) => k in values ? String(values[k]) : m);
}
function autorun(init9) {
  if (typeof document === "undefined") return;
  if (document.documentElement.hasAttribute("data-gc-manual")) return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => init9(document), { once: true });
  } else {
    init9(document);
  }
}

// src/js/counter.js
var counter_exports = {};
__export(counter_exports, {
  ATTR: () => ATTR,
  init: () => init,
  parseCount: () => parseCount,
  render: () => render
});
var ATTR = "data-gc-counter";
var seen = /* @__PURE__ */ new WeakSet();
function init(root = document) {
  const { doc, win } = context(root);
  return Promise.all(findNew(root, ATTR, seen).map((el) => setup(el, doc, win)));
}
async function setup(el, doc, win) {
  const digits = Number(el.dataset.gcDigits) || el.textContent.trim().length || 6;
  let n;
  const url = el.dataset.gcCounterUrl;
  if (url) {
    try {
      const res = await win.fetch(url);
      if (!res.ok) return;
      n = parseCount(await res.text());
    } catch {
      return;
    }
    if (n === null) return;
  } else {
    n = countVisit(win, "gc-counter:" + (el.getAttribute(ATTR) || win.location.pathname));
  }
  render(el, n, digits, doc);
}
function parseCount(text) {
  try {
    const data = JSON.parse(text);
    const n = typeof data === "number" ? data : data?.count ?? data?.value ?? data?.hits;
    if (Number.isFinite(Number(n))) return Math.max(0, Math.floor(Number(n)));
  } catch {
  }
  const m = /\d+/.exec(text);
  return m ? Number(m[0]) : null;
}
function render(el, n, digits, doc = el.ownerDocument) {
  const s = String(n).padStart(digits, "0");
  if (el.classList.contains("gc-counter-odometer")) {
    el.replaceChildren(
      ...[...s].map((d) => {
        const span = doc.createElement("span");
        span.textContent = d;
        return span;
      })
    );
  } else {
    el.textContent = s;
  }
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", String(n));
}

// src/js/greeting.js
var greeting_exports = {};
__export(greeting_exports, {
  ATTR: () => ATTR2,
  greetingFor: () => greetingFor,
  init: () => init2
});
var ATTR2 = "data-gc-greeting";
var seen2 = /* @__PURE__ */ new WeakSet();
function init2(root = document, now = /* @__PURE__ */ new Date()) {
  const { win } = context(root);
  let visits;
  for (const el of findNew(root, ATTR2, seen2)) {
    const template = el.getAttribute(ATTR2) || "{greeting}, visitor!";
    if (template.includes("{visits}")) visits ??= countVisit(win, "gc-visits");
    el.textContent = fill(template, { greeting: greetingFor(now.getHours()), visits });
  }
}
function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

// src/js/title.js
var title_exports = {};
__export(title_exports, {
  ATTR: () => ATTR3,
  init: () => init3,
  step: () => step
});
var ATTR3 = "data-gc-status";
var NBSP = "\xA0";
var seen3 = /* @__PURE__ */ new WeakSet();
function init3(root = document) {
  const { doc, win } = context(root);
  if (reducedMotion(win)) return;
  const [el] = findNew(root, ATTR3, seen3);
  if (!el) return;
  const original = doc.title;
  let text = (el.getAttribute(ATTR3) || original).trim().replace(/\s+/g, NBSP);
  if (!text) return;
  text += `${NBSP}***${NBSP}`;
  const timer = win.setInterval(() => {
    text = text.slice(1) + text[0];
    doc.title = text;
  }, Number(el.dataset.gcSpeed) || 250);
  win.addEventListener("pagehide", () => {
    win.clearInterval(timer);
    doc.title = original;
  });
}
function step(text) {
  return text.slice(1) + text[0];
}

// src/js/trail.js
var trail_exports = {};
__export(trail_exports, {
  ATTR: () => ATTR4,
  KINDS: () => KINDS,
  init: () => init4
});
var ATTR4 = "data-gc-trail";
var seen4 = /* @__PURE__ */ new WeakSet();
var KINDS = {
  sparkle: { chars: ["\u2726", "\u2727", "\u22C6"], colors: ["#ff0", "#fff", "#0ff", "#f6f"] },
  star: { chars: ["\u2605", "\u2606"], colors: ["#ffd700", "#ffa500", "#fff"] },
  heart: { chars: ["\u2665"], colors: ["#e0306f", "#ff69b4", "#c00"] }
};
var GAP_MS = 40;
var MAX_LIVE = 24;
var LIFE_MS = 700;
function init4(root = document) {
  const { doc, win } = context(root);
  if (reducedMotion(win)) return;
  for (const el of findNew(root, ATTR4, seen4)) {
    const kind = KINDS[el.getAttribute(ATTR4)] ?? KINDS.sparkle;
    let last = -Infinity;
    let live = 0;
    el.addEventListener("pointermove", (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      if (event.timeStamp - last < GAP_MS || live >= MAX_LIVE) return;
      last = event.timeStamp;
      live += 1;
      spawn(doc, win, kind, event.clientX, event.clientY, () => {
        live -= 1;
      });
    }, { passive: true });
  }
}
function spawn(doc, win, kind, x, y, done) {
  const rand = (list) => list[Math.floor(Math.random() * list.length)];
  const p = doc.createElement("span");
  p.textContent = rand(kind.chars);
  p.setAttribute("aria-hidden", "true");
  Object.assign(p.style, {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    zIndex: "2147483647",
    color: rand(kind.colors),
    fontSize: `${10 + Math.random() * 8}px`,
    lineHeight: "1",
    pointerEvents: "none",
    userSelect: "none",
    transform: "translate(-50%, -50%)",
    textShadow: "0 0 2px #000"
  });
  doc.body.append(p);
  const finish = () => {
    p.remove();
    done();
  };
  if (typeof p.animate === "function") {
    const dx = (Math.random() - 0.5) * 30;
    const dy = 10 + Math.random() * 25;
    const a = p.animate(
      [
        { opacity: 1, transform: "translate(-50%, -50%)" },
        { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.4)` }
      ],
      { duration: LIFE_MS, easing: "ease-out" }
    );
    a.onfinish = finish;
  } else {
    win.setTimeout(finish, LIFE_MS);
  }
}

// src/js/typewriter.js
var typewriter_exports = {};
__export(typewriter_exports, {
  ATTR: () => ATTR5,
  init: () => init5
});
var ATTR5 = "data-gc-typewriter";
var seen5 = /* @__PURE__ */ new WeakSet();
function init5(root = document) {
  const { doc, win } = context(root);
  if (reducedMotion(win)) return;
  for (const el of findNew(root, ATTR5, seen5)) setup2(el, doc, win);
}
function setup2(el, doc, win) {
  const text = el.textContent.trim();
  if (!text) return;
  const speed = Number(el.dataset.gcSpeed) || 60;
  const loop = el.hasAttribute("data-gc-loop");
  const full = srOnly(doc.createElement("span"));
  full.textContent = text;
  const shown = doc.createElement("span");
  const rest = doc.createElement("span");
  shown.setAttribute("aria-hidden", "true");
  rest.setAttribute("aria-hidden", "true");
  rest.style.visibility = "hidden";
  el.replaceChildren(full, shown, rest);
  let i = 0;
  const show = () => {
    shown.textContent = text.slice(0, i);
    rest.textContent = text.slice(i);
  };
  const tick = () => {
    i += 1;
    show();
    if (i < text.length) win.setTimeout(tick, speed);
    else if (loop) win.setTimeout(() => {
      i = 0;
      show();
      win.setTimeout(tick, speed);
    }, 2e3);
  };
  show();
  win.setTimeout(tick, speed);
}

// src/js/updated.js
var updated_exports = {};
__export(updated_exports, {
  ATTR: () => ATTR6,
  format: () => format,
  init: () => init6
});
var ATTR6 = "data-gc-updated";
var seen6 = /* @__PURE__ */ new WeakSet();
function init6(root = document) {
  const { doc } = context(root);
  const date = new Date(doc.lastModified);
  if (Number.isNaN(date.getTime())) return;
  const text = format(date, doc.documentElement.lang || void 0);
  for (const el of findNew(root, ATTR6, seen6)) {
    el.textContent = fill(el.getAttribute(ATTR6) || "Last updated: {date}", { date: text });
    if (el.localName === "time") el.setAttribute("datetime", date.toISOString().slice(0, 10));
  }
}
function format(date, lang) {
  return date.toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" });
}

// src/js/webring.js
var webring_exports = {};
__export(webring_exports, {
  ATTR: () => ATTR7,
  init: () => init7,
  pick: () => pick,
  sites: () => sites
});
var ATTR7 = "data-gc-webring-random";
var seen7 = /* @__PURE__ */ new WeakSet();
function init7(root = document, navigate) {
  const { doc, win } = context(root);
  const go = navigate ?? ((url) => win.location.assign(url));
  for (const link of findNew(root, ATTR7, seen7)) {
    link.addEventListener("click", (event) => {
      const target = pick(sites(link, doc).filter((url) => url !== doc.URL));
      if (!target) return;
      event.preventDefault();
      go(target);
    });
  }
}
function sites(link, doc = link.ownerDocument) {
  if (link.dataset.gcSites) return link.dataset.gcSites.split(/\s+/).filter(Boolean);
  const selector = link.getAttribute(ATTR7);
  if (!selector) return [];
  return [...doc.querySelectorAll(selector)].flatMap(
    (list) => [...list.querySelectorAll("a[href]")].map((a) => a.href)
  );
}
function pick(list, random = Math.random) {
  return list.length ? list[Math.floor(random() * list.length)] : void 0;
}

// src/js/geocities.js
var features = { counter: counter_exports, greeting: greeting_exports, title: title_exports, trail: trail_exports, typewriter: typewriter_exports, updated: updated_exports, webring: webring_exports };
function init8(root = document) {
  for (const feature of Object.values(features)) feature.init(root);
}

// src/js/entries/geocities.js
autorun(init8);
export {
  counter_exports as counter,
  features,
  greeting_exports as greeting,
  init8 as init,
  title_exports as title,
  trail_exports as trail,
  typewriter_exports as typewriter,
  updated_exports as updated,
  webring_exports as webring
};
