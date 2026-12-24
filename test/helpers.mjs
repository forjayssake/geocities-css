// A fake browser for the JavaScript tests: a jsdom window with controllable
// timers, reduced-motion setting and page date.
import { JSDOM } from "jsdom";

export function page(body, { url = "https://example.com/dave/index.html", reducedMotion = false, lastModified } = {}) {
  const dom = new JSDOM(`<!DOCTYPE html><html lang="en"><head><title>Dave's Homepage</title></head><body>${body}</body></html>`, { url });
  const win = dom.window;
  win.matchMedia = (query) => ({
    matches: reducedMotion && query.includes("prefers-reduced-motion: reduce"),
    addEventListener() {},
  });
  if (lastModified) Object.defineProperty(win.document, "lastModified", { value: lastModified });
  const clock = fakeTimers(win);
  return { win, doc: win.document, clock };
}

// Replaces setTimeout and setInterval with timers that only run when the
// test calls clock.tick(ms).
function fakeTimers(win) {
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  win.setTimeout = (fn, ms = 0) => { timers.set(nextId, { fn, at: now + ms }); return nextId++; };
  win.setInterval = (fn, ms) => { timers.set(nextId, { fn, at: now + ms, every: ms }); return nextId++; };
  win.clearTimeout = win.clearInterval = (id) => timers.delete(id);
  return {
    tick(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        const [id, t] = due;
        now = t.at;
        if (t.every) t.at += t.every;
        else timers.delete(id);
        t.fn();
      }
      now = end;
    },
  };
}
