// Types text out one letter at a time.
//
//   <p data-gc-typewriter>Welcome to my homepage!</p>
//
// data-gc-speed sets milliseconds per letter (default 60). data-gc-loop
// starts again after a pause. The full text is there for screen readers
// from the start, and the space it needs is kept, so nothing jumps around.
// With reduced motion the text is shown at once. Plain text only: markup
// inside the element is replaced.
import { context, findNew, reducedMotion, srOnly } from "./core.js";

export const ATTR = "data-gc-typewriter";
const seen = new WeakSet();

export function init(root = document) {
  const { doc, win } = context(root);
  if (reducedMotion(win)) return;
  for (const el of findNew(root, ATTR, seen)) setup(el, doc, win);
}

function setup(el, doc, win) {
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
    else if (loop) win.setTimeout(() => { i = 0; show(); win.setTimeout(tick, speed); }, 2000);
  };
  show();
  win.setTimeout(tick, speed);
}
