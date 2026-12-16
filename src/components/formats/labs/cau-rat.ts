import { padStart, trimEnd } from "lodash-es";

/** An exact rational n/d with d > 0 and no common factor. */
export interface Rat {
  n: bigint;
  d: bigint;
}

const babs = (x: bigint) => (x < 0n ? -x : x);
const bgcd = (a: bigint, b: bigint): bigint => (b === 0n ? babs(a) : bgcd(b, a % b));

/** n/d in lowest terms (d ≠ 0). */
export function rat(n: bigint | number, d: bigint | number = 1n): Rat {
  const bn = BigInt(n);
  const bd = BigInt(d);
  const g = bgcd(bn, bd) || 1n;
  const s = bd < 0n ? -1n : 1n;
  return { n: (s * bn) / g, d: (s * bd) / g };
}

/** A JSON fraction {p, q}. */
export const ratOf = (f: { p: number; q: number }) => rat(f.p, f.q);

export const ZERO = rat(0);
export const ONE = rat(1);
export const add = (a: Rat, b: Rat) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Rat, b: Rat) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Rat, b: Rat) => rat(a.n * b.n, a.d * b.d);
export const div = (a: Rat, b: Rat) => rat(a.n * b.d, a.d * b.n);
export const abs = (a: Rat): Rat => ({ n: babs(a.n), d: a.d });
export const half = (a: Rat) => rat(a.n, a.d * 2n);
export const mid = (a: Rat, b: Rat) => half(add(a, b));
/** −1, 0 or 1 as a < b, a = b, a > b. */
export const cmp = (a: Rat, b: Rat) => {
  const x = a.n * b.d - b.n * a.d;
  return x < 0n ? -1 : x > 0n ? 1 : 0;
};
export const lt = (a: Rat, b: Rat) => cmp(a, b) < 0;
export const le = (a: Rat, b: Rat) => cmp(a, b) <= 0;
export const eq = (a: Rat, b: Rat) => cmp(a, b) === 0;
export const ratMax = (a: Rat, b: Rat) => (lt(a, b) ? b : a);
export const ratMin = (a: Rat, b: Rat) => (lt(a, b) ? a : b);
export const pow10 = (k: number) => 10n ** BigInt(k);

/** ⌊√x⌋ for a whole number x ≥ 0 (Newton's method on whole numbers). */
export function isqrt(x: bigint): bigint {
  if (x < 2n) return x;
  const step = (r: bigint): bigint => {
    const next = (r + x / r) / 2n;
    return next >= r ? r : step(next);
  };
  return step(x);
}

/** Digits of a whole number. */
export const digits = (x: bigint) => babs(x).toString().length;

/** |a| written with `places` decimals, cut off (not rounded), with the given decimal mark. */
export function decimalCut(a: Rat, places: number, mark: string) {
  const scaled = (babs(a.n) * pow10(places)) / a.d;
  const s = padStart(scaled.toString(), places + 1, "0");
  const whole = s.slice(0, s.length - places);
  const frac = s.slice(s.length - places);
  return places > 0 ? `${whole}${mark}${frac}` : whole;
}

/** Whether d has only the prime factors 2 and 5 (so the fraction has a finite decimal expansion), and how many places. */
function finitePlaces(d: bigint): number | null {
  const strip = (x: bigint, p: bigint, k: number): [bigint, number] => (x % p === 0n ? strip(x / p, p, k + 1) : [x, k]);
  const [r2, k2] = strip(d, 2n, 0);
  const [r5, k5] = strip(r2, 5n, 0);
  return r5 === 1n ? Math.max(k2, k5) : null;
}

/** A true minus sign before a written magnitude. */
const signed = (a: Rat, body: string) => (a.n < 0n ? `−${body}` : body);

/**
 * How a rational is shown: a whole number; else a finite decimal (up to `maxPlaces` places); else a fraction
 * p/q if it is short; else an approximation “≈ 1,41421356…” (cut off, never rounded up).
 */
export function showRat(a: Rat, mark = ",", maxPlaces = 14) {
  if (a.d === 1n) return signed(a, babs(a.n).toString());
  const places = finitePlaces(a.d);
  if (places !== null && places <= maxPlaces) return signed(a, decimalCut(a, places, mark));
  if (digits(a.n) + digits(a.d) <= 11) return signed(a, `${babs(a.n)}/${a.d}`);
  // Keep six significant digits however small the number is: 0,00000123456…
  const zeros = Math.max(0, digits(a.d) - digits(a.n) - 1);
  return `≈ ${signed(a, trimEnd(decimalCut(a, Math.min(60, Math.max(8, zeros + 6)), mark), "0"))}…`;
}

/** A fraction always as p/q (or a whole number). */
export const fracText = (a: Rat) => (a.d === 1n ? signed(a, babs(a.n).toString()) : signed(a, `${babs(a.n)}/${a.d}`));

/** A float close to a (for drawing only; never for deciding anything). */
export function toNum(a: Rat) {
  const scaled = (a.n * pow10(17)) / a.d;
  return Number(scaled) / 1e17;
}
