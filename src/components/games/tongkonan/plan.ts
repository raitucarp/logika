import { flatMap, map, max, min, reduce } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands in the yard (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. The floor zone: two sign
 * rows behind the square floor, the floor, the waiting panels (to the right
 * on wide canvases, in front on tall ones), then the plaques. The ruler
 * zone: two rows of mark labels over the bamboo ruler, the gold label in
 * front of it, then the plaques. Rows are spaced by the text height, so
 * labels never overlap at any text scale.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { sign: 0.3, mark: 0.28, plaque: 0.3 };
export const MIN_SIZE = 0.28;
/** Side of the floor (whatever its tiles), height of the ruler beam and the top of its pegs. */
export const FLOOR = 4;
export const BEAM_Y = 0.42;
export const PEG_TOP = 0.95;

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  /** Widest floor sign. */
  sign: number;
  /** Largest waiting panel side (world units). */
  panel: number;
  /** Plaque widths of every plaque set a zone may show. */
  plaques: { floor: number[][]; ruler: number[][] };
  /** Ruler length the marks need at text scale k (labels apart, click targets wide enough). */
  ruler: (k: number) => number;
  gold: number;
}

/** Depth at which a point at height y shows at screen height sy. */
export const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;
/** Height at which a point at depth z shows at screen height sy. */
export const yAt = (z: number, sy: number) => (sy + SZ * z) / SY;

/** Plaques of one set laid in rows no wider than `room`: centre x of each and its row. */
export function wrap(widths: number[], room: number, gap: number) {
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

/** The plaque rows under the pieces: where each plaque of a set stands, and the lowest screen point. */
function plaqueBand(sets: number[][], k: number, room: number, top: number) {
  const h = SIZE.plaque * k + 0.3;
  const widths = (ws: number[]) => map(ws, (w) => w * k + 0.4);
  const rows = max(map(sets, (ws) => (max(map(wrap(widths(ws), room, 0.25), "row")) ?? -1) + 1)) ?? 0;
  const first = top - 0.3 - h / 2;
  const spots = (ws: number[]) => map(wrap(widths(ws), room, 0.25), (p) => ({ x: p.x, z: zAt(0.34, first - p.row * (h + 0.2)) }));
  const low = rows > 0 ? first - (rows - 1) * (h + 0.2) - h / 2 - 0.15 : top;
  return { h, spots, low };
}

const boxOf = (xs: number[], top: number, low: number): ScreenBox => ({ sx0: min(xs) ?? -4, sx1: max(xs) ?? 4, sy0: low, sy1: top });

export function floorPlan(d: Dims, k: number, tall: boolean) {
  const F = FLOOR;
  const u = SIZE.sign * k;
  const P = d.panel;
  const wait = tall ? { x: 0, z: F / 2 + 0.7 + P / 2 } : { x: F / 2 + 0.6 + P / 2, z: 0 };
  const signZ = -F / 2 - 0.35;
  const sign0 = SZ * (F / 2) + 0.3 + u / 2;
  const signs = [0, 1].map((r) => ({ y: yAt(signZ, sign0 + r * (u + 0.12)), z: signZ }));
  const pieceLow = tall ? -SZ * (wait.z + P / 2) : -SZ * (F / 2);
  const room = Math.max(tall ? F : F + 0.6 + P, (max(flatMap(d.plaques.floor)) ?? 0) * k + 0.4);
  const band = plaqueBand(d.plaques.floor, k, room, pieceLow);
  const top = sign0 + u + 0.12 + u / 2 + 0.1;
  const xs = [-F / 2 - 0.2, F / 2 + 0.2, wait.x + P / 2 + 0.1, (-d.sign * k) / 2, (d.sign * k) / 2, -room / 2, room / 2];
  return { zone: "floor" as const, k, tall, F, wait, signs, plaqueH: band.h, plaqueSpots: band.spots, box: boxOf(xs, top, band.low) };
}

export function rulerPlan(d: Dims, k: number, tall: boolean) {
  const u = SIZE.mark * k;
  const L = Math.max(tall ? 5 : 7, d.ruler(k));
  const rowSy = (r: number) => SY * PEG_TOP + 0.12 + u / 2 + r * (u + 0.1);
  const goldZ = 0.75;
  const goldSy = SY * BEAM_Y - SZ * 0.35 - 0.12 - u / 2;
  const gold = { y: yAt(goldZ, goldSy), z: goldZ };
  const room = Math.max(L, (max(flatMap(d.plaques.ruler)) ?? 0) * k + 0.4);
  const band = plaqueBand(d.plaques.ruler, k, room, goldSy - u / 2);
  const ends = L / 2 + 0.55;
  const xs = [-ends - 0.3, ends + 0.3, -room / 2, room / 2];
  const top = rowSy(1) + u / 2 + 0.1;
  return { zone: "ruler" as const, k, tall, L, rowY: (r: number) => rowSy(r) / SY, gold, ends, plaqueH: band.h, plaqueSpots: band.spots, box: boxOf(xs, top, band.low) };
}

export type FloorPlan = ReturnType<typeof floorPlan>;
export type RulerPlan = ReturnType<typeof rulerPlan>;
export type Plan = FloorPlan | RulerPlan;
