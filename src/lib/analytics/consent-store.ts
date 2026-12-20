/** The visitor's answer on visit statistics, kept in this browser. Progress and rewards follow it. */
import { includes } from "lodash-es";

const ANSWERS = ["granted", "denied"] as const;
export type ConsentAnswer = (typeof ANSWERS)[number];
/** "unknown" stands for the server and the first paint, before the saved answer has been read. */
export type ConsentState = ConsentAnswer | "undecided" | "unknown";

export const CONSENT_STORAGE_KEY = "logika:analytics-consent";
const CHANGED_EVENT = "logika:analytics-consent-changed";
const isAnswer = (value: string | null): value is ConsentAnswer => includes(ANSWERS, value);

type NotifyOfChange = () => void;

export const subscribeConsent = (notify: NotifyOfChange) => {
  const handleStorageChange = ({ key }: StorageEvent) => {
    const mayBeConsent = key === null || key === CONSENT_STORAGE_KEY;
    if (mayBeConsent) notify();
  };
  window.addEventListener("storage", handleStorageChange);
  window.addEventListener(CHANGED_EVENT, notify);
  return () => {
    window.removeEventListener("storage", handleStorageChange);
    window.removeEventListener(CHANGED_EVENT, notify);
  };
};

/** A blocked store cannot remember an answer, so it counts as a no: the visitor is never asked on every page. */
export const readConsent = (): ConsentState => {
  try {
    const savedAnswer = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    return isAnswer(savedAnswer) ? savedAnswer : "undecided";
  } catch {
    return "denied";
  }
};

/** Saves the answer on this device and tells every listener on the page. */
export const saveConsent = (answer: ConsentAnswer) => {
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, answer);
  } catch {
    // A blocked store already reads as a no.
  }
  window.dispatchEvent(new Event(CHANGED_EVENT));
};

/** Progress, points and badges are kept unless the visitor has said no; outside a browser there is no one to ask. */
export const isProgressAllowed = () => typeof window === "undefined" || readConsent() !== "denied";
