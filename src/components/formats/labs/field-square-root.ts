import { map, padStart, range, reduce } from "lodash-es";

/** An exact fraction with big integers (the √2 ladder's numbers grow about six-fold each rung), d > 0, reduced. */
export interface BigFraction {
  readonly numerator: bigint;
  readonly denominator: bigint;
}

const absolute = (x: bigint) => (x < BigInt(0) ? -x : x);
const greatestCommonDivisor = (x: bigint, y: bigint): bigint =>
  y === BigInt(0) ? absolute(x) : greatestCommonDivisor(y, x % y);

export function big(numerator: bigint, denominator: bigint = BigInt(1)): BigFraction {
  const divisor = greatestCommonDivisor(numerator, denominator) || BigInt(1);
  const signFactor = denominator < BigInt(0) ? BigInt(-1) : BigInt(1);
  return { numerator: (signFactor * numerator) / divisor, denominator: (signFactor * denominator) / divisor };
}

const toBigInteger = (wholeNumber: number) => BigInt(wholeNumber);
const add = ({ numerator, denominator }: BigFraction, y: BigFraction) =>
  big(numerator * y.denominator + y.numerator * denominator, denominator * y.denominator);
const multiply = ({ numerator, denominator }: BigFraction, y: BigFraction) =>
  big(numerator * y.numerator, denominator * y.denominator);
const divide = ({ numerator, denominator }: BigFraction, y: BigFraction) =>
  big(numerator * y.denominator, denominator * y.numerator);
const toBigFraction = (wholeNumber: number) => big(toBigInteger(wholeNumber));
export const sub = (x: BigFraction, y: BigFraction) => add(x, multiply(toBigFraction(-1), y));
/** x < y, exactly. */
export const less = ({ numerator, denominator }: BigFraction, y: BigFraction) =>
  numerator * y.denominator < y.numerator * denominator;
export const square = (x: BigFraction) => multiply(x, x);
export const TWO = toBigFraction(2);

/** p is in the cut for √2 when p < 0 or p² < 2. */
export const inCut = (fraction: BigFraction) => fraction.numerator < BigInt(0) || less(square(fraction), TWO);

/** The source's next member: q = (2p + 2)/(p + 2). */
export const nextUp = (fraction: BigFraction) =>
  divide(add(multiply(toBigFraction(2), fraction), TWO), add(fraction, TWO));

/** The source's chain for p < q, line by line: [left side, right side] of each inequality. */
export function lessChain(fraction: BigFraction): [BigFraction, BigFraction][] {
  const doubled = multiply(toBigFraction(2), fraction);
  return [
    [square(fraction), TWO],
    [add(square(fraction), doubled), add(TWO, doubled)],
    [multiply(fraction, add(fraction, TWO)), add(TWO, doubled)],
    [fraction, nextUp(fraction)],
  ];
}

/** The source's chain for q² < 2: p² < 2, 2p² + 4p + 2 < p² + 4p + 4, …, (2p + 2)²/(p + 2)² < 2, q² < 2. */
export function squareChain(root: BigFraction): [BigFraction, BigFraction][] {
  const rootSquare = square(root);
  const four = multiply(toBigFraction(4), root);
  const upper = add(add(rootSquare, four), toBigFraction(4));
  const top = square(add(multiply(toBigFraction(2), root), TWO));
  const bottom = square(add(root, TWO));
  return [
    [rootSquare, TWO],
    [add(add(multiply(toBigFraction(2), rootSquare), four), TWO), upper],
    [
      add(add(multiply(toBigFraction(4), rootSquare), multiply(toBigFraction(8), root)), toBigFraction(4)),
      multiply(TWO, upper),
    ],
    [top, multiply(TWO, bottom)],
    [divide(top, bottom), TWO],
    [square(nextUp(root)), TWO],
  ];
}

const addNextRung = (accumulator: BigFraction[]) => [...accumulator, nextUp(accumulator[accumulator.length - 1])];

/** The ladder from p: p, q, the q of q, …, `rungs` members in all, each still in the cut and larger than the last. */
export const ladder = (fraction: BigFraction, rungs: number): BigFraction[] =>
  reduce(range(1, rungs), addNextRung, [fraction]);

/** A fraction as text, e.g. 41/29. */
export const writeBig = ({ denominator, numerator }: BigFraction) =>
  (denominator === BigInt(1) ? `${numerator}` : `${numerator}/${denominator}`).replace(/-/g, "−");

/** x ≥ 0 cut off (not rounded) to `places` decimals, with the given decimal mark, e.g. 1,41379. */
export function decimalCut(x: BigFraction, places: number, mark: string) {
  const scaled = (absolute(x.numerator) * toBigInteger(10) ** toBigInteger(places)) / x.denominator;
  const digits = padStart(`${scaled}`, places + 1, "0");
  const whole = digits.slice(0, digits.length - places);
  return `${x.numerator < BigInt(0) ? "−" : ""}${whole}${mark}${digits.slice(digits.length - places)}`;
}

const createWritePair = ([lower, upper]: [BigFraction, BigFraction]) => ({
  lower: writeBig(lower),
  upper: writeBig(upper),
  isOk: less(lower, upper),
});

/** The chains' sides written out, for display. */
export const writePairs = (chain: [BigFraction, BigFraction][]) => map(chain, createWritePair);
