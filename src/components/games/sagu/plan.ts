import { map, max, min, sum } from "lodash-es";
import { panelTexts } from "./card";
import { screenOf, zFor, type ScreenBox } from "./frame";
import { PANEL, SIZE } from "./layout";
import { stationGrid, walkwayEnds, type Measure, type Pt, type SignMode } from "./plan-parts";
import type { Stations } from "./rules";
import type { Labels, Spec } from "./types";

/**
 * The arrangement of one level for one choice of text scale `k`, stations
 * per row, sign detail, board place and canvas kind (tall or wide): the
 * stations, the walkway ends, the order board beside or below, the box the
 * camera frames and the bounds of the scenery.
 */

export type { Measure, SignMode, Spot } from "./plan-parts";

export interface PlanChoice {
  readonly k: number;
  readonly cols: number;
  /** Signs above the roofs, on the hut walls, or names only. */
  readonly sign: SignMode;
  readonly isBeside: boolean;
  readonly isTall: boolean;
}

const boxOf = (pts: Pt[]): ScreenBox => ({
  sx0: min(map(pts, "sx")) ?? -4,
  sx1: max(map(pts, "sx")) ?? 4,
  sy0: min(map(pts, "sy")) ?? -2,
  sy1: max(map(pts, "sy")) ?? 2,
});

/** Board size in board units (the board is scaled by k). */
export function panelSize(spec: Spec, stations: Stations, labels: Labels, measure: Measure) {
  const widest = (texts: string[], size: number) => max(map(texts, (text) => measure(text, size))) ?? 0;
  const t = panelTexts(spec, stations, labels);
  const tabsW = 3 * (widest(t.tabs, SIZE.tab) + 0.12);
  const btnW = max(map(t.buttons, (button) => sum(map(button, (b) => measure(b, SIZE.button))) + 0.16 * (button.length - 1))) ?? 0;
  const width = Math.max(tabsW, widest(t.titles, SIZE.title), widest(t.rows, SIZE.row), btnW) + 0.5;
  return { w: width, h: PANEL.pad + PANEL.tab + 3 * PANEL.row + PANEL.btn + PANEL.pad };
}

export function makePlan(spec: Spec, stations: Stations, labels: Labels, measure: Measure, planChoice: PlanChoice) {
  const { k, isTall, cols, sign, isBeside } = planChoice;
  const grid = stationGrid(spec, stations, labels, measure, k, cols, sign, isTall);
  const ends = walkwayEnds(spec, labels, measure, k, isTall, grid.x0, grid.x1);
  const content = boxOf([...grid.pts, ...ends.pts, { sx: grid.x0, sy: screenOf(0, 0, 0.4).sy }]);
  const { w, h } = panelSize(spec, stations, labels, measure);
  const reach = (h + 0.3) * k;
  const panelAt = isBeside
    ? { x: content.sx1 + 0.45 + (w * k) / 2, y: 0, z: zFor(reach / 2, (content.sy0 + content.sy1) / 2) }
    : { x: (content.sx0 + content.sx1) / 2, y: 0, z: zFor(reach, content.sy0 - 0.2) };
  const box = boxOf([
    { sx: content.sx0, sy: content.sy0 },
    { sx: content.sx1, sy: content.sy1 },
    { sx: panelAt.x - (w * k) / 2, sy: screenOf(0, 0, panelAt.z).sy },
    { sx: panelAt.x + (w * k) / 2, sy: screenOf(0, reach, panelAt.z).sy },
  ]);
  const back = min(map(grid.spots, "z")) ?? -1;
  const scenery = { x0: box.sx0 - 1.2, x1: box.sx1 + 1.2, z0: back - 1.4, z1: Math.max(panelAt.z + 0.8, 1.8) };
  return { ...planChoice, ...grid, ...ends, pts: undefined, panel: { w, h }, panelAt, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
