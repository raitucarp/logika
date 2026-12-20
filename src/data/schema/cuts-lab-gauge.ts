/** Lab 3 of "potongan-dedekind": the water gauge of Lake Limboto in 3D. */

import type { CutLevel } from "./cuts-lab";

/** One zoom of the post: notches every 1/d, `notches` of them in view, a label on every `labelEvery`-th. */
export interface CutZoom {
  denominator: number;
  notches: number;
  labelEvery: number;
  /** Write labels in lowest terms (1/2) rather than with the denominator d kept (5/10). */
  reduce: boolean;
  /** Chip label, e.g. "×10". */
  label: string;
}

/**
 * Lab 3 · the gauge. Slots: `{{q}}` (a notch), `{{level}}`, `{{between}}` (a fraction between the highest
 * submerged notch in view and the water line), `{{qq}}` = q², `{{n}}`, `{{rel}}` (< or >). Fractions and levels
 * arrive as plain text.
 */
export interface CutGaugeConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  levelsLabel: string;
  levels: CutLevel[];
  /** Notches shown at the widest zoom, from `lo` to `hi` (whole numbers). */
  base: { low: number; high: number };
  zoomLabel: string;
  zooms: CutZoom[];
  riseLabel: string;
  fallLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
  /** Plain tags drawn in 3D beside the highest submerged and the lowest dry notch. */
  tagSubmerged: string;
  tagDry: string;
  levelCaption: string;
  highestLine: string;
  /** The notch exactly at the water line stays dry (the level is a fraction). */
  onLineLine: string;
  /** Shown at the deepest zoom. */
  deepestNote: string;
  pickIn: string;
  pickOut: string;
  squareLine: string;
  idleLine: string;
}
