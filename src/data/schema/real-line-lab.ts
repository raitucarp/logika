/** Wording + data for the bespoke labs of the "garis-real" topic (quest "Diagonal Tongkonan Toraja"). */

import type { RealLineGapConfiguration } from "./real-line-lab-gap";
import type { RealLineBenchConfiguration } from "./real-line-lab-bench";

export type { RealLineGapConfiguration } from "./real-line-lab-gap";
export type {
  RealLineBenchConfiguration,
  RealLineBenchPicks,
  RealLineBenchTags,
  RealLineRuler,
} from "./real-line-lab-bench";

/** A floor of side m with two panels of side n (Tennenbaum's squares), offered on a chip. */
export interface RealLineFloor {
  floorSide: number;
  panelSide: number;
  /** Chip label (inline `$…$` allowed), e.g. `7 dan 5`. */
  label: string;
}

/** A fraction p/q (q ≥ 1) offered on a chip. */
export interface RealLineFraction {
  numerator: number;
  denominator: number;
}

/** Inclusive range of a slider. */
export interface RealLineRange {
  min: number;
  max: number;
}

/** Colour key of the square picture (shared by the 2D lab and the 3D bench). */
export interface RealLineLegend {
  floor: string;
  firstPanel: string;
  secondPanel: string;
  overlap: string;
  uncovered: string;
}

/** Short plain-text tags on the square picture (no `$…$`); slots as in the lab's lines. */
export interface RealLineSquareTags {
  floor: string;
  panel: string;
  overlap: string;
  corner: string;
}

/**
 * Lab 1 · Tennenbaum's squares: pick m and n, lay the two n-panels in opposite corners of the m-floor, compare the
 * overlap with the two uncovered corners, and step the descent (m, n) ↦ (2n − m, m − n).
 * Slots: `{{m}}`, `{{n}}`, `{{p}}`, `{{q}}`, `{{mm}}` = m², `{{nn2}}` = 2n², `{{pp}}` = p², `{{qq2}}` = 2q²,
 * `{{gap}}` = m² − 2n², `{{flip}}` = 2n² − m², `{{size}}` = |m² − 2n²|, `{{r}}`, `{{rr2}}` = 2r² (r = ⌊m/2⌋).
 */
export interface RealLineSquaresConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  floorSideLabel: string;
  panelSideLabel: string;
  floorSideRange: RealLineRange;
  presetsLabel: string;
  presets: RealLineFloor[];
  stepLabel: string;
  resetLabel: string;
  legend: RealLineLegend;
  tags: RealLineSquareTags;
  /** Area lines. */
  floorLine: string;
  panelsLine: string;
  overlapLine: string;
  uncoveredLine: string;
  /** p² − 2q² = 2n² − m², read off the picture. */
  identityLine: string;
  /** n ≥ m: the panels do not fit. */
  tooBigLine: string;
  /** 2n ≤ m: the panels do not even overlap. */
  apartLine: string;
  /** |m² − 2n²| = 1. */
  nearMissLine: string;
  /** |m² − 2n²| > 1. */
  offLine: string;
  /** Why an exact m² = 2n² would descend forever. */
  exactNote: string;
  trailTitle: string;
  /** One row of the descent trail. */
  trailRow: string;
  /** The descent stopped at (m, n) because the next panels would not overlap (or q = 0). */
  trailEnd: string;
  parityTitle: string;
  parityOdd: string;
  parityEven: string;
  /** Unit-grid caption under the picture. */
  gridNote: string;
}

export interface RealLineLabConfiguration {
  squares: RealLineSquaresConfiguration;
  gap: RealLineGapConfiguration;
  bench: RealLineBenchConfiguration;
}
