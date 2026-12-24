// Screenshot comparisons of the demo pages at phone, tablet and desktop
// widths, and of the homepage in every theme.
import { expect, test } from "@playwright/test";
import { DEMOS, DESKTOP_ONLY, THEMES, VIEWPORTS, open } from "./pages.mjs";

const name = (url) => url.replace(/^demo\//, "").replace(/\.html.*$/, "");

for (const url of DEMOS) {
  for (const [size, viewport] of Object.entries(VIEWPORTS)) {
    test(`${name(url)} at ${size} width`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await open(page, url);
      await expect(page).toHaveScreenshot(`${name(url)}-${size}.png`, { fullPage: true });
    });
  }
}

for (const url of DESKTOP_ONLY) {
  test(`${name(url)} at desktop width`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await open(page, url);
    await expect(page).toHaveScreenshot(`${name(url)}-desktop.png`, { fullPage: true });
  });
}

for (const theme of THEMES) {
  test(`homepage in the ${theme} theme`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS.desktop);
    await open(page, `demo/index.html?theme=${theme}`);
    await expect(page).toHaveScreenshot(`theme-${theme}.png`);
  });
}
