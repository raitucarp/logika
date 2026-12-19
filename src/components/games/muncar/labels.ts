/**
 * Game-wide wording keys of "Nota Lelang Muncar" (values live in the game
 * JSON `labels`). Templates use `{name}` placeholders; `{p}`, `{q}` and
 * `{r}` are slips written for KaTeX, `{s}` a slip written for the world.
 */
export interface Labels {
  readonly hudMoves: string;
  readonly hudInk: string;
  readonly hudTrust: string;
  readonly hudChecks: string;
  readonly hudPads: string;
  readonly hudLoaded: string;
  /** A slip on a sign in the world, "⟨{a},{b}⟩", and inside KaTeX, "\langle {a}, {b} \rangle". */
  readonly slipText: string;
  readonly slipTex: string;
  /** A crate whose class was shifted: "{s} ✎". */
  readonly inkedText: string;
  /** A bare natural number in the shed. */
  readonly bareText: string;
  readonly shedSign: string;
  readonly farSign: string;
  readonly machineSign: string;
  readonly dots: string;
  readonly plaqueUndo: string;
  readonly plaqueCheck: string;
  readonly plaqueChecking: string;
  readonly choicePair: string;
  readonly choiceFlip: string;
  readonly choiceBare: string;
  readonly hintKeep: string;
  readonly hintShift: string;
  readonly hintSea: string;
  readonly hintFar: string;
  readonly hintFarNone: string;
  readonly hintMerge: string;
  readonly hintMachine: string;
  readonly hintStuck: string;
  readonly hintLoad: string;
  readonly firstKeep: string;
  readonly shift: string;
  readonly restored: string;
  readonly padDone: string;
  readonly padInked: string;
  readonly sea: string;
  readonly far: string;
  readonly farNone: string;
  readonly farInked: string;
  readonly stuck: string;
  readonly wall: string;
  readonly wallSea: string;
  readonly merge: string;
  readonly mergeStuck: string;
  readonly machine: string;
  readonly machineStuck: string;
  readonly load: string;
  readonly early: string;
  readonly quayInked: string;
  readonly shedPick: string;
  readonly shed: string;
  readonly shedFlip: string;
  readonly shedBare: string;
  readonly shedBusy: string;
  readonly checkStart: string;
  readonly checkSecond: string;
  readonly checkYes: string;
  readonly checkNo: string;
  readonly checkAgain: string;
  readonly checkReflexive: string;
  readonly checkSymmetric: string;
  readonly checkTransitive: string;
  readonly checkBare: string;
  readonly checkOver: string;
  readonly checkFloatYes: string;
  readonly checkFloatNo: string;
  readonly undo: string;
  readonly undoNone: string;
  readonly notNear: string;
  readonly bellSoon: string;
  readonly loseBell: string;
  readonly loseTrust: string;
  readonly winNote: string;
  readonly floatWrong: string;
}
