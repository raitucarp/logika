import { forEach, isString, mapValues, truncate } from "lodash-es";
import { readConsent } from "./consent-store";
import { isLiveSite } from "./google-tag";

type EventValue = string | number | boolean;
export type EventParams = Readonly<Record<string, EventValue>>;

/** One thing the visitor did, named the way Google Analytics names events. */
export interface AnalyticsEvent {
  readonly name: string;
  readonly params?: EventParams;
}

declare global {
  interface Window {
    /** Defined by the start snippet in the page's head. */
    gtag?: (...command: unknown[]) => void;
  }
}

/** Google Analytics keeps 100 characters of a value at most. */
const VALUE_LIMIT = { length: 100 };
const shortened = (value: EventValue) => (isString(value) ? truncate(value, VALUE_LIMIT) : value);
const withinLimit = (params: EventParams) => mapValues(params, shortened);

const canTrack = () => typeof window !== "undefined" && isLiveSite() && readConsent() === "granted";

/** Reports one activity, on the published site and only with the visitor's permission. Never pass on typed text. */
export const trackEvent = (name: string, params: EventParams = {}) => {
  if (canTrack()) window.gtag?.("event", name, withinLimit(params));
};

const trackOne = ({ name, params }: AnalyticsEvent) => trackEvent(name, params);
export const trackEvents = (events: readonly AnalyticsEvent[]) => forEach(events, trackOne);

/** Describes the learner on every later event (their rank, say), so reports can be split by it. */
export const describeLearner = (properties: EventParams) => {
  if (canTrack()) window.gtag?.("set", "user_properties", properties);
};
