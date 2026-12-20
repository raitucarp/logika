/** Wording for the property bench (Lab 2) of the "komposisi-fungsi" topic. */

import type { ChainChainPreset } from "./chains-lab";

/** One of the source's problems as a rule on the bench. */
export interface ChainTheoremCopy {
  statement: string;
  /** Shown when both hypotheses hold (the conclusion then follows). */
  active: string;
  /** Shown when a hypothesis fails (the rule says nothing). */
  idle: string;
  proof: string;
}

export interface ChainPropertyConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: ChainChainPreset[];
  lampsLabel: string;
  /** Row heads (may hold `$…$`). */
  firstFunctionRow: string;
  secondFunctionRow: string;
  compositeRow: string;
  injectiveName: string;
  surjectiveName: string;
  bijectiveName: string;
  holdsTag: string;
  breaksTag: string;
  witnessLabel: string;
  injectiveHolds: string;
  /** Slots `{{x}}`, `{{x2}}`, `{{y}}`, `{{z}}`: f already merged x and x2. */
  injectiveBreakAtFirst: string;
  /** Slots `{{x}}`, `{{x2}}`, `{{y}}`, `{{y2}}`, `{{z}}`: g merged f(x) and f(x2). */
  injectiveBreakAtSecond: string;
  surjectiveHolds: string;
  /** Slot `{{z}}`: g never reaches z. */
  surjectiveBreakAtSecond: string;
  /** Slots `{{z}}`, `{{ys}}`: g reaches z only from members of B that f never reaches. */
  surjectiveBreakAtFirst: string;
  rulesLabel: string;
  injectiveRule: ChainTheoremCopy;
  surjectiveRule: ChainTheoremCopy;
  bijectiveRule: ChainTheoremCopy;
  /** g ∘ f injective although g is not. */
  looseSecondNote: string;
  /** g ∘ f surjective although f is not. */
  looseFirstNote: string;
  /** Both f and g bijective: the composite can be undone (may hold `$…$`). */
  inverseNote: string;
}
