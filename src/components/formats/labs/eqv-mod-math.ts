import { filter, range, times } from "lodash-es";

/** Remainder of a on division by n, always in 0 … n − 1. */
export const remainder = (a: number, n: number) => ((a % n) + n) % n;

/** a ≡ₙ b: dividing by n leaves the same remainder. */
export const sameRemainder = (a: number, b: number, n: number) => remainder(a, n) === remainder(b, n);

/** The k with a − b = k·n (a whole number exactly when a ≡ₙ b). */
export const multipleOf = (a: number, b: number, n: number) => (a - b) / n;

/** The numbers 0 … size − 1 sorted into n bins by remainder: bin r is the visible part of [r]ₙ. */
export const remainderBins = (size: number, n: number): number[][] =>
  times(n, (r) => filter(range(size), (x) => remainder(x, n) === r));

/** KaTeX for the check a − b = k · n, or the leftover that spoils it (e.g. 14 = 2 · 5 + 4). */
export const differenceTex = (a: number, b: number, n: number) => {
  const d = a - b;
  const k = multipleOf(a, b, n);
  return Number.isInteger(k)
    ? `${a} - ${b} = ${d} = ${k} \\cdot ${n}`
    : `${a} - ${b} = ${d} = ${Math.floor(d / n)} \\cdot ${n} + ${remainder(d, n)}`;
};

/** KaTeX for a ≡ₙ b or a ≢ₙ b. */
export const congruenceTex = (a: number, b: number, n: number) =>
  `${a} ${sameRemainder(a, b, n) ? "\\equiv" : "\\not\\equiv"}_{${n}} ${b}`;
