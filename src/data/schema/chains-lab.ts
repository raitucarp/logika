/** Wording + data for the bespoke labs of the "komposisi-fungsi" topic (quest "Jalur Olah Sagu Sentani"). */

import type { ChnLineConfig } from "./chains-lab-line";
import type { ChnPropertyConfig } from "./chains-lab-property";

export type { ChnLineConfig, ChnLineProp, ChnLineState, ChnLineStation } from "./chains-lab-line";
export type { ChnPropertyConfig, ChnTheoremCopy } from "./chains-lab-property";

/** A member of A, B or C: a short symbol for the math and an everyday name beside it. */
export interface ChnMember {
  id: string;
  name: string;
}

/** One arrow of a function: `from` in its daerah asal, `to` in its daerah kawan. */
export interface ChnArrow {
  from: string;
  to: string;
}

/** KaTeX letters of the running example. */
export interface ChnNames {
  f: string;
  g: string;
  a: string;
  b: string;
  c: string;
  /** Graphs of f and g, e.g. `R_f`, `R_g`. */
  graphF: string;
  graphG: string;
}

/** Two functions in a row, f: A → B then g: B → C; the sets list member ids of `members`. */
export interface ChnChainPreset {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  a: string[];
  b: string[];
  c: string[];
  /** Exactly one arrow per member of A. */
  f: ChnArrow[];
  /** Exactly one arrow per member of B. */
  g: ChnArrow[];
}

/** How the learner redraws an arrow of f or g (shared by Labs 1 and 2). */
export interface ChnDrawCopy {
  editLabel: string;
  /** Segment labels (may hold `$…$`). */
  editF: string;
  editG: string;
  pickHintF: string;
  pickHintG: string;
  /** Slot `{{name}}`: the member chosen, waiting for its new target. */
  selectedTemplate: string;
}

/** The source's example: f(x) = mx + k maps of numbers, entered as coefficients. */
export interface ChnAffine {
  mul: number;
  add: number;
}

export interface ChnNumbersCopy {
  label: string;
  /** KaTeX of f, g and of both orders, e.g. `(g \circ f)(x) = 2(x + 1)`. */
  fTex: string;
  gTex: string;
  gfTex: string;
  fgTex: string;
  f: ChnAffine;
  g: ChnAffine;
  inputLabel: string;
  min: number;
  max: number;
  start: number;
  /** Slots `{{x}}`, `{{gf}}`, `{{fg}}`: what the two orders give for this x (may hold `$…$`). */
  compareTemplate: string;
  note: string;
}

export interface ChnChainConfig {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: ChnChainPreset[];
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
  numbers: ChnNumbersCopy;
}

export interface ChainsLabConfig {
  members: ChnMember[];
  names: ChnNames;
  draw: ChnDrawCopy;
  chain: ChnChainConfig;
  property: ChnPropertyConfig;
  line: ChnLineConfig;
}
