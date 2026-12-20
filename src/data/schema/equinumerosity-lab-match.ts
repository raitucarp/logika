/** Lab 1 of "sama-banyak": the matching bench, where links between two rows decide "sama banyak" without counting. */

/** One member of a finite row: a diner or a plate. */
export interface EquinumerosityItem {
  id: string;
  /** Short name drawn on the row (keep it under ten letters). */
  name: string;
}

/** One link of the bench: diner `from` is given plate `to`. */
export interface EquinumerosityLink {
  from: string;
  to: string;
}

/** A finite pair of rows to link by hand. */
export interface EquinumerosityFinitePreset {
  id: string;
  label: string;
  /** What to try with these rows (may hold inline `$…$`). */
  note: string;
  left: EquinumerosityItem[];
  right: EquinumerosityItem[];
  /** Links already laid when the preset opens. */
  links: EquinumerosityLink[];
}

/** The endless rows the bench knows: ℕ = 0, 1, 2, …; ℤ⁺ = 1, 2, …; the evens 0, 2, 4, …; ℤ = …, −1, 0, 1, …. */
export type EquinumerositySetKind = "nat" | "posInt" | "evens" | "int";

/**
 * A rule n ↦ f(n): "linear" a·n + b, "pairDown" a·⌊n/2⌋, "alternate" n/2 for even n and −(n − 1)/2 for odd n,
 * "square" n².
 */
export type EquinumerosityRuleKind = "linear" | "pairDown" | "alternate" | "square";

export interface EquinumerosityRule {
  id: string;
  /** Inline label, e.g. `$n \\mapsto 2n$`. */
  label: string;
  kind: EquinumerosityRuleKind;
  multiplier?: number;
  offset?: number;
  /** Why the rule is injective, shown when no two members share an image (may hold inline `$…$`). */
  injectiveWhy?: string;
  /** Why the rule is surjective, shown when every member of the right row is reached. */
  surjectiveWhy?: string;
}

/** An endless pair of rows, linked by one of a few rules. */
export interface EquinumerosityInfinitePreset {
  id: string;
  label: string;
  note: string;
  from: EquinumerositySetKind;
  to: EquinumerositySetKind;
  /** Plain captions of the two rows drawn on the mat, e.g. "ℕ · tamu". */
  fromCaption: string;
  toCaption: string;
  rules: EquinumerosityRule[];
}

/** Wording of one of the four checks, with its witness lines (slots `{{a}}`, `{{a2}}`, `{{b}}`). */
export interface EquinumerosityCheckWords {
  label: string;
  ok: string;
  fail: string;
}

export interface EquinumerosityMatchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  finiteModeLabel: string;
  infiniteModeLabel: string;
  presetsLabel: string;
  rulesLabel: string;
  finite: EquinumerosityFinitePreset[];
  infinite: EquinumerosityInfinitePreset[];
  /** Captions of the two rows, e.g. "Tamu" and "Piring". */
  leftCaption: string;
  rightCaption: string;
  /** How to link by hand. */
  pickHint: string;
  /** Slot `{{a}}`: a diner is chosen; now click a plate. */
  chosenLine: string;
  /** Inaq Sinah's way: lay one plate by each diner, in order, never counting. */
  layLabel: string;
  clearLabel: string;
  /** Function: every diner holds exactly one plate. `fail` = no plate yet, `failDouble` = two plates at once. */
  functionCheck: EquinumerosityCheckWords & { failDouble: string; failOutside: string };
  injectiveCheck: EquinumerosityCheckWords;
  surjectiveCheck: EquinumerosityCheckWords;
  /** Shown for injective / surjective while the links are not yet a function. */
  skippedLine: string;
  bijectiveYes: string;
  bijectiveNo: string;
  /** One failed matching does not prove the rows differ in size. */
  oneFailsNote: string;
  /** Mark of the endless rest of a row. */
  moreMark: string;
}
