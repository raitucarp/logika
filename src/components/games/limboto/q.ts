/**
 * Exact fractions for the gauge post of Lake Limboto. Every mark on a post
 * is a fraction n/d kept in lowest terms with d > 0, so equality is plain
 * equality of numerator and denominator. The numbers stay small here
 * (denominators up to a few thousand), well inside exact double integers.
 */

export interface Q {
  readonly n: number;
  readonly d: number;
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

export const addQ = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.d + otherRational.n * d, d * otherRational.d);
export const subQ = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.d - otherRational.n * d, d * otherRational.d);
export const mulQ = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.n, d * otherRational.d);
export const cmpQ = ({ n, d }: Q, otherRational: Q) => Math.sign(n * otherRational.d - otherRational.n * d);
export const eqQ = ({ n, d }: Q, otherRational: Q) => n === otherRational.n && d === otherRational.d;
export const numQ = ({ n, d }: Q) => n / d;

/** A fraction as written on the post: "3/2", "−1/2", "2". */
export const showQ = ({ n, d }: Q) => `${n < 0 ? "−" : ""}${Math.abs(n)}${d === 1 ? "" : `/${d}`}`;
