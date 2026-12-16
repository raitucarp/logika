/** Wording + data for the bespoke labs of the "potongan-dedekind" topic (quest "Tiang Muka Air Limboto"). */

import type { CutCheckConfig } from "./cuts-lab-check";
import type { CutBenchConfig } from "./cuts-lab-bench";
import type { CutGaugeConfig } from "./cuts-lab-gauge";

export type { CutCheckConfig, CutClauseWords, CutRule, CutRuleKind } from "./cuts-lab-check";
export type { CutBenchConfig, CutBenchTab, CutEmbedWords, CutEndlessWords, CutOpWords, CutTabWords, CutUnionWords } from "./cuts-lab-bench";
export type { CutGaugeConfig, CutZoom } from "./cuts-lab-gauge";

/** A fraction p/q (q ≥ 1). */
export interface CutFrac {
  p: number;
  q: number;
}

/** A surd (p/q)√n, n ≥ 2 and not a square. */
export interface CutSurd {
  p: number;
  q: number;
  n: number;
}

/** A water level a + b√n: the fraction part `rat` plus the surd part `surd` (either may be left out, meaning 0). */
export interface CutValue {
  rat?: CutFrac;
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

export interface CutsLabConfig {
  check: CutCheckConfig;
  bench: CutBenchConfig;
  gauge: CutGaugeConfig;
}
