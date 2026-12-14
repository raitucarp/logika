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
  signs: string[];
  spellings: string[];
  f: Record<string, string>;
}

export interface Demand {
  kind: DemandKind;
  lain: boolean;
}

/** Signs spelled y: the preimage f⁻¹[{y}]. */
export const preimages = (t: Table, y: string) => filter(t.signs, (x) => t.f[x] === y);

/** Spellings no sign is spelled as (outside the range of f). */
export const unreached = (t: Table) => filter(t.spellings, (y) => preimages(t, y).length === 0);

/** Spellings shared by two or more signs (the witnesses that f is not injective). */
export const shared = (t: Table) => filter(t.spellings, (y) => preimages(t, y).length > 1);

export const injective = (t: Table) => shared(t).length === 0;
export const surjective = (t: Table) => unreached(t).length === 0;

/** Spellings without an entry: g is not yet a function on all of B. */
export const missing = (t: Table, g: Dict) => filter(t.spellings, (y) => !g[y]);

/** Signs that do not come home: g(f(x)) ≠ x. */
export const leftFails = (t: Table, g: Dict) => filter(t.signs, (x) => g[t.f[x]] !== x);

/** Spellings that do not come home: f(g(y)) ≠ y. */
export const rightFails = (t: Table, g: Dict) => filter(t.spellings, (y) => t.f[g[y] ?? ""] !== y);

/** The dictionary is total and meets the demand's round trip(s). */
export const meets = (t: Table, kind: DemandKind, g: Dict) =>
  missing(t, g).length === 0 &&
  match(kind)
    .with("kiri", () => leftFails(t, g).length === 0)
    .with("kanan", () => rightFails(t, g).length === 0)
    .with("dua", () => leftFails(t, g).length === 0 && rightFails(t, g).length === 0)
    .exhaustive();

/** The signs g(y) may be so that the demand holds (when it can hold at all). */
export const allowed = (t: Table, kind: DemandKind, y: string): string[] => {
  const pre = preimages(t, y);
  return match(kind)
    .with("kiri", () => (pre.length === 0 ? t.signs : pre.length === 1 ? pre : []))
    .with("kanan", () => pre)
    .with("dua", () => (pre.length === 1 ? pre : []))
    .exhaustive();
};

/** How many dictionaries meet the demand. */
export const ways = (t: Table, kind: DemandKind) =>
  t.signs.length === 0 ? 0 : reduce(t.spellings, (n, y) => n * allowed(t, kind, y).length, 1);

/** Only the entries of spellings still on the mat. */
export const restrict = (t: Table, g: Dict): Dict => pick(g, t.spellings);

/** Can a dictionary be written that meets the demand (and, for "lain", differs from the opening one)? */
export const possible = (t: Table, d: Demand, before: Dict) =>
  ways(t, d.kind) - (d.lain && meets(t, d.kind, before) ? 1 : 0) > 0;

/** Fewest entries to write from `start` so the demand holds (a "lain" letter needs at least one change). */
export const par = (t: Table, d: Demand, start: Dict) => {
  const base = sumBy(t.spellings, (y) => (includes(allowed(t, d.kind, y), start[y]) ? 0 : 1));
  return d.lain && base === 0 ? 1 : base;
};

/** The dictionary is new relative to the opening one. */
export const differs = (t: Table, g: Dict, before: Dict) => !isEqual(restrict(t, g), restrict(t, before));

/** The test verdict of a complete dictionary. */
export const passes = (t: Table, d: Demand, g: Dict, before: Dict) => meets(t, d.kind, g) && (!d.lain || differs(t, g, before));

/** A spelling whose entry is free to change while the demand still holds (for a "lain" hint). */
export const freeSpelling = (t: Table, kind: DemandKind) => find(t.spellings, (y) => allowed(t, kind, y).length > 1);

/** The witnesses of why a demand cannot be met: shared spellings (no left inverse) or unreached ones (no right inverse). */
export const witnesses = (t: Table, kind: DemandKind) =>
  match(kind)
    .with("kiri", () => shared(t))
    .with("kanan", () => unreached(t))
    .with("dua", () => (injective(t) ? unreached(t) : shared(t)))
    .exhaustive();

/** Two dictionaries agree on every spelling. */
export const sameDict = (t: Table, a: Dict, b: Dict) => every(t.spellings, (y) => a[y] === b[y]);

/** Signs spelled as one of `ys` (the witnesses on the rack). */
export const signsOf = (t: Table, ys: string[]) => filter(t.signs, (x) => includes(ys, t.f[x]));

/** Stars from waste: entries beyond par, missed tides, and two for every failed test or mistake. */
export const starsFor = (extra: number, wasted: number, mistakes: number, late: number): 1 | 2 | 3 =>
  match(extra + late + 2 * (wasted + mistakes))
    .when((w) => w <= 1, () => 3 as const)
    .when((w) => w <= 4, () => 2 as const)
    .otherwise(() => 1 as const);
