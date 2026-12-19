import { match } from "ts-pattern";
/**
 * Exact fractions for the game (small numbers only): a value is a pair
 * [n, d] with d > 0 in lowest terms, so equal values have equal pairs.
 */

export type Q = readonly [number, number];

export const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));

/** Lowest terms with a positive denominator (0 is [0, 1]). */
export function norm(q: readonly [number, number]): Q {
  const sign = q[1] < 0 ? -1 : 1;
  const g = gcd(q[0], q[1]) || 1;
  return [(sign * q[0]) / g + 0, Math.abs(q[1]) / g];
}

export const qadd = (rational: Q, otherRational: Q): Q => norm([rational[0] * otherRational[1] + otherRational[0] * rational[1], rational[1] * otherRational[1]]);
export const qmul = (rational: Q, otherRational: Q): Q => norm([rational[0] * otherRational[0], rational[1] * otherRational[1]]);
export const qneg = (rational: Q): Q => norm([-rational[0], rational[1]]);
export const qcmp = (rational: Q, otherRational: Q) => Math.sign(rational[0] * otherRational[1] - otherRational[0] * rational[1]);
export const qeq = (rational: Q, otherRational: Q) => qcmp(rational, otherRational) === 0;
export const isInt = (rational: Q) => norm(rational)[1] === 1;

/** The largest whole r with r² ≤ n (n ≥ 0, below 2⁵³). */
export function isqrt(n: number): number {
  const r = Math.floor(Math.sqrt(n));
  const down = (k: number): number => (k * k > n ? down(k - 1) : k);
  const up = (k: number): number => ((k + 1) * (k + 1) <= n ? up(k + 1) : k);
  return up(down(r));
}

/** A whole number with a true minus sign. */
export const showInt = (n: number) => (n < 0 ? `−${-n}` : String(n));

/** A fraction as written on a sign: "3/4", "−1/8", or a whole number. */
export const showFrac = (rational: Q) => (rational[1] === 1 ? showInt(rational[0]) : `${showInt(rational[0])}/${rational[1]}`);

/** Number of decimal places that write q exactly (null when it never ends). */
export function places(rational: Q): number | null {
  const strip = (d: number, k: number): number | null => match(d)
    .when(() => d === 1, () => k)
    .when(() => d % 10 === 0, () => strip(d / 10, k + 1))
    .when(() => d % 2 === 0, () => strip(d / 2, k + 1))
    .when(() => d % 5 === 0, () => strip(d / 5, k + 1))
    .otherwise(() => null);
  return strip(norm(rational)[1], 0);
}

/** A whole count of 10^-k written with a decimal comma: 141, 2 → "1,41". */
export function showDigits(units: number, k: number) {
  const isNegative = units < 0;
  const s = String(Math.abs(units)).padStart(k + 1, "0");
  const body = k === 0 ? s : `${s.slice(0, s.length - k)},${s.slice(s.length - k)}`;
  return isNegative ? `−${body}` : body;
}

/** A terminating fraction with a decimal comma, at least `min` places: 7/5 → "1,4". */
export function showDecimal(rational: Q, min = 0) {
  const k = Math.max(min, places(rational) ?? 6);
  return showDigits(Math.round((rational[0] * 10 ** k) / rational[1]), k);
}
