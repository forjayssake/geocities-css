/*
 * remembering-gc JavaScript add-on. Public domain (The Unlicense).
 * Optional: pages look right without it. Each feature runs only where a
 * data-gc-* attribute asks for it.
 */
import * as counter from "./counter.js";
import * as greeting from "./greeting.js";
import * as title from "./title.js";
import * as trail from "./trail.js";
import * as typewriter from "./typewriter.js";
import * as updated from "./updated.js";
import * as webring from "./webring.js";

export { counter, greeting, title, trail, typewriter, updated, webring };

export const features = { counter, greeting, title, trail, typewriter, updated, webring };

/** Sets up every feature under root. Safe to call again, for example
    after adding content to the page: elements already set up are
    skipped. */
export function init(root = document) {
  for (const feature of Object.values(features)) feature.init(root);
}
