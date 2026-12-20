import { constant, find, map, range, some, take } from "lodash-es";
import { match } from "ts-pattern";
import type { EquinumerosityRule, EquinumerositySetKind } from "@/data/schema/equinumerosity-lab";

/** Whether v belongs to the endless row `kind`. */
export const inKind = (kind: EquinumerositySetKind, number: number) =>
  Number.isInteger(number) &&
  match(kind)
    .with("nat", constant(number >= 0))
    .with("posInt", constant(number >= 1))
    .with("evens", constant(number >= 0 && number % 2 === 0))
    .with("int", constant(true))
    .exhaustive();

const toEvenNumber = (index: number) => 2 * index;
const toAlternatingInteger = (index: number) => (index % 2 === 1 ? (index + 1) / 2 : -index / 2);

/** The first k members of a row in its listing order (ℤ as 0, 1, −1, 2, −2, …). */
export const listing = (kind: EquinumerositySetKind, memberCount: number) => {
  const whenNat = () => range(0, memberCount);
  const whenPositiveIntegers = () => range(1, memberCount + 1);
  const whenEvens = () => map(range(0, memberCount), toEvenNumber);
  const whenIntegers = () => map(range(0, memberCount), toAlternatingInteger);
  return match(kind)
    .with("nat", whenNat)
    .with("posInt", whenPositiveIntegers)
    .with("evens", whenEvens)
    .with("int", whenIntegers)
    .exhaustive();
};

/** The k members drawn on a row, smallest first (ℤ centred on 0). */
export const shownRow = (kind: EquinumerositySetKind, memberCount: number) =>
  kind === "int"
    ? range(-Math.floor((memberCount - 1) / 2), Math.ceil((memberCount + 1) / 2))
    : listing(kind, memberCount);

export const applyRule = ({ kind, multiplier, offset }: EquinumerosityRule, argument: number) => {
  const whenPairDown = () => (multiplier ?? 1) * Math.floor(argument / 2);
  const whenAlternate = () => (argument % 2 === 0 ? argument / 2 : -(argument - 1) / 2);
  return match(kind)
    .with("linear", constant((multiplier ?? 1) * argument + (offset ?? 0)))
    .with("pairDown", whenPairDown)
    .with("alternate", whenAlternate)
    .with("square", constant(argument * argument))
    .exhaustive();
};

/** A number as drawn on a row, with a true minus sign. */
export const numberText = (number: number) => (number < 0 ? `−${-number}` : String(number));

export interface RuleReport {
  /** A member sent outside the right row, if any. */
  readonly outside: { member: number; image: number } | null;
  /** Two members sharing an image, if any. */
  readonly clash: { firstMember: number; secondMember: number; image: number } | null;
  /** A member of the right row nobody reaches, if any. */
  readonly miss: number | null;
  readonly isFunction: boolean;
  readonly isInjective: boolean;
  readonly isSurjective: boolean;
  readonly isBijective: boolean;
}

/** How far the bench probes an endless rule for witnesses. */
const PROBE = 200;
const TARGETS = 25;

/** Judges a rule between two endless rows by searching its first members for the witness of each failure. */
export function judgeRule(
  from: EquinumerositySetKind,
  to: EquinumerositySetKind,
  rule: EquinumerosityRule
): RuleReport {
  const xValues = listing(from, PROBE);
  const imageOf = (x: number) => applyRule(rule, x);
  const isImageOutsideTarget = (x: number) => !inKind(to, imageOf(x));
  const out = find(xValues, isImageOutsideTarget);
  const repeatsEarlierImage = (x: number, index: number) => {
    const hasSameImage = (earlier: number) => imageOf(earlier) === imageOf(x);
    return some(take(xValues, index), hasSameImage);
  };
  const second = find(xValues, repeatsEarlierImage);
  const sharesImageWithSecond = (xValue: number) => second !== undefined && imageOf(xValue) === imageOf(second);
  const first = find(xValues, sharesImageWithSecond);
  const isNeverReached = (y: number) => {
    const reachesTarget = (x: number) => imageOf(x) === y;
    return !some(xValues, reachesTarget);
  };
  const miss = find(listing(to, TARGETS), isNeverReached);
  const isFunction = out === undefined;
  const isInjective = isFunction && second === undefined;
  const isSurjective = isFunction && miss === undefined;
  return {
    outside: out === undefined ? null : { member: out, image: imageOf(out) },
    clash:
      second === undefined || first === undefined
        ? null
        : { firstMember: first, secondMember: second, image: imageOf(second) },
    miss: miss ?? null,
    isFunction,
    isInjective,
    isSurjective,
    isBijective: isInjective && isSurjective,
  };
}
