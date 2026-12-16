import { find, range } from "lodash-es";

/**
 * Exact fractions on the bamboo ruler, kept as BigInt pairs so squares of
 * large numerators and denominators never round. A "gap point" is either √2
 * (no fraction sits there) or a fraction c; the ruler's set is always "every
 * mark below the gap point": {p ∈ ℚ : p² < 2 or p < 0}, or {p ∈ ℚ : p < c}.
 */

export interface Frac {
  p: bigint;
  /** Always positive. */
  q: bigint;
}

export type GapPoint = { kind: "root2" } | { kind: "frac"; at: Frac };

/** "7/5", "-3/2" or "2" (claims keep their unreduced form, e.g. "12/8"). */
export function parseFrac(id: string): Frac {
  const [a, b] = id.split("/");
  return { p: BigInt(a.trim()), q: BigInt((b ?? "1").trim()) };
}

export const idOf = (f: Frac) => (f.q === 1n ? `${f.p}` : `${f.p}/${f.q}`);

/** The id as written on the ruler (with a true minus sign). */
export const shownFrac = (id: string) => id.replace("-", "−");

export const cmp = (a: Frac, b: Frac) => {
  const d = a.p * b.q - b.p * a.q;
  return d > 0n ? 1 : d < 0n ? -1 : 0;
};

export const valueOf = (f: Frac) => Number(f.p) / Number(f.q);

/** ⌊a / b⌋ for b > 0 (BigInt division truncates toward zero). */
const floorDiv = (a: bigint, b: bigint) => (a >= 0n ? a / b : -((-a + b - 1n) / b));

/** Integer square root ⌊√n⌋ by Newton's method from above. */
export function isqrt(n: bigint): bigint {
  const step = (x: bigint): bigint => {
    const y = (x + n / x) / 2n;
    return y >= x ? x : step(y);
  };
  return n < 2n ? n : step(n);
}

/** Is the fraction below the gap point? (For √2: p² < 2q² or p < 0.) */
export const isBelow = (g: GapPoint, f: Frac) =>
  g.kind === "root2" ? f.p < 0n || f.p * f.p < 2n * f.q * f.q : cmp(f, g.at) < 0;

/** The smallest numerator p with p/q above the point (strictly). */
const firstAbove = (g: GapPoint, q: bigint) =>
  g.kind === "root2" ? isqrt(2n * q * q) + 1n : floorDiv(g.at.p * q, g.at.q) + 1n;

/** Largest denominator searched for the simplest fraction between two points. */
const SEARCH = 20000;

/**
 * The simplest fraction (smallest denominator) strictly between two points
 * `lo` < `hi`. Between two different points of the line there is always one
 * (the rationals are dense), so the search only stops early if the points
 * are absurdly close.
 */
export function simplestBetween(lo: GapPoint, hi: GapPoint): Frac | null {
  const q = find(range(1, SEARCH), (k) => isBelow(hi, { p: firstAbove(lo, BigInt(k)), q: BigInt(k) }));
  return q === undefined ? null : { p: firstAbove(lo, BigInt(q)), q: BigInt(q) };
}

export const point = (f: Frac): GapPoint => ({ kind: "frac", at: f });

/** p² and 2q², the tile counts of the measuring test (as text, exact). */
export const squares = (f: Frac) => ({ sq: f.p * f.p, twice: 2n * f.q * f.q });
