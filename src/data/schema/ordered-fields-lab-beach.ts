/** Lab 3 of "gelanggang-dan-medan": the beach of Majene in 3D (wording of the stage, its flags and conclusions). */

/** How a flag reads on the stage (plain text). */
export interface FieldStageVerdicts {
  pass: string;
  wait: string;
  fail: string;
}

/** The checklist's conclusion; slots `{{sys}}` and, for `notRing`, `{{laws}}`; `{{n}}` for `pending`. */
export interface FieldConclusions {
  pending: string;
  notRing: string;
  ringOnly: string;
  fieldUnordered: string;
  orderedRing: string;
  orderedField: string;
}

/** Lab 3 · the beach in 3D: a sandeq on trestles with thirteen flags raised green, amber or red. */
export interface FieldBeachConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  systemsLabel: string;
  inspectLabel: string;
  proveLabel: string;
  legendPass: string;
  legendWait: string;
  legendFail: string;
  idleLine: string;
  /** Slots `{{code}}`, `{{verdict}}`: tag of the picked flag under the stage. */
  stageTag: string;
  stageVerdicts: FieldStageVerdicts;
  /** A mark after the code on each raised flag's tag, so the verdict does not rest on colour alone. */
  flagMarks: FieldStageVerdicts;
  provenLine: string;
  conclusions: FieldConclusions;
}
