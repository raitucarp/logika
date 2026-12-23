import gamesCopy from "@/data/copy/games.json";
import navigationCopy from "@/data/copy/navigation.json";
import { GAME_SECTIONS, pageUrlOf } from "./support/routes";
import { expect, test } from "./support/test";
import type { SectionNode } from "@/data/catalog/types";

/*
 * The HUD over a game is see-through daluang in three tiers (see hud-paper in globals.css). Read back from the page,
 * so a later restyle cannot quietly turn the sheets opaque again.
 */
const { canvasLabel, playLevelButton } = gamesCopy;
const HARBOUR_SLUG = "ekstensionalitas";
const TIERS = [
  { tier: "hud-tier-1", alpha: 0.72, blur: "blur(20px)" },
  { tier: "hud-tier-2", alpha: 0.62, blur: "blur(16px)" },
  { tier: "hud-tier-3", alpha: 0.58, blur: "blur(10px)" },
] as const;
const ALPHA_OF_COLOR = /\/\s*([\d.]+)\s*\)$/;
const isHarbour = ({ slug }: SectionNode) => slug === HARBOUR_SLUG;

type Tier = (typeof TIERS)[number];

interface SheetLook {
  readonly color: string;
  readonly filter: string;
}

const lookOf = (element: Element): SheetLook => {
  const style = getComputedStyle(element);
  return { color: style.backgroundColor, filter: style.backdropFilter };
};

const alphaOf = (color: string) => Number(ALPHA_OF_COLOR.exec(color)?.[1] ?? 1);

test.describe("permukaan HUD daluang", () => {
  test("tiap tingkat tetap tembus pandang dengan blur-nya", async ({ page }) => {
    test.slow();
    const section = GAME_SECTIONS.find(isHarbour);
    expect(section).toBeDefined();
    if (!section) return;
    await page.goto(pageUrlOf(section, "permainan"));
    await page.getByRole("button", { name: playLevelButton }).click();
    await expect(page.getByRole("application", { name: canvasLabel }).locator("canvas").first()).toBeVisible();
    const checkTier = async ({ tier, alpha, blur }: Tier) => {
      const sheet = page.locator(`.${tier}`).first();
      await expect(sheet).toBeAttached();
      const { color, filter } = await sheet.evaluate(lookOf);
      expect(alphaOf(color), `${tier} ${color}`).toBeCloseTo(alpha, 2);
      expect(filter, tier).toContain(blur);
    };
    await Promise.all(TIERS.map(checkTier));
  });
});

/*
 * A HUD takes the light of its stage, not the site's theme: on a dark site, a board that has no night keeps a daylight
 * HUD, and a daluang scene, which turns to night, takes the night one.
 */
const { themeToggleAria } = navigationCopy.headerActions;
const PAPER_LIGHTNESS_SPLIT = 0.5;

interface ToneReading {
  readonly tone: string | null;
  readonly lightness: number;
}

const readTone = (frame: Element): ToneReading => {
  const sheet = frame.querySelector(".hud-tier-2");
  const color = sheet ? getComputedStyle(sheet).backgroundColor : "";
  const channels = (color.match(/[\d.]+/g) ?? []).map(Number);
  const [red = 0, green = 0, blue = 0] = channels;
  const scale = color.startsWith("color(") ? 1 : 255;
  return { tone: frame.getAttribute("data-stage-tone"), lightness: (red + green + blue) / 3 / scale };
};

const declareToneTest = (section: SectionNode) => {
  test(`nada HUD ${section.slug}`, async ({ page }) => {
    // Page checks run without a graphics card, so a scene game such as the harbour draws in software and keeps the
    // page busy for most of a minute: these tests get the longer time of a slow test.
    test.slow();
    await page.goto(pageUrlOf(section, "permainan"));
    await page.getByRole("button", { name: themeToggleAria }).first().click();
    await page.getByRole("button", { name: playLevelButton }).click();
    const frame = page.locator("[data-stage-tone]").first();
    await expect(frame).toBeAttached();
    await expect(page.locator(".hud-tier-2").first()).toBeAttached();
    const { tone, lightness } = await frame.evaluate(readTone);
    const shownTone = lightness > PAPER_LIGHTNESS_SPLIT ? "day" : "night";
    expect(shownTone, `${section.slug}: panggung ${tone}, HUD ${shownTone}`).toBe(tone);
  });
};

test.describe("nada HUD mengikuti panggung (mode gelap)", () => {
  GAME_SECTIONS.forEach(declareToneTest);
});

/*
 * Only a game's frame carries a stage tone, so the site's dark styles stand down inside it and nowhere else; the
 * header's theme toggle still switches the whole page while that frame is on it.
 */
const DARK_THEME = { key: "logika-theme-settings-v1", value: JSON.stringify({ mode: "dark" }) } as const;
const BOARD_SLUG = "himpunan-bagian";
const DARK_CLASS = /(^|\s)dark(\s|$)/;
const isBoard = ({ slug }: SectionNode) => slug === BOARD_SLUG;

type StoredTheme = typeof DARK_THEME;

const storeTheme = ({ key, value }: StoredTheme) => localStorage.setItem(key, value);
const markupOf = (element: Element) => element.innerHTML;

test("hanya bingkai game yang membawa nada panggung, dan toggle tema tetap bekerja", async ({ page }) => {
  const section = GAME_SECTIONS.find(isBoard);
  expect(section).toBeDefined();
  if (!section) return;
  await page.addInitScript(storeTheme, DARK_THEME);
  await page.goto(pageUrlOf(section, "permainan"));
  const root = page.locator("html");
  await expect(root).toHaveClass(DARK_CLASS);
  // The page's theme hook has run once the palette is on the document; only then does the toggle show the dark icon.
  await expect(root).toHaveAttribute("data-palette", /.+/);
  const toneHolders = page.locator("[data-stage-tone]");
  await expect(toneHolders).toHaveCount(1);
  await expect(toneHolders.getByRole("application", { name: canvasLabel })).toHaveCount(1);
  const toggle = page.getByRole("button", { name: themeToggleAria }).first();
  const readIcon = () => toggle.evaluate(markupOf);
  const darkIcon = await readIcon();
  await toggle.click();
  await expect(root).not.toHaveClass(DARK_CLASS);
  await expect(root).toHaveAttribute("data-mode", "light");
  await expect(toneHolders).toHaveCount(1);
  await expect.poll(readIcon).not.toBe(darkIcon);
});
