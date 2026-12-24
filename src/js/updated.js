// Fills in the date the page was last changed.
//
//   <p data-gc-updated>Last updated: 1998</p>
//   <time data-gc-updated="Updated {date}"></time>
//
// The default is "Last updated: {date}". The date comes from the server's
// Last-Modified header (or the file's date when opened from disk) and is
// written in the page's language. Servers that send no such header make it
// today's date.
import { context, fill, findNew } from "./core.js";

export const ATTR = "data-gc-updated";
const seen = new WeakSet();

export function init(root = document) {
  const { doc } = context(root);
  const date = new Date(doc.lastModified);
  if (Number.isNaN(date.getTime())) return;
  const text = format(date, doc.documentElement.lang || undefined);
  for (const el of findNew(root, ATTR, seen)) {
    el.textContent = fill(el.getAttribute(ATTR) || "Last updated: {date}", { date: text });
    if (el.localName === "time") el.setAttribute("datetime", date.toISOString().slice(0, 10));
  }
}

export function format(date, lang) {
  return date.toLocaleDateString(lang, { year: "numeric", month: "long", day: "numeric" });
}
