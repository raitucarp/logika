import { constant, every, filter, flatMap, includes, map, reduce, some, sortBy, sumBy, uniq, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import { impossible, need } from "./rules";
import { type Order } from "./order-matrix";

/**
 * The lowest punden the elders' rules allow: stones that must be tied form
 * one unit, a unit may rise only after every unit below it stands, and a
 * terrace holds at most `width` stones. A breadth-first search over the sets
 * of units already standing finds the fewest terraces (n ≤ 8, so tiny).
 */

interface Unit {
  readonly members: string[];
  readonly below: number[];
}

const readTiedIdsJoin = (tiedIds: string[]) => tiedIds.join("|");
const readIndex = (_: string[], index: number) => index;

/** Tie classes (only a preorder ties different stones) with the units that must stand lower. */
export function unitsOf(order: Order): Unit[] {
  const { ids } = order;
  const sortById = (x: string) => {
    const isTiedStone = (y: string) => y === x || need(order, x, y) === "tie";
    return sortBy(filter(ids, isTiedStone));
  };
  const classes = uniqBy(map(ids, sortById), readTiedIdsJoin);
  const createUnit = (tiedIds: string[]) => {
    const isClassBelow = (classIndex: number) => {
      const isNeededBelow = (lowerId: string, upperId: string) => need(order, lowerId, upperId) === "below";
      return some2(classes[classIndex], tiedIds, isNeededBelow);
    };
    return {
      members: tiedIds,
      below: filter(map(classes, readIndex), isClassBelow),
    };
  };
  return map(classes, createUnit);
}

type IsMatchingFunction = (first: string, second: string) => boolean;

const some2 = (as: string[], secondIds: string[], isMatching: IsMatchingFunction) => {
  const hasMatchingSecond = (firstId: string) => {
    const isMatchingFirstId = (secondId: string) => isMatching(firstId, secondId);
    return some(secondIds, isMatchingFirstId);
  };
  return some(as, hasMatchingSecond);
};

const bit = (index: number) => 1 << index;

const accumulateSubsets = (accumulator: number[][], unitIndex: number) => {
  const addUnitToSubset = (subset: number[]) => [...subset, unitIndex];
  return [...accumulator, ...map(accumulator, addUnitToSubset)];
};
const accumulateMask = (mask: number, unitIndex: number) => mask | bit(unitIndex);
const createChoice = (subset: number[]) => reduce(subset, accumulateMask, 0);

/** Every non-empty choice of available units whose stones fit one terrace. */
function choices(units: Unit[], avail: number[], width: number): number[] {
  const subsets = reduce(avail, accumulateSubsets, [[]]);
  const isLengthAboveZeroAndSumByBelowWidth = (subset: number[]) => {
    const readLength = (unitIndex: number) => units[unitIndex].members.length;
    return subset.length > 0 && sumBy(subset, readLength) <= width;
  };
  const fitting = filter(subsets, isLengthAboveZeroAndSumByBelowWidth);
  return map(fitting, createChoice);
}

const readIndexForAvail = (_: Unit, index: number) => index;

/** Fewest terraces that hold every stone, or null when no punden can satisfy the rules. */
export function minHeight(order: Order, width: number): number | null {
  if (impossible(order)) return null;
  const units = unitsOf(order);
  const full = bit(units.length) - 1;
  const next = (mask: number) => {
    const isAvailableUnit = (index: number) => {
      const isUnitPlaced = (lowerIndex: number) => !!(mask & bit(lowerIndex));
      return !(mask & bit(index)) && every(units[index].below, isUnitPlaced);
    };
    const avail = filter(map(units, readIndexForAvail), isAvailableUnit);
    const addChoiceToMask = (choice: number) => mask | choice;
    return map(choices(units, avail, width), addChoiceToMask);
  };
  const go = (frontier: number[], depth: number): number | null => {
    const isInFrontier = () => includes(frontier, full);
    const otherwiseSearchDeeper = () => go(uniq(flatMap(frontier, next)), depth + 1);
    return match(frontier)
      .when(isInFrontier, constant(depth))
      .when(constant(depth > order.ids.length || frontier.length === 0), constant(null))
      .otherwise(otherwiseSearchDeeper);
  };
  return go([0], 0);
}
