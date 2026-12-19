import { find, range } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Exact fractions on the bamboo ruler, kept as BigInt pairs so squares of
 * large numerators and denominators never round. A "gap point" is either √2
 * (no fraction sits there) or a fraction c; the ruler's set is always "every
 * mark below the gap point": {p ∈ ℚ : p² < 2 or p < 0}, or {p ∈ ℚ : p < c}.
 */

export interface Frac {
  readonly p: bigint;
  /** Always positive. */
  readonly q: bigint;
}

export type GapPoint = { readonly kind: "root2" } | { readonly kind: "frac"; readonly at: Frac };

/** "7/5", "-3/2" or "2" (claims keep their unreduced form, e.g. "12/8"). */
export function parseFrac(id: string): Frac {
  const [a, b] = id.split("/");
  return { p: BigInt(a.trim()), q: BigInt((b ?? "1").trim()) };
}

export const idOf = ({ q, p }: Frac) => (q === 1n ? `${p}` : `${p}/${q}`);

/** The id as written on the ruler (with a true minus sign). */
export const shownFrac = (id: string) => id.replace("-", "−");

export const cmp = ({ p, q }: Frac, otherFraction: Frac) => {
  const d = p * otherFraction.q - otherFraction.p * q;
  return match(d)
    .when(() => d > 0n, () => 1)
    .when(() => d < 0n, () => -1)
    .otherwise(() => 0);
};

export const valueOf = ({ p, q }: Frac) => Number(p) / Number(q);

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
export const isBelow = (gapPoint: GapPoint, fraction: Frac) =>
  gapPoint.kind === "root2" ? fraction.p < 0n || fraction.p * fraction.p < 2n * fraction.q * fraction.q : cmp(fraction, gapPoint.at) < 0;

/** The smallest numerator p with p/q above the point (strictly). */
const firstAbove = (gapPoint: GapPoint, q: bigint) =>
  gapPoint.kind === "root2" ? isqrt(2n * q * q) + 1n : floorDiv(gapPoint.at.p * q, gapPoint.at.q) + 1n;

/** Largest denominator searched for the simplest fraction between two points. */
const SEARCH = 20000;

/**
 * The simplest fraction (smallest denominator) strictly between two points
 * `lo` < `hi`. Between two different points of the line there is always one
 * (the rationals are dense), so the search only stops early if the points
 * are absurdly close.
 */
export function simplestBetween(gapPoint: GapPoint, otherGapPoint: GapPoint): Frac | null {
  const q = find(range(1, SEARCH), (index) => isBelow(otherGapPoint, { p: firstAbove(gapPoint, BigInt(index)), q: BigInt(index) }));
  return q === undefined ? null : { p: firstAbove(gapPoint, BigInt(q)), q: BigInt(q) };
}

export const point = (fraction: Frac): GapPoint => ({ kind: "frac", at: fraction });

/** p² and 2q², the tile counts of the measuring test (as text, exact). */
export const squares = ({ p, q }: Frac) => ({ sq: p * p, twice: 2n * q * q });
