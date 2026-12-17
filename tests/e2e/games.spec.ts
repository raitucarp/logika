import { expect, test } from "@playwright/test";
import gamesCopy from "@/data/copy/games.json";
import { NO_PROBLEMS, SCENE_SHOT_OPTIONS, isDrawn, watchPageProblems } from "./support/page-health";
import { GAME_SECTIONS, LIVE_SECTIONS, pageUrlOf } from "./support/routes";

const { canvasLabel, playLevelButton } = gamesCopy;
/** Long enough for the scene to load its module, build itself and settle its opening camera move. */
const SETTLE_MS = 2_500;
/*
 * Game boards are checked for being drawn but not compared with a baseline picture: cloud shadows drift over the
 * water on their own clock, so two runs of the same code differ by up to 9% of pixels. Dioramas hold still enough.
 */

test.describe("permainan isometrik", () => {
  GAME_SECTIONS.forEach((section) => {
    const { slug } = section;

    test(slug, async ({ page }) => {
      const problems = watchPageProblems(page);
      await page.goto(pageUrlOf(section, "permainan"));
      const playButton = page.getByRole("button", { name: playLevelButton });
      await playButton.click();
      const board = page.getByRole("application", { name: canvasLabel });
      const boardCanvas = board.locator("canvas").first();
      await expect(boardCanvas).toBeVisible();
      await page.waitForTimeout(SETTLE_MS);
      const boardShot = await boardCanvas.screenshot(SCENE_SHOT_OPTIONS);
      expect(await isDrawn(boardShot)).toBe(true);
      expect(problems).toEqual(NO_PROBLEMS);
    });
  });
});

test.describe("diorama rakit", () => {
  LIVE_SECTIONS.forEach((section) => {
    const { slug } = section;

    test(slug, async ({ page }) => {
      const problems = watchPageProblems(page);
      await page.goto(pageUrlOf(section, "rakit"));
      const dioramaCanvas = page.locator("main canvas").first();
      await dioramaCanvas.scrollIntoViewIfNeeded();
      await expect(dioramaCanvas).toBeVisible();
      await page.waitForTimeout(SETTLE_MS);
      const dioramaShot = await dioramaCanvas.screenshot();
      expect(await isDrawn(dioramaShot)).toBe(true);
      expect(dioramaShot).toMatchSnapshot(`rakit-${slug}.png`);
      expect(problems).toEqual(NO_PROBLEMS);
    });
  });
});
