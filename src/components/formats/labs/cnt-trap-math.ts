import { filter, find, findIndex, includes, indexOf, map, range, reduce, sortBy, times, uniq } from "lodash-es";
import type { CntKeeper } from "@/data/schema/cantor-lab";

/**
 * The problem of the section on a small kampung: every possible guest list B ⊆ A (a bitmask, house y in B iff
 * bit y is set) is given a house g(B) that keeps it. With D = {g(B) | B ⊆ A, g(B) ∉ B} and x = g(D), house x
 * must be in D, so some list B ≠ D has g(B) = x as well: g is never injective.
 */

/** Whether house y is on the list with bitmask `mask`. */
export const hasHouse = (mask: number, y: number) => ((mask >> y) & 1) === 1;

/** Every possible list of a kampung of n houses, as bitmasks 0 … 2ⁿ − 1 (0 is the empty list). */
export const allLists = (n: number) => range(2 ** n);

/** The houses on a list, as indices. */
export const housesOf = (mask: number, n: number) => filter(range(n), (y) => hasHouse(mask, y));

/** A first assignment of houses to lists: list B goes to house B mod n. */
export const firstKeepers = (n: number) => times(2 ** n, (b) => b % n);

/** The keepers of a JSON handing out over the houses `ids` (lists it leaves out go to the first house). */
export const keepersOf = (ids: string[], given: CntKeeper[]) =>
  map(allLists(ids.length), (b) => {
    const k = find(given, ({ list }) => list.length === housesOf(b, ids.length).length && findIndex(ids, (id, y) => hasHouse(b, y) !== includes(list, id)) < 0);
    return Math.max(0, indexOf(ids, k?.house ?? ids[0]));
  });

/** Coin-toss keepers: each list goes to a random house. */
export const randomKeepers = (n: number, rnd: () => number = Math.random) => times(2 ** n, () => Math.floor(rnd() * n) % n);

/** One reason a house is in D: the house x and a list B it keeps without being on it. */
export interface TrapReason {
  readonly x: number;
  readonly list: number;
}

export interface Trap {
  /** D as a bitmask, and why each of its houses is in it (the first list found). */
  readonly d: number;
  readonly reasons: TrapReason[];
  /** x = g(D). */
  readonly x: number;
  /** Whether x ∈ D (always true: x ∉ D would put x in D). */
  readonly isXInD: boolean;
  /** A list B ≠ D with g(B) = x and x ∉ B, or null (never null for a total g). */
  readonly clash: number | null;
}

/** Works the hint of the problem through for keepers g (keepers[B] = the house keeping list B) on n houses. */
export function trapOf(n: number, keepers: number[]): Trap {
  const lists = allLists(n);
  const outsiders = filter(lists, (b) => !hasHouse(b, keepers[b]));
  const d = reduce(outsiders, (acc, b) => acc | (1 << keepers[b]), 0);
  const reasons = map(sortBy(uniq(map(outsiders, (b) => keepers[b]))), (x) => ({ x, list: find(outsiders, (b) => keepers[b] === x) ?? 0 }));
  const x = keepers[d];
  const clash = find(lists, (b) => b !== d && keepers[b] === x && !hasHouse(b, x)) ?? null;
  return { d, reasons, x, isXInD: hasHouse(d, x), clash };
}
