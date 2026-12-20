import { difference, filter, flatMap, isEmpty, isEqual, join, map, range, reduce, sortBy, toPairs } from "lodash-es";
import { match } from "ts-pattern";
import type {
  RelationSetMaterialRelationId,
  RelationSetPresetId,
  RelationSetRuleId,
} from "@/data/schema/relation-set-lab";

export type CellTest = (index: number, innerIndex: number) => boolean;

/** Stable key for the cell ⟨i, j⟩ (row = first coordinate, column = second). */
export const cellKey = (index: number, innerIndex: number) => `${index}-${innerIndex}`;

const whenIdentity = () => (index: number, innerIndex: number) => index === innerIndex;
const whenLess = () => (index: number, innerIndex: number) => index < innerIndex;
const whenGreater = () => (index: number, innerIndex: number) => index > innerIndex;
const whenLessOrEqual = () => (index: number, innerIndex: number) => index <= innerIndex;
const whenGeq = () => (index: number, innerIndex: number) => index >= innerIndex;
const whenEmpty = () => () => false;
const whenUniversal = () => () => true;

/** Membership test of a named relation on A = {0, …, n−1}, read off the cell position. */
export const presetTest = (id: RelationSetPresetId): CellTest =>
  match(id)
    .with("identity", whenIdentity)
    .with("less", whenLess)
    .with("greater", whenGreater)
    .with("leq", whenLessOrEqual)
    .with("geq", whenGeq)
    .with("empty", whenEmpty)
    .with("universal", whenUniversal)
    .exhaustive();

const whenLessRule = () => (first: number, second: number) => first < second;
const whenGreaterRule = () => (first: number, second: number) => first > second;
const whenEqualRule = () => (first: number, second: number) => first === second;
const whenDouble = () => (first: number, second: number) => second === 2 * first;
const whenSumEven = () => (first: number, second: number) => (first + second) % 2 === 0;
const whenDivides = () => (first: number, second: number) => first > 0 && second % first === 0;
const whenWild = () => (first: number, second: number) => first > 5 || second * first >= 34;

/** Membership test of a rule on the natural numbers. */
export const ruleTest = (id: RelationSetRuleId): CellTest =>
  match(id)
    .with("lt", whenLessRule)
    .with("gt", whenGreaterRule)
    .with("eq", whenEqualRule)
    .with("double", whenDouble)
    .with("sumEven", whenSumEven)
    .with("divides", whenDivides)
    .with("wild", whenWild)
    .exhaustive();

/** Every cell key of an n × n grid that passes the test, row by row. */
export const relationKeys = (gridSize: number, test: CellTest) => {
  const createRelationKey = (index: number) => {
    const isRelatedColumn = (otherIndex: number) => test(index, otherIndex);
    const toCellKey = (column: number) => cellKey(index, column);
    return map(filter(range(gridSize), isRelatedColumn), toCellKey);
  };
  return flatMap(range(gridSize), createRelationKey);
};

/** Same set of pairs? (order of listing does not matter: extensionality). */
export const sameRelation = (first: string[], second: string[]) => isEqual(sortBy(first), sortBy(second));

const fillPlaceholder = (accumulator: string, [slotName, slotValue]: [string, string]) =>
  join(accumulator.split(`#${slotName}`), slotValue);

/** Fill `#name` placeholders of a KaTeX template. */
export const fillTex = (template: string, variables: Record<string, string>) =>
  reduce(toPairs(variables), fillPlaceholder, template);

/** KaTeX for a finite set; the empty list renders as ∅. */
export const setTex = (items: string[]) => (isEmpty(items) ? "\\emptyset" : `\\{${join(items, ", ")}\\}`);

export const pairTex = (first: string, second: string) => `\\langle ${first}, ${second} \\rangle`;

/** Pairs ⟨x, y⟩ (as KaTeX) of the given cell keys over the labels of A. */
export const keysToPairTex = (keys: string[], labels: string[]) => {
  const writePairTex = (key: string) => {
    const [index, innerIndex] = map(key.split("-"), Number);
    return pairTex(labels[index], labels[innerIndex]);
  };
  return map(keys, writePairTex);
};

const extendSubsets = (smaller: string[][], x: string) => {
  const addMemberToSubset = (subset: string[]) => [...subset, x];
  return [...smaller, ...map(smaller, addMemberToSubset)];
};
const readLength = (subset: string[]) => subset.length;

/** All subsets of the base set, smallest first (∅, {a}, {b}, …, {a, b, c}). */
export const subsetsOf = (base: string[]): string[][] => {
  const readSubsetJoin = (subset: string[]) => {
    const readIndex = (x: string) => base.indexOf(x);
    return join(map(subset, readIndex), "");
  };
  return sortBy(reduce<string, string[][]>(base, extendSubsets, [[]]), [readLength, readSubsetJoin]);
};

export const subsetTex = (subset: string[]) => setTex(subset);

/** Plain-text label for 3D sprites: "∅" or "{a,b}". */
export const subsetLabel = (subset: string[]) => (isEmpty(subset) ? "∅" : `{${join(subset, ",")}}`);

const isSubset = (first: string[], second: string[]) => isEmpty(difference(first, second));

/** Membership test of a relation on ℘(base), over subset indices. */
export const materialTest = (id: RelationSetMaterialRelationId, subsets: string[][]): CellTest => {
  const whenSubseteq = () => (index: number, innerIndex: number) => isSubset(subsets[index], subsets[innerIndex]);
  const whenSubsetneq = () => (index: number, innerIndex: number) =>
    index !== innerIndex && isSubset(subsets[index], subsets[innerIndex]);
  return match(id)
    .with("subseteq", whenSubseteq)
    .with("subsetneq", whenSubsetneq)
    .with("identity", whenIdentity)
    .exhaustive();
};

/** Toggle a key in or out of a list. */
export const toggleKey = (list: string[], key: string) => {
  const isNotKey = (existingKey: string) => existingKey !== key;
  return list.includes(key) ? list.filter(isNotKey) : [...list, key];
};
