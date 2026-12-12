/**
 * Data shapes for "Bengkel Penenun Relasi". Every word the player reads comes
 * from `src/data/games/operasi-relasi.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** A thread from peg x to peg y: the pair ⟨x, y⟩ (a loop when x = y). */
export type PairSpec = [string, string];

/** Palette inks a spool may be wound with. */
export type Ink = "soga" | "ink" | "nila" | "gold" | "sage" | "clay" | "paper";

export interface PegSpec {
  /** Unique key (also the in-world label unless `label` is given), e.g. "a" or "-1". */
  id: string;
  /** In-world label (Unicode), e.g. "−1". */
  label?: string;
  /** Full name for hover notes, e.g. "Ajibata". */
  name?: string;
}

export interface SpoolSpec {
  /** Short name on the rack and in formulas, e.g. "P", "Q", "S", "Id". */
  id: string;
  ink: Ink;
  /** What the spool stands for (hover note), e.g. "kapal pagi". */
  note: string;
  pairs?: PairSpec[];
  /** The identity relation Id on the board's pegs (pairs are computed). */
  identity?: boolean;
}

export interface BoardSpec {
  /** "ring": pegs around the board (the four jetties); "row": a numbered peg row. */
  layout: "ring" | "row";
  pegs: PegSpec[];
  spools: SpoolSpec[];
}

/**
 * Tool stations of an order: "balik" (R⁻¹), "pangkas" (R↾A), "sorot" (R[A]),
 * and "sambung:X" (R | X), "gabung:X" (R ∪ X), "buang:X" (R ∖ X) with spool X.
 */
export type ToolCode = string;

export interface TargetSpec {
  /** The relation the customer wants (a set of threads)... */
  pairs?: PairSpec[];
  /** ...or a set of pegs (an application R[A]). */
  set?: string[];
}

export interface OrderSpec {
  customer: string;
  /** Short card title. */
  title: string;
  /** The customer's request in words (intro and hover note). */
  ask: string;
  /** Key of the level's board. */
  board: string;
  /** Spools on the rack (default: every spool of the board). */
  spools?: string[];
  /** Spool already on the workbench when the order starts (default: an empty bench). */
  start?: string;
  tools: ToolCode[];
  /** "closure": splice powers Rⁿ⁺¹ = Rⁿ | R onto a cloth that keeps their union. */
  mode?: "craft" | "closure";
  target: TargetSpec;
  /** Unicode formula of the order (shown on the card when the level gives hints). */
  formula: string;
  /** Shown when a wrong product is delivered. */
  hint: string;
  /** Tool uses of the thriftiest recipe (three stars need it). */
  par: number;
}

export interface Spec {
  boards: Record<string, BoardSpec>;
  orders: OrderSpec[];
  /** Thread budget: every tool use costs one, every mistake two. */
  threads: number;
  /** Show the formula of every order on its card. */
  hints?: boolean;
  /** Seconds before the workshop closes (optional). */
  time?: number;
}
