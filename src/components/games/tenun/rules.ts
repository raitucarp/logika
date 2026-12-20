import { difference, every, filter, find, flatMap, includes, isEqual, map, sortBy, union, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { PairSpecification } from "./types";

/**
 * Pure relation algebra of the workshop. A relation is a sorted list of pair
 * keys "x|y", so union, difference and equality are plain set operations.
 */

export type Pair = [string, string];
export type Relation = string[];

const SEPARATOR = "|";

export const keyOf = (x: string, y: string) => `${x}${SEPARATOR}${y}`;
export const pairOf = (pairKey: string): Pair => {
  const [x, y] = pairKey.split(SEPARATOR);
  return [x, y];
};
export const otherRelation = (pairs: PairSpecification[]): Relation => {
  const readKey = ([x, y]: PairSpecification) => keyOf(x, y);
  return sortBy(uniq(map(pairs, readKey)));
};
export const pairsOf = (relation: Relation): Pair[] => map(relation, pairOf);
export const isLoop = (pairKey: string) => {
  const [x, y] = pairOf(pairKey);
  return x === y;
};

const swapPair = ([x, y]: Pair): Pair => [y, x];

/** R⁻¹ = {⟨y, x⟩ : ⟨x, y⟩ ∈ R}. */
export const inverse = (relation: Relation): Relation => otherRelation(map(pairsOf(relation), swapPair));

/** (R | S) = {⟨x, z⟩ : ∃y (Rxy ∧ Syz)}: an R step first, then an S step. */
export const compose = (relation: Relation, anotherRelation: Relation): Relation => {
  const splicePair = ([x, y]: Pair) => {
    const isStartingAtMiddle = ([y2]: Pair) => y2 === y;
    const createSplicedPair = ([, z]: Pair): Pair => [x, z];
    return map(filter(pairsOf(anotherRelation), isStartingAtMiddle), createSplicedPair);
  };
  return otherRelation(flatMap(pairsOf(relation), splicePair));
};

/** The middle pegs y with Rxy and Syz (the hidden knots of a spliced thread). */
export const middles = (relation: Relation, otherRelation: Relation, x: string, z: string) => {
  const isLinkToEnd = ([x1, y]: Pair) => x1 === x && includes(otherRelation, keyOf(y, z));
  return map(filter(pairsOf(relation), isLinkToEnd), 1);
};

/** R↾A = R ∩ A²: both ends must lie in A. */
export const restrict = (relation: Relation, pegSet: string[]): Relation => {
  const isPairWithinSet = (pairKey: string) => {
    const isPegInSet = (peg: string) => includes(pegSet, peg);
    return every(pairOf(pairKey), isPegInSet);
  };
  return filter(relation, isPairWithinSet);
};

/** R[A] = {y : (∃x ∈ A) Rxy}: a set of pegs, not of threads. */
export const image = (relation: Relation, pegSet: string[]): string[] => {
  const isFirstPegInSet = ([x]: Pair) => includes(pegSet, x);
  return sortBy(uniq(map(filter(pairsOf(relation), isFirstPegInSet), 1)));
};

export const join = (relation: Relation, otherRelation: Relation): Relation => sortBy(union(relation, otherRelation));
export const minus = (relation: Relation, otherRelation: Relation): Relation => difference(relation, otherRelation);

const createLoopPair = (x: string): Pair => [x, x];
export const identity = (ids: string[]): Relation => otherRelation(map(ids, createLoopPair));

export const sameRelation = (relation: Relation, otherRelation: Relation) =>
  isEqual(sortBy(relation), sortBy(otherRelation));
export const sameSet = (first: string[], second: string[]) => isEqual(sortBy(uniq(first)), sortBy(uniq(second)));

/** Threads of `want` missing from `have`, and threads of `have` that `want` lacks. */
export const otherDifference = (have: string[], want: string[]) => ({
  miss: difference(want, have),
  extra: difference(have, want),
});

/** One power step with witnesses: Rⁿ⁺¹ = Rⁿ | R, each pair carrying an n+1 step chain. */
export function nextPower(current: Relation, chains: Record<string, string[]>, base: Relation) {
  const next = compose(current, base);
  const via = (pairKey: string) => {
    const [x, z] = pairOf(pairKey);
    const isWitnessPair = ([x1, y1]: Pair) => x1 === x && includes(base, keyOf(y1, z));
    const pair = find(pairsOf(current), isWitnessPair);
    return [...(chains[keyOf(x, pair?.[1] ?? x)] ?? [x]), z];
  };
  const createChainEntry = (pairKey: string): [string, string[]] => [pairKey, via(pairKey)];
  return { next, chains: Object.fromEntries(map(next, createChainEntry)) };
}

const createFirstChain = ([x, y]: Pair): [string, string[]] => [keyOf(x, y), [x, y]];

/** R⁺ with the first (shortest) chain of every pair: splice powers until nothing new appears. */
export function closureChains(base: Relation): Record<string, string[]> {
  const step = (
    current: Relation,
    currentChains: Record<string, string[]>,
    seen: Record<string, string[]>
  ): Record<string, string[]> => {
    const isUnseenPair = (pairKey: string) => !(pairKey in seen);
    const fresh = filter(current, isUnseenPair);
    if (fresh.length === 0) return seen;
    const readChainEntry = (pairKey: string): [string, string[]] => [pairKey, currentChains[pairKey]];
    const all = { ...seen, ...Object.fromEntries(map(fresh, readChainEntry)) };
    const { next, chains } = nextPower(current, currentChains, base);
    return step(next, chains, all);
  };
  return step(base, Object.fromEntries(map(pairsOf(base), createFirstChain)), {});
}

const whenZero = () => 3 as const;
const isWidthBelowTwo = (width: number) => width <= 2;
const whenWidthBelowTwo = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Stars from waste: tool uses beyond par, plus two for every mistake. */
export const starsFor = (uses: number, parent: number, mistakes: number): 1 | 2 | 3 =>
  match(Math.max(0, uses - parent) + 2 * mistakes)
    .with(0, whenZero)
    .when(isWidthBelowTwo, whenWidthBelowTwo)
    .otherwise(otherwiseOneStar);
