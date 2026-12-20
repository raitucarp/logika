import { map, range } from "lodash-es";
import type { CutZoom } from "@/data/schema/cuts-lab";
import { fraction, fractionText, markText, multiply, type Fraction } from "./cut-fraction";
import { approximateReal, compareFractionToReal, isRational, rational, type Real } from "./cut-real";
import { between } from "./cut-set";

/** The notches k/d in view, k = from … to, and which of them carry a label. */
export interface GaugeWindow {
  readonly denominator: number;
  readonly from: number;
  readonly to: number;
  readonly labels: string[];
}

/** The highest k with k/d below the level (the top submerged notch at this spacing), found exactly. */
export function topUnder(level: Real, denominator: number): number {
  const estimate = Math.floor(approximateReal(level) * denominator);
  const isBelow = (index: number) => compareFractionToReal(fraction(index, denominator), level) < 0;
  if (isBelow(estimate + 1)) return estimate + 1;
  return isBelow(estimate) ? estimate : estimate - 1;
}

const notchText = (numerator: number, { reduce, denominator }: CutZoom) =>
  reduce ? fractionText(fraction(numerator, denominator)) : markText(numerator, denominator);

interface Base {
  readonly low: number;
  readonly high: number;
}

/** The notches of a zoom: the whole base of the post at the widest zoom, else `notches` of them round the water line. */
export function gaugeWindow(z: CutZoom, isWide: boolean, base: Base, level: Real): GaugeWindow {
  const top = topUnder(level, z.denominator);
  const from = isWide ? base.low * z.denominator : top - Math.floor(z.notches / 2) + 1;
  const to = isWide ? base.high * z.denominator : from + z.notches - 1;
  const writeNotchLabel = (index: number) => (index % z.labelEvery === 0 ? notchText(index, z) : "");
  return { denominator: z.denominator, from, to, labels: map(range(from, to + 1), writeNotchLabel) };
}

/** Every notch's own text (for the tags and the readout), labelled or not. */
export const notchTexts = ({ from, to }: GaugeWindow, z: CutZoom) => {
  const writeNotchText = (index: number) => notchText(index, z);
  return map(range(from, to + 1), writeNotchText);
};

/** Where the level stands in notch units from the bottom of the window (may lie outside 0 … to − from). */
export const levelIndex = ({ denominator, from }: GaugeWindow, level: Real) =>
  approximateReal(level) * denominator - from;

/** A fraction strictly between the notch k/d and the level: proof that k/d is not the highest submerged mark. */
export const aboveNotch = (numerator: number, denominator: number, level: Real) =>
  between(rational(fraction(numerator, denominator)), level);

/**
 * When the level is √n itself, the square that decides a mark: q² against n (rel is "<" or ">").
 * Null for any other level.
 */
export function squareCheck(
  candidate: Fraction,
  level: Real
): { square: Fraction; radicand: number; relation: string } | null {
  if (
    isRational(level) ||
    level.rationalPart.numerator !== 0 ||
    level.surdCoefficient.numerator !== 1 ||
    level.surdCoefficient.denominator !== 1 ||
    candidate.numerator < 0
  )
    return null;
  const candidateSquare = multiply(candidate, candidate);
  return {
    square: candidateSquare,
    radicand: level.radicand,
    relation: candidateSquare.numerator < level.radicand * candidateSquare.denominator ? "<" : ">",
  };
}
