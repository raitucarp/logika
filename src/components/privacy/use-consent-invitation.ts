import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useConsent, useIsLiveSite } from "@/lib/analytics/hooks";

/** Someone still on the same page after this long is reading, not passing through. */
const SETTLED_AFTER_MILLISECONDS = 8_000;
const ASKED_KEY = "logika:analytics-asked";
const ASKED_VALUE = "1";
/** The card would lie over a game board, a diorama or the map, and the privacy page has its own buttons. */
const QUIET_PATHS = /\/(?:permainan|rakit|peta|privasi)\/?$/;

const wasAskedThisVisit = () => window.sessionStorage.getItem(ASKED_KEY) === ASKED_VALUE;
const rememberAsked = () => window.sessionStorage.setItem(ASKED_KEY, ASKED_VALUE);

/**
 * Whether to show the consent card now. It comes up once per visit, after the visitor has settled on a page, and
 * leaves by itself when they move on without answering.
 */
export function useConsentInvitation() {
  const pathname = usePathname();
  const isLiveSite = useIsLiveSite();
  const consent = useConsent();
  const [askedOnPath, setAskedOnPath] = useState<string | null>(null);
  const isUndecided = isLiveSite && consent === "undecided";
  const canAskHere = isUndecided && !QUIET_PATHS.test(pathname);

  const askOnceSettled = () => {
    if (!canAskHere || wasAskedThisVisit()) return;
    const ask = () => {
      rememberAsked();
      setAskedOnPath(pathname);
    };
    const timeoutId = setTimeout(ask, SETTLED_AFTER_MILLISECONDS);
    return () => clearTimeout(timeoutId);
  };
  useEffect(askOnceSettled, [canAskHere, pathname]);

  return canAskHere && askedOnPath === pathname;
}
