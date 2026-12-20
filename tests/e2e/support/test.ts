import {
  test as playwrightTest,
  type APIRequestContext,
  type BrowserContext,
  type Request,
  type TestInfo,
} from "@playwright/test";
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

/** Hands a fixture's value to the test, and returns once the test has run. */
type Provide<Value> = (value: Value) => Promise<void>;

interface ContextFixtures extends Pick<PassFixtures, "loadedFiles"> {
  readonly context: BrowserContext;
  readonly baseURL: string | undefined;
}

interface RequestFixtures extends Pick<PassFixtures, "loadedFiles"> {
  readonly request: APIRequestContext;
}

/** Playwright reads the fixtures a function needs from its first parameter, so that is written out even when empty. */
const provideLoadedFiles = async ({}, provide: Provide<LoadedFiles>) => {
  await provide({ paths: new Set(), isComplete: true });
};

const skipWhenPassed = async (
  { loadedFiles }: Pick<PassFixtures, "loadedFiles">,
  provide: Provide<void>,
  currentTest: TestInfo
) => {
  const isRemembering = canRemember(currentTest);
  currentTest.skip(isRemembering && hasPassedUnchanged(currentTest), ALREADY_PASSED);
  await provide();
  const { paths, isComplete } = loadedFiles;
  const hasPassed = currentTest.status === "passed" && currentTest.errors.length === 0;
  if (isRemembering && hasPassed && isComplete && paths.size > 0) rememberPass(currentTest, paths);
};

const provideWatchedContext = async (
  { context, baseURL, loadedFiles }: ContextFixtures,
  provide: Provide<BrowserContext>
) => {
  const siteOrigins = [new URL(String(baseURL)).origin, new URL(siteCopy.baseUrl).origin];
  const noteSiteFile = (request: Request) => {
    const url = request.url();
    if (siteOrigins.includes(new URL(url).origin)) loadedFiles.paths.add(sitePathOf(url));
  };
  context.on("request", noteSiteFile);
  await provide(context);
};

const provideUnwatchedRequests = async (
  { request, loadedFiles }: RequestFixtures,
  provide: Provide<APIRequestContext>
) => {
  loadedFiles.isComplete = false;
  await provide(request);
};

/** Playwright's test, skipped while it has already passed on the same files. */
export const test = playwrightTest.extend<PassFixtures>({
  loadedFiles: provideLoadedFiles,
  skipWhenPassed: [skipWhenPassed, { auto: true }],
  context: provideWatchedContext,
  request: provideUnwatchedRequests,
});
