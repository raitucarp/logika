/** Lab 2 of "sama-banyak": three trays A, B, C, and why ≈ is an equivalence relation that carries enumerability. */

import type { EquItem, EquLink } from "./equinumerosity-lab-match";

export type EquTrayTab = "refl" | "sym" | "trans" | "enum" | "union" | "nat";

export interface EquTabWords {
  id: EquTrayTab;
  label: string;
  /** What this tab shows (may hold inline `$…$`). */
  intro: string;
  /** KaTeX of the tab's claim, e.g. `A \\approx A`. */
  claimTex: string;
}

/** An enumeration of tray A: its first values, by diner id, and what happens after them. */
export interface EquEnumPreset {
  id: string;
  label: string;
  values: string[];
  note: string;
}

/**
 * The "union" tab: the first berugaq seats the tray's diners A with its bowls C; the second seats `diners` (B)
 * with `plates` (D, bowls of another colour). The two ways the berugaq can overlap break the union.
 */
export interface EquUnionWords {
  diners: EquItem[];
  plates: EquItem[];
  /** The bijection of the first berugaq, A → C, and of the second, B → D. */
  first: EquLink[];
  second: EquLink[];
  /** A diner of the first berugaq who also sits at the second (A ∩ B ≠ ∅ replaces the second's first diner). */
  sharedDiner: string;
  /** A bowl of the first berugaq also set at the second (C ∩ D ≠ ∅ replaces the second's first bowl). */
  sharedPlate: string;
  sharedDinerLabel: string;
  sharedPlateLabel: string;
  disjointLine: string;
  /** Slot `{{a}}`: the shared diner holds two plates. */
  dinerClashLine: string;
  /** Slots `{{b}}`, `{{a}}`, `{{a2}}`: the shared plate serves two diners. */
  plateClashLine: string;
  /** Plain captions of the merged columns, e.g. "A ∪ B · tamu" and "C ∪ D · piring". */
  captions: { left: string; right: string };
}

/** The endless guest book of the "nat" tab: a list with repeats, cleaned into a bijection with ℕ. */
export interface EquNatWords {
  /** Guest numbers in the order the guest book lists them (repeats allowed). */
  values: number[];
  /** Slot `{{x}}`: name of guest x. */
  guestName: string;
  stepLabel: string;
  runLabel: string;
  resetLabel: string;
  rawLabel: string;
  cleanLabel: string;
  /** Slots `{{i}}`, `{{x}}`, `{{k}}`: entry i is new; it becomes g(k). */
  newLine: string;
  /** Slots `{{i}}`, `{{x}}`, `{{k}}`: entry i repeats g(k); skip it. */
  repeatLine: string;
  /** Slot `{{list}}`: the first guests of the clean list g(0), g(1), g(2). */
  doneLine: string;
}

export interface EquTraysConfig {
  eyebrow: string;
  title: string;
  hint: string;
  tabs: EquTabWords[];
  /** The three trays: diners A, plates B, finger bowls C. */
  diners: EquItem[];
  plates: EquItem[];
  bowls: EquItem[];
  /** The starting bijections f : A → B and g : B → C. */
  f: EquLink[];
  g: EquLink[];
  /** Plain captions of the three trays drawn above their columns, e.g. "A · tamu". */
  captions: { a: string; b: string; c: string };
  /** KaTeX names of the trays and maps, e.g. `A`, `f`, `f^{-1}`, `g \\circ f`, `\\mathrm{Id}_A`; `e` / `fe` name an enumeration of A and its push to B. */
  tex: { a: string; b: string; c: string; f: string; fInv: string; g: string; gf: string; id: string; e: string; fe: string };
  /** Slot `{{a}}`: label of the plate picker of a diner. */
  pickerLabel: string;
  flipLabel: string;
  unflipLabel: string;
  composeLabel: string;
  splitLabel: string;
  /** Verdicts: the map shown is a bijection, or it is not (with the first witness). */
  bijectionLine: string;
  notFunctionLine: string;
  notInjectiveLine: string;
  notSurjectiveLine: string;
  /** Slots `{{b}}`, `{{a}}`, `{{a2}}`: reversed, a plate points to two diners. */
  reverseClashLine: string;
  /** Slot `{{b}}`: reversed, a plate points to nobody. */
  reverseEmptyLine: string;
  enumPresets: EquEnumPreset[];
  /** Header cells of the enumeration table (inline `$…$`). */
  enumHeads: { n: string; a: string; b: string };
  emptyLabel: string;
  emptyLine: string;
  /** Every plate shows up in the pushed list. */
  enumCoversLine: string;
  /** Slots `{{fe}}`, `{{b}}`: a plate never shows up (f is not surjective). */
  enumMissLine: string;
  /** Slots `{{a}}`, `{{b}}`: the list forgets diner a (so it is no enumeration), and plate b = f(a) never shows up. */
  enumNotOntoLine: string;
  reverseLine: string;
  union: EquUnionWords;
  nat: EquNatWords;
  moreMark: string;
}
