import assert from "node:assert/strict";
import { test } from "node:test";
import * as typewriter from "../src/js/typewriter.js";
import { page } from "./helpers.mjs";

test("types one letter per step and keeps the full text for screen readers", () => {
  const { doc, clock } = page('<p data-gc-typewriter data-gc-speed="50">Hello</p>');
  typewriter.init(doc);
  const [full, shown, rest] = doc.querySelector("p").children;
  assert.equal(full.textContent, "Hello");
  assert.equal(shown.textContent, "");
  assert.equal(rest.textContent, "Hello");
  assert.equal(rest.style.visibility, "hidden");

  clock.tick(100);
  assert.equal(shown.textContent, "He");
  assert.equal(rest.textContent, "llo");

  clock.tick(1000);
  assert.equal(shown.textContent, "Hello");
  assert.equal(rest.textContent, "");
  assert.equal(shown.getAttribute("aria-hidden"), "true");
});

test("starts again after a pause with data-gc-loop", () => {
  const { doc, clock } = page('<p data-gc-typewriter data-gc-loop data-gc-speed="10">Hi</p>');
  typewriter.init(doc);
  const shown = doc.querySelector("p").children[1];
  clock.tick(20);
  assert.equal(shown.textContent, "Hi");
  clock.tick(2000);
  assert.equal(shown.textContent, "");
  clock.tick(10);
  assert.equal(shown.textContent, "H");
});

test("leaves the text alone with reduced motion", () => {
  const { doc } = page("<p data-gc-typewriter>Hello</p>", { reducedMotion: true });
  typewriter.init(doc);
  assert.equal(doc.querySelector("p").innerHTML, "Hello");
});
