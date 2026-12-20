import { map, max } from "lodash-es";
import { SIGN_Y } from "./house";
import { at, RISE, SINK, type Layout, type ScreenBox } from "./layout";
import { serviceStacks, type Measure } from "./portrait-parts";
import { SIZE, otherText } from "./sprites";
import { classOf } from "./text";
import { HOUSE_CAP, type Labels, type Specification } from "./types";

/**
 * Shared pieces of both arrangements, in screen units: a house cell (sign on
 * top, its villagers' name tags in rows under it, their feet in the yard in
 * front), the zigzag gate queue, and the step from screen spots to ground
 * points with the whole composition centred on the origin.
 */

export const GAP = 0.12;
export const ROW_GAP = 0.14;
const YARD_DEPTH = 0.8;
const YARD_STEP = 0.4;
const QUEUE_STEP = 0.25;
/** Screen height of a villager figure (feet to hat). */
const BODY = 0.65;

export interface Spot {
  readonly screenX: number;
  readonly screenY: number;
}

export function metricsOf(specification: Specification, labels: Labels, ui: number, measure: Measure, minCell: number) {
  const { villagers, plots, gateCap, queue } = specification;
  const nameHeight = otherText(SIZE.name, ui);
  const titleHeight = otherText(SIZE.title, ui);
  const measureVillager = (villager: string) => measure(villager, nameHeight);
  const nameWidth = max(map(villagers, measureVillager)) ?? 1;
  const readClass = (villager: string) => classOf(labels, villager);
  const measureCharacter = (character: string) => measure(character, titleHeight);
  const signWidth = max(map([...map(villagers, readClass), labels.emptyHouse], measureCharacter)) ?? 1;
  const stakeWidth = measure(String(plots), otherText(SIZE.stake, ui));
  const cell = Math.max(2 * nameWidth + GAP, stakeWidth + GAP + signWidth, minCell) + 0.2;
  const per = Math.max(2, Math.floor((cell - 0.2 + GAP) / (nameWidth + GAP)));
  const yardRows = Math.ceil(HOUSE_CAP / per);
  const pitch = nameHeight + 0.06;
  const signTop = RISE * SIGN_Y + titleHeight / 2;
  const tagRow = (row: number) => RISE * SIGN_Y - titleHeight / 2 - 0.06 - nameHeight / 2 - row * pitch;
  const feet = (row: number) => -SINK * (YARD_DEPTH + row * YARD_STEP);
  const cellBottom = Math.min(feet(yardRows - 1) - 0.05, tagRow(yardRows - 1) - nameHeight / 2);
  const longest = max([gateCap ?? 0, queue ?? villagers.length, 1]) ?? 1;
  return { nameHeight, nameWidth, stakeWidth, cell, per, pitch, signTop, tagRow, feet, cellBottom, longest };
}

export type Metrics = ReturnType<typeof metricsOf>;

/** The gate queue: head at `x0` going `dir`, zigzagging over enough rows to fit `room` across, tags from `top` down. */
export function queueOf(metrics: Metrics, x0: number, direction: number, room: number, top: number) {
  const { longest, nameWidth, nameHeight, pitch } = metrics;
  const rows = Math.max(2, Math.ceil(((longest - 1) * (nameWidth + GAP)) / Math.max(nameWidth, room - nameWidth)));
  const step = (nameWidth + GAP) / rows;
  const tag = (row: number) => top - nameHeight / 2 - row * pitch;
  const front = tag(rows - 1) - nameHeight / 2 - BODY;
  const feet = (row: number) => front + (rows - 1 - row) * QUEUE_STEP;
  return {
    spot: (queueIndex: number): Spot => ({
      screenX: x0 + direction * queueIndex * step,
      screenY: feet(queueIndex % rows),
    }),
    lift: (queueIndex: number) => (tag(queueIndex % rows) - feet(queueIndex % rows)) / RISE,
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
export function layoutOf(
  specification: Specification,
  metrics: Metrics,
  plan: Plan,
  stacks: ReturnType<typeof serviceStacks>
): Layout {
  const { tags, plaque, props } = stacks;
  const { per, nameWidth, feet, tagRow, stakeWidth, cell } = metrics;
  const { box, plot, queue, service, board, grid, isHill } = plan;
  const centerX = (box.screenX0 + box.screenX1) / 2;
  const centerY = (box.screenY0 + box.screenY1) / 2;
  const depth = (screenY: number) => -(screenY - centerY) / SINK;
  const ground = ({ screenX, screenY }: Spot) => at(screenX - centerX, depth(screenY));
  const yard = (villagerIndex: number, villagerCount: number) => {
    const row = Math.floor(villagerIndex / per);
    const inRow = Math.min(per, villagerCount - row * per);
    return { row, streetOffset: (villagerIndex - row * per - (inRow - 1) / 2) * (nameWidth + GAP) };
  };
  const half = (box.screenX1 - box.screenX0) / 2;
  return {
    plots: specification.plots,
    plot: (index) => ground(plot(index)),
    slot: (index, villagerIndex, villagerCount) => {
      const { row, streetOffset } = yard(villagerIndex, villagerCount);
      const spot = plot(index);
      return ground({ screenX: spot.screenX + streetOffset, screenY: spot.screenY + feet(row) });
    },
    lift: (_plotIndex, villagerIndex, villagerCount) => {
      const { row } = yard(villagerIndex, villagerCount);
      return (tagRow(row) - feet(row)) / RISE;
    },
    queue: (queueIndex) => ground(queue.spot(queueIndex)),
    queueLift: queue.lift,
    gate: ground(service.gate),
    carpenter: ground(service.roof),
    messenger: ground(service.news),
    elder: ground(service.elder),
    board: ground(board),
    signAt: at((stakeWidth + GAP) / 2, 0, SIGN_Y),
    stakeAt: at(-cell / 2 + 0.15 + stakeWidth / 2, -0.4),
    stakeY: (RISE * SIGN_Y - SINK * 0.4) / RISE,
    grid,
    tags,
    plaque,
    props,
    streetStart: -half - 0.8,
    streetEnd: half + 0.8,
    depthStart: depth(box.screenY1) - 1.2,
    depthEnd: depth(queue.front) + 1.6,
    lane: [depth(queue.back) - 0.7, depth(queue.front) + 0.7],
    hill: isHill ? depth(plot(0).screenY) : null,
    box: {
      screenX0: box.screenX0 - centerX,
      screenX1: box.screenX1 - centerX,
      screenY0: box.screenY0 - centerY,
      screenY1: box.screenY1 - centerY,
    },
  };
}
