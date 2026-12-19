import { map, max } from "lodash-es";
import { SIGN_Y } from "./house";
import { at, RISE, SINK, type Layout, type ScreenBox } from "./layout";
import { serviceStacks, type Measure } from "./portrait-parts";
import { SIZE, txt } from "./sprites";
import { classOf } from "./text";
import { HOUSE_CAP, type Labels, type Spec } from "./types";

/**
 * Shared pieces of both arrangements, in screen units: a house cell (sign on
 * top, its villagers' name tags in rows under it, their feet in the yard in
 * front), the zigzag gate queue, and the step from screen spots to ground
 * points with the whole composition centred on the origin.
 */

export const GAP = 0.12;
export const ROW_GAP = 0.14;
const YARD_D = 0.8;
const YARD_STEP = 0.4;
const QUEUE_STEP = 0.25;
/** Screen height of a villager figure (feet to hat). */
const BODY = 0.65;

export interface Spot {
  readonly sx: number;
  readonly sy: number;
}

export function metricsOf(spec: Spec, labels: Labels, ui: number, measure: Measure, minCell: number) {
  const { villagers, plots, gateCap, queue } = spec;
  const nameH = txt(SIZE.name, ui);
  const titleH = txt(SIZE.title, ui);
  const nameW = max(map(villagers, (villager) => measure(villager, nameH))) ?? 1;
  const signW = max(map([...map(villagers, (villager) => classOf(labels, villager)), labels.emptyHouse], (character) => measure(character, titleH))) ?? 1;
  const stakeW = measure(String(plots), txt(SIZE.stake, ui));
  const cell = Math.max(2 * nameW + GAP, stakeW + GAP + signW, minCell) + 0.2;
  const per = Math.max(2, Math.floor((cell - 0.2 + GAP) / (nameW + GAP)));
  const yardRows = Math.ceil(HOUSE_CAP / per);
  const pitch = nameH + 0.06;
  const signTop = RISE * SIGN_Y + titleH / 2;
  const tagRow = (r: number) => RISE * SIGN_Y - titleH / 2 - 0.06 - nameH / 2 - r * pitch;
  const feet = (r: number) => -SINK * (YARD_D + r * YARD_STEP);
  const cellBottom = Math.min(feet(yardRows - 1) - 0.05, tagRow(yardRows - 1) - nameH / 2);
  const longest = max([gateCap ?? 0, queue ?? villagers.length, 1]) ?? 1;
  return { nameH, nameW, stakeW, cell, per, pitch, signTop, tagRow, feet, cellBottom, longest };
}

export type Metrics = ReturnType<typeof metricsOf>;

/** The gate queue: head at `x0` going `dir`, zigzagging over enough rows to fit `room` across, tags from `top` down. */
export function queueOf(metrics: Metrics, x0: number, direction: number, room: number, top: number) {
  const { longest, nameW, nameH, pitch } = metrics;
  const rows = Math.max(2, Math.ceil(((longest - 1) * (nameW + GAP)) / Math.max(nameW, room - nameW)));
  const step = (nameW + GAP) / rows;
  const tag = (r: number) => top - nameH / 2 - r * pitch;
  const front = tag(rows - 1) - nameH / 2 - BODY;
  const feet = (r: number) => front + (rows - 1 - r) * QUEUE_STEP;
  return {
    spot: (k: number): Spot => ({ sx: x0 + direction * k * step, sy: feet(k % rows) }),
    lift: (k: number) => (tag(k % rows) - feet(k % rows)) / RISE,
    back: feet(0),
    front,
    bottom: front - 0.1,
  };
}

export type Queue = ReturnType<typeof queueOf>;

export interface Plan {
  readonly plot: (index: number) => Spot;
  readonly board: Spot;
  readonly grid: Layout["grid"];
  readonly service: Record<"gate" | "roof" | "news" | "elder", Spot>;
  readonly queue: Queue;
  readonly box: ScreenBox;
  /** The hillside stands behind the house row (wide screens). */
  readonly isHill: boolean;
}

/** Turns a plan of screen spots into the world layout, centred on the origin. */
export function layoutOf(spec: Spec, metrics: Metrics, plan: Plan, stacks: ReturnType<typeof serviceStacks>): Layout {
  const { tags, plaque, props } = stacks;
  const { per, nameW, feet, tagRow, stakeW, cell } = metrics;
  const { box, plot, queue, service, board, grid, isHill } = plan;
  const cx = (box.sx0 + box.sx1) / 2;
  const cy = (box.sy0 + box.sy1) / 2;
  const depth = (sy: number) => -(sy - cy) / SINK;
  const ground = ({ sx, sy }: Spot) => at(sx - cx, depth(sy));
  const yard = (k: number, n: number) => {
    const r = Math.floor(k / per);
    const inRow = Math.min(per, n - r * per);
    return { r, s: (k - r * per - (inRow - 1) / 2) * (nameW + GAP) };
  };
  const half = (box.sx1 - box.sx0) / 2;
  return {
    plots: spec.plots,
    plot: (index) => ground(plot(index)),
    slot: (index, k, n) => {
      const { r, s } = yard(k, n);
      const spot = plot(index);
      return ground({ sx: spot.sx + s, sy: spot.sy + feet(r) });
    },
    lift: (_i, k, n) => {
      const { r } = yard(k, n);
      return (tagRow(r) - feet(r)) / RISE;
    },
    queue: (k) => ground(queue.spot(k)),
    queueLift: queue.lift,
    gate: ground(service.gate),
    carpenter: ground(service.roof),
    messenger: ground(service.news),
    elder: ground(service.elder),
    board: ground(board),
    signAt: at((stakeW + GAP) / 2, 0, SIGN_Y),
    stakeAt: at(-cell / 2 + 0.15 + stakeW / 2, -0.4),
    stakeY: (RISE * SIGN_Y - SINK * 0.4) / RISE,
    grid,
    tags,
    plaque,
    props,
    s0: -half - 0.8,
    s1: half + 0.8,
    d0: depth(box.sy1) - 1.2,
    d1: depth(queue.front) + 1.6,
    lane: [depth(queue.back) - 0.7, depth(queue.front) + 0.7],
    hill: isHill ? depth(plot(0).sy) : null,
    box: { sx0: box.sx0 - cx, sx1: box.sx1 - cx, sy0: box.sy0 - cy, sy1: box.sy1 - cy },
  };
}
