import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks against the static export in out/, served the way GitHub Pages serves it (build first:
 * `npm run test:e2e` does). Set E2E_BASE_URL to check another server, such as a running dev server.
 * Screenshot baselines stay on this machine (.e2e-baselines/, not committed): take them from the code before a
 * change with `npm run test:e2e:baseline`, then compare after.
 */
const PORT = 3200;
const baseURL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;
const isContinuousIntegration = Boolean(process.env.CI);
/** Draws WebGL on the processor, for machines without a graphics card such as GitHub's. */
const SOFTWARE_WEBGL_ARGUMENTS = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"];
/** Draws WebGL on the graphics card; headless Chromium does so only when told which system interface to use. */
const GRAPHICS_CARD_ARGUMENTS: Partial<Record<NodeJS.Platform, string[]>> = {
  win32: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"],
  darwin: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"],
};
const isSoftwareForced = isContinuousIntegration || process.env.E2E_WEBGL === "software";
const graphicsCardArguments = isSoftwareForced ? undefined : GRAPHICS_CARD_ARGUMENTS[process.platform];
const desktopChrome = devices["Desktop Chrome"];
const webGlChrome = {
  ...desktopChrome,
  launchOptions: { args: graphicsCardArguments ?? SOFTWARE_WEBGL_ARGUMENTS },
};
const WEBGL_SPECIFICATIONS = /(games|scenes)\.spec\.ts$/;
/**
 * Page checks are light and run side by side. They need no WebGL, and drawing pages in software can freeze the
 * browser for twenty seconds or more, so they run without those arguments. Alone on a developer's machine, eight
 * browsers check the 850-odd routes in roughly half the time three take.
 */
const pagesProject = {
  name: "halaman",
  use: desktopChrome,
  testIgnore: WEBGL_SPECIFICATIONS,
  workers: isContinuousIntegration ? 2 : 8,
};
/**
 * A graphics card keeps up with four scenes at once. On the processor a scene draws a few frames a second and takes
 * every core it can get, so there they run one at a time: side by side they starve each other and time out.
 */
const webGlProject = {
  name: "webgl",
  use: webGlChrome,
  testMatch: WEBGL_SPECIFICATIONS,
  workers: graphicsCardArguments ? 4 : 1,
  timeout: graphicsCardArguments ? 90_000 : 300_000,
};
const webServer = {
  command: `node tests/e2e/support/serve-static.mjs ${PORT}`,
  url: baseURL,
  reuseExistingServer: true,
};
/**
 * Dioramas are photographed at a fixed frame, but a few textures follow the clock, and a graphics card smooths edges
 * differently from the processor, so up to 3% of pixels may differ. A missing object, a wrong
 * colour or a broken layout changes far more.
 */
const sceneSnapshotTolerance = { maxDiffPixelRatio: 0.03, threshold: 0.2 };
const expectOptions = { timeout: 15_000, toMatchSnapshot: sceneSnapshotTolerance };
/**
 * Recording a trace makes a scene open up to twice as slowly, so locally none is kept; to look into a failure, run
 * `npx playwright test --last-failed --trace on`.
 */
const trace = isContinuousIntegration ? "retain-on-failure" : "off";
const sharedUse = { baseURL, trace, viewport: { width: 1280, height: 800 } } as const;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results/e2e",
  snapshotPathTemplate: ".e2e-baselines/{testFileName}/{arg}{ext}",
  updateSnapshots: "missing",
  timeout: 90_000,
  expect: expectOptions,
  fullyParallel: true,
  workers: isContinuousIntegration ? 2 : 8,
  retries: isContinuousIntegration ? 1 : 0,
  /** On a developer's machine the first failure ends the run, so it can be fixed at once. */
  maxFailures: isContinuousIntegration ? 0 : 1,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: sharedUse,
  projects: [pagesProject, webGlProject],
  webServer,
});
