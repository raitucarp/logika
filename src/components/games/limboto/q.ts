/**
 * Exact fractions for the gauge post of Lake Limboto. Every mark on a post
 * is a fraction n/d kept in lowest terms with d > 0, so equality is plain
 * equality of numerator and denominator. The numbers stay small here
 * (denominators up to a few thousand), well inside exact double integers.
 */

export interface Q {
  n: number;
  d: number;
}

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** The fraction n/d in lowest terms. */
export function q(n: number, d = 1): Q {
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d) || 1;
  return { n: (s * n) / g + 0, d: (s * d) / g };
}

export const ZERO = q(0);

/** Reads "3/2", "-1/2" or "2" (a Unicode minus is accepted too). */
export function parseQ(text: string): Q {
  const [a, b] = text.trim().replace("−", "-").split("/");
  return q(Number(a), b === undefined ? 1 : Number(b));
}

export const addQ = (x: Q, y: Q) => q(x.n * y.d + y.n * x.d, x.d * y.d);
export const subQ = (x: Q, y: Q) => q(x.n * y.d - y.n * x.d, x.d * y.d);
export const mulQ = (x: Q, y: Q) => q(x.n * y.n, x.d * y.d);
export const cmpQ = (x: Q, y: Q) => Math.sign(x.n * y.d - y.n * x.d);
export const eqQ = (x: Q, y: Q) => x.n === y.n && x.d === y.d;
export const numQ = (x: Q) => x.n / x.d;

/** A fraction as written on the post: "3/2", "−1/2", "2". */
export const showQ = (x: Q) => `${x.n < 0 ? "−" : ""}${Math.abs(x.n)}${x.d === 1 ? "" : `/${x.d}`}`;
