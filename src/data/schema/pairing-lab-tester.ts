import type { PairingRange } from "./pairing-lab";

/** The candidate code rules the tester knows: n + m, n · m, 10n + m, 2^n 3^m, and the zig-zag g. */
export type PairingRuleKind = "sum" | "product" | "decimal" | "primePowers" | "zigzag";

/** One candidate rule for giving each drawer a code. */
export interface PairingRule {
  id: string;
  kind: PairingRuleKind;
  label: string;
  /** KaTeX of the rule, e.g. `n + m`. */
  tex: string;
  /** Everyday note on how the rule works (may hold inline `$…$`). */
  note: string;
  /** Whether the rule is injective on the whole of ℕ × ℕ, said in words. */
  verdictAll: string;
}

/** Lab 2 · the rule tester: try a code rule on a cabinet and look for two drawers sharing one code. */
export interface PairingTesterConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  rulesLabel: string;
  rules: PairingRule[];
  rowsLabel: string;
  columnsLabel: string;
  rows: PairingRange;
  columns: PairingRange;
  focusHint: string;
  /** Slots `{{code}}`, `{{list}}`: the drawers carrying the focused code. */
  focusLine: string;
  clashTitle: string;
  /** Slots `{{a}}`, `{{b}}`, `{{code}}`: two drawers with one code. */
  clashLine: string;
  /** Slot `{{count}}`: how many more clashes are not listed. */
  clashMore: string;
  noClash: string;
  /** Slots `{{max}}`, `{{count}}`, `{{list}}`: the numbers up to the largest code that no drawer takes. */
  gapLine: string;
  /** Slot `{{max}}`: every number up to the largest code is used. */
  gapNone: string;
  /** Slots `{{rows}}`, `{{cols}}`: no two drawers of this cabinet share a code. */
  verdictYes: string;
  /** Slots `{{rows}}`, `{{cols}}`, `{{count}}`: some drawers share a code. */
  verdictNo: string;
  allLabel: string;
}
