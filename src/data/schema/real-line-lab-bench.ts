import type { RealLineFloor, RealLineLegend, RealLineSquareTags } from "./real-line-lab";

/** A bamboo ruler marked every 1/d of a panel side. */
export interface RealLineRuler {
  denominator: number;
  /** Chip label, e.g. `per sepuluh`. */
  label: string;
}

/**
 * Short plain-text tags drawn in 3D (no `$…$`). Slots: `{{m}}`, `{{n}}`, `{{p}}`, `{{q}}`, `{{pp}}` = p²,
 * `{{qq}}` = q², `{{nn}}` = n², `{{a}}`, `{{d}}`.
 */
export interface RealLineBenchTags extends RealLineSquareTags {
  /** The side of the measuring panel (one unit). */
  side: string;
  /** A ruler mark k/d. */
  mark: string;
}

/**
 * What a click on each part says (inline `$…$`). Slots as in the tags, plus `{{mm}}` = m², `{{nn2}}` = 2n²,
 * `{{qq2}}` = 2q², `{{b}}` = a + 1, `{{aa}}` = a², `{{bb}}` = b², `{{dd2}}` = 2d².
 */
export interface RealLineBenchPicks {
  floor: string;
  panel: string;
  overlap: string;
  corner: string;
  batten: string;
  ruler: string;
}

/**
 * Lab 3 · the tongkonan workbench in 3D: two carved square panels laid in opposite corners of a square floor
 * (Tennenbaum in wood), and beside it a panel of side 1 whose diagonal batten is laid against a bamboo ruler.
 */
export interface RealLineBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  floorsLabel: string;
  floors: RealLineFloor[];
  rulersLabel: string;
  rulers: RealLineRuler[];
  legend: RealLineLegend;
  tags: RealLineBenchTags;
  picks: RealLineBenchPicks;
  /** Readout under the stage (slots as in `picks`). */
  floorLine: string;
  rulerLine: string;
  /** Always: the batten never lands on a mark. */
  verdict: string;
  idleLine: string;
}
