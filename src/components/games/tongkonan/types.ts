/**
 * Data shapes for "Diagonal Tongkonan Toraja". Every word the player reads
 * comes from `src/data/games/garis-real.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** The two work places of the yard: the square floor with its panels, and the bamboo ruler. */
export type Zone = "floor" | "ruler";

/** Lay two n×n panels in opposite corners of the m×m floor (Ambe Tandi's claim m/n). */
export interface LayStep {
  kind: "lay";
  claim: string;
  say?: string;
}

/** Judge the laid floor: is the overlap larger, equal, or smaller than the two bare corners? */
export interface CompareStep {
  kind: "compare";
  say?: string;
}

/**
 * Cut the overlap square into a new floor and a bare corner into a new
 * panel, again and again, until panel and floor are the same size.
 * `predict`: before each cut, name the new claim on a plaque.
 */
export interface DescendStep {
  kind: "descend";
  predict?: boolean;
  say?: string;
}

/** Pair the tiles of floor and panel for each claim in turn; both even means "halve". */
export interface ParityStep {
  kind: "parity";
  claims: string[];
  say?: string;
}

/** The ruler set: marks below √2 (with every negative mark), or marks below a fraction. */
export type SetSpec = { kind: "root2" } | { kind: "below"; bound: string };

/** Peg every mark: round pegs for marks in the set, square pegs for marks above it. */
export interface SortStep {
  kind: "sort";
  lo: number;
  hi: number;
  marks: string[];
  /** Measuring cuts a careful player needs (more cost stars). */
  par: number;
  say?: string;
}

/** Plant the flag on the smallest upper bound; Ne' Lai answers with a smaller one if there is any. */
export interface LeastStep {
  kind: "least";
  set: SetSpec;
  lo: number;
  hi: number;
  marks: string[];
  /** For √2: how many rounds the step lasts (a fraction bound ends when nothing beats the flag). */
  rounds: number;
  par: number;
  say?: string;
}

/** One right plaque among a few; each wrong one says why. */
export interface ChoiceStep {
  kind: "choice";
  options: string[];
  answer: number;
  why: string[];
  win: string;
  say?: string;
}

/** Plant the gold peg of the real line in the gap between the round and the square pegs. */
export interface FillStep {
  kind: "fill";
  lo: number;
  hi: number;
  marks: string[];
  say?: string;
}

export type Step = LayStep | CompareStep | DescendStep | ParityStep | SortStep | LeastStep | ChoiceStep | FillStep;

export interface Spec {
  /** Ambe Tandi's patience: every mistake costs one; the level is lost at zero. */
  trust: number;
  /** Extra cuts or wasted moves forgiven before stars drop. */
  slack?: number;
  steps: Step[];
}
