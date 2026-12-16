import { flatMap, map, max, minBy, range, reduce, sum, take } from "lodash-es";
import type { ScreenBox } from "./frame";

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

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { mark: 0.26, tag: 0.26, name: 0.3, plaque: 0.28 };
export const MIN_SIZE = 0.26;
/** Depths: the post board, the mark labels, the basin names. */
export const BOARD_Z = -0.32;
export const LABEL_Z = -0.12;
const NAME = { y: 0.3, z: 1.2 };

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  mark: number;
  /** Widest water tag (above a post) and rope tag (left of the posts that see a flood season). */
  tag: number;
  rope: number;
  name: number;
  /** Plaque widths of every step (one list per step). */
  plaques: number[][];
  /** Per post (in order): does it carry a flood rope? */
  roped: boolean[];
}

export interface PlanChoice {
  k: number;
  tall: boolean;
  /** Width over height of the canvas area the box may fill. */
  aspect: number;
}

/** Depth at which a point at height y shows at screen height sy. */
const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Plaques of one step laid in rows no wider than `room`: centre x of each and its row. */
function wrap(widths: number[], room: number, gap: number) {
  const rows = reduce(widths, (acc: number[][], w) => {
    const last = acc[acc.length - 1];
    const used = last ? last.reduce((s, i) => s + widths[i] + gap, 0) : Infinity;
    return last && used + w <= room ? [...acc.slice(0, -1), [...last, acc.flat().length]] : [...acc, [acc.flat().length]];
  }, []);
  return flatMap(rows, (row, r) => {
    const total = row.reduce((s, i) => s + widths[i], 0) + gap * (row.length - 1);
    return map(row, (i, j) => ({ x: -total / 2 + row.slice(0, j).reduce((s, q) => s + widths[q] + gap, 0) + widths[i] / 2, row: r }));
  });
}

export function makePlan(d: Dims, c: PlanChoice) {
  const { k } = c;
  const n = d.roped.length;
  const count = c.tall ? 5 : 9;
  const g = Math.max(0.42, (SIZE.mark * k + 0.1) / SY);
  const y0 = 0.62;
  const yTop = y0 + (count - 1) * g;
  const markY = (i: number) => y0 + i * g;
  const tagY = yTop + 0.55 * g + (SIZE.mark * k) / 2 / SY + (SIZE.tag * k) / 2 / SY + 0.12;
  const right = 0.36 + d.mark * k;
  // Each post's slot: its rope tag and pointer (left), its mark labels (right), wide enough for its sign and tag.
  const lefts = map(d.roped, (r) => 0.64 + (r ? d.rope * k : 0));
  const widths = map(lefts, (l) => Math.max(l + right + 0.45, d.name * k + 0.6, d.tag * k + 0.5));
  const starts = map(widths, (_, i) => sum(take(widths, i)));
  const span = sum(widths);
  const postX = (i: number) => -span / 2 + starts[i] + (widths[i] - lefts[i] - right) / 2 + lefts[i];
  /** The water tag sits over the middle of its post's slot. */
  const tagX = (i: number) => (right - lefts[i]) / 2;
  const name = { ...NAME, size: SIZE.name * k };

  const plaqueH = SIZE.plaque * k + 0.3;
  const plates = map(d.plaques, (ws) => map(ws, (w) => w * k + 0.4));
  const nameSy = SY * NAME.y - SZ * NAME.z;
  const firstSy = nameSy - name.size / 2 - 0.32 - plaqueH / 2;
  const rowSy = (r: number) => firstSy - r * (plaqueH + 0.2);
  const top = SY * tagY - SZ * LABEL_Z + (SIZE.tag * k) / 2 + 0.05;
  /** Plaques laid within a room width, and the box they make with the posts. */
  const layOut = (room: number) => {
    const laid = map(plates, (ws) => wrap(ws, room, 0.25));
    const rows = max(map(laid, (ps) => (max(map(ps, "row")) ?? -1) + 1)) ?? 0;
    const half = Math.max(span / 2, room / 2);
    const box: ScreenBox = { sx0: -half, sx1: half, sy0: rows > 0 ? rowSy(rows - 1) - plaqueH / 2 - 0.1 : nameSy - name.size, sy1: top };
    return { laid, box };
  };
  // The room that best fills the canvas: wider rows of plaques where the canvas is wide, more rows where it is tall.
  const least = Math.max(span, max(flatMap(plates)) ?? 0);
  const fill = (b: ScreenBox) => Math.max((b.sx1 - b.sx0) / c.aspect, b.sy1 - b.sy0);
  const best = minBy(map(range(48), (i) => layOut(least + i * 0.4)), (o) => fill(o.box)) ?? layOut(least);
  const plaques = map(best.laid, (ps) => map(ps, (p) => ({ x: p.x, z: zAt(0.17, rowSy(p.row)) })));
  const box = best.box;
  const scenery = { x0: box.sx0 - 2.5, x1: box.sx1 + 2.5, zFront: zAt(0, box.sy0) + 0.6 };

  return { k, n, count, g, y0, yTop, markY, tagY, tagX, right, postX, name, plaqueH, plaques, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
