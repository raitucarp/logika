/**
 * Data shapes for "Panggilan Bilik Betang". Every word the player reads
 * comes from `src/data/games/himpunan-terbilang.json`; code only references
 * keys. Doors are integers: door 0 stands at the staircase, the right wing
 * runs 1, 2, 3, … and the left wing −1, −2, −3, …
 */

export type { Labels } from "./labels";

/** The families invited in a round (a set of doors, possibly endless). */
export type Target =
  | { readonly kind: "from"; readonly from: number }
  | { readonly kind: "all"; readonly except?: number[] }
  | { readonly kind: "step"; readonly from: number; readonly step: number }
  | { readonly kind: "square"; readonly both?: boolean }
  | { readonly kind: "mult"; readonly of: number[] }
  | { readonly kind: "set"; readonly items: number[] };

/** A ready calling list f(1), f(2), … kept by Tambi Ruhui (or proposed by Bue Itak). */
export type ListRule =
  | { readonly kind: "linear"; readonly slope: number; readonly intercept: number }
  | { readonly kind: "restart" }
  | { readonly kind: "cycle"; readonly items: number[] };

export interface ListSpecification {
  /** Short name used in tiles and notes, e.g. "hulu". */
  readonly name: string;
  readonly rule: ListRule;
}

export type TileKind = "knock" | "right" | "left" | "cross" | "odd" | "take" | "drain";

/** One instruction tile of Tingang's calling program. */
export interface TileSpecification {
  readonly id: string;
  readonly kind: TileKind;
  /** Text on the tile. */
  readonly text: string;
  /** Hover explanation. */
  readonly note: string;
  /** Doors to walk (right, left). */
  readonly doorCount?: number;
  /** List key (take, drain). */
  readonly list?: string;
  /** Take: skip doors already called (the next value not yet called). */
  readonly fresh?: boolean;
  /** Take: a door that is not invited is replaced by the chosen door (swap) or leaves the turn empty (hush). */
  readonly miss?: "swap" | "hush";
}

/** A start value: a door, or Bue Itak's "last door". */
export type Start = number | "last";

/** Compose a calling program, run it, then answer Tambi Ruhui's questions. */
export interface ProgramRound {
  readonly kind: "program";
  readonly title: string;
  /** Short board lines: who is invited, what the tiles do. */
  readonly lines: string[];
  readonly target: Target;
  /** Choices for the start door (or the stand-in door of swap tiles); empty when the program needs none. */
  readonly starts: Start[];
  /** Text of the start tile, `{d}` is the chosen door (default `labels.startTile`). */
  readonly startText?: string;
  readonly tiles: TileSpecification[];
  /** Program slots on the board. */
  readonly slots: number;
  /** Fewest tiles that solve the round. */
  readonly fewestTiles: number;
  readonly lists?: Record<string, ListSpecification>;
  /** Every family must be called exactly once. */
  readonly once?: boolean;
  /** Repeats are unavoidable here and cost no star. */
  readonly repeatsOk?: boolean;
  /** Doors Tambi Ruhui asks about after a good run: "at which turn?". */
  readonly ask?: number[];
  /** A solving program (checked by the solver; used to tell when `askHint` fits). */
  readonly solution: { readonly start: Start | null; readonly tiles: string[] };
  /** Shown after a failed run (what the round really asks). */
  readonly hint: string;
  /** Said when the run succeeds. */
  readonly done: string;
  /** Explains the answer for the standard program; `{x}` door, `{n}` turn. */
  readonly askHint?: string;
}

/** Bue Itak proposes a calling order; the player says whether it is a valid list. */
export interface JudgeRound {
  readonly kind: "judge";
  readonly title: string;
  /** The proposal, one short line each. */
  readonly lines: string[];
  /** The list as Bue Itak would call it (shown in the roll-call ribbon). */
  readonly calls: string[];
  /** Number of the first turn in the ribbon (default 1). */
  readonly turnFrom?: number;
  /** The proposed list is finite and ends after `calls` (default: it goes on). */
  readonly finite?: boolean;
  readonly valid: boolean;
  /** Why (shown after the verdict, right or wrong). */
  readonly why: string;
}

export type Round = ProgramRound | JudgeRound;

export interface Specification {
  readonly rounds: Round[];
  /** Pelita (oil lamps): every mistake blows one out; the level is lost when none is left. */
  readonly lamps: number;
}
