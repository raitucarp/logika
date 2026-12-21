import { useSyncExternalStore } from "react";
import { readConsent, subscribeConsent, type ConsentState } from "./consent-store";
import { isLiveSite } from "./live-site";

const subscribeNever = () => () => {};
const isLiveSiteOnServer = () => false;
const readServerConsent = (): ConsentState => "unknown";

export const useIsLiveSite = () => useSyncExternalStore(subscribeNever, isLiveSite, isLiveSiteOnServer);

/** The visitor's answer on being counted by the visit-statistics service. */
export const useConsent = () => useSyncExternalStore(subscribeConsent, readConsent, readServerConsent);
