/** Wording of the ℕ → ℕ window lab of the "jenis-fungsi" topic ("Saf Tak Berujung"). */

/** The four functions on ℕ named in the lesson. */
export type FunctionKindNatFunctionId = "constant" | "identity" | "successor" | "halfUp";

export interface FunctionKindNatFunctionCopy {
  id: FunctionKindNatFunctionId;
  label: string;
  /** KaTeX definition, shown in display style. */
  tex: string;
  note: string;
  /** The general verdict for all of ℕ, with its reason (may hold inline `$…$`). */
  verdict: string;
}

export interface FunctionKindNatConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  functionsLabel: string;
  functions: FunctionKindNatFunctionCopy[];
  windowLabel: string;
  windowMin: number;
  windowMax: number;
  windowStart: number;
  inputsLabel: string;
  valuesLabel: string;
  pickValueHint: string;
  /** Slots `{{y}}`, `{{xs}}`: the value and the arguments that reach it. */
  hitTemplate: string;
  /** Slots `{{y}}`, `{{xs}}`: reached, but only by arguments right of the window. */
  hitOutsideTemplate: string;
  /** Slot `{{y}}`: every argument reaches it. */
  hitAllTemplate: string;
  /** Slot `{{y}}`: no argument at all reaches it. */
  missTemplate: string;
  windowVerdictLabel: string;
  /** Slot `{{y}}`: a value in the window that nothing reaches. */
  windowMissNote: string;
  /** Slots `{{x}}`, `{{x2}}`, `{{y}}`: two arguments in the window with one value. */
  windowCollideNote: string;
  windowCleanNote: string;
  generalLabel: string;
  legendHit: string;
  legendOutside: string;
  legendMiss: string;
  legendCollide: string;
}
