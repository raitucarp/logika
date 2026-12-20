/** Game-wide wording keys of "Beringin Silsilah" (values live in the game JSON `labels`). */

import type { MissKey } from "./task-text";
import type { ClimbKeys, MiscellaneousKeys, NoteKeys, WhyKeys } from "./labels-notes";

/** HUD chips. */
type HudKeys =
  | "hudBless"
  | "hudBranches"
  | "hudCuts"
  | "hudHeight"
  | "hudHold"
  | "hudLanterns"
  | "hudLight"
  | "hudOrders"
  | "hudRound"
  | "hudSeeds"
  | "hudTask"
  | "hudTwigs"
  | "hudWaste"
  | "hudWild"
  | "none";

/** Grafting seeds. */
type GrowKeys =
  | "rosterRoot"
  | "rosterParent"
  | "rosterAncestors"
  | "rosterDone"
  | "rosterMore"
  | "cardAncestors"
  | "cardNoAncestors"
  | "cardParent"
  | "cardRoot"
  | "graftOk"
  | "growDone"
  | "growIntro"
  | "growIntroAncestors"
  | "hold"
  | "panelGrow"
  | "rootOk"
  | "soil"
  | "soilSign";

/** Address trees. */
type SproutKeys =
  | "loseBudget"
  | "panelSprout"
  | "sproutDone"
  | "sproutIntroBinary"
  | "sproutIntroNat"
  | "sproutLeft"
  | "sproutOk"
  | "sproutOrder"
  | "sproutWaste";

/** Pruning. */
type PruneKeys =
  "cutFused" | "cutGround" | "cutLoop" | "panelPrune" | "pruneDone" | "pruneHelp" | "pruneIntro" | "pruneLeft";

/** Lantern tasks. */
type TaskKeys =
  | "branchesDone"
  | "btnClear"
  | "btnHang"
  | "chooseOnBoard"
  | "introBelow"
  | "introBranches"
  | "introChoose"
  | "introParent"
  | "introSuccessors"
  | "litList"
  | "okBelow"
  | "okBranch"
  | "okParent"
  | "okSuccessors"
  | "panelTasks"
  | "pickFirst"
  | "taskBelow"
  | "taskBranches"
  | "taskParent"
  | "taskSuccessors"
  | "tasksDone";

export type Labels = Record<
  MissKey | HudKeys | GrowKeys | SproutKeys | PruneKeys | TaskKeys | ClimbKeys | NoteKeys | WhyKeys | MiscellaneousKeys,
  string
>;
