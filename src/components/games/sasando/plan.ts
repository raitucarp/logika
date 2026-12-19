import { flatMap, map, max, min, reduce } from "lodash-es";
import type { ScreenBox } from "./frame";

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

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { row: 0.27, ruler: 0.27, index: 0.25, line: 0.26, legend: 0.26, plaque: 0.27 };
export const MIN_SIZE = 0.25;

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  /** Strings drawn (the most turns of any step). */
  readonly W: number;
  readonly row: number;
  readonly ruler: number;
  readonly index: number;
  readonly line: number;
  readonly legend: number;
  readonly legendRows: number;
  /** Plaque widths of every step, with the forced row breaks. */
  readonly plaques: { readonly w: number; readonly isBreak: boolean }[][];
  readonly isBottom: boolean;
}

export interface PlanChoice {
  readonly k: number;
  readonly isTall: boolean;
  /** Sub-rows of each label row: 1, 2 staggered (narrow canvases), or 0 (rows hidden; a tapped string shows its pitches on the note board). */
  readonly subs: 0 | 1 | 2;
}

/** Plaques of one step laid in rows no wider than `room`: centre x of each and its row. */
function wrap(items: { readonly w: number; readonly isBreak: boolean }[], room: number, gap: number) {
  const rows = reduce(items, (acc: number[][], item, index) => {
    const lastRow = acc[acc.length - 1];
    const used = lastRow ? lastRow.reduce((s, j) => s + items[j].w + gap, 0) : Infinity;
    return lastRow && !item.isBreak && used + item.w <= room ? [...acc.slice(0, -1), [...lastRow, index]] : [...acc, [index]];
  }, []);
  return flatMap(rows, (row, r) => {
    const total = row.reduce((s, index) => s + items[index].w, 0) + gap * (row.length - 1);
    return map(row, (index, position) => ({ x: -total / 2 + row.slice(0, position).reduce((s, p) => s + items[p].w + gap, 0) + items[index].w / 2, row: r }));
  });
}

export function makePlan(dimensions: Dims, planChoice: PlanChoice) {
  const { W, ruler, line, legendRows } = dimensions;
  const { k, isTall, subs } = planChoice;
  /** Fading strings after the drawn turns: the tuning goes on. */
  const ghosts = isTall ? 1 : 2;
  const hRow = SIZE.row * k;
  const hIdx = SIZE.index * k;
  const dx = Math.max(0.46, subs ? (dimensions.row * k) / subs + 0.16 : 0, dimensions.index * k + 0.12);
  const xs = (n: number) => (n - (W - 1) / 2) * dx;
  const xL = xs(0) - dx / 2;
  const xR = xs(W + ghosts - 1) + dx / 2;

  const subRow = (base: number, index: number) => base + hRow / 2 + index * (hRow + 0.05);
  const isBottom = dimensions.isBottom && subs > 0;
  const bottomRows = isBottom ? map([0, 1].slice(0, subs), (index) => subRow(0.1, index)) : [];
  const bottomTop = isBottom ? 0.1 + subs * (hRow + 0.05) : 0.04;
  const indexSy = bottomTop + 0.06 + hIdx / 2;
  const sB = indexSy + hIdx / 2 + 0.14;
  const sT = sB + (isTall ? Math.max(2.2, 5.6 * SIZE.ruler * k) : Math.max(2.7, 6.4 * SIZE.ruler * k));
  const topRows = map([0, 1].slice(0, subs), (index) => subRow(sT + 0.14, index));
  const topTop = sT + (subs ? 0.14 + subs * (hRow + 0.05) : 0.12);

  const rulerX = xL - 0.18 - (ruler * k) / 2;
  const lineX = xR + 0.12 + (line * k) / 2;
  const lineEnd = line > 0 ? xR + 0.24 + line * k : xR;
  const lh = SIZE.legend * k * 1.18;
  const legendW = dimensions.legend * k + 0.5;
  const legendH = legendRows * lh + 0.3;
  const legend = isTall
    ? { x0: -legendW / 2, top: topTop + 0.2 + legendH, w: legendW, h: legendH, lh }
    : { x0: lineEnd + 0.3, top: sT + 0.1, w: legendW, h: legendH, lh };

  const plaqueH = SIZE.plaque * k + 0.3;
  const room = Math.max(xR - xL, (max(flatMap(dimensions.plaques, (plaque) => map(plaque, "w"))) ?? 0) * k + 0.4);
  const placed = map(dimensions.plaques, (plaque) => wrap(map(plaque, ({ w, isBreak }) => ({ w: w * k + 0.4, isBreak })), room, 0.22));
  const rowGap = plaqueH + 0.22;
  const plaqueSy = (row: number) => -0.42 - plaqueH / 2 - row * rowGap;
  const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;
  const plaques = map(placed, (ps) => map(ps, ({ x, row }) => ({ x, z: zAt(0.3, plaqueSy(row)), row })));
  const plaqueRows = max(map(placed, (ps) => (max(map(ps, "row")) ?? -1) + 1)) ?? 1;

  const xs0 = [rulerX - (ruler * k) / 2 - 0.1, -room / 2, legend.x0];
  const xs1 = [lineEnd, room / 2, legend.x0 + legend.w];
  const box: ScreenBox = {
    sx0: min(xs0) ?? -5,
    sx1: max(xs1) ?? 5,
    sy0: plaqueSy(plaqueRows - 1) - plaqueH / 2 - 0.1,
    sy1: Math.max(topTop + 0.05, isTall ? legend.top : legend.top - 0.1),
  };
  const scenery = { x0: box.sx0, x1: box.sx1, z1: zAt(0, box.sy0) };
  return {
    k, isTall, isStagger: subs === 2, ghosts, W, dx, xs, xL, xR, yB: sB / SY, yT: sT / SY, rowY: (sy: number) => sy / SY,
    topRows, bottomRows, indexSy, rulerX, lineX, legend, plaqueH, plaques, box, scenery,
  };
}

export type Plan = ReturnType<typeof makePlan>;
