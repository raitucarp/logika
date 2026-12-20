import { constant, every, filter, find, includes, isEqual, pick, reduce, sumBy } from "lodash-es";
import { match } from "ts-pattern";
import type { DemandKind, Dictionary } from "./types";
import { injective, leftFails, missing, preimages, rightFails, shared, Table, unreached } from "./table-checks";

export interface Demand {
  readonly kind: DemandKind;
  readonly lain: boolean;
}

/** The dictionary is total and meets the demand's round trip(s). */
export const meets = (table: Table, kind: DemandKind, dictionary: Dictionary) => {
  const whenKiriMet = () => leftFails(table, dictionary).length === 0;
  const whenKananMet = () => rightFails(table, dictionary).length === 0;
  const whenDuaMet = () => leftFails(table, dictionary).length === 0 && rightFails(table, dictionary).length === 0;
  return (
    missing(table, dictionary).length === 0 &&
    match(kind).with("kiri", whenKiriMet).with("kanan", whenKananMet).with("dua", whenDuaMet).exhaustive()
  );
};

const otherwiseNoSigns = () => [];

/** The signs g(y) may be so that the demand holds (when it can hold at all). */
export const allowed = (table: Table, kind: DemandKind, y: string): string[] => {
  const pre = preimages(table, y);
  const whenKiriAllowed = () =>
    match(pre.length).with(0, constant(table.signs)).with(1, constant(pre)).otherwise(otherwiseNoSigns);
  const whenDuaAllowed = () => (pre.length === 1 ? pre : []);
  return match(kind)
    .with("kiri", whenKiriAllowed)
    .with("kanan", constant(pre))
    .with("dua", whenDuaAllowed)
    .exhaustive();
};

/** How many dictionaries meet the demand. */
export const ways = (table: Table, kind: DemandKind) => {
  const multiplyAllowedSigns = (spelling: number, y: string) => spelling * allowed(table, kind, y).length;
  return table.signs.length === 0 ? 0 : reduce(table.spellings, multiplyAllowedSigns, 1);
};

/** Only the entries of spellings still on the mat. */
export const restrict = ({ spellings }: Table, dictionary: Dictionary): Dictionary => pick(dictionary, spellings);

/** Can a dictionary be written that meets the demand (and, for "lain", differs from the opening one)? */
export const possible = (table: Table, { kind, lain }: Demand, before: Dictionary) =>
  ways(table, kind) - (lain && meets(table, kind, before) ? 1 : 0) > 0;

/** Fewest entries to write from `start` so the demand holds (a "lain" letter needs at least one change). */
export const parent = (table: Table, { kind, lain }: Demand, start: Dictionary) => {
  const countWrongEntry = (spelling: string) => (includes(allowed(table, kind, spelling), start[spelling]) ? 0 : 1);
  const base = sumBy(table.spellings, countWrongEntry);
  return lain && base === 0 ? 1 : base;
};

/** The dictionary is new relative to the opening one. */
export const differs = (table: Table, dictionary: Dictionary, before: Dictionary) =>
  !isEqual(restrict(table, dictionary), restrict(table, before));

/** The test verdict of a complete dictionary. */
export const passes = (table: Table, { kind, lain }: Demand, dictionary: Dictionary, before: Dictionary) =>
  meets(table, kind, dictionary) && (!lain || differs(table, dictionary, before));

/** A spelling whose entry is free to change while the demand still holds (for a "lain" hint). */
export const freeSpelling = (table: Table, kind: DemandKind) => {
  const isSpellingFree = (spelling: string) => allowed(table, kind, spelling).length > 1;
  return find(table.spellings, isSpellingFree);
};

/** The witnesses of why a demand cannot be met: shared spellings (no left inverse) or unreached ones (no right inverse). */
export const witnesses = (table: Table, kind: DemandKind) => {
  const whenKiriWitnesses = () => shared(table);
  const whenKananWitnesses = () => unreached(table);
  const whenDuaWitnesses = () => (injective(table) ? unreached(table) : shared(table));
  return match(kind)
    .with("kiri", whenKiriWitnesses)
    .with("kanan", whenKananWitnesses)
    .with("dua", whenDuaWitnesses)
    .exhaustive();
};

/** Two dictionaries agree on every spelling. */
export const sameDictionary = ({ spellings }: Table, dictionary: Dictionary, otherDictionary: Dictionary) => {
  const hasSameEntry = (spelling: string) => dictionary[spelling] === otherDictionary[spelling];
  return every(spellings, hasSameEntry);
};

/** Signs spelled as one of `ys` (the witnesses on the rack). */
export const signsOf = (table: Table, yValues: string[]) => {
  const isInYValues = (sign: string) => includes(yValues, table.spellingOf[sign]);
  return filter(table.signs, isInYValues);
};

const isWidthBelowOne = (width: number) => width <= 1;
const whenWidthBelowOne = () => 3 as const;
const isWidthBelowFour = (width: number) => width <= 4;
const whenWidthBelowFour = () => 2 as const;
const otherwiseOneStar = () => 1 as const;

/** Stars from waste: entries beyond par, missed tides, and two for every failed test or mistake. */
export const starsFor = (extra: number, wasted: number, mistakes: number, late: number): 1 | 2 | 3 =>
  match(extra + late + 2 * (wasted + mistakes))
    .when(isWidthBelowOne, whenWidthBelowOne)
    .when(isWidthBelowFour, whenWidthBelowFour)
    .otherwise(otherwiseOneStar);
