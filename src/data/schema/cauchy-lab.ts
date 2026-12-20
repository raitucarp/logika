/** Wording + data for the bespoke labs of the "barisan-cauchy" topic (quest "Setem Sasando Rote"). */

import type { CauchySameConfiguration } from "./cauchy-lab-same";
import type { CauchySasandoConfiguration } from "./cauchy-lab-sasando";

export type { CauchySameConfiguration, CauchySamePair } from "./cauchy-lab-same";
export type {
  CauchySasandoConfiguration,
  CauchySasandoPicks,
  CauchySasandoSet,
  CauchySasandoTags,
  CauchySetKind,
} from "./cauchy-lab-sasando";

/** A rational p/q (q ≥ 1), e.g. a choice of ε or a start value. */
export interface CauchyFraction {
  numerator: number;
  denominator: number;
}

/**
 * The sequences the labs know, each a function ℕ → ℚ:
 * `constant` c_q(n) = q (needs `value`) · `decimals` ⌊10ⁿ√2⌋/10ⁿ = 1, 1.4, 1.41, 1.414, … · `decimalsAbove` the same
 * plus 1/10ⁿ = 2, 1.5, 1.42, 1.415, … · `decimalsShifted` the same as `decimals` except at 0, where it is `value` ·
 * `newton` 2, 3/2, 17/12, 577/408, … · `inverseSquare` 1/(n+1)² ·
 * `signedHarmonic` (−1)ⁿ/(n+1) · `alternating` 0, 1, 0, 1, … · `harmonic` 1 + 1/2 + … + 1/(n+1).
 */
export type CauchySequenceKind =
  | "constant"
  | "decimals"
  | "decimalsAbove"
  | "decimalsShifted"
  | "newton"
  | "inverseSquare"
  | "signedHarmonic"
  | "alternating"
  | "harmonic";

export interface CauchySequenceData {
  kind: CauchySequenceKind;
  /** The constant of `constant`, the changed first term of `decimalsShifted`. */
  value?: CauchyFraction;
}

/** A sequence offered on a chip of the ε-window bench. */
export interface CauchySequencePreset {
  id: string;
  /** Chip label (inline `$…$` allowed). */
  label: string;
  sequence: CauchySequenceData;
  /** Last index drawn for this sequence (default: the lab's `window`). */
  window?: number;
  /** What the sequence is, in Bapa Lodo's workshop. */
  note: string;
  /** Why the band holds for every pair beyond ℓ, not only those in view (Cauchy sequences); slots `{{ell}}`, `{{bound}}`, `{{eps}}`. */
  why?: string;
  /** Why no ℓ can ever work for small ε (sequences that are not Cauchy). */
  never?: string;
  /** The final word on this sequence. */
  verdict: string;
}

/**
 * Lab 1 · the ε-window bench: pick a sequence and a rational ε; move ℓ, or let Bapa Lodo find one. Beyond ℓ every
 * two terms must lie closer than ε. Slots: `{{eps}}`, `{{ell}}`, `{{m}}`, `{{n}}`, `{{fm}}`, `{{fn}}`, `{{diff}}`,
 * `{{spread}}`, `{{bound}}`, `{{need}}`, `{{last}}` (the last index in view).
 */
export interface CauchyWindowConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  sequenceLabel: string;
  presets: CauchySequencePreset[];
  epsilonLabel: string;
  epsilons: CauchyFraction[];
  /** Index of the ε chosen at first. */
  epsilonStart?: number;
  thresholdLabel: string;
  /** Terms f(0), …, f(window) are drawn (a preset may say otherwise). */
  window: number;
  findLabel: string;
  zoomLabel: string;
  /** Short plain tags on the chart (no `$…$`). */
  axisTag: string;
  thresholdTag: string;
  legendTerm: string;
  legendBand: string;
  legendPair: string;
  termsTitle: string;
  /** One cell of the term table; slots `{{n}}`, `{{v}}`. */
  termCell: string;
  /** The tail in view fits in the band and the guarantee holds. */
  insideLine: string;
  /** Two terms beyond ℓ in view are ε or more apart. */
  brokenLine: string;
  /** Two terms beyond ℓ, past the view, are ε or more apart. */
  beyondLine: string;
  /** The tail in view fits, but nothing yet promises the terms past the view. */
  undecidedLine: string;
  /** The smallest ℓ Bapa Lodo can vouch for. */
  needLine: string;
  /** The ℓ Bapa Lodo can vouch for lies past the end of the view (slot `{{need}}`). */
  farLine: string;
  /** The term under the pointer; slots `{{n}}`, `{{v}}`. */
  readLine: string;
  /** Under the chart: the definition being tested. */
  ruleTex: string;
}

export interface CauchyLabConfiguration {
  /** Decimal mark of the numbers shown, e.g. `,`. */
  decimalMark: string;
  window: CauchyWindowConfiguration;
  same: CauchySameConfiguration;
  sasando: CauchySasandoConfiguration;
}
