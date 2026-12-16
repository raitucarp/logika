"use client";

import { useEffect } from "react";
import { markSecret } from "@/lib/gamification/badge-context";

/** The flag the hidden "Anggota Himpunan Kosong" badge waits for (see `badges/rahasia.json`). */
const EMPTY_SET_FLAG = "himpunan-kosong";

/** Landing on a missing page quietly records the secret; the badge follows on the next progress load. */
export function EmptySetSecret() {
  useEffect(() => markSecret(EMPTY_SET_FLAG), []);
  return null;
}
