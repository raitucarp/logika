import type { Page } from "@playwright/test";
import { map } from "lodash-es";
import privacyCopy from "@/data/copy/privacy.json";
import serviceSettings from "@/data/analytics-service.json";
import siteCopy from "@/data/copy/site.json";
import { SITE_ROUTES } from "@/data/routes";
import { CONSENT_STORAGE_KEY } from "@/lib/analytics/consent-store";
import { analyticsService } from "@/lib/analytics/service";
import {
  dataLayerOf,
  eventNamesOf,
  keepEventLog,
  serveAsLiveSite,
  stopServingLiveSite,
  watchTagRequests,
} from "./support/live-site";
import { expect, test } from "./support/test";

const { card, choice } = privacyCopy;
const { statusLabels } = choice;
const { hostname: LIVE_HOSTNAME, origin: LIVE_ORIGIN } = new URL(siteCopy.baseUrl);
const ANALYTICS_COOKIE = {
  name: serviceSettings.cookiePrefix,
  value: "GA1.1.1.1",
  domain: `.${LIVE_HOSTNAME.split(".").slice(1).join(".")}`,
  path: "/",
};

const consentCardOf = (page: Page) => page.getByRole("complementary", { name: card.ariaLabel });
const tagScriptOf = (page: Page) => page.locator(`script[src="${analyticsService.tagSource}"]`);
const buttonOf = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const visitLive = (page: Page, path: string) => page.goto(`${LIVE_ORIGIN}${path}`);

type SavedAnswer = readonly [storageKey: string, answer: string];

/** Runs in the page, before its own scripts, and only once per tab so a later answer is kept. */
const saveAnswerOnce = ([storageKey, answer]: SavedAnswer) => {
  if (!sessionStorage.getItem(storageKey)) localStorage.setItem(storageKey, answer);
  sessionStorage.setItem(storageKey, answer);
};
const answerBeforehand = (page: Page, answer: string) => {
  const savedAnswer: SavedAnswer = [CONSENT_STORAGE_KEY, answer];
  return page.addInitScript(saveAnswerOnce, savedAnswer);
};
const isNothingFocused = () => document.activeElement === document.body;

test.use({ serviceWorkers: "block" });

test.describe("di alamat situs", () => {
  test.beforeEach(async ({ page, baseURL }) => {
    await serveAsLiveSite(page, String(baseURL));
    await keepEventLog(page);
  });
  test.afterEach(stopServingLiveSite);

  test("tag baru dimuat setelah pengunjung mengizinkan, lalu tidak bertanya lagi", async ({ page }) => {
    const tagRequests = await watchTagRequests(page);
    await visitLive(page, SITE_ROUTES.about);
    await expect(consentCardOf(page)).toBeVisible();
    expect(tagRequests).toEqual([]);
    await buttonOf(page, card.allowLabel).click();
    await expect(consentCardOf(page)).toBeHidden();
    await expect(tagScriptOf(page)).toHaveCount(1);
    const commands = await dataLayerOf(page);
    expect(map(commands, 0).slice(0, 2)).toEqual(["consent", "js"]);
    expect(await eventNamesOf(page)).toEqual(expect.arrayContaining(["consent_granted", "about_open"]));
    await page.reload();
    await expect(tagScriptOf(page)).toHaveCount(1);
  });

  test("jawaban tidak diingat dan tag tetap tidak dimuat", async ({ page }) => {
    const tagRequests = await watchTagRequests(page);
    await visitLive(page, SITE_ROUTES.about);
    await buttonOf(page, card.declineLabel).click();
    await expect(consentCardOf(page)).toBeHidden();
    await visitLive(page, SITE_ROUTES.privacy);
    await expect(page.getByText(statusLabels.denied)).toBeVisible();
    expect(tagRequests).toEqual([]);
    expect(await eventNamesOf(page)).toEqual([]);
  });

  test("kartu tidak merebut fokus dan pergi sendiri saat pengunjung pindah halaman", async ({ page }) => {
    await watchTagRequests(page);
    await visitLive(page, SITE_ROUTES.about);
    await expect(consentCardOf(page)).toBeVisible();
    expect(await page.evaluate(isNothingFocused)).toBe(true);
    await page.locator(`header a[href="${SITE_ROUTES.catalog}"]`).first().click();
    await page.waitForURL(`**${SITE_ROUTES.catalog}`);
    await expect(consentCardOf(page)).toBeHidden();
  });

  test("izin bisa dicabut di halaman Privasi, beserta cookie-nya", async ({ page, context }) => {
    await watchTagRequests(page);
    await context.addCookies([ANALYTICS_COOKIE]);
    await answerBeforehand(page, "granted");
    await visitLive(page, SITE_ROUTES.privacy);
    await expect(page.getByText(statusLabels.granted)).toBeVisible();
    await expect(tagScriptOf(page)).toHaveCount(1);
    await buttonOf(page, choice.declineLabel).click();
    await expect(page.getByText(statusLabels.denied)).toBeVisible();
    await expect(tagScriptOf(page)).toHaveCount(0);
    expect(await context.cookies(LIVE_ORIGIN)).toEqual([]);
  });
});

test("di alamat lain tag tidak dimuat walaupun sudah diizinkan", async ({ page }) => {
  const tagRequests = await watchTagRequests(page);
  await answerBeforehand(page, "granted");
  await page.goto(SITE_ROUTES.privacy, { waitUntil: "networkidle" });
  await expect(page.getByText(statusLabels.granted)).toBeVisible();
  expect(tagRequests).toEqual([]);
});
