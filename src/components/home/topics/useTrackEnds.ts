import { useCallback, useEffect, useState, type RefObject } from "react";
import type { TopicLayout } from "./useTopicLayout";

/** Pixels of slack before an end counts as reached, so rounding never leaves an arrow lit. */
const EDGE_SLACK = 4;
const BOTH_ENDS_REACHED = { isAtStart: true, isAtEnd: true };

/** Whether the track is scrolled to either end, kept current on scroll, resize and new content. */
export function useTrackEnds(trackRef: RefObject<HTMLDivElement | null>, cardCount: number, layout: TopicLayout) {
  const [ends, setEnds] = useState(BOTH_ENDS_REACHED);
  const measure = useCallback(() => {
    const { current: track } = trackRef;
    if (!track) return;
    const { scrollLeft, clientWidth, scrollWidth } = track;
    setEnds({
      isAtStart: scrollLeft <= EDGE_SLACK,
      isAtEnd: scrollLeft + clientWidth >= scrollWidth - EDGE_SLACK,
    });
  }, [trackRef]);
  const watchTrackResize = () => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  };

  useEffect(watchTrackResize, [measure, cardCount, layout]);
  return { ...ends, measure };
}
