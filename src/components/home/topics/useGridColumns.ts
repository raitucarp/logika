import { useLayoutEffect, useState, type RefObject } from "react";
import { compact, split, trim } from "lodash-es";
import type { TopicLayout } from "./useTopicLayout";

const TRACK_GAP = /\s+/;
const SINGLE_COLUMN = 1;

/** The grid's resolved column tracks ("272px 272px 272px"), counted; auto-fill grids resolve the same way. */
const columnCountOf = (grid: HTMLElement) => {
  const tracks = compact(split(trim(getComputedStyle(grid).gridTemplateColumns), TRACK_GAP));
  return Math.max(tracks.length, SINGLE_COLUMN);
};

/** How many columns the grid shows now, kept current as it resizes or the reader picks another width mode. */
export function useGridColumns(gridRef: RefObject<HTMLDivElement | null>, layout: TopicLayout) {
  const [columnCount, setColumnCount] = useState(SINGLE_COLUMN);
  const watchGrid = () => {
    const { current: grid } = gridRef;
    if (!grid) return;
    const measure = () => setColumnCount(columnCountOf(grid));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  };

  useLayoutEffect(watchGrid, [gridRef, layout]);
  return columnCount;
}
