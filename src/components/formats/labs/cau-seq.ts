import { map, memoize, range, reduce } from "lodash-es";
import { match } from "ts-pattern";
import type { CauSeqData } from "@/data/schema/cauchy-lab";
import { ONE, ZERO, add, isqrt, mul, pow10, rat, ratOf, sub, type Rat } from "./cau-rat";

/** Where a sequence hones in: a rational, √2, or nowhere (it is not Cauchy). */
export type CauLimit = { at: "rat"; v: Rat } | { at: "sqrt2" } | { at: "none" };

/** ⌊10ⁿ√2⌋/10ⁿ: √2 cut off after n decimals (1, 1.4, 1.41, 1.414, …). */
export const decimalsOf = memoize((n: number): Rat => rat(isqrt(2n * pow10(2 * n)), pow10(n)));

/** Newton's tuning of √2 from above: x₀ = 2, x_{n+1} = x_n/2 + 1/x_n = 2, 3/2, 17/12, 577/408, … */
export const newtonOf = memoize((n: number): Rat => {
  if (n === 0) return rat(2);
  const x = newtonOf(n - 1);
  return rat(x.n * x.n + 2n * x.d * x.d, 2n * x.n * x.d);
});

/** The last Newton term worth computing for a promise (later ones have thousands of digits). */
const NEWTON_CAP = 12;

/** 1 + 1/2 + … + 1/(n + 1). */
export const harmonicOf = memoize((n: number): Rat => (n === 0 ? ONE : add(harmonicOf(n - 1), rat(1, n + 1))));

/** The n-th term f(n) of a sequence. */
export function term(s: CauSeqData, n: number): Rat {
  const value = s.value ? ratOf(s.value) : ZERO;
  return match(s.kind)
    .with("constant", () => value)
    .with("decimals", () => decimalsOf(n))
    .with("decimalsAbove", () => add(decimalsOf(n), rat(1, pow10(n))))
    .with("decimalsShifted", () => (n === 0 ? value : decimalsOf(n)))
    .with("newton", () => newtonOf(n))
    .with("inverseSquare", () => rat(1, (n + 1) * (n + 1)))
    .with("signedHarmonic", () => rat(n % 2 === 0 ? 1 : -1, n + 1))
    .with("alternating", () => rat(n % 2))
    .with("harmonic", () => {
      // Fill the memo from below so a long jump never recurses deeply.
      reduce(range(0, n, 256), (_, k) => harmonicOf(k), ZERO);
      return harmonicOf(n);
    })
    .exhaustive();
}

export const terms = (s: CauSeqData, last: number) => map(range(0, last + 1), (n) => term(s, n));

export function limitOf(s: CauSeqData): CauLimit {
  return match(s.kind)
    .with("constant", () => ({ at: "rat", v: s.value ? ratOf(s.value) : ZERO }) as CauLimit)
    .with("decimals", "decimalsAbove", "decimalsShifted", "newton", () => ({ at: "sqrt2" }) as CauLimit)
    .with("inverseSquare", "signedHarmonic", () => ({ at: "rat", v: ZERO }) as CauLimit)
    .with("alternating", "harmonic", () => ({ at: "none" }) as CauLimit)
    .exhaustive();
}

export const sameLimit = (a: CauLimit, b: CauLimit) =>
  (a.at === "sqrt2" && b.at === "sqrt2") || (a.at === "rat" && b.at === "rat" && a.v.n === b.v.n && a.v.d === b.v.d);

/**
 * An upper bound t(ℓ) on |f(n) − L| for every n > ℓ (L the limit), proved once for each kind:
 * decimals: √2 − 10^{−n} < f(n) < √2, so t = 1/10^{ℓ+1} (from above: √2 < f(n) < √2 + 10^{−n}, the same t) · Newton: x_n > √2 and x_n − √2 = (x_n² − 2)/(x_n + √2),
 * where x_n + √2 > 14/5, and the terms come down, so t = 5(x_{ℓ+1}² − 2)/14 · 1/(n+1)²: t = 1/(ℓ+2)² ·
 * (−1)ⁿ/(n+1): t = 1/(ℓ+2) · constants: t = 0. Null for sequences without a limit.
 */
export function tail(s: CauSeqData, ell: number): Rat | null {
  return match(s.kind)
    .with("constant", () => ZERO)
    .with("decimals", "decimalsAbove", "decimalsShifted", () => rat(1, pow10(ell + 1)))
    .with("newton", () => {
      // Past x₁₃ the bound at 13 still holds (x_n − √2 only shrinks), and the terms grow to thousands of digits.
      const x = newtonOf(Math.min(ell, NEWTON_CAP) + 1);
      return mul(rat(5, 14), sub(mul(x, x), rat(2)));
    })
    .with("inverseSquare", () => rat(1, (ell + 2) * (ell + 2)))
    .with("signedHarmonic", () => rat(1, ell + 2))
    .with("alternating", "harmonic", () => null)
    .exhaustive();
}

/**
 * Whether all terms lie on one side of the limit and never reach it (then two terms beyond ℓ are less than t(ℓ)
 * apart; otherwise less than 2·t(ℓ)). Constants count as one-sided: their terms never differ.
 */
export const oneSided = (s: CauSeqData) => s.kind !== "signedHarmonic";

/**
 * The Cauchy promise beyond ℓ: an exact bound B with |f(m) − f(n)| < B for all m, n > ℓ (or = 0 for a constant),
 * so the band of width ε holds forever once B ≤ ε. The sequence 0, 1, 0, 1, … has B = 1 only for ε > 1 (two
 * terms differ by at most 1). Null when nothing can be promised.
 */
export function cauchyBound(s: CauSeqData, ell: number): Rat | null {
  const t = tail(s, ell);
  if (t !== null) return oneSided(s) ? t : mul(rat(2), t);
  return s.kind === "alternating" ? ONE : null;
}

/** Whether the promise B ≤ ε (or, for 0, 1, 0, 1, …, 1 < ε) holds beyond ℓ. */
export function promised(s: CauSeqData, ell: number, eps: Rat): Rat | null {
  const b = cauchyBound(s, ell);
  if (b === null) return null;
  const x = sub(eps, b);
  const ok = s.kind === "alternating" ? x.n > 0n : x.n >= 0n;
  return ok ? b : null;
}
