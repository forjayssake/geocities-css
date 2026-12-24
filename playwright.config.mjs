// Browser tests: accessibility checks and screenshot comparisons in
// Chromium, Firefox and WebKit.
//
// Screenshots depend on the fonts and browser builds installed, so run
// these in the official Playwright container (npm run test:browser) to
// compare against the stored screenshots. Use
// npm run test:browser -- --update-snapshots after an intended change.
import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "test/browser",
  snapshotPathTemplate: "test/browser/screenshots/{projectName}/{arg}{ext}",
  fullyParallel: true,
  reporter: [["list"]],
  expect: {
    // Exact match: repeat runs in the container give identical pixels, and
    // any tolerance big enough to matter hides real changes on long pages.
    toHaveScreenshot: { animations: "disabled" },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}/`,
  },
  webServer: {
    command: `node scripts/serve.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/demo/index.html`,
    reuseExistingServer: false,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
        // Firefox shares link history between test pages, so a link's
        // visited color would depend on which tests ran first.
        launchOptions: { firefoxUserPrefs: { "layout.css.visited_links_enabled": false } },
      },
    },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
