import type { Page, Route } from "@playwright/test";
import { map } from "lodash-es";
import siteCopy from "@/data/copy/site.json";
import { analyticsService } from "@/lib/analytics/service";

const { baseUrl } = siteCopy;
const TAG_REQUESTS = `${new URL(analyticsService.tagSource).origin}/**`;
const EMPTY_SCRIPT = { contentType: "text/javascript", body: "" };

/** Collects the tag requests and answers them with an empty script, so a test never counts as a visit. */
export const watchTagRequests = async (page: Page) => {
  const tagRequests: string[] = [];
  const answerWithNothing = (route: Route) => {
    tagRequests.push(route.request().url());
    return route.fulfill(EMPTY_SCRIPT);
  };
  await page.route(TAG_REQUESTS, answerWithNothing);
  return tagRequests;
};

interface PageFixture {
  readonly page: Page;
}

/** Serves the tested build under the live address. */
export const serveAsLiveSite = (page: Page, testedUrl: string) => {
  const answerFromTestedBuild = async (route: Route) => {
    const { pathname, search } = new URL(route.request().url());
    const { href: url } = new URL(`${pathname}${search}`, testedUrl);
    const response = await route.fetch({ url });
    return route.fulfill({ response });
  };
  return page.route(`${baseUrl}/**`, answerFromTestedBuild);
};

/** Files still on their way when a test ends are dropped, so closing the page cannot fail the test. */
export const stopServingLiveSite = ({ page }: PageFixture) => page.unrouteAll({ behavior: "ignoreErrors" });

type Command = readonly [command: string, ...rest: unknown[]];
type QueuedCommand = ArrayLike<unknown>;
export interface SentEvent {
  readonly name: string;
  readonly params: Readonly<Record<string, unknown>>;
}

/** Runs in the page. A queued command is an `arguments` object, so it is read out as a list. */
const readDataLayer = () => {
  const { dataLayer } = window as unknown as { dataLayer: QueuedCommand[] };
  const listOf = (command: QueuedCommand) => Array.from(command);
  return JSON.parse(JSON.stringify(dataLayer.map(listOf)));
};

/** Every command the page has queued for the visit-statistics service. */
export const dataLayerOf = (page: Page): Promise<Command[]> => page.evaluate(readDataLayer);

const EVENT_LOG_KEY = "uji:event";

/** Runs in the page, before its own scripts: copies every queued event to the tab's session. */
const copyEventsToSession = (logKey: string) => {
  const keepIfEvent = (command: QueuedCommand) => {
    const [kind, name, params] = Array.from(command);
    if (kind !== "event") return;
    const earlierEvents = JSON.parse(sessionStorage.getItem(logKey) ?? "[]");
    sessionStorage.setItem(logKey, JSON.stringify([...earlierEvents, { name, params }]));
  };
  const dataLayer: QueuedCommand[] = [];
  dataLayer.push = (...commands) => {
    commands.forEach(keepIfEvent);
    return Array.prototype.push.apply(dataLayer, commands);
  };
  Object.assign(window, { dataLayer });
};

/** Site links load a new page, so events are also kept in the tab's session; call this before the first visit. */
export const keepEventLog = (page: Page) => page.addInitScript(copyEventsToSession, EVENT_LOG_KEY);

/** Runs in the page. */
const readEventLog = (logKey: string) => JSON.parse(sessionStorage.getItem(logKey) ?? "[]");

/** Every event of the tab so far, across its pages. */
export const eventsOf = (page: Page): Promise<SentEvent[]> => page.evaluate(readEventLog, EVENT_LOG_KEY);

export const eventNamesOf = async (page: Page) => map(await eventsOf(page), "name");
