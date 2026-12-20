/** Game-wide wording keys of "Mercusuar Sandi Belitung" (values live in the game JSON `labels`). */

/** HUD chips and floating words. */
type HudKeys = "hudAground" | "hudWrong" | "hudBoats" | "hudEdits" | "floatDark" | "floatAground" | "floatWrong";

/** In-world signs, tags and the desk's buttons. */
type SignKeys =
  "btnDark" | "btnClose" | "statusOne" | "statusNone" | "statusMany" | "tagReverse" | "tagRule" | "pairText";

/** Phases of the night and editing the book. */
type PhaseKeys =
  | "editIntro"
  | "watchIntro"
  | "ruleIntro"
  | "inked"
  | "inkedTwo"
  | "erased"
  | "bookLocked"
  | "selected"
  | "notArrived"
  | "noBoat";

/** Answers that were right. */
type RightKeys = "rightReply" | "rightDark" | "rightReverse" | "rightReverseDark" | "whyNoSource" | "whyManySources";

/** Mistakes explained by the concept. */
type WhyKeys =
  | "wrongReply"
  | "wrongInvented"
  | "wrongDark"
  | "wrongReverse"
  | "wrongReverseInvented"
  | "wrongReverseDark"
  | "driftAground"
  | "bookDouble"
  | "bookGap"
  | "bookMissing"
  | "bookExtra"
  | "bookOther";

/** Hover notes. */
type NoteKeys =
  | "noteCell"
  | "noteCellInk"
  | "noteRowOne"
  | "noteRowNone"
  | "noteRowMany"
  | "noteReply"
  | "noteDark"
  | "noteClose"
  | "noteBoat"
  | "noteBoatReverse"
  | "noteBoatSailing"
  | "noteDial"
  | "noteDialReverse";

/** Shared wording. */
type MiscellaneousKeys = "listJoin" | "none" | "winNote" | "loseAground";

export type Labels = Record<
  HudKeys | SignKeys | PhaseKeys | RightKeys | WhyKeys | NoteKeys | MiscellaneousKeys,
  string
>;
