import assert from "node:assert/strict";
import { test } from "node:test";
import * as webring from "../src/js/webring.js";
import { page } from "./helpers.mjs";

const RING = `
  <a id="random" href="ring.html" data-gc-webring-random="#sites">Random</a>
  <ul id="sites">
    <li><a href="https://example.com/dave/index.html">Dave (this page)</a></li>
    <li><a href="https://cats.example/">Cats</a></li>
    <li><a href="https://ufo.example/">UFOs</a></li>
  </ul>`;

test("reads the sites from a list, or from data-gc-sites", () => {
  const { doc } = page(RING + '<a id="direct" data-gc-webring-random data-gc-sites="https://a.example/ https://b.example/">R</a>');
  assert.equal(webring.sites(doc.getElementById("random")).length, 3);
  assert.deepEqual(webring.sites(doc.getElementById("direct")), ["https://a.example/", "https://b.example/"]);
});

test("a click goes to a random site other than the current page", () => {
  const { doc } = page(RING);
  const visited = [];
  webring.init(doc, (url) => visited.push(url));
  for (let i = 0; i < 20; i++) doc.getElementById("random").click();
  assert.equal(visited.length, 20);
  assert.ok(visited.every((u) => u === "https://cats.example/" || u === "https://ufo.example/"));
});

test("pick chooses by the random number given", () => {
  assert.equal(webring.pick(["a", "b", "c"], () => 0), "a");
  assert.equal(webring.pick(["a", "b", "c"], () => 0.99), "c");
  assert.equal(webring.pick([]), undefined);
});
