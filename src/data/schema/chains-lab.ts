/** Wording + data for the bespoke labs of the "komposisi-fungsi" topic (quest "Jalur Olah Sagu Sentani"). */

import type { ChainLineConfiguration } from "./chains-lab-line";
import type { ChainPropertyConfiguration } from "./chains-lab-property";

export type { ChainLineConfiguration, ChainLineProp, ChainLineState, ChainLineStation } from "./chains-lab-line";
export type { ChainPropertyConfiguration, ChainTheoremCopy } from "./chains-lab-property";

/** A member of A, B or C: a short symbol for the math and an everyday name beside it. */
export interface ChainMember {
  id: string;
  name: string;
}

/** One arrow of a function: `from` in its daerah asal, `to` in its daerah kawan. */
export interface ChainArrow {
  from: string;
  to: string;
}

/** KaTeX letters of the running example. */
export interface ChainNames {
  firstFunction: string;
  secondFunction: string;
  firstSet: string;
  secondSet: string;
  thirdSet: string;
  /** Graphs of f and g, e.g. `R_f`, `R_g`. */
  firstGraph: string;
  secondGraph: string;
}

/** Two functions in a row, f: A → B then g: B → C; the sets list member ids of `members`. */
export interface ChainChainPreset {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  firstSet: string[];
  secondSet: string[];
  thirdSet: string[];
  /** Exactly one arrow per member of A. */
  firstFunction: ChainArrow[];
  /** Exactly one arrow per member of B. */
  secondFunction: ChainArrow[];
}

/** How the learner redraws an arrow of f or g (shared by Labs 1 and 2). */
export interface ChainDrawCopy {
  editLabel: string;
  /** Segment labels (may hold `$…$`). */
  editFirst: string;
  editSecond: string;
  pickHintFirst: string;
  pickHintSecond: string;
  /** Slot `{{name}}`: the member chosen, waiting for its new target. */
  selectedTemplate: string;
}

/** The source's example: f(x) = mx + k maps of numbers, entered as coefficients. */
export interface ChainAffine {
  multiplier: number;
  add: number;
}

export interface ChainNumbersCopy {
  label: string;
  /** KaTeX of f, g and of both orders, e.g. `(g \circ f)(x) = 2(x + 1)`. */
  firstFunctionTex: string;
  secondFunctionTex: string;
  compositeTex: string;
  reversedCompositeTex: string;
  firstFunction: ChainAffine;
  secondFunction: ChainAffine;
  inputLabel: string;
  min: number;
  max: number;
  start: number;
  /** Slots `{{x}}`, `{{gf}}`, `{{fg}}`: what the two orders give for this x (may hold `$…$`). */
  compareTemplate: string;
  note: string;
}

export interface ChainChainConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: ChainChainPreset[];
  traceLabel: string;
  /** KaTeX with slots `{{x}}`, `{{y}}`, `{{z}}`: the path of x through f then g. */
  traceTex: string;
  composedLabel: string;
  composedNote: string;
  productLabel: string;
  /** Explains why R_f | R_g is the graph of g ∘ f (may hold `$…$`). */
  productNote: string;
  swapLabel: string;
  unswapLabel: string;
  /** Slots `{{y}}`, `{{z}}`: g sends y to z, which f cannot take. */
  swapUndefined: string;
  /** f ∘ g is defined but lives on another daerah asal. */
  swapOtherDomain: string;
  /** Slots `{{x}}`, `{{gf}}`, `{{fg}}`: a member where both orders are defined and differ. */
  swapDiffers: string;
  swapSame: string;
  numbers: ChainNumbersCopy;
}

export interface ChainsLabConfiguration {
  members: ChainMember[];
  names: ChainNames;
  draw: ChainDrawCopy;
  chain: ChainChainConfiguration;
  property: ChainPropertyConfiguration;
  line: ChainLineConfiguration;
}
