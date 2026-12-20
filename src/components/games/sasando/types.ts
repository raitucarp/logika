/**
 * Data shapes for "Setem Sasando Rote". Every word the player reads comes
 * from `src/data/games/barisan-cauchy.json`; code only references keys.
 * Numbers are written as strings ("3/2", "-1/4", "1.414") and read exactly.
 */

export type { Labels } from "./labels";

/** How in-world numbers are written: fractions, or decimals when they end. */
export type Format = "frac" | "dec";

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
export type SequenceDefinition =
  | { readonly kind: "const"; readonly basePitch: string }
  | { readonly kind: "inv"; readonly basePitch: string; readonly offset: string; readonly power?: number }
  | { readonly kind: "alt"; readonly basePitch: string; readonly offset: string }
  | { readonly kind: "geo"; readonly basePitch: string; readonly offset: string; readonly ratio: string }
  | { readonly kind: "flip"; readonly evenPitch: string; readonly oddPitch: string }
  | { readonly kind: "dec"; readonly radicand: number; readonly up?: boolean };

/** A string of a sasando: its tuning, perhaps with wrong first turns, and the note it settles on (Unicode). */
export interface OtherString {
  readonly id: string;
  /** Short name on its plaque and in messages, e.g. "A1". */
  readonly name: string;
  readonly sequence: SequenceDefinition;
  /** Pitches of the first turns that replace the rule's (a wrong first turn). */
  readonly first?: string[];
  /** The note it settles on, written for people ("√2", "3/2"). */
  readonly note: string;
}

interface StepBase {
  /** A cast line read before the general instruction. */
  readonly say?: string;
  /** Strings drawn on the tuning frame: turns 0 … turns − 1 (the tuning goes on beyond them). */
  readonly turns: number;
  /** Pitch window of the frame [low, high]. */
  readonly window: [string, string];
  readonly format?: Format;
  /** Reference lines drawn across the frame (a base note, a note swung around). */
  readonly marks?: { readonly at: string; readonly text: string }[];
}

/** Find the turn ℓ after which every two pitches differ by less than ε (or say it never comes). */
export interface SettleStep extends StepBase {
  readonly kind: "settle";
  readonly sequence: SequenceDefinition;
  readonly epsilon: string;
  /** Turns already heard when the step opens. */
  readonly show: number;
  /** Fewest extra turns a careful tuner needs (checked by the scratch solver). */
  readonly par: number;
  /** Show the "never settles" plaque. */
  readonly claim?: boolean;
  /** Why the gate holds for every later turn ({l}: the gate, {eps}: the tolerance). */
  readonly why: string;
}

/** Stevin: find the next decimal digit of √r by striking candidates by ear. */
export interface DigitsStep extends StepBase {
  readonly kind: "digits";
  readonly radicand: number;
  /** Digits to find after the point. */
  readonly count: number;
  readonly par: number;
}

/** Pair each left string with the right string of the same note (their difference tends to 0). */
export interface PairStep extends StepBase {
  readonly kind: "pair";
  readonly left: OtherString[];
  readonly right: OtherString[];
}

/** Combine two strings turn by turn (add or multiply) so the result settles on the target note. */
export interface MixStep extends StepBase {
  readonly kind: "mix";
  readonly operation: "add" | "mul";
  readonly strings: OtherString[];
  readonly target: string;
  readonly why: string;
}

/** Say whether each difference string is positive, zero or negative as a note. */
export interface SignStep extends StepBase {
  readonly kind: "sign";
  readonly strings: OtherString[];
}

/** Hang the strings from low to high. */
export interface OrderStep extends StepBase {
  readonly kind: "order";
  readonly strings: OtherString[];
}

/** The set the two pegs close in on: a few tones, or every x with x·x < r. */
export type ToneSet =
  { readonly kind: "tones"; readonly tones: string[] } | { readonly kind: "sq"; readonly radicand: number };

/** Completeness by bisection: an upper peg from above, a lower peg from below, the midpoint tested each turn. */
export interface BisectStep extends StepBase {
  readonly kind: "bisect";
  readonly set: ToneSet;
  readonly upperStart: string;
  readonly lowerStart: string;
  readonly epsilon: string;
  readonly par: number;
  readonly why: string;
}

export type Step = SettleStep | DigitsStep | PairStep | MixStep | SignStep | OrderStep | BisectStep;

export interface Specification {
  /** Bapa Lodo's patience: every mistake costs one; the level is lost at zero. */
  readonly patience: number;
  /** Extra turns forgiven before stars drop. */
  readonly slack?: number;
  readonly steps: Step[];
}
