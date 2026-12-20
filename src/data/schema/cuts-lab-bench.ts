/** Lab 2 of "potongan-dedekind": the flood bench, where cuts are joined (completeness) and added, negated, multiplied. */

import type { CutFraction, CutLegend, CutLevel, CutValue } from "./cuts-lab";

export type CutBenchTab = "union" | "sum" | "neg" | "times" | "embed";

export interface CutTabWords {
  id: CutBenchTab;
  label: string;
  /** What this tab shows (inline `$…$` allowed). */
  intro: string;
  /** KaTeX of the tab's definition. */
  definitionTex: string;
}

/** The endless run of floods creeping up towards a level they never reach (their union is that level's cut). */
export interface CutEndlessWords {
  label: string;
  note: string;
  /** The floods in order, each a fraction below the limit. */
  steps: CutFraction[];
  limit: CutValue;
  /** Slots `{{q}}`, `{{a}}`: the mark q is under the flood a, so it is in λ. */
  memberLine: string;
  /** Slot `{{lambda}}`: no flood reaches λ, yet λ is a cut. */
  notInLine: string;
}

/**
 * The union tab. Slots: `{{list}}` (the floods picked), `{{lambda}}`, `{{alpha}}` (a flood), `{{member}}`,
 * `{{outside}}`, `{{p}}`, `{{q}}`, `{{bigger}}`, `{{beta}}`, `{{r}}`. Levels arrive as plain text (√2, 3/2).
 */
export interface CutUnionWords {
  finiteLabel: string;
  floodsLabel: string;
  floods: CutLevel[];
  /** Ids of the floods picked when the tab opens. */
  start: string[];
  /** The top of the post: no flood passes it, so the set of floods has an upper bound. */
  bound: CutFraction;
  endless: CutEndlessWords;
  candidatesLabel: string;
  candidates: CutLevel[];
  emptyLine: string;
  lambdaLine: string;
  nonEmptyLine: string;
  initialLine: string;
  noMaxLine: string;
  upperLine: string;
  betaNotBound: string;
  betaAbove: string;
  betaEqual: string;
  /** Plain names of the rows on the line: a flood (slot `{{k}}`), λ and β. */
  rows: { flood: string; lambda: string; beta: string };
}

/**
 * The sum, negative and product tabs. Slots: `{{a}}`, `{{b}}`, `{{r}}` (the levels), `{{t}}` (a member of the
 * result), `{{p}}`, `{{q}}` (the marks it is made of); `edgeLine` `{{edge}}`; `zeroLine` `{{t}}`.
 */
export interface CutOperationWords {
  firstLevelLabel: string;
  secondLevelLabel: string;
  /** Ids of the levels (from `levels`) offered for α and β, and the two picked when the tab opens. */
  levels: string[];
  start: { first: string; second: string };
  resultLine: string;
  sampleLine: string;
  /** Product only: a negative member comes from 0_ℝ. */
  zeroLine: string;
  /** Negative only: the level −a itself stays out when a is a fraction. */
  edgeLine: string;
  nextLabel: string;
  note: string;
  /** Plain names of the rows on the line. */
  rows: { first: string; second: string; result: string };
}

/** The embedding tab. Slots: `{{p}}`, `{{q}}`, `{{s}}` = p + q, `{{near}}` (a member just below p). */
export interface CutEmbedWords {
  firstFractionLabel: string;
  secondFractionLabel: string;
  levels: string[];
  selfLine: string;
  lessLine: string;
  sameLine: string;
  sumLine: string;
  /** Subscript written after a fraction to name its cut, e.g. "ℝ". */
  sub: string;
}

export interface CutBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  tabs: CutTabWords[];
  levels: CutLevel[];
  legend: CutLegend;
  union: CutUnionWords;
  sum: CutOperationWords;
  negative: CutOperationWords;
  times: CutOperationWords;
  embed: CutEmbedWords;
}
