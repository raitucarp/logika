import { constant, filter, find, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { FunctionKindNatFunctionId } from "@/data/schema/function-kinds-lab";

interface Arrow {
  y: number;
}

interface ReadXInput {
  x: number;
}

/** f(x) for the four functions on ℕ of the lesson. */
export const applyNat = (id: FunctionKindNatFunctionId, x: number): number => {
  const whenHalvingUp = () => (x % 2 === 0 ? x / 2 : (x + 1) / 2);
  return match(id)
    .with("constant", constant(1))
    .with("identity", constant(x))
    .with("successor", constant(x + 1))
    .with("halfUp", whenHalvingUp)
    .exhaustive();
};

/** The exact preimage of y: either every argument (`isEverything`), or a finite list of arguments. */
export interface Preimage {
  readonly isEverything: boolean;
  readonly xValues: number[];
}

/**
 * Worked out by hand for each function, so it holds for all of ℕ and not only in the window:
 * the constant reaches only 1 (from every x); the identity reaches y from y; the successor reaches
 * y from y − 1 (nothing reaches 0); x/2 or (x + 1)/2 reaches 0 from 0 and every y ≥ 1 from 2y − 1 and 2y.
 */
export const preimageNat = (id: FunctionKindNatFunctionId, y: number): Preimage => {
  const whenConstant = () => ({ isEverything: y === 1, xValues: [] });
  const whenIdentity = () => ({ isEverything: false, xValues: [y] });
  const whenSuccessor = () => ({ isEverything: false, xValues: y >= 1 ? [y - 1] : [] });
  const whenHalvingUpPreimage = () => ({ isEverything: false, xValues: y === 0 ? [0] : [2 * y - 1, 2 * y] });
  return match(id)
    .with("constant", whenConstant)
    .with("identity", whenIdentity)
    .with("successor", whenSuccessor)
    .with("halfUp", whenHalvingUpPreimage)
    .exhaustive();
};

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

const readX = ({ x }: ReadXInput) => x;
const isLengthAboveOne = ({ inWindow }: NatValue) => inWindow.length > 1;

/** The finite window 0, …, n − 1 of arguments and of values. */
export function natWindow(id: FunctionKindNatFunctionId, windowSize: number): NatWindow {
  const xValues = range(0, windowSize);
  const createArrow = (x: number) => ({ x, y: applyNat(id, x), isInside: applyNat(id, x) < windowSize });
  const arrows = map(xValues, createArrow);
  const createValue = (y: number): NatValue => {
    const preimage = preimageNat(id, y);
    const pointsToValue = (arrow: Arrow) => arrow.y === y;
    const inWindow = filter(arrows, pointsToValue).map(readX);
    const isReached = preimage.isEverything || preimage.xValues.length > 0;
    const reachedStatus: ValueStatus = inWindow.length > 0 ? "hit" : "outside";
    const status = isReached ? reachedStatus : "miss";
    return { y, status, inWindow, preimage };
  };
  const values = map(xValues, createValue);
  return {
    arrows,
    values,
    miss: find(values, { status: "miss" }),
    collide: find(values, isLengthAboveOne),
  };
}
