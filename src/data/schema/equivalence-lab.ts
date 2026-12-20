/** Wording + data for the bespoke labs of the "relasi-ekuivalensi" topic. */

/** One house of the village = one member of the set A. */
export interface EquivalenceHouse {
  /** Single letter used in the math, e.g. "a". */
  id: string;
  /** Everyday name shown under the house. */
  name: string;
  /** Everyday facts about the household, e.g. `{ "sumur": "Sumur Barat" }`; "same fact" relations read them. */
  traits: Record<string, string>;
}

/** A kin link ⟨from, to⟩ written as a two-item list of house ids, e.g. `["a", "b"]`. */
export type EquivalenceLink = string[];

export type EquivalencePropertyId = "reflexive" | "symmetric" | "transitive";

/** The three requirements of an equivalence relation, with their verdict notes. */
export interface EquivalencePropertyCopy {
  id: EquivalencePropertyId;
  name: string;
  /** Definition (may hold inline `$…$`). */
  definition: string;
  holdsNote: string;
  /** `{{x}}`, `{{y}}`, `{{z}}` are filled with the witnessing houses. */
  breakNote: string;
  /** Label of the button that adds every missing link of this kind. */
  closeLabel: string;
}

/** Wording shared by the drawing board of Lab 1. */
export interface EquivalenceGraphCopy {
  pickHint: string;
  selectedPrefix: string;
  selectedSuffix: string;
  clearLabel: string;
  relationLabel: string;
  /** Printed after the number of pairs, e.g. "pasangan". */
  pairCountSuffix: string;
  holdsTag: string;
  breaksTag: string;
}

/** Wording of the class / quotient panel shared by Lab 1 and Lab 3. */
export interface EquivalenceClassCopy {
  classesLabel: string;
  quotientLabel: string;
  /** Shown instead of the classes while the relation is not an equivalence yet. */
  notYetNote: string;
  /** `{{count}}` = number of classes. */
  countNote: string;
}

export interface EquivalencePreset {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  links: EquivalenceLink[];
}

export interface EquivalenceCloserConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  startLinks: EquivalenceLink[];
  presetsLabel: string;
  presets: EquivalencePreset[];
  checksLabel: string;
  closeAllLabel: string;
  /** `{{count}}` = number of links the button just added. */
  addedNote: string;
  nothingAddedNote: string;
  equivalenceNote: string;
}

/** An everyday cycle that "same remainder" describes, e.g. the five market days. */
export interface EquivalenceCycle {
  modulus: number;
  label: string;
  /** One name per remainder 0 … n − 1. */
  binNames: string[];
}

export interface EquivalenceRemainderConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  minModulus: number;
  maxModulus: number;
  startModulus: number;
  /** How many numbers 0, 1, … the window shows. */
  windowSize: number;
  sliderLabel: string;
  binPrefix: string;
  cycles: EquivalenceCycle[];
  pickHint: string;
  sameNote: string;
  differentNote: string;
  countNote: string;
  resetLabel: string;
}

/** A relation on the 3D village: "same `trait`" when `trait` is set, otherwise the listed links. */
export interface EquivalenceVillageRelation {
  id: string;
  label: string;
  note: string;
  trait?: string;
  links?: EquivalenceLink[];
}

export interface EquivalenceVillageConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  relationsLabel: string;
  relations: EquivalenceVillageRelation[];
  gatherLabel: string;
  scatterLabel: string;
  pickPrompt: string;
  partitionLabel: string;
  coverCheck: string;
  disjointCheck: string;
  nonEmptyCheck: string;
  /** `{{x}}`, `{{y}}` name two houses whose sets overlap without being equal. */
  overlapNote: string;
  partitionNote: string;
  /** Shown when the sets do not overlap but the relation is still not an equivalence. */
  gapNote: string;
}

export interface EquivalenceLabConfiguration {
  houses: EquivalenceHouse[];
  properties: EquivalencePropertyCopy[];
  graph: EquivalenceGraphCopy;
  classes: EquivalenceClassCopy;
  closer: EquivalenceCloserConfiguration;
  remainder: EquivalenceRemainderConfiguration;
  village: EquivalenceVillageConfiguration;
}
