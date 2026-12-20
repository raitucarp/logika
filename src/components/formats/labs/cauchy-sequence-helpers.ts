import { integerSquareRoot, power10, rational, type Rational } from "./cauchy-rational";

export const computeDecimals = (places: number): Rational =>
  rational(integerSquareRoot(2n * power10(2 * places)), power10(places));

/** The last Newton term worth computing for a promise (later ones have thousands of digits). */
export const NEWTON_CAP = 12;
