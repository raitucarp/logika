/**
 * Data shapes for "Kincir Satu Jawaban". Every word the player reads comes
 * from `src/data/games/dasar-fungsi.json`; code only references keys.
 * Sacks (arguments) and baskets (values) are named by their in-world labels.
 */

export type { Labels } from "./labels";

/** A talang from a sack's bin to a basket: the pair ⟨argument, value⟩. */
export type ChuteSpec = [string, string];

interface RoundBase {
  /** Short card title on the order board. */
  title: string;
  /** The definition on the card (a formula, a method, a list), one short line each. */
  lines: string[];
  /** The bins on the loft, one sack each: the domain (or the test sacks). */
  sacks: string[];
  /** Shown after a wrong run, a wrong answer or a wrong refusal (what the card really asks). */
  hint: string;
  /** Said when the order is done (built, rightly refused, or answered). */
  done: string;
}

/**
 * An order card: build the chutes, or refuse the card when no function can
 * fulfil it. `want` names, for every sack, the baskets the card sends it to:
 * all of them (default), or any one of them (`choose`).
 */
export interface BuildRound extends RoundBase {
  kind: "build";
  /** The bakul row: the codomain. */
  baskets: string[];
  want: Record<string, string[]>;
  choose?: boolean;
  /** Every basket must get rice (range = codomain). */
  full?: boolean;
  /** Baskets that must stay empty. */
  empty?: string[];
  /** Chutes already laid when the card arrives (Utuh's work). */
  start?: ChuteSpec[];
}

/** A sealed mill: test sacks, then pick the option card that tells what it does. */
export interface ProbeRound extends RoundBase {
  kind: "probe";
  /** Each option stands for a rule: its value for every test sack. */
  options: { text: string; values: Record<string, string> }[];
  /** Index of the option the mill really follows (options with the same values are right too). */
  truth: number;
}

/** Two sealed mills with different gears: the same function, or not? */
export interface CompareRound extends RoundBase {
  kind: "compare";
  a: Record<string, string>;
  b: Record<string, string>;
}

export type Round = BuildRound | ProbeRound | CompareRound;

export interface Spec {
  rounds: Round[];
  /** Acil Galuh's patience: every mistake costs one; the level is lost when none is left. */
  patience: number;
  /** Seconds before the market closes (optional). */
  time?: number;
  /** Steps over par still allowed for three and for two stars (default `[2, 4]`). */
  slack?: [number, number];
}
