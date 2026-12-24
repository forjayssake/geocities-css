// Sparkles, stars or hearts that follow the mouse pointer.
//
//   <body data-gc-trail="sparkle">     (or "star" or "heart")
//
// Only for a mouse: touch and pen input are ignored. With reduced motion
// it does nothing. The shapes are hidden from screen readers and never
// block clicks.
import { context, findNew, reducedMotion } from "./core.js";

export const ATTR = "data-gc-trail";
const seen = new WeakSet();

export const KINDS = {
  sparkle: { chars: ["\u2726", "\u2727", "\u22C6"], colors: ["#ff0", "#fff", "#0ff", "#f6f"] },
  star: { chars: ["\u2605", "\u2606"], colors: ["#ffd700", "#ffa500", "#fff"] },
  heart: { chars: ["\u2665"], colors: ["#e0306f", "#ff69b4", "#c00"] },
};

const GAP_MS = 40;
const MAX_LIVE = 24;
const LIFE_MS = 700;

export function init(root = document) {
  const { doc, win } = context(root);
  if (reducedMotion(win)) return;
  for (const el of findNew(root, ATTR, seen)) {
    const kind = KINDS[el.getAttribute(ATTR)] ?? KINDS.sparkle;
    let last = -Infinity;
    let live = 0;
    el.addEventListener("pointermove", (event) => {
      if (event.pointerType && event.pointerType !== "mouse") return;
      if (event.timeStamp - last < GAP_MS || live >= MAX_LIVE) return;
      last = event.timeStamp;
      live += 1;
      spawn(doc, win, kind, event.clientX, event.clientY, () => { live -= 1; });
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
    textShadow: "0 0 2px #000",
  });
  doc.body.append(p);
  const finish = () => { p.remove(); done(); };
  if (typeof p.animate === "function") {
    const dx = (Math.random() - 0.5) * 30;
    const dy = 10 + Math.random() * 25;
    const a = p.animate(
      [
        { opacity: 1, transform: "translate(-50%, -50%)" },
        { opacity: 0, transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.4)` },
      ],
      { duration: LIFE_MS, easing: "ease-out" },
    );
    a.onfinish = finish;
  } else {
    win.setTimeout(finish, LIFE_MS);
  }
}
