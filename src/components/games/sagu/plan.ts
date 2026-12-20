import { map, max, min, sum } from "lodash-es";
import { panelTexts } from "./card";
import { screenOf, zFor, type ScreenBox } from "./frame";
import { PANEL, SIZE } from "./layout";
import { stationGrid, type SignMode } from "./plan-parts";
import { walkwayEnds } from "./plan-walkway";
import { type Measure, type Point } from "./plan-measures";
import type { Stations } from "./stations";
import type { Labels, Specification } from "./types";

/**
 * The arrangement of one level for one choice of text scale `k`, stations
 * per row, sign detail, board place and canvas kind (tall or wide): the
 * stations, the walkway ends, the order board beside or below, the box the
 * camera frames and the bounds of the scenery.
 */

export type { SignMode } from "./plan-parts";
export type { Measure, Spot } from "./plan-measures";

export interface PlanChoice {
  readonly textScale: number;
  readonly columns: number;
  /** Signs above the roofs, on the hut walls, or names only. */
  readonly sign: SignMode;
  readonly isBeside: boolean;
  readonly isTall: boolean;
}

const boxOf = (points: Point[]): ScreenBox => ({
  screenX0: min(map(points, "screenX")) ?? -4,
  screenX1: max(map(points, "screenX")) ?? 4,
  screenY0: min(map(points, "screenY")) ?? -2,
  screenY1: max(map(points, "screenY")) ?? 2,
});

/** Board size in board units (the board is scaled by k). */
export function panelSize(specification: Specification, stations: Stations, labels: Labels, measure: Measure) {
  const widest = (texts: string[], size: number) => {
    const measureText = (text: string) => measure(text, size);
    return max(map(texts, measureText)) ?? 0;
  };
  const boardTexts = panelTexts(specification, stations, labels);
  const tabsWidth = 3 * (widest(boardTexts.tabs, SIZE.tab) + 0.12);
  const measureButtonRow = (button: string[]) => {
    const measureButtonLabel = (buttonLabel: string) => measure(buttonLabel, SIZE.button);
    return sum(map(button, measureButtonLabel)) + 0.16 * (button.length - 1);
  };
  const buttonWidth = max(map(boardTexts.buttons, measureButtonRow)) ?? 0;
  const width =
    Math.max(tabsWidth, widest(boardTexts.titles, SIZE.title), widest(boardTexts.rows, SIZE.row), buttonWidth) + 0.5;
  return { width, height: PANEL.pad + PANEL.tab + 3 * PANEL.row + PANEL.button + PANEL.pad };
}

export function makePlan(
  specification: Specification,
  stations: Stations,
  labels: Labels,
  measure: Measure,
  planChoice: PlanChoice
) {
  const { textScale, isTall, columns, sign, isBeside } = planChoice;
  const grid = stationGrid(specification, stations, labels, measure, textScale, columns, sign, isTall);
  const ends = walkwayEnds(specification, labels, measure, textScale, isTall, grid.x0, grid.x1);
  const content = boxOf([...grid.points, ...ends.points, { screenX: grid.x0, screenY: screenOf(0, 0, 0.4).screenY }]);
  const { width, height } = panelSize(specification, stations, labels, measure);
  const reach = (height + 0.3) * textScale;
  const panelAt = isBeside
    ? {
        x: content.screenX1 + 0.45 + (width * textScale) / 2,
        y: 0,
        z: zFor(reach / 2, (content.screenY0 + content.screenY1) / 2),
      }
    : { x: (content.screenX0 + content.screenX1) / 2, y: 0, z: zFor(reach, content.screenY0 - 0.2) };
  const box = boxOf([
    { screenX: content.screenX0, screenY: content.screenY0 },
    { screenX: content.screenX1, screenY: content.screenY1 },
    { screenX: panelAt.x - (width * textScale) / 2, screenY: screenOf(0, 0, panelAt.z).screenY },
    { screenX: panelAt.x + (width * textScale) / 2, screenY: screenOf(0, reach, panelAt.z).screenY },
  ]);
  const back = min(map(grid.spots, "z")) ?? -1;
  const scenery = {
    x0: box.screenX0 - 1.2,
    x1: box.screenX1 + 1.2,
    z0: back - 1.4,
    z1: Math.max(panelAt.z + 0.8, 1.8),
  };
  return { ...planChoice, ...grid, ...ends, pts: undefined, panel: { width, height }, panelAt, box, scenery };
}

export type Plan = ReturnType<typeof makePlan>;
