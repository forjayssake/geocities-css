import assert from "node:assert/strict";
import { test } from "node:test";
import * as title from "../src/js/title.js";
import { page } from "./helpers.mjs";

test("scrolls the message through the tab title and restores it on leaving", () => {
  const { doc, win, clock } = page("");
  doc.body.setAttribute("data-gc-status", "Hi");
  title.init(doc);
  const nb = "\u00A0";
  clock.tick(250);
  assert.equal(doc.title, `i${nb}***${nb}H`);
  clock.tick(250);
  assert.equal(doc.title, `${nb}***${nb}Hi`, "the leading space is kept");
  win.dispatchEvent(new win.Event("pagehide"));
  assert.equal(doc.title, "Dave's Homepage");
});

test("scrolls the page's own title when no message is given", () => {
  const { doc, clock } = page("");
  doc.body.setAttribute("data-gc-status", "");
  title.init(doc);
  clock.tick(250);
  assert.ok(doc.title.startsWith("ave's\u00A0Homepage"));
});

test("does nothing with reduced motion", () => {
  const { doc, clock } = page("", { reducedMotion: true });
  doc.body.setAttribute("data-gc-status", "Hi");
  title.init(doc);
  clock.tick(1000);
  assert.equal(doc.title, "Dave's Homepage");
});

test("each step moves the first letter to the end", () => {
  assert.equal(title.step("abc"), "bca");
});
