/** Bonar's climb. */
export type ClimbKeys =
  | "btnDeclare"
  | "chipCount"
  | "chipCut"
  | "chipDead"
  | "chipFog"
  | "chipInf"
  | "climbAt"
  | "climbBinary"
  | "climbFinite"
  | "climbHint"
  | "climbKonig"
  | "climbLanterns"
  | "climbTop"
  | "climbWide"
  | "declareFinite"
  | "declareWide"
  | "floatDead"
  | "hereFinite"
  | "hereKonig"
  | "hereWide"
  | "introFinite"
  | "introKonig"
  | "introWide"
  | "noLanterns"
  | "revealFinite"
  | "revealInf";

/** Hover and click notes. */
export type NoteKeys =
  | "noteAddress"
  | "noteBud"
  | "noteCut"
  | "noteDead"
  | "noteDeclare"
  | "noteFinite"
  | "noteFog"
  | "noteForced"
  | "noteHang"
  | "noteHangsMany"
  | "noteHangsOne"
  | "noteInf"
  | "noteLantern"
  | "noteLine"
  | "noteRootLine"
  | "noteRootTwig"
  | "noteSoil"
  | "noteTwig";

/** Mistakes explained by the concept. */
export type WhyKeys =
  | "whyCycle"
  | "whyDeadEnd"
  | "whyDeclareKonig"
  | "whyFiniteDead"
  | "whyNotRoot"
  | "whyNotRootParent"
  | "whyOrphan"
  | "whySecond"
  | "whySecondRoot"
  | "whySkip"
  | "whyStranger"
  | "whyTrunk"
  | "whyWideDead";

/** Shared wording; `honorifics` lists (space-separated) the titles dropped from name tags on phones. */
export type MiscellaneousKeys = "honorifics" | "listJoin" | "loseBlessings" | "winNote";
