import { filter, flatMap, map, range, sortBy } from "lodash-es";

/** A pair ⟨a, b⟩ of integers read a/b: a measures of leaves to b measures of water (b ≠ 0). */
export interface RationalPair {
  readonly numerator: number;
  readonly denominator: number;
}

/** Greatest common divisor of |x| and |y| (gcd(0, 0) = 0). */
export const greatestCommonDivisor = (x: number, y: number): number =>
  y === 0 ? Math.abs(x) : greatestCommonDivisor(y, x % y);

/** A pair may stand for a fraction only when its second component is not 0. */
export const isPair = ({ denominator }: RationalPair) => denominator !== 0;

/** ⟨a, b⟩ ∽ ⟨c, d⟩ iff a × d = b × c. */
export const sameRatio = ({ numerator, denominator }: RationalPair, pair: RationalPair) =>
  numerator * pair.denominator === denominator * pair.numerator;

/** The class's simplest member: positive second component, no common factor (0 becomes ⟨0, 1⟩). */
export function simplest(pair: RationalPair): RationalPair {
  const divisor = greatestCommonDivisor(pair.numerator, pair.denominator) || 1;
  const sign = pair.denominator < 0 ? -1 : 1;
  return { numerator: (sign * pair.numerator) / divisor + 0, denominator: (sign * pair.denominator) / divisor };
}

/** Another member of the same class: both components times k (k ≠ 0). */
export const scaled = ({ numerator, denominator }: RationalPair, multiplier: number): RationalPair => ({
  numerator: numerator * multiplier,
  denominator: denominator * multiplier,
});

/** [a, b] + [c, d] = [ad + bc, bd]. */
export const addPairs = ({ numerator, denominator }: RationalPair, pair: RationalPair): RationalPair => ({
  numerator: numerator * pair.denominator + denominator * pair.numerator,
  denominator: denominator * pair.denominator,
});

/** [a, b] × [c, d] = [ac, bd]. */
export const multiplyPairs = ({ numerator, denominator }: RationalPair, pair: RationalPair): RationalPair => ({
  numerator: numerator * pair.numerator,
  denominator: denominator * pair.denominator,
});

/** −[a, b] = [−a, b], so s − r = s + (−r) = [cb − da, db]. */
export const subPairs = (pair: RationalPair, { numerator, denominator }: RationalPair): RationalPair =>
  addPairs(pair, { numerator: -numerator, denominator });

/** The same class written with a positive second component: ⟨−n, −m⟩ when m < 0 (it is ∽ ⟨n, m⟩). */
export const positiveBelow = (pair: RationalPair): RationalPair =>
  pair.denominator < 0 ? { numerator: -pair.numerator + 0, denominator: -pair.denominator } : pair;

/** r ≤ s iff s − r = [i, j] for some i ∈ ℕ and 0 ≠ j ∈ ℕ. */
export const lessOrEqual = (firstPair: RationalPair, secondPair: RationalPair) =>
  positiveBelow(subPairs(secondPair, firstPair)).numerator >= 0;

/** The embedding i ↦ i_ℚ = [i, 1]. */
export const embed = (index: number): RationalPair => ({ numerator: index, denominator: 1 });

/** A rectangular window of ℤ × ℤ, both ends included. */
export interface RationalWindow {
  readonly min: number;
  readonly max: number;
}

/** Every lattice point of the window, row by row; the b = 0 points are included (they are drawn as forbidden). */
export const windowPoints = ({ max, min }: RationalWindow): RationalPair[] => {
  const createWindowPoint = (index: number) => {
    const createLatticePoint = (otherIndex: number) => ({ numerator: otherIndex, denominator: index });
    return map(range(min, max + 1), createLatticePoint);
  };
  return flatMap(range(max, min - 1, -1), createWindowPoint);
};

/** The members of p's class inside the window, ordered along the line from the lower left to the upper right. */
export const classIn = (pair: RationalPair, window: RationalWindow): RationalPair[] => {
  const isEquivalentPair = (otherPair: RationalPair) => isPair(otherPair) && sameRatio(pair, otherPair);
  return sortBy(filter(windowPoints(window), isEquivalentPair), ["denominator", "numerator"]);
};

/** Strength of a positive blend as a share in (0, 1): a/(a + b). */
export const strength = (pair: RationalPair) => {
  const simplestPair = simplest(pair);
  return simplestPair.numerator / Math.max(1, simplestPair.numerator + simplestPair.denominator);
};

/** A number written with a true minus sign. */
export const writeNumber = (number: number) => (number < 0 ? `−${-number}` : String(number));

/** A number as a factor in a product: negative numbers in brackets, e.g. 3 × (−2). */
export const factor = (number: number) => (number < 0 ? `(${writeNumber(number)})` : writeNumber(number));

/** A key naming a class (its simplest member), e.g. "3/2". */
export const classKey = (pair: RationalPair) => {
  const simplestPair = simplest(pair);
  return `${simplestPair.numerator}/${simplestPair.denominator}`;
};
