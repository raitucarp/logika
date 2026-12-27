import type { Page } from "@playwright/test";
import { find, findIndex, flatMap, some } from "lodash-es";
import { buildGlossaryGroups, type GlossaryCardData, type GlossaryGroup } from "@/components/glossary/glossaryData";
import pagesCopy from "@/data/copy/pages.json";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { expect, test } from "./support/test";
import type { GlossaryEntry } from "@/data/glossary";

const { kinds, searchLabel, searchClear, topicUpcoming, topicOpenHint, deckClose, openAll } = pagesCopy.kamus;
const { comparisonHeading, storyHeading, relatedHeading } = pagesCopy.kamus.entry;
const GLOSSARY_PATH = "/kamus/";
const GROUPS = buildGlossaryGroups();
const readCards = ({ cards }: GlossaryGroup) => cards;
const CARDS = flatMap(GROUPS, readCards);

const isEntry = (id: string) => {
  const isThisEntry = ({ entry }: GlossaryCardData) => entry.id === id;
  return isThisEntry;
};

const groupHolding = (id: string) => {
  const holdsEntry = ({ cards }: GlossaryGroup) => some(cards, isEntry(id));
  return find(GROUPS, holdsEntry)!;
};

const topicTitleOf = (id: string) => find(CARDS, isEntry(id))!.topic.title;

/** Every card dealt out on the glossary page, in every open deck. */
const dealtCardsOn = (page: Page) => page.locator("[id^='kartu-bab-'] > li");
const deckButtonOf = (page: Page, chapterSlug: string) =>
  page.locator(`#bab-${chapterSlug}`).getByRole("button").first();

test("kamus menutup setiap bab, lalu membagikan kartunya saat dek diklik", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  const { slug, cards } = GROUPS[0];
  const deckButton = deckButtonOf(page, slug);
  await expect(deckButton).toHaveAttribute("aria-expanded", "false");
  await expect(dealtCardsOn(page)).toHaveCount(0);
  await deckButton.click();
  await expect(deckButton).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`#kartu-bab-${slug} > li`)).toHaveCount(cards.length);
  await page.locator(`#bab-${slug}`).getByRole("button", { name: deckClose }).last().click();
  await expect(dealtCardsOn(page)).toHaveCount(0);
});

test("kamus mencari lewat nama dan simbol, membuka bab yang cocok, lalu kembali utuh", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  const searchBox = page.getByLabel(searchLabel);
  await searchBox.fill("terbilang");
  const { slug } = groupHolding("terbilang");
  await expect(deckButtonOf(page, slug)).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(`#kartu-bab-${slug} a[href="/kamus/terbilang/"]`)).toBeVisible();
  await expect(page.locator(`#bab-${groupHolding("mesin-turing").slug}`)).toHaveCount(0);
  await searchBox.fill("power set");
  await expect(dealtCardsOn(page)).toHaveCount(2);
  await searchBox.fill("∉");
  await expect(page.locator("a[href='/kamus/bukan-anggota/']")).toBeVisible();
  await expect(page.locator("a[href='/kamus/anggota/']")).toHaveCount(0);
  await searchBox.fill("xyzxyz");
  await expect(dealtCardsOn(page)).toHaveCount(0);
  await page.getByLabel(searchClear).click();
  await expect(dealtCardsOn(page)).toHaveCount(0);
  await expect(page.locator("[id^='bab-']")).toHaveCount(GROUPS.length);
});

const isIstilah = ({ kind }: GlossaryEntry) => kind === "istilah";

test("kamus menyaring istilah dan membuka semua bab sekaligus", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  await page.getByRole("button", { name: kinds.istilah }).click();
  await page.getByRole("button", { name: openAll }).click();
  await expect(dealtCardsOn(page)).toHaveCount(GLOSSARY_ENTRIES.filter(isIstilah).length);
});

test("kartu kamus membuka halamannya sendiri, lengkap dengan dua bagian baru dan kartu terkait", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  await page.getByLabel(searchLabel).fill("terbilang");
  await page.locator("a[href='/kamus/terbilang/']").first().click();
  await expect(page).toHaveURL(/\/kamus\/terbilang\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: comparisonHeading })).toBeVisible();
  await expect(page.getByRole("heading", { name: storyHeading })).toBeVisible();
  const relatedSection = page.locator("section", { has: page.getByRole("heading", { name: relatedHeading }) });
  await expect(relatedSection.getByRole("link")).not.toHaveCount(0);
  const topicLink = page.getByRole("link", { name: topicTitleOf("terbilang") }).first();
  await expect(topicLink).toBeVisible();
});

test("halaman kartu mempratinjau topiknya, dan topik yang belum terbit tidak bisa dibuka", async ({ page }) => {
  await page.goto("/kamus/terbilang/");
  const publishedTopic = page.getByRole("link", { name: topicTitleOf("terbilang") }).first();
  await publishedTopic.hover();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(page.getByRole("tooltip")).toContainText(topicOpenHint);
  await page.goto("/kamus/mesin-turing/");
  const upcomingTopic = page.locator("[aria-disabled='true'][role='link']");
  await expect(upcomingTopic).not.toHaveAttribute("href");
  await upcomingTopic.focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await expect(page.getByRole("tooltip")).toContainText(topicUpcoming);
});

test("tautan lama ke entri dialihkan ke halamannya, dan tautan bab membuka deknya", async ({ page }) => {
  await page.goto(`${GLOSSARY_PATH}#terbilang`);
  await expect(page).toHaveURL(/\/kamus\/terbilang\/$/);
  const { slug } = groupHolding("himpunan-kosong");
  await page.goto(`${GLOSSARY_PATH}#bab-${slug}`);
  await expect(deckButtonOf(page, slug)).toHaveAttribute("aria-expanded", "true");
});

test("panah papan ketik berpindah ke kartu berikutnya dan sebelumnya", async ({ page }) => {
  const position = findIndex(CARDS, isEntry("terbilang"));
  await page.goto("/kamus/terbilang/");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(new RegExp(`/kamus/${CARDS[position + 1].entry.id}/$`));
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/\/kamus\/terbilang\/$/);
});
