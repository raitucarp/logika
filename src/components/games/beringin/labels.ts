/** Game-wide wording keys of "Beringin Silsilah" (values live in the game JSON `labels`). */

import type { MissKey } from "./task-text";

/** HUD chips. */
type HudKeys =
  | "hudBless" | "hudBranches" | "hudCuts" | "hudHeight" | "hudHold" | "hudLanterns" | "hudLight" | "hudOrders"
  | "hudRound" | "hudSeeds" | "hudTask" | "hudTwigs" | "hudWaste" | "hudWild" | "none";

/** Grafting seeds. */
type GrowKeys =
  | "rosterRoot" | "rosterParent" | "rosterAncestors" | "rosterDone" | "rosterMore"
  | "cardAncestors" | "cardNoAncestors" | "cardParent" | "cardRoot" | "graftOk" | "growDone"
  | "growIntro" | "growIntroAncestors" | "hold" | "panelGrow" | "rootOk" | "soil" | "soilSign";

/** Address trees. */
type SproutKeys =
  | "loseBudget" | "panelSprout" | "sproutDone" | "sproutIntroBinary" | "sproutIntroNat" | "sproutLeft"
  | "sproutOk" | "sproutOrder" | "sproutWaste";

/** Pruning. */
type PruneKeys =
  | "cutFused" | "cutGround" | "cutLoop" | "panelPrune" | "pruneDone" | "pruneHelp" | "pruneIntro" | "pruneLeft";

/** Lantern tasks. */
type TaskKeys =
  | "branchTag" | "branchesDone" | "btnClear" | "btnHang" | "chooseOnBoard" | "introBelow" | "introBranches"
  | "introChoose" | "introParent" | "introSuccessors" | "litList" | "okBelow" | "okBranch" | "okParent"
  | "okSuccessors" | "panelTasks" | "pickFirst" | "taskBelow" | "taskBranches" | "taskParent" | "taskSuccessors"
  | "tasksDone";

/** Bonar's climb. */
type ClimbKeys =
  | "btnDeclare" | "chipCount" | "chipCut" | "chipDead" | "chipFog" | "chipInf" | "climbAt" | "climbBinary"
  | "climbFinite" | "climbHint" | "climbKonig" | "climbLanterns" | "climbTop" | "climbWide" | "declareFinite"
  | "declareWide" | "floatDead" | "hereFinite" | "hereKonig" | "hereWide" | "introFinite" | "introKonig"
  | "introWide" | "noLanterns" | "revealFinite" | "revealInf";

/** Hover and click notes. */
type NoteKeys =
  | "noteAddress" | "noteBud" | "noteCut" | "noteDead" | "noteDeclare" | "noteFinite" | "noteFog" | "noteForced"
  | "noteHang" | "noteHangsMany" | "noteHangsOne" | "noteInf" | "noteLantern" | "noteLine" | "noteRootLine"
  | "noteRootTwig" | "noteSoil" | "noteTwig";

/** Mistakes explained by the concept. */
type WhyKeys =
  | "whyCycle" | "whyDeadEnd" | "whyDeclareKonig" | "whyFiniteDead" | "whyNotRoot" | "whyNotRootParent"
  | "whyOrphan" | "whySecond" | "whySecondRoot" | "whySkip" | "whyStranger" | "whyTrunk" | "whyWideDead";

/** Shared wording; `honorifics` lists (space-separated) the titles dropped from name tags on phones. */
type MiscKeys =
  | "honorifics" | "listJoin" | "loseBlessings" | "winNote";

export type Labels = Record<MissKey | HudKeys | GrowKeys | SproutKeys | PruneKeys | TaskKeys | ClimbKeys | NoteKeys | WhyKeys | MiscKeys, string>;
