import formatsUi from "@/data/copy/formats-ui.json";
import privacyCopy from "@/data/copy/privacy.json";
import { SITE_ROUTES } from "@/data/routes";
import { headerPoints } from "./support/page-health";
import { LIVE_SECTIONS, PART_PATHS, pageUrlOf } from "./support/routes";
import { expect, test } from "./support/test";

const { choice } = privacyCopy;
const { pendingButtonPrefix, completedButtonPrefix } = formatsUi.footnote;
const [firstSection] = LIVE_SECTIONS;
const lessonPath = pageUrlOf(firstSection, "landing");
const PATHS_WITH_POINTS = [
  "/",
  "/peta/",
  PART_PATHS[0],
  pageUrlOf(firstSection),
  lessonPath,
  pageUrlOf(firstSection, "permainan"),
];
/** A dozen page loads; a busy machine needs more than the default allowance. */
const FLOW_TIMEOUT_MILLISECONDS = 180_000;

test("menolak izin mematikan kemajuan dan gamifikasi, dan mengizinkan mengembalikannya", async ({ page }) => {
  test.setTimeout(FLOW_TIMEOUT_MILLISECONDS);
  const gamified = page.locator(".gamified");
  const readHeaderPoints = () => headerPoints(page);
  const shownGamified = gamified.filter({ visible: true });
  await page.goto(lessonPath);
  await page.getByRole("button", { name: pendingButtonPrefix }).click();
  await expect.poll(readHeaderPoints).toBeGreaterThan(0);
  const earnedPoints = await readHeaderPoints();

  await page.goto(SITE_ROUTES.privacy);
  await page.getByRole("button", { name: choice.declineLabel, exact: true }).click();
  await expect(shownGamified).toHaveCount(0);
  const visitWithoutPoints = async (previousVisit: Promise<void>, path: string) => {
    await previousVisit;
    await page.goto(path);
    expect(await gamified.count()).toBeGreaterThan(0);
    await expect(shownGamified).toHaveCount(0);
  };
  await PATHS_WITH_POINTS.reduce(visitWithoutPoints, Promise.resolve());

  await page.goto(SITE_ROUTES.profile);
  await expect(page.getByText(choice.statusLabels.denied)).toBeVisible();
  await page.getByRole("button", { name: choice.allowLabel, exact: true }).click();
  await expect.poll(readHeaderPoints).toBe(earnedPoints);
  await page.goto(lessonPath);
  await expect(page.getByRole("button", { name: completedButtonPrefix })).toBeVisible();
});
