import { difference, every, filter, find, flatMap, groupBy, includes, isEqual, map, max, min, range, reduce, some, toPairs, uniq, uniqWith, values, without, xorWith } from "lodash-es";
import type { BuildRound, ChuteSpec, CompareRound, ProbeRound } from "./types";

/**
 * Pure rules of the mill. A chute layout is a relation (a list of pairs
 * ⟨sack, basket⟩); it is a function when every sack has exactly one chute.
 * A run is judged in the order the concept asks: no value, two values, the
 * wrong value, then the basket rules (codomain versus range).
 */

export type Chute = ChuteSpec;
export type Mapping = Record<string, string>;

export const sameChute = (a: Chute, b: Chute) => a[0] === b[0] && a[1] === b[1];
export const outOf = (layout: Chute[], sack: string) => map(filter(layout, ([s]) => s === sack), ([, b]) => b);
export const hasChute = (layout: Chute[], c: Chute) => some(layout, (d) => sameChute(c, d));
export const toggleChute = (layout: Chute[], c: Chute) => (hasChute(layout, c) ? filter(layout, (d) => !sameChute(c, d)) : [...layout, c]);

export type RunVerdict =
  | { kind: "ok"; filled: string[] }
  | { kind: "none"; sacks: string[] }
  | { kind: "split"; sack: string; baskets: string[] }
  | { kind: "wrong"; sack: string; got: string; want: string[] }
  | { kind: "filled"; basket: string }
  | { kind: "unused"; baskets: string[] };

/** The baskets a card lets a sack go to (a card naming several baskets for one sack, without `choose`, allows none). */
const allowed = (r: BuildRound, sack: string) => {
  const want = r.want[sack] ?? [];
  return r.choose || want.length === 1 ? want : [];
};

/** The basket rules of a card on the baskets that got rice. */
const basketsOk = (r: BuildRound, filled: string[]) =>
  !some(r.empty ?? [], (b) => includes(filled, b)) && (!r.full || every(r.baskets, (b) => includes(filled, b)));

export function judgeRun(r: BuildRound, layout: Chute[]): RunVerdict {
  const outs = (s: string) => outOf(layout, s);
  const value = (s: string) => outs(s)[0] ?? "";
  const filled = () => uniq(map(r.sacks, value));
  const checks: (() => RunVerdict | null)[] = [
    () => {
      const none = filter(r.sacks, (s) => outs(s).length === 0);
      return none.length ? { kind: "none", sacks: none } : null;
    },
    () => {
      const sack = find(r.sacks, (s) => outs(s).length > 1);
      return sack ? { kind: "split", sack, baskets: outs(sack) } : null;
    },
    () => {
      const sack = find(r.sacks, (s) => !includes(allowed(r, s), value(s)));
      return sack ? { kind: "wrong", sack, got: value(sack), want: r.want[sack] ?? [] } : null;
    },
    () => {
      const basket = find(r.empty ?? [], (b) => includes(filled(), b));
      return basket ? { kind: "filled", basket } : null;
    },
    () => {
      const unused = r.full ? difference(r.baskets, filled()) : [];
      return unused.length ? { kind: "unused", baskets: unused } : null;
    },
  ];
  return reduce(checks, (got: RunVerdict | null, check) => got ?? check(), null) ?? { kind: "ok", filled: filled() };
}

/** Every function the card accepts. */
export function accepted(r: BuildRound): Mapping[] {
  const all = reduce(r.sacks, (fs: Mapping[], s) => flatMap(fs, (f) => map(allowed(r, s), (b) => ({ ...f, [s]: b }))), [{}]);
  return filter(all, (f) => basketsOk(r, uniq(values(f))));
}

/** Can any chute layout fulfil the card? If not, the right move is to refuse it. */
export const feasible = (r: BuildRound) => accepted(r).length > 0;

const chutesOf = (f: Mapping): Chute[] => map(toPairs(f), ([s, b]): Chute => [s, b]);

/** Chutes to lay or lift to turn `layout` into the mapping `f`. */
export const editsTo = (layout: Chute[], f: Mapping) => xorWith(layout, chutesOf(f), sameChute).length;

/** The fewest chute changes that fulfil the card (refusing costs none). */
export const buildPar = (r: BuildRound) => min(map(accepted(r), (f) => editsTo(r.start ?? [], f))) ?? 0;

/** An option's values on the test sacks. */
const tableOf = (r: ProbeRound, i: number) => map(r.sacks, (s) => r.options[i]?.values[s] ?? "");

/** Is option i right: the same value as the true rule for every sack (extensionality)? */
export const optionRight = (r: ProbeRound, i: number) => isEqual(tableOf(r, i), tableOf(r, r.truth));

/**
 * The fewest tests that always tell the right option apart, whatever the
 * outcomes: options with equal values count as one rule.
 */
export function probePar(r: ProbeRound): number {
  const depth = (cands: number[], left: string[]): number => {
    if (uniqWith(map(cands, (c) => tableOf(r, c)), isEqual).length <= 1) return 0;
    const costs = map(left, (s) => 1 + (max(map(values(groupBy(cands, (c) => r.options[c]?.values[s])), (g) => depth(g, without(left, s)))) ?? 0));
    return min(costs) ?? 0;
  };
  return depth(range(r.options.length), r.sacks);
}

/** Two mills are one function when they agree on every sack. */
export const sameMills = (r: CompareRound) => every(r.sacks, (s) => r.a[s] === r.b[s]);

/** Saying "the same" needs no test when the gears show it; "different" needs one telling sack. */
export const comparePar = (r: CompareRound) => (sameMills(r) ? 0 : 1);

export const starsFor = (mistakes: number, over: number, [s3, s2]: [number, number] = [2, 4]): 1 | 2 | 3 =>
  mistakes === 0 && over <= s3 ? 3 : mistakes <= 1 && over <= s2 ? 2 : 1;
