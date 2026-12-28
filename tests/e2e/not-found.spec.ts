import type { Page } from "@playwright/test";
import { map } from "lodash-es";
import errorsCopy from "@/data/copy/errors.json";
import { watchPageProblems } from "./support/page-health";
import { expect, test } from "./support/test";

/*
 * The 404 page is the experimental global-not-found.tsx, rendered outside the root layout. GitHub Pages answers every
 * unknown address with out/404.html, so these checks guard what a Next.js upgrade could quietly take away from it.
 */
const { heading, metaTitle, actions } = errorsCopy.notFound;
const MISSING_PATH = "/halaman-yang-tidak-pernah-ada/";
const THEME_STORAGE_KEY = "logika-theme-settings-v1";
const DARK_THEME = { key: THEME_STORAGE_KEY, value: JSON.stringify({ mode: "dark" }) } as const;
const DARK_CLASS = /(^|\s)dark(\s|$)/;

type StoredTheme = typeof DARK_THEME;

interface ActionLink {
  readonly href: string;
  readonly label: string;
}

const storeTheme = ({ key, value }: StoredTheme) => localStorage.setItem(key, value);
const isNotTheMissingPage = (failedRequest: string) => !failedRequest.endsWith(MISSING_PATH);

const expectActionLinkOn = (page: Page) => {
  const expectActionLink = async ({ href, label }: ActionLink) => {
    const link = page.locator("main").getByRole("link", { name: label });
    await expect(link).toHaveAttribute("href", href);
  };
  return expectActionLink;
};

test("alamat yang tidak ada dijawab 404.html: bahasa Indonesia, tema awal, noindex", async ({ request }) => {
  const response = await request.get(MISSING_PATH);
  expect(response.status()).toBe(404);
  const html = await response.text();
  expect(html).toMatch(/^<!DOCTYPE html><html lang="id"/);
  const [, head = ""] = html.match(/<head>(.*?)<\/head>/s) ?? [];
  expect(head).toContain(THEME_STORAGE_KEY);
  expect(head).toMatch(/<meta name="robots" content="noindex/);
  expect(head).toContain(`<title>${metaTitle}`);
  expect(html).toMatch(/<header[\s>]/);
  expect(html).toMatch(/<footer[\s>]/);
  expect(html).toContain(heading);
});

test("halaman 404 tampil utuh dengan kepala, kaki, adegan galat, dan tema gelap tersimpan", async ({ page }) => {
  const problems = watchPageProblems(page);
  await page.addInitScript(storeTheme, DARK_THEME);
  const response = await page.goto(MISSING_PATH);
  expect(response?.status()).toBe(404);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("lang", "id");
  await expect(root).toHaveClass(DARK_CLASS);
  // The palette is set by the page's theme hook, so it shows the providers came up and the page hydrated.
  await expect(root).toHaveAttribute("data-palette", /.+/);
  await expect(page.locator("header").first()).toBeVisible();
  await expect(page.locator("footer").last()).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
  await Promise.all(map(actions, expectActionLinkOn(page)));
  expect(problems.pageErrors).toEqual([]);
  expect(problems.consoleErrors).toEqual([]);
  expect(problems.failedRequests.filter(isNotTheMissingPage)).toEqual([]);
});
