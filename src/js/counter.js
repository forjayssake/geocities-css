// Hit counter.
//
//   <span class="gc-counter" data-gc-counter>000000</span>
//
// Counts visits to this page in this browser (once per session), using
// localStorage. The digits default to the length of the text already
// there; set data-gc-digits to change it. data-gc-counter="name" shares
// one count between pages.
//
// To show a real count from your own server instead, set
// data-gc-counter-url to a URL that returns a number, or JSON with a
// "count" field. The text in the HTML stays if the request fails.
import { context, countVisit, findNew } from "./core.js";

export const ATTR = "data-gc-counter";
const seen = new WeakSet();

export function init(root = document) {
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

/** A count from a server response: a bare number, or JSON with count,
    value or hits. Null when there is none. */
export function parseCount(text) {
  try {
    const data = JSON.parse(text);
    const n = typeof data === "number" ? data : (data?.count ?? data?.value ?? data?.hits);
    if (Number.isFinite(Number(n))) return Math.max(0, Math.floor(Number(n)));
  } catch {
    // Not JSON: fall through.
  }
  const m = /\d+/.exec(text);
  return m ? Number(m[0]) : null;
}

export function render(el, n, digits, doc = el.ownerDocument) {
  const s = String(n).padStart(digits, "0");
  if (el.classList.contains("gc-counter-odometer")) {
    el.replaceChildren(
      ...[...s].map((d) => {
        const span = doc.createElement("span");
        span.textContent = d;
        return span;
      }),
    );
  } else {
    el.textContent = s;
  }
  // Read the number, not "zero zero zero four two one one".
  el.setAttribute("role", "img");
  el.setAttribute("aria-label", String(n));
}
