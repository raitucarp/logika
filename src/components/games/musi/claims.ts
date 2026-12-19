import { qadd, qmul, showDecimal, showDigits, type Q } from "./numbers";
import { cutHas, rootText } from "./realcheck";
import { claimRight } from "./rules";
import { fill } from "./text";
import type { Labels, Spec, Stop } from "./types";

/**
 * Judges a claim "this is the highest mark of 10^-exp below √s" and says why
 * a wrong one is wrong, with the exact square that both banks agree on.
 */
export function claimText(spec: Spec, labels: Labels, stop: Stop, rational: Q) {
  const { claimGood, claimHigh, claimLow, claimGrid } = labels;
  const square = spec.square ?? 2;
  if (claimRight(spec, stop, rational)) return { isRight: true, text: claimGood };
  const exp = stop.kind === "best" ? stop.exp : 1;
  const unit: Q = [1, 10 ** exp];
  const sq = (otherRational: Q) => showDecimal(qmul(otherRational, otherRational));
  const dec = (otherRational: Q) => showDecimal(otherRational, exp);
  const vars = { s: square, root: rootText(square), unit: showDigits(1, exp) };
  if (!cutHas(square, rational)) return { isRight: false, text: fill(claimHigh, { ...vars, x: dec(rational), sq: sq(rational) }) };
  const next = qadd(rational, unit);
  if (cutHas(square, next)) return { isRight: false, text: fill(claimLow, { ...vars, x: dec(rational), next: dec(next), sq: sq(next) }) };
  return { isRight: false, text: fill(claimGrid, { ...vars, x: dec(rational) }) };
}
