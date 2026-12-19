import { flatMap, map, max, min, reduce } from "lodash-es";
import type { ScreenBox } from "./frame";

/**
 * Where everything stands in the strait (site frame). The site group is
 * turned 45°, so local x runs straight across the screen and a point at
 * height y and depth z shows at sy = SY·y − SZ·z. From the back: Ternate's
 * island sign and berth signs, the jetties of Ternate (Tidore's boats moor
 * there), Ternate's waiting fleet, Tidore's waiting fleet, the jetties of
 * Tidore (Ternate's boats moor there), Tidore's berth signs and island sign,
 * then the plaques on Tidore's beach. Rows are spaced on screen by the text
 * height, so labels never overlap at any text scale.
 */

export const SY = Math.sqrt(2 / 3);
export const SZ = 1 / Math.sqrt(3);
/** World height of each kind of in-world text at text scale 1. */
export const SIZE = { label: 0.28, plaque: 0.3, island: 0.3, arrow: 0.34 };
export const MIN_SIZE = 0.28;
/** Height of boat labels above the water. */
export const LABEL_Y = 0.78;
/** Hull length of a boat of length 1–3, and the length of a jetty of length 1–3. */
export const hullOf = (n: number) => 0.35 + 0.25 * n;
export const jettyOf = (n: number) => 0.5 + 0.28 * n;

/** Widths of the level's texts at text scale 1. */
export interface Dims {
  /** Widest boat, berth or tag label. */
  readonly label: number;
  /** Widest island sign. */
  readonly island: number;
  /** Plaque widths of every step (one list per step). */
  readonly plaques: number[][];
  readonly arrow: number;
}

export interface PlanChoice {
  readonly k: number;
  readonly isTall: boolean;
  /** Visible slots, and whether the page buttons show (fewer slots than the fleets need). */
  readonly w: number;
  readonly isPaged: boolean;
}

/** Depth at which a point at height y shows at screen height sy. */
const zAt = (y: number, sy: number) => (SY * y - sy) / SZ;

/** Plaques of one step laid in rows no wider than `room`: centre x of each and its row. */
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

export function makePlan(dimensions: Dims, planChoice: PlanChoice) {
  const { label, arrow, island } = dimensions;
  const { k, w: W, isPaged, isTall } = planChoice;
  const dx = Math.max(1.05, label * k + 0.24);
  const half = (W * dx) / 2;
  const slotX = (index: number) => (index - (W - 1) / 2) * dx;
  const u = Math.max(0.66, SIZE.label * k + 0.32);
  const yL = LABEL_Y;

  const moorTopA = SY * yL - SZ * 0.4;
  const signA = { z: -0.3, y: (moorTopA + u - SZ * 0.3) / SY };
  const isleA = { z: -1.1, y: (moorTopA + 2.05 * u - SZ * 1.1) / SY };
  const waitA = Math.max(2.05, zAt(yL, SY * yL - SZ * (0.05 + hullOf(3) / 2) - 1.25 * u));
  const waitB = Math.max(waitA + 1.25, zAt(yL, SY * yL - SZ * waitA - 1.25 * u));
  const quayB = Math.max(waitB + 2.05, zAt(yL, SY * yL - SZ * waitB - 1.25 * u) + 0.05 + hullOf(3) / 2);
  const lowMoorB = SY * yL - SZ * (quayB - 0.05 - hullOf(1) / 2);
  const signBsy = lowMoorB - u;
  const signB = { y: Math.max(0.2, (signBsy + SZ * (quayB + 0.3)) / SY), z: 0 };
  signB.z = zAt(signB.y, signBsy);
  const isleBsy = signBsy - 1.1 * u;
  const isleB = { y: 0.3, z: zAt(0.3, isleBsy) };

  const plaqueH = SIZE.plaque * k + 0.3;
  const room = Math.max(2 * half, (max(flatMap(dimensions.plaques)) ?? 0) * k + 0.4);
  const plaques = map(dimensions.plaques, (plaque) => map(wrap(map(plaque, (width) => width * k + 0.4), room, 0.25), ({ x, row }) => ({ x, z: zAt(0.34, isleBsy - 1.15 * u - row * (plaqueH + 0.2)) })));
  const plaqueRows = max(map(dimensions.plaques, (plaque) => (max(map(wrap(map(plaque, (width) => width * k + 0.4), room, 0.25), "row")) ?? -1) + 1)) ?? 0;
  const plaqueLow = isleBsy - 1.15 * u - Math.max(0, plaqueRows - 1) * (plaqueH + 0.2) - plaqueH / 2 - 0.15;

  const pageW = Math.max(0.8, arrow * k + 0.35);
  // Wide canvases: rafts on the strait at both ends; tall ones: beside Tidore's island sign (no extra width).
  const pageX = isTall ? (island * k) / 2 + 0.35 + pageW / 2 : half + 0.25 + pageW / 2;
  const pageZ = isTall ? isleB.z : (waitA + waitB) / 2;

  const box = (): ScreenBox => {
    const xs = [-(isPaged ? pageX + pageW / 2 : half), isPaged ? pageX + pageW / 2 : half, (-island * k) / 2 - 0.2, (island * k) / 2 + 0.2, -room / 2, room / 2];
    const top = SY * isleA.y - SZ * isleA.z + (SIZE.island * k) / 2 + 0.1;
    const bottom = plaqueRows > 0 ? plaqueLow : isleBsy - (SIZE.island * k) / 2 - 0.15;
    return { sx0: min(xs) ?? -5, sx1: max(xs) ?? 5, sy0: bottom, sy1: top };
  };
  const otherBox = box();
  const scenery = { x0: Math.min(otherBox.sx0, -half) - 2.5, x1: Math.max(otherBox.sx1, half) + 2.5, zA: 0, zB: quayB };

  return { k, W, isPaged, dx, half, slotX, u, waitA, waitB, quayB, signA, isleA, signB, isleB, plaques, plaqueH, pageW, pageX, pageZ, box: otherBox, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
