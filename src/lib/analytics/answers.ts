/** What the two consent buttons do, on the card and on the privacy page. */
import { saveConsent } from "./consent-store";
import { analyticsService } from "./service";
import { trackEvent } from "./track";

const CONSENT_CATEGORY = "izin";

export const allowAnalytics = () => {
  saveConsent("granted");
  trackEvent("consent_granted", { event_category: CONSENT_CATEGORY });
};

export const declineAnalytics = () => saveConsent("denied");

/** A tag that is already running cannot be unloaded, so withdrawing permission starts the page afresh without it. */
export const withdrawAnalytics = () => {
  analyticsService.stop();
  saveConsent("denied");
  window.location.reload();
};
