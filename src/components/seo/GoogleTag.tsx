"use client";

import Script from "next/script";
import { TAG_SOURCE } from "@/lib/analytics/google-tag";
import { useConsent, useIsLiveSite } from "@/lib/analytics/hooks";

const TAG_ID = "google-tag";

/**
 * Google Tag Manager, whose container holds the Google Analytics tag. It loads on the published site only, and only
 * once the visitor has agreed: until then nothing is requested from Google. The start snippet is in the page's head.
 */
export function GoogleTag() {
  const isLiveSite = useIsLiveSite();
  const consent = useConsent();
  const canLoadTag = isLiveSite && consent === "granted";
  if (!canLoadTag) return null;
  return <Script id={TAG_ID} src={TAG_SOURCE} />;
}
