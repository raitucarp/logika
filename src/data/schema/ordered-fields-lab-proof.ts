/** Lab 2 of "gelanggang-dan-medan": the proof stepper (the source's three proofs for ℤ and the √2 cut). */

/** A line of a proof: the step in letters and the same step with the chosen representatives filled in. */
export interface FieldProofLine {
  /** In letters (KaTeX inside `$…$`). */
  symbolic: string;
  /** Slots from the representatives, see `field-proof.ts` (KaTeX inside `$…$`). */
  numeric: string;
}

export type FieldProofId = "assocAdd" | "invAdd" | "distrib";

export interface FieldProofWords {
  id: FieldProofId;
  label: string;
  /** How many of i, j, k the proof uses (1 for the additive inverse, 3 otherwise). */
  slips: number;
  intro: string;
  lines: FieldProofLine[];
  /** Slots as in the lines: the conclusion, both sides as integers. */
  doneLine: string;
}

/** A starting point p for the √2 step. */
export interface FieldSquareRootStart {
  id: string;
  label: string;
  numerator: number;
  denominator: number;
}

export interface FieldSquareRootWords {
  intro: string;
  startsLabel: string;
  starts: FieldSquareRootStart[];
  stepLabel: string;
  resetLabel: string;
  /** Slots `{{p}}`, `{{pp}}`: p and p², with p² < 2 (p is in the set). */
  inLine: string;
  /** Slots `{{p}}`, `{{pp}}`: p² ≥ 2, so p is not in the set and the step does not apply. */
  outLine: string;
  /** Slots `{{p}}`, `{{q}}`: q = (2p + 2)/(p + 2). */
  nextPointLine: string;
  lessLabel: string;
  /** The source's chain for p < q, line by line in letters (computed sides are shown beside each). */
  lessChain: string[];
  squareLabel: string;
  /** The source's chain for q² < 2. */
  squareChain: string[];
  /** Slots `{{l}}`, `{{r}}`: the two computed sides of a chain line, when the inequality holds and when it does not. */
  sidesTrue: string;
  sidesFalse: string;
  /** Decimal separator for the ladder's decimals (a comma in Indonesian). */
  decimalMark: string;
  ladderLabel: string;
  /** Slots `{{k}}`, `{{p}}`, `{{gap}}`, `{{dec}}`: one rung of the ladder, 2 − p² and p as a decimal. */
  ladderRow: string;
  noMaxNote: string;
  limitNote: string;
}

/** Lab 2 · the proof stepper: the source's three proofs for ℤ, and the √2 cut with no greatest member. */
export interface FieldProofConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  zTab: string;
  squareRootTab: string;
  /** Slots `{{a}}`, `{{b}}`: a class of slips, e.g. `[{{a}}, {{b}}]`. */
  slip: string;
  representativesLabel: string;
  /** Names of i, j, k beside their pickers. */
  slipNames: string[];
  /** Screen-reader names of a stepper's two buttons. */
  lessLabel: string;
  moreLabel: string;
  shuffleLabel: string;
  shiftLabel: string;
  shiftNote: string;
  proofs: FieldProofWords[];
  squareRoot: FieldSquareRootWords;
}
