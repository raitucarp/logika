import { padStart, trimEnd } from "lodash-es";

/**
 * Exact rational numbers on BigInt, the only numbers the tuning workshop
 * trusts: every pitch, gap and tolerance is a fraction n/d in lowest terms
 * with d > 0. Floats are used only to place things on screen.
 */

export interface Q {
  n: bigint;
  d: bigint;
}

const babs = (x: bigint) => (x < BigInt(0) ? -x : x);
const gcd = (a: bigint, b: bigint): bigint => (b === BigInt(0) ? babs(a) : gcd(b, a % b));

export function q(n: bigint | number, d: bigint | number = 1): Q {
  const N = BigInt(n);
  const D = BigInt(d);
  const g = gcd(N, D) || BigInt(1);
  const s = D < BigInt(0) ? BigInt(-1) : BigInt(1);
  return { n: (s * N) / g, d: (s * D) / g };
}

/** Reads "3/2", "-1/4", "2" or "1.414". */
export function parse(text: string): Q {
  const t = text.trim();
  if (t.includes("/")) {
    const [a, b] = t.split("/");
    return q(BigInt(a), BigInt(b));
  }
  if (!t.includes(".")) return q(BigInt(t));
  const [whole, frac] = t.split(".");
  const neg = whole.startsWith("-");
  const scale = BigInt(10) ** BigInt(frac.length);
  const body = babs(BigInt(whole)) * scale + BigInt(frac);
  return q(neg ? -body : body, scale);
}

export const ZERO = q(0);
export const add = (a: Q, b: Q) => q(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Q, b: Q) => q(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Q, b: Q) => q(a.n * b.n, a.d * b.d);
export const div = (a: Q, b: Q) => q(a.n * b.d, a.d * b.n);
export const neg = (a: Q) => q(-a.n, a.d);
export const abs = (a: Q) => q(babs(a.n), a.d);
export const cmp = (a: Q, b: Q) => {
  const x = a.n * b.d - b.n * a.d;
  return x > BigInt(0) ? 1 : x < BigInt(0) ? -1 : 0;
};
export const lt = (a: Q, b: Q) => cmp(a, b) < 0;
export const le = (a: Q, b: Q) => cmp(a, b) <= 0;
export const eq = (a: Q, b: Q) => cmp(a, b) === 0;
export const half = (a: Q, b: Q) => div(add(a, b), q(2));
export const pow = (a: Q, k: number): Q => (k <= 0 ? q(1) : mul(a, pow(a, k - 1)));
export const sign = (a: Q) => cmp(a, ZERO);

/** A float for drawing only. */
export const toNum = (a: Q) => Number(a.n) / Number(a.d);

/** Integer square root (floor) of a non-negative BigInt, by Newton's method. */
export function isqrt(v: bigint): bigint {
  if (v < BigInt(2)) return v;
  const step = (x: bigint): bigint => {
    const y = (x + v / x) / BigInt(2);
    return y >= x ? x : step(y);
  };
  return step(v);
}

/** Does the decimal expansion of `a` end (denominator built of 2s and 5s only)? */
function decimalPlaces(a: Q): number | null {
  const strip = (d: bigint, p: bigint, k: number): [bigint, number] => (d % p === BigInt(0) ? strip(d / p, p, k + 1) : [d, k]);
  const [d2, twos] = strip(a.d, BigInt(2), 0);
  const [rest, fives] = strip(d2, BigInt(5), 0);
  return rest === BigInt(1) ? Math.max(twos, fives) : null;
}

export interface FmtOptions {
  style: "frac" | "dec";
  /** Decimal mark ("," in Indonesian). */
  mark: string;
  /** Longest exact decimal; longer or endless ones are rounded to 4 places and marked “≈”. */
  maxPlaces?: number;
}

const MINUS = "−";

/** Writes a decimal with `places` digits (rounded half up), trailing zeros dropped. */
function decimal(n: bigint, d: bigint, places: number, mark: string) {
  const scale = BigInt(10) ** BigInt(places);
  const digits = (n * scale * BigInt(2) + d) / (BigInt(2) * d);
  const frac = trimEnd(padStart(String(digits % scale), places, "0"), "0");
  return `${digits / scale}${frac ? mark + frac : ""}`;
}

/** Writes a rational for in-world labels: "3/2", "−1/4", "1,414", "≈1,3889", "2". */
export function fmt(a: Q, o: FmtOptions): string {
  const sgn = a.n < BigInt(0) ? MINUS : "";
  const n = babs(a.n);
  if (a.d === BigInt(1)) return `${sgn}${n}`;
  if (o.style === "frac") return `${sgn}${n}/${a.d}`;
  const places = decimalPlaces(a);
  if (places !== null && places <= (o.maxPlaces ?? 7)) return sgn + decimal(n, a.d, places, o.mark);
  return `≈${sgn}${decimal(n, a.d, 4, o.mark)}`;
}
