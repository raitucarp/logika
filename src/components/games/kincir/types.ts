/**
 * Data shapes for "Kincir Satu Jawaban". Every word the player reads comes
 * from `src/data/games/dasar-fungsi.json`; code only references keys.
 * Sacks (arguments) and baskets (values) are named by their in-world labels.
 */

export type { Labels } from "./labels";

/** A talang from a sack's bin to a basket: the pair ⟨argument, value⟩. */
export type ChuteSpecification = [string, string];

interface RoundBase {
  /** Short card title on the order board. */
  readonly title: string;
  /** The definition on the card (a formula, a method, a list), one short line each. */
  readonly lines: string[];
  /** The bins on the loft, one sack each: the domain (or the test sacks). */
  readonly sacks: string[];
  /** Shown after a wrong run, a wrong answer or a wrong refusal (what the card really asks). */
  readonly hint: string;
  /** Said when the order is done (built, rightly refused, or answered). */
  readonly done: string;
}

/**
 * An order card: build the chutes, or refuse the card when no function can
 * fulfil it. `want` names, for every sack, the baskets the card sends it to:
 * all of them (default), or any one of them (`choose`).
 */
export interface BuildRound extends RoundBase {
  readonly kind: "build";
  /** The bakul row: the codomain. */
  readonly baskets: string[];
  readonly want: Record<string, string[]>;
  readonly choose?: boolean;
  /** Every basket must get rice (range = codomain). */
  readonly full?: boolean;
  /** Baskets that must stay empty. */
  readonly empty?: string[];
  /** Chutes already laid when the card arrives (Utuh's work). */
  readonly start?: ChuteSpecification[];
}

/** A sealed mill: test sacks, then pick the option card that tells what it does. */
export interface ProbeRound extends RoundBase {
  readonly kind: "probe";
  /** Each option stands for a rule: its value for every test sack. */
  readonly options: { readonly text: string; readonly values: Record<string, string> }[];
  /** Index of the option the mill really follows (options with the same values are right too). */
  readonly truth: number;
}

/** Two sealed mills with different gears: the same function, or not? */
export interface CompareRound extends RoundBase {
  readonly kind: "compare";
  readonly firstMill: Record<string, string>;
  readonly secondMill: Record<string, string>;
}

export type Round = BuildRound | ProbeRound | CompareRound;

export interface Specification {
  readonly rounds: Round[];
  /** Acil Galuh's patience: every mistake costs one; the level is lost when none is left. */
  readonly patience: number;
  /** Seconds before the market closes (optional). */
  readonly time?: number;
  /** Steps over par still allowed for three and for two stars (default `[2, 4]`). */
  readonly slack?: [number, number];
}
