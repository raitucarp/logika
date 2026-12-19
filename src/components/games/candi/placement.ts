import { find, flatMap, map, range, reduce, sortBy } from "lodash-es";
import { clampShift } from "./framing";
import type { Box } from "./view-fit";

/**
 * Portrait label placement in screen units (x right, y up). Labels are
 * placed by rank; each keeps its spot above its object when that is free,
 * otherwise it tries small hops up, down and sideways, staying inside the
 * visible band and off the `blocked` boxes (the buttons). Pure, so a node
 * check can replay it.
 */

export interface Tag {
  readonly sx: number;
  readonly sy: number;
  readonly w: number;
  readonly h: number;
  /** Lower ranks are placed first and keep their spot. */
  readonly rank: number;
}

export interface Shift {
  readonly dx: number;
  readonly dy: number;
}

const GAP = 0.04;
const HOP_Y = map(range(-10, 11), (index) => index / 10);
const HOP_X = map(range(-4, 5), (index) => index * 0.3);
/** Candidate hops, nearest first. */
const HOPS: Shift[] = sortBy(
  flatMap(HOP_X, (dx) => map(HOP_Y, (dy) => ({ dx, dy }))),
  ({ dx, dy }) => Math.abs(dx) * 0.8 + Math.abs(dy)
);

interface Rect {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

const rectOf = ({ sx, w, sy, h }: Tag, { dx, dy }: Shift): Rect => ({
  x0: sx + dx - w / 2,
  x1: sx + dx + w / 2,
  y0: sy + dy - h / 2,
  y1: sy + dy + h / 2,
});

const hits = ({ x0, x1, y0, y1 }: Rect, otherRect: Rect) => x0 < otherRect.x1 + GAP && otherRect.x0 < x1 + GAP && y0 < otherRect.y1 + GAP && otherRect.y0 < y1 + GAP;

const inside = ({ x0, x1, y0, y1 }: Rect, { sx0, sx1, sy0, sy1 }: Box) => x0 >= sx0 - 1e-6 && x1 <= sx1 + 1e-6 && y0 >= sy0 && y1 <= sy1;

/** Shifts for every tag (same order as given) that avoid overlaps where the band allows. */
export function place(tags: Tag[], band: Box, blocked: Box[] = []): Shift[] {
  const order = sortBy(range(tags.length), (index) => tags[index].rank);
  const done = reduce(
    order,
    ({ rects, shifts }: { readonly rects: Rect[]; readonly shifts: Record<number, Shift> }, index) => {
      const tag = tags[index];
      const base = clampShift(tag.sx, tag.w / 2, band.sx0, band.sx1);
      const tries = map(HOPS, ({ dx, dy }) => ({ dx: base + dx, dy }));
      const free = (shift: Shift) => {
        const rect = rectOf(tag, shift);
        return inside(rect, band) && !rects.some((candidateRect) => hits(rect, candidateRect));
      };
      const pick = find(tries, free) ?? tries[0];
      return { rects: [...rects, rectOf(tag, pick)], shifts: { ...shifts, [index]: pick } };
    },
    { rects: map(blocked, ({ sx0, sx1, sy0, sy1 }): Rect => ({ x0: sx0, x1: sx1, y0: sy0, y1: sy1 })), shifts: {} }
  );
  return map(tags, (_, index) => done.shifts[index] ?? { dx: 0, dy: 0 });
}
