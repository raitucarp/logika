import { filter, map, maxBy, range, uniqBy } from "lodash-es";
import { add, div, frac, int, lt, neg, sign, sub, type Frac } from "./cut-frac";
import { addReal, approxReal, cmpQ, cmpReal, isRational, mulReal, negReal, rat, type Real } from "./cut-real";
import { between, findFrac } from "./cut-set";

/** q is in the cut of x (submerged under the level x). */
export const under = (q: Frac, x: Real) => cmpQ(q, x) < 0;

/** The union of the cuts of finitely many levels is the cut of the highest one. */
export const highest = (xs: Real[]): Real | null => maxBy(xs, approxReal) ?? null;

/**
 * Members of the cut of r to take apart, nicest first: just below r in tenths, then further down. Each is checked
 * exactly to lie under r.
 */
export function samples(r: Real, count = 4): Frac[] {
  const top = Math.ceil(approxReal(r) * 10);
  const tries = map([5, 1, 3, 10, 15, 20], (s) => frac(top - s, 10));
  return uniqBy(filter(tries, (t) => under(t, r)), ({ p, q }) => `${p}/${q}`).slice(0, count);
}

/** α + β: the member t taken apart as p + q with p under a and q under b. */
export function splitSum(t: Frac, a: Real, b: Real): { p: Frac; q: Frac } | null {
  const lo = approxReal(rat(t)) - approxReal(b);
  const p = findFrac(lo, approxReal(a), (c) => under(c, a) && under(sub(t, c), b));
  return p ? { p, q: sub(t, p) } : null;
}

/** −α = {p − q : p < 0, q ∉ α}: the member t taken apart as p − q with p < 0 and q a dry mark of a. */
export function splitNeg(t: Frac, a: Real): { p: Frac; q: Frac } | null {
  const q = findFrac(approxReal(a) - 1e-9, -approxReal(rat(t)), (c) => !under(c, a) && sign(add(t, c)) < 0);
  return q ? { p: add(t, q), q } : null;
}

/**
 * α × β for levels a, b ≥ 0: a member t ≥ 0 taken apart as p × q with 0 ≤ p under a and 0 ≤ q under b; a negative
 * member comes from 0_ℝ (returns null parts).
 */
export function splitTimes(t: Frac, a: Real, b: Real): { p: Frac; q: Frac } | null {
  if (sign(t) < 0) return null;
  if (sign(t) === 0) return under(int(0), a) && under(int(0), b) ? { p: int(0), q: int(0) } : null;
  const lo = approxReal(rat(t)) / Math.max(1e-9, approxReal(b));
  const p = findFrac(lo, approxReal(a), (c) => sign(c) > 0 && under(c, a) && under(div(t, c), b));
  return p ? { p, q: div(t, p) } : null;
}

export const sumLevel = addReal;
export const negLevel = negReal;
/** The product of two non-negative levels; 0 when either is 0 (then the product is 0_ℝ). */
export const timesLevel = (a: Real, b: Real) => mulReal(a, b);
export const nonNegative = (x: Real) => cmpReal(x, rat(int(0))) >= 0;

/** The edge −a stays out of −α when a is a fraction: it would need p = 0. */
export const negEdge = (a: Real): Frac | null => (isRational(a) ? neg(a.a) : null);

/** The first flood of an endless run that already covers q (q < a_k), or null if none of the listed ones do. */
export const coveringStep = (q: Frac, steps: Frac[]) => {
  const k = range(steps.length).find((i) => lt(q, steps[i]));
  return k === undefined ? null : { k, a: steps[k] };
};

/**
 * Whether β is an upper bound of the floods: if not, a flood α above it and a mark r in α but not in β; if it is
 * but lies above λ, a mark r in β but not in λ (so λ is smaller). `lambda` is the union's level.
 */
export function judgeBeta(beta: Real, floods: Real[], lambda: Real) {
  const over = floods.find((x) => cmpReal(x, beta) > 0);
  if (over) {
    const r = isRational(beta) ? beta.a : between(beta, over);
    return { kind: "notBound" as const, alpha: over, r };
  }
  if (cmpReal(beta, lambda) === 0) return { kind: "equal" as const, alpha: null, r: null };
  return { kind: "above" as const, alpha: null, r: isRational(lambda) ? lambda.a : between(lambda, beta) };
}
