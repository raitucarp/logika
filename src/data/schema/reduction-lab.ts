/** Wording + data for the bespoke labs of the "reduksi" topic (quest "Meriam Karbit Kapuas"). */

import type { RedBenchConfiguration } from "./reduction-lab-bench";
import type { RedBankConfiguration } from "./reduction-lab-bank";

export type { RedArgument, RedBenchConfiguration, RedBinId, RedFlaw, RedSide, RedUses } from "./reduction-lab-bench";
export type { RedBankConfiguration, RedBankRow } from "./reduction-lab-bank";

/** The ways a set Z ⊆ ℤ⁺ (equally, a firing pattern of the numbered cannons) can be described. */
export type RedSetKind =
  "all" | "empty" | "evens" | "odds" | "squares" | "primes" | "multiples" | "finite" | "periodic";

/** How cannon n decides whether it fires: n ∈ Z. */
export interface RedSetRule {
  kind: RedSetKind;
  /** "multiples": the step k of {k, 2k, 3k, …}. */
  step?: number;
  /** "finite": the members, e.g. [1, 2, 3]. */
  members?: number[];
  /** "periodic": the firing sheet repeated forever from cannon 1, e.g. "110" for 110110110…. */
  period?: string;
}

/** A named set (or pattern) the labs offer, e.g. the even numbers. */
export interface RedSetPreset {
  id: string;
  /** Everyday name, e.g. "bilangan genap". */
  name: string;
  /** Short label on its chip (may hold inline `$…$`). */
  label: string;
  rule: RedSetRule;
}

/** Notation and names shared by every lab of the topic. */
export interface RedNames {
  /** KaTeX of the map of the proof, e.g. `f \\colon \\wp(\\mathbb{Z}^{+}) \\to \\mathbb{B}^\\omega`. */
  mapTex: string;
  /** KaTeX of the reading back, e.g. `Z = \\{n \\in \\mathbb{Z}^{+} : s(n) = 1\\}`. */
  inverseTex: string;
  /** The sets the labs know, by id (the 3D list refers to them). */
  sets: RedSetPreset[];
  /** Prefix of a cannon's name, e.g. "Meriam". */
  cannonWord: string;
  /** Slot `{{k}}`: the k-th set of a list, e.g. `$Z_{{k}}$`. */
  listItem: string;
}

/** Lab 1 · Iman's firing sheet: a set becomes a pattern, and a pattern is read back into its set. */
export interface RedConverterConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** How many cannons the sheet shows (1 … count). */
  count: number;
  setModeLabel: string;
  patternModeLabel: string;
  setsLabel: string;
  patternsLabel: string;
  /** Patterns offered in the pattern mode (rules of kind "periodic" or "finite"). */
  patterns: RedSetPreset[];
  /** Chip label of a pattern Iman toggles himself. */
  customLabel: string;
  toggleHint: string;
  clearLabel: string;
  /** Slot `{{set}}`: the set being played, e.g. `$Z = {{set}}$`. */
  setLine: string;
  /** Slot `{{pattern}}`: the pattern f(Z) on the sheet. */
  patternLine: string;
  /** Slot `{{n}}`: the inspected cannon fires. */
  memberLine: string;
  /** Slot `{{n}}`: the inspected cannon stays silent. */
  nonMemberLine: string;
  inspectHint: string;
  /** Why f is a function: every n either is in Z or is not. */
  functionNote: string;
  /** Slot `{{set}}`: the set read back from a pattern, Z = {n : s(n) = 1}. */
  readBackLine: string;
  /** Slot `{{count}}`: f(Z) gives back the very same pattern, cannon by cannon. */
  matchLine: string;
  /** Why f is surjective: every pattern is reached this way. */
  surjectiveNote: string;
  /** Slot `{{count}}`: a toggled pattern is silent after the last cannon shown, so its set is finite. */
  customNote: string;
  finiteTag: string;
  infiniteTag: string;
}

export interface ReductionLabConfiguration {
  names: RedNames;
  converter: RedConverterConfiguration;
  bench: RedBenchConfiguration;
  bank: RedBankConfiguration;
}
