import { flatMap, map, max, minBy, range, sum, take } from "lodash-es";
import type { ScreenBox } from "./frame";
import { countPlaqueRows, NAME, PlaqueSpots, wrap } from "./plan-helpers";

interface ReadFillInput {
  box: ScreenBox;
}

/**
 * Where everything stands on the boardwalk (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. The gauge posts stand in a
 * row along x; each shows nine marks (five on tall canvases) from `y0`
 * upwards, spaced by the text height so labels never overlap, with its mark
 * labels to the right, the water tag above the post, and (in flood seasons)
 * the rope tag to the left. The basin names stand in front, then the plaques
 * in rows on the near walkway.
 */

export const screenY = Math.sqrt(2 / 3);
export const size = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { mark: 0.26, tag: 0.26, name: 0.3, plaque: 0.28 };
export const MIN_SIZE = 0.26;
/** Depths: the post board, the mark labels, the basin names. */
export const BOARD_Z = -0.32;
export const LABEL_Z = -0.12;

/** Widths of the level's texts at text scale 1. */
export interface Dimensions {
  readonly mark: number;
  /** Widest water tag (above a post) and rope tag (left of the posts that see a flood season). */
  readonly tag: number;
  readonly rope: number;
  readonly name: number;
  /** Plaque widths of every step (one list per step). */
  readonly plaques: number[][];
  /** Per post (in order): does it carry a flood rope? */
  readonly roped: boolean[];
}

export interface PlanChoice {
  readonly textScale: number;
  readonly isTall: boolean;
  /** Width over height of the canvas area the box may fill. */
  readonly aspect: number;
}

/** Depth at which a point at height y shows at screen height sy. */
const zAt = (y: number, otherScreenY: number) => (screenY * y - otherScreenY) / size;

export function makePlan(dimensions: Dimensions, planChoice: PlanChoice) {
  const { roped, mark, tag } = dimensions;
  const { textScale, isTall, aspect } = planChoice;
  const length = roped.length;
  const count = isTall ? 5 : 9;
  const markSpacing = Math.max(0.42, (SIZE.mark * textScale + 0.1) / screenY);
  const y0 = 0.62;
  const yTop = y0 + (count - 1) * markSpacing;
  const markY = (index: number) => y0 + index * markSpacing;
  const tagY =
    yTop + 0.55 * markSpacing + (SIZE.mark * textScale) / 2 / screenY + (SIZE.tag * textScale) / 2 / screenY + 0.12;
  const right = 0.36 + mark * textScale;
  const createLeft = (isRight: boolean) => 0.64 + (isRight ? dimensions.rope * textScale : 0);
  // Each post's slot: its rope tag and pointer (left), its mark labels (right), wide enough for its sign and tag.
  const lefts = map(roped, createLeft);
  const createWidth = (left: number) =>
    Math.max(left + right + 0.45, dimensions.name * textScale + 0.6, tag * textScale + 0.5);
  const widths = map(lefts, createWidth);
  const sumEarlierWidths = (_: number, index: number) => sum(take(widths, index));
  const starts = map(widths, sumEarlierWidths);
  const span = sum(widths);
  const postX = (index: number) =>
    -span / 2 + starts[index] + (widths[index] - lefts[index] - right) / 2 + lefts[index];
  /** The water tag sits over the middle of its post's slot. */
  const tagX = (index: number) => (right - lefts[index]) / 2;
  const name = { ...NAME, size: SIZE.name * textScale };

  const plaqueHeight = SIZE.plaque * textScale + 0.3;
  const createPlate = (plaque: number[]) => {
    const scalePlaqueWidth = (width: number) => width * textScale + 0.4;
    return map(plaque, scalePlaqueWidth);
  };
  const plates = map(dimensions.plaques, createPlate);
  const nameScreenY = screenY * NAME.y - size * NAME.z;
  const firstScreenY = nameScreenY - name.size / 2 - 0.32 - plaqueHeight / 2;
  const rowScreenY = (rowIndex: number) => firstScreenY - rowIndex * (plaqueHeight + 0.2);
  const top = screenY * tagY - size * LABEL_Z + (SIZE.tag * textScale) / 2 + 0.05;
  /** Plaques laid within a room width, and the box they make with the posts. */
  const layOut = (room: number) => {
    const wrapPlate = (plate: number[]) => wrap(plate, room, 0.25);
    const laid = map(plates, wrapPlate);
    const rows = max(map(laid, countPlaqueRows)) ?? 0;
    const half = Math.max(span / 2, room / 2);
    const box: ScreenBox = {
      screenX0: -half,
      screenX1: half,
      screenY0: rows > 0 ? rowScreenY(rows - 1) - plaqueHeight / 2 - 0.1 : nameScreenY - name.size,
      screenY1: top,
    };
    return { laid, box };
  };
  // The room that best fills the canvas: wider rows of plaques where the canvas is wide, more rows where it is tall.
  const least = Math.max(span, max(flatMap(plates)) ?? 0);
  const fill = ({ screenX1, screenX0, screenY1, screenY0 }: ScreenBox) =>
    Math.max((screenX1 - screenX0) / aspect, screenY1 - screenY0);
  const layOutIndex = (index: number) => layOut(least + index * 0.4);
  const readFill = ({ box }: ReadFillInput) => fill(box);
  const best = minBy(map(range(48), layOutIndex), readFill) ?? layOut(least);
  const createPlaque = (plaqueSpots: PlaqueSpots[]) => {
    const placePlaqueOnShore = ({ x, row }: PlaqueSpots) => ({ x, z: zAt(0.17, rowScreenY(row)) });
    return map(plaqueSpots, placePlaqueOnShore);
  };
  const plaques = map(best.laid, createPlaque);
  const { box } = best;
  const scenery = { x0: box.screenX0 - 2.5, x1: box.screenX1 + 2.5, zFront: zAt(0, box.screenY0) + 0.6 };

  return {
    textScale,
    n: length,
    count,
    markSpacing,
    y0,
    yTop,
    markY,
    tagY,
    tagX,
    right,
    postX,
    name,
    plaqueHeight,
    plaques,
    box,
    scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
