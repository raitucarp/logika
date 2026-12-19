import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks against the static export in out/, served the way GitHub Pages serves it (build first:
 * `npm run test:e2e` does). Set E2E_BASE_URL to check another server, such as a running dev server.
 * Screenshot baselines stay on this machine (.e2e-baselines/, not committed): take them from the code before a
 * change with `npm run test:e2e:baseline`, then compare after.
 */
const PORT = 3200;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;
const isCi = Boolean(process.env.CI);
/** Headless Chromium draws WebGL in software, so games and dioramas render without a GPU. */
const softwareWebGlArgs = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
const desktopChrome = devices["Desktop Chrome"];
const softwareWebGlChrome = { ...desktopChrome, launchOptions: { args: softwareWebGlArgs } };
const WEBGL_SPECS = /games\.spec\.ts$/;
/**
 * Page checks are light and run side by side. They need no WebGL, and drawing pages in software can freeze the
 * browser for twenty seconds or more, so they run without those arguments.
 */
const pagesProject = { name: "halaman", use: desktopChrome, testIgnore: WEBGL_SPECS };
/**
 * Software WebGL draws a frame every second or two and takes every core it can get, so scenes run one at a time:
 * side by side they starve each other and time out.
 */
const webGlProject = { name: "webgl", use: softwareWebGlChrome, testMatch: WEBGL_SPECS, workers: 1, timeout: 120_000 };
const webServer = {
  command: `node tests/e2e/support/serve-static.mjs ${PORT}`,
  url: baseURL,
  reuseExistingServer: true,
};
/**
 * Game and diorama scenes keep moving (water, sails, idle bobbing), so a frame never matches its baseline pixel for
 * pixel: between two runs of the same code about 1% of pixels differ, so up to 3% may. A missing object, a wrong
 * colour or a broken layout changes far more.
 */
const sceneSnapshotTolerance = { maxDiffPixelRatio: 0.03, threshold: 0.2 };
const expectOptions = { timeout: 15_000, toMatchSnapshot: sceneSnapshotTolerance };
const sharedUse = { baseURL, trace: "retain-on-failure", viewport: { width: 1280, height: 800 } } as const;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results/e2e",
  snapshotPathTemplate: ".e2e-baselines/{testFileName}/{arg}{ext}",
  updateSnapshots: "missing",
  timeout: 90_000,
  expect: expectOptions,
  fullyParallel: true,
  workers: isCi ? 2 : 3,
  retries: isCi ? 1 : 0,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: sharedUse,
  projects: [pagesProject, webGlProject],
  webServer,
});
