import { useEffect, useState } from "react";
import type { PageHint } from "./nearest-pages";

/** Written by `src/app/petunjuk-halaman.json/route.ts` when the site is built. */
const PAGE_HINTS_PATH = "/petunjuk-halaman.json";
const NO_HINTS: readonly PageHint[] = [];

const readHints = (response: Response): Promise<PageHint[]> => response.json();

/** The topics to suggest from, fetched once there is a missing address to match; none until then, or if it fails. */
export function usePageHints(isWanted: boolean): readonly PageHint[] {
  const [hints, setHints] = useState(NO_HINTS);
  const fetchHints = () => {
    if (!isWanted) return;
    const keepHints = (fetchedHints: PageHint[]) => setHints(fetchedHints);
    const keepNone = () => setHints(NO_HINTS);
    fetch(PAGE_HINTS_PATH).then(readHints).then(keepHints).catch(keepNone);
  };
  useEffect(fetchHints, [isWanted]);
  return hints;
}
