/** Chooses which map names fit at the current zoom: higher priority first, nothing overlapping. */
import { sortBy, some, reduce, slice, map } from "lodash-es";

export interface Box {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
export interface Candidate extends Box {
  priority: number;
}

const PAD = 3;
const overlaps = (first: Box, second: Box) =>
  first.x0 < second.x1 + PAD && second.x0 < first.x1 + PAD && first.y0 < second.y1 + PAD && second.y0 < first.y1 + PAD;

/** Keeps a candidate only when it clears everything already placed. */
const placeIfClear = (placed: Box[], candidate: Box) => {
  const isOverlappingCandidate = (placedBox: Box) => overlaps(placedBox, candidate);
  return some(placed, isOverlappingCandidate) ? placed : [...placed, candidate];
};

const readId = ({ id }: Box) => id;

/** Greedy placement around fixed obstacles (the medallions); returns the ids that are shown. */
export const placeLabels = (candidates: Candidate[], obstacles: Box[]): Set<string> => {
  const placedBoxes = reduce(sortBy(candidates, "priority"), placeIfClear, obstacles);
  const placedLabels = slice(placedBoxes, obstacles.length);
  return new Set(map(placedLabels, readId));
};

/** Rough width of a label in pixels: average glyph width times length, plus the pill's padding. */
export const labelWidth = (text: string, glyph: number, padding: number) => text.length * glyph + padding;
