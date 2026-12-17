import { expect, test } from "@playwright/test";
import { NO_PROBLEMS, watchPageProblems } from "./support/page-health";
import { FORMAT_PATHS, PART_PATHS, STATIC_PATHS, TOPIC_PATHS } from "./support/routes";

/**
 * Time for hydration and lazily loaded parts to report errors after the page has loaded. Waiting for the network
 * to go quiet does not work: in production, links prefetch the pages they point to for as long as they are shown.
 */
const HYDRATION_SETTLE_MS = 1_500;

const ROUTE_GROUPS = [
  ["halaman utama", STATIC_PATHS],
  ["bagian", PART_PATHS],
  ["topik", TOPIC_PATHS],
  ["format", FORMAT_PATHS],
] as const;

ROUTE_GROUPS.forEach(([groupName, routePaths]) => {
  test.describe(groupName, () => {
    routePaths.forEach((routePath) => {
      test(routePath, async ({ page }) => {
        const problems = watchPageProblems(page);
        const response = await page.goto(routePath);
        expect(response?.status()).toBe(200);
        await expect(page.locator("main")).toBeVisible();
        await expect(page).toHaveTitle(/\S/);
        await page.waitForTimeout(HYDRATION_SETTLE_MS);
        expect(problems).toEqual(NO_PROBLEMS);
      });
    });
  });
});
