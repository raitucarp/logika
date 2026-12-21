"use client";

import Script from "next/script";
import { useConsent, useIsLiveSite } from "@/lib/analytics/hooks";
import { analyticsService } from "@/lib/analytics/service";

const TAG_ID = "analytics-tag";
const { tagSource } = analyticsService;

/**
 * The visit-statistics tag. It loads on the published site only, and only once the visitor has agreed: until then
 * nothing is requested from the service. Its start snippet is in the page's head.
 */
export function AnalyticsTag() {
  const isLiveSite = useIsLiveSite();
  const consent = useConsent();
  const canLoadTag = isLiveSite && consent === "granted";
  if (!canLoadTag) return null;
  return <Script id={TAG_ID} src={tagSource} />;
}
