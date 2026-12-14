/** Wording for the property bench (Lab 2) of the "komposisi-fungsi" topic. */

import type { ChnChainPreset } from "./chains-lab";

/** One of the source's problems as a rule on the bench. */
export interface ChnTheoremCopy {
  statement: string;
  /** Shown when both hypotheses hold (the conclusion then follows). */
  active: string;
  /** Shown when a hypothesis fails (the rule says nothing). */
  idle: string;
  proof: string;
}

export interface ChnPropertyConfig {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: ChnChainPreset[];
  lampsLabel: string;
  /** Row heads (may hold `$…$`). */
  fRow: string;
  gRow: string;
  gfRow: string;
  injectiveName: string;
  surjectiveName: string;
  bijectiveName: string;
  holdsTag: string;
  breaksTag: string;
  witnessLabel: string;
  injectiveHolds: string;
  /** Slots `{{x}}`, `{{x2}}`, `{{y}}`, `{{z}}`: f already merged x and x2. */
  injectiveBreakAtF: string;
  /** Slots `{{x}}`, `{{x2}}`, `{{y}}`, `{{y2}}`, `{{z}}`: g merged f(x) and f(x2). */
  injectiveBreakAtG: string;
  surjectiveHolds: string;
  /** Slot `{{z}}`: g never reaches z. */
  surjectiveBreakAtG: string;
  /** Slots `{{z}}`, `{{ys}}`: g reaches z only from members of B that f never reaches. */
  surjectiveBreakAtF: string;
  rulesLabel: string;
  injectiveRule: ChnTheoremCopy;
  surjectiveRule: ChnTheoremCopy;
  bijectiveRule: ChnTheoremCopy;
  /** g ∘ f injective although g is not. */
  looseGNote: string;
  /** g ∘ f surjective although f is not. */
  looseFNote: string;
  /** Both f and g bijective: the composite can be undone (may hold `$…$`). */
  inverseNote: string;
}
