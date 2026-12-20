/** Wording + data for the bespoke labs of the "dasar-fungsi" topic (quest "Kincir Satu Jawaban"). */

import type { FunctionBasicsProbeConfiguration } from "./function-basics-probe";

export type {
  FunctionBasicsCase,
  FunctionBasicsCaseDefinition,
  FunctionBasicsCasesConfiguration,
  FunctionBasicsCondition,
  FunctionBasicsFormula,
  FunctionBasicsProbeConfiguration,
  FunctionBasicsRule,
} from "./function-basics-probe";

/** One member of a daerah asal (an argument) or of a daerah kawan (a possible value). */
export interface FunctionBasicsMember {
  /** Short symbol used in the math, e.g. "u", "A" or "-2". Unique inside its own oval. */
  id: string;
  /** Everyday name shown beside the dot. */
  name: string;
}

/** An arrow from an argument (`from`, an id of the daerah asal) to a value (`to`, an id of the daerah kawan). */
export interface FunctionBasicsArrow {
  from: string;
  to: string;
}

/** A ready-made relation between two sets: maybe a function, maybe not. */
export interface FunctionBasicsMapping {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  /** KaTeX name of the function in the readout, e.g. `f` or `n`. */
  letter: string;
  /** KaTeX names of the two sets, e.g. `A` and `B`, or `\\{0, 1, 4, 9\\}`. */
  domainTex: string;
  codomainTex: string;
  domain: FunctionBasicsMember[];
  codomain: FunctionBasicsMember[];
  arrows: FunctionBasicsArrow[];
}

/** Verdict wording shared by the bench and the mill. */
export interface FunctionBasicsVerdictCopy {
  functionTitle: string;
  notFunctionTitle: string;
  /** `{{x}}`: the argument's name. */
  noValue: string;
  /** `{{x}}`, `{{n}}`, `{{values}}`: the argument, how many values, and their names. */
  manyValues: string;
  /** `{{x}}`, `{{y}}`: an argument with exactly one value. */
  oneValue: string;
  rangeLabel: string;
  /** `{{list}}`: members of the daerah kawan that are no one's value. */
  unusedNote: string;
  /** Shown when every member of the daerah kawan is somebody's value. */
  allUsedNote: string;
  /** Shown instead of the range while the relation is not yet a function. */
  rangePending: string;
}

export interface FunctionBasicsBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: FunctionBasicsMapping[];
  clearLabel: string;
  domainLabel: string;
  codomainLabel: string;
  pickHint: string;
  /** `{{x}}`: the argument picked first; next click on a value toggles the arrow. */
  pickedHint: string;
  relationLabel: string;
  checklistLabel: string;
}

export interface FunctionBasicsMillConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  presetsLabel: string;
  presets: FunctionBasicsMapping[];
  runLabel: string;
  clearLabel: string;
  /** `{{x}}`: the sack picked first in the 3D mill. */
  pickedTag: string;
  idleNote: string;
  doneNote: string;
  /** `{{x}}`, `{{values}}`: a sack that would split, so the wheel jams. */
  jamNote: string;
  /** `{{x}}`: a sack with no chute, left behind on the rack. */
  strandedNote: string;
  chutesLabel: string;
}

export interface FunctionBasicsLabConfiguration {
  verdict: FunctionBasicsVerdictCopy;
  bench: FunctionBasicsBenchConfiguration;
  probe: FunctionBasicsProbeConfiguration;
  mill: FunctionBasicsMillConfiguration;
}
