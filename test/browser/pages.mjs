// The pages the browser tests visit.
export const DEMOS = [
  "demo/index.html",
  "demo/components.html",
  "demo/frames.html",
  "demo/layouts.html",
];

// Long pages that only need checking at one width.
export const DESKTOP_ONLY = ["demo/themes.html"];

export const THEMES = [
  "area51", "hollywood", "siliconvalley", "heartland",
  "tokyo", "enchantedforest", "athens", "sunsetstrip",
];

export const DOCS = [
  "index", "base", "themes", "layouts", "marquee", "effects", "dividers",
  "boxes", "counters", "webring", "navigation", "utilities", "images",
  "javascript", "assets",
].map((slug) => `docs/${slug}.html`);

export const VIEWPORTS = {
  phone: { width: 390, height: 844 },
  tablet: { width: 820, height: 1180 },
  desktop: { width: 1280, height: 800 },
};

/** Opens a page in a repeatable state: a fixed clock, still images and no
    animation. */
export async function open(page, url) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date("1998-12-24T10:00:00"));
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle");
}
