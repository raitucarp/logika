import { constant, filter, find, flatMap, isInteger, isNumber, map, range, uniqBy } from "lodash-es";
import { match } from "ts-pattern";
import type { SchroederBernsteinFleet, SchroederBernsteinRule } from "@/data/schema/schroder-lab";
import { has, isPair, keyOf, ordinal, sameElement, shownCount, type Element } from "./schroeder-bernstein-math";

const number = (element: Element) => (isNumber(element) ? element : Number.NaN);
const pairOf = (element: Element) => (isPair(element) ? element : { first: Number.NaN, second: Number.NaN });
/** −0 and 0 are the same boat. */
const tidy = (x: number) => (x === 0 ? 0 : x);

/** The berth across the strait that boat e takes under the rule. */
export const apply = ({ kind, amount, table }: SchroederBernsteinRule, element: Element): Element => {
  const whenApplyingScale = () => tidy(number(element) * (amount ?? 1));
  const whenApplyingShift = () => number(element) + (amount ?? 0);
  const whenApplyingNegation = () => tidy(-number(element));
  const whenApplyingFold = () => (number(element) > 0 ? 2 * number(element) : (amount ?? 1) - 2 * number(element));
  const whenApplyingLeftPair = () => ({ first: number(element), second: 0 });
  const whenApplyingDiagonalPair = () => ({ first: number(element), second: number(element) });
  const whenApplyingPrimePower = () => 2 ** pairOf(element).first * 3 ** pairOf(element).second;
  const whenApplyingPairSum = () => pairOf(element).first + pairOf(element).second;
  const whenApplyingAbsolutePlus = () => Math.abs(number(element)) + 1;
  const whenApplyingHalving = () => Math.floor(number(element) / 2);
  const whenApplyingTable = () => table?.[number(element) - 1] ?? Number.NaN;
  return match(kind)
    .with("same", constant(element))
    .with("scale", whenApplyingScale)
    .with("shift", whenApplyingShift)
    .with("negate", whenApplyingNegation)
    .with("fold", whenApplyingFold)
    .with("pairLeft", whenApplyingLeftPair)
    .with("pairDiag", whenApplyingDiagonalPair)
    .with("primePower", whenApplyingPrimePower)
    .with("sumPair", whenApplyingPairSum)
    .with("absPlus", whenApplyingAbsolutePlus)
    .with("halve", whenApplyingHalving)
    .with("table", whenApplyingTable)
    .exhaustive();
};

/** Exponent of prime p in x (x ≥ 1). */
const power = (x: number, prime: number): number => (x % prime === 0 ? 1 + power(x / prime, prime) : 0);

/** Every candidate boat that the rule could send to berth b (checked against the fleet afterwards). */
const candidates = ({ kind, amount, table }: SchroederBernsteinRule, element: Element): Element[] => {
  const whenSame = () => [element];
  const whenUndoingScale = () => (number(element) % (amount ?? 1) === 0 ? [tidy(number(element) / (amount ?? 1))] : []);
  const whenUndoingShift = () => [number(element) - (amount ?? 0)];
  const whenUndoingNegation = () => [tidy(-number(element))];
  const whenUndoingFold = () => filter([number(element) / 2, tidy(((amount ?? 1) - number(element)) / 2)], isInteger);
  const whenUndoingLeftPair = () => (pairOf(element).second === 0 ? [pairOf(element).first] : []);
  const whenUndoingDiagonalPair = () =>
    pairOf(element).first === pairOf(element).second ? [pairOf(element).first] : [];
  const whenUndoingPrimePower = () => {
    const x = number(element);
    if (!(x >= 1)) return [];
    const firstExponent = power(x, 2);
    const secondExponent = power(x / 2 ** firstExponent, 3);
    return 2 ** firstExponent * 3 ** secondExponent === x ? [{ first: firstExponent, second: secondExponent }] : [];
  };
  const whenUndoingPairSum = () => {
    const createPairWithSum = (index: number) => ({ first: index, second: number(element) - index });
    return number(element) >= 0 ? map(range(number(element) + 1), createPairWithSum) : [];
  };
  const whenUndoingAbsolutePlus = () => (number(element) >= 1 ? [number(element) - 1, tidy(1 - number(element))] : []);
  const whenUndoingHalving = () => [2 * number(element), 2 * number(element) + 1];
  const whenUndoingTable = () => {
    const listMatchingBoat = (target: number, index: number) => (target === number(element) ? [index + 1] : []);
    return flatMap(table ?? [], listMatchingBoat);
  };
  return match(kind)
    .with("same", whenSame)
    .with("scale", whenUndoingScale)
    .with("shift", whenUndoingShift)
    .with("negate", whenUndoingNegation)
    .with("fold", whenUndoingFold)
    .with("pairLeft", whenUndoingLeftPair)
    .with("pairDiag", whenUndoingDiagonalPair)
    .with("primePower", whenUndoingPrimePower)
    .with("sumPair", whenUndoingPairSum)
    .with("absPlus", whenUndoingAbsolutePlus)
    .with("halve", whenUndoingHalving)
    .with("table", whenUndoingTable)
    .exhaustive();
};

/** Every boat of `from` that the rule sends to berth b, exactly (no search). */
export const preimages = (rule: SchroederBernsteinRule, from: SchroederBernsteinFleet, element: Element): Element[] => {
  const isSentToBerth = (otherElement: Element) =>
    has(from, otherElement) && sameElement(apply(rule, otherElement), element);
  return uniqBy(filter(candidates(rule, element), isSentToBerth), keyOf);
};

/** Two boats of `from` that share a berth: searched among the first `span` boats (all of a small fleet). */
export function collision(rule: SchroederBernsteinRule, from: SchroederBernsteinFleet, span = 64) {
  const createBoat = (index: number) => ordinal(from, index);
  const boats = map(range(from.kind === "finite" ? shownCount(from, 0) : span), createBoat);
  const isLengthAboveOne = (boat: Element) => preimages(rule, from, apply(rule, boat)).length > 1;
  const firstClash = find(boats, isLengthAboveOne);
  if (firstClash === undefined) return null;
  const [firstElement, secondElement] = preimages(rule, from, apply(rule, firstClash));
  return { firstElement, secondElement, target: apply(rule, firstClash) };
}

/** Whether every boat of `from` lands on a berth of `to` (checked on the first `span` boats; exact for small fleets). */
export const landsIn = (
  rule: SchroederBernsteinRule,
  from: SchroederBernsteinFleet,
  to: SchroederBernsteinFleet,
  span = 64
) => {
  const count = from.kind === "finite" ? shownCount(from, 0) : span;
  const landsOutside = (index: number) => !has(to, apply(rule, ordinal(from, index)));
  return find(range(count), landsOutside) === undefined;
};
