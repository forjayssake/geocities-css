// A webring "Random" link that goes to a random site from a list.
//
//   <a href="ring.html" data-gc-webring-random="#ring-sites">Random</a>
//   <ul id="ring-sites"><li><a href="https://...">...</a></li>...</ul>
//
// The value is a CSS selector for the element holding the list of links.
// Or give the addresses directly, separated by spaces, in data-gc-sites.
// Without JavaScript the link goes to its own href.
import { context, findNew } from "./core.js";

export const ATTR = "data-gc-webring-random";
const seen = new WeakSet();

/** navigate changes page; tests pass their own. */
export function init(root = document, navigate) {
  const { doc, win } = context(root);
  const go = navigate ?? ((url) => win.location.assign(url));
  for (const link of findNew(root, ATTR, seen)) {
    link.addEventListener("click", (event) => {
      const target = pick(sites(link, doc).filter((url) => url !== doc.URL));
      if (!target) return;
      event.preventDefault();
      go(target);
    });
  }
}

export function sites(link, doc = link.ownerDocument) {
  if (link.dataset.gcSites) return link.dataset.gcSites.split(/\s+/).filter(Boolean);
  const selector = link.getAttribute(ATTR);
  if (!selector) return [];
  return [...doc.querySelectorAll(selector)].flatMap((list) =>
    [...list.querySelectorAll("a[href]")].map((a) => a.href),
  );
}

export function pick(list, random = Math.random) {
  return list.length ? list[Math.floor(random() * list.length)] : undefined;
}
