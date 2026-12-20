/** Wording + data for the bespoke labs of the "operasi-relasi" topic (quest "Bengkel Penenun Relasi"). */

import type { PropertiesGraphCopy } from "./properties-lab";
import type { OperationsLoomConfiguration } from "./operations-lab-loom";

export type { OperationsLoomConfiguration } from "./operations-lab-loom";

/** One peg of the workshop loom = one member of the set A the relations live on. */
export interface OperationsMember {
  /** Single letter used in the math, e.g. "a". */
  id: string;
  /** Everyday name shown beside the node. */
  name: string;
}

/** An arrow ⟨from, to⟩ of a relation, written with member ids. */
export interface OperationsArrow {
  from: string;
  to: string;
}

/** The five operations of the bench: converse, restriction, application, and both relative products. */
export type OperationsOperationId = "converse" | "restrict" | "image" | "productRS" | "productSR";

export interface OperationsOperationCopy {
  id: OperationsOperationId;
  /** Button text (may hold inline `$…$`). */
  label: string;
  /** KaTeX name of the result, e.g. `R^{-1}` or `R \\restriction B`. */
  resultTex: string;
  /** The definition (may hold inline `$…$`). */
  definition: string;
  /** Shown when the result is empty. */
  emptyNote: string;
  /**
   * Why one output is there. Slots: `{{x}}`, `{{y}}` (converse, restriction, image) and
   * `{{x}}`, `{{y}}`, `{{z}}` for a relative product (`{{y}}` is the meeting member).
   */
  whyTemplate: string;
}

/** A starting pair of relations R and S for the bench and the loom. */
export interface OperationsPairPreset {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  firstRelation: OperationsArrow[];
  secondRelation: OperationsArrow[];
}

export interface OperationsBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: OperationsPairPreset[];
  editLabel: string;
  editFirstRelationLabel: string;
  editSecondRelationLabel: string;
  operationsLabel: string;
  operations: OperationsOperationCopy[];
  /** Label before the member chips that choose B (restriction) and C (application). */
  restrictSetLabel: string;
  imageSetLabel: string;
  /** KaTeX names of the chosen subsets, e.g. `A`. */
  restrictSetTex: string;
  imageSetTex: string;
  startRestrictSet: string[];
  startImageSet: string[];
  resultLabel: string;
  producersLabel: string;
  gridLabel: string;
  gridCorner: string;
  /** Shown when the restriction drops arrows (drawn as dashed ghosts). */
  cutNote: string;
}

export interface OperationsClosurePreset {
  id: string;
  label: string;
  note: string;
  arrows: OperationsArrow[];
}

export interface OperationsClosureConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: OperationsClosurePreset[];
  nextLabel: string;
  resetLabel: string;
  stepsLabel: string;
  freshLabel: string;
  noneLabel: string;
  /** `{{n}}` is the power that added nothing new. */
  stopNote: string;
  growingNote: string;
  transitiveLabel: string;
  transitiveYes: string;
  /** `{{x}}`, `{{y}}`, `{{z}}`: a chain whose shortcut is still missing. */
  transitiveNo: string;
  pullLabel: string;
  pullPrompt: string;
  /** `{{x}}`, `{{y}}`: the pulled thread belongs to R itself. */
  pullOwnNote: string;
  /** `{{x}}`, `{{y}}`, `{{z}}`: pulling ⟨x, z⟩ leaves x → y → z without its shortcut. */
  pullBreakNote: string;
  smallestNote: string;
  starLabel: string;
  starNote: string;
}

/** Letters of the two relations of the running example (e.g. P and Q); the first is also the one closed up. */
export interface OperationsRelationNames {
  first: string;
  second: string;
}

export interface OperationsLabConfiguration {
  members: OperationsMember[];
  names: OperationsRelationNames;
  graph: PropertiesGraphCopy;
  bench: OperationsBenchConfiguration;
  closure: OperationsClosureConfiguration;
  loom: OperationsLoomConfiguration;
}
