/** Google Analytics, reached through Google Tag Manager: the only file that knows how that service is spoken to. */
import { filter, forEach, isString, map, mapValues, split, startsWith, trim, truncate } from "lodash-es";
import serviceSettings from "@/data/analytics-service.json";
import { COOKIE_DOMAINS } from "./live-site";
import type { AnalyticsService } from "./service-types";
import type { EventParams, EventValue } from "./track";

const { tagManagerId, measurementId, cookiePrefix } = serviceSettings;

declare global {
  interface Window {
    /** Defined by the start snippet in the page's head. */
    gtag?: (...command: unknown[]) => void;
  }
}

/**
 * Google's start snippet. It only opens a queue on the page: nothing reaches Google until the visitor agrees and
 * the tag itself is loaded. They agree to visit statistics only, so every advertising use stays off.
 */
const START_SCRIPT = `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
gtag('js', new Date());`;

/** Google Analytics keeps 100 characters of a value at most. */
const VALUE_LIMIT = { length: 100 };
const shortened = (value: EventValue) => (isString(value) ? truncate(value, VALUE_LIMIT) : value);
const withinLimit = (params: EventParams) => mapValues(params, shortened);

const cookieNameOf = (cookie: string) => {
  const [cookieName] = split(cookie, "=");
  return trim(cookieName);
};
const isServiceCookie = (cookieName: string) => startsWith(cookieName, cookiePrefix);
const serviceCookieNames = () => filter(map(split(document.cookie, ";"), cookieNameOf), isServiceCookie);

const deleteCookie = (cookieName: string) => {
  const deleteOnDomain = (domain: string) => {
    document.cookie = `${cookieName}=; Max-Age=0; Path=/; Domain=${domain}`;
  };
  forEach(COOKIE_DOMAINS, deleteOnDomain);
};

const sendEvent = (name: string, params: EventParams) => window.gtag?.("event", name, withinLimit(params));
const describeLearner = (properties: EventParams) => window.gtag?.("set", "user_properties", properties);

/** Stops the tag on this page through Google's own off switch, and deletes the cookies it left. */
const stop = () => {
  Object.assign(window, { [`ga-disable-${measurementId}`]: true });
  forEach(serviceCookieNames(), deleteCookie);
};

export const googleAnalytics: AnalyticsService = {
  tagSource: `https://www.googletagmanager.com/gtm.js?id=${tagManagerId}`,
  startScript: START_SCRIPT,
  sendEvent,
  describeLearner,
  stop,
};
