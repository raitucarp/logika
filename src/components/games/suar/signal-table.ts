import { filter, fromPairs, map, some, toPairs, uniq } from "lodash-es";
import type { Pair } from "./types";
import { createPair } from "./rules-helpers";

/** A partial function as a table: a signal missing here is undefined. */
export type Table = Record<string, string>;

export const samePair = (pair: Pair, otherPair: Pair) => pair[0] === otherPair[0] && pair[1] === otherPair[1];

export const hasPair = (book: Pair[], pair: Pair) => {
  const isSamePair = (candidatePair: Pair) => samePair(pair, candidatePair);
  return some(book, isSamePair);
};

export const togglePair = (book: Pair[], pair: Pair) => {
  const isOtherPair = (candidatePair: Pair) => !samePair(pair, candidatePair);
  return hasPair(book, pair) ? filter(book, isOtherPair) : [...book, pair];
};

export const repliesOf = (book: Pair[], x: string) => {
  const isPairOfSignal = ([signal]: Pair) => signal === x;
  return uniq(map(filter(book, isPairOfSignal), 1));
};

/** The signals that get light: dom(f), the signals with exactly one reply. */
export const domainOf = (signals: string[], book: Pair[]) => {
  const isLengthOfOne = (signal: string) => repliesOf(book, signal).length === 1;
  return filter(signals, isLengthOfOne);
};

export const tableOf = (book: Pair[]): Table => fromPairs(book);

export const pairsOf = (table: Table): Pair[] => map(toPairs(table), createPair);
