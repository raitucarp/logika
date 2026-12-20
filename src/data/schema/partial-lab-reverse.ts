/** Wording for the 1/x strip and the reversed code book (the problem) of the "fungsi-parsial" topic. */

import type { PartialFunctionBookPreset } from "./partial-lab";

/** The partial function f(x) = 1/x on a strip of the real line. */
export interface PartialFunctionStripConfiguration {
  title: string;
  hint: string;
  /** Range and step of the slider for x. */
  min: number;
  max: number;
  step: number;
  start: number;
  sliderLabel: string;
  /** Caption of the upper line (the arguments x) and of the lower line (the values 1/x). */
  argumentLine: string;
  valueLine: string;
  /** KaTeX when defined; slots `{{x}}` and `{{y}}`. */
  definedTex: string;
  /** KaTeX at x = 0. */
  undefinedTex: string;
  /** Everyday note when defined (slots `{{x}}`, `{{y}}`) and at x = 0 (may hold `$…$`). */
  definedNote: string;
  undefinedNote: string;
  /** KaTeX of the domain, e.g. `\\operatorname{dom} f = \\mathbb{R} \\setminus \\{0\\}`. */
  domainTex: string;
}

export interface PartialFunctionReverseConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  /** Each preset is a partial function (at most one reply per signal). */
  presets: PartialFunctionBookPreset[];
  /** Tells the learner a click on a signal cycles its reply (through "dark"). */
  cycleHint: string;
  /** Text on the cycle button while the signal is dark. */
  darkLabel: string;
  forwardLabel: string;
  reverseLabel: string;
  /** The rule that builds g from f (may hold `$…$`). */
  reverseRule: string;
  /** Slots `{{y}}`, `{{x}}`: exactly one signal x gets reply y, so g(y) = x. */
  reverseUnique: string;
  /** Slot `{{y}}`: no signal gets reply y. */
  reverseNone: string;
  /** Slots `{{y}}`, `{{xs}}`: several signals get reply y, so g(y) is undefined. */
  reverseMany: string;
  injectiveYes: string;
  /** Slots `{{y}}`, `{{xs}}`: the witness of non-injectivity. */
  injectiveNo: string;
  claimsLabel: string;
  /** Claim 1 `g(f(x)) = x` for all x in dom f, claim 2 `f(g(y)) = y` for all y in ran f (may hold `$…$`). */
  claim1Label: string;
  claim2Label: string;
  claim1Ok: string;
  claim2Ok: string;
  /** Slots `{{x}}`, `{{y}}`: f(x) = y but g(y) is undefined. */
  claim1Break: string;
  /** Slots `{{y}}`, `{{xs}}`: y is in ran f but g(y) is undefined. */
  claim2Break: string;
  /** Shown when dom f is empty: both claims hold vacuously. */
  vacuousNote: string;
  verdictInjective: string;
  verdictNotInjective: string;
  strip: PartialFunctionStripConfiguration;
}
