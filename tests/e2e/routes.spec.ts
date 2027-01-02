import { NO_PROBLEMS, watchPageProblems } from "./support/page-health";
import { CHAPTER_PATHS, FORMAT_PATHS, PART_PATHS, STATIC_PATHS, TOPIC_PATHS } from "./support/routes";
import { expect, test } from "./support/test";

/**
 * The app marks <html> once React has taken the page over (useHydrationMark). Waiting for the network to go quiet does
 * not work: in production, links prefetch the pages they point to for as long as they are shown.
 */
const HYDRATED_DOCUMENT = "html[data-hydrated]";
const HYDRATED_STATE = { state: "attached" } as const;
/** The longest wait for the browser to go idle after hydration, so effects started by it can report their errors. */
const IDLE_TIMEOUT_MILLISECONDS = 1_000;

/** Resolves when the main thread has nothing left to run, or after the given time on a page that never goes idle. */
function waitForIdleBrowser(timeoutMilliseconds: number) {
  const waitOneIdlePeriod = (resolve: VoidFunction) => {
    requestIdleCallback(resolve, { timeout: timeoutMilliseconds });
  };
  return new Promise<void>(waitOneIdlePeriod);
}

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
    await page.locator(HYDRATED_DOCUMENT).waitFor(HYDRATED_STATE);
    await page.evaluate(waitForIdleBrowser, IDLE_TIMEOUT_MILLISECONDS);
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
