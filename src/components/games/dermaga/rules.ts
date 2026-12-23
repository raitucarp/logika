import {
  constant,
  difference,
  filter,
  floor,
  isEqual,
  padStart,
  reduce,
  sortBy,
  toPairs,
  uniq,
  uniqWith,
  xor,
} from "lodash-es";
import { match, P } from "ts-pattern";
import { toStars } from "../engine/stars";
import { hasTags, numbersWith } from "./facts";
import type { DepotSpecification, Labels, NumberTest, Where } from "./types";

interface WhenWithNumberInput {
  number: NumberTest;
  min?: number;
  max?: number;
}

/** Minimal view of a warehouse the pure rules need. */
export interface DepotLike {
  readonly index: number;
  readonly set: string[];
  readonly host: number;
  readonly specification: DepotSpecification;
}

export const isNumeral = (element: string) => /^-?\d+$/.test(element);

const rankNumeralFirst = (element: string) => (isNumeral(element) ? 0 : 1);
const readNumericValue = (element: string) => (isNumeral(element) ? Number(element) : 0);
const readElement = (element: string) => element;

/** Canonical form of a set: each element once, in a fixed order (numbers first, numerically). */
export const canon = (items: readonly string[]): string[] =>
  sortBy(uniq(items), [rankNumeralFirst, readNumericValue, readElement]);

/** Extensionality: same elements, regardless of order or repetition. */
export const sameSet = (first: readonly string[], second: readonly string[]) =>
  xor(uniq(first), uniq(second)).length === 0;

const whenWithNumber = ({ number, min, max }: WhenWithNumberInput) =>
  numbersWith(number, min ?? 0, max ?? 0).map(String);

/** The one set a sign picks out: its roster, or {x ∈ universe | φ(x)}. */
export const extensionOf = ({ where, items }: DepotSpecification, universe: readonly string[]): string[] => {
  const whenDescribed = ({ tags }: Where) => {
    const hasTagsElement = (element: string) => hasTags(element, tags ?? []);
    return canon(filter(universe, hasTagsElement));
  };
  const otherwiseRoster = () => canon(items ?? []);
  return match(where)
    .with({ number: P.string }, whenWithNumber)
    .with(P.nonNullable, whenDescribed)
    .otherwise(otherwiseRoster);
};

/** Follow join links to the warehouse that now holds this one's set. */
export const hostOf = (depots: readonly DepotLike[], index: number): number =>
  depots[index].host === index ? index : hostOf(depots, depots[index].host);

export const activeDepots = <Value extends DepotLike>(depots: readonly Value[]) => {
  const isHostOfIndex = (depot: Value) => depot.host === depot.index;
  return filter(depots, isHostOfIndex);
};

const readSet = ({ set }: DepotLike) => set;

/** Joins still needed: active warehouses that share their set with another active one. */
export const twinsLeft = (depots: readonly DepotLike[]) => {
  const active = activeDepots(depots);
  return active.length - uniqWith(active.map(readSet), isEqual).length;
};

/** Active warehouses whose set equals the crate's set. */
export const equalDepots = <Value extends DepotLike>(depots: readonly Value[], items: readonly string[]) => {
  const holdsSameSet = (activeDepot: Value) => sameSet(activeDepot.set, items);
  return filter(activeDepots(depots), holdsSameSet);
};

/** Why two sets differ: an element of one side that the other side lacks. */
export const mismatch = (crate: readonly string[], set: readonly string[]) => {
  const extra = difference(canon(crate), set);
  return extra.length > 0
    ? { kind: "extra" as const, item: extra[0] }
    : { kind: "missing" as const, item: difference(set, canon(crate))[0] ?? "" };
};

export type PraiseKey = "okEmpty" | "okRepeat" | "okBuilder" | "okOrder" | "okPlain";

/** Which idea a correct delivery illustrates best. */
export const praiseKey = (items: readonly string[], { specification }: DepotLike): PraiseKey => {
  const otherwisePlainOrOrder = () => (isEqual(items, specification.items ?? []) ? "okPlain" : "okOrder");
  return match({
    isEmptyCase: items.length === 0,
    isRepeats: uniq(items).length < items.length,
    isBuilder: Boolean(specification.where),
  })
    .returnType<PraiseKey>()
    .with({ isEmptyCase: true }, constant("okEmpty"))
    .with({ isRepeats: true }, constant("okRepeat"))
    .with({ isBuilder: true }, constant("okBuilder"))
    .otherwise(otherwisePlainOrOrder);
};

export const nameOf = (labels: Labels) => (element: string) => labels[`item-${element}`] ?? element;

/** Roster notation {a, b, c}; `empty` is used for a set or crate with no elements. */
export const rosterText = (items: readonly string[], labels: Labels, empty: string) =>
  items.length === 0 ? empty : `{${items.map(nameOf(labels)).join(", ")}}`;

export const signOf = ({ sign, items }: DepotSpecification, labels: Labels) =>
  sign ?? rosterText(items ?? [], labels, labels.emptySet);

const fillVariable = (text: string, [key, value]: [string, string | number]) =>
  text.split(`%${key}%`).join(String(value));

/** Replace `%key%` placeholders in a template. */
export const fill = (template: string, variables: Record<string, string | number>) =>
  reduce(toPairs(variables), fillVariable, template);

/** 3 stars: no mistakes within par time; each mistake (up to two) and a slow finish cost one. */
export const starsFor = (mistakes: number, time: number, parent: number): 1 | 2 | 3 =>
  toStars(3 - Math.min(mistakes, 2) - (time > parent ? 1 : 0));

export const formatTime = (seconds: number) =>
  `${floor(seconds / 60)}:${padStart(String(floor(seconds % 60)), 2, "0")}`;
