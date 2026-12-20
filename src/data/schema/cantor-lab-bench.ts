/** Lab 2 of "teorema-cantor": Babe Sanip's bench for comparing sizes, and Bang Jali's riddle of one house per list. */

/** One member of a set on the bench. */
export interface CountMember {
  /** Short mark drawn in its dot (at most 3 characters), unique inside its own set. */
  id: string;
  /** Everyday name written beside the dot. */
  name: string;
}

export interface CountArrow {
  from: string;
  to: string;
}

/** Two sets A and B to compare, with the arrows the bench starts with. */
export interface CountPairPreset {
  id: string;
  /** Chip label (may hold inline `$…$`). */
  label: string;
  /** Names over the two ovals. */
  firstSetLabel: string;
  secondSetLabel: string;
  firstSet: CountMember[];
  secondSet: CountMember[];
  arrows: CountArrow[];
  /**
   * For infinite sets only the first members are drawn and the arrows are fixed (they follow a rule); the
   * verdict is told here rather than computed.
   */
  infinite?: { rule: string; verdict: string; note: string };
}

/** The comparing side of the bench: draw an injection A → B, read ⪯, ≺ and whether ⪯ turns round. */
export interface CountCompareConfiguration {
  modeLabel: string;
  hint: string;
  presetsLabel: string;
  presets: CountPairPreset[];
  clearLabel: string;
  swapLabel: string;
  pickHint: string;
  /** Slot `{{who}}`: members of A with no arrow yet. */
  missingLine: string;
  /** Slot `{{who}}`: members of A with more than one arrow. */
  manyLine: string;
  /** Slot `{{who}}`: members of B that receive two arrows or more. */
  crowdedLine: string;
  /** Slots `{{a}}`, `{{b}}`: sizes; A has more members than B, so no injection A → B can exist. */
  tooManyLine: string;
  /** The arrows form an injection: A ⪯ B. */
  injectionLine: string;
  /** Slots `{{a}}`, `{{b}}`: equal sizes, the injection is a bijection, so A ≈ B and A is not smaller. */
  equalLine: string;
  /** Slots `{{a}}`, `{{b}}`: A has fewer members, no bijection can exist, so A ≺ B and B ⋠ A. */
  smallerLine: string;
  /** Why ⪯ is reflexive and transitive. */
  propertiesNote: string;
}

/** One list handed to a house: the houses on the list (ids) and the house that keeps it. */
export interface CountKeeper {
  list: string[];
  house: string;
}

/** A ready-made handing out of every list of a lane of n houses (lists left out go to the first house). */
export interface CountTrapExample {
  houseCount: number;
  keepers: CountKeeper[];
}

/** The problem of the section: try to give every guest list its own house, g : ℘(A) → A injective, and watch D trap it. */
export interface CountTrapConfiguration {
  modeLabel: string;
  hint: string;
  /** How many houses, e.g. [2, 3]. */
  sizes: number[];
  /** The handing out each size starts with (sizes without one start with list B going to house B mod n). */
  examples: CountTrapExample[];
  /** Slot `{{n}}`. */
  sizeLabel: string;
  /** Slot `{{list}}`: label of the house picker of a list. */
  keeperLabel: string;
  randomLabel: string;
  /** Back to the size's ready-made handing out. */
  exampleLabel: string;
  /** Slots `{{lists}}`, `{{n}}`: how many lists and how many houses. */
  countLine: string;
  /** Slot `{{d}}` (TeX): D = {g(B) | B ⊆ A, g(B) ∉ B}. */
  trapSetLine: string;
  /** Slots `{{x}}`, `{{list}}` (TeX): why house x is in D (it holds list B without being on it). */
  trapSetReason: string;
  /** Slots `{{x}}`, `{{d}}` (TeX): the house that holds D, x = g(D). */
  xLine: string;
  /** Slots `{{x}}`, `{{d}}` (TeX): if x ∉ D, then D itself would put x in D, so x ∈ D. */
  insideLine: string;
  /** Slots `{{x}}`, `{{list}}`, `{{d}}` (TeX): a list B ≠ D with g(B) = x: two lists share house x. */
  clashLine: string;
  conclusion: string;
  /** Tag on the list D and on the clashing list B. */
  trapSetTag: string;
  clashTag: string;
}

export interface CountBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  compare: CountCompareConfiguration;
  trap: CountTrapConfiguration;
}
