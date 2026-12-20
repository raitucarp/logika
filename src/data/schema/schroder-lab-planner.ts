/** Lab 1 · the two-way berth planner: pick (or, for small fleets, edit) a berthing each way and read the verdict. */
export interface SchroederBernsteinPlannerConfiguration {
  eyebrow: string;
  title: string;
  hint: string;
  startPair: string;
  pairsLabel: string;
  /** Slots `{{A}}`, `{{B}}` (KaTeX set names): heading of the choices for f, e.g. `$f \\colon {{A}} \\to {{B}}$`. */
  forthLabel: string;
  backLabel: string;
  /** Slot `{{set}}`: caption of a harbour row. */
  ternateRow: string;
  tidoreRow: string;
  /** Small fleets: clicking a boat moves it to the next berth. */
  editHint: string;
  resetLabel: string;
  /** Chip of a hand-edited berthing. */
  customLabel: string;
  /** Slot `{{name}}` (f or g): the berthing is one-to-one. */
  injectiveLine: string;
  /** Slots `{{name}}`, `{{a}}`, `{{b}}`, `{{target}}`: two boats share one berth. */
  collisionLine: string;
  /** Slots `{{harbour}}`, `{{list}}`: berths in view that no boat takes. */
  emptyLine: string;
  /** Slot `{{harbour}}`: every berth in view is taken. */
  fullLine: string;
  /** Slots `{{harbour}}`, `{{list}}`: berths in view taken by boats from beyond the view. */
  fromBeyondLine: string;
  /** Slots `{{A}}`, `{{B}}`: both one-to-one, so the fleets are the same size. */
  verdictBoth: string;
  /** Slots `{{A}}`, `{{B}}`: only f, only g, or neither is one-to-one. */
  verdictForth: string;
  verdictBack: string;
  verdictNone: string;
  /** The theorem is taken on trust for now. */
  trustNote: string;
  /** Slots `{{a}}`, `{{b}}`: the boats of a small fleet counted. */
  countLine: string;
  /** Counting agrees, and f by itself fills every berth. */
  countAgree: string;
  /** Counting differs: the bigger fleet cannot berth one-to-one in the smaller harbour. */
  countDiffer: string;
  emptyMark: string;
  beyondMark: string;
}
