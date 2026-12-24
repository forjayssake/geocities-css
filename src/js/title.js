// Scrolls a message through the browser tab's title, the modern stand-in
// for the old status-bar scrollers.
//
//   <body data-gc-status="Welcome to Dave's Homepage!">
//
// With no value it scrolls the page's own title. The real title comes back
// when the visitor leaves the page, so history and bookmarks show it.
// With reduced motion it does nothing. data-gc-speed sets milliseconds per
// step (default 250).
import { context, findNew, reducedMotion } from "./core.js";

export const ATTR = "data-gc-status";
const NBSP = "\u00A0";
const seen = new WeakSet();

export function init(root = document) {
  const { doc, win } = context(root);
  if (reducedMotion(win)) return;
  const [el] = findNew(root, ATTR, seen);
  if (!el) return;
  const original = doc.title;
  // Browsers strip ordinary spaces from the ends of a title, which would
  // make the message jump whenever a space reached the front. Non-breaking
  // spaces are kept.
  let text = (el.getAttribute(ATTR) || original).trim().replace(/\s+/g, NBSP);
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

/** One step of the scroll, for tests. */
export function step(text) {
  return text.slice(1) + text[0];
}
