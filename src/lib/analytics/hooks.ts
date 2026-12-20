import { useSyncExternalStore } from "react";
import { readConsent, subscribeConsent, type ConsentState } from "./consent-store";
import { isLiveSite } from "./google-tag";

const subscribeNever = () => () => {};
const isLiveSiteOnServer = () => false;
const readServerConsent = (): ConsentState => "unknown";

export const useIsLiveSite = () => useSyncExternalStore(subscribeNever, isLiveSite, isLiveSiteOnServer);

/** The visitor's answer on being counted by Google Analytics. */
export const useConsent = () => useSyncExternalStore(subscribeConsent, readConsent, readServerConsent);
