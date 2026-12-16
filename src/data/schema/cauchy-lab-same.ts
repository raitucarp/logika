import type { CauFrac, CauSeqData } from "./cauchy-lab";

/** Two tunings compared on the same-note checker. */
export interface CauSamePair {
  id: string;
  /** Chip label (inline `$…$` allowed). */
  label: string;
  f: CauSeqData;
  g: CauSeqData;
  /** Last index drawn for this pair (default: the lab's `window`). */
  window?: number;
  /** Plain names on the chart legend, e.g. `f` and `g`. */
  fName: string;
  gName: string;
  note: string;
  /** Why |f(n) − g(n)| stays below the bound for every n beyond ℓ (pairs that are ≎); slots `{{ell}}`, `{{bound}}`, `{{eps}}`. */
  why?: string;
  /** Why the difference does not tend to 0 (pairs that are not ≎). */
  never?: string;
  /** The final word on this pair. */
  verdict: string;
}

/**
 * Lab 2 · the same-note checker: two sequences f and g, their difference f − g drawn underneath; choose ε and ℓ
 * and test whether |(f − g)(n)| < ε for every n > ℓ. f ≎ g iff that works for every positive ε.
 * Slots: `{{eps}}`, `{{ell}}`, `{{n}}`, `{{fn}}`, `{{gn}}`, `{{h}}`, `{{bound}}`, `{{need}}`, `{{last}}`.
 */
export interface CauSameConfig {
  eyebrow: string;
  title: string;
  hint: string;
  pairsLabel: string;
  pairs: CauSamePair[];
  epsLabel: string;
  epsilons: CauFrac[];
  /** Index of the ε chosen at first. */
  epsStart?: number;
  ellLabel: string;
  window: number;
  findLabel: string;
  zoomLabel: string;
  /** Short plain tags on the charts (no `$…$`). */
  topTag: string;
  diffTag: string;
  axisTag: string;
  ellTag: string;
  legendDiff: string;
  legendBand: string;
  insideLine: string;
  brokenLine: string;
  undecidedLine: string;
  needLine: string;
  /** The ℓ Bapa Lodo can vouch for lies past the end of the view (slot `{{need}}`). */
  farLine: string;
  /** f(n), g(n) and their difference at the n under the pointer; slots `{{n}}`, `{{fn}}`, `{{gn}}`, `{{h}}`. */
  readLine: string;
  ruleTex: string;
}
