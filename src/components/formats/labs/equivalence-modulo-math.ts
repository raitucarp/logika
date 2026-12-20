import { filter, range, times } from "lodash-es";

/** Remainder of a on division by n, always in 0 … n − 1. */
export const remainder = (dividend: number, modulus: number) => ((dividend % modulus) + modulus) % modulus;

/** a ≡ₙ b: dividing by n leaves the same remainder. */
export const sameRemainder = (first: number, second: number, modulus: number) =>
  remainder(first, modulus) === remainder(second, modulus);

/** The k with a − b = k·n (a whole number exactly when a ≡ₙ b). */
export const multipleOf = (first: number, second: number, modulus: number) => (first - second) / modulus;

/** The numbers 0 … size − 1 sorted into n bins by remainder: bin r is the visible part of [r]ₙ. */
export const remainderBins = (size: number, modulus: number): number[][] => {
  const createRemainderBin = (index: number) => {
    const isRemainderOfIndex = (x: number) => remainder(x, modulus) === index;
    return filter(range(size), isRemainderOfIndex);
  };
  return times(modulus, createRemainderBin);
};

/** KaTeX for the check a − b = k · n, or the leftover that spoils it (e.g. 14 = 2 · 5 + 4). */
export const differenceTex = (first: number, second: number, modulus: number) => {
  const difference = first - second;
  const multiple = multipleOf(first, second, modulus);
  return Number.isInteger(multiple)
    ? `${first} - ${second} = ${difference} = ${multiple} \\cdot ${modulus}`
    : `${first} - ${second} = ${difference} = ${Math.floor(difference / modulus)} \\cdot ${modulus} + ${remainder(difference, modulus)}`;
};

/** KaTeX for a ≡ₙ b or a ≢ₙ b. */
export const congruenceTex = (first: number, second: number, modulus: number) =>
  `${first} ${sameRemainder(first, second, modulus) ? "\\equiv" : "\\not\\equiv"}_{${modulus}} ${second}`;
