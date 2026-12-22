import type { Request } from "@playwright/test";
import styleSheetCopy from "@/data/copy/style-sheet.json";
import { shownMeshCount, watchSceneGraphs } from "./support/scene-graph";
import { expect, test } from "./support/test";

/** The style sheet shows the kampung diorama: every texture, the paper fibre and the full maps, on one page. */
const STYLE_SHEET_PATH = "/lembar-gaya/";
const SHOWN_STAGE = '[role="img"]:has(canvas):not(.opacity-0)';
const PAPER_FIBRE = "**/serat-daluang-tinggi.webp";
const LIGHT_COPY = "/tekstur/peta-kecil/";
const FULL_MAP = "/tekstur/peta/";
/** Once a scene is shown its objects must be drawn at once, not after some download finishes. */
const DRAWN_SOON = { timeout: 3_000 };
/** Strong quality is the only one that fetches full maps; a slow machine would otherwise step down and never ask. */
const STRONG_QUALITY = { name: styleSheetCopy.qualityLabels.strong, exact: true };
/** Full maps follow the light copies; on a slow machine the light copies alone take a while. */
const FULL_MAPS_SOON = { timeout: 60_000 };

/**
 * The site's service worker fetches for the page, and requests it makes cannot be held back; without it every
 * request goes through the test.
 */
test.use({ serviceWorkers: "block" });

/** A download that never ends: the worst a slow connection can do to one file. */
const keepWaiting = () => undefined;
const UNANSWERED = new Promise<void>(keepWaiting);
const neverAnswer = () => UNANSWERED;

test.describe("panggung 3D", () => {
  test("adegan terlihat walau serat kertas tak kunjung tiba", async ({ page }) => {
    await watchSceneGraphs(page);
    await page.route(PAPER_FIBRE, neverAnswer);
    await page.goto(STYLE_SHEET_PATH);
    await page.locator(SHOWN_STAGE).first().waitFor();
    const readShownMeshes = () => shownMeshCount(page);
    await expect.poll(readShownMeshes, DRAWN_SOON).toBeGreaterThan(0);
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });

  test("peta penuh baru diminta setelah semua salinan ringan tiba", async ({ page }) => {
    const fullRequests: number[] = [];
    const lightArrivals: number[] = [];
    const noteRequest = (request: Request) => {
      const isFullMap = request.url().includes(FULL_MAP) && !request.url().includes("serat-daluang-tinggi");
      if (isFullMap) fullRequests.push(Date.now());
    };
    const noteArrival = (request: Request) => {
      if (request.url().includes(LIGHT_COPY)) lightArrivals.push(Date.now());
    };
    page.on("request", noteRequest);
    page.on("requestfinished", noteArrival);
    await page.goto(STYLE_SHEET_PATH);
    await page.getByRole("button", STRONG_QUALITY).click();
    await page.locator(SHOWN_STAGE).first().waitFor();
    const countFullRequests = () => fullRequests.length;
    await expect.poll(countFullRequests, FULL_MAPS_SOON).toBeGreaterThan(0);
    expect(lightArrivals.length).toBeGreaterThan(0);
    expect(Math.max(...lightArrivals)).toBeLessThanOrEqual(Math.min(...fullRequests));
  });
});
