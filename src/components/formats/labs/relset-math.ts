import { difference, filter, flatMap, isEmpty, isEqual, join, map, range, reduce, sortBy, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import type { RelSetMatRelationId, RelSetPresetId, RelSetRuleId } from "@/data/schema/relation-set-lab";

export type CellTest = (i: number, j: number) => boolean;

/** Stable key for the cell ⟨i, j⟩ (row = first coordinate, column = second). */
export const cellKey = (i: number, j: number) => `${i}-${j}`;

/** Membership test of a named relation on A = {0, …, n−1}, read off the cell position. */
export const presetTest = (id: RelSetPresetId): CellTest =>
  match(id)
    .with("identity", () => (i: number, j: number) => i === j)
    .with("less", () => (i: number, j: number) => i < j)
    .with("greater", () => (i: number, j: number) => i > j)
    .with("leq", () => (i: number, j: number) => i <= j)
    .with("geq", () => (i: number, j: number) => i >= j)
    .with("empty", () => () => false)
    .with("universal", () => () => true)
    .exhaustive();

/** Membership test of a rule on the natural numbers. */
export const ruleTest = (id: RelSetRuleId): CellTest =>
  match(id)
    .with("lt", () => (n: number, m: number) => n < m)
    .with("gt", () => (n: number, m: number) => n > m)
    .with("eq", () => (n: number, m: number) => n === m)
    .with("double", () => (n: number, m: number) => m === 2 * n)
    .with("sumEven", () => (n: number, m: number) => (n + m) % 2 === 0)
    .with("divides", () => (n: number, m: number) => n > 0 && m % n === 0)
    .with("wild", () => (n: number, m: number) => n > 5 || m * n >= 34)
    .exhaustive();

/** Every cell key of an n × n grid that passes the test, row by row. */
export const relationKeys = (n: number, test: CellTest) =>
  flatMap(range(n), (i) => map(filter(range(n), (j) => test(i, j)), (j) => cellKey(i, j)));

/** Same set of pairs? (order of listing does not matter: extensionality). */
export const sameRelation = (a: string[], b: string[]) => isEqual(sortBy(a), sortBy(b));

/** Fill `#name` placeholders of a KaTeX template. */
export const fillTex = (template: string, vars: Record<string, string>) =>
  reduce(toPairs(vars), (acc, [k, v]) => join(acc.split(`#${k}`), v), template);

/** KaTeX for a finite set; the empty list renders as ∅. */
export const setTex = (items: string[]) => (isEmpty(items) ? "\\emptyset" : `\\{${join(items, ", ")}\\}`);

export const pairTex = (a: string, b: string) => `\\langle ${a}, ${b} \\rangle`;

/** Pairs ⟨x, y⟩ (as KaTeX) of the given cell keys over the labels of A. */
export const keysToPairTex = (keys: string[], labels: string[]) =>
  map(keys, (k) => {
    const [i, j] = map(k.split("-"), Number);
    return pairTex(labels[i], labels[j]);
  });

/** All subsets of the base set, smallest first (∅, {a}, {b}, …, {a, b, c}). */
export const subsetsOf = (base: string[]): string[][] =>
  sortBy(
    reduce<string, string[][]>(base, (smaller, x) => [...smaller, ...map(smaller, (subset) => [...subset, x])], [[]]),
    [(s) => s.length, (s) => join(map(s, (x) => base.indexOf(x)), "")]
  );

export const subsetTex = (s: string[]) => setTex(s);

/** Plain-text label for 3D sprites: "∅" or "{a,b}". */
export const subsetLabel = (s: string[]) => (isEmpty(s) ? "∅" : `{${join(s, ",")}}`);

const isSubset = (a: string[], b: string[]) => isEmpty(difference(a, b));

/** Membership test of a relation on ℘(base), over subset indices. */
export const matTest = (id: RelSetMatRelationId, subsets: string[][]): CellTest =>
  match(id)
    .with("subseteq", () => (i: number, j: number) => isSubset(subsets[i], subsets[j]))
    .with("subsetneq", () => (i: number, j: number) => i !== j && isSubset(subsets[i], subsets[j]))
    .with("identity", () => (i: number, j: number) => i === j)
    .exhaustive();

/** Toggle a key in or out of a list. */
export const toggleKey = (list: string[], key: string) =>
  list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
