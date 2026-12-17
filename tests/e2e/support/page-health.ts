import type { Page } from "@playwright/test";
import sharp from "sharp";

/** Badge pictures not drawn yet fall back to their category's picture by design, so their 404s are expected. */
const EXPECTED_MISSING = /\/images\/badges\/[^/]+\.webp$/;
/** The browser reports every failed request as a console error too; failed requests are checked by URL instead. */
const RESOURCE_FAILURE = /Failed to load resource/;

export interface PageProblems {
  readonly consoleErrors: string[];
  readonly pageErrors: string[];
  readonly failedRequests: string[];
}

/** Collects console errors, uncaught exceptions and failed requests for the rest of the test. */
export function watchPageProblems(page: Page): PageProblems {
  const problems: PageProblems = { consoleErrors: [], pageErrors: [], failedRequests: [] };
  page.on("console", (message) => {
    const text = message.text();
    const isError = message.type() === "error";
    if (isError && !RESOURCE_FAILURE.test(text)) problems.consoleErrors.push(text);
  });
  page.on("pageerror", (error) => problems.pageErrors.push(error.message));
  page.on("response", (response) => {
    const url = response.url();
    const isFailure = response.status() >= 400;
    if (isFailure && !EXPECTED_MISSING.test(url)) problems.failedRequests.push(`${response.status()} ${url}`);
  });
  return problems;
}

export const NO_PROBLEMS: PageProblems = { consoleErrors: [], pageErrors: [], failedRequests: [] };

/**
 * The sticky site header (and, against a dev server, the Next.js badge) float over the top and corner of a game
 * board, and the narrator's toast comes and goes on a timer; all are hidden while the board is photographed so the
 * picture shows the board alone. Dioramas sit clear of them.
 */
export const SCENE_SHOT_OPTIONS = {
  style: 'header, nextjs-portal, [role="status"] { visibility: hidden !important; }',
};

/** A screenshot counts as drawn when its pixels vary: a blank or single-colour canvas has no spread. */
export async function isDrawn(screenshot: Buffer): Promise<boolean> {
  const { channels } = await sharp(screenshot).stats();
  const spreads = channels.slice(0, 3).map(({ stdev }) => stdev);
  return Math.max(...spreads) > 8;
}

/** Points shown in the header, read the Indonesian way (12.345). */
export async function headerPoints(page: Page): Promise<number> {
  const profileLink = page.locator('header a[href="/profil/"]').first();
  const linkText = await profileLink.innerText();
  const pointDigits = linkText.match(/([\d.]+)\s*Poin/)?.[1] ?? "0";
  return Number(pointDigits.replace(/\./g, ""));
}
