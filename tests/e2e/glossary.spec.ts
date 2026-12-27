import type { Page } from "@playwright/test";
import pagesCopy from "@/data/copy/pages.json";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { expect, test } from "./support/test";
import type { GlossaryEntry } from "@/data/glossary";

const { kinds, searchLabel, searchClear, topicUpcoming, topicOpenHint } = pagesCopy.kamus;
const GLOSSARY_PATH = "/kamus/";

const entriesOn = (page: Page) => page.getByRole("article");

test("kamus mencari lewat nama dan simbol, lalu kembali utuh", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  await expect(entriesOn(page)).toHaveCount(GLOSSARY_ENTRIES.length);
  const searchBox = page.getByLabel(searchLabel);
  await searchBox.fill("power set");
  await expect(entriesOn(page)).toHaveCount(2);
  await searchBox.fill("∉");
  await expect(page.locator("#bukan-anggota")).toBeVisible();
  await expect(page.locator("#anggota")).toHaveCount(0);
  await searchBox.fill("xyzxyz");
  await expect(entriesOn(page)).toHaveCount(0);
  await page.getByLabel(searchClear).click();
  await expect(entriesOn(page)).toHaveCount(GLOSSARY_ENTRIES.length);
});

const isIstilah = ({ kind }: GlossaryEntry) => kind === "istilah";

test("kamus menyaring simbol dan istilah, dan tautannya membuka topik", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  await page.getByRole("button", { name: kinds.istilah }).click();
  const termCount = GLOSSARY_ENTRIES.filter(isIstilah).length;
  await expect(entriesOn(page)).toHaveCount(termCount);
  await page.locator("#terbilang").getByRole("link").click();
  await expect(page).toHaveURL(/\/himpunan-terbilang\/$/);
});

test("kamus mempratinjau topiknya, dan topik yang belum terbit tidak bisa dibuka", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  const publishedCard = page.locator("#terbilang");
  await publishedCard.getByRole("link").hover();
  await expect(publishedCard.getByRole("tooltip")).toBeVisible();
  await expect(publishedCard.getByRole("tooltip")).toContainText(topicOpenHint);
  const upcomingCard = page.locator("#mesin-turing");
  const upcomingTopic = upcomingCard.getByRole("link");
  await expect(upcomingTopic).toHaveAttribute("aria-disabled", "true");
  await expect(upcomingTopic).not.toHaveAttribute("href");
  await upcomingTopic.focus();
  await expect(upcomingCard.getByRole("tooltip")).toBeVisible();
  await expect(upcomingCard.getByRole("tooltip")).toContainText(topicUpcoming);
});
