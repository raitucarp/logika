import { filter, find, findIndex, includes, indexOf, map, range, reduce, sortBy, times, uniq } from "lodash-es";
import type { CountKeeper } from "@/data/schema/cantor-lab";

/**
 * The problem of the section on a small kampung: every possible guest list B ⊆ A (a bitmask, house y in B iff
 * bit y is set) is given a house g(B) that keeps it. With D = {g(B) | B ⊆ A, g(B) ∉ B} and x = g(D), house x
 * must be in D, so some list B ≠ D has g(B) = x as well: g is never injective.
 */

/** Whether house y is on the list with bitmask `mask`. */
export const hasHouse = (mask: number, y: number) => ((mask >> y) & 1) === 1;

/** Every possible list of a kampung of n houses, as bitmasks 0 … 2ⁿ − 1 (0 is the empty list). */
export const allLists = (houseCount: number) => range(2 ** houseCount);

/** The houses on a list, as indices. */
export const housesOf = (mask: number, houseCount: number) => {
  const hasHouseMask = (y: number) => hasHouse(mask, y);
  return filter(range(houseCount), hasHouseMask);
};

/** A first assignment of houses to lists: list B goes to house B mod n. */
export const firstKeepers = (houseCount: number) => {
  const createFirstKeeper = (index: number) => index % houseCount;
  return times(2 ** houseCount, createFirstKeeper);
};

/** The keepers of a JSON handing out over the houses `ids` (lists it leaves out go to the first house). */
export const keepersOf = (ids: string[], given: CountKeeper[]) => {
  const createKeeper = (mask: number) => {
    const isLengthAndFindIndexBelowZero = ({ list }: CountKeeper) => {
      const isNotIncludes = (id: string, y: number) => hasHouse(mask, y) !== includes(list, id);
      return list.length === housesOf(mask, ids.length).length && findIndex(ids, isNotIncludes) < 0;
    };
    const keeper = find(given, isLengthAndFindIndexBelowZero);
    return Math.max(0, indexOf(ids, keeper?.house ?? ids[0]));
  };
  return map(allLists(ids.length), createKeeper);
};

type RandomFunction = () => number;

/** Coin-toss keepers: each list goes to a random house. */
export const randomKeepers = (houseCount: number, random: RandomFunction = Math.random) => {
  const createRandomKeeper = () => Math.floor(random() * houseCount) % houseCount;
  return times(2 ** houseCount, createRandomKeeper);
};

/** One reason a house is in D: the house x and a list B it keeps without being on it. */
export interface TrapReason {
  readonly x: number;
  readonly list: number;
}

export interface Trap {
  /** D as a bitmask, and why each of its houses is in it (the first list found). */
  readonly diagonalMask: number;
  readonly reasons: TrapReason[];
  /** x = g(D). */
  readonly x: number;
  /** Whether x ∈ D (always true: x ∉ D would put x in D). */
  readonly isXInDiagonal: boolean;
  /** A list B ≠ D with g(B) = x and x ∉ B, or null (never null for a total g). */
  readonly clash: number | null;
}

/** Works the hint of the problem through for keepers g (keepers[B] = the house keeping list B) on n houses. */
export function trapOf(houseCount: number, keepers: number[]): Trap {
  const lists = allLists(houseCount);
  const isNotHouseList = (list: number) => !hasHouse(list, keepers[list]);
  const outsiders = filter(lists, isNotHouseList);
  const addKeeperBit = (accumulator: number, list: number) => accumulator | (1 << keepers[list]);
  const diagonalMask = reduce(outsiders, addKeeperBit, 0);
  const readKeeper = (outsider: number) => keepers[outsider];
  const createReason = (x: number) => {
    const isKeptByHouse = (outsider: number) => keepers[outsider] === x;
    return { x, list: find(outsiders, isKeptByHouse) ?? 0 };
  };
  const reasons = map(sortBy(uniq(map(outsiders, readKeeper))), createReason);
  const x = keepers[diagonalMask];
  const isClashingList = (list: number) => list !== diagonalMask && keepers[list] === x && !hasHouse(list, x);
  const clash = find(lists, isClashingList) ?? null;
  return { diagonalMask, reasons, x, isXInDiagonal: hasHouse(diagonalMask, x), clash };
}
