import { ceil, filter, map, range } from "lodash-es";
import { match } from "ts-pattern";
import type { EnmRuleId, EnmTargetId } from "@/data/schema/enumeration-lab";

/** Rules that are functions f: ℤ⁺ → ℤ, so f(n) can be computed for every turn n. */
export type EnmFunctionRuleId = Exclude<EnmRuleId, "oddsEvens" | "countdown">;

export const isFunctionRule = (id: EnmRuleId): id is EnmFunctionRuleId => id !== "oddsEvens" && id !== "countdown";

/** The door called at turn n ≥ 1. The hop follows the source: f(n) = (−1)ⁿ⌈(n − 1)/2⌉, i.e. 0, 1, −1, 2, −2, … */
export const ruleValue = (id: EnmFunctionRuleId, n: number): number =>
  match(id)
    .with("identity", () => n)
    .with("shift", () => n - 1)
    .with("double", () => 2 * n)
    .with("odd", () => 2 * n - 1)
    .with("square", () => n * n)
    .with("hop", () => (n % 2 === 0 ? 1 : -1) * ceil((n - 1) / 2) + 0)
    .with("twice", () => ceil(n / 2))
    .exhaustive();

const isSquare = (x: number) => x >= 1 && Number.isInteger(Math.sqrt(x));

/** Is door x a member of the set? */
export const inTarget = (id: EnmTargetId, x: number): boolean =>
  match(id)
    .with("posInt", () => x >= 1)
    .with("nat", () => x >= 0)
    .with("int", () => true)
    .with("even", () => x >= 2 && x % 2 === 0)
    .with("square", () => isSquare(x))
    .exhaustive();

/** Where door x stands in a calling order. */
export type EnmPosition =
  | { kind: "found"; n: number }
  | { kind: "missing" }
  /** Odds then evens: the k-th even door comes after all the odd ones, at "∞ + k". */
  | { kind: "late"; k: number }
  /** Counting down from "the last door": no turn has a finite number. */
  | { kind: "noFirst" };

const found = (n: number): EnmPosition => ({ kind: "found", n });
const missing: EnmPosition = { kind: "missing" };

/** Odds then evens: an odd door has its turn, an even one waits behind all the odd ones. */
const oddsEvensAt = (x: number): EnmPosition => {
  if (x < 1) return missing;
  return x % 2 !== 0 ? found((x + 1) / 2) : { kind: "late", k: x / 2 };
};

/** The first turn at which door x is called (computed exactly, not searched). */
export const positionOf = (id: EnmRuleId, x: number): EnmPosition =>
  match(id)
    .with("identity", () => (x >= 1 ? found(x) : missing))
    .with("shift", () => (x >= 0 ? found(x + 1) : missing))
    .with("double", () => (x >= 2 && x % 2 === 0 ? found(x / 2) : missing))
    .with("odd", () => (x >= 1 && x % 2 !== 0 ? found((x + 1) / 2) : missing))
    .with("square", () => (isSquare(x) ? found(Math.sqrt(x)) : missing))
    .with("hop", () => found(x > 0 ? 2 * x : -2 * x + 1))
    .with("twice", () => (x >= 1 ? found(2 * x - 1) : missing))
    .with("oddsEvens", () => oddsEvensAt(x))
    .with("countdown", (): EnmPosition => (x >= 1 ? { kind: "noFirst" } : missing))
    .exhaustive();

/** Every turn (up to `upTo`) at which door x is called; more than one only for a redundant order. */
export const turnsOf = (id: EnmRuleId, x: number, upTo: number): number[] =>
  isFunctionRule(id) ? filter(range(1, upTo + 1), (n) => ruleValue(id, n) === x) : [];

/** One token of a written list: a door number, or the ellipsis "…" of a list that runs on. */
export type ListToken = { kind: "door"; x: number } | { kind: "more" };

const doors = (xs: number[]): ListToken[] => map(xs, (x) => ({ kind: "door" as const, x }));
const more: ListToken = { kind: "more" };

/** The list as written on paper, `len` doors long: f(1), f(2), …; Bue Itak's two orders as he writes them. */
export const listTokens = (id: EnmRuleId, len: number): ListToken[] => {
  if (isFunctionRule(id)) return [...doors(map(range(1, len + 1), (n) => ruleValue(id, n))), more];
  const half = ceil(len / 2);
  return match(id)
    .with("oddsEvens", () => [...doors(map(range(1, half + 1), (k) => 2 * k - 1)), more, ...doors(map(range(1, half + 1), (k) => 2 * k)), more])
    .with("countdown", () => [more, ...doors(range(len, 0, -1))])
    .exhaustive();
};

/** KaTeX of a written list, e.g. `2, 4, 6, \dots`. */
export const listTex = (tokens: ListToken[]) =>
  map(tokens, (token) => (token.kind === "more" ? "\\dots" : String(token.x))).join(", ");

/** Fills `{{slot}}` placeholders of a JSON template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => String(slots[key] ?? key));
