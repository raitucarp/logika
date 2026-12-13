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
  sx: number;
  sy: number;
  w: number;
  h: number;
  /** Lower ranks are placed first and keep their spot. */
  rank: number;
}

export interface Shift {
  dx: number;
  dy: number;
}

const GAP = 0.04;
const HOP_Y = map(range(-10, 11), (i) => i / 10);
const HOP_X = map(range(-4, 5), (i) => i * 0.3);
/** Candidate hops, nearest first. */
const HOPS: Shift[] = sortBy(
  flatMap(HOP_X, (dx) => map(HOP_Y, (dy) => ({ dx, dy }))),
  (s) => Math.abs(s.dx) * 0.8 + Math.abs(s.dy)
);

interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

const rectOf = (t: Tag, s: Shift): Rect => ({
  x0: t.sx + s.dx - t.w / 2,
  x1: t.sx + s.dx + t.w / 2,
  y0: t.sy + s.dy - t.h / 2,
  y1: t.sy + s.dy + t.h / 2,
});

const hits = (a: Rect, b: Rect) => a.x0 < b.x1 + GAP && b.x0 < a.x1 + GAP && a.y0 < b.y1 + GAP && b.y0 < a.y1 + GAP;

const inside = (r: Rect, band: Box) => r.x0 >= band.sx0 - 1e-6 && r.x1 <= band.sx1 + 1e-6 && r.y0 >= band.sy0 && r.y1 <= band.sy1;

/** Shifts for every tag (same order as given) that avoid overlaps where the band allows. */
export function place(tags: Tag[], band: Box, blocked: Box[] = []): Shift[] {
  const order = sortBy(range(tags.length), (i) => tags[i].rank);
  const done = reduce(
    order,
    (acc, i) => {
      const t = tags[i];
      const base = clampShift(t.sx, t.w / 2, band.sx0, band.sx1);
      const tries = map(HOPS, (h) => ({ dx: base + h.dx, dy: h.dy }));
      const free = (s: Shift) => {
        const r = rectOf(t, s);
        return inside(r, band) && !acc.rects.some((o) => hits(r, o));
      };
      const pick = find(tries, free) ?? tries[0];
      return { rects: [...acc.rects, rectOf(t, pick)], shifts: { ...acc.shifts, [i]: pick } };
    },
    { rects: map(blocked, (b): Rect => ({ x0: b.sx0, x1: b.sx1, y0: b.sy0, y1: b.sy1 })), shifts: {} as Record<number, Shift> }
  );
  return map(tags, (_, i) => done.shifts[i] ?? { dx: 0, dy: 0 });
}
