// Shared helpers. Every feature takes the document (or an element inside
// it) to work on, rather than using globals, so the features can be tested
// and can run inside frames or other documents.

/** The document and window for a root that is a document or an element. */
export function context(root) {
  const doc = root.ownerDocument ?? root;
  return { doc, win: doc.defaultView };
}

/** True when the visitor has asked for less motion. */
export function reducedMotion(win) {
  return Boolean(win.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/** localStorage or sessionStorage, or null when the browser blocks it. */
export function storage(win, kind = "localStorage") {
  try {
    const s = win[kind];
    s.setItem("gc-test", "1");
    s.removeItem("gc-test");
    return s;
  } catch {
    return null;
  }
}

/** Elements under root (and root itself) with the attribute, skipping
    any already set up by this feature. */
export function findNew(root, attr, seen) {
  const found = [];
  if (root.nodeType === 1 && root.hasAttribute(attr)) found.push(root);
  found.push(...root.querySelectorAll(`[${attr}]`));
  return found.filter((el) => {
    if (seen.has(el)) return false;
    seen.add(el);
    return true;
  });
}

/** Counts one visit per browser session under `key` and returns the
    total. Without storage it returns 1. */
export function countVisit(win, key) {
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

/** Hides an element visually but keeps it for screen readers, without
    relying on the stylesheet. */
export function srOnly(el) {
  Object.assign(el.style, {
    position: "absolute",
    width: "1px",
    height: "1px",
    margin: "-1px",
    padding: "0",
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    border: "0",
  });
  return el;
}

/** Replaces {name} placeholders in a template. */
export function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m));
}

/** Runs init(document) once the page has loaded, unless <html> has the
    data-gc-manual attribute. */
export function autorun(init) {
  if (typeof document === "undefined") return;
  if (document.documentElement.hasAttribute("data-gc-manual")) return;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => init(document), { once: true });
  } else {
    init(document);
  }
}
