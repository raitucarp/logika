import { ceil, constant, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { EnumerationRuleId, EnumerationTargetId } from "@/data/schema/enumeration-lab";

/** Rules that are functions f: ℤ⁺ → ℤ, so f(n) can be computed for every turn n. */
export type EnumerationFunctionRuleId = Exclude<EnumerationRuleId, "oddsEvens" | "countdown">;

export const isFunctionRule = (id: EnumerationRuleId): id is EnumerationFunctionRuleId =>
  id !== "oddsEvens" && id !== "countdown";

/** The door called at turn n ≥ 1. The hop follows the source: f(n) = (−1)ⁿ⌈(n − 1)/2⌉, i.e. 0, 1, −1, 2, −2, … */
export const ruleValue = (id: EnumerationFunctionRuleId, turn: number): number => {
  const whenHopValue = () => (turn % 2 === 0 ? 1 : -1) * ceil((turn - 1) / 2) + 0;
  const whenTwiceValue = () => ceil(turn / 2);
  return match(id)
    .with("identity", constant(turn))
    .with("shift", constant(turn - 1))
    .with("double", constant(2 * turn))
    .with("odd", constant(2 * turn - 1))
    .with("square", constant(turn * turn))
    .with("hop", whenHopValue)
    .with("twice", whenTwiceValue)
    .exhaustive();
};

const isSquare = (x: number) => x >= 1 && Number.isInteger(Math.sqrt(x));

/** Is door x a member of the set? */
export const inTarget = (id: EnumerationTargetId, x: number): boolean => {
  const whenSquareMember = () => isSquare(x);
  return match(id)
    .with("posInt", constant(x >= 1))
    .with("nat", constant(x >= 0))
    .with("int", constant(true))
    .with("even", constant(x >= 2 && x % 2 === 0))
    .with("square", whenSquareMember)
    .exhaustive();
};

/** Where door x stands in a calling order. */
export type EnumerationPosition =
  | { kind: "found"; turn: number }
  | { kind: "missing" }
  /** Odds then evens: the k-th even door comes after all the odd ones, at "∞ + k". */
  | { kind: "late"; lateRank: number }
  /** Counting down from "the last door": no turn has a finite number. */
  | { kind: "noFirst" };

const found = (turn: number): EnumerationPosition => ({ kind: "found", turn });
const missing: EnumerationPosition = { kind: "missing" };

/** Odds then evens: an odd door has its turn, an even one waits behind all the odd ones. */
const oddsEvensAt = (x: number): EnumerationPosition => {
  if (x < 1) return missing;
  return x % 2 !== 0 ? found((x + 1) / 2) : { kind: "late", lateRank: x / 2 };
};

/** The first turn at which door x is called (computed exactly, not searched). */
export const positionOf = (id: EnumerationRuleId, x: number): EnumerationPosition => {
  const whenIdentity = () => (x >= 1 ? found(x) : missing);
  const whenShift = () => (x >= 0 ? found(x + 1) : missing);
  const whenDouble = () => (x >= 2 && x % 2 === 0 ? found(x / 2) : missing);
  const whenOdd = () => (x >= 1 && x % 2 !== 0 ? found((x + 1) / 2) : missing);
  const whenSquarePosition = () => (isSquare(x) ? found(Math.sqrt(x)) : missing);
  const whenHopPosition = () => found(x > 0 ? 2 * x : -2 * x + 1);
  const whenTwicePosition = () => (x >= 1 ? found(2 * x - 1) : missing);
  const whenOddsEvensPosition = () => oddsEvensAt(x);
  const whenCountdownPosition = (): EnumerationPosition => (x >= 1 ? { kind: "noFirst" } : missing);
  return match(id)
    .with("identity", whenIdentity)
    .with("shift", whenShift)
    .with("double", whenDouble)
    .with("odd", whenOdd)
    .with("square", whenSquarePosition)
    .with("hop", whenHopPosition)
    .with("twice", whenTwicePosition)
    .with("oddsEvens", whenOddsEvensPosition)
    .with("countdown", whenCountdownPosition)
    .exhaustive();
};

/** Every turn (up to `upTo`) at which door x is called; more than one only for a redundant order. */
export const turnsOf = (id: EnumerationRuleId, x: number, upTo: number): number[] => {
  if (!isFunctionRule(id)) return [];
  const callsDoor = (index: number) => ruleValue(id, index) === x;
  return filter(range(1, upTo + 1), callsDoor);
};

/** One token of a written list: a door number, or the ellipsis "…" of a list that runs on. */
export type ListToken = { kind: "door"; x: number } | { kind: "more" };

const createDoor = (x: number) => ({ kind: "door" as const, x });

const doors = (xValues: number[]): ListToken[] => map(xValues, createDoor);
const more: ListToken = { kind: "more" };

const createOddNumber = (index: number) => 2 * index - 1;
const createEvenNumber = (index: number) => 2 * index;

/** The list as written on paper, `len` doors long: f(1), f(2), …; Bue Itak's two orders as he writes them. */
export const listTokens = (id: EnumerationRuleId, length: number): ListToken[] => {
  if (isFunctionRule(id)) {
    const readRuleDoor = (index: number) => ruleValue(id, index);
    return [...doors(map(range(1, length + 1), readRuleDoor)), more];
  }
  const half = ceil(length / 2);
  const whenOddsEvensList = () => [
    ...doors(map(range(1, half + 1), createOddNumber)),
    more,
    ...doors(map(range(1, half + 1), createEvenNumber)),
    more,
  ];
  const whenCountdownList = () => [more, ...doors(range(length, 0, -1))];
  return match(id).with("oddsEvens", whenOddsEvensList).with("countdown", whenCountdownList).exhaustive();
};

const writeToken = (token: ListToken) => (token.kind === "more" ? "\\dots" : String(token.x));

/** KaTeX of a written list, e.g. `2, 4, 6, \dots`. */
export const listTex = (tokens: ListToken[]) => map(tokens, writeToken).join(", ");

/** Fills `{{slot}}` placeholders of a JSON template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) => {
  const fillPlaceholder = (_: string, key: string) => String(slots[key] ?? key);
  return template.replace(/\{\{(\w+)\}\}/g, fillPlaceholder);
};
