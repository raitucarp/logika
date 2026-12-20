/** Wording + data for the bespoke labs of the "renungan-aritmetisasi" topic (quest "Kedai Tepian Musi"). */

import type { ArithmetizationTwinConfiguration } from "./arithmetic-reflections-lab-twin";
import type { ArithmetizationRiverConfiguration } from "./arithmetic-reflections-lab-river";

export type {
  ArithmetizationClaim,
  ArithmetizationOddConfiguration,
  ArithmetizationOperationWords,
  ArithmetizationRival,
  ArithmetizationRivalWords,
  ArithmetizationTwinConfiguration,
  ArithmetizationTwinOperation,
} from "./arithmetic-reflections-lab-twin";
export type { ArithmetizationRiverConfiguration } from "./arithmetic-reflections-lab-river";

/** The definitions of an ordered pair the labs compare: {{a}, {a, b}}, ‖a, b‖ = {{b}, {a, b}}, {{{a}, ∅}, {{b}}}. */
export type ArithmetizationPairDefinition = "kuratowski" | "swapped" | "wiener";

/** A fraction p/q of integers (q > 0, in lowest terms). */
export interface ArithmetizationFraction {
  numerator: number;
  denominator: number;
}

/** The notation the labs build their formulas with, as KaTeX (display formulas, not inline text). */
export interface ArithmetizationTex {
  /** An integer by name, slot `{{n}}`, e.g. `{{n}}_{\\mathbb{Z}}`. */
  integerName: string;
  /** A whole rational by name, slot `{{n}}`, e.g. `{{n}}_{\\mathbb{Q}}`. */
  rationalName: string;
  /** An integer as a class, slots `{{a}}`, `{{b}}`, e.g. `[{{a}}, {{b}}]_{\\sim}`. */
  integerClass: string;
  /** Tukang Ilir's integer as a class of mirrored pairs, slots `{{a}}`, `{{b}}`. */
  mirrorClass: string;
  /** A rational as a class, slots `{{a}}`, `{{b}}` (integers by name), e.g. `[{{a}}, {{b}}]_{\\backsim}`. */
  rationalClass: string;
  /** A real number n_ℝ as a cut, slot `{{n}}` (the rational n_ℚ by name). */
  realOf: string;
  /** Name of the real n_ℝ, slot `{{n}}`. */
  realNameOf: string;
}

/** A number the unwrapping lab can start from. */
export type ArithmetizationStart =
  | { id: string; label: string; kind: "natural" | "integer"; value: number }
  | { id: string; label: string; kind: "rational"; numerator: number; denominator: number }
  | {
      id: string;
      label: string;
      kind: "real";
      /** The real by name and its rule as a cut (KaTeX), e.g. `\\sqrt{2}` and `\\{ p \\in \\mathbb{Q} \\mid \\dots \\}`. */
      nameTex: string;
      ruleTex: string;
      /** A few members shown at its top layer; each must satisfy the rule, and 0 must be among them. */
      samples: ArithmetizationFraction[];
    };

/** What kind of object a layer is, keyed by the kind of node. */
export interface ArithmetizationKindWords {
  real: string;
  rational: string;
  integer: string;
  natural: string;
  pair: string;
  set: string;
  empty: string;
}

/** One definition of the ordered pair: its button, its rule (KaTeX) and a short note. */
export interface ArithmetizationPairWords {
  id: ArithmetizationPairDefinition;
  label: string;
  ruleTex: string;
  note: string;
}

/** Lab 1 · unwrapping a number layer by layer down to the natural numbers. */
export interface ArithmetizationUnwrapConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  startsLabel: string;
  starts: ArithmetizationStart[];
  pairLabel: string;
  pairs: ArithmetizationPairWords[];
  kinds: ArithmetizationKindWords;
  /** Slots `{{k}}`: layer number; `{{d}}`: how many braces still stand between this layer and the naturals. */
  layerHead: string;
  /** Caption of the sample chips: click one to open it. */
  membersLabel: string;
  /** Shown after the chips of an infinite set. */
  moreNote: string;
  /** A natural number is reached: the end of the walk. */
  bottomNote: string;
  /** The empty set is reached: nothing inside it. */
  emptyNote: string;
  deepLabel: string;
  resetLabel: string;
  /** Slots `{{name}}`, `{{d}}`, `{{pair}}`: the whole depth under the chosen pair definition. */
  depthLine: string;
  /** Under the ordinary pairs: an invitation to switch. */
  baseLine: string;
  /** Slots `{{name}}`, `{{pair}}`: the same number is another set than under the ordinary pairs. */
  differLine: string;
  /** Slots `{{name}}`, `{{pair}}`, `{{alias}}`: … and that set is the ordinary pairs' `{{alias}}`. */
  aliasLine: string;
  /** Slots `{{name}}`, `{{pair}}`: the very same set (a natural number, or a class that is its own mirror). */
  sameLine: string;
  /** The reminder that nobody proves theorems by walking these layers. */
  forgetNote: string;
}

export interface ArithmeticReflectionsLabConfiguration {
  tex: ArithmetizationTex;
  unwrap: ArithmetizationUnwrapConfiguration;
  twin: ArithmetizationTwinConfiguration;
  river: ArithmetizationRiverConfiguration;
}
