import { join, map } from "lodash-es";
import type { RationalNotation } from "@/data/schema/rationals-lab";
import { fill } from "./inverse-math-text";
import { simplest, writeNumber, type RationalPair } from "./rational-math";

const slots = ({ numerator, denominator }: RationalPair) => ({
  a: writeNumber(numerator),
  b: writeNumber(denominator),
});

/** Writers of pairs, classes and fractions in the topic's notation (KaTeX inside `$…$`, plain on the stage). */
export function rationalWriters(notation: RationalNotation) {
  const pair = (pair: RationalPair) => fill(notation.pair, slots(pair));
  const classText = (pair: RationalPair) => fill(notation.equivalenceClass, slots(pair));
  const fraction = (pair: RationalPair) => fill(notation.fraction, slots(pair));
  /** A class by its simplest member: an integer shows as itself, any other as a fraction. */
  const value = (pair: RationalPair) => {
    const simplestPair = simplest(pair);
    return simplestPair.denominator === 1 ? writeNumber(simplestPair.numerator) : fraction(simplestPair);
  };
  const stagePair = (pair: RationalPair) => fill(notation.stagePair, slots(pair));
  const stageValue = (pair: RationalPair) => {
    const simplestPair = simplest(pair);
    return simplestPair.denominator === 1
      ? writeNumber(simplestPair.numerator)
      : fill(notation.stageFraction, slots(simplestPair));
  };
  const pairs = (list: RationalPair[]) => join(map(list, pair), ", ");
  return { pair, classText, fraction, value, stagePair, stageValue, pairs };
}

export type RationalWriters = ReturnType<typeof rationalWriters>;

/** Wraps KaTeX in `$…$` for RichMathText. */
export const tex = (formula: string) => `$${formula}$`;
