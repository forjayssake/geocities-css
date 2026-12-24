// Greets the visitor by time of day.
//
//   <p data-gc-greeting="{greeting}, visitor! This is visit number {visits}.">
//
// {greeting} is "Good morning", "Good afternoon" or "Good evening" by the
// visitor's clock. {visits} counts this browser's visits to the site, once
// per session. The default is "{greeting}, visitor!".
import { context, countVisit, fill, findNew } from "./core.js";

export const ATTR = "data-gc-greeting";
const seen = new WeakSet();

export function init(root = document, now = new Date()) {
  const { win } = context(root);
  let visits;
  for (const el of findNew(root, ATTR, seen)) {
    const template = el.getAttribute(ATTR) || "{greeting}, visitor!";
    if (template.includes("{visits}")) visits ??= countVisit(win, "gc-visits");
    el.textContent = fill(template, { greeting: greetingFor(now.getHours()), visits });
  }
}

export function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}
