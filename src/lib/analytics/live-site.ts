import { split } from "lodash-es";
import siteCopy from "@/data/copy/site.json";

const { hostname: LIVE_HOSTNAME } = new URL(siteCopy.baseUrl);
const [, PARENT_DOMAIN] = split(LIVE_HOSTNAME, /\.(.*)/);

/** Where cookies of the published site may sit: its own host and the domain above it. */
export const COOKIE_DOMAINS = [LIVE_HOSTNAME, PARENT_DOMAIN];

/** Whether this is the published site: local builds and tests are never counted as visits. */
export const isLiveSite = () => window.location.hostname === LIVE_HOSTNAME;
