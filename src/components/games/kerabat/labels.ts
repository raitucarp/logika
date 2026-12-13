/** Game-wide wording keys of "Kampung Sekerabat" (values live in the game JSON `labels`). */

interface HudLabels {
  hudGate: string;
  hudRoofs: string;
  hudLabor: string;
  hudChances: string;
  hudHouses: string;
  hudNews: string;
  hudTime: string;
  hudPick: string;
  hudProposal: string;
  hudGuess: string;
  guessValue: string;
  plotWord: string;
  none: string;
}

/** In-world signs and Unicode notation. */
interface SignLabels {
  gateSign: string;
  checkSign: string;
  approveSign: string;
  roofSign: string;
  boardTitle: string;
  ruleTitle: string;
  ruleLine: string;
  newsSign: string;
  /** The crier's sign on portrait phones (shorter). */
  newsSignShort: string;
  newsFooter: string;
  /** The board footer on portrait phones (shorter). */
  newsFooterShort: string;
  kinLine: string;
  notLine: string;
  struckLine: string;
  clashMark: string;
  classMark: string;
  setMark: string;
  emptyHouse: string;
  listJoin: string;
  chainJoin: string;
  floatNews: string;
}

interface ToastLabels {
  introPlace: string;
  introStrict: string;
  introDeclare: string;
  pickWaiting: string;
  pickHoused: string;
  pickHouse: string;
  mergeEmpty: string;
  toastPlaced: string;
  toastBuilt: string;
  toastMoved: string;
  toastEmptied: string;
  toastMerged: string;
  toastTaut: string;
  toastNews: string;
  toastClash: string;
  refuseAlone: string;
  refuseFull: string;
  refuseRoof: string;
  refuseLabor: string;
  refuseMerge: string;
  placeStranger: string;
  placeKnown: string;
  modSame: string;
  modDiff: string;
  noChain: string;
  noTestimony: string;
  strictNote: string;
  checkGate: string;
  checkClash: string;
  checkPass: string;
  strikeNone: string;
  strikeRight: string;
  strikeWrong: string;
  declareFirst: string;
  declareRight: string;
  declareLow: string;
  declareHigh: string;
}

/** Flaws of a grouping: explanations and short names. */
interface FlawLabels {
  whyGate: string;
  whyOverlap: string;
  whyEmpty: string;
  whySplit: string;
  whyMixed: string;
  kindGate: string;
  kindOverlap: string;
  kindEmpty: string;
  kindSplit: string;
  kindMixed: string;
  auditIntro: string;
  auditValid: string;
  auditRight: string;
  auditWrongValid: string;
  auditWrongFig: string;
  auditWrongHouse: string;
  auditNoHouse: string;
}

/** Longer explanations shown on hover. */
interface NoteLabels {
  noteWaiting: string;
  noteHouse: string;
  noteSingle: string;
  notePlot: string;
  noteKin: string;
  noteNot: string;
  noteStruck: string;
  noteClash: string;
  noteCalm: string;
  noteTaut: string;
  noteClashRope: string;
  noteRule: string;
  noteDeclare: string;
  noteElder: string;
  noteApprove: string;
  noteRoofs: string;
  noteGate: string;
  noteNews: string;
}

interface EndLabels {
  winNote: string;
  loseChances: string;
  loseTime: string;
  loseGate: string;
  loseStuck: string;
}

export type Labels = HudLabels & SignLabels & ToastLabels & FlawLabels & NoteLabels & EndLabels;
