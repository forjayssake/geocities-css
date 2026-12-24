import assert from "node:assert/strict";
import { test } from "node:test";
import * as greeting from "../src/js/greeting.js";
import { page } from "./helpers.mjs";

test("greets by time of day", () => {
  assert.equal(greeting.greetingFor(4), "Good evening");
  assert.equal(greeting.greetingFor(5), "Good morning");
  assert.equal(greeting.greetingFor(12), "Good afternoon");
  assert.equal(greeting.greetingFor(18), "Good evening");
});

test("fills the default and custom templates", () => {
  const { doc } = page(
    '<p id="a" data-gc-greeting></p>' +
    '<p id="b" data-gc-greeting="{greeting}! Visit number {visits}."></p>',
  );
  greeting.init(doc, new Date(2026, 0, 1, 9));
  assert.equal(doc.getElementById("a").textContent, "Good morning, visitor!");
  assert.equal(doc.getElementById("b").textContent, "Good morning! Visit number 1.");
});
