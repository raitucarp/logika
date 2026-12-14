/** Wording + data for the bespoke labs of the "fungsi-sebagai-relasi" topic (quest "Canting Satu Titik"). */

import type { FngFrameConfig } from "./function-graphs-lab-frame";

export type { FngFrameConfig } from "./function-graphs-lab-frame";

/** One member of the daerah asal (a column of the cloth) or of the daerah kawan (a row). */
export interface FngMember {
  /** Short symbol used in the math, e.g. "1" or "j". */
  id: string;
  /** Everyday name shown beside the symbol. */
  name: string;
}

/** A wax dot on the cloth: the pair ⟨from, to⟩, `from` a column (in A), `to` a row (in B). */
export interface FngDot {
  from: string;
  to: string;
}

/** A ready-made cloth: a set of dots, functional or not. */
export interface FngClothPreset {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  dots: FngDot[];
}

/** KaTeX letters of the running example. */
export interface FngNames {
  /** The relation drawn by hand, e.g. `R`. */
  relation: string;
  /** The function, e.g. `f`. */
  fn: string;
  /** Its graph, e.g. `R_f`. */
  graph: string;
  domain: string;
  codomain: string;
  /** The chosen subset of the domain, e.g. `C`. */
  subset: string;
}

/** Captions shared by the grid, the arrow diagram and the value table. */
export interface FngGridCopy {
  /** Small caption in the grid corner, e.g. "B ╲ A". */
  corner: string;
  /** Caption above the columns (the daerah asal). */
  columnsCaption: string;
  /** Caption beside the rows (the daerah kawan). */
  rowsCaption: string;
  arrowLabel: string;
  tableLabel: string;
  tableArgHead: string;
  tableValueHead: string;
}

export interface FngClothConfig {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: FngClothPreset[];
  customLabel: string;
  clearLabel: string;
  customNote: string;
  listingLabel: string;
  conditionsLabel: string;
  /** Condition 1 of the proposition (no column holds two dots), may hold `$…$`. */
  uniqueLabel: string;
  /** Condition 2 (no column is empty). */
  totalLabel: string;
  uniqueOk: string;
  /** Slots `{{x}}` (and its `{{name}}`), `{{y}}`, `{{z}}`: column x holds dots in rows y and z. */
  uniqueBreak: string;
  totalOk: string;
  /** Slots `{{x}}` and `{{name}}`: column x has no dot. */
  totalBreak: string;
  verdictYes: string;
  verdictNo: string;
  /** Shown beside the arrow diagram when the cloth is not yet a graph. */
  waitingNote: string;
  /** The row that can be folded away to shrink the daerah kawan (e.g. the unused dye). */
  narrowRow: string;
  /** Button texts: fold the row away / bring it back (may hold `$…$`). */
  narrowLabel: string;
  restoreLabel: string;
  /** KaTeX shown under the listing while folded; `{{B}}` is the smaller codomain. */
  narrowTex: string;
  /** No dot sat on the folded row: same set of pairs, different codomain (may hold `$…$`). */
  narrowSameNote: string;
  /** Slot `{{k}}`: that many dots sat on the folded row and are gone, so the relation changed. */
  narrowLostNote: string;
}

export interface FngFunctionPreset {
  id: string;
  label: string;
  note: string;
  /** Exactly one dot per column. */
  dots: FngDot[];
}

export interface FngBenchConfig {
  eyebrow: string;
  title: string;
  hint: string;
  functionsLabel: string;
  functions: FngFunctionPreset[];
  subsetLabel: string;
  startC: string[];
  allLabel: string;
  noneLabel: string;
  restrictLabel: string;
  /** Definition of the restriction (may hold `$…$`). */
  restrictDefinition: string;
  imageLabel: string;
  /** Definition of the image (may hold `$…$`). */
  imageDefinition: string;
  /** Shown when C = A: the image of the whole domain is the range. */
  rangeNote: string;
  /** Shown when C = ∅. */
  emptyNote: string;
  /** Slots `{{xs}}` (columns) and `{{y}}` (their shared row): f[C] records y once. */
  mergeNote: string;
  /** Slots `{{c}}`, `{{k}}`: how many columns chosen and how many rows hit. */
  countTemplate: string;
  keptLegend: string;
  droppedLegend: string;
  hitLegend: string;
}

export interface FunctionGraphsLabConfig {
  domain: FngMember[];
  codomain: FngMember[];
  names: FngNames;
  grid: FngGridCopy;
  cloth: FngClothConfig;
  bench: FngBenchConfig;
  frame: FngFrameConfig;
}
