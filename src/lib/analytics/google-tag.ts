import { filter, forEach, map, split, startsWith, trim } from "lodash-es";
import siteCopy from "@/data/copy/site.json";

const { baseUrl, googleTagManagerId, googleAnalyticsId } = siteCopy;
const { hostname: LIVE_HOSTNAME } = new URL(baseUrl);
const [, PARENT_DOMAIN] = LIVE_HOSTNAME.split(/\.(.*)/);

export const TAG_SOURCE = `https://www.googletagmanager.com/gtm.js?id=${googleTagManagerId}`;

const ANALYTICS_COOKIE_PREFIX = "_ga";
const COOKIE_DOMAINS = [LIVE_HOSTNAME, PARENT_DOMAIN];

/** Whether this is the published site: local builds and tests are never counted as visits. */
export const isLiveSite = () => window.location.hostname === LIVE_HOSTNAME;

const cookieNameOf = (cookie: string) => {
  const [cookieName] = split(cookie, "=");
  return trim(cookieName);
};
const isAnalyticsCookie = (cookieName: string) => startsWith(cookieName, ANALYTICS_COOKIE_PREFIX);
const analyticsCookieNames = () => filter(map(split(document.cookie, ";"), cookieNameOf), isAnalyticsCookie);

const deleteCookie = (cookieName: string) => {
  const deleteOnDomain = (domain: string) => {
    document.cookie = `${cookieName}=; Max-Age=0; Path=/; Domain=${domain}`;
  };
  forEach(COOKIE_DOMAINS, deleteOnDomain);
};

/** Stops Google Analytics on this page through its own off switch, and deletes the cookies it left. */
export const stopAnalytics = () => {
  Object.assign(window, { [`ga-disable-${googleAnalyticsId}`]: true });
  forEach(analyticsCookieNames(), deleteCookie);
};
