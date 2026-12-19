import { difference, every, filter, find, flatMap, groupBy, includes, isEqual, map, max, min, range, reduce, some, toPairs, uniq, uniqWith, values, without, xorWith } from "lodash-es";
import { match } from "ts-pattern";
import type { BuildRound, ChuteSpec, CompareRound, ProbeRound } from "./types";

/**
 * Pure rules of the mill. A chute layout is a relation (a list of pairs
 * ⟨sack, basket⟩); it is a function when every sack has exactly one chute.
 * A run is judged in the order the concept asks: no value, two values, the
 * wrong value, then the basket rules (codomain versus range).
 */

export type Chute = ChuteSpec;
export type Mapping = Record<string, string>;

export const sameChute = (chute: Chute, chuteSpec: Chute) => chute[0] === chuteSpec[0] && chute[1] === chuteSpec[1];
export const outOf = (layout: Chute[], sack: string) => map(filter(layout, ([s]) => s === sack), ([, b]) => b);
export const hasChute = (layout: Chute[], chute: Chute) => some(layout, (chuteSpec) => sameChute(chute, chuteSpec));
export const toggleChute = (layout: Chute[], chute: Chute) => (hasChute(layout, chute) ? filter(layout, (chuteSpec) => !sameChute(chute, chuteSpec)) : [...layout, chute]);

export type RunVerdict =
  | { readonly kind: "ok"; readonly filled: string[] }
  | { readonly kind: "none"; readonly sacks: string[] }
  | { readonly kind: "split"; readonly sack: string; readonly baskets: string[] }
  | { readonly kind: "wrong"; readonly sack: string; readonly got: string; readonly want: string[] }
  | { readonly kind: "filled"; readonly basket: string }
  | { readonly kind: "unused"; readonly baskets: string[] };

/** The baskets a card lets a sack go to (a card naming several baskets for one sack, without `choose`, allows none). */
const allowed = (buildRound: BuildRound, sack: string) => {
  const want = buildRound.want[sack] ?? [];
  return buildRound.choose || want.length === 1 ? want : [];
};

/** The basket rules of a card on the baskets that got rice. */
const basketsOk = (buildRound: BuildRound, filled: string[]) =>
  !some(buildRound.empty ?? [], (b) => includes(filled, b)) && (!buildRound.full || every(buildRound.baskets, (basket) => includes(filled, basket)));

export function judgeRun(buildRound: BuildRound, layout: Chute[]): RunVerdict {
  const { sacks, want, empty, full } = buildRound;
  const outs = (text: string) => outOf(layout, text);
  const value = (text: string) => outs(text)[0] ?? "";
  const filled = () => uniq(map(sacks, value));
  const checks: (() => RunVerdict | null)[] = [
    () => {
      const none = filter(sacks, (sack) => outs(sack).length === 0);
      return none.length ? { kind: "none", sacks: none } : null;
    },
    () => {
      const sack = find(sacks, (sack) => outs(sack).length > 1);
      return sack ? { kind: "split", sack, baskets: outs(sack) } : null;
    },
    () => {
      const sack = find(sacks, (sack) => !includes(allowed(buildRound, sack), value(sack)));
      return sack ? { kind: "wrong", sack, got: value(sack), want: want[sack] ?? [] } : null;
    },
    () => {
      const basket = find(empty ?? [], (b) => includes(filled(), b));
      return basket ? { kind: "filled", basket } : null;
    },
    () => {
      const unused = full ? difference(buildRound.baskets, filled()) : [];
      return unused.length ? { kind: "unused", baskets: unused } : null;
    },
  ];
  return reduce(checks, (got: RunVerdict | null, check) => got ?? check(), null) ?? { kind: "ok", filled: filled() };
}

/** Every function the card accepts. */
export function accepted(buildRound: BuildRound): Mapping[] {
  const all = reduce(buildRound.sacks, (sack: Mapping[], s) => flatMap(sack, (entry) => map(allowed(buildRound, s), (b) => ({ ...entry, [s]: b }))), [{}]);
  return filter(all, (entry) => basketsOk(buildRound, uniq(values(entry))));
}

/** Can any chute layout fulfil the card? If not, the right move is to refuse it. */
export const feasible = (buildRound: BuildRound) => accepted(buildRound).length > 0;

const chutesOf = (mapping: Mapping): Chute[] => map(toPairs(mapping), ([s, b]): Chute => [s, b]);

/** Chutes to lay or lift to turn `layout` into the mapping `f`. */
export const editsTo = (layout: Chute[], mapping: Mapping) => xorWith(layout, chutesOf(mapping), sameChute).length;

/** The fewest chute changes that fulfil the card (refusing costs none). */
export const buildPar = (buildRound: BuildRound) => min(map(accepted(buildRound), (entry) => editsTo(buildRound.start ?? [], entry))) ?? 0;

/** An option's values on the test sacks. */
const tableOf = ({ sacks, options }: ProbeRound, index: number) => map(sacks, (sack) => options[index]?.values[sack] ?? "");

/** Is option i right: the same value as the true rule for every sack (extensionality)? */
export const optionRight = (probeRound: ProbeRound, index: number) => isEqual(tableOf(probeRound, index), tableOf(probeRound, probeRound.truth));

/**
 * The fewest tests that always tell the right option apart, whatever the
 * outcomes: options with equal values count as one rule.
 */
export function probePar(probeRound: ProbeRound): number {
  const { options, sacks } = probeRound;
  const depth = (cands: number[], left: string[]): number => {
    if (uniqWith(map(cands, (cand) => tableOf(probeRound, cand)), isEqual).length <= 1) return 0;
    const costs = map(left, (s) => 1 + (max(map(values(groupBy(cands, (cand) => options[cand]?.values[s])), (g) => depth(g, without(left, s)))) ?? 0));
    return min(costs) ?? 0;
  };
  return depth(range(options.length), sacks);
}

/** Two mills are one function when they agree on every sack. */
export const sameMills = ({ sacks, a, b }: CompareRound) => every(sacks, (sack) => a[sack] === b[sack]);

/** Saying "the same" needs no test when the gears show it; "different" needs one telling sack. */
export const comparePar = (compareRound: CompareRound) => (sameMills(compareRound) ? 0 : 1);

export const starsFor = (mistakes: number, over: number, [s3, s2]: [number, number] = [2, 4]): 1 | 2 | 3 =>
  match(mistakes)
    .returnType<1 | 2 | 3>()
    .when(() => mistakes === 0 && over <= s3, () => 3)
    .when(() => mistakes <= 1 && over <= s2, () => 2)
    .otherwise(() => 1);
