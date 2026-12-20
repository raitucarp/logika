import { simplest } from "@/components/formats/labs/rational-math";

/**
 * The running example of "bilangan-rasional", shared by the rakit diorama, its diagram and the animation:
 * Nek Saniah's house blend ⟨3, 2⟩ (three measures of leaves to two of water), the big teapot ⟨6, 4⟩ and the
 * feast kettle ⟨9, 6⟩; the light blend ⟨1, 2⟩ and its twins; the double tea [1, 2] + [1, 3] = [5, 6] (also from
 * the twin ⟨2, 4⟩); [3, 2] × [2, 3] = [6, 6]; Depati Ali's stronger ⟨5, 3⟩; the forbidden ⟨3, 0⟩; and the
 * integers 1, 2, 3 poured as [i, 1].
 */
export interface KerinciPair {
  readonly numerator: number;
  readonly denominator: number;
}

export const STRONG: KerinciPair = { numerator: 3, denominator: 2 };
export const STRONG_TWIN: KerinciPair = { numerator: 6, denominator: 4 };
export const STRONG_CLASS: KerinciPair[] = [STRONG, STRONG_TWIN, { numerator: 9, denominator: 6 }];
export const LIGHT: KerinciPair = { numerator: 1, denominator: 2 };
export const LIGHT_TWIN: KerinciPair = { numerator: 2, denominator: 4 };
export const LIGHT_CLASS: KerinciPair[] = [LIGHT, LIGHT_TWIN, { numerator: 3, denominator: 6 }];
export const THIRD: KerinciPair = { numerator: 1, denominator: 3 };
export const TURNED: KerinciPair = { numerator: 2, denominator: 3 };
export const DEPATI: KerinciPair = { numerator: 5, denominator: 3 };
export const NO_WATER: KerinciPair = { numerator: 3, denominator: 0 };
export const WHOLE: number[] = [1, 2, 3];

/** [a, b] + [c, d] = [ad + bc, bd] and [a, b] × [c, d] = [ac, bd]. */
export const sumOf = ({ numerator, denominator }: KerinciPair, pair: KerinciPair): KerinciPair => ({
  numerator: numerator * pair.denominator + denominator * pair.numerator,
  denominator: denominator * pair.denominator,
});
export const productOf = ({ numerator, denominator }: KerinciPair, pair: KerinciPair): KerinciPair => ({
  numerator: numerator * pair.numerator,
  denominator: denominator * pair.denominator,
});
/** s − r = [cb − da, db]. */
export const differenceOf = ({ numerator, denominator }: KerinciPair, pair: KerinciPair): KerinciPair => ({
  numerator: numerator * pair.denominator - denominator * pair.numerator,
  denominator: denominator * pair.denominator,
});

/** A number with a true minus sign, and a pair as it is painted on cards and tags. */
export const writeNumber = (number: number) => (number < 0 ? `−${-number}` : String(number));
export const writePair = ({ numerator, denominator }: KerinciPair) =>
  `⟨${writeNumber(numerator)}, ${writeNumber(denominator)}⟩`;
export const writeClass = ({ numerator, denominator }: KerinciPair) =>
  `[${writeNumber(numerator)}, ${writeNumber(denominator)}]`;
/** A class by its simplest member: an integer as itself, any other as a fraction, e.g. 2 or 3/2. */
export const writeValue = (pair: KerinciPair) => {
  const simplestPair = simplest(pair);
  return simplestPair.denominator === 1
    ? writeNumber(simplestPair.numerator)
    : `${writeNumber(simplestPair.numerator)}/${writeNumber(simplestPair.denominator)}`;
};
