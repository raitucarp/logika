import { constant, findIndex, isInteger, isNumber, map, range, sortBy } from "lodash-es";
import { P, match } from "ts-pattern";
import type { SchroederBernsteinFleet } from "@/data/schema/schroder-lab";
import { decode, zigzag } from "./pairing-math";

/** A pair ⟨n, m⟩ of ℕ × ℕ. */
export interface SchroederBernsteinPair {
  readonly first: number;
  readonly second: number;
}

/** A boat (equally, its home berth): a number, or a pair for ℕ × ℕ. */
export type Element = number | SchroederBernsteinPair;

export const isPair = (element: Element): element is SchroederBernsteinPair => !isNumber(element);

/** A key that tells boats apart, e.g. "3" or "1,2". */
export const keyOf = (element: Element) => (isPair(element) ? `${element.first},${element.second}` : String(element));

const whenPair = ({ first, second }: SchroederBernsteinPair) => `⟨${first},${second}⟩`;
const whenNegative = (integer: number) => `−${-integer}`;

/** How a boat is written on the stage: 3, −2, ⟨1, 2⟩. */
export const nameOf = (element: Element) =>
  match(element).when(isPair, whenPair).with(P.number.negative(), whenNegative).otherwise(String);

/** The same, as KaTeX for readouts. */
export const texOf = (element: Element) =>
  isPair(element) ? `\\langle ${element.first}, ${element.second} \\rangle` : String(element);

export const sameElement = (firstElement: Element, secondElement: Element) =>
  keyOf(firstElement) === keyOf(secondElement);

const isNat = (element: Element): element is number => !isPair(element) && isInteger(element) && element >= 0;

/** Whether e is a boat of the fleet. */
export const has = ({ kind, size }: SchroederBernsteinFleet, element: Element): boolean => {
  const whenPairsContain = () =>
    isPair(element) &&
    isInteger(element.first) &&
    isInteger(element.second) &&
    element.first >= 0 &&
    element.second >= 0;
  const whenIntegersContain = () => !isPair(element) && isInteger(element);
  const whenNat = () => isNat(element);
  const whenPositivesContain = () => isNat(element) && element >= 1;
  const whenEvens = () => isNat(element) && element % 2 === 0;
  const whenFinite = () => isNat(element) && element >= 1 && element <= (size ?? 0);
  return match(kind)
    .with("pairs", whenPairsContain)
    .with("int", whenIntegersContain)
    .with("nat", whenNat)
    .with("pos", whenPositivesContain)
    .with("evens", whenEvens)
    .with("finite", whenFinite)
    .exhaustive();
};

/** The i-th boat (from 0) in the fleet's own listing: 0, 1, −1, 2, −2, … for ℤ, zig-zag order for ℕ × ℕ. */
export const ordinal = ({ kind }: SchroederBernsteinFleet, index: number): Element => {
  const whenPairsListed = () => decode(index);
  const whenIntegersListed = () => (index % 2 === 1 ? (index + 1) / 2 : -index / 2);
  return match(kind)
    .with("pairs", whenPairsListed)
    .with("int", whenIntegersListed)
    .with("nat", constant(index))
    .with("pos", "finite", constant(index + 1))
    .with("evens", constant(2 * index))
    .exhaustive();
};

/** Where boat e stands in the fleet's listing (the inverse of `nth`); e must be a boat of the fleet. */
export const indexOf = ({ kind }: SchroederBernsteinFleet, element: Element): number => {
  if (isPair(element)) return zigzag(element);
  const whenIntegersLocated = () => (element > 0 ? 2 * element - 1 : -2 * element);
  return isPair(element)
    ? zigzag(element)
    : match(kind)
        .with("int", whenIntegersLocated)
        .with("pos", "finite", constant(element - 1))
        .with("evens", constant(element / 2))
        .otherwise(constant(element));
};

export const isSmall = ({ kind }: SchroederBernsteinFleet) => kind === "finite";

/** How many boats are shown: the whole of a small fleet, else the first `window` of the listing. */
export const shownCount = (fleet: SchroederBernsteinFleet, window: number) =>
  isSmall(fleet) ? (fleet.size ?? 0) : window;

/** The boats shown of a fleet. */
export const shown = (fleet: SchroederBernsteinFleet, window: number): Element[] => {
  const readListedBoat = (index: number) => ordinal(fleet, index);
  return map(range(shownCount(fleet, window)), readListedBoat);
};

/** Whether boat e is among the boats shown. */
export const inView = (fleet: SchroederBernsteinFleet, window: number, element: Element) =>
  has(fleet, element) && indexOf(fleet, element) < shownCount(fleet, window);

const measureHarborPosition = (element: Element) => (isPair(element) ? 0 : element);

/** The boats shown in the order they stand along the harbour: ℤ from small to large, every other fleet as listed. */
export const displayed = (fleet: SchroederBernsteinFleet, window: number): Element[] =>
  fleet.kind === "int" ? sortBy(shown(fleet, window), measureHarborPosition) : shown(fleet, window);

/** Where boat e stands along the harbour (0 = leftmost), or −1 if it is not shown. */
export const slotOf = (fleet: SchroederBernsteinFleet, window: number, element: Element) => {
  const isSameBoat = (x: Element) => sameElement(x, element);
  return findIndex(displayed(fleet, window), isSameBoat);
};
