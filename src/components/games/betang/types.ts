/**
 * Data shapes for "Panggilan Bilik Betang". Every word the player reads
 * comes from `src/data/games/himpunan-terbilang.json`; code only references
 * keys. Doors are integers: door 0 stands at the staircase, the right wing
 * runs 1, 2, 3, … and the left wing −1, −2, −3, …
 */

export type { Labels } from "./labels";

/** The families invited in a round (a set of doors, possibly endless). */
export type Target =
  | { kind: "from"; from: number }
  | { kind: "all"; except?: number[] }
  | { kind: "step"; from: number; step: number }
  | { kind: "square"; both?: boolean }
  | { kind: "mult"; of: number[] }
  | { kind: "set"; items: number[] };

/** A ready calling list f(1), f(2), … kept by Tambi Ruhui (or proposed by Bue Itak). */
export type ListRule =
  | { kind: "linear"; a: number; b: number }
  | { kind: "restart" }
  | { kind: "cycle"; items: number[] };

export interface ListSpec {
  /** Short name used in tiles and notes, e.g. "hulu". */
  name: string;
  rule: ListRule;
}

export type TileKind = "knock" | "right" | "left" | "cross" | "odd" | "take" | "drain";

/** One instruction tile of Tingang's calling program. */
export interface TileSpec {
  id: string;
  kind: TileKind;
  /** Text on the tile. */
  text: string;
  /** Hover explanation. */
  note: string;
  /** Doors to walk (right, left). */
  n?: number;
  /** List key (take, drain). */
  list?: string;
  /** Take: skip doors already called (the next value not yet called). */
  fresh?: boolean;
  /** Take: a door that is not invited is replaced by the chosen door (swap) or leaves the turn empty (hush). */
  miss?: "swap" | "hush";
}

/** A start value: a door, or Bue Itak's "last door". */
export type Start = number | "last";

/** Compose a calling program, run it, then answer Tambi Ruhui's questions. */
export interface ProgramRound {
  kind: "program";
  title: string;
  /** Short board lines: who is invited, what the tiles do. */
  lines: string[];
  target: Target;
  /** Choices for the start door (or the stand-in door of swap tiles); empty when the program needs none. */
  starts: Start[];
  /** Text of the start tile, `{d}` is the chosen door (default `labels.startTile`). */
  startText?: string;
  tiles: TileSpec[];
  /** Program slots on the board. */
  slots: number;
  /** Fewest tiles that solve the round. */
  par: number;
  lists?: Record<string, ListSpec>;
  /** Every family must be called exactly once. */
  once?: boolean;
  /** Repeats are unavoidable here and cost no star. */
  repeatsOk?: boolean;
  /** Doors Tambi Ruhui asks about after a good run: "at which turn?". */
  ask?: number[];
  /** A solving program (checked by the solver; used to tell when `askHint` fits). */
  solution: { start: Start | null; tiles: string[] };
  /** Shown after a failed run (what the round really asks). */
  hint: string;
  /** Said when the run succeeds. */
  done: string;
  /** Explains the answer for the standard program; `{x}` door, `{n}` turn. */
  askHint?: string;
}

/** Bue Itak proposes a calling order; the player says whether it is a valid list. */
export interface JudgeRound {
  kind: "judge";
  title: string;
  /** The proposal, one short line each. */
  lines: string[];
  /** The list as Bue Itak would call it (shown in the roll-call ribbon). */
  calls: string[];
  /** Number of the first turn in the ribbon (default 1). */
  turnFrom?: number;
  /** The proposed list is finite and ends after `calls` (default: it goes on). */
  finite?: boolean;
  valid: boolean;
  /** Why (shown after the verdict, right or wrong). */
  why: string;
}

export type Round = ProgramRound | JudgeRound;

export interface Spec {
  rounds: Round[];
  /** Pelita (oil lamps): every mistake blows one out; the level is lost when none is left. */
  lamps: number;
}
