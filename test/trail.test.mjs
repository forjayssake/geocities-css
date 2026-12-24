import assert from "node:assert/strict";
import { test } from "node:test";
import * as trail from "../src/js/trail.js";
import { page } from "./helpers.mjs";

function move(win, el, pointerType, timeStamp) {
  const event = new win.MouseEvent("pointermove", { clientX: 10, clientY: 20, bubbles: true });
  Object.defineProperty(event, "pointerType", { value: pointerType });
  Object.defineProperty(event, "timeStamp", { value: timeStamp });
  el.dispatchEvent(event);
}

const shapes = (doc) => doc.querySelectorAll('body > span[aria-hidden="true"]').length;

test("adds shapes for mouse movement, spaced out in time", () => {
  const { doc, win } = page("");
  doc.body.setAttribute("data-gc-trail", "heart");
  trail.init(doc);
  move(win, doc.body, "mouse", 100);
  move(win, doc.body, "mouse", 110); // too soon after the last one
  move(win, doc.body, "mouse", 200);
  assert.equal(shapes(doc), 2);
  const shape = doc.querySelector("body > span");
  assert.equal(shape.textContent, "\u2665");
  assert.equal(shape.style.pointerEvents, "none");
});

test("removes each shape when its animation ends", () => {
  const { doc, win, clock } = page("");
  doc.body.setAttribute("data-gc-trail", "sparkle");
  trail.init(doc);
  move(win, doc.body, "mouse", 100);
  clock.tick(700); // jsdom has no animations, so the timer fallback runs
  assert.equal(shapes(doc), 0);
});

test("ignores touch and pen input", () => {
  const { doc, win } = page("");
  doc.body.setAttribute("data-gc-trail", "sparkle");
  trail.init(doc);
  move(win, doc.body, "touch", 100);
  move(win, doc.body, "pen", 200);
  assert.equal(shapes(doc), 0);
});

test("does nothing with reduced motion", () => {
  const { doc, win } = page("", { reducedMotion: true });
  doc.body.setAttribute("data-gc-trail", "sparkle");
  trail.init(doc);
  move(win, doc.body, "mouse", 100);
  assert.equal(shapes(doc), 0);
});
