import type { Page } from "@playwright/test";
import { filter, map } from "lodash-es";
import formatsUi from "@/data/copy/formats-ui.json";
import gamesCopy from "@/data/copy/games.json";
import type { FormatSlug } from "@/data/catalog";
import siteCopy from "@/data/copy/site.json";
import { CONSENT_STORAGE_KEY } from "@/lib/analytics/consent-store";
import {
  eventNamesOf,
  eventsOf,
  keepEventLog,
  serveAsLiveSite,
  stopServingLiveSite,
  watchTagRequests,
} from "./support/live-site";
import { LIVE_SECTIONS, pageUrlOf } from "./support/routes";
import { expect, test } from "./support/test";

const { origin: LIVE_ORIGIN } = new URL(siteCopy.baseUrl);
const [firstSection] = LIVE_SECTIONS;
const { playLabel, pauseLabel } = formatsUi.song;
const { pendingButtonPrefix } = formatsUi.footnote;

const openLesson = (page: Page, formatSlug: FormatSlug) =>
  page.goto(`${LIVE_ORIGIN}${pageUrlOf(firstSection, formatSlug)}`, { waitUntil: "networkidle" });
const buttonStarting = (page: Page, label: string) => page.getByRole("button", { name: label });
const expectEvents = (page: Page, names: readonly string[]) => {
  const readEventNames = () => eventNamesOf(page);
  return expect.poll(readEventNames).toEqual(expect.arrayContaining([...names]));
};

type PageEnd = "top" | "bottom";

/** Runs in the page: moves in steps, as a reader would, and lets each step's scroll event be handled. */
const scrollInSteps = async (end: PageEnd) => {
  const shares = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const { scrollHeight } = document.documentElement;
  const waitForScrollEvent = () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    setTimeout(resolve, 50);
    return promise;
  };
  const path = end === "bottom" ? shares : shares.toReversed();
  const scrollAfter = async (previousStep: Promise<void>, share: number) => {
    await previousStep;
    window.scrollTo({ top: scrollHeight * share, behavior: "instant" });
    await waitForScrollEvent();
  };
  await path.reduce(scrollAfter, Promise.resolve());
};
const scrollTo = (page: Page, end: PageEnd) => page.evaluate(scrollInSteps, end);

/** Runs in the page, before its own scripts. */
const grantConsent = (storageKey: string) => localStorage.setItem(storageKey, "granted");

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page, baseURL }) => {
  await serveAsLiveSite(page, String(baseURL));
  await watchTagRequests(page);
  await keepEventLog(page);
  await page.addInitScript(grantConsent, CONSENT_STORAGE_KEY);
});
test.afterEach(stopServingLiveSite);

test("membaca cerpen sampai akhir melaporkan setiap seperempat bacaan, sekali saja", async ({ page }) => {
  await openLesson(page, "cerpen");
  await expectEvents(page, ["story_open"]);
  await scrollTo(page, "bottom");
  await expectEvents(page, ["story_scroll", "story_read_to_end"]);
  await scrollTo(page, "top");
  await scrollTo(page, "bottom");
  const scrolls = filter(await eventsOf(page), { name: "story_scroll" });
  expect(map(scrolls, "params.scroll_percent")).toEqual([25, 50, 75, 100]);
  expect(scrolls[0].params).toMatchObject({
    event_category: "belajar_cerpen",
    topic: firstSection.slug,
    format: "cerpen",
  });
});

test("lagu punya event putar dan jeda sendiri", async ({ page }) => {
  await openLesson(page, "lagu");
  await buttonStarting(page, playLabel).click();
  await buttonStarting(page, pauseLabel).click();
  await expectEvents(page, ["song_open", "song_play", "song_pause", "song_click"]);
});

test("permainan melaporkan tingkat yang dimulai dan klik di papan 3D", async ({ page }) => {
  // Page checks run without a graphics card, so the harbour board draws in software and keeps the page busy for
  // most of a minute: it gets the longer time of a slow test.
  test.slow();
  await openLesson(page, "permainan");
  await buttonStarting(page, gamesCopy.playLevelButton).click();
  const board = page.getByRole("application", { name: gamesCopy.canvasLabel });
  await expect(board.locator("canvas").first()).toBeVisible();
  await board.click();
  await expectEvents(page, ["game_open", "game_level_start", "game_3d_click"]);
});

test("menuntaskan bagian melaporkan poin dan lencana, lalu waktu belajar saat pindah halaman", async ({ page }) => {
  await openLesson(page, "puisi");
  await buttonStarting(page, pendingButtonPrefix).click();
  await expectEvents(page, ["poem_complete", "lesson_points_earned", "badge_unlocked", "streak_extended"]);
  const [pointsEarned] = filter(await eventsOf(page), { name: "lesson_points_earned" });
  expect(Number(pointsEarned.params.points)).toBeGreaterThan(0);
  await page.locator('header a[href="/jelajah/"]').first().click();
  await page.waitForURL("**/jelajah/");
  await expectEvents(page, ["menu_click", "poem_time_spent", "catalog_open"]);
});
