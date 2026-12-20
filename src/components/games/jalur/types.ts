/**
 * Data shapes for "Kursi Pacu Jalur". Every word the player reads comes
 * from `src/data/games/pemasangan-alternatif.json`; code only references keys.
 */

export type { Labels } from "./labels";

/**
 * How rowers are seated. "lompat": the skip rule of the source (clan 0
 * takes every other empty seat, clan 1 every other seat still empty, …),
 * which puts ⟨n, m⟩ in seat 2ⁿ(2m + 1). "duatiga": Atuk Umar's other rule,
 * seat 2ⁿ·3ᵐ, under which some seats stay empty for ever.
 */
export type Rule = "lompat" | "duatiga";

/** Seat numbers count from 1; the race committee's codes count from 0 (code = seat − 1). */
export type Count = "kursi" | "kode";

/** Helper keys on the keypad: halve, divide by three, add one (code to seat), "empty seat". */
export type Tool = "bagi2" | "bagi3" | "tambah1" | "kosong";

/** Boarding: rowers ("n,m") arrive one by one and the player seats each of them. */
export interface BoardSpecification {
  readonly rowers: string[];
  /** Explain seats by the formula (rowers may come in any order) instead of by the skip rule. */
  readonly formula?: boolean;
  /** The first `hint` rowers get a ring on their seat. */
  readonly hint?: number;
  /** What Atuk Umar says as the boarding starts. */
  readonly say?: string;
}

/**
 * A call of Sari's drum during the race. With `who` ("n,m") she asks for
 * the rower's seat (or code); with `at` she names a seat (or code) and asks
 * who sits there. `rule` other than the level's rule means the guest jalur.
 */
export interface Call {
  readonly who?: string;
  readonly at?: number;
  readonly count?: Count;
  readonly rule?: Rule;
  readonly say?: string;
}

export interface RaceSpecification {
  readonly calls: Call[];
  /** Seconds a call may take before the rowers lose the beat (a slow answer). */
  readonly quick: number;
  /** Race seconds of a clean, quick finish. */
  readonly targetSeconds: number;
  /** Seconds the rival jalur needs for the course; it wins if it gets there first. */
  readonly rival?: number;
}

export interface Specification {
  readonly rule: Rule;
  /** Spirit of the crew: every mistake costs one; the level is lost at zero. */
  readonly spirit: number;
  /** The bank where the clans wait: clans 0 … rows − 1, rowers 0 … cols − 1. */
  readonly table: { readonly rows: number; readonly columns: number };
  /** Clans already seated when the level starts (skip rule). */
  readonly preset?: number[];
  readonly board?: BoardSpecification;
  readonly race?: RaceSpecification;
  /** Helper keys shown on the keypad. */
  readonly tools: Tool[];
  /** Show the guest jalur on the river (it carries the calls with another rule). */
  readonly guest?: boolean;
}
