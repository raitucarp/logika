import { map, padStart, range } from "lodash-es";

/** An exact fraction p/q with q ≥ 1 (BigInt, since squares of long fractions outgrow ordinary numbers). */
export interface Frac {
  readonly p: bigint;
  readonly q: bigint;
}

const abs = (v: bigint) => (v < 0n ? -v : v);
const gcd = (a: bigint, b: bigint): bigint => (b === 0n ? abs(a) : gcd(b, a % b));

/** p/q in lowest terms, with a positive denominator. */
export function frac(p: bigint, q: bigint): Frac {
  const g = gcd(p, q) || 1n;
  const s = q < 0n ? -1n : 1n;
  return { p: (s * p) / g, q: (s * q) / g };
}

export const fracText = ({ q, p }: Frac) => (q === 1n ? signedBig(p) : `${signedBig(p)}/${q}`);
const signedBig = (v: bigint) => (v < 0n ? `−${-v}` : String(v));

/** Which side of the gap a fraction lies on: in the set {p : p² < 2 or p < 0}, or an upper bound of it. */
export type Side = "negative" | "inside" | "bound";
export const sideOf = ({ p, q }: Frac): Side => {
  if (p < 0n) return "negative";
  return p * p < 2n * q * q ? "inside" : "bound";
};

/** a < b, by cross-multiplying (denominators are positive). */
export const less = ({ p, q }: Frac, b: Frac) => p * b.q < b.p * q;

/**
 * Ne' Lai's shave r ↦ s = r/2 + 1/r, i.e. p/q ↦ (p² + 2q²)/(2pq): for any r > 0 it lands above √2, since
 * s² − 2 = (r² − 2)²/(4r²); for r² > 2 it is also smaller than r (r − s = (r² − 2)/(2r)). So no upper bound is least.
 */
export const shave = ({ p, q }: Frac): Frac => frac(p * p + 2n * q * q, 2n * p * q);

/**
 * The better fraction on the same side: a smaller upper bound by the shave, or, for a positive member r, the bigger
 * member 2/s = 4pq/(p² + 2q²) (bigger because r² < 2); a member ≤ 0 is simply beaten by 1.
 */
export const improve = (f: Frac): Frac => {
  const { p, q } = f;
  if (sideOf(f) === "bound") return shave(f);
  return p <= 0n ? frac(1n, 1n) : frac(4n * p * q, p * p + 2n * q * q);
};

/** Approximate value, only for drawing. */
export const approx = ({ p, q }: Frac) => Number(p) / Number(q);

/** A fraction as a short tag: itself when short, else "≈" and ten decimals (for labels on the ruler). */
export const shortText = (f: Frac, mark: string) =>
  fracText(f).length <= 15 ? fracText(f) : `≈ ${approx(f).toFixed(10).replace(".", mark)}`;

/** Slots of a fraction for the readout templates. */
export const fracSlots = (f: Frac) => ({ frac: fracText(f), p: signedBig(f.p), q: String(f.q), pp: String(f.p * f.p), qq2: String(2n * f.q * f.q) });

/** The ruler window at zoom level k: [0, 3] at level 0, then ever closer round √2; marks every 10^−(k+1). */
export function rulerWindow(k: number) {
  const centre = k === 0 ? 1.5 : Math.SQRT2;
  const half = 1.5 / 10 ** k;
  const scale = 10 ** (k + 1);
  const first = Math.ceil((centre - half) * scale - 1e-9);
  const last = Math.floor((centre + half) * scale + 1e-9);
  return { lo: centre - half, hi: centre + half, scale, ticks: map(range(first, last + 1), (n) => tickAt(n, k + 1)) };
}

/** The mark n/10^digits, its side and its decimal text. */
export function tickAt(n: number, digits: number) {
  const f = { p: BigInt(n), q: 10n ** BigInt(digits) };
  return { n, value: n / 10 ** digits, side: sideOf(f), digits };
}

/** n/10^digits written as a decimal with `mark` as separator, e.g. 1414/1000 → "1,414". */
export function decimalText(n: number, digits: number, mark: string) {
  const s = padStart(String(Math.abs(n)), digits + 1, "0");
  const whole = s.slice(0, s.length - digits);
  const tail = s.slice(s.length - digits).replace(/0+$/, "");
  return `${n < 0 ? "−" : ""}${whole}${tail ? mark + tail : ""}`;
}

/** The deepest zoom level (≤ max) whose window still holds both the fraction and √2. */
export const fitLevel = (f: Frac, max: number) =>
  Math.max(0, ...map(range(1, max + 1), (k) => (Math.abs(approx(f) - Math.SQRT2) < (1.5 / 10 ** k) * 0.85 ? k : 0)));
