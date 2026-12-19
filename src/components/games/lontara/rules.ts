import { every, filter, find, includes, isEqual, pick, reduce, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { DemandKind, Dict } from "./types";

/**
 * Pure rules of the reverse dictionary. A table f sends every sign (domain
 * A) to one spelling (codomain B); the player writes g: B → A. A left
 * inverse brings every sign home, g(f(x)) = x; a right inverse brings every
 * spelling home, f(g(y)) = y. Left inverses exist exactly for injective
 * tables (A ≠ ∅), right inverses exactly for surjective ones, and a table
 * with both has one inverse, the same dictionary.
 */

export interface Table {
  readonly signs: string[];
  readonly spellings: string[];
  readonly f: Record<string, string>;
}

export interface Demand {
  readonly kind: DemandKind;
  readonly lain: boolean;
}

/** Signs spelled y: the preimage f⁻¹[{y}]. */
export const preimages = (table: Table, y: string) => filter(table.signs, (sign) => table.f[sign] === y);

/** Spellings no sign is spelled as (outside the range of f). */
export const unreached = (table: Table) => filter(table.spellings, (spelling) => preimages(table, spelling).length === 0);

/** Spellings shared by two or more signs (the witnesses that f is not injective). */
export const shared = (table: Table) => filter(table.spellings, (spelling) => preimages(table, spelling).length > 1);

export const injective = (table: Table) => shared(table).length === 0;
export const surjective = (table: Table) => unreached(table).length === 0;

/** Spellings without an entry: g is not yet a function on all of B. */
export const missing = ({ spellings }: Table, dict: Dict) => filter(spellings, (spelling) => !dict[spelling]);

/** Signs that do not come home: g(f(x)) ≠ x. */
export const leftFails = (table: Table, dict: Dict) => filter(table.signs, (sign) => dict[table.f[sign]] !== sign);

/** Spellings that do not come home: f(g(y)) ≠ y. */
export const rightFails = ({ spellings, f }: Table, dict: Dict) => filter(spellings, (spelling) => f[dict[spelling] ?? ""] !== spelling);

/** The dictionary is total and meets the demand's round trip(s). */
export const meets = (table: Table, kind: DemandKind, dict: Dict) =>
  missing(table, dict).length === 0 &&
  match(kind)
    .with("kiri", () => leftFails(table, dict).length === 0)
    .with("kanan", () => rightFails(table, dict).length === 0)
    .with("dua", () => leftFails(table, dict).length === 0 && rightFails(table, dict).length === 0)
    .exhaustive();

/** The signs g(y) may be so that the demand holds (when it can hold at all). */
export const allowed = (table: Table, kind: DemandKind, y: string): string[] => {
  const pre = preimages(table, y);
  return match(kind)
    .with("kiri", () => match(pre.length)
      .with(0, () => table.signs)
      .with(1, () => pre)
      .otherwise(() => []))
    .with("kanan", () => pre)
    .with("dua", () => (pre.length === 1 ? pre : []))
    .exhaustive();
};

/** How many dictionaries meet the demand. */
export const ways = (table: Table, kind: DemandKind) =>
  table.signs.length === 0 ? 0 : reduce(table.spellings, (spelling, y) => spelling * allowed(table, kind, y).length, 1);

/** Only the entries of spellings still on the mat. */
export const restrict = ({ spellings }: Table, dict: Dict): Dict => pick(dict, spellings);

/** Can a dictionary be written that meets the demand (and, for "lain", differs from the opening one)? */
export const possible = (table: Table, { kind, lain }: Demand, before: Dict) =>
  ways(table, kind) - (lain && meets(table, kind, before) ? 1 : 0) > 0;

/** Fewest entries to write from `start` so the demand holds (a "lain" letter needs at least one change). */
export const par = (table: Table, { kind, lain }: Demand, start: Dict) => {
  const base = sumBy(table.spellings, (spelling) => (includes(allowed(table, kind, spelling), start[spelling]) ? 0 : 1));
  return lain && base === 0 ? 1 : base;
};

/** The dictionary is new relative to the opening one. */
export const differs = (table: Table, dict: Dict, before: Dict) => !isEqual(restrict(table, dict), restrict(table, before));

/** The test verdict of a complete dictionary. */
export const passes = (table: Table, { kind, lain }: Demand, dict: Dict, before: Dict) => meets(table, kind, dict) && (!lain || differs(table, dict, before));

/** A spelling whose entry is free to change while the demand still holds (for a "lain" hint). */
export const freeSpelling = (table: Table, kind: DemandKind) => find(table.spellings, (spelling) => allowed(table, kind, spelling).length > 1);

/** The witnesses of why a demand cannot be met: shared spellings (no left inverse) or unreached ones (no right inverse). */
export const witnesses = (table: Table, kind: DemandKind) =>
  match(kind)
    .with("kiri", () => shared(table))
    .with("kanan", () => unreached(table))
    .with("dua", () => (injective(table) ? unreached(table) : shared(table)))
    .exhaustive();

/** Two dictionaries agree on every spelling. */
export const sameDict = ({ spellings }: Table, dict: Dict, otherDict: Dict) => every(spellings, (spelling) => dict[spelling] === otherDict[spelling]);

/** Signs spelled as one of `ys` (the witnesses on the rack). */
export const signsOf = (table: Table, ys: string[]) => filter(table.signs, (sign) => includes(ys, table.f[sign]));

/** Stars from waste: entries beyond par, missed tides, and two for every failed test or mistake. */
export const starsFor = (extra: number, wasted: number, mistakes: number, late: number): 1 | 2 | 3 =>
  match(extra + late + 2 * (wasted + mistakes))
    .when((width) => width <= 1, () => 3 as const)
    .when((width) => width <= 4, () => 2 as const)
    .otherwise(() => 1 as const);
