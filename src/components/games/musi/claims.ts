import { qadd, qmul, showDecimal, showDigits, type Rational } from "./numbers";
import { cutHas, rootText } from "./realcheck";
import { claimRight } from "./rules";
import { fill } from "./text";
import type { Labels, Specification, Stop } from "./types";

/**
 * Judges a claim "this is the highest mark of 10^-exp below √s" and says why
 * a wrong one is wrong, with the exact square that both banks agree on.
 */
export function claimText(specification: Specification, labels: Labels, stop: Stop, rational: Rational) {
  const { claimGood, claimHigh, claimLow, claimGrid } = labels;
  const square = specification.square ?? 2;
  if (claimRight(specification, stop, rational)) return { isRight: true, text: claimGood };
  const exponent = stop.kind === "best" ? stop.exponent : 1;
  const unit: Rational = [1, 10 ** exponent];
  const otherSquare = (otherRational: Rational) => showDecimal(qmul(otherRational, otherRational));
  const decrement = (otherRational: Rational) => showDecimal(otherRational, exponent);
  const variables = { s: square, root: rootText(square), unit: showDigits(1, exponent) };
  if (!cutHas(square, rational))
    return {
      isRight: false,
      text: fill(claimHigh, { ...variables, x: decrement(rational), sq: otherSquare(rational) }),
    };
  const next = qadd(rational, unit);
  if (cutHas(square, next))
    return {
      isRight: false,
      text: fill(claimLow, { ...variables, x: decrement(rational), next: decrement(next), sq: otherSquare(next) }),
    };
  return { isRight: false, text: fill(claimGrid, { ...variables, x: decrement(rational) }) };
}
