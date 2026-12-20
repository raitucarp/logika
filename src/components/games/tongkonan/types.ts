/**
 * Data shapes for "Diagonal Tongkonan Toraja". Every word the player reads
 * comes from `src/data/games/garis-real.json`; code only references keys.
 */

export type { Labels } from "./labels";

/** The two work places of the yard: the square floor with its panels, and the bamboo ruler. */
export type Zone = "floor" | "ruler";

/** Lay two n×n panels in opposite corners of the m×m floor (Ambe Tandi's claim m/n). */
export interface LayStep {
  readonly kind: "lay";
  readonly claim: string;
  readonly say?: string;
}

/** Judge the laid floor: is the overlap larger, equal, or smaller than the two bare corners? */
export interface CompareStep {
  readonly kind: "compare";
  readonly say?: string;
}

/**
 * Cut the overlap square into a new floor and a bare corner into a new
 * panel, again and again, until panel and floor are the same size.
 * `predict`: before each cut, name the new claim on a plaque.
 */
export interface DescendStep {
  readonly kind: "descend";
  readonly predict?: boolean;
  readonly say?: string;
}

/** Pair the tiles of floor and panel for each claim in turn; both even means "halve". */
export interface ParityStep {
  readonly kind: "parity";
  readonly claims: string[];
  readonly say?: string;
}

/** The ruler set: marks below √2 (with every negative mark), or marks below a fraction. */
export type SetSpecification = { readonly kind: "root2" } | { readonly kind: "below"; readonly bound: string };

/** Peg every mark: round pegs for marks in the set, square pegs for marks above it. */
export interface SortStep {
  readonly kind: "sort";
  readonly low: number;
  readonly high: number;
  readonly marks: string[];
  /** Measuring cuts a careful player needs (more cost stars). */
  readonly par: number;
  readonly say?: string;
}

/** Plant the flag on the smallest upper bound; Ne' Lai answers with a smaller one if there is any. */
export interface LeastStep {
  readonly kind: "least";
  readonly set: SetSpecification;
  readonly low: number;
  readonly high: number;
  readonly marks: string[];
  /** For √2: how many rounds the step lasts (a fraction bound ends when nothing beats the flag). */
  readonly rounds: number;
  readonly par: number;
  readonly say?: string;
}

/** One right plaque among a few; each wrong one says why. */
export interface ChoiceStep {
  readonly kind: "choice";
  readonly options: string[];
  readonly answer: number;
  readonly why: string[];
  readonly win: string;
  readonly say?: string;
}

/** Plant the gold peg of the real line in the gap between the round and the square pegs. */
export interface FillStep {
  readonly kind: "fill";
  readonly low: number;
  readonly high: number;
  readonly marks: string[];
  readonly say?: string;
}

export type Step = LayStep | CompareStep | DescendStep | ParityStep | SortStep | LeastStep | ChoiceStep | FillStep;

export interface Specification {
  /** Ambe Tandi's patience: every mistake costs one; the level is lost at zero. */
  readonly trust: number;
  /** Extra cuts or wasted moves forgiven before stars drop. */
  readonly slack?: number;
  readonly steps: Step[];
}
