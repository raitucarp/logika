import { useEffect } from "react";
import { trim } from "lodash-es";
import { trackActivity } from "./activity";

/** A search counts once the reader stops typing for this long. */
const TYPING_PAUSE_MILLISECONDS = 1_500;

/** Reports that a search was made and how much it found. The searched words themselves are never sent. */
export function useSearchReport(query: string, resultCount: number) {
  const queryLength = trim(query).length;
  const reportAfterPause = () => {
    if (queryLength === 0) return;
    const reportSearch = () =>
      trackActivity("search", {
        result_count: resultCount,
        query_length: queryLength,
      });
    const timeoutId = setTimeout(reportSearch, TYPING_PAUSE_MILLISECONDS);
    return () => clearTimeout(timeoutId);
  };
  useEffect(reportAfterPause, [queryLength, resultCount]);
}
