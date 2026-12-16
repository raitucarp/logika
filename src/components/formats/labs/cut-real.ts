import { match } from "ts-pattern";
import type { CutValue } from "@/data/schema/cuts-lab";
import { ZERO, add, approx, cmp, frac, fracText, mul, neg, sign, sub, type Frac } from "./cut-frac";

/**
 * A level of the gauge: a + b√n with a, b fractions and n ≥ 2 not a square (b = 0 for a fraction). Every level
 * the labs use lives in one such field (all with the same n), so sums, negatives and products stay exact.
 */
export interface Real {
  a: Frac;
  b: Frac;
  n: number;
}

export const rat = (a: Frac): Real => ({ a, b: ZERO, n: 1 });
export const isRational = (x: Real) => sign(x.b) === 0;

/** A level read from the topic's words: `rat` plus `surd` (p/q)√n, both optional. */
export const fromValue = (v: CutValue): Real => ({
  a: v.rat ? frac(v.rat.p, v.rat.q) : ZERO,
  b: v.surd ? frac(v.surd.p, v.surd.q) : ZERO,
  n: v.surd?.n ?? 1,
});

export const approxReal = (x: Real) => approx(x.a) + approx(x.b) * Math.sqrt(x.n);

/**
 * −1, 0 or 1 as the fraction q lies below, on or above the level x, decided exactly: with t = q − a,
 * q < a + b√n means t < 0 or t² < b²n when b > 0, and t < 0 with t² > b²n when b < 0.
 */
export function cmpQ(q: Frac, x: Real): number {
  const t = sub(q, x.a);
  if (isRational(x)) return sign(t);
  const tt = mul(t, t);
  const bb = mul(mul(x.b, x.b), frac(x.n));
  return sign(x.b) > 0 ? (sign(t) < 0 ? -1 : cmp(tt, bb)) : sign(t) >= 0 ? 1 : cmp(bb, tt);
}

/** The radical shared by x and y (1 when both are fractions). */
const rootOf = (x: Real, y: Real) => (isRational(x) ? y.n : x.n);

export const addReal = (x: Real, y: Real): Real => ({ a: add(x.a, y.a), b: add(x.b, y.b), n: rootOf(x, y) });
export const negReal = (x: Real): Real => ({ a: neg(x.a), b: neg(x.b), n: x.n });
/** (a + b√n)(c + d√n) = (ac + bdn) + (ad + bc)√n. */
export const mulReal = (x: Real, y: Real): Real => {
  const n = rootOf(x, y);
  const b = add(mul(x.a, y.b), mul(x.b, y.a));
  return { a: add(mul(x.a, y.a), mul(mul(x.b, y.b), frac(n))), b, n: sign(b) === 0 ? 1 : n };
};

/** −1, 0 or 1 as x is below, equal to or above y (exact when one of them is a fraction or both share n). */
export function cmpReal(x: Real, y: Real): number {
  const d = addReal(x, negReal(y));
  return isRational(d) ? sign(d.a) : -cmpQ(ZERO, d);
}

/** The surd part: √2, 2√2, (1/2)√2. */
const surdText = (b: Frac, n: number) =>
  match(b)
    .with({ p: 1, q: 1 }, () => `√${n}`)
    .when((v) => v.q === 1, (v) => `${v.p}√${n}`)
    .otherwise((v) => `(${v.p}/${v.q})√${n}`);

/** Plain text of a level: 1/2, √2, −√2, 1 + √2, 1 − √2, 2√2. */
export function realText(x: Real): string {
  if (isRational(x)) return fracText(x.a);
  const bAbs = sign(x.b) < 0 ? neg(x.b) : x.b;
  const s = surdText(bAbs, x.n);
  if (sign(x.a) === 0) return sign(x.b) < 0 ? `−${s}` : s;
  return `${fracText(x.a)} ${sign(x.b) < 0 ? "−" : "+"} ${s}`;
}

/** A level as a factor or summand: negatives and two-term levels in brackets, e.g. (−1/2), (1 + √2). */
export const realTerm = (x: Real) => {
  const t = realText(x);
  return /^−|\s/.test(t) ? `(${t})` : t;
};
