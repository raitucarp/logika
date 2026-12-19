import { flatMap, includes, intersection, isEqual, join, map, sortBy } from "lodash-es";
import { kuratowskiTex } from "./pairs-math";

/** A pair n < m of the order on ℕ, plus its key "n-m". */
export interface OrderPair {
  readonly key: string;
  readonly n: number;
  readonly m: number;
}

/** Every pair n < m that can be formed from the given numbers, in reading order. */
export const orderPairs = (numbers: number[]): OrderPair[] =>
  flatMap(numbers, (n) =>
    flatMap(numbers, (m) => (n < m ? [{ key: `${n}-${m}`, n, m }] : []))
  );

/** The pairs whose key is switched on, kept in reading order. */
export const pickPairs = (all: OrderPair[], keys: string[]) => all.filter(({ key }) => includes(keys, key));

/** The swapped encoding ‖a, b‖ = {{b}, {a, b}}. */
export const swappedTex = (a: string, b: string) => `\\{\\{${b}\\}, \\{${a}, ${b}\\}\\}`;

/** Notation for the swapped pair itself. */
export const vertTex = (a: string, b: string) => `\\lVert ${a}, ${b} \\rVert`;

/**
 * Canonical key for the set {{lone}, {n, m}}: the singleton's element plus the pair.
 * Two encodings are the same set exactly when their keys agree (extensionality).
 */
const setKey = (lone: number, { n, m }: OrderPair) => `${lone}|${n},${m}`;

export const kuratowskiKeys = (pairs: OrderPair[]) => map(pairs, (p) => setKey(p.n, p));
export const swappedKeys = (pairs: OrderPair[]) => map(pairs, (p) => setKey(p.m, p));

/** Extensionality check on two finite families of encoded pairs. */
export const sameFamily = (a: string[], b: string[]) => isEqual(sortBy(a), sortBy(b));

export const sharedMembers = (a: string[], b: string[]) => intersection(a, b);

/** KaTeX for one encoded member and the order fact it decodes to. */
export const kuratowskiRowTex = ({ n, m }: OrderPair) =>
  `${kuratowskiTex(String(n), String(m))} \\;\\mapsto\\; ${n} < ${m}`;

export const swappedRowTex = ({ n, m }: OrderPair) =>
  `${swappedTex(String(n), String(m))} \\;\\mapsto\\; ${n} < ${m}`;

/** Reading R's member with S's rule: the lone element is taken as the SECOND entry. */
export const crossReadTex = ({ m, n }: OrderPair) => `${m} < ${n}`;

/** The whole family as KaTeX, e.g. R = { {{0},{0,1}}, … }. */
export const familyTex = (name: string, members: string[]) =>
  `${name} = ${members.length === 0 ? "\\emptyset" : `\\{ ${join(members, ",\\; ")} \\}`}`;

export const kuratowskiFamily = (pairs: OrderPair[]) =>
  map(pairs, ({ n, m }) => kuratowskiTex(String(n), String(m)));

export const swappedFamily = (pairs: OrderPair[]) => map(pairs, ({ n, m }) => swappedTex(String(n), String(m)));
