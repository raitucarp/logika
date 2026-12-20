import {
  filter,
  flatMap,
  groupBy,
  includes,
  indexOf,
  isEmpty,
  join,
  map,
  some,
  sortBy,
  uniq,
  uniqWith,
} from "lodash-es";
import type { OperationsArrow } from "@/data/schema/operations-lab";
import type { PropertiesArrow } from "@/data/schema/properties-lab";

/** Inside the labs a pair ⟨x, y⟩ is a two-item tuple, like the arrow-graph components expect. */
export type Pair = PropertiesArrow;

export const toPairs = (arrows: OperationsArrow[]): Pair[] => {
  const createToPair = ({ from, to }: OperationsArrow): Pair => [from, to];
  return map(arrows, createToPair);
};

export const pairKey = ([x, y]: Pair) => `${x}>${y}`;

export const samePair = (firstArrow: Pair, secondArrow: Pair) =>
  firstArrow[0] === secondArrow[0] && firstArrow[1] === secondArrow[1];

export const hasPair = (relation: Pair[], x: string, y: string) => {
  const matchesPair = ([first, second]: PropertiesArrow) => first === x && second === y;
  return some(relation, matchesPair);
};

/** Pairs in the order of the members: by first coordinate, then by second; duplicates dropped. */
export const sortPairs = (domain: string[], relation: Pair[]): Pair[] => {
  const measurePairOrder = ([first, second]: PropertiesArrow) =>
    indexOf(domain, first) * domain.length + indexOf(domain, second);
  return sortBy(uniqWith(relation, samePair), measurePairOrder);
};

export const sortMembers = (domain: string[], ids: string[]) => {
  const readIndex = (id: string) => indexOf(domain, id);
  return sortBy(uniq(ids), readIndex);
};

/** R⁻¹ = {⟨y, x⟩ : ⟨x, y⟩ ∈ R}. */
export const converse = (domain: string[], relation: Pair[]): Pair[] => {
  const reversePair = ([x, y]: PropertiesArrow): Pair => [y, x];
  return sortPairs(domain, map(relation, reversePair));
};

/** R ↾ B = R ∩ B²: keep the pairs whose two ends both lie in B. */
export const restrict = (domain: string[], relation: Pair[], subset: string[]): Pair[] => {
  const liesWithinSubset = ([x, y]: PropertiesArrow) => includes(subset, x) && includes(subset, y);
  return sortPairs(domain, filter(relation, liesWithinSubset));
};

/** The pairs the restriction throws away. */
export const restrictCut = (relation: Pair[], subset: string[]): Pair[] => {
  const leavesSubset = ([x, y]: PropertiesArrow) => !(includes(subset, x) && includes(subset, y));
  return filter(relation, leavesSubset);
};

/** The arrows of R that start inside C. */
export const arrowsFrom = (relation: Pair[], subset: string[]): Pair[] => {
  const isInSubset = ([x]: PropertiesArrow) => includes(subset, x);
  return filter(relation, isInSubset);
};

/** R[C] = {y : (∃x ∈ C) Rxy}. */
export const image = (domain: string[], relation: Pair[], subset: string[]): string[] => {
  const readY = ([, y]: PropertiesArrow) => y;
  return sortMembers(domain, map(arrowsFrom(relation, subset), readY));
};

/** One way a relative product earns a pair: ⟨x, y⟩ ∈ first and ⟨y, z⟩ ∈ second. */
export interface Route {
  readonly x: string;
  readonly y: string;
  readonly z: string;
}

/** Every x → y → z walk that takes one arrow of `first` and then one arrow of `second`. */
export const routes = (first: Pair[], second: Pair[]): Route[] => {
  const createRoute = ([x, y]: PropertiesArrow) => {
    const startsAtMiddle = ([start]: PropertiesArrow) => start === y;
    const completeRoute = ([, z]: PropertiesArrow) => ({ x, y, z });
    return map(filter(second, startsAtMiddle), completeRoute);
  };
  return flatMap(first, createRoute);
};

const joinRouteEnds = ({ x, z }: Route): Pair => [x, z];

/** (R | S) = {⟨x, z⟩ : ∃y (Rxy ∧ Syz)}: first R, then S. */
export const product = (domain: string[], first: Pair[], second: Pair[]): Pair[] =>
  sortPairs(domain, map(routes(first, second), joinRouteEnds));

const readPairKey = ({ x, z }: Route) => pairKey([x, z]);

/** The routes of a relative product grouped by the pair they produce, in member order. */
export const productWitnesses = (domain: string[], first: Pair[], second: Pair[]) => {
  const byPair = groupBy(routes(first, second), readPairKey);
  const attachWitnesses = (pair: PropertiesArrow) => ({ pair, via: byPair[pairKey(pair)] ?? [] });
  return map(product(domain, first, second), attachWitnesses);
};

/** KaTeX listing of a set of pairs, e.g. `\{ \langle a, b \rangle \}`; empty → `\emptyset`. */
export const pairsTex = (relation: Pair[]) => {
  const writePairTex = ([first, second]: PropertiesArrow) => `\\langle ${first}, ${second} \\rangle`;
  return isEmpty(relation) ? "\\emptyset" : `\\{ ${join(map(relation, writePairTex), ", ")} \\}`;
};

/** KaTeX listing of a set of members, e.g. `\{ a, c \}`; empty → `\emptyset`. */
export const membersTex = (ids: string[]) => (isEmpty(ids) ? "\\emptyset" : `\\{ ${join(ids, ", ")} \\}`);

/** Fills `{{key}}` slots of a template; unknown keys are left as their name. */
export const fillTemplate = (template: string, slots: Record<string, string>) => {
  const fillSlot = (_: string, key: string) => slots[key] ?? key;
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};

const createLoop = (x: string): Pair => [x, x];

/** The identity Id_A = {⟨x, x⟩ : x ∈ A}. */
export const identity = (domain: string[]): Pair[] => map(domain, createLoop);

export const union = (domain: string[], first: Pair[], second: Pair[]) => sortPairs(domain, [...first, ...second]);

export const minus = (first: Pair[], second: Pair[]) => {
  const isNotPairSecond = ([x, y]: PropertiesArrow) => !hasPair(second, x, y);
  return filter(first, isNotPairSecond);
};
