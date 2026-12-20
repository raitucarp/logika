import { flatMap, map, max, min } from "lodash-es";
import type { ScreenBox } from "./frame";
import { countPlaqueRows, Plaque, readPlaqueWidths, ScalePlaqueInput, StepSpots, wrap } from "./plan-helpers";

/**
 * Where everything stands in the workshop (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. The tuning frame stands
 * upright at z = 0: one string per turn of the peg (two fading strings
 * after them: the tuning goes on), the ruler of pitches on the left, the
 * label rows above and below, the line labels and the note board on the
 * right (above the frame on tall canvases), the plaques on the floor in
 * front. Rows are spaced by the text height, so labels never overlap.
 */

export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { row: 0.27, ruler: 0.27, index: 0.25, line: 0.26, legend: 0.26, plaque: 0.27 };
export const MIN_SIZE = 0.25;

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  /** Strings drawn (the most turns of any step). */
  readonly stringCount: number;
  readonly row: number;
  readonly ruler: number;
  readonly index: number;
  readonly line: number;
  readonly legend: number;
  readonly legendRows: number;
  /** Plaque widths of every step, with the forced row breaks. */
  readonly plaques: { readonly width: number; readonly isBreak: boolean }[][];
  readonly isBottom: boolean;
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isTall: boolean;
  /** Sub-rows of each label row: 1, 2 staggered (narrow canvases), or 0 (rows hidden; a tapped string shows its pitches on the note board). */
  readonly subs: 0 | 1 | 2;
}

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { stringCount, ruler, line, legendRows } = dimensions;
  const { textScale, isTall, subs } = planChoice;
  /** Fading strings after the drawn turns: the tuning goes on. */
  const ghosts = isTall ? 1 : 2;
  const heightRow = SIZE.row * textScale;
  const heightIndex = SIZE.index * textScale;
  const deltaX = Math.max(
    0.46,
    subs ? (dimensions.row * textScale) / subs + 0.16 : 0,
    dimensions.index * textScale + 0.12
  );
  const xValues = (turn: number) => (turn - (stringCount - 1) / 2) * deltaX;
  const leftX = xValues(0) - deltaX / 2;
  const rightX = xValues(stringCount + ghosts - 1) + deltaX / 2;

  const subRow = (base: number, index: number) => base + heightRow / 2 + index * (heightRow + 0.05);
  const isBottom = dimensions.isBottom && subs > 0;
  const createBottomRow = (index: number) => subRow(0.1, index);
  const bottomRows = isBottom ? map([0, 1].slice(0, subs), createBottomRow) : [];
  const bottomTop = isBottom ? 0.1 + subs * (heightRow + 0.05) : 0.04;
  const indexScreenY = bottomTop + 0.06 + heightIndex / 2;
  const frameBottom = indexScreenY + heightIndex / 2 + 0.14;
  const state =
    frameBottom + (isTall ? Math.max(2.2, 5.6 * SIZE.ruler * textScale) : Math.max(2.7, 6.4 * SIZE.ruler * textScale));
  const createTopRow = (index: number) => subRow(state + 0.14, index);
  const topRows = map([0, 1].slice(0, subs), createTopRow);
  const topTop = state + (subs ? 0.14 + subs * (heightRow + 0.05) : 0.12);

  const rulerX = leftX - 0.18 - (ruler * textScale) / 2;
  const lineX = rightX + 0.12 + (line * textScale) / 2;
  const lineEnd = line > 0 ? rightX + 0.24 + line * textScale : rightX;
  const lineHeight = SIZE.legend * textScale * 1.18;
  const legendWidth = dimensions.legend * textScale + 0.5;
  const legendHeight = legendRows * lineHeight + 0.3;
  const legend = isTall
    ? { x0: -legendWidth / 2, top: topTop + 0.2 + legendHeight, width: legendWidth, height: legendHeight, lineHeight }
    : { x0: lineEnd + 0.3, top: state + 0.1, width: legendWidth, height: legendHeight, lineHeight };

  const plaqueHeight = SIZE.plaque * textScale + 0.3;
  const room = Math.max(rightX - leftX, (max(flatMap(dimensions.plaques, readPlaqueWidths)) ?? 0) * textScale + 0.4);
  const wrapPlaque = (plaque: Plaque[]) => {
    const scalePlaque = ({ width, isBreak }: ScalePlaqueInput) => ({ width: width * textScale + 0.4, isBreak });
    return wrap(map(plaque, scalePlaque), room, 0.22);
  };
  const placed = map(dimensions.plaques, wrapPlaque);
  const rowGap = plaqueHeight + 0.22;
  const plaqueScreenY = (row: number) => -0.42 - plaqueHeight / 2 - row * rowGap;
  const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;
  const createPlaque = (stepSpots: StepSpots[]) => {
    const placePlaqueSpot = ({ x, row }: StepSpots) => ({ x, z: zAt(0.3, plaqueScreenY(row)), row });
    return map(stepSpots, placePlaqueSpot);
  };
  const plaques = map(placed, createPlaque);
  const plaqueRows = max(map(placed, countPlaqueRows)) ?? 1;

  const xValues0 = [rulerX - (ruler * textScale) / 2 - 0.1, -room / 2, legend.x0];
  const xValues1 = [lineEnd, room / 2, legend.x0 + legend.width];
  const box: ScreenBox = {
    screenX0: min(xValues0) ?? -5,
    screenX1: max(xValues1) ?? 5,
    screenY0: plaqueScreenY(plaqueRows - 1) - plaqueHeight / 2 - 0.1,
    screenY1: Math.max(topTop + 0.05, isTall ? legend.top : legend.top - 0.1),
  };
  const scenery = { x0: box.screenX0, x1: box.screenX1, z1: zAt(0, box.screenY0) };
  return {
    textScale,
    isTall,
    isStagger: subs === 2,
    ghosts,
    stringCount,
    deltaX,
    stringPositions: xValues,
    leftX,
    rightX,
    bottomY: frameBottom / screenY,
    topY: state / screenY,
    rowY: (otherScreenY: number) => otherScreenY / screenY,
    topRows,
    bottomRows,
    indexScreenY,
    rulerX,
    lineX,
    legend,
    plaqueH: plaqueHeight,
    plaques,
    box,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
