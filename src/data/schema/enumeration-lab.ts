/** Wording + data for the bespoke labs of the "himpunan-terbilang" topic (quest "Panggilan Bilik Betang"). */

import type { EnmBenchConfig } from "./enumeration-lab-bench";
import type { EnmDedupConfig } from "./enumeration-lab-dedup";

export type { EnmBenchConfig, EnmChecksCopy } from "./enumeration-lab-bench";
export type { EnmDedupConfig, EnmDedupPreset } from "./enumeration-lab-dedup";

/**
 * A calling order of the longhouse: which door is called at turn n. The first seven are functions on ℤ⁺
 * (n, n − 1, 2n, 2n − 1, n², the hop over the staircase, and each door twice); the last two are Bue Itak's
 * orders that are lists but not enumerations (odd doors first then even ones; counting down from "the last door").
 */
export type EnmRuleId = "identity" | "shift" | "double" | "odd" | "square" | "hop" | "twice" | "oddsEvens" | "countdown";

/** The set of families Tambi Ruhui wants called: ℤ⁺ (right wing), ℕ (her own door 0 and the right wing), ℤ (both wings), even doors, square doors. */
export type EnmTargetId = "posInt" | "nat" | "int" | "even" | "square";

/** A calling order the learner can pick. */
export interface EnmRule {
  id: EnmRuleId;
  /** Button label (may hold inline `$…$`). */
  label: string;
  /** KaTeX of the rule, shown in display math, e.g. `f(n) = 2n`. */
  tex: string;
  /** Who uses this order and what to notice (may hold inline `$…$`). */
  note: string;
}

/** A set of families to call. */
export interface EnmTarget {
  id: EnmTargetId;
  label: string;
  /** KaTeX of the set, e.g. `\\mathbb{Z}^+ = \\{1, 2, 3, \\dots\\}`. */
  tex: string;
}

/** KaTeX letters of the running example. */
export interface EnmNames {
  /** The enumeration, e.g. `f`. */
  fn: string;
  /** The list without repetitions, e.g. `g`. */
  clean: string;
  /** The set being listed, e.g. `A`. */
  set: string;
  /** e.g. `\\mathbb{Z}^+`. */
  posInt: string;
  /** e.g. `\\mathbb{N}`. */
  nat: string;
}

/**
 * Answers to "at which turn is the family behind door x called?". Slots: `{{x}}` (door), `{{n}}` (turn),
 * `{{k}}` (place after the endless first run). All may hold inline `$…$`.
 */
export interface EnmAnswersCopy {
  /** Called at a finite turn. */
  found: string;
  /** The rule never calls this door. */
  missing: string;
  /** Odds-then-evens: an even door waits behind infinitely many odd ones. */
  late: string;
  /** Countdown: the list has no first turn, so no turn has a number. */
  noFirst: string;
  /** Added when door x is not a member of the chosen set. */
  outside: string;
  /** Prompt before any door is asked. */
  idle: string;
  /** Badge above a door: its turn(s), slot `{{n}}`. */
  turnBadge: string;
  /** Badge of an even door in odds-then-evens, slot `{{k}}`, e.g. "∞+{{k}}". */
  lateBadge: string;
  /** Badge of every door in the countdown. */
  unknownBadge: string;
  /** Label of the staircase in the door strip. */
  stairLabel: string;
}

export interface EnmBetangConfig {
  eyebrow: string;
  title: string;
  hint: string;
  /** Overlay hint on the stage. */
  stageHint: string;
  rulesLabel: string;
  /** Which rules (ids from the shared list) the runner can follow. */
  rules: EnmRuleId[];
  playLabel: string;
  resetLabel: string;
  /** Overlay tag of a clicked door, slot `{{x}}`. */
  pickedTemplate: string;
  pathLabel: string;
  /** One entry of the path list, slots `{{n}}`, `{{x}}`. */
  pathItem: string;
  /** What the runner does under each rule; keys are rule ids (may hold inline `$…$`). */
  runNotes: Partial<Record<EnmRuleId, string>>;
}

export interface EnumerationLabConfig {
  names: EnmNames;
  rules: EnmRule[];
  targets: EnmTarget[];
  answers: EnmAnswersCopy;
  bench: EnmBenchConfig;
  dedup: EnmDedupConfig;
  betang: EnmBetangConfig;
}
