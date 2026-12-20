import { flatMap, map, max } from "lodash-es";
import { match } from "ts-pattern";
import { isTall, type ScreenBox } from "./frame";
import type { BoardMode } from "./board-mode";

/** Where the ledger and the order board can hang round the sea, and the boxes they take there. */

export type Arrangement = "column" | "beside" | "below" | "stack";

export interface Plan {
  readonly how: Arrangement;
  readonly mode: BoardMode;
}

export interface Size {
  readonly width: number;
  readonly height: number;
}

export interface Spot {
  readonly screenX: number;
  readonly screenY: number;
}

const WIDE_ARRANGEMENTS: Arrangement[] = ["column", "beside", "below"];

const listStackPlans = (perRow: number) => {
  const createStackPlan = (pageRows: number) => ({ how: "stack" as const, mode: { isTall: true, perRow, pageRows } });
  return map([Infinity, 3, 2], createStackPlan);
};
const createWidePlan = (how: Arrangement) => ({ how, mode: { isTall: false, perRow: 2, pageRows: Infinity } });

export const plansOf = (width: number, height: number): Plan[] =>
  isTall(width, height) ? flatMap([2, 3], listStackPlans) : map(WIDE_ARRANGEMENTS, createWidePlan);

/** Top-left corners of the ledger and the order board round the sea box. */
export const spotsOf = (
  { screenX1, screenY1, screenX0, screenY0 }: ScreenBox,
  ledger: Size,
  orders: Size,
  gap: number,
  how: Arrangement
): [Spot, Spot] => {
  const whenColumn = (): [Spot, Spot] => [
    { screenX: screenX1 + gap, screenY: screenY1 },
    { screenX: screenX1 + gap, screenY: screenY1 - ledger.height - gap },
  ];
  const whenBeside = (): [Spot, Spot] => [
    { screenX: screenX1 + gap, screenY: screenY1 },
    { screenX: screenX1 + ledger.width + 2 * gap, screenY: screenY1 },
  ];
  const whenBelow = (): [Spot, Spot] => [
    { screenX: screenX0, screenY: screenY0 - gap },
    { screenX: screenX0 + ledger.width + gap, screenY: screenY0 - gap },
  ];
  const whenStack = (): [Spot, Spot] => {
    const spot = {
      screenX: (screenX0 + screenX1) / 2 - Math.max(ledger.width, orders.width) / 2,
      screenY: screenY0 - gap,
    };
    return [spot, spot];
  };
  return match(how)
    .with("column", whenColumn)
    .with("beside", whenBeside)
    .with("below", whenBelow)
    .with("stack", whenStack)
    .exhaustive();
};

export const rectangleOf = ({ screenX, screenY }: Spot, { width, height }: Size): ScreenBox => ({
  screenX0: screenX,
  screenX1: screenX + width,
  screenY0: screenY - height,
  screenY1: screenY,
});

export const largest = (sizes: Size[], scale: number): Size => ({
  width: (max(map(sizes, "width")) ?? 0) * scale,
  height: (max(map(sizes, "height")) ?? 0) * scale,
});
