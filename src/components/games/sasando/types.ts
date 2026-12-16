/**
 * Data shapes for "Setem Sasando Rote". Every word the player reads comes
 * from `src/data/games/barisan-cauchy.json`; code only references keys.
 * Numbers are written as strings ("3/2", "-1/4", "1.414") and read exactly.
 */

export type { Labels } from "./labels";

/** How in-world numbers are written: fractions, or decimals when they end. */
export type Fmt = "frac" | "dec";

/**
 * A tuning: the pitch after each turn of the peg, a function from ℕ to ℚ.
 * - const: a at every turn;
 * - inv: a + b/(n+1)^p (p = 1 or 2), creeping towards a;
 * - alt: a + b·(−1)^n/(n+1), swinging around a ever more narrowly;
 * - geo: a + b·q^n with |q| < 1;
 * - flip: a at even turns, b at odd turns (never settles when a ≠ b);
 * - dec: Stevin's decimals of √r (r not a square): 1, 1.4, 1.41, 1.414, … for r = 2;
 *   with `up`, the same marks tuned from above: 2, 1.5, 1.42, 1.415, ….
 */
export type SeqDef =
  | { kind: "const"; a: string }
  | { kind: "inv"; a: string; b: string; p?: number }
  | { kind: "alt"; a: string; b: string }
  | { kind: "geo"; a: string; b: string; q: string }
  | { kind: "flip"; a: string; b: string }
  | { kind: "dec"; r: number; up?: boolean };

/** A string of a sasando: its tuning, perhaps with wrong first turns, and the note it settles on (Unicode). */
export interface Str {
  id: string;
  /** Short name on its plaque and in messages, e.g. "A1". */
  name: string;
  seq: SeqDef;
  /** Pitches of the first turns that replace the rule's (a wrong first turn). */
  first?: string[];
  /** The note it settles on, written for people ("√2", "3/2"). */
  note: string;
}

interface StepBase {
  /** A cast line read before the general instruction. */
  say?: string;
  /** Strings drawn on the tuning frame: turns 0 … turns − 1 (the tuning goes on beyond them). */
  turns: number;
  /** Pitch window of the frame [low, high]. */
  window: [string, string];
  fmt?: Fmt;
  /** Reference lines drawn across the frame (a base note, a note swung around). */
  marks?: { at: string; text: string }[];
}

/** Find the turn ℓ after which every two pitches differ by less than ε (or say it never comes). */
export interface SettleStep extends StepBase {
  kind: "settle";
  seq: SeqDef;
  eps: string;
  /** Turns already heard when the step opens. */
  show: number;
  /** Fewest extra turns a careful tuner needs (checked by the scratch solver). */
  par: number;
  /** Show the "never settles" plaque. */
  claim?: boolean;
  /** Why the gate holds for every later turn ({l}: the gate, {eps}: the tolerance). */
  why: string;
}

/** Stevin: find the next decimal digit of √r by striking candidates by ear. */
export interface DigitsStep extends StepBase {
  kind: "digits";
  r: number;
  /** Digits to find after the point. */
  count: number;
  par: number;
}

/** Pair each left string with the right string of the same note (their difference tends to 0). */
export interface PairStep extends StepBase {
  kind: "pair";
  left: Str[];
  right: Str[];
}

/** Combine two strings turn by turn (add or multiply) so the result settles on the target note. */
export interface MixStep extends StepBase {
  kind: "mix";
  op: "add" | "mul";
  strings: Str[];
  target: string;
  why: string;
}

/** Say whether each difference string is positive, zero or negative as a note. */
export interface SignStep extends StepBase {
  kind: "sign";
  strings: Str[];
}

/** Hang the strings from low to high. */
export interface OrderStep extends StepBase {
  kind: "order";
  strings: Str[];
}

/** The set the two pegs close in on: a few tones, or every x with x·x < r. */
export type ToneSet = { kind: "tones"; tones: string[] } | { kind: "sq"; r: number };

/** Completeness by bisection: an upper peg from above, a lower peg from below, the midpoint tested each turn. */
export interface BisectStep extends StepBase {
  kind: "bisect";
  set: ToneSet;
  p: string;
  q: string;
  eps: string;
  par: number;
  why: string;
}

export type Step = SettleStep | DigitsStep | PairStep | MixStep | SignStep | OrderStep | BisectStep;

export interface Spec {
  /** Bapa Lodo's patience: every mistake costs one; the level is lost at zero. */
  patience: number;
  /** Extra turns forgiven before stars drop. */
  slack?: number;
  steps: Step[];
}
