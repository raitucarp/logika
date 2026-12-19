import { flatMap, map, max, min, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { ScreenBox } from "./frame";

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

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { label: 0.32, side: 0.27, bank: 0.3, plaque: 0.3 };
export const MIN_SIZE = 0.27;
/** Raft deck (across, deep) and the top of its house. */
export const DECK = { w: 1.8, d: 1.2 };
export const HOUSE_TOP = 1.35;
export const SIDE_Y = 0.55;
const GAP = 0.14;
const PLAQUE_D = 0.5;

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  readonly label: number;
  readonly goal: number;
  /** Widest side line (0: the level has none). */
  readonly side: number;
  readonly bank: number;
  readonly plaques: number[][];
}

/** Depth at which a point at height y shows at screen height sy. */
const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Plaques of one phase laid in rows no wider than `room`: centre x of each and its row. */
function wrap(widths: number[], room: number, gap: number) {
  const rows = reduce(widths, (acc: number[][], width) => {
    const last = acc[acc.length - 1];
    const used = last ? last.reduce((s, index) => s + widths[index] + gap, 0) : Infinity;
    return last && used + width <= room ? [...acc.slice(0, -1), [...last, acc.flat().length]] : [...acc, [acc.flat().length]];
  }, []);
  return flatMap(rows, (row, r) => {
    const total = row.reduce((s, index) => s + widths[index], 0) + gap * (row.length - 1);
    return map(row, (index, position) => ({ x: -total / 2 + row.slice(0, position).reduce((s, q) => s + widths[q] + gap, 0) + widths[index] / 2, row: r }));
  });
}

export function makePlan(dimensions: Dims, c: { readonly k: number; readonly isTall: boolean; readonly isStacked: boolean; readonly cols: number }) {
  const { bank, label } = dimensions;
  const { k, isTall, cols } = c;
  const hL = SIZE.label * k;
  const hS = SIZE.side * k;
  const hB = SIZE.bank * k;
  const hP = SIZE.plaque * k;
  const { isStacked } = c;
  const labelY = HOUSE_TOP + (hL / 2 + 0.06) / SY;
  const deckLow = -SZ * (DECK.d / 2) - 0.08;
  const sideSy = deckLow - 0.06 - hS / 2;
  const goal = isStacked ? { x: 0, y: labelY + (hL / 2 + GAP + hS / 2) / SY, z: 0 } : { x: -(DECK.w / 2 + 0.3 + (dimensions.goal * k) / 2), y: SIDE_Y, z: 0 };
  const side = isStacked ? { x: 0, y: 0.25, z: zAt(0.25, sideSy) } : { x: DECK.w / 2 + 0.3 + (dimensions.side * k) / 2, y: SIDE_Y, z: 0 };
  /** Screen top and bottom of a raft row at depth 0 (subtract SZ·z for a row at depth z). */
  const top0 = isStacked ? SY * goal.y + hS / 2 : SY * labelY + hL / 2;
  const low0 = match(isStacked)
    .when(() => isStacked, () => dimensions.side > 0 ? sideSy - hS / 2 : deckLow)
    .otherwise(() => Math.min(deckLow, SY * SIDE_Y - hS / 2));
  const low = (z: number) => low0 - SZ * z;
  const topU = (z: number) => top0 - SZ * z;

  const zI = -1.5;
  const zU = Math.max(zI + 2.8, zI + (top0 - low0 + 2.5 * GAP) / SZ);
  const signIsy = topU(zI) + GAP + hB / 2;
  const signI = { y: 0.25, z: zAt(0.25, signIsy) };
  const signUsy = low(zU) - GAP - hB / 2;
  const signU = { y: 0.25, z: zAt(0.25, signUsy) };

  const plaqueW = (width: number) => width * k + 0.4;
  const halfRow = Math.max(DECK.w / 2 + 0.2, (dimensions.goal * k) / 2, (dimensions.side * k) / 2);
  const left = isStacked ? -halfRow : goal.x - (dimensions.goal * k) / 2;
  const right = match(isStacked)
    .when(() => isStacked, () => halfRow)
    .when(() => dimensions.side > 0, () => side.x + (dimensions.side * k) / 2)
    .otherwise(() => DECK.w / 2 + 0.2);
  const content = Math.max(right - left, bank * k + 0.4, label * k + 0.4);
  const widestPlaque = (max(flatMap(dimensions.plaques)) ?? 0) * k + 0.4;
  const room = Math.max(isTall ? content : 9.5, cols * widestPlaque + (cols - 1) * 0.22);
  const rowH = Math.max(hP + 0.14, SY * 0.16 + SZ * PLAQUE_D);
  const firstSy = signUsy - hB / 2 - GAP - rowH / 2;
  const laid = map(dimensions.plaques, (plaque) => wrap(map(plaque, plaqueW), room, 0.22));
  const plaques = map(laid, (spots) => map(spots, ({ x, row }) => ({ x, z: zAt(0.3, firstSy - row * (rowH + 0.1)) })));
  const rows = max(map(laid, (spots) => (max(map(spots, "row")) ?? -1) + 1)) ?? 0;
  const bottom = rows > 0 ? firstSy - (rows - 1) * (rowH + 0.1) - rowH / 2 - 0.1 : signUsy - hB / 2 - 0.1;
  const widest = max(map(laid, (spots, index) => max(map(spots, ({ x }, spotIndex) => Math.abs(x) + plaqueW(dimensions.plaques[index][spotIndex]) / 2)) ?? 0)) ?? 0;

  const xs = [left, right, (-bank * k) / 2, (bank * k) / 2, -widest, widest];
  const box: ScreenBox = { sx0: min(xs) ?? -4, sx1: max(xs) ?? 4, sy0: bottom, sy1: signIsy + hB / 2 + 0.1 };
  const banks = { edgeI: zI - DECK.d / 2 - 0.45, edgeU: zU + DECK.d / 2 + 0.45 };
  const scenery = { x0: box.sx0 - 2.5, x1: box.sx1 + 2.5, ...banks, front: zAt(0, bottom) + 1 };

  return { k, isStacked, labelY, goal, side, zI, zU, signI, signU, plaques, plaqueD: PLAQUE_D, plaqueH: hP, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
