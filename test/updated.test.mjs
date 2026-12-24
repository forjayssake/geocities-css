import assert from "node:assert/strict";
import { test } from "node:test";
import * as updated from "../src/js/updated.js";
import { page } from "./helpers.mjs";

test("writes the last-modified date in the page's language", () => {
  const { doc } = page(
    '<p id="a" data-gc-updated>1998</p><time id="b" data-gc-updated="Updated {date}"></time>',
    { lastModified: "12/24/1998 10:00:00" },
  );
  updated.init(doc);
  assert.equal(doc.getElementById("a").textContent, "Last updated: December 24, 1998");
  assert.equal(doc.getElementById("b").textContent, "Updated December 24, 1998");
  assert.match(doc.getElementById("b").getAttribute("datetime"), /^1998-12-2[34]$/);
});
