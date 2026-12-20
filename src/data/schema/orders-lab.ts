/** Wording + data for the bespoke labs of the "urutan" topic (quest "Tangga Candi Berundak"). */

import type { PropertiesGraphCopy, RelationPropertyId } from "./properties-lab";

/** The five kinds of order of the section, from the loosest to the strictest. */
export type OrderClassId = "preorder" | "partial" | "linear" | "strict" | "strictLinear";

/** One stone of the sanctuary = one member of the set A the relation lives on. */
export interface OrdersStone {
  /** Single letter used in the math, e.g. "a". */
  id: string;
  /** Everyday name shown under the node. */
  name: string;
}

/** An arrow ⟨from, to⟩ of a relation, written with stone ids. */
export interface OrdersArrow {
  from: string;
  to: string;
}

/** A property an order may need; `breakNote` fills `{{x}}`, `{{y}}`, `{{z}}` with the witnessing stones. */
export interface OrdersPropertyCopy {
  id: RelationPropertyId;
  name: string;
  breakNote: string;
  /** Used instead of `breakNote` when the counter-example is a loop ⟨x, x⟩. */
  loopBreakNote?: string;
}

export interface OrdersClassCopy {
  id: OrderClassId;
  name: string;
  /** Short tag on the chip. */
  short: string;
  /** Definition (may hold inline `$…$`). */
  definition: string;
  holdsNote: string;
}

export interface OrdersPreset {
  id: string;
  label: string;
  /** Everyday description of the relation (may hold inline `$…$`). */
  note: string;
  arrows: OrdersArrow[];
}

export interface OrdersClassifierConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  startArrows: OrdersArrow[];
  presetsLabel: string;
  presets: OrdersPreset[];
  classesLabel: string;
  scorePrefix: string;
  /** Prefix of the sentence naming the first condition that fails. */
  failPrefix: string;
  closureLabel: string;
  addIdLabel: string;
  removeIdLabel: string;
  addIdNote: string;
  removeIdNote: string;
}

/** A finite partial order drawn as a Hasse diagram. */
export type OrdersPosetSource = { kind: "powerset"; base: string[] } | { kind: "divides"; upTo: number };

export interface OrdersPosetConfiguration {
  id: string;
  label: string;
  note: string;
  source: OrdersPosetSource;
  /** KaTeX templates with `{{x}}` / `{{y}}`: x is below y (non-strict / strict), and neither way. */
  holdsTex: string;
  strictHoldsTex: string;
  failsTex: string;
}

export interface OrdersHasseConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  posetsLabel: string;
  posets: OrdersPosetConfiguration[];
  modeLabel: string;
  nonStrictLabel: string;
  strictLabel: string;
  nonStrictNote: string;
  strictNote: string;
  pickPrompt: string;
  pickSecondPrompt: string;
  clearLabel: string;
  comparableTag: string;
  incomparableTag: string;
  sameTag: string;
  comparableNote: string;
  incomparableNote: string;
  sameNonStrictNote: string;
  sameStrictNote: string;
  /** KaTeX templates with `{{n}}`. */
  pairCountTex: string;
  strictPairCountTex: string;
}

export interface OrdersTerraceStone {
  id: string;
  /** Plain text painted on the stone (no `$`). */
  label: string;
}

export interface OrdersSanctuary {
  id: string;
  label: string;
  note: string;
  stones: OrdersTerraceStone[];
  /** The direct climbs (covers): `from` sits right below `to`. */
  steps: OrdersArrow[];
}

export interface OrdersTerraceConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  sanctuariesLabel: string;
  sanctuaries: OrdersSanctuary[];
  pickPrompt: string;
  selectedPrefix: string;
  aboveLabel: string;
  belowLabel: string;
  incomparableLabel: string;
  noneLabel: string;
  linearVerdict: string;
  /** `{{x}}` and `{{y}}` are filled with a pair of incomparable stones. */
  branchingVerdict: string;
}

export interface OrdersLabConfiguration {
  stones: OrdersStone[];
  properties: OrdersPropertyCopy[];
  classes: OrdersClassCopy[];
  graph: PropertiesGraphCopy;
  classifier: OrdersClassifierConfiguration;
  hasse: OrdersHasseConfiguration;
  terrace: OrdersTerraceConfiguration;
}
