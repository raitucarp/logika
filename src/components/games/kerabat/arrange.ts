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
  sx: number;
  sy: number;
}

export function metricsOf(spec: Spec, labels: Labels, ui: number, measure: Measure, minCell: number) {
  const nameH = txt(SIZE.name, ui);
  const titleH = txt(SIZE.title, ui);
  const nameW = max(map(spec.villagers, (v) => measure(v, nameH))) ?? 1;
  const signW = max(map([...map(spec.villagers, (v) => classOf(labels, v)), labels.emptyHouse], (t) => measure(t, titleH))) ?? 1;
  const stakeW = measure(String(spec.plots), txt(SIZE.stake, ui));
  const cell = Math.max(2 * nameW + GAP, stakeW + GAP + signW, minCell) + 0.2;
  const per = Math.max(2, Math.floor((cell - 0.2 + GAP) / (nameW + GAP)));
  const yardRows = Math.ceil(HOUSE_CAP / per);
  const pitch = nameH + 0.06;
  const signTop = RISE * SIGN_Y + titleH / 2;
  const tagRow = (r: number) => RISE * SIGN_Y - titleH / 2 - 0.06 - nameH / 2 - r * pitch;
  const feet = (r: number) => -SINK * (YARD_D + r * YARD_STEP);
  const cellBottom = Math.min(feet(yardRows - 1) - 0.05, tagRow(yardRows - 1) - nameH / 2);
  const longest = max([spec.gateCap ?? 0, spec.queue ?? spec.villagers.length, 1]) ?? 1;
  return { nameH, nameW, stakeW, cell, per, pitch, signTop, tagRow, feet, cellBottom, longest };
}

export type Metrics = ReturnType<typeof metricsOf>;

/** The gate queue: head at `x0` going `dir`, zigzagging over enough rows to fit `room` across, tags from `top` down. */
export function queueOf(m: Metrics, x0: number, dir: number, room: number, top: number) {
  const rows = Math.max(2, Math.ceil(((m.longest - 1) * (m.nameW + GAP)) / Math.max(m.nameW, room - m.nameW)));
  const step = (m.nameW + GAP) / rows;
  const tag = (r: number) => top - m.nameH / 2 - r * m.pitch;
  const front = tag(rows - 1) - m.nameH / 2 - BODY;
  const feet = (r: number) => front + (rows - 1 - r) * QUEUE_STEP;
  return {
    spot: (k: number): Spot => ({ sx: x0 + dir * k * step, sy: feet(k % rows) }),
    lift: (k: number) => (tag(k % rows) - feet(k % rows)) / RISE,
    back: feet(0),
    front,
    bottom: front - 0.1,
  };
}

export type Queue = ReturnType<typeof queueOf>;

export interface Plan {
  plot: (i: number) => Spot;
  board: Spot;
  grid: Layout["grid"];
  service: Record<"gate" | "roof" | "news" | "elder", Spot>;
  queue: Queue;
  box: ScreenBox;
  /** The hillside stands behind the house row (wide screens). */
  hill: boolean;
}

/** Turns a plan of screen spots into the world layout, centred on the origin. */
export function layoutOf(spec: Spec, m: Metrics, plan: Plan, stacks: ReturnType<typeof serviceStacks>): Layout {
  const { box } = plan;
  const cx = (box.sx0 + box.sx1) / 2;
  const cy = (box.sy0 + box.sy1) / 2;
  const depth = (sy: number) => -(sy - cy) / SINK;
  const ground = (s: Spot) => at(s.sx - cx, depth(s.sy));
  const yard = (k: number, n: number) => {
    const r = Math.floor(k / m.per);
    const inRow = Math.min(m.per, n - r * m.per);
    return { r, s: (k - r * m.per - (inRow - 1) / 2) * (m.nameW + GAP) };
  };
  const half = (box.sx1 - box.sx0) / 2;
  return {
    plots: spec.plots,
    plot: (i) => ground(plan.plot(i)),
    slot: (i, k, n) => {
      const { r, s } = yard(k, n);
      const p = plan.plot(i);
      return ground({ sx: p.sx + s, sy: p.sy + m.feet(r) });
    },
    lift: (_i, k, n) => {
      const { r } = yard(k, n);
      return (m.tagRow(r) - m.feet(r)) / RISE;
    },
    queue: (k) => ground(plan.queue.spot(k)),
    queueLift: plan.queue.lift,
    gate: ground(plan.service.gate),
    carpenter: ground(plan.service.roof),
    messenger: ground(plan.service.news),
    elder: ground(plan.service.elder),
    board: ground(plan.board),
    signAt: at((m.stakeW + GAP) / 2, 0, SIGN_Y),
    stakeAt: at(-m.cell / 2 + 0.15 + m.stakeW / 2, -0.4),
    stakeY: (RISE * SIGN_Y - SINK * 0.4) / RISE,
    grid: plan.grid,
    tags: stacks.tags,
    plaque: stacks.plaque,
    props: stacks.props,
    s0: -half - 0.8,
    s1: half + 0.8,
    d0: depth(box.sy1) - 1.2,
    d1: depth(plan.queue.front) + 1.6,
    lane: [depth(plan.queue.back) - 0.7, depth(plan.queue.front) + 0.7],
    hill: plan.hill ? depth(plan.plot(0).sy) : null,
    box: { sx0: box.sx0 - cx, sx1: box.sx1 - cx, sy0: box.sy0 - cy, sy1: box.sy1 - cy },
  };
}
