import { difference, filter, floor, isEqual, padStart, reduce, sortBy, toPairs, uniq, uniqWith, xor } from "lodash-es";
import { match, P } from "ts-pattern";
import { toStars } from "../engine";
import { hasTags, numbersWith } from "./facts";
import type { DepotSpec, Labels } from "./types";

/** Minimal view of a warehouse the pure rules need. */
export interface DepotLike {
  readonly index: number;
  readonly set: string[];
  readonly host: number;
  readonly spec: DepotSpec;
}

export const isNumeral = (e: string) => /^-?\d+$/.test(e);

/** Canonical form of a set: each element once, in a fixed order (numbers first, numerically). */
export const canon = (items: readonly string[]): string[] =>
  sortBy(uniq(items), [(e) => (isNumeral(e) ? 0 : 1), (e) => (isNumeral(e) ? Number(e) : 0), (e) => e]);

/** Extensionality: same elements, regardless of order or repetition. */
export const sameSet = (a: readonly string[], b: readonly string[]) => xor(uniq(a), uniq(b)).length === 0;

/** The one set a sign picks out: its roster, or {x ∈ universe | φ(x)}. */
export const extensionOf = ({ where, items }: DepotSpec, universe: readonly string[]): string[] =>
  match(where)
    .with({ number: P.string }, ({ number, min, max }) => numbersWith(number, min ?? 0, max ?? 0).map(String))
    .with(P.nonNullable, ({ tags }) => canon(filter(universe, (e) => hasTags(e, tags ?? []))))
    .otherwise(() => canon(items ?? []));

/** Follow join links to the warehouse that now holds this one's set. */
export const hostOf = (depots: readonly DepotLike[], index: number): number =>
  depots[index].host === index ? index : hostOf(depots, depots[index].host);

export const activeDepots = <T extends DepotLike>(depots: readonly T[]) => filter(depots, (depot) => depot.host === depot.index);

/** Joins still needed: active warehouses that share their set with another active one. */
export const twinsLeft = (depots: readonly DepotLike[]) => {
  const active = activeDepots(depots);
  return active.length - uniqWith(active.map(({ set }) => set), isEqual).length;
};

/** Active warehouses whose set equals the crate's set. */
export const equalDepots = <T extends DepotLike>(depots: readonly T[], items: readonly string[]) =>
  filter(activeDepots(depots), (activeDepot) => sameSet(activeDepot.set, items));

/** Why two sets differ: an element of one side that the other side lacks. */
export const mismatch = (crate: readonly string[], set: readonly string[]) => {
  const extra = difference(canon(crate), set);
  return extra.length > 0
    ? { kind: "extra" as const, item: extra[0] }
    : { kind: "missing" as const, item: difference(set, canon(crate))[0] ?? "" };
};

export type PraiseKey = "okEmpty" | "okRepeat" | "okBuilder" | "okOrder" | "okPlain";

/** Which idea a correct delivery illustrates best. */
export const praiseKey = (items: readonly string[], { spec }: DepotLike): PraiseKey =>
  match({ isEmptyCase: items.length === 0, isRepeats: uniq(items).length < items.length, isBuilder: Boolean(spec.where) })
    .returnType<PraiseKey>()
    .with({ isEmptyCase: true }, () => "okEmpty")
    .with({ isRepeats: true }, () => "okRepeat")
    .with({ isBuilder: true }, () => "okBuilder")
    .otherwise(() => (isEqual(items, spec.items ?? []) ? "okPlain" : "okOrder"));

export const nameOf = (labels: Labels) => (e: string) => labels[`item-${e}`] ?? e;

/** Roster notation {a, b, c}; `empty` is used for a set or crate with no elements. */
export const rosterText = (items: readonly string[], labels: Labels, empty: string) =>
  items.length === 0 ? empty : `{${items.map(nameOf(labels)).join(", ")}}`;

export const signOf = ({ sign, items }: DepotSpec, labels: Labels) =>
  sign ?? rosterText(items ?? [], labels, labels.emptySet);

/** Replace `%key%` placeholders in a template. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  reduce(toPairs(vars), (text, [key, value]) => text.split(`%${key}%`).join(String(value)), template);

/** 3 stars: no mistakes within par time; each mistake (up to two) and a slow finish cost one. */
export const starsFor = (mistakes: number, time: number, par: number): 1 | 2 | 3 =>
  toStars(3 - Math.min(mistakes, 2) - (time > par ? 1 : 0));

export const formatTime = (seconds: number) =>
  `${floor(seconds / 60)}:${padStart(String(floor(seconds % 60)), 2, "0")}`;
