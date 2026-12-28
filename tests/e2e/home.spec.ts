import type { Page } from "@playwright/test";
import { filter, replace } from "lodash-es";
import { buildTopicCards, buildTopicScopes, type TopicCardData } from "@/components/home/topics/topicData";
import pagesCopy from "@/data/copy/pages.json";
import { expect, test } from "./support/test";

const { topicPartPrefix } = pagesCopy.home;
const { menuLabel, allChapters, rowMore, rowLess } = pagesCopy.home.topics;
const PHONE = { width: 375, height: 812 };
const LAPTOP = { width: 1440, height: 900 };
const PHONE_PREVIEW_COUNT = 3;
const FIRST_CHAPTER = buildTopicScopes()[1];
const isFirstChapterCard = ({ scope }: TopicCardData) => scope === FIRST_CHAPTER.key;
const FIRST_CHAPTER_CARD_COUNT = filter(buildTopicCards(topicPartPrefix), isFirstChapterCard).length;

/** Opens the home page's topic shelf on every published chapter at once. */
const openEveryChapter = async (page: Page) => {
  await page.goto("/");
  await page.getByRole("button", { name: menuLabel }).click();
  await page.getByRole("menu").getByText(allChapters, { exact: true }).first().click();
};

const chapterRowOf = (page: Page) => page.getByRole("region", { name: FIRST_CHAPTER.label });

/** Elements inside the chapter rows that can be scrolled sideways right now; runs in the page, so self-contained. */
function sidewaysScrollerCountIn(rows: Element[]) {
  const isSidewaysScroller = (element: Element) => {
    const { overflowX } = getComputedStyle(element);
    const canScroll = overflowX === "auto" || overflowX === "scroll";
    return canScroll && element.scrollWidth > element.clientWidth + 2;
  };
  const elementsOf = (row: Element) => [row, ...row.querySelectorAll("*")];
  return rows.flatMap(elementsOf).filter(isSidewaysScroller).length;
}

/** How many column tracks the grid resolves to now; runs in the page. */
const gridColumnCountOf = (grid: Element) => getComputedStyle(grid).gridTemplateColumns.split(" ").length;

const countSidewaysScrollers = (page: Page) =>
  page.locator("main section[aria-label]").evaluateAll(sidewaysScrollerCountIn);

test("beranda: setiap bab bertumpuk tanpa geser ke samping di ponsel, sisanya dibuka di tempat", async ({ page }) => {
  await page.setViewportSize(PHONE);
  await openEveryChapter(page);
  const row = chapterRowOf(page);
  const cards = row.getByRole("link");
  await expect(cards).toHaveCount(PHONE_PREVIEW_COUNT);
  expect(await countSidewaysScrollers(page)).toBe(0);

  const restLabel = replace(rowMore, "{n}", String(FIRST_CHAPTER_CARD_COUNT - PHONE_PREVIEW_COUNT));
  const moreButton = row.getByRole("button", { name: restLabel });
  await expect(moreButton).toHaveAttribute("aria-expanded", "false");
  await moreButton.click();
  await expect(cards).toHaveCount(FIRST_CHAPTER_CARD_COUNT);

  await row.getByRole("button", { name: rowLess }).click();
  await expect(cards).toHaveCount(PHONE_PREVIEW_COUNT);
});

test("beranda: di laptop setiap bab menampilkan satu baris kisi penuh", async ({ page }) => {
  await page.setViewportSize(LAPTOP);
  await openEveryChapter(page);
  const row = chapterRowOf(page);
  const columnCount = await row.locator("[id]").first().evaluate(gridColumnCountOf);
  await expect(row.getByRole("link")).toHaveCount(Math.min(columnCount, FIRST_CHAPTER_CARD_COUNT));
  expect(await countSidewaysScrollers(page)).toBe(0);
});
