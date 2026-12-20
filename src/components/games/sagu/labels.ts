/** Game-wide wording keys of "Jalur Olah Sagu Sentani" (values live in the game JSON `labels`). */

/** Shared wording, HUD chips and floating words. */
type MiscellaneousKeys =
  | "listJoin"
  | "none"
  | "numUnit"
  | "naturals"
  | "hudOrders"
  | "hudSpare"
  | "hudLate"
  | "floatDone"
  | "floatJam"
  | "floatWrong"
  | "floatLate"
  | "winNote"
  | "loseSpare";

/** In-world signs and the board's buttons and rows. */
type SignKeys =
  | "houseSign"
  | "potCount"
  | "badgeInj"
  | "badgeSurj"
  | "badgeBoth"
  | "badgeNone"
  | "btnSend"
  | "btnClear"
  | "btnRefuse"
  | "btnYes"
  | "btnNo"
  | "tabText"
  | "tabMoving"
  | "tabLate"
  | "panelIdle"
  | "panelPick"
  | "rowFrom"
  | "rowRoute"
  | "rowRouteEmpty"
  | "rowLaid"
  | "rowLaidPot"
  | "rowMoving"
  | "targetTitle"
  | "potTitle"
  | "lineTitle"
  | "claimTitle";

/** Laying lines and sending batches. */
type ActionKeys =
  | "traceJam"
  | "arrive"
  | "chose"
  | "added"
  | "addedTrace"
  | "full"
  | "locked"
  | "lockedLaid"
  | "lockedClaim"
  | "needOrder"
  | "emptyRoute"
  | "cleared"
  | "sent"
  | "busyOrder"
  | "potNoOrder"
  | "lateNote";

/** Outcomes, each explained by the concept. */
type WhyKeys =
  | "served"
  | "servedPot"
  | "refusedRight"
  | "refusedWrong"
  | "refusedLineRight"
  | "refusedLineWrong"
  | "whyUndefined"
  | "whyUndefinedFirst"
  | "jamFirst"
  | "jamWhy"
  | "nelsonWhy"
  | "wrongDish"
  | "undefinedSent"
  | "lineNotPot"
  | "wrongPot"
  | "lineGood"
  | "lineMerged"
  | "lineMissing"
  | "whyFInj"
  | "whyGInj"
  | "whyFSurj"
  | "whyGSurj"
  | "whyBothInj"
  | "whyBothSurj"
  | "claimRight"
  | "claimWrong";

/** Hover notes. */
type NoteKeys =
  | "noteStation"
  | "noteSealed"
  | "noteTab"
  | "notePot"
  | "noteHouse"
  | "noteSend"
  | "noteClear"
  | "noteRefuse"
  | "noteYes"
  | "noteNo";

export type Labels = Record<MiscellaneousKeys | SignKeys | ActionKeys | WhyKeys | NoteKeys, string>;
