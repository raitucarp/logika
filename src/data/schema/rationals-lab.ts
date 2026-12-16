/** Wording + data for the bespoke labs of the "bilangan-rasional" topic (quest "Racikan Teh Kerinci"). */

/** A blend ⟨daun, air⟩: a measures of tea leaves to b measures of water, read a/b. */
export interface RatPairData {
  a: number;
  b: number;
}

/** How a pair, a class and a fraction are written; slots `{{a}}`, `{{b}}` (KaTeX, used inside `$…$`). */
export interface RatNotation {
  pair: string;
  cls: string;
  frac: string;
  /** The same for labels drawn on the 3D stage (plain text, no KaTeX). */
  stagePair: string;
  stageFrac: string;
}

/** A ready-made pick of the lattice: one pair, or two pairs to compare. */
export interface RatLatticePreset {
  id: string;
  label: string;
  first: RatPairData;
  second?: RatPairData;
  note: string;
}

/** Lab 1 · the lattice of pairs: a window of ℤ × ℤ with the row b = 0 forbidden; a class is a line through 0. */
export interface RatLatticeConfig {
  eyebrow: string;
  title: string;
  hint: string;
  /** Half-width of the window: a and b run from −size to size. */
  size: number;
  axisA: string;
  axisB: string;
  forbiddenTag: string;
  presetsLabel: string;
  presets: RatLatticePreset[];
  clearLabel: string;
  idleLine: string;
  /** Slot `{{a}}`: a point of the row b = 0 was clicked. */
  forbiddenLine: string;
  /** Slots `{{pair}}`, `{{frac}}`, `{{count}}`: the picked pair, how it reads, how many class members the window shows. */
  firstLine: string;
  /** Slot `{{cls}}`: the class written by its simplest member. */
  simplestLine: string;
  membersLabel: string;
  /** Slots `{{p}}`, `{{q}}`, `{{a}}`, `{{b}}`, `{{c}}`, `{{d}}`, `{{ad}}`, `{{bc}}`: the cross check of two picks. */
  sameLine: string;
  diffLine: string;
  secondHint: string;
  transitiveNote: string;
  legendFirst: string;
  legendSecond: string;
}

/** A class the blender can choose, given by its simplest member, with a name from the tea garden. */
export interface RatBlendClass {
  id: string;
  label: string;
  pair: RatPairData;
}

/** Lab 2 · the blend calculator: +, × and ≤ computed from any representatives; the embedding of ℤ. */
export interface RatBlendConfig {
  eyebrow: string;
  title: string;
  hint: string;
  opsTab: string;
  embedTab: string;
  firstLabel: string;
  secondLabel: string;
  classes: RatBlendClass[];
  /** Factors k offered for the representative ⟨ka, kb⟩ of a class. */
  factors: number[];
  repLabel: string;
  sumHead: string;
  productHead: string;
  orderHead: string;
  /**
   * Slots `{{a}}`, `{{b}}` (r), `{{c}}`, `{{d}}` (s), `{{r}}`, `{{s}}` (both pairs), the result `{{n}}`, `{{m}}` and its
   * simplest value `{{v}}`; the order lines also get `{{i}}`, `{{j}}`, s − r with a positive second component.
   */
  sumLine: string;
  productLine: string;
  diffLine: string;
  flipLine: string;
  leqYes: string;
  leqNo: string;
  historyLabel: string;
  /** Slots `{{r}}`, `{{s}}` (pairs), `{{sum}}`, `{{product}}` (classes), `{{sumv}}`, `{{productv}}` (simplest values). */
  historyRow: string;
  /** Slots `{{sumv}}`, `{{productv}}`: every try landed in the same classes. */
  sameClassLine: string;
  clearHistoryLabel: string;
  embedIntro: string;
  /** Integers offered for i and j in the embedding tab. */
  integers: number[];
  iLabel: string;
  jLabel: string;
  /** Slots `{{i}}`, `{{j}}` (the integers), `{{k}}` (i + j, i × j or j − i), the computed `{{n}}`, `{{m}}`, `{{v}}`. */
  embedLine: string;
  embedSumLine: string;
  embedProductLine: string;
  embedLeqYes: string;
  embedLeqNo: string;
}

/** One order of glasses on Nek Saniah's bench. */
export interface RatBenchSet {
  id: string;
  label: string;
  note: string;
  glasses: RatPairData[];
}

/** Lab 3 · the tea bench in 3D: glasses whose colour is the ratio, grouped on trays by equal strength. */
export interface RatBenchConfig {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  setsLabel: string;
  sets: RatBenchSet[];
  sortLabel: string;
  unsortLabel: string;
  idleLine: string;
  /** Slots `{{n}}`, `{{k}}`: glasses and trays after grouping. */
  sortedLine: string;
  /** Slots `{{pair}}`, `{{others}}`, `{{cls}}`: a clicked glass and the glasses of its class. */
  pickedLine: string;
  /** Slots `{{pair}}`, `{{cls}}`: a clicked glass alone in its class. */
  aloneLine: string;
  /** Slots `{{pair}}`, `{{frac}}`: tag of the clicked glass on the stage (plain text). */
  stageTag: string;
  orderNote: string;
  legendGlass: string;
  legendTray: string;
}

export interface RationalsLabConfig {
  notation: RatNotation;
  lattice: RatLatticeConfig;
  blend: RatBlendConfig;
  bench: RatBenchConfig;
}
