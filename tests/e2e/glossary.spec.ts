import type { Page } from "@playwright/test";
import pagesCopy from "@/data/copy/pages.json";
import { GLOSSARY_ENTRIES } from "@/data/glossary";
import { expect, test } from "./support/test";
import type { GlossaryEntry } from "@/data/glossary";

const { kinds, searchLabel, searchClear } = pagesCopy.kamus;
const GLOSSARY_PATH = "/kamus/";

const entriesOn = (page: Page) => page.getByRole("article");

test("kamus mencari lewat nama dan simbol, lalu kembali utuh", async ({ page }) => {
  await page.goto(GLOSSARY_PATH);
  await expect(entriesOn(page)).toHaveCount(GLOSSARY_ENTRIES.length);
  const searchBox = page.getByLabel(searchLabel);
  await searchBox.fill("power set");
  await expect(entriesOn(page)).toHaveCount(1);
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
