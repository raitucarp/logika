/** Wording + data for the bespoke labs of the "dasar-fungsi" topic (quest "Kincir Satu Jawaban"). */

import type { FnbProbeConfig } from "./function-basics-probe";

export type {
  FnbCase,
  FnbCaseDefinition,
  FnbCasesConfig,
  FnbCondition,
  FnbFormula,
  FnbProbeConfig,
  FnbRule,
} from "./function-basics-probe";

/** One member of a daerah asal (an argument) or of a daerah kawan (a possible value). */
export interface FnbMember {
  /** Short symbol used in the math, e.g. "u", "A" or "-2". Unique inside its own oval. */
  id: string;
  /** Everyday name shown beside the dot. */
  name: string;
}

/** An arrow from an argument (`from`, an id of the daerah asal) to a value (`to`, an id of the daerah kawan). */
export interface FnbArrow {
  from: string;
  to: string;
}

/** A ready-made relation between two sets: maybe a function, maybe not. */
export interface FnbMapping {
  id: string;
  label: string;
  /** Everyday description (may hold inline `$…$`). */
  note: string;
  /** KaTeX name of the function in the readout, e.g. `f` or `n`. */
  letter: string;
  /** KaTeX names of the two sets, e.g. `A` and `B`, or `\\{0, 1, 4, 9\\}`. */
  domainTex: string;
  codomainTex: string;
  domain: FnbMember[];
  codomain: FnbMember[];
  arrows: FnbArrow[];
}

/** Verdict wording shared by the bench and the mill. */
export interface FnbVerdictCopy {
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

export interface FnbBenchConfig {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: FnbMapping[];
  clearLabel: string;
  domainLabel: string;
  codomainLabel: string;
  pickHint: string;
  /** `{{x}}`: the argument picked first; next click on a value toggles the arrow. */
  pickedHint: string;
  relationLabel: string;
  checklistLabel: string;
}

export interface FnbMillConfig {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  presetsLabel: string;
  presets: FnbMapping[];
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

export interface FunctionBasicsLabConfig {
  verdict: FnbVerdictCopy;
  bench: FnbBenchConfig;
  probe: FnbProbeConfig;
  mill: FnbMillConfig;
}
