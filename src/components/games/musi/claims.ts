import { qadd, qmul, showDecimal, showDigits, type Q } from "./numbers";
import { cutHas, rootText } from "./realcheck";
import { claimRight } from "./rules";
import { fill } from "./text";
import type { Labels, Spec, Stop } from "./types";

/**
 * Judges a claim "this is the highest mark of 10^-exp below √s" and says why
 * a wrong one is wrong, with the exact square that both banks agree on.
 */
export function claimText(spec: Spec, labels: Labels, stop: Stop, x: Q) {
  const s = spec.square ?? 2;
  if (claimRight(spec, stop, x)) return { right: true, text: labels.claimGood };
  const exp = stop.kind === "best" ? stop.exp : 1;
  const unit: Q = [1, 10 ** exp];
  const sq = (q: Q) => showDecimal(qmul(q, q));
  const dec = (q: Q) => showDecimal(q, exp);
  const vars = { s, root: rootText(s), unit: showDigits(1, exp) };
  if (!cutHas(s, x)) return { right: false, text: fill(labels.claimHigh, { ...vars, x: dec(x), sq: sq(x) }) };
  const next = qadd(x, unit);
  if (cutHas(s, next)) return { right: false, text: fill(labels.claimLow, { ...vars, x: dec(x), next: dec(next), sq: sq(next) }) };
  return { right: false, text: fill(labels.claimGrid, { ...vars, x: dec(x) }) };
}
