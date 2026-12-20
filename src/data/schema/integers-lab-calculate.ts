/** Lab 2 of "bilangan-bulat": the box calculator, where +, × and ≤ are computed from any slip of each box. */

import type { IntegerSlip } from "./integers-lab";

export type IntegerOperationId = "add" | "mul" | "leq" | "embed";

export interface IntegerOperationWords {
  id: IntegerOperationId;
  label: string;
  /** What this tab shows (may hold inline `$…$`). */
  note: string;
  /** KaTeX of the tab's definition, in letters. */
  ruleTex: string;
}

/** The "embed" tab: n ↦ [n, 0] and the three conditions it must keep. */
export interface IntegerEmbedWords {
  firstNumberLabel: string;
  secondNumberLabel: string;
  /** Plain names of the three conditions: sums, products, order. */
  conditions: string[];
  /** Shown when all three conditions hold for the chosen m and n (may hold inline `$…$`). */
  okLine: string;
  /** Slot `{{n}}`: the natural number n is not itself an integer; n_ℤ is the box that stands in for it. */
  notIntegerLine: string;
}

export interface IntegerCalculateConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** Steppers run from 0 to max. */
  max: number;
  /** The slips X and Y on the table when the lab opens, and the m, n of the embed tab. */
  start: { x: IntegerSlip; y: IntegerSlip; firstNumber: number; secondNumber: number };
  operations: IntegerOperationWords[];
  /** Captions of the two slips, e.g. "Nota X", "Nota Y". */
  xCaption: string;
  yCaption: string;
  masukLabel: string;
  keluarLabel: string;
  /** Slot `{{name}}`: swap that slip for the next slip of the same box. */
  swapLabel: string;
  clearLabel: string;
  /** Slots `{{box}}`, `{{balance}}`: the result of + or × lands in this box. */
  resultLine: string;
  /** Slots `{{x}}`, `{{y}}`: the verdict of ≤. */
  lessOrEqualYes: string;
  lessOrEqualNo: string;
  logTitle: string;
  /** Column heads of the log: slip X, slip Y, result, box. */
  logHeads: string[];
  /** The last two rows used the same boxes, and the results share a box too. */
  steadyLine: string;
  /** The last two rows used the same boxes and ≤ gave the same verdict. */
  steadyLessOrEqualLine: string;
  /** The boxes changed between the last two rows, so there is nothing to compare. */
  changedLine: string;
  embed: IntegerEmbedWords;
}
