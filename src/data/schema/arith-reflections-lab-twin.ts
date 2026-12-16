/** Lab 2 of "renungan-aritmetisasi": the twin workbench (rival constructions of ℤ) and the oddity of the zeros. */

export type ArfTwinOp = "add" | "mul" | "leq";

/** Tukang Ulu's rival: Tukang Ilir (classes of mirrored pairs ‖a, b‖) or Mang Dullah's bon book (a sign and a size). */
export type ArfRival = "ilir" | "bon";

/** One operation's button and the rule each builder uses for it (KaTeX). */
export interface ArfOpWords {
  id: ArfTwinOp;
  label: string;
  /** The rule on classes [a, b] (Ulu's, and word for word Ilir's). */
  uluRuleTex: string;
  /** The rule on signed naturals ⟨s, n⟩ (by cases). */
  bonRuleTex: string;
}

/** A rival builder: its button, the heading of its side, and how it builds an integer. */
export interface ArfRivalWords {
  id: ArfRival;
  label: string;
  title: string;
  note: string;
  /** KaTeX of the translation τ from Ulu's integers to this rival's. */
  tauTex: string;
}

/** A claim about membership or inclusion, slot `{{n}}` in its KaTeX; `holds` says whether it is true. */
export interface ArfClaim {
  tex: string;
  holds: boolean;
  /** Why (may hold inline `$…$`, slot `{{n}}`). */
  why: string;
}

/** The oddity tab: the natural n and the integer, rational and real that stand in for it. */
export interface ArfOddConfig {
  mLabel: string;
  nLabel: string;
  /** Names of the four rows: natural, integer, rational, real. */
  rowNames: string[];
  /** Slot `{{d}}`: braces down to the naturals. */
  depthTag: string;
  /** Slot `{{n}}`: the four are pairwise different sets. */
  differLine: string;
  claimsTitle: string;
  claims: ArfClaim[];
  trueTag: string;
  falseTag: string;
  embedTitle: string;
  /** Captions of the sum, product and order checks. */
  conditions: string[];
  embedOkLine: string;
}

/** Lab 2 · the same sums in rival constructions of ℤ, joined by a translation that keeps every operation. */
export interface ArfTwinConfig {
  eyebrow: string;
  title: string;
  hint: string;
  tabs: { twin: string; odd: string };
  /** The values x and y range over −max … max. */
  max: number;
  xLabel: string;
  yLabel: string;
  ops: ArfOpWords[];
  rivalLabel: string;
  rivals: ArfRivalWords[];
  uluTitle: string;
  uluNote: string;
  shiftLabel: string;
  /** Slot `{{k}}`: how far the representatives were moved along their classes. */
  shiftNote: string;
  tauTitle: string;
  /** Slot `{{op}}`: the translation of Ulu's answer is the rival's answer. */
  tauOkLine: string;
  setsTitle: string;
  /** Slot `{{x}}`: x of Ilir is the set Ulu calls −x (`{{alias}}`), or (x = 0) the very same set. */
  ilirSetsLine: string;
  ilirSameLine: string;
  /** Slot `{{x}}`: Ulu's x is an infinite class, Mang Dullah's a pair with at most two members. */
  bonSetsLine: string;
  trueWord: string;
  falseWord: string;
  odd: ArfOddConfig;
}
