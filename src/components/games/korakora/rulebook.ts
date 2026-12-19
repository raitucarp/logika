import { find, groupBy, map, min, range, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import { idOf, intOf, isInt, isPair, isSub, member, pairOf, subId, subOf } from "./sets";
import type { RuleKey, SetKind } from "./types";

/**
 * The berthing rules the cards carry, as pure functions on element ids. A
 * rule may give no value (the smallest member of ∅, the size of an endless
 * set) or a value that is not a berth of the other island (−1 in ℕ, an odd
 * number among the even berths). `sail` applies a rule to the drawn boats
 * and reports what went wrong on them: a boat with no berth, or two boats
 * in one berth.
 */

const num = (f: (n: number) => number) => (id: string) => (isInt(id) ? idOf(f(intOf(id))) : null);
const pair = (f: (n: number, m: number) => string | null) => (id: string) => (isPair(id) ? f(...pairOf(id)) : null);
const sub = (f: (members: number[]) => string | null) => (id: string) => {
  if (!isSub(id)) return null;
  const sub = subOf(id);
  return sub.isEndless ? null : f(sub.members);
};

/** The smallest member is written first even in an endless set ("{1,3,5,…}" → 1). */
const least = (id: string) => (isSub(id) ? (min(subOf(id).members) ?? null) : null);

export function apply(rule: RuleKey, id: string): string | null {
  return match(rule)
    .with("id", () => id)
    .with("neg", () => num((n) => -n)(id))
    .with("half", () => num((n) => Math.floor(n / 2))(id))
    .with("double", () => num((n) => 2 * n)(id))
    .with("quad", () => num((n) => 4 * n)(id))
    .with("odd", () => num((n) => 2 * n + 1)(id))
    .with("succ", () => num((n) => n + 1)(id))
    .with("pred", () => num((n) => n - 1)(id))
    .with("pairN0", () => (isInt(id) ? `${intOf(id)},0` : null))
    .with("pairPred", () => (isInt(id) ? `${intOf(id) - 1},1` : null))
    .with("pairHalf", () => (isInt(id) ? `${Math.floor(intOf(id) / 2)},0` : null))
    .with("sum", () => pair((n, m) => idOf(n + m))(id))
    .with("prod", () => pair((n, m) => idOf(n * m))(id))
    .with("pow23", () => pair((n, m) => idOf(2 ** n * 3 ** m))(id))
    .with("diff", () => pair((n, m) => idOf(n - m))(id))
    .with("abs", () => num(Math.abs)(id))
    .with("abs1", () => num((n) => Math.abs(n) + 1)(id))
    .with("zigPos", () => num((n) => (n > 0 ? 2 * n : 3 - 2 * n))(id))
    .with("zPair", () => match(id)
      .when(() => isInt(id), () => intOf(id) >= 0 ? `${intOf(id)},0` : `0,${-intOf(id)}`)
      .otherwise(() => null))
    .with("zPairBad", () => (isInt(id) ? `${Math.abs(intOf(id))},0` : null))
    .with("single", () => (isInt(id) ? subId([intOf(id)]) : null))
    .with("empty", () => "{}")
    .with("card", () => sub((ms) => idOf(ms.length))(id))
    .with("least", () => {
      const m = least(id);
      return m === null ? null : idOf(m);
    })
    .with("bin", () => sub((ms) => idOf(sumBy(ms, (k) => 2 ** k)))(id))
    .exhaustive();
}

/** One drawn boat sailed by a rule: its berth, or null when the rule finds it none. */
export interface Voyage {
  readonly from: string;
  readonly to: string | null;
}

export interface Sailing {
  readonly voyages: Voyage[];
  /** Boats with no berth on the other island. */
  readonly lost: string[];
  /** Berths that two or more boats were sent to, with the boats. */
  readonly clashes: { readonly to: string; readonly from: string[] }[];
}

/** Sail every drawn boat by a rule into the berths of `kind`. */
export function sail(rule: RuleKey, boats: string[], kind: SetKind): Sailing {
  const voyages = map(boats, (from) => {
    const to = apply(rule, from);
    return { from, to: to !== null && member(kind, to) ? to : null };
  });
  const lost = map(voyages.filter(({ to }) => to === null), "from");
  const groups = groupBy(voyages.filter(({ to }) => to !== null), "to");
  const clashes = map(
    Object.keys(groups).filter((to) => groups[to].length > 1),
    (to) => ({ to, from: map(groups[to], "from") })
  );
  return { voyages, lost, clashes };
}

/**
 * The boat of a numeric fleet of `kind` that a rule sends to `to`. The rules
 * used with it (2n, 2n + 1) never send a boat to a smaller number, so a search
 * among −|to| − 2 … |to| + 2 is exact.
 */
export function preimage(rule: RuleKey, to: string, kind: SetKind): string | null {
  const n = Math.abs(intOf(to)) + 2;
  const hit = find(map(range(-n, n + 1), idOf), (x) => member(kind, x) && apply(rule, x) === to);
  return hit ?? null;
}
