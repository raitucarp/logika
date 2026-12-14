/** Wording of the "left meets right" lab of the "invers-fungsi" topic: a left and a right inverse coincide. */

import type { InvArrow, InvTable } from "./inverses-lab";

/**
 * One line of the chain for a chosen spelling y. `tex` is KaTeX with slots `{{y}}`, `{{x}}` (= h(y)),
 * `{{fx}}` (= f(h(y))), `{{gfx}}` (= g(f(h(y)))) and `{{gy}}` (= g(y)); `reason` says why the line holds,
 * `broken` why it fails (text with inline `$…$`; the same slots as keys, plus `{{yName}}`, `{{xName}}`, … as names).
 */
export interface InvProofStepCopy {
  tex: string;
  reason: string;
  broken: string;
}

export interface InvProofConfig {
  eyebrow: string;
  title: string;
  hint: string;
  /** f (a bijection) and g (the left inverse, under `back`). */
  table: InvTable;
  /** The other copy h (meant as a right inverse); the learner may change it. */
  other: InvArrow[];
  leftCopyLabel: string;
  rightCopyLabel: string;
  spellingHead: string;
  editHint: string;
  /** Slots `{{y}}` (key) and `{{yName}}`: the spelling whose chain is shown. */
  chainTitle: string;
  nextLabel: string;
  resetLabel: string;
  steps: {
    pick: InvProofStepCopy;
    right: InvProofStepCopy;
    rewrite: InvProofStepCopy;
    left: InvProofStepCopy;
    conclude: InvProofStepCopy;
  };
  agreeAll: string;
  /** Slots `{{y}}`, `{{yName}}`: a row where the two copies differ. */
  disagree: string;
  closing: string;
}
