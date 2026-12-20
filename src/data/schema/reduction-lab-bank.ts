/** One row of Iman's supposed list of every set: the id of a set in `names.sets`. */
export interface RedBankRow {
  setId: string;
}

/** Lab 3 · the riverbank in 3D: a supposed list Z₁, Z₂, … is fired row by row, Kak Ros records it, then the diagonal pattern plays. */
export interface RedBankConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  stageHint: string;
  /** How many cannons (and rows of the list) are in play. */
  count: number;
  list: RedBankRow[];
  listLabel: string;
  rowSelectLabel: string;
  fireNextLabel: string;
  fireAllLabel: string;
  diagonalLabel: string;
  resetLabel: string;
  /** Caption of the diagonal row of the record, e.g. "pola diagonal". */
  diagonalRowLabel: string;
  /** Slot `{{k}}`: the plain name of row k on the 3D board, e.g. "Z{{k}}". */
  boardRowLabel: string;
  /** The plain name of the diagonal row on the 3D board. */
  boardDiagonalLabel: string;
  /** Before anything is fired. */
  idleLine: string;
  /** Slots `{{k}}`, `{{name}}`, `{{pattern}}`: row k was fired and recorded. */
  rowLine: string;
  /** All rows are recorded; the diagonal can be played. */
  readyLine: string;
  /** Slots `{{pattern}}`, `{{set}}`: the diagonal pattern and its set (as far as the cannons go). */
  diagonalLine: string;
  /** Slots `{{k}}`, `{{a}}`, `{{b}}`: the diagonal pattern differs from row k at cannon k. */
  differLine: string;
  /** Why this ends the supposed list of all sets, through f. */
  conclusion: string;
  /** Prefix of the floating tag of a clicked cannon, e.g. "Meriam". */
  pickedPrefix: string;
  /** Slot `{{row}}` (a board row name): what a clicked cannon did in the last volley. */
  pickedFire: string;
  pickedSilent: string;
}
