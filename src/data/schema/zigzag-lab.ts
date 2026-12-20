/** Wording + data for the bespoke labs of the "zig-zag-cantor" topic (quest "Garu Garam Kalianget"). */

/** The raking orders the bench knows: row by row, column by column, Cantor's zig-zag, square shells. */
export type ZigOrderId = "rows" | "columns" | "zigzag" | "shells";

/** A pan of the field: row n, column m (the pair ⟨n, m⟩). */
export interface ZigPanRef {
  row: number;
  column: number;
}

/** One raking order as the learner sees it. */
export interface ZigOrderCopy {
  id: ZigOrderId;
  label: string;
  /** Who rakes this way and how (text with inline `$…$`). */
  note: string;
  /** What the order achieves in the end: does it give every pan a number? */
  verdict: string;
  /** True when every pan gets a number (the order enumerates ℕ × ℕ). */
  enumerates: boolean;
}

/** Lab 1 · the raking bench: choose an order, step it, and ask which pans have numbers. */
export interface ZigBenchConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  ordersLabel: string;
  orders: ZigOrderCopy[];
  /** Rows and columns of the field shown (the field itself has no end). */
  size: number;
  /** Most steps the slider allows. */
  maxSteps: number;
  start: { order: ZigOrderId; steps: number; pick: ZigPanRef };
  /** Slot `{{k}}`: steps taken so far. */
  stepsTemplate: string;
  stepLabel: string;
  playLabel: string;
  pauseLabel: string;
  resetLabel: string;
  /** Head of the row axis (n) and of the column axis (m). */
  rowAxis: string;
  columnAxis: string;
  pickHint: string;
  /** Slots `{{n}}`, `{{m}}`, `{{k}}`: the chosen pan already has its number. */
  reachedTemplate: string;
  /** Slots `{{n}}`, `{{m}}`, `{{k}}`, `{{more}}`: the pan will get number k after `more` further steps. */
  laterTemplate: string;
  /** Slots `{{n}}`, `{{m}}`: this order never reaches the pan. */
  neverTemplate: string;
  /** Slots `{{k}}`, `{{rows}}`, `{{columns}}`: how far the rake has reached. */
  reachTemplate: string;
  /** Slot `{{count}}`: numbered pans that lie beyond the shown part of the field. */
  offGridTemplate: string;
}

/** Lab 2 · Nurul's tally book: pan → number by walking the diagonals, and number → pan. */
export interface ZigLookupConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  panModeLabel: string;
  numberModeLabel: string;
  rowLabel: string;
  columnLabel: string;
  numberLabel: string;
  /** Largest row / column index and largest number the steppers allow. */
  maxIndex: number;
  maxNumber: number;
  start: { pan: ZigPanRef; number: number };
  /** Slots `{{n}}`, `{{m}}`, `{{d}}`: the pan lies on short diagonal d = n + m. */
  diagonalTemplate: string;
  /** Slots `{{d}}`, `{{size}}`: one whole diagonal passed. */
  legTemplate: string;
  /** Slots `{{d}}`, `{{last}}` (= d − 1), `{{total}}`: the pans of the diagonals before d, T(d). */
  beforeTemplate: string;
  noneBefore: string;
  /** Slots `{{n}}`, `{{m}}`: the pan is n steps down its own diagonal. */
  insideTemplate: string;
  /** KaTeX with slots `{{n}}`, `{{m}}`, `{{d}}`, `{{total}}` (= T(d)), `{{k}}`. */
  codeTex: string;
  /** Slots `{{k}}`: taking whole diagonals off k. */
  numberIntro: string;
  /** Slots `{{k}}`, `{{total}}`, `{{rest}}`, `{{d}}`: what is left after the whole diagonals. */
  remainderTemplate: string;
  /** KaTeX with slots `{{k}}`, `{{n}}`, `{{m}}`. */
  panTex: string;
  /** Slots `{{n}}`, `{{m}}`, `{{k}}`: the way there and back agrees. */
  roundTrip: string;
  arrayLabel: string;
  /** Slots `{{n}}`, `{{m}}`: the pan lies beyond the five diagonals of the source's array. */
  outsideArray: string;
  listLabel: string;
  /** How many pairs of the list to show. */
  listLength: number;
}

/** Lab 3 · triples in 3D: rows named by pairs in zig-zag order, columns by k. */
export interface ZigTriplesConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** Rows (pairs) and columns (k) of the big field shown. */
  rows: number;
  columns: number;
  /** Stepper labels for the pair's n and m, and for k. */
  pairRowLabel: string;
  pairColumnLabel: string;
  columnLabel: string;
  start: { pair: ZigPanRef; third: number };
  heapsLabel: string;
  playLabel: string;
  resetLabel: string;
  /** Slots `{{pair}}`, `{{row}}`: the pair is row `row` of the big field. */
  rowTemplate: string;
  /** Slots `{{row}}`, `{{k}}`: the triple's pan in the big field. */
  cellTemplate: string;
  /** Slots `{{triple}}`, `{{code}}`: the triple's own number. */
  codeTemplate: string;
  /** Slots `{{code}}`, `{{triple}}`: reading a number back. */
  backTemplate: string;
  /** Slots `{{count}}`: heaps raised so far. */
  heapsTemplate: string;
  /** Short tag on the stage, slots `{{triple}}`, `{{code}}`. */
  tagTemplate: string;
  closing: string;
}

export interface ZigzagLabConfiguration {
  bench: ZigBenchConfiguration;
  lookup: ZigLookupConfiguration;
  triples: ZigTriplesConfiguration;
}
