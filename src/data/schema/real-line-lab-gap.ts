import type { RealLineFraction } from "./real-line-lab";

/**
 * Lab 2 · the gap finder: the set {p ∈ ℚ : p² < 2 or p < 0} on the bamboo ruler, its upper bounds in another
 * colour, a fraction the learner proposes, and Ne' Lai's shave r ↦ r/2 + 1/r, which always finds a smaller upper
 * bound (and, turned round as 2/s, a bigger member). Slots: `{{frac}}`, `{{p}}`, `{{q}}`, `{{pp}}` = p², `{{qq2}}` = 2q²,
 * `{{prev}}` (the fraction before), `{{k}}`, `{{lo}}`, `{{hi}}`, `{{step}}`.
 */
export interface RealLineGapConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** KaTeX of the set, shown in a box. */
  setTex: string;
  numeratorLabel: string;
  denominatorLabel: string;
  /** Most digits the learner may type in the numerator or denominator. */
  maxDigits: number;
  presetsLabel: string;
  presets: RealLineFraction[];
  zoomLabel: string;
  /** Deepest zoom level (each level is ten times closer). */
  maxZoom: number;
  fitLabel: string;
  improveLabel: string;
  /** Most improvements in a row (each roughly doubles the digits). */
  maxSteps: number;
  /** Shown when the chain is as long as allowed. */
  maxStepsNote: string;
  resetLabel: string;
  legendInside: string;
  legendBound: string;
  legendGap: string;
  /** Arrow text at the left end: every negative fraction belongs to the set too. */
  negativeNote: string;
  /** Marks on the line for the proposal and its improvement. */
  candidateMark: string;
  improvedMark: string;
  /** Decimal separator of tick labels. */
  decimalMark: string;
  insideLine: string;
  boundLine: string;
  negativeLine: string;
  /** The improvement found by the shave. */
  biggerLine: string;
  smallerLine: string;
  /** p² = 2q² never happens, and why. */
  neverEqual: string;
  /** The shave explained. */
  ruleNote: string;
  /** How many improvements were made. */
  countLine: string;
  /** The window of the ruler. */
  windowLine: string;
  /** The verdict: bounded, no least upper bound in ℚ. */
  verdict: string;
}
