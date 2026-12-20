import { NO_PROBLEMS, watchPageProblems } from "./support/page-health";
import { CHAPTER_PATHS, FORMAT_PATHS, PART_PATHS, STATIC_PATHS, TOPIC_PATHS } from "./support/routes";
import { expect, test } from "./support/test";

/**
 * Time for hydration and lazily loaded parts to report errors after the page has loaded. Waiting for the network
 * to go quiet does not work: in production, links prefetch the pages they point to for as long as they are shown.
 */
const HYDRATION_SETTLE_MILLISECONDS = 1_500;

const ROUTE_GROUPS = [
  ["halaman utama", STATIC_PATHS],
  ["bagian", PART_PATHS],
  ["bab", CHAPTER_PATHS],
  ["topik", TOPIC_PATHS],
  ["format", FORMAT_PATHS],
] as const;

const testRoutePath = (routePath: string) => {
  test(routePath, async ({ page }) => {
    const problems = watchPageProblems(page);
    const response = await page.goto(routePath);
    expect(response?.status()).toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page).toHaveTitle(/\S/);
    await page.waitForTimeout(HYDRATION_SETTLE_MILLISECONDS);
    expect(problems).toEqual(NO_PROBLEMS);
  });
};
const describeRouteGroup = ([groupName, routePaths]:
  | readonly ["halaman utama", string[]]
  | readonly ["bagian", string[]]
  | readonly ["bab", string[]]
  | readonly ["topik", string[]]
  | readonly ["format", string[]]) => {
  test.describe(groupName, () => {
    routePaths.forEach(testRoutePath);
  });
};

ROUTE_GROUPS.forEach(describeRouteGroup);
