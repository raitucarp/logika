/** Game-wide wording keys of "Panggilan Bilik Betang" (values live in the game JSON `labels`). */

/** HUD chips and floating words. */
type HudKeys =
  | "hudLamps"
  | "hudRound"
  | "hudPieces"
  | "hudRepeats"
  | "floatWrong"
  | "floatDone"
  | "floatRepeat"
  | "floatMissing"
  | "floatEmpty"
  | "floatOut";

/** The board: start tile, steps, buttons, the question, the ribbon. */
type BoardKeys =
  | "startTile"
  | "lastDoor"
  | "sayLast"
  | "slotEmpty"
  | "btnRun"
  | "btnClear"
  | "btnValid"
  | "btnInvalid"
  | "askTitle"
  | "askLine"
  | "askOption"
  | "ribbonMore"
  | "ribbonEnd"
  | "ribbonWait"
  | "ribbonEmpty"
  | "chipHush";

/** Composing the program. */
type EditKeys = "roundIntro" | "added" | "removed" | "full" | "cleared" | "startSet" | "startLast" | "standSet";

/** Why a run failed, told by the concept. */
type WhyKeys =
  | "whyBlank"
  | "whyLast"
  | "whyMute"
  | "whyHush"
  | "whyOutside"
  | "whyRepeat"
  | "whyDrain"
  | "whyCycle"
  | "whyEnded"
  | "whyWing"
  | "whyBehind"
  | "whySkip";

/** Results and answers. */
type ResultKeys =
  | "okRepeats"
  | "okLonger"
  | "askRight"
  | "askWrong"
  | "judgeRight"
  | "judgeWrong"
  | "verdictValid"
  | "verdictInvalid"
  | "loseLamps"
  | "winNote";

/** Hover notes. */
type NoteKeys =
  | "noteStart"
  | "noteStand"
  | "noteSlotEmpty"
  | "noteSlot"
  | "noteTile"
  | "noteRun"
  | "noteClear"
  | "noteDoor"
  | "doorInvited"
  | "doorNot"
  | "doorCalled"
  | "doorUncalled"
  | "noteChip"
  | "noteChipHush"
  | "noteChipJudge"
  | "noteValid"
  | "noteInvalid"
  | "noteOption"
  | "noteStair"
  | "noteBusy";

export type Labels = Record<
  HudKeys | BoardKeys | EditKeys | WhyKeys | ResultKeys | NoteKeys | "listJoin" | "none",
  string
>;
