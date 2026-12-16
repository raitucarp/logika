/**
 * Game-wide wording keys of "Nota Lelang Muncar" (values live in the game
 * JSON `labels`). Templates use `{name}` placeholders; `{p}`, `{q}` and
 * `{r}` are slips written for KaTeX, `{s}` a slip written for the world.
 */
export interface Labels {
  hudMoves: string;
  hudInk: string;
  hudTrust: string;
  hudChecks: string;
  hudPads: string;
  hudLoaded: string;
  /** A slip on a sign in the world, "⟨{a},{b}⟩", and inside KaTeX, "\langle {a}, {b} \rangle". */
  slipText: string;
  slipTex: string;
  /** A crate whose class was shifted: "{s} ✎". */
  inkedText: string;
  /** A bare natural number in the shed. */
  bareText: string;
  shedSign: string;
  farSign: string;
  machineSign: string;
  dots: string;
  plaqueUndo: string;
  plaqueCheck: string;
  plaqueChecking: string;
  choicePair: string;
  choiceFlip: string;
  choiceBare: string;
  hintKeep: string;
  hintShift: string;
  hintSea: string;
  hintFar: string;
  hintFarNone: string;
  hintMerge: string;
  hintMachine: string;
  hintStuck: string;
  hintLoad: string;
  firstKeep: string;
  shift: string;
  restored: string;
  padDone: string;
  padInked: string;
  sea: string;
  far: string;
  farNone: string;
  farInked: string;
  stuck: string;
  wall: string;
  wallSea: string;
  merge: string;
  mergeStuck: string;
  machine: string;
  machineStuck: string;
  load: string;
  early: string;
  quayInked: string;
  shedPick: string;
  shed: string;
  shedFlip: string;
  shedBare: string;
  shedBusy: string;
  checkStart: string;
  checkSecond: string;
  checkYes: string;
  checkNo: string;
  checkAgain: string;
  checkReflexive: string;
  checkSymmetric: string;
  checkTransitive: string;
  checkBare: string;
  checkOver: string;
  checkFloatYes: string;
  checkFloatNo: string;
  undo: string;
  undoNone: string;
  notNear: string;
  bellSoon: string;
  loseBell: string;
  loseTrust: string;
  winNote: string;
  floatWrong: string;
}
