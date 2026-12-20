/** Wording + data for the bespoke labs of the "invers-fungsi" topic (quest "Kamus Bolak-Balik Lontara"). */

import type { InverseProofConfiguration } from "./inverses-lab-proof";
import type { InverseStripConfiguration } from "./inverses-lab-strip";

export type { InverseProofConfiguration, InverseProofStepCopy } from "./inverses-lab-proof";
export type { InverseStripConfiguration, InverseStripTable } from "./inverses-lab-strip";

/** A Lontara sign (a member of A) or a Latin spelling (a member of B). */
export interface InverseMember {
  /** Short key, also used in the plain-text lines, e.g. "ka". */
  id: string;
  /** Everyday name shown beside the node. */
  name: string;
  /** KaTeX of the member inside formulas; defaults to `\text{id}`. */
  tex?: string;
}

/** One arrow of a table: `from` is sent to `to`. */
export interface InverseArrow {
  from: string;
  to: string;
}

/** A translation table f from some signs to some spellings, and possibly a table g back. */
export interface InverseTable {
  signs: string[];
  spellings: string[];
  /** f: sign `from` is spelled `to`. */
  forth: InverseArrow[];
  /** g: spelling `from` is written back as sign `to`. */
  back?: InverseArrow[];
}

/** What the live checks say. Slots: `{{x}}`, `{{y}}`, `{{back}}` (ids) and `{{xName}}`, `{{yName}}`, `{{backName}}`. */
export interface InverseChecksCopy {
  tripsLabel: string;
  leftName: string;
  rightName: string;
  inverseName: string;
  holdsTag: string;
  breaksTag: string;
  /** KaTeX of the two laws, e.g. `g \\circ f = \\mathrm{Id}_A`. */
  leftLawTex: string;
  rightLawTex: string;
  /** Slots `{{y}}`, `{{yName}}`: a spelling that has no way back yet, so g is not yet a function. */
  missingLine: string;
  leftYes: string;
  /** Slots of the first sign that does not come home. */
  leftNo: string;
  rightYes: string;
  /** Slots of the first spelling that does not come back as itself (`{{x}}` is g(y)). */
  rightNo: string;
  inverseYes: string;
  inverseNo: string;
  existLabel: string;
  /** Slot `{{n}}`: how many left inverses there are. */
  injectiveYes: string;
  /** Slots `{{x}}`, `{{x2}}`, `{{y}}` (+ names): two signs spelled alike. */
  injectiveNo: string;
  /** Slot `{{n}}`: how many right inverses there are. */
  surjectiveYes: string;
  /** Slots `{{y}}`, `{{yName}}`: a spelling no sign is sent to. */
  surjectiveNo: string;
}

/** A starting table for the two-way bench. */
export interface InverseBenchPreset extends InverseTable {
  id: string;
  label: string;
  note: string;
  /** The default sign a that the left-inverse proof starts with (else the first sign). */
  fallback?: string;
}

export interface InverseBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  presetsLabel: string;
  presets: InverseBenchPreset[];
  domainLabel: string;
  codomainLabel: string;
  forthLegend: string;
  backLegend: string;
  pickHint: string;
  /** Slot `{{name}}`: the spelling waiting for its way back. */
  selectedTemplate: string;
  clearLabel: string;
  leftProofLabel: string;
  rightProofLabel: string;
  /** Label of the chooser of the default sign a (the proof's "any a ∈ A"). */
  defaultLabel: string;
  /** Slot `{{list}}`: the spellings no sign reaches, which the default sign takes in. */
  defaultNote: string;
  /** Slot `{{list}}`: the spellings with several signs to choose from. */
  choiceNote: string;
  /** KaTeX head of the table, e.g. `f \\colon A \\to B`. */
  functionTex: string;
}

export interface InversesLabConfiguration {
  /** KaTeX names of the two sets, e.g. "A" and "B". */
  domainTex: string;
  codomainTex: string;
  signs: InverseMember[];
  spellings: InverseMember[];
  checks: InverseChecksCopy;
  bench: InverseBenchConfiguration;
  proof: InverseProofConfiguration;
  strip: InverseStripConfiguration;
}
