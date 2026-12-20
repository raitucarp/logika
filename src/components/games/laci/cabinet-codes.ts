import { constant, map, split, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { Scheme } from "./types";

/** The k-th triangular number: 0 + 1 + … + k. */
export const triangle = (diagonalIndex: number) => (diagonalIndex * (diagonalIndex + 1)) / 2;

/** The zig-zag code g(n, m). */
export const pairCode = (row: number, column: number) => triangle(row + column) + row;

/** The short diagonal of a code: the largest s with tri(s) ≤ c. */
export const diagonalOf = (code: number) => Math.floor((Math.sqrt(8 * code + 1) - 1) / 2);

/** Decoding: the pair whose code is c. */
export function unpair(code: number): [number, number] {
  const diagonal = diagonalOf(code);
  const row = code - triangle(diagonal);
  return [row, diagonal - row];
}

export const greatestCommonDivisor = (first: number, second: number): number =>
  second === 0 ? first : greatestCommonDivisor(second, first % second);

/** Lowest terms of p/q (q > 0). */
export function lowest(numerator: number, denominator: number): [number, number] {
  const commonDivisor = greatestCommonDivisor(numerator, denominator) || 1;
  return [numerator / commonDivisor, denominator / commonDivisor];
}

/** Numbers inside an item id: "1,2" → [1, 2], "2/4" → [2, 4], "1,0,1" → [1, 0, 1]. */
export const numbers = (id: string) => map(split(id, /[,/]/), toNumber);

/** Bits of a string id ("_" is the empty string). */
export const bitsOf = (id: string) => (id === "_" ? "" : id);

/** Strings of 0s and 1s by length, then in dictionary order: 2^len − 1 + value. */
export const binCode = (bits: string) => 2 ** bits.length - 1 + (bits.length > 0 ? parseInt(bits, 2) : 0);

/** The string id stored in drawer c under the length-then-dictionary rule. */
export function binAt(code: number) {
  const length = Math.floor(Math.log2(code + 1));
  const indexInLength = code - (2 ** length - 1);
  return length === 0 ? "_" : indexInLength.toString(2).padStart(length, "0");
}

/** The drawer an item belongs in under the scheme's rule (null: no drawer, e.g. a fraction over 0). */
export function codeOf(scheme: Scheme, id: string): number | null {
  const [first, second, third] = numbers(id);
  const whenPairCode = () => pairCode(first, second);
  const whenPecahanCode = () => {
    if (!(second > 0)) return null;
    const [numerator, denominator] = lowest(first, second);
    return pairCode(numerator, denominator - 1);
  };
  const whenBinerCode = () => binCode(bitsOf(id));
  const whenTripelCode = () => pairCode(pairCode(first, second), third);
  return match(scheme)
    .with("bebas", "zigzag", whenPairCode)
    .with("pecahan", whenPecahanCode)
    .with("biner", whenBinerCode)
    .with("tripel", whenTripelCode)
    .exhaustive();
}

/** The item a drawer holds under the scheme's rule (null: a drawer the rule never uses). */
export function itemAt(scheme: Scheme, code: number): string | null {
  const [row, column] = unpair(code);
  const whenPecahanItem = () => (greatestCommonDivisor(row, column + 1) === 1 ? `${row}/${column + 1}` : null);
  const whenBinerItem = () => binAt(code);
  const whenTripelItem = () => `${unpair(row).join(",")},${column}`;
  return match(scheme)
    .with("bebas", "zigzag", constant(`${row},${column}`))
    .with("pecahan", whenPecahanItem)
    .with("biner", whenBinerItem)
    .with("tripel", whenTripelItem)
    .exhaustive();
}
