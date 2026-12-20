/** Wording + data for the bespoke labs of the "jenis-fungsi" topic (quest "Saf Penari Saman"). */

import type { FunctionKindNatConfiguration } from "./function-kinds-lab-nat";

export type {
  FunctionKindNatConfiguration,
  FunctionKindNatFunctionCopy,
  FunctionKindNatFunctionId,
} from "./function-kinds-lab-nat";

/** A dancer of the row (a member of the domain A) or a kerawang mat (a member of the codomain B). */
export interface FunctionKindMember {
  /** Short symbol used in the math, e.g. "r" or "1". */
  id: string;
  /** Everyday name shown beside the node. */
  name: string;
}

/** One arrow of a function: dancer `from` kneels on mat `to`, i.e. f(from) = to. */
export interface FunctionKindArrow {
  from: string;
  to: string;
}

/** The three lamps of the classifier and what they say. Every line may use `{{f}}`, the function letter. */
export interface FunctionKindVerdictCopy {
  lampsLabel: string;
  surjectiveName: string;
  injectiveName: string;
  bijectiveName: string;
  holdsTag: string;
  breaksTag: string;
  surjectiveYes: string;
  /** Slots `{{y}}` (mat symbol) and `{{yName}}`: a mat no dancer kneels on. */
  surjectiveNo: string;
  injectiveYes: string;
  /** Slots `{{x}}`, `{{xName}}`, `{{x2}}`, `{{x2Name}}`, `{{y}}`, `{{yName}}`: two dancers on one mat. */
  injectiveNo: string;
  bijectiveYes: string;
  /** Slot `{{reasons}}`: the names of the lamps that stayed dark, joined by `joinWord`. */
  bijectiveNo: string;
  joinWord: string;
}

/** A starting arrangement for the classifier bench (taken from the pictures of the lesson). */
export interface FunctionKindBenchPreset {
  id: string;
  label: string;
  note: string;
  /** Letter of this function in the story, e.g. "h". */
  functionLetter: string;
  dancers: string[];
  rugs: string[];
  arrows: FunctionKindArrow[];
}

export interface FunctionKindBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: FunctionKindBenchPreset[];
  sizeLabel: string;
  addDancerLabel: string;
  removeDancerLabel: string;
  addRugLabel: string;
  removeRugLabel: string;
  domainLabel: string;
  codomainLabel: string;
  pickHint: string;
  /** Slot `{{name}}`: the dancer waiting to be moved. */
  selectedTemplate: string;
  codomainModeLabel: string;
  fullCodomainLabel: string;
  rangeCodomainLabel: string;
  /** Shown while the empty mats are rolled up (codomain = range). */
  rangeNote: string;
  /** Letter used once the learner edits a preset, e.g. "f". */
  freeLetter: string;
  /**
   * KaTeX templates with slot `{{f}}` (the function letter): the head `{{f}} \\colon A \\to B`,
   * the induced surjection `{{f}}' \\colon A \\to \\operatorname{ran} {{f}}`, and the range `\\operatorname{ran} {{f}}`.
   */
  functionTex: string;
  rangeFunctionTex: string;
  rangeTex: string;
}

/** The 3D row: choose how many dancers and mats, watch the row form, click a dancer to move him on. */
export interface FunctionKindRowConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  dancersLabel: string;
  rugsLabel: string;
  minSize: number;
  maxSize: number;
  startDancers: number;
  startRugs: number;
  resetLabel: string;
  /** Slots `{{a}}`, `{{b}}`: the two sizes. */
  moreNote: string;
  fewerNote: string;
  equalNote: string;
  /** Slots `{{name}}`, `{{mat}}`: the dancer just moved and his new mat. */
  movedTemplate: string;
}

export interface FunctionKindsLabConfiguration {
  /** KaTeX names of the domain and codomain in the labs, e.g. "A" and "B". */
  domainTex: string;
  codomainTex: string;
  dancers: FunctionKindMember[];
  rugs: FunctionKindMember[];
  verdict: FunctionKindVerdictCopy;
  bench: FunctionKindBenchConfiguration;
  natural: FunctionKindNatConfiguration;
  row: FunctionKindRowConfiguration;
}
