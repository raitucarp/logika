/** Chooses which map names fit at the current zoom: higher priority first, nothing overlapping. */
import { sortBy } from "lodash-es";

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
const overlaps = (a: Box, b: Box) => a.x0 < b.x1 + PAD && b.x0 < a.x1 + PAD && a.y0 < b.y1 + PAD && b.y0 < a.y1 + PAD;

/** Greedy placement around fixed obstacles (the medallions); returns the ids that are shown. */
export const placeLabels = (candidates: Candidate[], obstacles: Box[]): Set<string> =>
  new Set(
    sortBy(candidates, "priority")
      .reduce<Box[]>((placed, c) => (placed.some((p) => overlaps(p, c)) ? placed : [...placed, c]), obstacles)
      .slice(obstacles.length)
      .map((b) => b.id)
  );

/** Rough width of a label in pixels: average glyph width times length, plus the pill's padding. */
export const labelWidth = (text: string, glyph: number, padding: number) => text.length * glyph + padding;
