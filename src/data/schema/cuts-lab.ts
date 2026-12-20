/** Wording + data for the bespoke labs of the "potongan-dedekind" topic (quest "Tiang Muka Air Limboto"). */

import type { CutCheckConfiguration } from "./cuts-lab-check";
import type { CutBenchConfiguration } from "./cuts-lab-bench";
import type { CutGaugeConfiguration } from "./cuts-lab-gauge";

export type { CutCheckConfiguration, CutClauseWords, CutRule, CutRuleKind } from "./cuts-lab-check";
export type {
  CutBenchConfiguration,
  CutBenchTab,
  CutEmbedWords,
  CutEndlessWords,
  CutOperationWords,
  CutTabWords,
  CutUnionWords,
} from "./cuts-lab-bench";
export type { CutGaugeConfiguration, CutZoom } from "./cuts-lab-gauge";

/** A fraction p/q (q ≥ 1). */
export interface CutFraction {
  numerator: number;
  denominator: number;
}

/** A surd (p/q)√n, n ≥ 2 and not a square. */
export interface CutSurd {
  numerator: number;
  denominator: number;
  radicand: number;
}

/** A water level a + b√n: the fraction part `rat` plus the surd part `surd` (either may be left out, meaning 0). */
export interface CutValue {
  rational?: CutFraction;
  surd?: CutSurd;
}

/** A level offered on a chip. */
export interface CutLevel {
  id: string;
  /** Chip label (inline `$…$` allowed), e.g. `$\\sqrt{2}$`. */
  label: string;
  value: CutValue;
}

/** Colour key of the number-line pictures. */
export interface CutLegend {
  member: string;
  outside: string;
  /** An end that belongs to the set (filled dot) or does not (hollow dot). */
  endIn: string;
  endOut: string;
}

export interface CutsLabConfiguration {
  check: CutCheckConfiguration;
  bench: CutBenchConfiguration;
  gauge: CutGaugeConfiguration;
}
