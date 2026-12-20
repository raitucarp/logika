/** Lab 1 of "himpunan-terbilang": the calling-order bench (pick a rule and a set, light the doors, ask for a turn). */

import type { EnumerationRuleId, EnumerationTargetId } from "./enumeration-lab";

/**
 * The live checks of a calling order against a set A. Slots: `{{n}}` (turn), `{{x}}` (door), `{{k}}`
 * (place after the endless run), `{{ns}}` (turns). All may hold inline `$…$`.
 */
export interface EnumerationChecksCopy {
  checksLabel: string;
  /** Check 1: the list has a first turn. */
  firstLabel: string;
  firstOk: string;
  firstBreak: string;
  /** Check 2: everyone called belongs to A. */
  intoLabel: string;
  intoOk: string;
  intoBreak: string;
  /** Check 3: every member of A is called at a finite turn (f is surjective). */
  coverLabel: string;
  coverOk: string;
  /** A member never called. */
  coverMissing: string;
  /** A member called only after infinitely many others. */
  coverLate: string;
  /** No member has a finite turn (no first turn). */
  coverNoFirst: string;
  /** Info: repetitions (allowed). */
  repeatLabel: string;
  repeatNone: string;
  repeatSome: string;
  verdictOk: string;
  verdictBad: string;
}

export interface EnumerationBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  rulesLabel: string;
  targetsLabel: string;
  /** Rule and set chosen at the start. */
  startRule: EnumerationRuleId;
  startTarget: EnumerationTargetId;
  /** Doors drawn in the strip, from the left wing to the right wing (0 is the door at the staircase). */
  doorMin: number;
  doorMax: number;
  /** How many turns the written list shows. */
  listLength: number;
  stripLabel: string;
  listLabel: string;
  askLabel: string;
  checks: EnumerationChecksCopy;
}
