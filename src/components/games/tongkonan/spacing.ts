import { map, max, range, sortBy } from "lodash-es";
import { parseFraction, valueOf } from "./fraction";
import type { RulerWindow } from "./rounds";

/**
 * How long the ruler must be so that, in every window the level shows,
 * neighbouring marks keep click targets at least `HIT` wide and labels on
 * the same row (every other mark) never touch.
 */

export const HIT = 0.75;
const GAP = 0.18;

const readValue = (id: string) => valueOf(parseFraction(id));

type WidthFunction = (id: string) => number;

export function windowNeed(win: RulerWindow, width: WidthFunction, textScale: number) {
  const span = win.high - win.low;
  const sorted = sortBy(win.marks, readValue);
  const versus = map(sorted, readValue);
  const measureGapNeed = (index: number) => (HIT * span) / Math.max(1e-12, versus[index + 1] - versus[index]);
  const near = map(range(sorted.length - 1), measureGapNeed);
  const createRow = (index: number) =>
    ((((width(sorted[index]) + width(sorted[index + 2])) * textScale) / 2 + GAP) * span) /
    Math.max(1e-12, versus[index + 2] - versus[index]);
  const rows = map(range(sorted.length - 2), createRow);
  return max([...near, ...rows, 0]) ?? 0;
}

export const rulerNeed = (windows: RulerWindow[], width: WidthFunction, textScale: number) => {
  const measureWindowNeed = (rulerWindow: RulerWindow) => windowNeed(rulerWindow, width, textScale);
  return max(map(windows, measureWindowNeed)) ?? 0;
};
