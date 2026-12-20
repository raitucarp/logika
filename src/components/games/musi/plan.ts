import { constant, flatMap, map, max, min } from "lodash-es";
import { match } from "ts-pattern";
import type { ScreenBox } from "./frame";
import { countPlaqueRows, GAP, PLAQUE_DEPTH, Spots, wrap } from "./plan-helpers";

interface MeasurePlaqueReachInput {
  x: number;
}

/**
 * Where everything stands on the Musi (site frame). The site group is turned
 * 45°, so local x runs straight across the screen and a point at height y
 * and depth z shows at sy = SY·y − SZ·z. From the back: Ilir's bank sign, the
 * Ilir raft with its record above, its goal sign and its side line, the open
 * river, the Ulu raft likewise, Ulu's bank sign, then the plaques on the kedai
 * terrace. Side by side, the goal sign stands on a jetty to the left of a
 * raft and the side line to its right; stacked (goal above the record, side
 * line below the raft), the row stays narrow. The plaque rows hold at least
 * `cols` of the widest plaque. The layout picks whichever shows the rafts
 * larger. Rows are
 * spaced on screen by the text height, so labels never overlap.
 */

export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { label: 0.32, side: 0.27, bank: 0.3, plaque: 0.3 };
export const MIN_SIZE = 0.27;
/** Raft deck (across, deep) and the top of its house. */
export const DECK = { width: 1.8, depth: 1.2 };
export const HOUSE_TOP = 1.35;
export const SIDE_Y = 0.55;

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  readonly label: number;
  readonly goal: number;
  /** Widest side line (0: the level has none). */
  readonly side: number;
  readonly bank: number;
  readonly plaques: number[][];
}

/** Depth at which a point at height y shows at screen height sy. */
const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

interface Choice {
  readonly textScale: number;
  readonly isTall: boolean;
  readonly isStacked: boolean;
  readonly columns: number;
}

export function makePlan(dimensions: Dimensions, choice: Choice) {
  const { bank, label } = dimensions;
  const { textScale, isTall, columns } = choice;
  const labelHeight = SIZE.label * textScale;
  const sideHeight = SIZE.side * textScale;
  const bankHeight = SIZE.bank * textScale;
  const health = SIZE.plaque * textScale;
  const { isStacked } = choice;
  const labelY = HOUSE_TOP + (labelHeight / 2 + 0.06) / screenY;
  const deckLow = -size * (DECK.depth / 2) - 0.08;
  const sideScreenY = deckLow - 0.06 - sideHeight / 2;
  const goal = isStacked
    ? { x: 0, y: labelY + (labelHeight / 2 + GAP + sideHeight / 2) / screenY, z: 0 }
    : { x: -(DECK.width / 2 + 0.3 + (dimensions.goal * textScale) / 2), y: SIDE_Y, z: 0 };
  const side = isStacked
    ? { x: 0, y: 0.25, z: zAt(0.25, sideScreenY) }
    : { x: DECK.width / 2 + 0.3 + (dimensions.side * textScale) / 2, y: SIDE_Y, z: 0 };
  /** Screen top and bottom of a raft row at depth 0 (subtract SZ·z for a row at depth z). */
  const top0 = isStacked ? screenY * goal.y + sideHeight / 2 : screenY * labelY + labelHeight / 2;
  const whenStacked = () => (dimensions.side > 0 ? sideScreenY - sideHeight / 2 : deckLow);
  const otherwiseSideTextBottom = () => Math.min(deckLow, screenY * SIDE_Y - sideHeight / 2);
  const low0 = match(isStacked).when(constant(isStacked), whenStacked).otherwise(otherwiseSideTextBottom);
  const low = (z: number) => low0 - size * z;
  const rowTop = (z: number) => top0 - size * z;

  const ilirZ = -1.5;
  const uluZ = Math.max(ilirZ + 2.8, ilirZ + (top0 - low0 + 2.5 * GAP) / size);
  const signIsy = rowTop(ilirZ) + GAP + bankHeight / 2;
  const ilirSign = { y: 0.25, z: zAt(0.25, signIsy) };
  const signUsy = low(uluZ) - GAP - bankHeight / 2;
  const uluSign = { y: 0.25, z: zAt(0.25, signUsy) };

  const plaqueWidth = (width: number) => width * textScale + 0.4;
  const halfRow = Math.max(DECK.width / 2 + 0.2, (dimensions.goal * textScale) / 2, (dimensions.side * textScale) / 2);
  const left = isStacked ? -halfRow : goal.x - (dimensions.goal * textScale) / 2;
  const right = match(isStacked)
    .when(constant(isStacked), constant(halfRow))
    .when(constant(dimensions.side > 0), constant(side.x + (dimensions.side * textScale) / 2))
    .otherwise(constant(DECK.width / 2 + 0.2));
  const content = Math.max(right - left, bank * textScale + 0.4, label * textScale + 0.4);
  const widestPlaque = (max(flatMap(dimensions.plaques)) ?? 0) * textScale + 0.4;
  const room = Math.max(isTall ? content : 9.5, columns * widestPlaque + (columns - 1) * 0.22);
  const rowHeight = Math.max(health + 0.14, screenY * 0.16 + size * PLAQUE_DEPTH);
  const firstScreenY = signUsy - bankHeight / 2 - GAP - rowHeight / 2;
  const wrapPlaque = (plaque: number[]) => wrap(map(plaque, plaqueWidth), room, 0.22);
  const laid = map(dimensions.plaques, wrapPlaque);
  const createPlaque = (spots: Spots[]) => {
    const placePlaqueOnBank = ({ x, row }: Spots) => ({ x, z: zAt(0.3, firstScreenY - row * (rowHeight + 0.1)) });
    return map(spots, placePlaqueOnBank);
  };
  const plaques = map(laid, createPlaque);
  const rows = max(map(laid, countPlaqueRows)) ?? 0;
  const bottom =
    rows > 0 ? firstScreenY - (rows - 1) * (rowHeight + 0.1) - rowHeight / 2 - 0.1 : signUsy - bankHeight / 2 - 0.1;
  const measurePhaseReach = (spots: Spots[], index: number) => {
    const measurePlaqueReach = ({ x }: MeasurePlaqueReachInput, spotIndex: number) =>
      Math.abs(x) + plaqueWidth(dimensions.plaques[index][spotIndex]) / 2;
    return max(map(spots, measurePlaqueReach)) ?? 0;
  };
  const widest = max(map(laid, measurePhaseReach)) ?? 0;

  const xValues = [left, right, (-bank * textScale) / 2, (bank * textScale) / 2, -widest, widest];
  const box: ScreenBox = {
    screenX0: min(xValues) ?? -4,
    screenX1: max(xValues) ?? 4,
    screenY0: bottom,
    screenY1: signIsy + bankHeight / 2 + 0.1,
  };
  const banks = { ilirEdge: ilirZ - DECK.depth / 2 - 0.45, uluEdge: uluZ + DECK.depth / 2 + 0.45 };
  const scenery = { x0: box.screenX0 - 2.5, x1: box.screenX1 + 2.5, ...banks, front: zAt(0, bottom) + 1 };

  return {
    textScale,
    isStacked,
    labelY,
    goal,
    side,
    ilirZ,
    uluZ,
    ilirSign,
    uluSign,
    plaques,
    plaqueDepth: PLAQUE_DEPTH,
    plaqueH: health,
    box,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
