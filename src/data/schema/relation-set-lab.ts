/** Wording + data for the bespoke labs of the "relasi-sebagai-himpunan" topic. */

/** Relations on A = {0, …, n−1} whose membership test lives in code (`relation-set-math.ts`). */
export type RelationSetPresetId = "identity" | "less" | "greater" | "leq" | "geq" | "empty" | "universal";

export interface RelationSetPreset {
  id: RelationSetPresetId;
  /** Button label (may hold inline `$…$`). */
  label: string;
  /** KaTeX symbol used as the relation's name, e.g. `L` or `\mathrm{Id}_A`. */
  symbolTex: string;
  /** KaTeX definition shown under the grid, e.g. `L = \Setabs{\langle x, y \rangle}{x < y}`. */
  ruleTex: string;
  /** Short explanation (may hold inline `$…$`). */
  note: string;
}

export interface RelationSetGridConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  /** Members of A, in order; the size switch takes the first k of them. */
  elements: string[];
  sizeLabel: string;
  presetsLabel: string;
  presets: RelationSetPreset[];
  customLabel: string;
  /** Name of a hand-dyed relation (KaTeX). */
  customSymbolTex: string;
  customNote: string;
  /** Shown before the preset label when a hand-dyed motif equals a named relation. */
  matchPrefix: string;
  clearLabel: string;
  cornerLabel: string;
  listingLabel: string;
  countLabel: string;
  /** KaTeX template; `#R` (name), `#k` (pairs in R) and `#t` (pairs in A²) are filled in. */
  countTemplate: string;
  pickPrompt: string;
  /** KaTeX templates; `#x`, `#y` and `#R` are filled in by the lab. */
  inTemplate: string;
  outTemplate: string;
}

/** Rules on a window of ℕ whose test lives in code (`relation-set-math.ts`). */
export type RelationSetRuleId = "lt" | "gt" | "eq" | "double" | "sumEven" | "divides" | "wild";

export interface RelationSetRule {
  id: RelationSetRuleId;
  label: string;
  /** KaTeX name of the relation, e.g. `L` or `E`. */
  symbolTex: string;
  /** KaTeX set-builder form of the relation. */
  setTex: string;
  /** KaTeX instance with `#n` and `#m` placeholders, e.g. `#n < #m`. */
  instanceTex: string;
}

export interface RelationSetRuleConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  rules: RelationSetRule[];
  windowLabel: string;
  windowSizes: number[];
  cornerLabel: string;
  pickPrompt: string;
  /** KaTeX templates; `#claim`, `#n`, `#m`, `#R` are filled in by the lab. */
  holdsTemplate: string;
  failsTemplate: string;
  ifAndOnlyIfLabel: string;
  /** KaTeX template with `#claim` (rule with letters n, m) and `#R` for the "iff" bridge. */
  ifAndOnlyIfTemplate: string;
  countLabel: string;
  windowNote: string;
}

/** Relations on ℘(base) shown on the 3D mat. */
export type RelationSetMaterialRelationId = "subseteq" | "subsetneq" | "identity";

export interface RelationSetMaterialRelation {
  id: RelationSetMaterialRelationId;
  label: string;
  symbolTex: string;
  notSymbolTex: string;
  note: string;
}

export interface RelationSetMaterialConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  baseSet: string[];
  relations: RelationSetMaterialRelation[];
  exploreLabel: string;
  exerciseLabel: string;
  exercisePrompt: string;
  hitNote: string;
  missNote: string;
  foundLabel: string;
  doneBadge: string;
  revealLabel: string;
  resetLabel: string;
  pickPrompt: string;
  listingLabel: string;
  countLabel: string;
}

export interface RelationSetLabConfiguration {
  grid: RelationSetGridConfiguration;
  rule: RelationSetRuleConfiguration;
  rug: RelationSetMaterialConfiguration;
}
