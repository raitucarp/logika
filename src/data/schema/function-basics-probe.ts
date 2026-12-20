/** Wording + data for the formula probe of the "dasar-fungsi" labs: two formulas, one function; definition by cases. */

/** A formula of the shape x + t₁ + t₂ + …, e.g. `[1]` for x + 1 and `[2, -1]` for x + 2 − 1. */
export interface FunctionBasicsFormula {
  id: string;
  /** KaTeX name, e.g. `f`. */
  letter: string;
  /** KaTeX of the whole rule, e.g. `f(x) = x + 1`. */
  ruleTex: string;
  terms: number[];
}

/** One test an input must pass to fall into a case (all tests of a case must hold). */
export type FunctionBasicsCondition =
  | { kind: "even" }
  | { kind: "odd" }
  | { kind: "atLeast"; threshold: number }
  | { kind: "below"; threshold: number };

/** What a case does with its input: x/2, (x + 1)/2, or x + n. */
export type FunctionBasicsRule = { kind: "half" } | { kind: "halfUp" } | { kind: "plus"; addend: number };

export interface FunctionBasicsCase {
  when: FunctionBasicsCondition[];
  rule: FunctionBasicsRule;
  /** KaTeX of the value part, e.g. `\\frac{x}{2}`. */
  valueTex: string;
  /** Plain words of the condition (may hold inline `$…$`), e.g. "jika $x$ genap". */
  whenLabel: string;
}

export interface FunctionBasicsCaseDefinition {
  id: string;
  label: string;
  note: string;
  /** KaTeX name, e.g. `h`. */
  letter: string;
  cases: FunctionBasicsCase[];
}

export interface FunctionBasicsCasesConfiguration {
  title: string;
  hint: string;
  definitionsLabel: string;
  definitions: FunctionBasicsCaseDefinition[];
  /** `{{x}}`: an input that falls into no case. */
  noCase: string;
  /** `{{x}}`, `{{n}}`: an input that falls into several cases. */
  manyCases: string;
  /** `{{x}}`: an input that falls into exactly one case. */
  oneCase: string;
  /** `{{max}}`: the largest input checked. */
  sweepLabel: string;
  sweepGood: string;
  /** `{{list}}`: inputs with no case or several cases. */
  sweepBad: string;
}

export interface FunctionBasicsProbeConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  inputLabel: string;
  /** Inputs run from 0 to this number on the slider and in the table. */
  maxInput: number;
  formulas: FunctionBasicsFormula[];
  agreeTag: string;
  disagreeTag: string;
  tableLabel: string;
  /** `{{count}}`: how many inputs agreed in the table. */
  agreeNote: string;
  /** KaTeX of the principle of extensionality for functions. */
  extensionalityTex: string;
  extensionalityNote: string;
  rangeLabel: string;
  /** `{{f}}`: the first formula's letter; explains the never-reached 0. */
  rangeNote: string;
  cases: FunctionBasicsCasesConfiguration;
}
