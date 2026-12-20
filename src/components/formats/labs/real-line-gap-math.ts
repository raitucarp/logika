import { map, padStart, range } from "lodash-es";

/** An exact fraction p/q with q ≥ 1 (BigInt, since squares of long fractions outgrow ordinary numbers). */
export interface Fraction {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

const absolute = (integer: bigint) => (integer < 0n ? -integer : integer);
const greatestCommonDivisor = (first: bigint, second: bigint): bigint =>
  second === 0n ? absolute(first) : greatestCommonDivisor(second, first % second);

/** p/q in lowest terms, with a positive denominator. */
export function fraction(numerator: bigint, denominator: bigint): Fraction {
  const divisor = greatestCommonDivisor(numerator, denominator) || 1n;
  const sign = denominator < 0n ? -1n : 1n;
  return { numerator: (sign * numerator) / divisor, denominator: (sign * denominator) / divisor };
}

export const fractionText = ({ denominator, numerator }: Fraction) =>
  denominator === 1n ? signedBig(numerator) : `${signedBig(numerator)}/${denominator}`;
const signedBig = (integer: bigint) => (integer < 0n ? `−${-integer}` : String(integer));

/** Which side of the gap a fraction lies on: in the set {p : p² < 2 or p < 0}, or an upper bound of it. */
export type Side = "negative" | "inside" | "bound";
export const sideOf = ({ numerator, denominator }: Fraction): Side => {
  if (numerator < 0n) return "negative";
  return numerator * numerator < 2n * denominator * denominator ? "inside" : "bound";
};

/** a < b, by cross-multiplying (denominators are positive). */
export const less = ({ numerator, denominator }: Fraction, fraction: Fraction) =>
  numerator * fraction.denominator < fraction.numerator * denominator;

/**
 * Ne' Lai's shave r ↦ s = r/2 + 1/r, i.e. p/q ↦ (p² + 2q²)/(2pq): for any r > 0 it lands above √2, since
 * s² − 2 = (r² − 2)²/(4r²); for r² > 2 it is also smaller than r (r − s = (r² − 2)/(2r)). So no upper bound is least.
 */
export const shave = ({ numerator, denominator }: Fraction): Fraction =>
  fraction(numerator * numerator + 2n * denominator * denominator, 2n * numerator * denominator);

/**
 * The better fraction on the same side: a smaller upper bound by the shave, or, for a positive member r, the bigger
 * member 2/s = 4pq/(p² + 2q²) (bigger because r² < 2); a member ≤ 0 is simply beaten by 1.
 */
export const improve = (otherFraction: Fraction): Fraction => {
  const { numerator, denominator } = otherFraction;
  if (sideOf(otherFraction) === "bound") return shave(otherFraction);
  return numerator <= 0n
    ? fraction(1n, 1n)
    : fraction(4n * numerator * denominator, numerator * numerator + 2n * denominator * denominator);
};

/** Approximate value, only for drawing. */
export const approximate = ({ numerator, denominator }: Fraction) => Number(numerator) / Number(denominator);

/** A fraction as a short tag: itself when short, else "≈" and ten decimals (for labels on the ruler). */
export const shortText = (fraction: Fraction, mark: string) =>
  fractionText(fraction).length <= 15
    ? fractionText(fraction)
    : `≈ ${approximate(fraction).toFixed(10).replace(".", mark)}`;

/** Slots of a fraction for the readout templates. */
export const fractionSlots = (fraction: Fraction) => ({
  frac: fractionText(fraction),
  p: signedBig(fraction.numerator),
  q: String(fraction.denominator),
  pp: String(fraction.numerator * fraction.numerator),
  qq2: String(2n * fraction.denominator * fraction.denominator),
});

/** The ruler window at zoom level k: [0, 3] at level 0, then ever closer round √2; marks every 10^−(k+1). */
export function rulerWindow(zoomLevel: number) {
  const centre = zoomLevel === 0 ? 1.5 : Math.SQRT2;
  const half = 1.5 / 10 ** zoomLevel;
  const scale = 10 ** (zoomLevel + 1);
  const first = Math.ceil((centre - half) * scale - 1e-9);
  const last = Math.floor((centre + half) * scale + 1e-9);
  const tickAtIndex = (index: number) => tickAt(index, zoomLevel + 1);
  return { low: centre - half, high: centre + half, scale, ticks: map(range(first, last + 1), tickAtIndex) };
}

/** The mark n/10^digits, its side and its decimal text. */
export function tickAt(numerator: number, digits: number) {
  const tickFraction = { numerator: BigInt(numerator), denominator: 10n ** BigInt(digits) };
  return { numerator, value: numerator / 10 ** digits, side: sideOf(tickFraction), digits };
}

/** n/10^digits written as a decimal with `mark` as separator, e.g. 1414/1000 → "1,414". */
export function decimalText(numerator: number, digits: number, mark: string) {
  const paddedDigits = padStart(String(Math.abs(numerator)), digits + 1, "0");
  const whole = paddedDigits.slice(0, paddedDigits.length - digits);
  const tail = paddedDigits.slice(paddedDigits.length - digits).replace(/0+$/, "");
  return `${numerator < 0 ? "−" : ""}${whole}${tail ? mark + tail : ""}`;
}

/** The deepest zoom level (≤ max) whose window still holds both the fraction and √2. */
export const fitLevel = (fraction: Fraction, max: number) => {
  const findFittingLevel = (index: number) =>
    Math.abs(approximate(fraction) - Math.SQRT2) < (1.5 / 10 ** index) * 0.85 ? index : 0;
  return Math.max(0, ...map(range(1, max + 1), findFittingLevel));
};
