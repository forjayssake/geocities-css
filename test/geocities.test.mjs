import assert from "node:assert/strict";
import { test } from "node:test";
import * as gc from "../src/js/geocities.js";
import { page } from "./helpers.mjs";

test("init sets up every feature on the page", async () => {
  const { doc } = page('<span data-gc-counter>000</span><p data-gc-greeting></p>');
  gc.init(doc);
  await new Promise((r) => setImmediate(r));
  assert.equal(doc.querySelector("span").textContent, "001");
  assert.match(doc.querySelector("p").textContent, /visitor!$/);
});

test("init can be scoped to new content", async () => {
  const { doc } = page('<div id="old"><span data-gc-counter>00</span></div><div id="new"></div>');
  doc.getElementById("new").innerHTML = '<span data-gc-counter="other">00</span>';
  gc.init(doc.getElementById("new"));
  await new Promise((r) => setImmediate(r));
  assert.equal(doc.querySelector("#old span").textContent, "00");
  assert.equal(doc.querySelector("#new span").textContent, "01");
});
