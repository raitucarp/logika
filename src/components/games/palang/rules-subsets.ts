import { filter, findIndex, includes, map, range, sortBy, uniq, xor } from "lodash-es";
import { isXAboveZero, readHousesJoin, readLength } from "./rules-helpers";

export const sameSet = (first: number[], second: number[]) => xor(uniq(first), uniq(second)).length === 0;

/** Every possible list of n houses: by size, then dictionary order (∅, {0}, {1}, {0, 1}, …). */
export const subsets = (houseCount: number): number[][] => {
  const createSubset = (mask: number) => {
    const isHouseInMask = (index: number) => ((mask >> index) & 1) === 1;
    return filter(range(houseCount), isHouseInMask);
  };
  return sortBy(map(range(2 ** houseCount), createSubset), [readLength, readHousesJoin]);
};

/** Index of a list among all possible lists. */
export const subsetIndex = (houseCount: number, houses: number[]) => {
  const isSameSubset = (subset: number[]) => sameSet(subset, houses);
  return findIndex(subsets(houseCount), isSameSubset);
};

/** Does list i (given to house give[i]) put that house into D? True when g(B) ∉ B. */
export const canFeedDiagonal = (houseCount: number, give: number[], index: number) =>
  !includes(subsets(houseCount)[index] ?? [], give[index]);

/** D = {g(B) | g(B) ∉ B}. */
export const diagonalSetOf = (houseCount: number, give: number[]) => {
  const feedDiagonalCard = (_: number[], index: number) =>
    canFeedDiagonal(houseCount, give, index) ? give[index] : -1;
  return sortBy(uniq(filter(map(subsets(houseCount), feedDiagonalCard), isXAboveZero)));
};

/** The trap: D's own card, x = g(D), and the other cards also given to x (the collision). */
export function trapOf(houseCount: number, give: number[]) {
  const diagonalSet = diagonalSetOf(houseCount, give);
  const di = subsetIndex(houseCount, diagonalSet);
  const x = give[di] ?? 0;
  const isTwinCard = (index: number) => index !== di && give[index] === x;
  const twins = filter(range(2 ** houseCount), isTwinCard);
  return { diagonalSet, di, x, twins };
}
