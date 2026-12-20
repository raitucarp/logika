/** Wording + data for the bespoke labs of the "sifat-khusus-relasi" topic. */

export type RelationPropertyId =
  | "reflexive"
  | "symmetric"
  | "transitive"
  | "antisymmetric"
  | "connected"
  | "irreflexive"
  | "asymmetric";

/** One market stall = one member of the set A the relation lives on. */
export interface PropertiesStall {
  /** Single letter used in the math, e.g. "a". */
  id: string;
  /** Everyday name shown under the node. */
  name: string;
}

/** An arrow ⟨from, to⟩ written as a two-item list of stall ids. */
export type PropertiesArrow = [string, string];

/** The seven badges: name, definition and the two verdict notes. */
export interface PropertiesBadgeCopy {
  id: RelationPropertyId;
  name: string;
  /** Short tag printed on the badge chip. */
  short: string;
  /** Definition (may hold inline `$…$`). */
  definition: string;
  /** Shown when the badge is earned. */
  holdsNote: string;
  /** Shown when the badge breaks; `{{x}}`, `{{y}}`, `{{z}}` are filled with the witnessing stalls. */
  breakNote: string;
  /** Optional note used instead of `breakNote` when the counter-example is a loop ⟨x, x⟩. */
  loopBreakNote?: string;
}

export interface PropertiesPreset {
  id: string;
  label: string;
  /** Everyday description of the relation (may hold inline `$…$`). */
  note: string;
  arrows: PropertiesArrow[];
}

/** Wording shared by every arrow-graph editor. */
export interface PropertiesGraphCopy {
  pickHint: string;
  selectedPrefix: string;
  selectedSuffix: string;
  clearLabel: string;
  relationLabel: string;
  holdsTag: string;
  breaksTag: string;
  focusPrompt: string;
}

export interface PropertiesCheckerConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  startArrows: PropertiesArrow[];
  presetsLabel: string;
  presets: PropertiesPreset[];
  badgesLabel: string;
  scorePrefix: string;
}

export interface PropertiesTarget {
  id: string;
  label: string;
  /** The customer's order (may hold inline `$…$`). */
  brief: string;
  require: RelationPropertyId[];
  forbid: RelationPropertyId[];
  /** True when no relation on a non-empty set can satisfy the order. */
  impossible?: boolean;
  successNote: string;
}

export interface PropertiesTargetConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  targets: PropertiesTarget[];
  mustLabel: string;
  mustNotLabel: string;
  impossibleLabel: string;
  notImpossibleNote: string;
  solvedBadge: string;
  progressPrefix: string;
}

export interface PropertiesMarketConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  inspectPrefix: string;
  relationsLabel: string;
  relations: PropertiesPreset[];
}

export interface PropertiesLabConfiguration {
  stalls: PropertiesStall[];
  badges: PropertiesBadgeCopy[];
  graph: PropertiesGraphCopy;
  checker: PropertiesCheckerConfiguration;
  target: PropertiesTargetConfiguration;
  market: PropertiesMarketConfiguration;
}
