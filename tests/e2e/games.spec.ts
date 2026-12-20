import assembly3dCopy from "@/data/copy/assembly3d.json";
import gamesCopy from "@/data/copy/games.json";
import { holdShaders, releaseShaders } from "./support/held-shaders";
import { countLateShaders, watchLateShaders } from "./support/late-shaders";
import { NO_PROBLEMS, SCENE_SHOT_OPTIONS, isDrawn, watchPageProblems } from "./support/page-health";
import { GAME_SECTIONS, LIVE_SECTIONS, pageUrlOf } from "./support/routes";
import { stillScenes, waitForStillScene } from "./support/still-scene";
import { expect, test } from "./support/test";
import type { SectionNode } from "@/data/catalog/types";

const { canvasLabel, playLevelButton } = gamesCopy;
const { preparing: preparingHint, idleHint } = assembly3dCopy.hud;

const declareGameTest = (section: SectionNode) => {
  const { slug } = section;

  test(slug, async ({ page }) => {
    const problems = watchPageProblems(page);
    await stillScenes(page);
    await watchLateShaders(page);
    await page.goto(pageUrlOf(section, "permainan"));
    const playButton = page.getByRole("button", { name: playLevelButton });
    await playButton.click();
    const board = page.getByRole("application", { name: canvasLabel });
    const boardCanvas = board.locator("canvas").first();
    await expect(boardCanvas).toBeVisible();
    await waitForStillScene(page);
    const boardShot = await boardCanvas.screenshot(SCENE_SHOT_OPTIONS);
    expect(await isDrawn(boardShot)).toBe(true);
    expect(await countLateShaders(page)).toBe(0);
    expect(problems).toEqual(NO_PROBLEMS);
  });
};
/*
 * Game boards are checked for being drawn but not compared with a baseline picture: cloud shadows drift over the
 * water on their own clock, so two runs of the same code differ by up to 9% of pixels. Dioramas hold still
 * at the frame they are photographed at.
 */

test.describe("permainan isometrik", () => {
  GAME_SECTIONS.forEach(declareGameTest);
});

const declareDioramaTest = (section: SectionNode) => {
  const { slug } = section;

  test(slug, async ({ page }) => {
    const problems = watchPageProblems(page);
    await stillScenes(page);
    await watchLateShaders(page);
    await page.goto(pageUrlOf(section, "rakit"));
    const dioramaCanvas = page.locator("main canvas").first();
    await dioramaCanvas.scrollIntoViewIfNeeded();
    await expect(dioramaCanvas).toBeVisible();
    await waitForStillScene(page);
    const dioramaShot = await dioramaCanvas.screenshot();
    expect(await isDrawn(dioramaShot)).toBe(true);
    expect(dioramaShot).toMatchSnapshot(`rakit-${slug}.png`);
    expect(await countLateShaders(page)).toBe(0);
    expect(problems).toEqual(NO_PROBLEMS);
  });
};

test.describe("diorama rakit", () => {
  LIVE_SECTIONS.forEach(declareDioramaTest);
});

/** Preparing a scene's programs can take seconds the first time. */
test.describe("diorama yang masih disiapkan", () => {
  const [firstSection] = LIVE_SECTIONS;

  test("memberi tahu pembaca sampai siap dirakit", async ({ page }) => {
    const problems = watchPageProblems(page);
    await holdShaders(page);
    await page.goto(pageUrlOf(firstSection, "rakit"));
    await expect(page.locator("main canvas").first()).toBeVisible();
    await expect(page.getByText(preparingHint)).toBeVisible();
    await releaseShaders(page);
    await expect(page.getByText(idleHint)).toBeVisible();
    expect(problems).toEqual(NO_PROBLEMS);
  });
});
