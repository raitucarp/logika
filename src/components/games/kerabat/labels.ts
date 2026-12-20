/** Game-wide wording keys of "Kampung Sekerabat" (values live in the game JSON `labels`). */

interface HudLabels {
  readonly hudGate: string;
  readonly hudRoofs: string;
  readonly hudLabor: string;
  readonly hudChances: string;
  readonly hudHouses: string;
  readonly hudNews: string;
  readonly hudTime: string;
  readonly hudPick: string;
  readonly hudProposal: string;
  readonly hudGuess: string;
  readonly guessValue: string;
  readonly plotWord: string;
  readonly none: string;
}

/** In-world signs and Unicode notation. */
interface SignLabels {
  readonly gateSign: string;
  readonly checkSign: string;
  readonly approveSign: string;
  readonly roofSign: string;
  readonly boardTitle: string;
  readonly ruleTitle: string;
  readonly ruleLine: string;
  readonly newsSign: string;
  readonly newsFooter: string;
  readonly kinLine: string;
  readonly notLine: string;
  readonly classMark: string;
  readonly setMark: string;
  readonly emptyHouse: string;
  readonly listJoin: string;
  readonly chainJoin: string;
  readonly floatNews: string;
}

interface ToastLabels {
  readonly introPlace: string;
  readonly introStrict: string;
  readonly introDeclare: string;
  readonly pickWaiting: string;
  readonly pickHoused: string;
  readonly pickHouse: string;
  readonly mergeEmpty: string;
  readonly toastPlaced: string;
  readonly toastBuilt: string;
  readonly toastMoved: string;
  readonly toastEmptied: string;
  readonly toastMerged: string;
  readonly toastTaut: string;
  readonly toastNews: string;
  readonly toastClash: string;
  readonly refuseAlone: string;
  readonly refuseFull: string;
  readonly refuseRoof: string;
  readonly refuseLabor: string;
  readonly refuseMerge: string;
  readonly placeStranger: string;
  readonly placeKnown: string;
  readonly moduloSame: string;
  readonly moduloDifferent: string;
  readonly noChain: string;
  readonly noTestimony: string;
  readonly strictNote: string;
  readonly checkGate: string;
  readonly checkClash: string;
  readonly checkPass: string;
  readonly strikeNone: string;
  readonly strikeRight: string;
  readonly strikeWrong: string;
  readonly declareFirst: string;
  readonly declareRight: string;
  readonly declareLow: string;
  readonly declareHigh: string;
}

/** Flaws of a grouping: explanations and short names. */
interface FlawLabels {
  readonly whyGate: string;
  readonly whyOverlap: string;
  readonly whyEmpty: string;
  readonly whySplit: string;
  readonly whyMixed: string;
  readonly kindGate: string;
  readonly kindOverlap: string;
  readonly kindEmpty: string;
  readonly kindSplit: string;
  readonly kindMixed: string;
  readonly auditIntro: string;
  readonly auditValid: string;
  readonly auditRight: string;
  readonly auditWrongValid: string;
  readonly auditWrongFigure: string;
  readonly auditWrongHouse: string;
  readonly auditNoHouse: string;
}

/** Longer explanations shown on hover. */
interface NoteLabels {
  readonly noteWaiting: string;
  readonly noteHouse: string;
  readonly noteSingle: string;
  readonly notePlot: string;
  readonly noteKin: string;
  readonly noteNot: string;
  readonly noteStruck: string;
  readonly noteClash: string;
  readonly noteCalm: string;
  readonly noteTaut: string;
  readonly noteClashRope: string;
  readonly noteRule: string;
  readonly noteDeclare: string;
  readonly noteElder: string;
  readonly noteApprove: string;
  readonly noteRoofs: string;
  readonly noteGate: string;
  readonly noteNews: string;
}

interface EndLabels {
  readonly winNote: string;
  readonly loseChances: string;
  readonly loseTime: string;
  readonly loseGate: string;
  readonly loseStuck: string;
}

export type Labels = HudLabels & SignLabels & ToastLabels & FlawLabels & NoteLabels & EndLabels;
