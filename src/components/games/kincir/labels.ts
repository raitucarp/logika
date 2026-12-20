/** Game-wide wording keys of "Kincir Satu Jawaban" (values live in the game JSON `labels`). */

/** HUD chips and floating words. */
type HudKeys =
  "hudPatience" | "hudOrder" | "hudSteps" | "hudTests" | "hudTime" | "floatDone" | "floatWrong" | "floatJam";

/** In-world signs, tags and the board's buttons. */
type SignKeys =
  "sealedSign" | "millA" | "millB" | "tagProbe" | "tagCompare" | "btnRun" | "btnRefuse" | "btnSame" | "btnDiff";

/** Laying chutes. */
type BuildKeys = "chose" | "laid" | "laidTwo" | "lifted" | "needSack" | "cleared";

/** Testing sealed mills. */
type ProbeKeys = "testProbe" | "testSame" | "testDiffer" | "testedAgain" | "twinNote";

/** Hover and click notes. */
type NoteKeys =
  | "noteSackNone"
  | "noteSackOne"
  | "noteSackSplit"
  | "noteBasket"
  | "noteBasketEmpty"
  | "noteKeepEmpty"
  | "noteChute"
  | "noteRun"
  | "noteRefuse"
  | "noteTest"
  | "noteTested"
  | "noteHouse"
  | "noteMills"
  | "noteSame"
  | "noteDiff"
  | "noteOption";

/** Mistakes explained by the concept. */
type WhyKeys =
  | "jamNone"
  | "jamSplit"
  | "wrongNone"
  | "wrongMany"
  | "wrongChoose"
  | "wrongValue"
  | "wrongFilled"
  | "wrongUnused"
  | "refuseWrong"
  | "wrongOption"
  | "wrongSame"
  | "wrongDiff";

/** Shared wording. */
type MiscellaneousKeys = "listJoin" | "none" | "cardIntro" | "winNote" | "losePatience" | "loseTime";

export type Labels = Record<
  HudKeys | SignKeys | BuildKeys | ProbeKeys | NoteKeys | WhyKeys | MiscellaneousKeys,
  string
>;
