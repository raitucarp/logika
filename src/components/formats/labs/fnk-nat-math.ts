import { filter, find, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { FnkNatFunctionId } from "@/data/schema/function-kinds-lab";

/** f(x) for the four functions on ℕ of the lesson. */
export const applyNat = (id: FnkNatFunctionId, x: number): number =>
  match(id)
    .with("constant", () => 1)
    .with("identity", () => x)
    .with("successor", () => x + 1)
    .with("halfUp", () => (x % 2 === 0 ? x / 2 : (x + 1) / 2))
    .exhaustive();

/** The exact preimage of y: either every argument (`isEverything`), or a finite list of arguments. */
export interface Preimage {
  readonly isEverything: boolean;
  readonly xs: number[];
}

/**
 * Worked out by hand for each function, so it holds for all of ℕ and not only in the window:
 * the constant reaches only 1 (from every x); the identity reaches y from y; the successor reaches
 * y from y − 1 (nothing reaches 0); x/2 or (x + 1)/2 reaches 0 from 0 and every y ≥ 1 from 2y − 1 and 2y.
 */
export const preimageNat = (id: FnkNatFunctionId, y: number): Preimage =>
  match(id)
    .with("constant", () => ({ isEverything: y === 1, xs: [] }))
    .with("identity", () => ({ isEverything: false, xs: [y] }))
    .with("successor", () => ({ isEverything: false, xs: y >= 1 ? [y - 1] : [] }))
    .with("halfUp", () => ({ isEverything: false, xs: y === 0 ? [0] : [2 * y - 1, 2 * y] }))
    .exhaustive();

export type ValueStatus = "hit" | "outside" | "miss";

export interface NatValue {
  readonly y: number;
  readonly status: ValueStatus;
  /** Arguments inside the window whose value is y. */
  readonly inWindow: number[];
  readonly preimage: Preimage;
}

export interface NatWindow {
  /** Arrows x → f(x) for x in the window; `isInside` is false when f(x) lies right of the window. */
  readonly arrows: { x: number; y: number; isInside: boolean }[];
  readonly values: NatValue[];
  /** First value of the window nothing reaches (a witness against surjectivity), if any. */
  readonly miss: NatValue | undefined;
  /** First value reached twice from inside the window (a witness against injectivity), if any. */
  readonly collide: NatValue | undefined;
}

/** The finite window 0, …, n − 1 of arguments and of values. */
export function natWindow(id: FnkNatFunctionId, n: number): NatWindow {
  const xs = range(0, n);
  const arrows = map(xs, (x) => ({ x, y: applyNat(id, x), isInside: applyNat(id, x) < n }));
  const values = map(xs, (y): NatValue => {
    const preimage = preimageNat(id, y);
    const inWindow = filter(arrows, (a) => a.y === y).map(({ x }) => x);
    const isReached = preimage.isEverything || preimage.xs.length > 0;
    const reachedStatus: ValueStatus = inWindow.length > 0 ? "hit" : "outside";
    const status = isReached ? reachedStatus : "miss";
    return { y, status, inWindow, preimage };
  });
  return {
    arrows,
    values,
    miss: find(values, { status: "miss" }),
    collide: find(values, ({ inWindow }) => inWindow.length > 1),
  };
}
