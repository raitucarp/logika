import { match } from "ts-pattern";
import type { CutValue } from "@/data/schema/cuts-lab";
import {
  ZERO,
  add,
  approximate,
  otherCompare,
  fraction,
  fractionText,
  multiply,
  negative,
  sign,
  sub,
  type Fraction,
} from "./cut-fraction";
import { constant } from "lodash-es";

/**
 * A level of the gauge: a + b√n with a, b fractions and n ≥ 2 not a square (b = 0 for a fraction). Every level
 * the labs use lives in one such field (all with the same n), so sums, negatives and products stay exact.
 */
export interface Real {
  readonly rationalPart: Fraction;
  readonly surdCoefficient: Fraction;
  readonly radicand: number;
}

export const rational = (fraction: Fraction): Real => ({ rationalPart: fraction, surdCoefficient: ZERO, radicand: 1 });
export const isRational = ({ surdCoefficient }: Real) => sign(surdCoefficient) === 0;

/** A level read from the topic's words: `rat` plus `surd` (p/q)√n, both optional. */
export const fromValue = ({ rational, surd }: CutValue): Real => ({
  rationalPart: rational ? fraction(rational.numerator, rational.denominator) : ZERO,
  surdCoefficient: surd ? fraction(surd.numerator, surd.denominator) : ZERO,
  radicand: surd?.radicand ?? 1,
});

export const approximateReal = ({ rationalPart, surdCoefficient, radicand }: Real) =>
  approximate(rationalPart) + approximate(surdCoefficient) * Math.sqrt(radicand);

/**
 * −1, 0 or 1 as the fraction q lies below, on or above the level x, decided exactly: with t = q − a,
 * q < a + b√n means t < 0 or t² < b²n when b > 0, and t < 0 with t² > b²n when b < 0.
 */
export function compareFractionToReal(rational: Fraction, x: Real): number {
  const gap = sub(rational, x.rationalPart);
  if (isRational(x)) return sign(gap);
  const gapSquare = multiply(gap, gap);
  const surdSquare = multiply(multiply(x.surdCoefficient, x.surdCoefficient), fraction(x.radicand));
  if (sign(x.surdCoefficient) > 0) return sign(gap) < 0 ? -1 : otherCompare(gapSquare, surdSquare);
  return sign(gap) >= 0 ? 1 : otherCompare(surdSquare, gapSquare);
}

/** The radical shared by x and y (1 when both are fractions). */
const rootOf = (x: Real, { radicand }: Real) => (isRational(x) ? radicand : x.radicand);

export const addReal = (x: Real, y: Real): Real => ({
  rationalPart: add(x.rationalPart, y.rationalPart),
  surdCoefficient: add(x.surdCoefficient, y.surdCoefficient),
  radicand: rootOf(x, y),
});
export const negativeReal = ({ rationalPart, surdCoefficient, radicand }: Real): Real => ({
  rationalPart: negative(rationalPart),
  surdCoefficient: negative(surdCoefficient),
  radicand,
});
/** (a + b√n)(c + d√n) = (ac + bdn) + (ad + bc)√n. */
export const multiplyReal = (x: Real, y: Real): Real => {
  const root = rootOf(x, y);
  const otherFraction = add(multiply(x.rationalPart, y.surdCoefficient), multiply(x.surdCoefficient, y.rationalPart));
  return {
    rationalPart: add(
      multiply(x.rationalPart, y.rationalPart),
      multiply(multiply(x.surdCoefficient, y.surdCoefficient), fraction(root))
    ),
    surdCoefficient: otherFraction,
    radicand: sign(otherFraction) === 0 ? 1 : root,
  };
};

/** −1, 0 or 1 as x is below, equal to or above y (exact when one of them is a fraction or both share n). */
export function compareReal(x: Real, y: Real): number {
  const real = addReal(x, negativeReal(y));
  return isRational(real) ? sign(real.rationalPart) : -compareFractionToReal(ZERO, real);
}

/** The surd part: √2, 2√2, (1/2)√2. */
const surdText = (fraction: Fraction, radicand: number) => {
  const isDenominatorOfOne = ({ denominator }: Fraction) => denominator === 1;
  const whenDenominatorOfOne = ({ numerator }: Fraction) => `${numerator}√${radicand}`;
  const otherwiseFractionSurd = ({ numerator, denominator }: Fraction) => `(${numerator}/${denominator})√${radicand}`;
  return match(fraction)
    .with({ numerator: 1, denominator: 1 }, constant(`√${radicand}`))
    .when(isDenominatorOfOne, whenDenominatorOfOne)
    .otherwise(otherwiseFractionSurd);
};

/** Plain text of a level: 1/2, √2, −√2, 1 + √2, 1 − √2, 2√2. */
export function realText(x: Real): string {
  if (isRational(x)) return fractionText(x.rationalPart);
  const absoluteCoefficient = sign(x.surdCoefficient) < 0 ? negative(x.surdCoefficient) : x.surdCoefficient;
  const surdPart = surdText(absoluteCoefficient, x.radicand);
  if (sign(x.rationalPart) === 0) return sign(x.surdCoefficient) < 0 ? `−${surdPart}` : surdPart;
  return `${fractionText(x.rationalPart)} ${sign(x.surdCoefficient) < 0 ? "−" : "+"} ${surdPart}`;
}

/** A level as a factor or summand: negatives and two-term levels in brackets, e.g. (−1/2), (1 + √2). */
export const realTerm = (x: Real) => {
  const text = realText(x);
  return /^−|\s/.test(text) ? `(${text})` : text;
};
