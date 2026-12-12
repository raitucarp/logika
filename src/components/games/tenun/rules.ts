import { difference, every, filter, find, flatMap, includes, isEqual, map, sortBy, union, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { PairSpec } from "./types";

/**
 * Pure relation algebra of the workshop. A relation is a sorted list of pair
 * keys "x|y", so union, difference and equality are plain set operations.
 */

export type Pair = [string, string];
export type Rel = string[];

const SEP = "|";

export const keyOf = (x: string, y: string) => `${x}${SEP}${y}`;
export const pairOf = (k: string): Pair => k.split(SEP) as Pair;
export const rel = (pairs: PairSpec[]): Rel => sortBy(uniq(map(pairs, ([x, y]) => keyOf(x, y))));
export const pairsOf = (r: Rel): Pair[] => map(r, pairOf);
export const isLoop = (k: string) => {
  const [x, y] = pairOf(k);
  return x === y;
};

/** R⁻¹ = {⟨y, x⟩ : ⟨x, y⟩ ∈ R}. */
export const inverse = (r: Rel): Rel => rel(map(pairsOf(r), ([x, y]): Pair => [y, x]));

/** (R | S) = {⟨x, z⟩ : ∃y (Rxy ∧ Syz)}: an R step first, then an S step. */
export const compose = (r: Rel, s: Rel): Rel =>
  rel(flatMap(pairsOf(r), ([x, y]) => map(filter(pairsOf(s), ([y2]) => y2 === y), ([, z]): Pair => [x, z])));

/** The middle pegs y with Rxy and Syz (the hidden knots of a spliced thread). */
export const middles = (r: Rel, s: Rel, x: string, z: string) =>
  map(filter(pairsOf(r), ([x1, y]) => x1 === x && includes(s, keyOf(y, z))), 1);

/** R↾A = R ∩ A²: both ends must lie in A. */
export const restrict = (r: Rel, a: string[]): Rel => filter(r, (k) => every(pairOf(k), (v) => includes(a, v)));

/** R[A] = {y : (∃x ∈ A) Rxy}: a set of pegs, not of threads. */
export const image = (r: Rel, a: string[]): string[] => sortBy(uniq(map(filter(pairsOf(r), ([x]) => includes(a, x)), 1)));

export const join = (r: Rel, s: Rel): Rel => sortBy(union(r, s));
export const minus = (r: Rel, s: Rel): Rel => difference(r, s);
export const identity = (ids: string[]): Rel => rel(map(ids, (x): Pair => [x, x]));

export const sameRel = (a: Rel, b: Rel) => isEqual(sortBy(a), sortBy(b));
export const sameSet = (a: string[], b: string[]) => isEqual(sortBy(uniq(a)), sortBy(uniq(b)));

/** Threads of `want` missing from `have`, and threads of `have` that `want` lacks. */
export const diff = (have: string[], want: string[]) => ({ miss: difference(want, have), extra: difference(have, want) });

/** One power step with witnesses: Rⁿ⁺¹ = Rⁿ | R, each pair carrying an n+1 step chain. */
export function nextPower(cur: Rel, chains: Record<string, string[]>, base: Rel) {
  const next = compose(cur, base);
  const via = (k: string) => {
    const [x, z] = pairOf(k);
    const y = find(pairsOf(cur), ([x1, y1]) => x1 === x && includes(base, keyOf(y1, z)));
    return [...(chains[keyOf(x, y?.[1] ?? x)] ?? [x]), z];
  };
  return { next, chains: Object.fromEntries(map(next, (k) => [k, via(k)])) as Record<string, string[]> };
}

/** R⁺ with the first (shortest) chain of every pair: splice powers until nothing new appears. */
export function closureChains(base: Rel): Record<string, string[]> {
  const step = (cur: Rel, curChains: Record<string, string[]>, seen: Record<string, string[]>): Record<string, string[]> => {
    const fresh = filter(cur, (k) => !(k in seen));
    if (fresh.length === 0) return seen;
    const all = { ...seen, ...Object.fromEntries(map(fresh, (k) => [k, curChains[k]])) };
    const { next, chains } = nextPower(cur, curChains, base);
    return step(next, chains, all);
  };
  return step(base, Object.fromEntries(map(pairsOf(base), ([x, y]) => [keyOf(x, y), [x, y]])), {});
}

/** Stars from waste: tool uses beyond par, plus two for every mistake. */
export const starsFor = (uses: number, par: number, mistakes: number): 1 | 2 | 3 =>
  match(Math.max(0, uses - par) + 2 * mistakes)
    .with(0, () => 3 as const)
    .when((w) => w <= 2, () => 2 as const)
    .otherwise(() => 1 as const);
