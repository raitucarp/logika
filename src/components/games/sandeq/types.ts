import type { CutData, LawKey } from "./laws";
import type { Sys } from "./numbers";

/**
 * Data shapes for "Uji Laik Sandeq Mandar". Every word the player reads
 * comes from `src/data/games/gelanggang-dan-medan.json`; code only references keys.
 */

export type { Labels } from "./labels";
export type { LawKey } from "./laws";

export type HullInk = "soga" | "nila" | "gold" | "sage" | "clay";

/** A boat at the inspection: its number system and the members it carries on deck. */
export interface BoatSpec extends Sys {
  /** The boat's sign, e.g. "Perahu ℤ (nota)". */
  name: string;
  /** Members shown on the mat in front of the boat, in the boat's own order. */
  cargo: string[];
  /** Faded crates where the boat's set goes on without end: after the last member, or at both ends. */
  more?: "end" | "both";
  hull: HullInk;
  /** The symbol of the boat's addition (⊕ for the mediant boat). */
  plus?: string;
}

/** A reason plank: a proof sketch (or a false comfort) the player may present to Haruna. */
export interface Card {
  sign: string;
  /** Said after choosing it: why it is right, or why Haruna turns it down. */
  why: string;
  /** Haruna accepts it. */
  ok?: boolean;
  /** It shows the boat fails the check (otherwise it shows the boat passes). */
  fail?: boolean;
}

/** One check of the list, for one boat. */
export interface Step extends CutData {
  law: LawKey;
  /** Which boat of the level stands for this check (default 0). */
  boat?: number;
  cards: Card[];
  /** Indah's or Haruna's words when the check opens. */
  say?: string;
  /** Said when a witness breaks the law (or the asked member is found): the general reason. */
  hitWhy?: string;
}

export interface Spec {
  boats: BoatSpec[];
  steps: Step[];
  /** Haruna's patience: every wrong witness or wrong reason costs one; the level is lost at zero. */
  patience: number;
  /** Calculations Indah does for free before stars drop. */
  freeLooks: number;
}
