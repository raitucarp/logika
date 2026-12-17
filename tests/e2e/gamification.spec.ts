import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import formatsUiCopy from "@/data/copy/formats-ui.json";
import skilltreeCopy from "@/data/copy/skilltree.json";
import { headerPoints, watchPageProblems, NO_PROBLEMS } from "./support/page-health";
import { LIVE_SECTIONS, pageUrlOf } from "./support/routes";

const { pendingButtonPrefix, completedButtonPrefix } = formatsUiCopy.footnote;
const [firstSection] = LIVE_SECTIONS;
const landingPath = pageUrlOf(firstSection, "landing");
const completionKey = `${firstSection.id}:landing`;

/** Seven page loads in two browser contexts; a busy machine needs more than the default allowance. */
const FLOW_TIMEOUT_MS = 180_000;

const escapeForPattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const pendingButtonName = new RegExp(`^${escapeForPattern(pendingButtonPrefix)}`);
const completedButtonName = new RegExp(`^${escapeForPattern(completedButtonPrefix)}`);

test("menandai format selesai menambah poin, bertahan setelah muat ulang, dan ikut cadangan", async ({ page, browser }) => {
  test.setTimeout(FLOW_TIMEOUT_MS);
  const problems = watchPageProblems(page);
  await page.goto(landingPath);
  await expect(page.getByRole("button", { name: pendingButtonName })).toBeVisible();
  expect(await headerPoints(page)).toBe(0);

  await page.getByRole("button", { name: pendingButtonName }).click();
  await expect(page.getByRole("button", { name: completedButtonName })).toBeDisabled();
  await expect.poll(() => headerPoints(page)).toBeGreaterThan(0);
  const earnedPoints = await headerPoints(page);

  await page.reload();
  await expect(page.getByRole("button", { name: completedButtonName })).toBeVisible();
  await expect.poll(() => headerPoints(page)).toBe(earnedPoints);

  await page.goto("/profil/");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: skilltreeCopy.view.exportLabel }).click();
  const backupDownload = await downloadPromise;
  const backupPath = await backupDownload.path();
  const backupJson = await readFile(backupPath, "utf8");
  const backup = JSON.parse(backupJson);
  expect(backup.data.completedKeys).toEqual([completionKey]);
  expect(backup.data.totalXp).toBe(earnedPoints);
  expect(problems).toEqual(NO_PROBLEMS);

  const freshContext = await browser.newContext();
  const freshPage = await freshContext.newPage();
  await freshPage.goto("/profil/");
  await expect.poll(() => headerPoints(freshPage)).toBe(0);
  await freshPage.locator('input[type="file"]').setInputFiles(backupPath);
  await expect.poll(() => headerPoints(freshPage)).toBe(earnedPoints);
  await freshPage.goto(landingPath);
  await expect(freshPage.getByRole("button", { name: completedButtonName })).toBeVisible();
  await freshContext.close();
});
