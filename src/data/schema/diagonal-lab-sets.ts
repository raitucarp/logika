/** Lab 2 of "himpunan-tak-terbilang": the diagonal trick for sets of beats (℘(ℤ⁺), ℘(ℕ)) and for functions ℤ⁺ → ℤ⁺. */

/**
 * How a row is made. Sets of beats: every beat, no beat, even beats, odd beats, the listed `members`,
 * every beat from `value` on, the square beats, the multiples of `value`. Functions (strike counts):
 * n, 2n, n², the constant `value`, n + `value`.
 */
export type DiagonalRowRule =
  | "all"
  | "none"
  | "even"
  | "odd"
  | "list"
  | "from"
  | "squares"
  | "multiples"
  | "identity"
  | "double"
  | "square"
  | "constant"
  | "shift";

/** One row of the list: a set Z_k or a function f_k. */
export interface DiagonalRow {
  /** Inline name, e.g. `$Z_1$`. */
  label: string;
  /** Inline description, e.g. `$\\{1, 2, 3, \\dots\\}$` or `$f_2(n) = 2n$`. */
  tex: string;
  rule: DiagonalRowRule;
  /** For `list`: the members. */
  members?: number[];
  /** For `from`, `multiples`, `constant`, `shift`. */
  value?: number;
}

/** ℘(ℤ⁺) as in the proof, ℘(ℕ) (counting from 0, first problem), functions ℤ⁺ → ℤ⁺ (second problem). */
export type DiagonalSetsModeId = "posInt" | "nat" | "fun";

export interface DiagonalSetsMode {
  id: DiagonalSetsModeId;
  /** Tab label (may hold inline `$…$`). */
  label: string;
  /** What this variant is about (may hold inline `$…$`). */
  intro: string;
  /** KaTeX of the new member built from the diagonal, e.g. `\\overline{Z} = \\{n \\in \\mathbb{Z}^+ : n \\notin Z_n\\}`. */
  ruleTex: string;
  /** Inline name of the new row, e.g. `$\\overline{Z}$`. */
  outLabel: string;
  /** The first number (1 for ℤ⁺, 0 for ℕ). Row k sits opposite column k. */
  start: number;
  /** How many columns (beats) the array shows. */
  columns: number;
  rows: DiagonalRow[];
  /** Sets: slots `{{n}}`, `{{row}}`, `{{set}}` (the row's description): n is in its row, so n stays out of the new set. */
  inStep?: string;
  /** Sets: slots `{{n}}`, `{{row}}`, `{{set}}`: n is not in its row, so n goes into the new set. */
  outStep?: string;
  /** Functions: slots `{{n}}`, `{{row}}`, `{{set}}`, `{{v}}`, `{{w}}`: f_n(n) = v, so the new function gives w = v + 1. */
  valueStep?: string;
  /** One entry of the list built so far, slots `{{n}}` and (functions) `{{w}}`, e.g. "{{n}}" or `$\\overline{f}({{n}}) = {{w}}$`. */
  listItem: string;
  /** Slot `{{list}}`: what the walk has built so far. */
  resultLine: string;
  /** Sets: slots `{{k}}`, `{{row}}`, `{{out}}`: k is in row k, so not in the new set; they differ at k. */
  differIn?: string;
  /** Sets: slots `{{k}}`, `{{row}}`, `{{out}}`: k is not in row k, so it is in the new set; they differ at k. */
  differOut?: string;
  /** Functions: slots `{{k}}`, `{{row}}`, `{{out}}`, `{{v}}`, `{{w}}`: the values at k differ by one. */
  differValue?: string;
}

export interface DiagonalSetsConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  modes: DiagonalSetsMode[];
  askLabel: string;
  askAllLabel: string;
  resetLabel: string;
  pickHint: string;
  /** Before the first question. */
  idleStep: string;
  /** Shown for a set that has nothing yet, e.g. `$\\varnothing$` so far. */
  emptyList: string;
}
