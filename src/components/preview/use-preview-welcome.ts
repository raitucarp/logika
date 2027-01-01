"use client";

import { useState, useSyncExternalStore } from "react";
import { PREVIEW_WELCOME_KEY, parsePreviewWelcome, recordWelcome, shouldWelcome } from "@/lib/preview-welcome";

const CHANGED_EVENT = "logika:pratinjau-changed";
const NOTHING_STORED = "";

const subscribe = (notify: VoidFunction) => {
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGED_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGED_EVENT, notify);
  };
};
const readStored = (): string | null => window.localStorage.getItem(PREVIEW_WELCOME_KEY) ?? NOTHING_STORED;
/** Unknown on the server and while React takes the page over, so the static HTML never holds an open dialog. */
const readOnServer = (): string | null => null;

/** Whether the preview dialog greets the reader on this part, the "Jangan tampilkan lagi" tick, and closing it. */
export function usePreviewWelcome(partSlug: string) {
  const stored = useSyncExternalStore(subscribe, readStored, readOnServer);
  const [isNeverAgain, setIsNeverAgain] = useState(false);
  const isOpen = stored !== null && shouldWelcome(parsePreviewWelcome(stored), partSlug);
  const toggleNeverAgain = () => setIsNeverAgain(!isNeverAgain);
  const close = () => {
    const closing = { partSlug, isNeverAgain };
    const nextRecord = recordWelcome(parsePreviewWelcome(stored), closing);
    window.localStorage.setItem(PREVIEW_WELCOME_KEY, JSON.stringify(nextRecord));
    window.dispatchEvent(new Event(CHANGED_EVENT));
  };
  return { isOpen, isNeverAgain, toggleNeverAgain, close };
}
