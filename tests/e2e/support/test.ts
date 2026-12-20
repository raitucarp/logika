import { test as playwrightTest, type Request } from "@playwright/test";
import siteCopy from "@/data/copy/site.json";
import { sitePathOf } from "./fingerprint";
import { canRemember, hasPassedUnchanged, rememberPass } from "./passed-tests";

export { expect } from "@playwright/test";

const ALREADY_PASSED = "Sudah lolos, dan tidak ada berkasnya yang berubah";

interface LoadedFiles {
  readonly paths: Set<string>;
  /** Requests made outside a page are not seen, so a test that makes them is never remembered. */
  isComplete: boolean;
}

interface PassFixtures {
  readonly loadedFiles: LoadedFiles;
  readonly skipWhenPassed: void;
}

/** Playwright's test, skipped while it has already passed on the same files. */
export const test = playwrightTest.extend<PassFixtures>({
  loadedFiles: async ({}, provide) => {
    await provide({ paths: new Set(), isComplete: true });
  },

  skipWhenPassed: [
    async ({ loadedFiles }, provide, testInfo) => {
      const isRemembering = canRemember(testInfo);
      testInfo.skip(isRemembering && hasPassedUnchanged(testInfo), ALREADY_PASSED);
      await provide();
      const { paths, isComplete } = loadedFiles;
      const hasPassed = testInfo.status === "passed" && testInfo.errors.length === 0;
      if (isRemembering && hasPassed && isComplete && paths.size > 0) rememberPass(testInfo, paths);
    },
    { auto: true },
  ],

  context: async ({ context, baseURL, loadedFiles }, provide) => {
    const siteOrigins = [new URL(String(baseURL)).origin, new URL(siteCopy.baseUrl).origin];
    const noteSiteFile = (request: Request) => {
      const url = request.url();
      if (siteOrigins.includes(new URL(url).origin)) loadedFiles.paths.add(sitePathOf(url));
    };
    context.on("request", noteSiteFile);
    await provide(context);
  },

  request: async ({ request, loadedFiles }, provide) => {
    loadedFiles.isComplete = false;
    await provide(request);
  },
});
