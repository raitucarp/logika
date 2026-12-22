import type { Page, Request } from "@playwright/test";
import styleSheetCopy from "@/data/copy/style-sheet.json";
import { shownMeshCount, watchSceneGraphs } from "./support/scene-graph";
import { expect, test } from "./support/test";

/** The style sheet shows the kampung diorama: every texture, the paper fibre and the full maps, on one page. */
const STYLE_SHEET_PATH = "/lembar-gaya/";
const STAGE = '[role="img"]:has(canvas)';
const SHOWN_STAGE = '[role="img"]:has(canvas):not(.opacity-0)';
const PAPER_FIBRE = "**/serat-daluang-tinggi.avif";
const TEXTURES = "/images/tekstur/";
const FULL_MAP = "/tekstur/peta/";
/** What one scene may download before it is whole at light detail: textures for every surface and the paper. */
const LIGHT_BUDGET_BYTES = 3 * 1024 * 1024;
/**
 * Once a scene is shown its objects must be drawn, not left waiting on a download. The fibre is held back for good,
 * so a scene that waits for it never draws at all; the time only has to cover one slow read of the scene on a runner
 * that draws in software, where a busy page answers in seconds.
 */
const DRAWN_SOON = { timeout: 30_000 };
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

/** Everything under the texture folder but the full maps, which only strong quality fetches, afterwards. */
const isLightTexture = (url: string) =>
  url.includes(TEXTURES) && (!url.includes(FULL_MAP) || url.includes("serat-daluang-tinggi"));
const isFullMap = (url: string) => url.includes(FULL_MAP) && !url.includes("serat-daluang-tinggi");

/** Opens the style sheet at strong quality, noting when full maps are asked for and when light textures arrive. */
async function watchTextures(page: Page) {
  const fullRequests: number[] = [];
  const lightArrivals: number[] = [];
  const lightBytes: number[] = [];
  const noteRequest = (request: Request) => {
    if (isFullMap(request.url())) fullRequests.push(Date.now());
  };
  const noteArrival = async (request: Request) => {
    if (!isLightTexture(request.url())) return;
    lightArrivals.push(Date.now());
    const { responseBodySize } = await request.sizes();
    lightBytes.push(responseBodySize);
  };
  page.on("request", noteRequest);
  page.on("requestfinished", noteArrival);
  await page.goto(STYLE_SHEET_PATH);
  await page.getByRole("button", STRONG_QUALITY).click();
  await page.locator(SHOWN_STAGE).first().waitFor();
  const countFullRequests = () => fullRequests.length;
  await expect.poll(countFullRequests, FULL_MAPS_SOON).toBeGreaterThan(0);
  return { fullRequests, lightArrivals, lightBytes };
}

const add = (total: number, bytes: number) => total + bytes;

test.describe("panggung 3D", () => {
  test("adegan terlihat walau serat kertas tak kunjung tiba", async ({ page }) => {
    await watchSceneGraphs(page);
    await page.route(PAPER_FIBRE, neverAnswer);
    await page.goto(STYLE_SHEET_PATH);
    await page.locator(SHOWN_STAGE).first().waitFor();
    /* Meshes are counted in the richest scene, the diorama; on a slow machine another stage shows well before it. */
    const countHidden = async () => (await page.locator(STAGE).count()) - (await page.locator(SHOWN_STAGE).count());
    await expect.poll(countHidden, FULL_MAPS_SOON).toBe(0);
    const readShownMeshes = () => shownMeshCount(page);
    await expect.poll(readShownMeshes, DRAWN_SOON).toBeGreaterThan(0);
    await page.unrouteAll({ behavior: "ignoreErrors" });
  });

  test("peta penuh baru diminta setelah semua salinan ringan tiba", async ({ page }) => {
    const { fullRequests, lightArrivals } = await watchTextures(page);
    expect(lightArrivals.length).toBeGreaterThan(0);
    expect(Math.max(...lightArrivals)).toBeLessThanOrEqual(Math.min(...fullRequests));
  });

  test("tekstur ringan satu adegan tidak lebih dari 3 MB", async ({ page }) => {
    const { lightBytes } = await watchTextures(page);
    expect(lightBytes.reduce(add, 0)).toBeLessThanOrEqual(LIGHT_BUDGET_BYTES);
  });
});
