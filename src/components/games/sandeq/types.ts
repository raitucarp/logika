import type { CutData, LawKey } from "./law-keys";
import type { System } from "./number-system";

/**
 * Data shapes for "Uji Laik Sandeq Mandar". Every word the player reads
 * comes from `src/data/games/gelanggang-dan-medan.json`; code only references keys.
 */

export type { Labels } from "./labels";
export type { LawKey } from "./law-keys";

export type HullInk = "soga" | "nila" | "gold" | "sage" | "clay";

/** A boat at the inspection: its number system and the members it carries on deck. */
export interface BoatSpecification extends System {
  /** The boat's sign, e.g. "Perahu ℤ (nota)". */
  readonly name: string;
  /** Members shown on the mat in front of the boat, in the boat's own order. */
  readonly cargo: string[];
  /** Faded crates where the boat's set goes on without end: after the last member, or at both ends. */
  readonly more?: "end" | "both";
  readonly hull: HullInk;
  /** The symbol of the boat's addition (⊕ for the mediant boat). */
  readonly plus?: string;
}

/** A reason plank: a proof sketch (or a false comfort) the player may present to Haruna. */
export interface Card {
  readonly sign: string;
  /** Said after choosing it: why it is right, or why Haruna turns it down. */
  readonly why: string;
  /** Haruna accepts it. */
  readonly ok?: boolean;
  /** It shows the boat fails the check (otherwise it shows the boat passes). */
  readonly fail?: boolean;
}

/** One check of the list, for one boat. */
export interface Step extends CutData {
  readonly law: LawKey;
  /** Which boat of the level stands for this check (default 0). */
  readonly boat?: number;
  readonly cards: Card[];
  /** Indah's or Haruna's words when the check opens. */
  readonly say?: string;
  /** Said when a witness breaks the law (or the asked member is found): the general reason. */
  readonly hitWhy?: string;
}

export interface Specification {
  readonly boats: BoatSpecification[];
  readonly steps: Step[];
  /** Haruna's patience: every wrong witness or wrong reason costs one; the level is lost at zero. */
  readonly patience: number;
  /** Calculations Indah does for free before stars drop. */
  readonly freeLooks: number;
}
