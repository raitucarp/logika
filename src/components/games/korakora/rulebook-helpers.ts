import { min } from "lodash-es";
import { idOf, integerOf, isInteger, isPair, isSub, pairOf, subOf } from "./sets";

type TransformFunction = (integer: number) => number;

/**
 * The berthing rules the cards carry, as pure functions on element ids. A
 * rule may give no value (the smallest member of ∅, the size of an endless
 * set) or a value that is not a berth of the other island (−1 in ℕ, an odd
 * number among the even berths). `sail` applies a rule to the drawn boats
 * and reports what went wrong on them: a boat with no berth, or two boats
 * in one berth.
 */
export const number = (transform: TransformFunction) => (id: string) =>
  isInteger(id) ? idOf(transform(integerOf(id))) : null;

type CombineFunction = (first: number, second: number) => string | null;

export const pair = (combine: CombineFunction) => (id: string) => (isPair(id) ? combine(...pairOf(id)) : null);

type TransformFunctionChoice = (members: number[]) => string | null;

export const sub = (transform: TransformFunctionChoice) => (id: string) => {
  if (!isSub(id)) return null;
  const sub = subOf(id);
  return sub.isEndless ? null : transform(sub.members);
};

/** The smallest member is written first even in an endless set ("{1,3,5,…}" → 1). */
export const least = (id: string) => (isSub(id) ? (min(subOf(id).members) ?? null) : null);
