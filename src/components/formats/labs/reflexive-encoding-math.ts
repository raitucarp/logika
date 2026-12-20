import { flatMap, includes, intersection, isEqual, join, map, sortBy } from "lodash-es";
import { kuratowskiTex } from "./pairs-math";

/** A pair n < m of the order on ℕ, plus its key "n-m". */
export interface OrderPair {
  readonly key: string;
  readonly smaller: number;
  readonly larger: number;
}

/** Every pair n < m that can be formed from the given numbers, in reading order. */
export const orderPairs = (numbers: number[]): OrderPair[] => {
  const createOrderPair = (number: number) => {
    const pairWithLargerNumber = (otherNumber: number) =>
      number < otherNumber ? [{ key: `${number}-${otherNumber}`, smaller: number, larger: otherNumber }] : [];
    return flatMap(numbers, pairWithLargerNumber);
  };
  return flatMap(numbers, createOrderPair);
};

/** The pairs whose key is switched on, kept in reading order. */
export const pickPairs = (all: OrderPair[], keys: string[]) => {
  const isInKeys = ({ key }: OrderPair) => includes(keys, key);
  return all.filter(isInKeys);
};

/** The swapped encoding ‖a, b‖ = {{b}, {a, b}}. */
export const swappedTex = (first: string, second: string) => `\\{\\{${second}\\}, \\{${first}, ${second}\\}\\}`;

/** Notation for the swapped pair itself. */
export const verticalTex = (first: string, second: string) => `\\lVert ${first}, ${second} \\rVert`;

/**
 * Canonical key for the set {{lone}, {n, m}}: the singleton's element plus the pair.
 * Two encodings are the same set exactly when their keys agree (extensionality).
 */
const setKey = (lone: number, { smaller, larger }: OrderPair) => `${lone}|${smaller},${larger}`;

const toSmallerSetKey = (pair: OrderPair) => setKey(pair.smaller, pair);

export const kuratowskiKeys = (pairs: OrderPair[]) => map(pairs, toSmallerSetKey);

const toLargerSetKey = (pair: OrderPair) => setKey(pair.larger, pair);
export const swappedKeys = (pairs: OrderPair[]) => map(pairs, toLargerSetKey);

/** Extensionality check on two finite families of encoded pairs. */
export const sameFamily = (first: string[], second: string[]) => isEqual(sortBy(first), sortBy(second));

export const sharedMembers = (first: string[], second: string[]) => intersection(first, second);

/** KaTeX for one encoded member and the order fact it decodes to. */
export const kuratowskiRowTex = ({ smaller, larger }: OrderPair) =>
  `${kuratowskiTex(String(smaller), String(larger))} \\;\\mapsto\\; ${smaller} < ${larger}`;

export const swappedRowTex = ({ smaller, larger }: OrderPair) =>
  `${swappedTex(String(smaller), String(larger))} \\;\\mapsto\\; ${smaller} < ${larger}`;

/** Reading R's member with S's rule: the lone element is taken as the SECOND entry. */
export const crossReadTex = ({ larger, smaller }: OrderPair) => `${larger} < ${smaller}`;

/** The whole family as KaTeX, e.g. R = { {{0},{0,1}}, … }. */
export const familyTex = (name: string, members: string[]) =>
  `${name} = ${members.length === 0 ? "\\emptyset" : `\\{ ${join(members, ",\\; ")} \\}`}`;

const writeKuratowskiTex = ({ smaller, larger }: OrderPair) => kuratowskiTex(String(smaller), String(larger));

export const kuratowskiFamily = (pairs: OrderPair[]) => map(pairs, writeKuratowskiTex);

const writeSwappedTex = ({ smaller, larger }: OrderPair) => swappedTex(String(smaller), String(larger));

export const swappedFamily = (pairs: OrderPair[]) => map(pairs, writeSwappedTex);
