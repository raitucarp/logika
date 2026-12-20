import { find, flatMap, map, range, reduce, sortBy } from "lodash-es";
import { clampShift } from "./framing";
import type { Box } from "./view-fit";

interface MeasureHopCostInput {
  deltaX: number;
  deltaY: number;
}

/**
 * Portrait label placement in screen units (x right, y up). Labels are
 * placed by rank; each keeps its spot above its object when that is free,
 * otherwise it tries small hops up, down and sideways, staying inside the
 * visible band and off the `blocked` boxes (the buttons). Pure, so a node
 * check can replay it.
 */

export interface Tag {
  readonly screenX: number;
  readonly screenY: number;
  readonly width: number;
  readonly height: number;
  /** Lower ranks are placed first and keep their spot. */
  readonly rank: number;
}

export interface Shift {
  readonly deltaX: number;
  readonly deltaY: number;
}

const GAP = 0.04;

const toVerticalHop = (index: number) => index / 10;
const HOP_Y = map(range(-10, 11), toVerticalHop);

const toSidewaysHop = (index: number) => index * 0.3;
const HOP_X = map(range(-4, 5), toSidewaysHop);

const listHopsAcross = (deltaX: number) => {
  const createHop = (deltaY: number) => ({ deltaX, deltaY });
  return map(HOP_Y, createHop);
};
const measureHopCost = ({ deltaX, deltaY }: MeasureHopCostInput) => Math.abs(deltaX) * 0.8 + Math.abs(deltaY);
/** Candidate hops, nearest first. */
const HOPS: Shift[] = sortBy(flatMap(HOP_X, listHopsAcross), measureHopCost);

interface Rectangle {
  readonly x0: number;
  readonly x1: number;
  readonly y0: number;
  readonly y1: number;
}

const rectangleOf = ({ screenX, width, screenY, height }: Tag, { deltaX, deltaY }: Shift): Rectangle => ({
  x0: screenX + deltaX - width / 2,
  x1: screenX + deltaX + width / 2,
  y0: screenY + deltaY - height / 2,
  y1: screenY + deltaY + height / 2,
});

const hits = ({ x0, x1, y0, y1 }: Rectangle, otherRectangle: Rectangle) =>
  x0 < otherRectangle.x1 + GAP &&
  otherRectangle.x0 < x1 + GAP &&
  y0 < otherRectangle.y1 + GAP &&
  otherRectangle.y0 < y1 + GAP;

const inside = ({ x0, x1, y0, y1 }: Rectangle, { screenX0, screenX1, screenY0, screenY1 }: Box) =>
  x0 >= screenX0 - 1e-6 && x1 <= screenX1 + 1e-6 && y0 >= screenY0 && y1 <= screenY1;

interface AddPlacedTagInput {
  readonly rectangles: Rectangle[];
  readonly shifts: Record<number, Shift>;
}

/** Shifts for every tag (same order as given) that avoid overlaps where the band allows. */
export function place(tags: Tag[], band: Box, blocked: Box[] = []): Shift[] {
  const readIndexRank = (index: number) => tags[index].rank;
  const order = sortBy(range(tags.length), readIndexRank);
  const addPlacedTag = ({ rectangles, shifts }: AddPlacedTagInput, index: number) => {
    const tag = tags[index];
    const base = clampShift(tag.screenX, tag.width / 2, band.screenX0, band.screenX1);
    const createTry = ({ deltaX, deltaY }: Shift) => ({ deltaX: base + deltaX, deltaY });
    const tries = map(HOPS, createTry);
    const free = (shift: Shift) => {
      const rectangle = rectangleOf(tag, shift);
      const overlapsRectangle = (candidateRectangle: Rectangle) => hits(rectangle, candidateRectangle);
      return inside(rectangle, band) && !rectangles.some(overlapsRectangle);
    };
    const pick = find(tries, free) ?? tries[0];
    return { rectangles: [...rectangles, rectangleOf(tag, pick)], shifts: { ...shifts, [index]: pick } };
  };
  const createRectangle = ({ screenX0, screenX1, screenY0, screenY1 }: Box): Rectangle => ({
    x0: screenX0,
    x1: screenX1,
    y0: screenY0,
    y1: screenY1,
  });
  const done = reduce(order, addPlacedTag, { rectangles: map(blocked, createRectangle), shifts: {} });
  const readTagShift = (_: Tag, index: number) => done.shifts[index] ?? { deltaX: 0, deltaY: 0 };
  return map(tags, readTagShift);
}
