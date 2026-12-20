/** Lab 1 of "potongan-dedekind": Nenek Hadija's three tests of a proposed set of submerged marks. */

import type { CutFraction, CutLegend, CutValue } from "./cuts-lab";

/**
 * How a proposed set of marks is described: "below" {q : q < x}; "atMost" {q : q ≤ x} (x a fraction);
 * "squareBelow" {q : q² < n}; "above" {q : q > x}; "all" ℚ; "empty" ∅; "gappy" {q : q < x} ∪ {q : y ≤ q < z}
 * (x < y < z fractions).
 */
export type CutRuleKind = "below" | "atMost" | "squareBelow" | "above" | "all" | "empty" | "gappy";

export interface CutRule {
  id: string;
  /** Chip label (inline `$…$` allowed). */
  label: string;
  /** KaTeX of the set, shown in a box. */
  setTex: string;
  /** What to look for in this set (inline `$…$` allowed). */
  note: string;
  kind: CutRuleKind;
  x?: CutValue;
  y?: CutFraction;
  z?: CutFraction;
  squareLimit?: number;
}

/** Wording of one test: passed, failed, and passed only because there is nothing to test. */
export interface CutClauseWords {
  label: string;
  ok: string;
  fail: string;
  vacuous?: string;
}

/**
 * Lab 1 · the three tests. Slots: nonEmpty.ok `{{member}}`, `{{outside}}`; nonEmpty.fail (no member at all);
 * `failAll` (every fraction is in); initial.fail `{{p}}` < `{{q}}`; noMax.ok `{{p}}`, `{{bigger}}`;
 * noMax.fail `{{max}}`. All fractions arrive as plain text (3/2, −1).
 */
export interface CutCheckConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  rules: CutRule[];
  /** Name of the proposed set on the number line, e.g. "α". */
  setName: string;
  /** Click a test to see its witnesses on the line. */
  focusHint: string;
  legend: CutLegend;
  nonEmpty: CutClauseWords & { failAll: string };
  initial: CutClauseWords;
  noMax: CutClauseWords;
  /** Slot `{{set}}`: the verdicts. */
  verdictCut: string;
  verdictNot: string;
  /** The probe: the learner types a fraction and asks whether its mark is submerged. */
  probeLabel: string;
  probePlaceholder: string;
  /** Slots `{{q}}`, `{{bigger}}`: the mark is submerged, and a higher submerged mark. */
  probeIn: string;
  /** Slot `{{q}}`: the mark stays dry. */
  probeOut: string;
  /** Slot `{{q}}`: a submerged mark with no higher one (the maximum). */
  probeTop: string;
  probeBad: string;
  /** Slots `{{q}}`, `{{qq}}` = q², `{{n}}`, `{{rel}}` (< or >): the square that decides a mark near √n. */
  squareLine: string;
}
