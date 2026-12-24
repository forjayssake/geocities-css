// Accessibility checks: axe on every page, plus the promises the framework
// makes about motion and keyboard focus.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { DEMOS, DESKTOP_ONLY, DOCS, THEMES, VIEWPORTS, open } from "./pages.mjs";

const PAGES = [
  "index.html",
  ...DEMOS,
  ...DESKTOP_ONLY,
  ...DOCS,
  ...THEMES.map((t) => `demo/index.html?theme=${t}`),
];

for (const url of PAGES) {
  for (const [size, viewport] of [["desktop", VIEWPORTS.desktop], ["phone", VIEWPORTS.phone]]) {
  test(`axe finds no WCAG A or AA problems on ${url} at ${size} width`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "axe results are the same in every browser");
    await page.setViewportSize(viewport);
    await open(page, url);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    const problems = results.violations.map((v) =>
      `${v.id}: ${v.help}\n${v.nodes.map((n) => `  ${n.target.join(" ")}\n    ${n.failureSummary.replace(/\n/g, "\n    ")}`).join("\n")}`);
    expect(problems, problems.join("\n\n")).toEqual([]);
  });
  }
}

test("nothing animates when reduced motion is on", async ({ page }) => {
  for (const url of ["demo/index.html", "demo/components.html"]) {
    await open(page, url);
    const running = await page.evaluate(() =>
      document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName ?? a.id));
    expect(running, url).toEqual([]);
  }
});

test("animated GIFs switch to still versions when reduced motion is on", async ({ page }) => {
  await open(page, "demo/index.html");
  const sources = await page.evaluate(() =>
    [...document.querySelectorAll("picture img")].map((img) => img.currentSrc));
  expect(sources.length).toBeGreaterThan(0);
  for (const src of sources) expect(src).toContain("/still/");
});

test("marquees move when motion is allowed", async ({ page }) => {
  await page.goto("demo/components.html");
  const names = await page.evaluate(() =>
    document.getAnimations().filter((a) => a.playState === "running").map((a) => a.animationName));
  expect(names).toContain("gc-marquee-left");
});

test("keyboard focus is visible on links, buttons and fields", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari does not move focus to links with Tab by default");
  await open(page, "demo/index.html");
  const seen = new Set();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const style = getComputedStyle(el);
      return { tag: el.localName, outline: style.outlineStyle, width: parseFloat(style.outlineWidth) };
    });
    if (info.tag === "body") continue;
    seen.add(info.tag);
    expect(info.outline, `focused ${info.tag} has an outline`).not.toBe("none");
    expect(info.width).toBeGreaterThan(0);
  }
  expect([...seen]).toEqual(expect.arrayContaining(["a", "input", "button"]));
});

test("the JavaScript add-on fills in its elements", async ({ page }) => {
  await open(page, "demo/index.html");
  await expect(page.locator("[data-gc-greeting]")).toHaveText("Good morning, visitor! Thanks for stopping by.");
  await expect(page.locator("[data-gc-counter]")).toHaveText("000001");
  await expect(page.locator("[data-gc-counter]")).toHaveAttribute("aria-label", "1");
  await expect(page.locator("[data-gc-updated]")).toHaveText("Last updated: December 24, 1998");
});
