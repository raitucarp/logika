import { padStart, trimEnd } from "lodash-es";
import { match } from "ts-pattern";

/**
 * Exact rational numbers on BigInt, the only numbers the tuning workshop
 * trusts: every pitch, gap and tolerance is a fraction n/d in lowest terms
 * with d > 0. Floats are used only to place things on screen.
 */

export interface Q {
  readonly n: bigint;
  readonly d: bigint;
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
  const isNegative = whole.startsWith("-");
  const scale = BigInt(10) ** BigInt(frac.length);
  const body = babs(BigInt(whole)) * scale + BigInt(frac);
  return q(isNegative ? -body : body, scale);
}

export const ZERO = q(0);
export const add = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.d + otherRational.n * d, d * otherRational.d);
export const sub = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.d - otherRational.n * d, d * otherRational.d);
export const mul = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.n, d * otherRational.d);
export const div = ({ n, d }: Q, otherRational: Q) => q(n * otherRational.d, d * otherRational.n);
export const neg = ({ n, d }: Q) => q(-n, d);
export const abs = ({ n, d }: Q) => q(babs(n), d);
export const cmp = ({ n, d }: Q, otherRational: Q) => {
  const x = n * otherRational.d - otherRational.n * d;
  return match(x)
    .when(() => x > BigInt(0), () => 1)
    .when(() => x < BigInt(0), () => -1)
    .otherwise(() => 0);
};
export const lt = (rational: Q, otherRational: Q) => cmp(rational, otherRational) < 0;
export const le = (rational: Q, otherRational: Q) => cmp(rational, otherRational) <= 0;
export const eq = (rational: Q, otherRational: Q) => cmp(rational, otherRational) === 0;
export const half = (rational: Q, otherRational: Q) => div(add(rational, otherRational), q(2));
export const pow = (rational: Q, k: number): Q => (k <= 0 ? q(1) : mul(rational, pow(rational, k - 1)));
export const sign = (rational: Q) => cmp(rational, ZERO);

/** A float for drawing only. */
export const toNum = ({ n, d }: Q) => Number(n) / Number(d);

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
function decimalPlaces(rational: Q): number | null {
  const strip = (d: bigint, p: bigint, k: number): [bigint, number] => (d % p === BigInt(0) ? strip(d / p, p, k + 1) : [d, k]);
  const [d2, twos] = strip(rational.d, BigInt(2), 0);
  const [rest, fives] = strip(d2, BigInt(5), 0);
  return rest === BigInt(1) ? Math.max(twos, fives) : null;
}

export interface FmtOptions {
  readonly style: "frac" | "dec";
  /** Decimal mark ("," in Indonesian). */
  readonly mark: string;
  /** Longest exact decimal; longer or endless ones are rounded to 4 places and marked “≈”. */
  readonly maxPlaces?: number;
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
export function fmt(rational: Q, fmtOptions: FmtOptions): string {
  const { style, maxPlaces, mark } = fmtOptions;
  const { d } = rational;
  const sgn = rational.n < BigInt(0) ? MINUS : "";
  const n = babs(rational.n);
  if (d === BigInt(1)) return `${sgn}${n}`;
  if (style === "frac") return `${sgn}${n}/${d}`;
  const places = decimalPlaces(rational);
  if (places !== null && places <= (maxPlaces ?? 7)) return sgn + decimal(n, d, places, mark);
  return `≈${sgn}${decimal(n, d, 4, mark)}`;
}
