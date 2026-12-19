/** Exact fractions for the cuts labs: p/q with q > 0 and no common factor (0 is 0/1). */
export interface Frac {
  readonly p: number;
  readonly q: number;
}

const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));

/** The fraction p/q in lowest terms with a positive denominator (q ≠ 0). */
export function frac(p: number, q = 1): Frac {
  const g = gcd(p, q) || 1;
  const s = q < 0 ? -1 : 1;
  return { p: (s * p) / g + 0, q: (s * q) / g };
}

export const ZERO = frac(0);
export const int = (n: number) => frac(n);

export const add = ({ p, q }: Frac, y: Frac) => frac(p * y.q + y.p * q, q * y.q);
export const neg = ({ p, q }: Frac) => frac(-p, q);
export const sub = (x: Frac, y: Frac) => add(x, neg(y));
export const mul = ({ p, q }: Frac, y: Frac) => frac(p * y.p, q * y.q);
/** x / y (y ≠ 0). */
export const div = ({ p, q }: Frac, y: Frac) => frac(p * y.q, q * y.p);

/** −1, 0 or 1 as x is below, at or above y. */
export const cmp = ({ p, q }: Frac, y: Frac) => Math.sign(p * y.q - y.p * q);
export const sign = ({ p }: Frac) => Math.sign(p);
export const lt = (x: Frac, y: Frac) => cmp(x, y) < 0;
export const same = (x: Frac, y: Frac) => cmp(x, y) === 0;
export const approx = ({ p, q }: Frac) => p / q;

/** A whole number with a true minus sign. */
export const signed = (v: number) => (v < 0 ? `−${-v}` : String(v));

/** Plain text of a fraction: 3/2, −1/2, 2, 0. */
export const fracText = ({ q, p }: Frac) => (q === 1 ? signed(p) : `${signed(p)}/${q}`);

/** k/d written with the denominator d kept (1414/1000), or as a whole number when d divides k. */
export const markText = (k: number, d: number) => (k % d === 0 ? signed(k / d) : `${signed(k)}/${d}`);

/** Reads "p/q", "p", "−p/q" or "-p/q" typed by a learner (null when it is not a fraction). */
export function parseFrac(raw: string): Frac | null {
  const m = raw.replace(/\s+/g, "").replace(/−/g, "-").match(/^(-?\d{1,7})(?:\/(\d{1,7}))?$/);
  if (!m) return null;
  const q = m[2] === undefined ? 1 : Number(m[2]);
  return q === 0 ? null : frac(Number(m[1]), q);
}
