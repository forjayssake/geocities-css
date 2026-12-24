import assert from "node:assert/strict";
import { test } from "node:test";
import * as counter from "../src/js/counter.js";
import { page } from "./helpers.mjs";

test("counts a visit and pads to the digits already in the HTML", async () => {
  const { doc } = page('<span class="gc-counter" data-gc-counter>000000</span>');
  await counter.init(doc);
  const el = doc.querySelector("span");
  assert.equal(el.textContent, "000001");
  assert.equal(el.getAttribute("aria-label"), "1");
  assert.equal(el.getAttribute("role"), "img");
});

test("counts once per session, and again in a new session", async () => {
  const { doc, win } = page('<span data-gc-counter="site">0000</span>');
  win.localStorage.setItem("gc-counter:site", "41");
  await counter.init(doc);
  assert.equal(doc.querySelector("span").textContent, "0042");

  // Same session, page loaded again: no new visit.
  doc.body.innerHTML = '<span data-gc-counter="site">0000</span>';
  await counter.init(doc);
  assert.equal(doc.querySelector("span").textContent, "0042");

  // New session.
  win.sessionStorage.clear();
  doc.body.innerHTML = '<span data-gc-counter="site">0000</span>';
  await counter.init(doc);
  assert.equal(doc.querySelector("span").textContent, "0043");
});

test("does not set up the same element twice", async () => {
  const { doc } = page("<span data-gc-counter>000</span>");
  await counter.init(doc);
  await counter.init(doc);
  assert.equal(doc.querySelector("span").textContent, "001");
});

test("draws odometer tiles as one span per digit", async () => {
  const { doc } = page('<span class="gc-counter gc-counter-odometer" data-gc-counter data-gc-digits="4"></span>');
  await counter.init(doc);
  const digits = [...doc.querySelectorAll("span span")].map((s) => s.textContent);
  assert.deepEqual(digits, ["0", "0", "0", "1"]);
});

test("shows a count from a server, and keeps the HTML if the request fails", async () => {
  const { doc, win } = page(
    '<span id="a" data-gc-counter data-gc-counter-url="/hits">000000</span>' +
    '<span id="b" data-gc-counter data-gc-counter-url="/broken">000000</span>',
  );
  win.fetch = async (url) => {
    if (url === "/broken") throw new Error("offline");
    return { ok: true, text: async () => '{"count": 4211}' };
  };
  await counter.init(doc);
  assert.equal(doc.getElementById("a").textContent, "004211");
  assert.equal(doc.getElementById("b").textContent, "000000");
});

test("reads counts from several response formats", () => {
  assert.equal(counter.parseCount("4211"), 4211);
  assert.equal(counter.parseCount('{"value": 7}'), 7);
  assert.equal(counter.parseCount('{"hits": "12"}'), 12);
  assert.equal(counter.parseCount("Visitors: 99"), 99);
  assert.equal(counter.parseCount("none"), null);
});
