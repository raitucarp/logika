import { filter } from "lodash-es";
import type { Dictionary } from "./types";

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
  readonly spellingOf: Record<string, string>;
}

/** Signs spelled y: the preimage f⁻¹[{y}]. */
export const preimages = (table: Table, y: string) => {
  const isSpelledAs = (sign: string) => table.spellingOf[sign] === y;
  return filter(table.signs, isSpelledAs);
};

/** Spellings no sign is spelled as (outside the range of f). */
export const unreached = (table: Table) => {
  const isLengthOfZero = (spelling: string) => preimages(table, spelling).length === 0;
  return filter(table.spellings, isLengthOfZero);
};

/** Spellings shared by two or more signs (the witnesses that f is not injective). */
export const shared = (table: Table) => {
  const isSharedSpelling = (spelling: string) => preimages(table, spelling).length > 1;
  return filter(table.spellings, isSharedSpelling);
};

export const injective = (table: Table) => shared(table).length === 0;

export const surjective = (table: Table) => unreached(table).length === 0;

/** Spellings without an entry: g is not yet a function on all of B. */
export const missing = ({ spellings }: Table, dictionary: Dictionary) => {
  const lacksEntry = (spelling: string) => !dictionary[spelling];
  return filter(spellings, lacksEntry);
};

/** Signs that do not come home: g(f(x)) ≠ x. */
export const leftFails = (table: Table, dictionary: Dictionary) => {
  const isNotSign = (sign: string) => dictionary[table.spellingOf[sign]] !== sign;
  return filter(table.signs, isNotSign);
};

/** Spellings that do not come home: f(g(y)) ≠ y. */
export const rightFails = ({ spellings, spellingOf }: Table, dictionary: Dictionary) => {
  const isNotSpelling = (spelling: string) => spellingOf[dictionary[spelling] ?? ""] !== spelling;
  return filter(spellings, isNotSpelling);
};
