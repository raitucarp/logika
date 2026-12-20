import { replace } from "lodash-es";

/** Greatest common divisor of two non-negative integers (Euclid, by recursion). */
const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? first : greatestCommonDivisor(second, first % second);

/** f(x) = 1/x as a reduced fraction num/den (den > 0), or null at x = 0 where f(0)↑. */
export interface Reciprocal {
  readonly numerator: number;
  readonly denominator: number;
  readonly value: number;
}

/** x on the slider is a multiple of `step`; read it as n/d and turn it over to d/n. */
export function reciprocal(x: number, step: number): Reciprocal | null {
  const denominator = Math.max(1, Math.round(1 / step));
  const numerator = Math.round(x * denominator);
  if (numerator === 0) return null;
  const divisor = greatestCommonDivisor(Math.abs(denominator), Math.abs(numerator));
  const sign = numerator < 0 ? -1 : 1;
  return {
    numerator: (sign * denominator) / divisor,
    denominator: Math.abs(numerator) / divisor,
    value: denominator / numerator,
  };
}

/** A decimal with an Indonesian comma, e.g. -1.5 → "-1,5". */
export const decimalPlain = (x: number) => replace(String(Math.round(x * 1000) / 1000), ".", ",");

/** The same decimal for KaTeX, where the comma needs braces to stay tight. */
export const decimalTex = (x: number) => replace(decimalPlain(x), ",", "{,}");

/** A reduced fraction as plain text, e.g. "-2/3" or "4". */
export const fractionPlain = ({ numerator, denominator }: Reciprocal) =>
  denominator === 1 ? String(numerator) : `${numerator}/${denominator}`;

/** A reduced fraction for KaTeX, e.g. `-\tfrac{2}{3}`. */
export const fractionTex = ({ numerator, denominator }: Reciprocal) =>
  denominator === 1 ? String(numerator) : `${numerator < 0 ? "-" : ""}\\tfrac{${Math.abs(numerator)}}{${denominator}}`;
