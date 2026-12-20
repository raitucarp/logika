"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics/track";
import { markSecret } from "@/lib/gamification/badge-context";

/** The flag the hidden "Anggota Himpunan Kosong" badge waits for (see `badges/rahasia.json`). */
const EMPTY_SET_FLAG = "himpunan-kosong";
const ERROR_CATEGORY = "halaman_tidak_ada";

const recordEmptySetVisit = () => {
  trackEvent("page_not_found", { event_category: ERROR_CATEGORY });
  markSecret(EMPTY_SET_FLAG);
};

/** Landing on a missing page quietly records the secret; the badge follows on the next progress load. */
export function EmptySetSecret() {
  useEffect(recordEmptySetVisit, []);
  return null;
}
