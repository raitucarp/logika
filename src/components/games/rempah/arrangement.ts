import { flatMap, map, max } from "lodash-es";
import { match } from "ts-pattern";
import { isTall, type ScreenBox } from "./frame";
import type { BoardMode } from "./scene";

/** Where the ledger and the order board can hang round the sea, and the boxes they take there. */

export type Arrangement = "column" | "beside" | "below" | "stack";

export interface Plan {
  readonly how: Arrangement;
  readonly mode: BoardMode;
}

export interface Size {
  readonly w: number;
  readonly h: number;
}

export interface Spot {
  readonly sx: number;
  readonly sy: number;
}

const WIDE_ARRANGEMENTS: Arrangement[] = ["column", "beside", "below"];

export const plansOf = (width: number, height: number): Plan[] =>
  isTall(width, height)
    ? flatMap([2, 3], (perRow) => map([Infinity, 3, 2], (pageRows) => ({ how: "stack" as const, mode: { isTall: true, perRow, pageRows } })))
    : map(WIDE_ARRANGEMENTS, (how) => ({ how, mode: { isTall: false, perRow: 2, pageRows: Infinity } }));

/** Top-left corners of the ledger and the order board round the sea box. */
export const spotsOf = ({ sx1, sy1, sx0, sy0 }: ScreenBox, ledger: Size, orders: Size, gap: number, how: Arrangement): [Spot, Spot] =>
  match(how)
    .with("column", (): [Spot, Spot] => [{ sx: sx1 + gap, sy: sy1 }, { sx: sx1 + gap, sy: sy1 - ledger.h - gap }])
    .with("beside", (): [Spot, Spot] => [{ sx: sx1 + gap, sy: sy1 }, { sx: sx1 + ledger.w + 2 * gap, sy: sy1 }])
    .with("below", (): [Spot, Spot] => [{ sx: sx0, sy: sy0 - gap }, { sx: sx0 + ledger.w + gap, sy: sy0 - gap }])
    .with("stack", (): [Spot, Spot] => {
      const spot = { sx: (sx0 + sx1) / 2 - Math.max(ledger.w, orders.w) / 2, sy: sy0 - gap };
      return [spot, spot];
    })
    .exhaustive();

export const rectOf = ({ sx, sy }: Spot, { w, h }: Size): ScreenBox => ({ sx0: sx, sx1: sx + w, sy0: sy - h, sy1: sy });

export const largest = (sizes: Size[], k: number): Size => ({ w: (max(map(sizes, "w")) ?? 0) * k, h: (max(map(sizes, "h")) ?? 0) * k });
