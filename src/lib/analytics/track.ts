import { forEach } from "lodash-es";
import { readConsent } from "./consent-store";
import { isLiveSite } from "./live-site";
import { analyticsService } from "./service";

export type EventValue = string | number | boolean;
export type EventParams = Readonly<Record<string, EventValue>>;

/** One thing the visitor did: a snake_case name and a few short values. */
export interface AnalyticsEvent {
  readonly name: string;
  readonly params?: EventParams;
}

const canTrack = () => typeof window !== "undefined" && isLiveSite() && readConsent() === "granted";

/** Reports one activity, on the published site and only with the visitor's permission. Never pass on typed text. */
export const trackEvent = (name: string, params: EventParams = {}) => {
  if (canTrack()) analyticsService.sendEvent(name, params);
};

const trackOne = ({ name, params }: AnalyticsEvent) => trackEvent(name, params);
export const trackEvents = (events: readonly AnalyticsEvent[]) => forEach(events, trackOne);

/** Describes the learner on every later event (their rank, say), so reports can be split by it. */
export const describeLearner = (properties: EventParams) => {
  if (canTrack()) analyticsService.describeLearner(properties);
};
