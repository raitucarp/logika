/** Game-wide wording keys of "Canting Satu Titik" (values live in the game JSON `labels`). */

type Notes = Record<
  "noteCol" | "noteRow" | "noteChip" | "noteChipZero" | "noteFixed" | "noteCelup" | "noteTerima" | "noteSerah",
  string
>;
type ClueNotes = Record<"noteValue" | "noteImage" | "noteRange" | "noteRestrict", string>;
type Clues = Record<"clueValue" | "clueImage" | "clueRange" | "clueRestrict", string>;
type Wrongs = Record<
  "wrongEmpty" | "wrongCount" | "wrongValue" | "wrongImage" | "wrongRange" | "wrongRestrict",
  string
>;

export interface Labels extends Notes, ClueNotes, Clues, Wrongs {
  readonly hudWax: string;
  readonly hudLifts: string;
  readonly hudChances: string;
  readonly hudStep: string;
  readonly hudColumns: string;
  readonly listJoin: string;
  readonly whoDarsih: string;
  readonly whoLaras: string;
  readonly whoLiong: string;
  readonly introFormat: string;
  readonly captionDomain: string;
  readonly captionCodomain: string;
  readonly chipHead: string;
  readonly signDefault: string;
  readonly statusOk: string;
  readonly statusOpen: string;
  readonly statusBad: string;
  readonly ruleLine: string;
  readonly buttonCelup: string;
  readonly inspectLine: string;
  readonly inspectClick: string;
  readonly inspectFound: string;
  readonly buttonTerima: string;
  readonly cutSet: string;
  readonly cutLeft: string;
  readonly imageSet: string;
  readonly imageAll: string;
  readonly imageClick: string;
  readonly imagePick: string;
  readonly imageNone: string;
  readonly buttonSerah: string;
  readonly optionFormat: string;
  readonly toastTaken: string;
  readonly toastLifted: string;
  readonly toastNoLift: string;
  readonly toastNoWax: string;
  readonly toastAllFilled: string;
  readonly dyed: string;
  readonly goodAccept: string;
  readonly badAccept: string;
  readonly foundMany: string;
  readonly foundNone: string;
  readonly wrongColumn: string;
  readonly alreadyFound: string;
  readonly rejectDone: string;
  readonly cutOne: string;
  readonly cutWrong: string;
  readonly cutAlready: string;
  readonly cutFinish: string;
  readonly imageMiss: string;
  readonly imageExtra: string;
  readonly imageGood: string;
  readonly floatGood: string;
  readonly floatBad: string;
  readonly winNote: string;
  readonly loseChances: string;
  readonly loseWax: string;
  readonly loseStuck: string;
}
