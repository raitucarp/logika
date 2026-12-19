import { sortBy } from "lodash-es";

/** An exact fraction n/d, always reduced, with d > 0 (an integer has d = 1). */
export interface Frac {
  readonly n: number;
  readonly d: number;
}

/** Greatest common divisor of |x| and |y| (gcd(0, 0) = 0). */
export const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

/** n/d reduced, its denominator made positive (d ≠ 0); −0 is written 0. */
export function frac(n: number, d = 1): Frac {
  const g = gcd(n, d) || 1;
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g + 0, d: (s * d) / g };
}

export const int = (n: number): Frac => frac(n, 1);
export const addF = ({ n, d }: Frac, y: Frac) => frac(n * y.d + y.n * d, d * y.d);
export const mulF = ({ n, d }: Frac, y: Frac) => frac(n * y.n, d * y.d);
export const negF = ({ n, d }: Frac) => frac(-n, d);
/** 1/x for x ≠ 0. */
export const invF = ({ d, n }: Frac) => frac(d, n);
export const eqF = ({ n, d }: Frac, y: Frac) => n === y.n && d === y.d;
/** x ≤ y, compared exactly by cross-multiplying (both denominators are positive). */
export const leqF = ({ n, d }: Frac, y: Frac) => n * y.d <= y.n * d;
/** Residue of x modulo m, in 0 … m − 1. */
export const modN = (x: number, m: number) => ((x % m) + m) % m;

/** A number with a true minus sign. */
export const writeInt = (v: number) => (v < 0 ? `−${-v}` : String(v));

/** A fraction as text: an integer as itself, otherwise n/d, e.g. −3/2. */
export const writeFrac = ({ d, n }: Frac) => (d === 1 ? writeInt(n) : `${writeInt(n)}/${d}`);

/** The same as a factor or summand inside a longer expression: negatives and fractions in brackets. */
export const writeTerm = (x: Frac) => (x.n < 0 || x.d !== 1 ? `(${writeFrac(x)})` : writeFrac(x));

/** Order in which a window is searched for a witness: 0 first, then by size, the positive one before its twin. */
export const bySearch = <T>(list: T[], of: (t: T) => Frac) => sortBy(list, [(t) => Math.abs(of(t).n / of(t).d), (t) => (of(t).n < 0 ? 1 : 0)]);
