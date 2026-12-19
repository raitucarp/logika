import { filter, flatMap, groupBy, includes, indexOf, isEmpty, join, map, some, sortBy, uniq, uniqWith } from "lodash-es";
import type { OpsArrow } from "@/data/schema/operations-lab";
import type { PropertiesArrow } from "@/data/schema/properties-lab";

/** Inside the labs a pair ⟨x, y⟩ is a two-item tuple, like the arrow-graph components expect. */
export type Pair = PropertiesArrow;

export const toPairs = (arrows: OpsArrow[]): Pair[] => map(arrows, ({ from, to }): Pair => [from, to]);

export const pairKey = ([x, y]: Pair) => `${x}>${y}`;

export const samePair = (p: Pair, q: Pair) => p[0] === q[0] && p[1] === q[1];

export const hasPair = (rel: Pair[], x: string, y: string) => some(rel, ([a, b]) => a === x && b === y);

/** Pairs in the order of the members: by first coordinate, then by second; duplicates dropped. */
export const sortPairs = (domain: string[], rel: Pair[]): Pair[] =>
  sortBy(uniqWith(rel, samePair), ([a, b]) => indexOf(domain, a) * domain.length + indexOf(domain, b));

export const sortMembers = (domain: string[], ids: string[]) => sortBy(uniq(ids), (id) => indexOf(domain, id));

/** R⁻¹ = {⟨y, x⟩ : ⟨x, y⟩ ∈ R}. */
export const converse = (domain: string[], rel: Pair[]): Pair[] => sortPairs(domain, map(rel, ([x, y]): Pair => [y, x]));

/** R ↾ B = R ∩ B²: keep the pairs whose two ends both lie in B. */
export const restrict = (domain: string[], rel: Pair[], b: string[]): Pair[] =>
  sortPairs(domain, filter(rel, ([x, y]) => includes(b, x) && includes(b, y)));

/** The pairs the restriction throws away. */
export const restrictCut = (rel: Pair[], b: string[]): Pair[] => filter(rel, ([x, y]) => !(includes(b, x) && includes(b, y)));

/** The arrows of R that start inside C. */
export const arrowsFrom = (rel: Pair[], c: string[]): Pair[] => filter(rel, ([x]) => includes(c, x));

/** R[C] = {y : (∃x ∈ C) Rxy}. */
export const image = (domain: string[], rel: Pair[], c: string[]): string[] => sortMembers(domain, map(arrowsFrom(rel, c), ([, y]) => y));

/** One way a relative product earns a pair: ⟨x, y⟩ ∈ first and ⟨y, z⟩ ∈ second. */
export interface Route {
  readonly x: string;
  readonly y: string;
  readonly z: string;
}

/** Every x → y → z walk that takes one arrow of `first` and then one arrow of `second`. */
export const routes = (first: Pair[], second: Pair[]): Route[] =>
  flatMap(first, ([x, y]) => map(filter(second, ([b]) => b === y), ([, z]) => ({ x, y, z })));

/** (R | S) = {⟨x, z⟩ : ∃y (Rxy ∧ Syz)}: first R, then S. */
export const product = (domain: string[], first: Pair[], second: Pair[]): Pair[] =>
  sortPairs(domain, map(routes(first, second), ({ x, z }): Pair => [x, z]));

/** The routes of a relative product grouped by the pair they produce, in member order. */
export const productWitnesses = (domain: string[], first: Pair[], second: Pair[]) => {
  const byPair = groupBy(routes(first, second), ({ x, z }) => pairKey([x, z]));
  return map(product(domain, first, second), (pair) => ({ pair, via: byPair[pairKey(pair)] ?? [] }));
};

/** KaTeX listing of a set of pairs, e.g. `\{ \langle a, b \rangle \}`; empty → `\emptyset`. */
export const pairsTex = (rel: Pair[]) =>
  isEmpty(rel) ? "\\emptyset" : `\\{ ${join(map(rel, ([a, b]) => `\\langle ${a}, ${b} \\rangle`), ", ")} \\}`;

/** KaTeX listing of a set of members, e.g. `\{ a, c \}`; empty → `\emptyset`. */
export const membersTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{ ${join(ids, ", ")} \\}`);

/** Fills `{{key}}` slots of a template; unknown keys are left as their name. */
export const fillTemplate = (template: string, slots: Record<string, string>) =>
  template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => slots[key] ?? key);

/** The identity Id_A = {⟨x, x⟩ : x ∈ A}. */
export const identity = (domain: string[]): Pair[] => map(domain, (x): Pair => [x, x]);

export const union = (domain: string[], a: Pair[], b: Pair[]) => sortPairs(domain, [...a, ...b]);

export const minus = (a: Pair[], b: Pair[]) => filter(a, ([x, y]) => !hasPair(b, x, y));
