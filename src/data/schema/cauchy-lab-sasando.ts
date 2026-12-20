import type { CauchyFraction } from "./cauchy-lab";

/**
 * How the set S is given: `squareBelow` S = {x ∈ ℚ : x < 0 or x² < k}, `below` S = {x ∈ ℚ : x < r},
 * `atMost` S = {x ∈ ℚ : x ≤ r} (k or r is the set's `value`).
 */
export type CauchySetKind = "squareBelow" | "below" | "atMost";

/** A bounded set offered on a chip, with the two start values p (an upper bound) and q (below some member). */
export interface CauchySasandoSet {
  id: string;
  label: string;
  kind: CauchySetKind;
  value: CauchyFraction;
  top: CauchyFraction;
  bottom: CauchyFraction;
  /** KaTeX of the set (inline), shown in a box. */
  setTex: string;
  /** Plain tag of the least upper bound on the stage, e.g. `√2`. */
  leastUpperBoundTag: string;
  note: string;
}

/** Short plain tags on the 3D stage (no `$…$`); slots `{{n}}`, `{{sub}}` (n as a subscript), `{{v}}`. */
export interface CauchySasandoTags {
  upper: string;
  lower: string;
  midpoint: string;
  leastUpperBound: string;
}

/** What a click on each part says (inline `$…$`); slots `{{n}}`, `{{f}}`, `{{g}}`, `{{a}}`, `{{gap}}`, `{{turns}}`. */
export interface CauchySasandoPicks {
  upper: string;
  lower: string;
  midpoint: string;
  leastUpperBound: string;
  sasando: string;
  peg: string;
}

/**
 * Lab 3 · the sasando in 3D: Ita tunes a string from above (f) and from below (g), halving the gap each turn of the
 * peg: a_n = (f(n) + g(n))/2; f(n + 1) = a_n if every member of S is ≤ a_n, else f(n); g(n + 1) = a_n if some member
 * of S is ≥ a_n, else g(n). The bamboo scale beside the sasando zooms in two times at every step.
 * Slots of the lines: `{{n}}`, `{{f}}`, `{{g}}`, `{{a}}`, `{{gap}}`, `{{next}}` (n + 1).
 */
export interface CauchySasandoConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  setsLabel: string;
  sets: CauchySasandoSet[];
  /** Most steps the peg may take. */
  maxSteps: number;
  stepLabel: string;
  backLabel: string;
  resetLabel: string;
  playLabel: string;
  pauseLabel: string;
  tags: CauchySasandoTags;
  picks: CauchySasandoPicks;
  legendUpper: string;
  legendLower: string;
  legendMidpoint: string;
  legendLeastUpperBound: string;
  /** Before the first step. */
  idleLine: string;
  /** a_n passed the upper test: every member of S is ≤ a_n, so f comes down. */
  upperLine: string;
  /** a_n passed the lower test: some member of S is ≥ a_n, so g comes up. */
  lowerLine: string;
  /** a_n passed both tests (it is the least upper bound itself, and in S). */
  bothLine: string;
  /** After every step: the gap. */
  gapLine: string;
  /** The steps are all used. */
  endLine: string;
  tableTitle: string;
  headStep: string;
  headLower: string;
  headMidpoint: string;
  headUpper: string;
  headGap: string;
  headMove: string;
  moveUpper: string;
  moveLower: string;
  moveBoth: string;
  /** The conclusion: f − g tends to 0, so [f] = [g], an upper bound of S and the least one. */
  verdictLines: string[];
}
