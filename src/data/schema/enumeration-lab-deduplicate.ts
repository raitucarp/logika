/** Lab 2 of "himpunan-terbilang": removing repetitions from a list, step by step (g(i+1) = the first value not yet used). */

/** A redundant list of door numbers. */
export interface EnumerationDeduplicatePreset {
  id: string;
  label: string;
  /** Where the list comes from and what to notice (may hold inline `$…$`). */
  note: string;
  /** The first values f(1), f(2), … of the list. */
  values: number[];
  /**
   * `cycle`: after these values the list only repeats them, so A is finite and g stops at {1, …, n};
   * `grows`: the list keeps bringing new doors, so g runs on over all of ℤ⁺.
   */
  tail: "cycle" | "grows";
}

export interface EnumerationDeduplicateConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: EnumerationDeduplicatePreset[];
  stepLabel: string;
  runLabel: string;
  resetLabel: string;
  rawLabel: string;
  cleanLabel: string;
  /** KaTeX head of a position row counted from 1, e.g. `n \\in \\mathbb{Z}^+`. */
  positionHead: string;
  /** KaTeX head of the position row of g when counting from 0, e.g. `n \\in \\mathbb{N}`. */
  shiftHead: string;
  startNote: string;
  /** f(i) is new. Slots `{{i}}`, `{{x}}`, `{{k}}` (turns of g so far), `{{k1}}` (= k + 1). */
  newStep: string;
  /** f(i) is a repeat. Slots `{{i}}`, `{{x}}`, `{{j}}` (its turn in g). */
  repeatStep: string;
  /** First step: g(1) = f(1). Slots `{{x}}`. */
  firstStep: string;
  /** Verdict when the list only repeats itself after the window. Slot `{{n}}`. */
  finiteVerdict: string;
  /** Verdict when the list keeps bringing new doors. */
  infiniteVerdict: string;
  /** Toggle: count positions from 0 (ℕ) instead of 1 (ℤ⁺). */
  shiftOnLabel: string;
  shiftOffLabel: string;
  /** Shown when the shift is on (may hold inline `$…$`). */
  shiftNote: string;
}
